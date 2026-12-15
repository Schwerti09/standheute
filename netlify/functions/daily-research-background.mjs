import {callGemini} from "./_lib/gemini.mjs";
import {getStore} from "@netlify/blobs";
export default async () => {
  const names=["ChatGPT / OpenAI","Claude / Anthropic","Gemini / Google","Grok / xAI","Perplexity","Microsoft Copilot","Mistral","DeepSeek","Meta AI"];
  const prompt=`Tägliches Update des deutschsprachigen KI-Handbuchs KI StandHeute. Recherchiere für den ${new Date().toISOString().slice(0,10)} Neuigkeiten und Änderungen bei: ${names.join(", ")}. Verwende Google Search, bevorzuge offizielle Quellen, unterscheide bestätigte Fakten und offene Punkte, nenne Veröffentlichungsdatum und Quellenlinks. Keine erfundenen Preise, Features oder Release-Daten. Deutsch, übersichtlich, pro Anbieter eigener Abschnitt.`;
  const result=await callGemini(prompt,2800,true,{timeoutMs:600000});
  const store=getStore("standheute-research",{region:"eu-central-1"});
  await store.setJSON("latest",{...result,scope:"alle neun KI-Systeme",storedAt:new Date().toISOString(),status:result.grounded?"grounded":"sources-not-returned"});
  console.log("StandHeute daily research stored",result.sources?.length||0,"sources");
};
export const config={background:true};
