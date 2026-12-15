import {streamResponse,json,rateLimit,dailyBudget} from "./_lib/gemini.mjs";
import {streamAI,AI_MODEL} from "./_lib/ai.mjs";
const cors = {"access-control-allow-origin":"*","access-control-allow-methods":"POST, OPTIONS","access-control-allow-headers":"content-type"};

// Questions about current products, prices or news need live web search; everything else is answered
// directly from the model, which is several seconds faster.
const NEEDS_WEB = /aktuell|heute|gestern|diese woche|neu(e|es|ste|igkeit)|news|preis|kost|tarif|abo|release|version|update|ankündig|derzeit|momentan|gerade|stand\b|latest|2025|2026|2027|vergleich.*(chatgpt|claude|gemini|grok|perplexity|copilot|mistral|deepseek|meta)/i;

export default async (req) => {
  if(req.method==="OPTIONS") return new Response(null,{status:204,headers:cors});
  if(req.method!=="POST") return json({error:"POST erforderlich."},405,cors);
  try {
    const [allowed, body] = await Promise.all([rateLimit(req,"teacher",25,10*60*1000), req.json().catch(()=>({}))]);
    if(!allowed) return json({ok:false,error:"Zu viele Anfragen in kurzer Zeit. Bitte warte einige Minuten."},429,cors);
    const question=String(body.question||"").trim().slice(0,4000);
    const mode=body.mode==="research"?"research":"teacher";
    if(!question) return json({ok:false,error:"Bitte gib eine Frage ein."},400,cors);
    if(!(await dailyBudget("teacher",parseInt(process.env.TEACHER_DAILY_LIMIT||"600",10)))) return json({ok:false,error:"Das Tageskontingent des KI-Lehrers ist für heute aufgebraucht. Morgen geht es weiter – so bleibt KI StandHeute kostenlos."},429,cors);
    const today=new Date().toISOString().slice(0,10);

    // Short conversation history so follow-up questions work.
    const history=(Array.isArray(body.history)?body.history:[]).slice(-6)
      .filter(m=>m&&typeof m.text==="string"&&m.text.trim())
      .map(m=>({role:m.role==="model"?"assistant":"user",content:m.text.slice(0,3000)}));
    while(history.length && history[0].role!=="user") history.shift();

    let system, search, maxOutputTokens;
    if(mode==="research"){
      system=`Du bist die Recherche-Redaktion von KI StandHeute, einem deutschsprachigen KI-Handbuch. Heutiges Datum: ${today}. Gib eine prägnante, gut strukturierte deutschsprachige Recherche mit: Kurzfazit, konkrete bestätigte Änderungen/Neuigkeiten, Preise nur wenn eine offizielle aktuelle Quelle sie belegt, Region/Verfügbarkeit, offene Unsicherheiten und "Zuletzt geprüft". Trenne bestätigte Fakten von nicht verifizierten Hinweisen. Erfinde keine Modelle, Funktionen, Preise oder Daten. Verlinke Quellen als [Titel](URL). Nutze die Websuche.`;
      search=true; maxOutputTokens=3000;
    } else {
      const level=String(body.level||"verständlich").slice(0,60);
      system=`Du bist der KI-Lehrer von KI StandHeute, ein exzellenter, freundlicher KI-Dozent. Heutiges Datum: ${today}. Antworte auf Deutsch, in gut lesbarem Markdown (kurze Absätze, Zwischenüberschriften mit ##, Listen, **Fettungen** sparsam). Lernniveau: ${level}. Verwende keine Emojis. Komm schnell auf den Punkt: erst eine Kernaussage in 1–2 Sätzen, dann Erklärung mit anschaulichem Beispiel, typische Fehler/Grenzen und zum Schluss eine kurze Kontrollfrage. Trenne belegte Fakten von Einschätzungen. Bei aktuellen Aussagen nenne Datum und Quellen. Keine erfundenen Quellen. Empfiehl von dir aus keine kostenpflichtigen Produkte und gib keine Werbe- oder Affiliate-Links aus.`;
      const web=body.web==="on"?true:body.web==="off"?false:NEEDS_WEB.test(question);
      search=web; maxOutputTokens=1600;
    }

    const events=streamAI({
      system, search, maxOutputTokens, effort:"low", signal:req.signal,
      messages:[...history,{role:"user",content:question}]
    });
    return streamResponse(events,{headers:cors,start:{search},model:AI_MODEL});
  } catch(e) { return json({ok:false,error:e.message||"Unbekannter Fehler"},500,cors); }
};
