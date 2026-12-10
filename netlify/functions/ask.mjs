import {callGemini,json,rateLimit} from "./_lib/gemini.mjs";
const cors = {"access-control-allow-origin":"*","access-control-allow-methods":"POST, OPTIONS","access-control-allow-headers":"content-type"};
export default async (req) => {
  if(req.method==="OPTIONS") return new Response(null,{status:204,headers:cors});
  if(req.method!=="POST") return json({error:"POST erforderlich."},405);
  try {
    if(!(await rateLimit(req,"teacher",40,10*60*1000))) return new Response(JSON.stringify({ok:false,error:"Zu viele Anfragen in kurzer Zeit. Bitte warte einige Minuten."}),{status:429,headers:{...cors,"content-type":"application/json"}});
    const body=await req.json();
    const question=String(body.question||"").trim().slice(0,4000);
    const mode=body.mode==="research"?"research":"teacher";
    if(!question) return json({error:"Bitte gib eine Frage ein."},400);
    const prompt = mode==="research"
      ? `Du bist die Recherche-Redaktion von StandHeute, einem deutschsprachigen KI-Handbuch. Recherchiere mit Google Search den aktuellen Stand (heutiges Datum: ${new Date().toISOString().slice(0,10)}) zu folgender Anfrage: ${question}
Gib eine prägnante, gut strukturierte deutschsprachige Recherche mit: Kurzfazit, konkrete bestätigte Änderungen/Neuigkeiten, Preise nur wenn eine offizielle aktuelle Quelle sie belegt, Region/Verfügbarkeit, offene Unsicherheiten und "Zuletzt geprüft". Trenne klar bestätigte Fakten von nicht verifizierten Hinweisen. Erfinde keine Modelle, Funktionen, Preise oder Veröffentlichungsdaten. Verlinke Quellen im Text als [Quellentitel](URL), bevorzugt offizielle Anbieter-Dokumentation und Preis-Seiten. Wenn du nichts belastbar bestätigen kannst, sage es offen.`
      : `Du bist StandHeute, ein exzellenter KI-Dozent für einen KI-Expertenkurs. Antworte auf Deutsch auf die Frage: ${question}
Lernniveau: ${String(body.level||"verständlich").slice(0,30)}. Erkläre präzise, mit einem anschaulichen Beispiel, typischen Fehlern/Grenzen und einer kleinen Übung oder Kontrollfrage. Nutze aktuelle Web-Recherche, wenn nötig. Trenne belegte Fakten von Einschätzungen. Bei aktuellen Aussagen nenne Datum und Quellenlinks. Keine erfundenen Quellen.`;
    const result=await callGemini(prompt,mode==="research"?3500:2200,mode!=="research");
    return new Response(JSON.stringify({ok:true,...result}),{status:200,headers:{...cors,"content-type":"application/json; charset=utf-8","cache-control":"no-store"}});
  } catch(e) { return new Response(JSON.stringify({ok:false,error:e.message||"Unbekannter Fehler"}),{status:500,headers:{...cors,"content-type":"application/json"}}); }
};
