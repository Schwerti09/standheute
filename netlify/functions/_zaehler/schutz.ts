/* Schutz der Zähler-Routen: Admin-Schlüssel (Header x-admin-token = Netlify-Variable
 * ADMIN_SECRET, mindestens 32 Zeichen, Vergleich in konstanter Zeit, Bremse nach
 * 10 Fehlversuchen) und eine Bremse je Adresse für den Beacon. Die Adresse lebt
 * nur im Arbeitsspeicher der Funktion und wird nie gespeichert. */
import { timingSafeEqual } from "node:crypto";

export const ADMIN_SECRET_MIN = 32;
export const MAX_FAILS = 10;
export const FAIL_WINDOW_MS = 15 * 60_000;

export type AdminDenied = { status: 403 | 429 | 503; error: string };

export function requestIp(req: { headers: Headers }, context?: { ip?: string }): string {
  return context?.ip || req.headers.get("x-nf-client-connection-ip") || req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "?";
}

export function schluesselOk(given: string | undefined | null, expected: string): boolean {
  if (!given) return false;
  const a = Buffer.from(given.trim());
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function createAdminGuard(maxFails = MAX_FAILS, windowMs = FAIL_WINDOW_MS) {
  const fails = new Map<string, { count: number; resetAt: number }>();
  return function adminGuard(
    req: { headers: Headers },
    secret: string | undefined = process.env.ADMIN_SECRET,
    now = Date.now(),
  ): AdminDenied | null {
    const expected = secret?.trim();
    if (!expected) return { status: 503, error: "ADMIN_SECRET ist nicht gesetzt" };
    if (expected.length < ADMIN_SECRET_MIN) return { status: 503, error: `ADMIN_SECRET ist zu kurz (mindestens ${ADMIN_SECRET_MIN} Zeichen)` };
    const ip = requestIp(req);
    let entry = fails.get(ip);
    if (entry && entry.resetAt <= now) {
      fails.delete(ip);
      entry = undefined;
    }
    if (entry && entry.count >= maxFails) return { status: 429, error: "Zu viele Fehlversuche, bitte später erneut versuchen" };
    if (schluesselOk(req.headers.get("x-admin-token"), expected)) return null;
    if (!entry) {
      entry = { count: 0, resetAt: now + windowMs };
      fails.set(ip, entry);
    }
    entry.count += 1;
    if (fails.size > 5000) for (const [k, v] of fails) if (v.resetAt <= now) fails.delete(k);
    return { status: 403, error: "Schlüssel fehlt oder falsch" };
  };
}

export const adminGuard = createAdminGuard();

/** Höchstens `max` Anfragen je Adresse im Fenster (pro Funktionsinstanz). */
export function createIpLimiter(windowMs: number, max: number) {
  const seen = new Map<string, { count: number; resetAt: number }>();
  return function allow(ip: string, now = Date.now()): boolean {
    let e = seen.get(ip);
    if (!e || e.resetAt <= now) {
      e = { count: 0, resetAt: now + windowMs };
      seen.set(ip, e);
    }
    e.count += 1;
    if (seen.size > 5000) for (const [k, v] of seen) if (v.resetAt <= now) seen.delete(k);
    return e.count <= max;
  };
}

export const adminJson = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" },
  });
