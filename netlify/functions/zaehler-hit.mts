/* Seitenzähler v2 (wie HV/SAM/HMV): nimmt den Beacon aus public/zaehler.js und legt ein
 * Rohereignis in Netlify Blobs. Keine IP, kein User-Agent gespeichert, nur dessen grobe Klasse. */
import { parseHit } from "./_zaehler/kern";
import { putEvent, zaehlerStore } from "./_zaehler/speicher";
import { createIpLimiter, requestIp } from "./_zaehler/schutz";

type GeoContext = { geo?: { country?: { code?: string } }; ip?: string };

// Ein Aufruf sendet zwei bis vier Beacons; 90 pro Minute stoppen ein Skript, das den Speicher füllen will.
const allow = createIpLimiter(60_000, 90);
const leer = () => new Response(null, { status: 204, headers: { "cache-control": "no-store" } });

export default async (req: Request, context?: GeoContext): Promise<Response> => {
  if (req.method !== "POST") return new Response(null, { status: 405 });
  if (!allow(requestIp(req, context))) return leer();
  try {
    const e = parseHit(await req.text(), req.headers.get("user-agent") ?? undefined, new URL(req.url).host, Date.now(), context?.geo?.country?.code);
    if (e) await putEvent(zaehlerStore(), e);
  } catch (err) {
    console.error("[zaehler-hit]", err instanceof Error ? err.message : err);
  }
  return leer();
};

export const config = { path: "/zaehler/hit" };
