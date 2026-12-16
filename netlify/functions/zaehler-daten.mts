/* Seitenzähler v2: Tagessummen für den LEITSTAND und Skripte, nur mit Header
 * x-admin-token = Netlify-Variable ADMIN_SECRET (mindestens 32 Zeichen). */
import { adminGuard, adminJson } from "./_zaehler/schutz";
import { readDashboard, zaehlerStore } from "./_zaehler/speicher";

export default async (req: Request): Promise<Response> => {
  const denied = adminGuard(req);
  if (denied) return adminJson(denied.status, { error: denied.error });
  const days = Math.min(Math.max(Number(new URL(req.url).searchParams.get("tage")) || 30, 1), 400);
  try {
    return adminJson(200, await readDashboard(zaehlerStore(), days));
  } catch (err) {
    return adminJson(500, { error: err instanceof Error ? err.message : String(err) });
  }
};

export const config = { path: "/zaehler/daten" };
