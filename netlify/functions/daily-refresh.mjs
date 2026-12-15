import {purgeOldLimits} from "./_lib/gemini.mjs";
export default async () => {
  // Datensparsamkeit: pseudonymisierte Missbrauchsschutz-Einträge leben höchstens bis zum Folgetag.
  try { console.log("Removed old rate-limit entries:", await purgeOldLimits()); }
  catch (e) { console.error("Rate-limit cleanup failed:", e); }
  const base=(process.env.URL||"").replace(/\/$/,"");
  if(!base) throw new Error("Netlify URL environment variable is missing.");
  const response=await fetch(base+"/.netlify/functions/daily-research-background",{method:"POST"});
  if(!response.ok && response.status!==202) throw new Error("Could not start daily background research: "+response.status);
  console.log("KI StandHeute daily background research queued.");
  return new Response("KI StandHeute daily research queued",{status:202});
};
export const config={schedule:"0 6 * * *"};
