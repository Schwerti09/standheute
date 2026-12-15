const json = (data, status=200, extraHeaders={}) => new Response(JSON.stringify(data), {status, headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store",...extraHeaders}});
const MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";

// Prefer Netlify AI Gateway (keys injected automatically at runtime). A direct call to
// generativelanguage.googleapis.com with GEMINI_API_KEY is only used as a fallback.
function resolveTarget() {
  const gatewayUrl = process.env.NETLIFY_AI_GATEWAY_URL;
  const gatewayKey = process.env.NETLIFY_AI_GATEWAY_KEY;
  if (gatewayUrl && gatewayKey) return {base: gatewayUrl.replace(/\/$/, ""), key: gatewayKey};
  const key = process.env.GEMINI_API_KEY;
  const base = (process.env.GOOGLE_GEMINI_BASE_URL || "https://generativelanguage.googleapis.com").replace(/\/$/, "");
  if (key) return {base, key};
  throw new Error("Netlify AI Gateway ist nicht verfügbar. Bitte AI-Funktionen im Projekt aktivieren und einmal in Produktion deployen.");
}

function extractSources(metadata) {
  const chunks = metadata?.groundingChunks || [];
  return chunks.map(c=>c.web).filter(w=>w?.uri).map(w=>({title:w.title || w.uri,url:w.uri}))
    .filter((s,i,a)=>a.findIndex(x=>x.url===s.url)===i).slice(0,12);
}

async function post(endpoint, headers, body, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(endpoint, {method:"POST", headers, body:JSON.stringify(body), signal:controller.signal});
    const payload = await response.json().catch(()=>({}));
    return {response, payload};
  } catch (error) {
    if (error.name === "AbortError") throw new Error("Gemini hat nicht rechtzeitig geantwortet. Bitte erneut versuchen.");
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

// Non-streaming call, used by the scheduled background research.
export async function callGemini(prompt, maxOutputTokens=1800, allowUngrounded=false, {timeoutMs=50000}={}) {
  const {base, key} = resolveTarget();
  const endpoint = `${base}/v1beta/models/${MODEL}:generateContent`;
  const headers = {"content-type":"application/json","x-goog-api-key":key};
  const baseBody = {
    contents:[{role:"user",parts:[{text:prompt}]}],
    generationConfig:{maxOutputTokens: maxOutputTokens + 2048}
  };

  let {response, payload} = await post(endpoint, headers, {...baseBody,tools:[{google_search:{}}]}, timeoutMs);
  if (!response.ok && allowUngrounded) ({response, payload} = await post(endpoint, headers, baseBody, timeoutMs));
  if (!response.ok) throw new Error(payload.error?.message || `Gemini API Fehler (${response.status})`);

  const candidate = payload.candidates?.[0];
  const answer = (candidate?.content?.parts || []).filter(p=>!p.thought).map(p=>p.text || "").join("\n").trim();
  if (!answer) throw new Error(payload.promptFeedback?.blockReason
    ? `Gemini hat die Anfrage blockiert: ${payload.promptFeedback.blockReason}`
    : "Gemini hat keine Textantwort geliefert.");
  return {text:answer,sources:extractSources(candidate?.groundingMetadata),model:MODEL,updatedAt:new Date().toISOString(),grounded:!!candidate?.groundingMetadata};
}

/** Wraps an event generator in a newline-delimited JSON streaming response. */
export function streamResponse(events, {onDone, headers={}, start={}, model=MODEL}={}) {
  const enc = new TextEncoder();
  const send = (c, ev) => c.enqueue(enc.encode(JSON.stringify(ev) + "\n"));
  return new Response(new ReadableStream({
    async start(c) {
      send(c, {type:"start", model, ...start});
      let full = "";
      try {
        for await (const ev of events) {
          if (ev.type === "text") full += ev.text;
          if (ev.type === "done" && onDone) {
            try { Object.assign(ev, await onDone({...ev, text:full}) || {}); }
            catch (e) { console.error("onDone failed:", e); }
          }
          send(c, ev);
        }
      } catch (e) {
        send(c, {type:"error", error:e.message || "Unbekannter Fehler"});
      }
      c.close();
    }
  }), {headers:{"content-type":"application/x-ndjson; charset=utf-8","cache-control":"no-store","x-accel-buffering":"no",...headers}});
}

// Global daily cap for paid AI calls, so a traffic spike cannot run up unlimited costs.
// Limits are set per function through environment variables (see README).
export async function dailyBudget(namespace, max) {
  try {
    const {getStore}=await import("@netlify/blobs");
    const store=getStore("standheute-rate-limits",{region:"eu-central-1"});
    const key=new Date().toISOString().slice(0,10)+"/budget:"+namespace;
    const used=(await store.get(key,{type:"json"}))||0;
    if(used>=max) return false;
    await store.setJSON(key,used+1);
    return true;
  } catch (error) {
    console.error("Budget storage unavailable:",error);
    return true;
  }
}

export async function rateLimit(req, namespace, max, windowMs) {
  try {
    const {getStore}=await import("@netlify/blobs");
    const {createHash}=await import("node:crypto");
    const ip=req.headers.get("x-nf-client-connection-ip") || (req.headers.get("x-forwarded-for")||"unknown").split(",")[0].trim();
    // Pseudonymised: the hash includes the current day, so entries cannot be linked across days.
    const id=createHash("sha256").update(ip+"|"+new Date().toISOString().slice(0,10)).digest("hex").slice(0,32);
    const store=getStore("standheute-rate-limits",{region:"eu-central-1"});
    // Keys start with the day; daily-refresh deletes everything from earlier days.
    const key=new Date().toISOString().slice(0,10)+"/"+namespace+":"+id;
    const now=Date.now();
    const previous=await store.get(key,{type:"json"});
    const current=previous && previous.resetAt>now ? previous : {count:0,resetAt:now+windowMs};
    if(current.count>=max) return false;
    await store.setJSON(key,{count:current.count+1,resetAt:current.resetAt});
    return true;
  } catch (error) {
    console.error("Rate limit storage unavailable:",error);
    return true;
  }
}
// Deletes rate-limit and budget entries from earlier days (called by the daily scheduler).
export async function purgeOldLimits() {
  const {getStore}=await import("@netlify/blobs");
  const store=getStore("standheute-rate-limits",{region:"eu-central-1"});
  const today=new Date().toISOString().slice(0,10);
  const {blobs}=await store.list();
  const old=blobs.map(b=>b.key).filter(k=>!k.startsWith(today+"/"));
  for(const k of old) await store.delete(k);
  return old.length;
}
export { json, MODEL };
