const json = (data, status=200) => new Response(JSON.stringify(data), {status, headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store"}});
const MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";

export async function callGemini(prompt, maxOutputTokens=1800, allowUngrounded=false) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY fehlt in den Netlify-Umgebungsvariablen (Scope Functions).");

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;
  const headers = {"content-type":"application/json","x-goog-api-key":key};
  const baseBody = {
    contents:[{role:"user",parts:[{text:prompt}]}],
    generationConfig:{maxOutputTokens}
  };

  let response = await fetch(endpoint, {
    method:"POST",
    headers,
    body:JSON.stringify({...baseBody,tools:[{google_search:{}}]})
  });
  let payload = await response.json().catch(()=>({}));

  if (!response.ok && allowUngrounded) {
    response = await fetch(endpoint, {
      method:"POST",
      headers,
      body:JSON.stringify(baseBody)
    });
    payload = await response.json().catch(()=>({}));
  }

  if (!response.ok) {
    const detail = payload.error?.message || `Gemini API Fehler (${response.status})`;
    throw new Error(detail);
  }

  const candidate = payload.candidates?.[0];
  const answer = (candidate?.content?.parts || []).map(p=>p.text || "").join("\n").trim();
  if (!answer) throw new Error(payload.promptFeedback?.blockReason
    ? `Gemini hat die Anfrage blockiert: ${payload.promptFeedback.blockReason}`
    : "Gemini hat keine Textantwort geliefert.");

  const chunks = candidate?.groundingMetadata?.groundingChunks || [];
  const sources = chunks.map(c=>c.web).filter(w=>w?.uri).map(w=>({title:w.title || w.uri,url:w.uri}))
    .filter((s,i,a)=>a.findIndex(x=>x.url===s.url)===i).slice(0,12);
  return {text:answer,sources,model:MODEL,updatedAt:new Date().toISOString(),grounded:!!candidate?.groundingMetadata};
}

export async function rateLimit(req, namespace, max, windowMs) {
  try {
    const {getStore}=await import("@netlify/blobs");
    const {createHash}=await import("node:crypto");
    const ip=req.headers.get("x-nf-client-connection-ip") || (req.headers.get("x-forwarded-for")||"unknown").split(",")[0].trim();
    const id=createHash("sha256").update(ip).digest("hex").slice(0,32);
    const store=getStore("standheute-rate-limits",{region:"eu-central-1"});
    const key=namespace+":"+id;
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
export { json };
