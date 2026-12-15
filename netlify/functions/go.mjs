import {getStore} from "@netlify/blobs";
import data from "../../data/partners.json";

// /go/:slug – leitet auf den Partner-Tracking-Link weiter und zählt nur Partner, Modul und Tag.
// Keine IP-Adresse, kein Cookie, keine sonstigen Besucherdaten.
const MODULES = ["finder","notiz-check","agenten","quiz","lehrer","kosten","handbuch","transparenz"];

export default async (req, context) => {
  const slug = String(context.params?.slug || "").toLowerCase();
  const p = Object.hasOwn(data.partner, slug) ? data.partner[slug] : null;
  if (!p || p.direkt || !String(p.ziel || "").startsWith("https://")) {
    return new Response(null, {status:302, headers:{location:"/transparenz.html","cache-control":"no-store"}});
  }
  const m = new URL(req.url).searchParams.get("m");
  const modul = MODULES.includes(m) ? m : "unbekannt";
  const count = (async () => {
    try {
      const store = getStore("ki-standheute-klicks", {region:"eu-central-1"});
      const key = new Date().toISOString().slice(0,10) + "/" + slug + "/" + modul;
      const n = (await store.get(key, {type:"json"})) || 0;
      await store.setJSON(key, n + 1);
    } catch (e) { console.error("Klickzählung fehlgeschlagen:", e); }
  })();
  if (context.waitUntil) context.waitUntil(count); else await count;
  return new Response(null, {status:302, headers:{location:p.ziel,"cache-control":"no-store","x-robots-tag":"noindex, nofollow","referrer-policy":"no-referrer-when-downgrade"}});
};

export const config = {path:"/go/:slug"};
