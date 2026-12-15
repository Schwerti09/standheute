import {streamResponse,json,rateLimit,dailyBudget} from "./_lib/gemini.mjs";
import {streamAI,AI_MODEL} from "./_lib/ai.mjs";
import {getStore} from "@netlify/blobs";
const providers=["ChatGPT / OpenAI","Claude / Anthropic","Gemini / Google","Grok / xAI","Perplexity","Microsoft Copilot","Mistral","DeepSeek","Meta AI"];
export default async (req) => {
  if(req.method!=="POST") return json({error:"POST erforderlich."},405);
  try {
    const [allowed, body] = await Promise.all([rateLimit(req,"research-v2",12,15*60*1000), req.json().catch(()=>({}))]);
    if(!allowed) return json({ok:false,error:"Du hast das Recherche-Limit von 12 Anfragen in 15 Minuten erreicht. Bitte kurz warten."},429);
    if(!(await dailyBudget("research",parseInt(process.env.RESEARCH_DAILY_LIMIT||"60",10)))) return json({ok:false,error:"Das Tageskontingent für Live-Recherchen ist aufgebraucht. Der gespeicherte Stand bleibt sichtbar, morgen geht es weiter."},429);
    const target=String(body.provider||"alle neun KI-Systeme").slice(0,80);
    const scope=target==="alle neun KI-Systeme"?providers.join(", "):target;
    const prompt=`Erstelle für das KI-Handbuch KI StandHeute eine tagesaktuelle Recherche vom ${new Date().toISOString().slice(0,10)} zu: ${scope}.
Nutze die Websuche. Priorisiere offizielle Anbieter-Websites, Release Notes, Preis-Seiten und Hilfe-Center. Sammle pro Anbieter nur neue oder weiterhin relevante, nachprüfbare Fakten: Modell-/Produktänderungen, neue Funktionen, eingestellte Funktionen, Tarifnamen und Preise, regionale Verfügbarkeit. Keine Spekulation. Für jede Aussage ein Datum und eine Quelle nennen. Wenn etwas nicht verifiziert ist, ausdrücklich als "nicht bestätigt" kennzeichnen. Antworte in Deutsch in Markdown mit einer ##-Überschrift pro Anbieter und einem kurzen Gesamtüberblick am Anfang. Fasse dich knapp: höchstens 2–3 Punkte pro Anbieter, je ein Satz. Nur offizielle Quellen, maximal wenige gezielte Suchen. Erfinde keine Fakten. Quellen-URLs als Markdown-Links ausgeben.`;
    const events=streamAI({messages:[{role:"user",content:prompt}],search:true,maxOutputTokens:2600,effort:"low",signal:req.signal});
    return streamResponse(events,{start:{scope:target},model:AI_MODEL,onDone:async(result)=>{
      const data={text:result.text,sources:result.sources,model:result.model,updatedAt:result.updatedAt,grounded:result.grounded,scope:target,providers,storedAt:new Date().toISOString(),status:result.grounded?"grounded":"sources-not-returned"};
      const store=getStore("standheute-research",{region:"eu-central-1"});
      await store.setJSON("latest",data);
      return {stored:true,scope:target,storedAt:data.storedAt};
    }});
  } catch(e){return json({ok:false,error:e.message||"Recherche fehlgeschlagen"},500);}
};
