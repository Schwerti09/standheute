/* Seitenzähler-Speicher in Netlify Blobs (Logik: kern.ts). Übernommen von HV
 * (handyvertrag-app/src/lib/zaehler/speicher.ts), gekürzt auf das, was
 * ki-standheute und der LEITSTAND brauchen (ohne Cockpit, Lernbuch, Wochenbrief).
 *   e/<UTC-Stunde>/<id>   Rohereignisse, vom stündlichen Rollup gelöscht
 *   d/<YYYY-MM-DD>        Tagessummen (Berliner Tag), bleiben
 *   s/rollup              Zeitpunkt des letzten Rollups
 * NUR relative Importe (Netlify-Funktionen bündeln ohne Pfad-Alias). */
import { getStore, type Store } from "@netlify/blobs";
import { berlinDay, hourKey, mergeSummaries, summarize, type DaySummary, type ZEvent } from "./kern";

/** Lesen ohne „strong“: geht im Lambda-Modus nicht zuverlässig (LEHRE HOL, Zähler stand 15.–16.11. still). */
export const zaehlerStore = (): Store => getStore({ name: "zaehler" });

export async function putEvent(store: Store, e: ZEvent): Promise<void> {
  const id = `${e.at.toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  await store.setJSON(`e/${hourKey(e.at)}/${id}`, e);
}

async function inBatches<T, R>(items: T[], size: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const out: R[] = [];
  for (let i = 0; i < items.length; i += size) out.push(...(await Promise.all(items.slice(i, i + size).map(fn))));
  return out;
}

async function keys(store: Store, prefix: string): Promise<string[]> {
  const { blobs } = await store.list({ prefix });
  return blobs.map((b) => b.key);
}

async function readEvents(store: Store, eventKeys: string[]): Promise<ZEvent[]> {
  const got = await inBatches(eventKeys, 20, (k) => store.get(k, { type: "json" }) as Promise<ZEvent | null>);
  return got.filter((e): e is ZEvent => e != null && typeof e.at === "number");
}

const readDay = async (store: Store, day: string) => (await store.get(`d/${day}`, { type: "json" })) as DaySummary | null;

/** Faltet jede abgeschlossene UTC-Stunde in ihre Tagessumme und löscht die Rohereignisse.
 *  Eine Stunde, die schon in hoursDone steht, wird nur gelöscht (Neustart nach Absturz). */
export async function rollup(store: Store, now = Date.now()): Promise<{ hours: number; events: number }> {
  const current = hourKey(now);
  const byHour = new Map<string, string[]>();
  for (const key of await keys(store, "e/")) {
    const hour = key.split("/")[1];
    if (!hour || hour >= current) continue;
    const list = byHour.get(hour) ?? [];
    list.push(key);
    byHour.set(hour, list);
  }
  let events = 0;
  for (const [hour, hourKeys] of [...byHour].sort((a, b) => a[0].localeCompare(b[0]))) {
    const batch = await readEvents(store, hourKeys);
    events += batch.length;
    for (const [day, fresh] of summarize(batch)) {
      const old = await readDay(store, day);
      if (old?.hoursDone.includes(hour)) continue;
      const merged = mergeSummaries(old ? [old, fresh] : [fresh], day);
      merged.hoursDone = [...(old?.hoursDone ?? []), hour];
      await store.setJSON(`d/${day}`, merged);
    }
    await inBatches(hourKeys, 20, (k) => store.delete(k));
  }
  await store.setJSON("s/rollup", { at: now, hours: byHour.size, events });
  return { hours: byHour.size, events };
}

/** Wie /zaehler/daten bei TWM und HV: Tage (neueste zuerst), Summe, Vergleichszeitraum. */
export async function readDashboard(store: Store, dayCount: number, now = Date.now()) {
  const tage = dayCount * 2;
  const liste = [...new Set(Array.from({ length: tage }, (_, i) => berlinDay(now - (tage - 1 - i) * 86_400_000)))];
  const [gespeichert, offeneSchluessel] = await Promise.all([inBatches(liste, 10, (d) => readDay(store, d)), keys(store, "e/")]);
  const offen = await readEvents(store, offeneSchluessel);
  const offenJeTag = summarize(offen);
  const alle = liste.map((day, i) => mergeSummaries([gespeichert[i], offenJeTag.get(day)].filter((s): s is DaySummary => s != null), day));
  const days = alle.slice(-dayCount).reverse();
  const davor = alle.slice(0, Math.max(0, alle.length - dayCount));
  const offeneAufrufe = offen.filter((e) => e.t === "v" && e.h === 1 && e.g === "browser").map((e) => e.at);
  return {
    generatedAt: new Date(now).toISOString(),
    days,
    total: mergeSummaries(days, `letzte ${days.length} Tage`),
    previous: mergeSummaries(davor, `${davor.length} Tage davor`),
    last5min: offeneAufrufe.filter((at) => at > now - 5 * 60_000).length,
    pendingEvents: offen.length,
  };
}
