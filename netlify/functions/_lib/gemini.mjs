const json = (data, status=200) => new Response(JSON.stringify(data), {status, headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store"}});
const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";
export async function callGemini(prompt, maxOutputTokens=1800) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY fehlt in den Netlify-Umgebungsvariablen (Scope Functions).");
  const base = (process.env.GOOGLE_GEMINI_BASE_URL || "https://generativelanguage.googleapis.com").replace(/\/$/,"");
  const response = await fetch(`${base}/v1beta/models/${MODEL}:generateContent`, {
    method:"POST",
    headers:{"content-type":"application/json","x-goog-api-key":key},
    body:JSON.stringify({
      contents:[{role:"user",parts:[{text:prompt}]}],
      tools:[{google_search:{}}],
      generationConfig:{temperature:0.25,maxOutputTokens}
    })
  });
  const payload = await response.json().catch(()=>({}));
  if (!response.ok) throw new Error(payload.error?.message || `Gemini API Fehler (${response.status})`);
  const candidate = payload.candidates?.[0];
  const text = (candidate?.content?.parts || []).map(p=>p.text || "").join("\n").trim();
  if (!text) throw new Error("Gemini hat keine Textantwort geliefert.");
  const chunks = candidate?.groundingMetadata?.groundingChunks || [];
  const sources = chunks.map(c=>c.web).filter(w=>w?.uri).map(w=>({title:w.title || w.uri,url:w.uri}))
    .filter((s,i,a)=>a.findIndex(x=>x.url===s.url)===i).slice(0,12);
  return {text,sources,model:MODEL,updatedAt:new Date().toISOString(),grounded:!!candidate?.groundingMetadata};
}
export { json };
