/* =============================================================================
 * Eigener Seitenzähler v2 (Zahlen-Cockpit, seit 11.11.2026) – reine Logik.
 *
 * Unverändert übernommen von HV (handyvertrag-app/src/lib/zaehler/kern.ts,
 * Stand 16.12.2026), nur PROD_HOSTS angepasst. Ohne Cookies, ohne Speicher auf
 * dem Gerät, ohne IP-Adresse oder User-Agent: gespeichert werden nur grobe
 * Klassen und dauerhaft nur Tagessummen. Rohereignisse leben in Netlify Blobs
 * höchstens bis zum nächsten stündlichen Rollup.
 *
 * NUR relative Importe: Die Netlify-Funktionen bündeln diese Datei ohne Pfad-Alias.
 * ========================================================================== */

import { agentClass } from "./agent";

export const PROD_HOSTS = ["ki-standheute.online", "www.ki-standheute.online"];

/** v Aufruf, l Verlassen, k Klick nach außen, x Werkzeug/Ziel, e Fehler, a API (nicht genutzt). */
export interface ZEvent {
  t: "v" | "l" | "a" | "k" | "x" | "e";
  /** Pfad (normalisiert) */
  p: string;
  /** v: Herkunftsgruppe */
  r?: string;
  /** v: Vorseite auf derselben Website (Pfad) – v2 */
  f?: string;
  /** v: 1 = Seitenwechsel ohne Neuladen – v2 */
  n?: 1;
  /** l: sichtbare Sekunden */
  d?: number;
  /** v, l: Gerätegröße m < 768 px, t < 1100 px, d */
  w?: "m" | "t" | "d";
  /** v: Ländercode aus Netlifys Geo-Abfrage – die IP selbst wird nie gespeichert */
  c?: string;
  /** l: tiefste Scrollposition in Prozent */
  s?: number;
  /** l: Core Web Vitals – LCP ms, CLS ×1000, langsamste Interaktion ms */
  lcp?: number;
  cls?: number;
  inp?: number;
  /** k: partner, quelle, extern; x: Werkzeug- oder Zielname */
  k?: string;
  /** k: Zieldomain; x: kurzes Detail */
  q?: string;
  /** l: gesehene Partnerplätze (höchstens 8) */
  ap?: string[];
  /** l: zur Hälfte gesehene Abschnitte in Seitenreihenfolge (höchstens 12) – v2 */
  ab?: string[];
  /** k: Partnerplatz des Klicks */
  pl?: string;
  /** e: Fehlermeldung ohne Zahlen, URLs, Zitate – v2 */
  m?: string;
  /** Agentenklasse (agent.ts) */
  g: string;
  /** Zeitpunkt (epoch ms) */
  at: number;
  /** 1 = Live-Host, 0 = Vorschau oder anderer Host */
  h: 0 | 1;
}

export const DWELL_BUCKETS = ["0-10s", "10-30s", "30-120s", "2-10min", "10min+"] as const;
export type DwellBucket = (typeof DWELL_BUCKETS)[number];
export const SCROLL_BUCKETS = ["0-25%", "25-50%", "50-75%", "75-100%"] as const;
/** Googles Grenzen für „gut“ und „mittel“; darüber „schlecht“. */
export const VITAL_LIMITS = { LCP: [2500, 4000], CLS: [100, 250], INP: [200, 500] } as const;
/** Höchstens so viele Schlüssel je Liste und Tag; der Rest geht in WEITERE. */
export const MAX_SCHLUESSEL = 500;
export const WEITERE = "(weitere)";

export interface DaySummary {
  day: string;
  /** Aufrufe von Menschen (Browser) */
  views: number;
  pages: Record<string, number>;
  refs: Record<string, number>;
  /** Aufrufe je Berliner Stunde 0–23 */
  hours: number[];
  bots: Record<string, number>;
  dwell: Record<DwellBucket, number>;
  dwellSec: number;
  dwellN: number;
  api: Record<string, Record<string, number>>;
  devices?: Record<string, number>;
  countries?: Record<string, number>;
  /** Einstiege von außen je Landeseite */
  landing?: Record<string, number>;
  /** „quelle → /seite“ */
  entries?: Record<string, number>;
  scroll?: Record<string, number>;
  /** „/pfad“ → [sichtbare Sekunden, Verlassen-Ereignisse] */
  pageDwell?: Record<string, [number, number]>;
  /** „art|domain“ und „art|/pfad“ */
  clicks?: Record<string, number>;
  clickPages?: Record<string, number>;
  actions?: Record<string, number>;
  /** u. a. „anzeige-gesehen|platz“ und „partnerplatz|platz“ */
  actionDetails?: Record<string, number>;
  vitals?: Record<string, number>;
  lcpDevice?: Record<string, number>;
  lcpPages?: Record<string, number>;
  apiAgents?: Record<string, number>;
  /* ── v2 (11.11.2026), alle optional ── */
  /** „/von → /nach“ */
  wege?: Record<string, number>;
  /** „/pfad|abschnitt“ → Verlassen-Ereignisse, bei denen der Abschnitt zur Hälfte im Bild war */
  abschnitte?: Record<string, number>;
  /** „/pfad“ → Verlassen-Ereignisse mit Abschnittsdaten */
  abschnittBasis?: Record<string, number>;
  /** „/pfad“ → längste gesehene Abschnittsfolge (Reihenfolge der Seite) */
  abschnittFolge?: Record<string, string[]>;
  /** „/pfad“ → [n, unter 10 s, über 30 s, bis zum Ende (Scroll ≥ 90 %)] */
  seiteLesen?: Record<string, [number, number, number, number]>;
  /** „/pfad“ → Verlassen-Ereignisse, bei denen mindestens ein Partnerplatz gesehen wurde */
  gesehenSeiten?: Record<string, number>;
  fehler?: Record<string, number>;
  /** „meldung|/pfad“ */
  fehlerSeiten?: Record<string, number>;
  /** 404-Pfad → Anzahl */
  fehlt?: Record<string, number>;
  ziele?: Record<string, number>;
  /** „ziel-name|/pfad“ */
  zielSeiten?: Record<string, number>;
  /** Ereignisse von Vorschau oder anderen Hosts (nur gezählt) */
  test: number;
  /** bereits eingerechnete UTC-Stunden – ein Neustart zählt nicht doppelt */
  hoursDone: string[];
}

const berlinParts = (ms: number) => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Berlin",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(ms));
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "00";
  return { day: `${get("year")}-${get("month")}-${get("day")}`, hour: Number(get("hour")) };
};
export const berlinDay = (ms: number) => berlinParts(ms).day;
export const berlinHour = (ms: number) => berlinParts(ms).hour;

/** UTC-Stunde der Rohereignis-Schlüssel, z. B. "2026111114". */
export const hourKey = (ms: number) => new Date(ms).toISOString().slice(0, 13).replace(/[-T]/g, "");

export function emptySummary(day: string): DaySummary {
  return {
    day,
    views: 0,
    pages: {},
    refs: {},
    hours: Array(24).fill(0),
    bots: {},
    dwell: Object.fromEntries(DWELL_BUCKETS.map((b) => [b, 0])) as Record<DwellBucket, number>,
    dwellSec: 0,
    dwellN: 0,
    api: {},
    test: 0,
    hoursDone: [],
  };
}

/** Pfad wie gezählt: ohne Query, Hash, index.html; höchstens 120 Zeichen. */
export function normalizePath(raw: unknown): string | null {
  if (typeof raw !== "string" || !raw.startsWith("/") || raw.startsWith("//")) return null;
  let p = raw.split(/[?#]/)[0];
  try {
    p = decodeURI(p);
  } catch {
    return null;
  }
  p = p.replace(/\/index\.html$/, "/").replace(/\/{2,}/g, "/");
  if (!/^[\p{L}\p{N}/._~-]*$/u.test(p)) return null;
  return p.slice(0, 120);
}

const REF_GROUPS: Array<[RegExp, string]> = [
  [/(^|\.)gemini\.google\.com$/, "gemini"],
  [/(^|\.)google\.[a-z.]+$/, "google"],
  [/(^|\.)bing\.com$/, "bing"],
  [/(^|\.)duckduckgo\.com$/, "duckduckgo"],
  [/(^|\.)ecosia\.org$/, "ecosia"],
  [/(^|\.)(chatgpt\.com|chat\.openai\.com)$/, "chatgpt"],
  [/(^|\.)perplexity\.ai$/, "perplexity"],
  [/(^|\.)claude\.ai$/, "claude"],
  [/(^|\.)copilot\.microsoft\.com$/, "copilot"],
];

/** Herkunftsgruppen, die als „Suche und KI“ zählen. */
export const SUCHE_UND_KI = ["google", "bing", "duckduckgo", "ecosia", "chatgpt", "perplexity", "claude", "copilot", "gemini"];

/** Herkunft als Gruppe oder nackte Domain – nie die volle URL. */
export function refGroup(referrerHost: unknown, utmSource: unknown): string {
  const utm = typeof utmSource === "string" ? utmSource.toLowerCase().replace(/[^a-z0-9._-]/g, "").slice(0, 40) : "";
  if (utm === "chatgpt.com") return "chatgpt";
  const host = typeof referrerHost === "string" ? referrerHost.toLowerCase().replace(/^www\./, "").slice(0, 80) : "";
  if (!host) return utm ? `utm:${utm}` : "direkt";
  if (PROD_HOSTS.some((h) => h.replace(/^www\./, "") === host)) return "intern";
  for (const [re, name] of REF_GROUPS) if (re.test(host)) return name;
  return /^[a-z0-9.-]+$/.test(host) ? host : "andere";
}

export function dwellBucket(sec: number): DwellBucket {
  if (sec < 10) return "0-10s";
  if (sec < 30) return "10-30s";
  if (sec < 120) return "30-120s";
  if (sec < 600) return "2-10min";
  return "10min+";
}

export function scrollBucket(pct: number): (typeof SCROLL_BUCKETS)[number] {
  if (pct < 25) return "0-25%";
  if (pct < 50) return "25-50%";
  if (pct < 75) return "50-75%";
  return "75-100%";
}

export function vitalBucket(metric: keyof typeof VITAL_LIMITS, v: number): "gut" | "mittel" | "schlecht" {
  const [good, mid] = VITAL_LIMITS[metric];
  return v <= good ? "gut" : v <= mid ? "mittel" : "schlecht";
}

const KURZNAME = /^[a-z0-9-]{1,30}$/;

/**
 * Fehlermeldung ohne persönliche oder variable Teile: keine URLs, keine Texte
 * in Anführungszeichen, Zahlen → #, höchstens 80 Zeichen.
 */
export function fehlerText(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const m = raw
    .replace(/[a-z][a-z0-9+.-]*:\/\/\S+/gi, "<url>")
    .replace(/(["'`„“‚‘»«])[^"'`„“‚‘»«]*\1?/g, "…")
    .replace(/\d+/g, "#")
    .replace(/[^\p{L}\p{N} .,:;!?()<>#…_-]/gu, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);
  return m.length >= 3 ? m : null;
}

/** Beacon-Körper aus public/zaehler.js → Ereignis (oder null bei Unsinn). */
export function parseHit(body: string, ua: string | undefined, host: string | undefined, now: number, country?: string): ZEvent | null {
  if (body.length > 1500) return null;
  let j: Record<string, unknown>;
  try {
    j = JSON.parse(body);
  } catch {
    return null;
  }
  if (!j || typeof j !== "object") return null;
  const t = j.t === "v" || j.t === "l" || j.t === "k" || j.t === "x" || j.t === "e" ? j.t : null;
  const p = normalizePath(j.p);
  if (!t || !p) return null;
  const e: ZEvent = { t, p, g: agentClass(ua), at: now, h: PROD_HOSTS.includes((host ?? "").toLowerCase()) ? 1 : 0 };
  const geraet = j.w === "m" || j.w === "t" || j.w === "d" ? j.w : undefined;
  if (t === "v") {
    e.r = refGroup(j.r, j.u);
    if (geraet) e.w = geraet;
    if (typeof country === "string" && /^[A-Z]{2}$/.test(country)) e.c = country;
    const f = normalizePath(j.f);
    if (f && f !== p) e.f = f;
    if (j.n === 1) {
      e.n = 1;
      e.r = "intern";
    }
  }
  if (t === "l") {
    if (geraet) e.w = geraet;
    const d = Number(j.d);
    if (!Number.isFinite(d) || d < 0) return null;
    e.d = Math.min(Math.round(d), 6 * 3600);
    const num = (v: unknown, max: number) => {
      const n = Number(v);
      return v != null && v !== "" && Number.isFinite(n) && n >= 0 ? Math.min(Math.round(n), max) : undefined;
    };
    const s = num(j.s, 100), lcp = num(j.lcp, 120_000), cls = num(j.cls, 10_000), inp = num(j.inp, 60_000);
    if (s != null) e.s = s;
    if (lcp != null) e.lcp = lcp;
    if (cls != null) e.cls = cls;
    if (inp != null) e.inp = inp;
    const liste = (v: unknown, max: number) =>
      Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === "string" && KURZNAME.test(x)))].slice(0, max) : [];
    const ap = liste(j.ap, 8);
    if (ap.length) e.ap = ap;
    const ab = liste(j.ab, 12);
    if (ab.length) e.ab = ab;
  }
  if (t === "k") {
    const k = j.k === "partner" || j.k === "quelle" || j.k === "extern" ? j.k : null;
    const q = typeof j.q === "string" ? j.q.toLowerCase().replace(/^www\./, "") : "";
    if (!k || !/^[a-z0-9.-]{1,80}$/.test(q)) return null;
    e.k = k;
    e.q = q;
    if (k === "partner" && typeof j.pl === "string" && KURZNAME.test(j.pl)) e.pl = j.pl;
  }
  if (t === "x") {
    if (typeof j.k !== "string" || !KURZNAME.test(j.k)) return null;
    e.k = j.k;
    if (typeof j.q === "string" && /^[\p{L}\p{N} -]{1,40}$/u.test(j.q)) e.q = j.q.trim().toLowerCase();
  }
  if (t === "e") {
    const m = fehlerText(j.m);
    if (!m) return null;
    e.m = m;
  }
  return e;
}

/** Zählt hoch; ab MAX_SCHLUESSEL Schlüsseln landen neue unter WEITERE. */
const inc = (o: Record<string, number>, k: string, n = 1) => {
  if (!(k in o) && Object.keys(o).length >= MAX_SCHLUESSEL) k = WEITERE;
  o[k] = (o[k] ?? 0) + n;
};

/** Rechnet ein Ereignis in die Summe seines Tages ein. */
export function addEvent(s: DaySummary, e: ZEvent): void {
  if (!e.h) {
    s.test++;
    return;
  }
  if (e.t === "a") {
    s.api[e.p] ??= {};
    inc(s.api[e.p], e.g);
    if (e.q) inc((s.apiAgents ??= {}), `${e.p}|${e.q}`);
    return;
  }
  if (e.g !== "browser") {
    if (e.t === "v") inc(s.bots, e.g);
    return;
  }
  if (e.t === "v") {
    s.views++;
    inc(s.pages, e.p);
    const ref = e.r ?? "direkt";
    inc(s.refs, ref);
    s.hours[berlinHour(e.at)]++;
    if (e.w) inc((s.devices ??= {}), e.w);
    if (e.c) inc((s.countries ??= {}), e.c);
    if (ref !== "intern") {
      inc((s.landing ??= {}), e.p);
      inc((s.entries ??= {}), `${ref} → ${e.p}`);
    }
    if (e.f) inc((s.wege ??= {}), `${e.f} → ${e.p}`);
  } else if (e.t === "l" && e.d != null) {
    s.dwell[dwellBucket(e.d)]++;
    s.dwellSec += e.d;
    s.dwellN++;
    const pd = ((s.pageDwell ??= {})[e.p] ??= [0, 0]);
    pd[0] += e.d;
    pd[1]++;
    const sl = ((s.seiteLesen ??= {})[e.p] ??= [0, 0, 0, 0]);
    sl[0]++;
    if (e.d < 10) sl[1]++;
    if (e.d > 30) sl[2]++;
    if ((e.s ?? 0) >= 90) sl[3]++;
    if (e.s != null) inc((s.scroll ??= {}), scrollBucket(e.s));
    if (e.lcp != null) {
      const b = vitalBucket("LCP", e.lcp);
      inc((s.vitals ??= {}), `LCP|${b}`);
      inc((s.lcpDevice ??= {}), `${e.w ?? "?"}|${b}`);
      inc((s.lcpPages ??= {}), `${e.p}|${b}`);
    }
    if (e.cls != null) inc((s.vitals ??= {}), `CLS|${vitalBucket("CLS", e.cls)}`);
    if (e.inp != null) inc((s.vitals ??= {}), `INP|${vitalBucket("INP", e.inp)}`);
    for (const pl of e.ap ?? []) inc((s.actionDetails ??= {}), `anzeige-gesehen|${pl}`);
    if (e.ap?.length) inc((s.gesehenSeiten ??= {}), e.p);
    if (e.ab?.length) {
      inc((s.abschnittBasis ??= {}), e.p);
      for (const a of e.ab) inc((s.abschnitte ??= {}), `${e.p}|${a}`);
      const folge = (s.abschnittFolge ??= {});
      if ((e.p in folge || Object.keys(folge).length < MAX_SCHLUESSEL) && (folge[e.p]?.length ?? 0) < e.ab.length) folge[e.p] = [...e.ab];
    }
  } else if (e.t === "k" && e.k && e.q) {
    inc((s.clicks ??= {}), `${e.k}|${e.q}`);
    inc((s.clickPages ??= {}), `${e.k}|${e.p}`);
    if (e.pl) inc((s.actionDetails ??= {}), `partnerplatz|${e.pl}`);
  } else if (e.t === "x" && e.k) {
    if (e.k === "seite-fehlt") {
      inc((s.fehlt ??= {}), e.p);
    } else if (e.k.startsWith("ziel-")) {
      inc((s.ziele ??= {}), e.k);
      inc((s.zielSeiten ??= {}), `${e.k}|${e.p}`);
    } else {
      inc((s.actions ??= {}), e.k);
      if (e.q) inc((s.actionDetails ??= {}), `${e.k}|${e.q}`);
    }
  } else if (e.t === "e" && e.m) {
    inc((s.fehler ??= {}), e.m);
    inc((s.fehlerSeiten ??= {}), `${e.m}|${e.p}`);
  }
}

/** Faltet Ereignisse in Tagessummen (nach Berliner Tag). */
export function summarize(events: ZEvent[], existing: Map<string, DaySummary> = new Map()): Map<string, DaySummary> {
  for (const e of events) {
    const day = berlinDay(e.at);
    let s = existing.get(day);
    if (!s) {
      s = emptySummary(day);
      existing.set(day, s);
    }
    addEvent(s, e);
  }
  return existing;
}

const MAP_FIELDS = [
  "devices", "countries", "landing", "entries", "scroll", "clicks", "clickPages", "actions", "actionDetails", "vitals",
  "apiAgents", "lcpDevice", "lcpPages", "wege", "abschnitte", "abschnittBasis", "gesehenSeiten", "fehler", "fehlerSeiten",
  "fehlt", "ziele", "zielSeiten",
] as const;

/** Summe über mehrere Tage (alte v1-Tage ohne neue Felder gehen genauso). */
export function mergeSummaries(list: DaySummary[], day = "gesamt"): DaySummary {
  const out = emptySummary(day);
  for (const s of list) {
    out.views += s.views;
    out.test += s.test;
    out.dwellSec += s.dwellSec;
    out.dwellN += s.dwellN;
    for (const [k, n] of Object.entries(s.pages)) inc(out.pages, k, n);
    for (const [k, n] of Object.entries(s.refs)) inc(out.refs, k, n);
    for (const [k, n] of Object.entries(s.bots)) inc(out.bots, k, n);
    for (const b of DWELL_BUCKETS) out.dwell[b] += s.dwell[b] ?? 0;
    s.hours.forEach((n, i) => (out.hours[i] += n));
    for (const key of MAP_FIELDS) {
      const from = s[key];
      if (!from) continue;
      const to = (out[key] ??= {});
      for (const [k, n] of Object.entries(from)) inc(to, k, n);
    }
    for (const [p, [sec, n]] of Object.entries(s.pageDwell ?? {})) {
      const pd = ((out.pageDwell ??= {})[p] ??= [0, 0]);
      pd[0] += sec;
      pd[1] += n;
    }
    for (const [p, werte] of Object.entries(s.seiteLesen ?? {})) {
      const sl = ((out.seiteLesen ??= {})[p] ??= [0, 0, 0, 0]);
      werte.forEach((v, i) => (sl[i] += v));
    }
    for (const [p, folge] of Object.entries(s.abschnittFolge ?? {})) {
      const ziel = (out.abschnittFolge ??= {});
      if ((ziel[p]?.length ?? 0) < folge.length) ziel[p] = [...folge];
    }
    for (const [route, by] of Object.entries(s.api)) {
      out.api[route] ??= {};
      for (const [g, n] of Object.entries(by)) inc(out.api[route], g, n);
    }
  }
  return out;
}

/** Die n größten Einträge einer Zählliste. */
export function top(o: Record<string, number>, n: number): Array<[string, number]> {
  return Object.entries(o)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, n);
}
