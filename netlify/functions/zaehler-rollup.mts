/* Seitenzähler v2: fasst stündlich die Rohereignisse abgeschlossener Stunden zu Tagessummen
 * zusammen und löscht sie (_zaehler/speicher.ts). */
import { rollup, zaehlerStore } from "./_zaehler/speicher";

export default async (): Promise<void> => {
  const r = await rollup(zaehlerStore());
  console.log(`[zaehler-rollup] ${r.events} Ereignisse aus ${r.hours} Stunden zusammengefasst`);
};

export const config = { schedule: "5 * * * *" };
