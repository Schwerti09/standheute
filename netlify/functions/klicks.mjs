import {getStore} from "@netlify/blobs";

// /api/klicks?key=…&tage=30 – Auswertung der Partnerklicks pro Partner und Modul.
// Nur aktiv, wenn in Netlify die Umgebungsvariable KLICK_KEY gesetzt ist.
export default async (req) => {
  const secret = process.env.KLICK_KEY;
  const url = new URL(req.url);
  if (!secret || url.searchParams.get("key") !== secret) return new Response("Nicht gefunden", {status:404});
  const days = Math.min(365, Math.max(1, parseInt(url.searchParams.get("tage") || "30", 10) || 30));
  const since = new Date(Date.now() - (days - 1) * 864e5).toISOString().slice(0,10);
  const store = getStore("ki-standheute-klicks", {region:"eu-central-1"});
  const {blobs} = await store.list();
  const keys = blobs.map(b => b.key).filter(k => k.slice(0,10) >= since);
  const counts = await Promise.all(keys.map(k => store.get(k, {type:"json"})));
  const partner = {}, modul = {}, tag = {};
  let summe = 0;
  keys.forEach((k, i) => {
    const [d, s, m] = k.split("/"), n = counts[i] || 0;
    summe += n;
    partner[s] = (partner[s] || 0) + n;
    modul[m] = (modul[m] || 0) + n;
    tag[d] = (tag[d] || 0) + n;
  });
  const sort = o => Object.fromEntries(Object.entries(o).sort((a,b) => b[1]-a[1]));
  return new Response(JSON.stringify({seit:since, summe, partner:sort(partner), modul:sort(modul), tag}, null, 2),
    {headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store","x-robots-tag":"noindex"}});
};

export const config = {path:"/api/klicks"};
