import {callGemini,json,rateLimit} from "./_lib/gemini.mjs";
import {getStore} from "@netlify/blobs";
const providers=["ChatGPT / OpenAI","Claude / Anthropic","Gemini / Google","Grok / xAI","Perplexity","Microsoft Copilot","Mistral","DeepSeek","Meta AI"];
export default async (req) => {
  if(req.method!=="POST") return json({error:"POST erforderlich."},405);
  try {
    // Separate v2 namespace also clears the overly restrictive previous 3/hour counter.
    if(!(await rateLimit(req,"research-v2",12,15*60*1000))) return json({ok:false,error:"Du hast das Recherche-Limit von 12 Anfragen in 15 Minuten erreicht. Bitte kurz warten."},429);
    const body=await req.json().catch(()=>({}));
    const target=String(body.provider||"alle neun KI-Systeme").slice(0,80);
    const scope=target==="alle neun KI-Systeme"?providers.join(", "):target;
    const prompt=`Erstelle für das KI-Handbuch StandHeute eine tagesaktuelle Recherche vom ${new Date().toISOString().slice(0,10)} zu: ${scope}.
Nutze Google Search. Priorisiere offizielle Anbieter-Websites, Release Notes, Preis-Seiten und Hilfe-Center. Sammle pro Anbieter nur neue oder weiterhin relevante, nachprüfbare Fakten: Modell-/Produktänderungen, neue Funktionen, eingestellte Funktionen, Tarifnamen und Preise, regionale Verfügbarkeit. Keine Spekulation. Für jede Aussage ein Datum und eine Quelle nennen. Wenn etwas nicht verifiziert ist, ausdrücklich als "nicht bestätigt" kennzeichnen. Antworte in Deutsch mit klaren Abschnitten pro Anbieter und einem kurzen Gesamtüberblick. Erfinde keine Fakten. Quellen-URLs als Markdown-Links ausgeben.`;
    const result=await callGemini(prompt,6000,true,{timeoutMs:56000});
    const data={...result,scope:target,providers,storedAt:new Date().toISOString(),status:result.grounded?"grounded":"sources-not-returned"};
    const store=getStore("standheute-research",{region:"eu-central-1"});
    await store.setJSON("latest",data);
    return json({ok:true,data});
  } catch(e){return json({ok:false,error:e.message||"Recherche fehlgeschlagen"},500);}
};
