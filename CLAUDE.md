# CLAUDE.md – KI StandHeute (ki-standheute.online) · Kürzel KSH

> **Gemeinsame Regeln aller Projekte:** @../GEMEINSAM/REGELN.md — vor einem neuen Paket auch `../GEMEINSAM/LEHREN.md` und `IDEEN.md` lesen.

Hinweis: Auf dem Rechner, auf dem dieses Repo unter `C:\Users\rps-v\Projekte\standheute` liegt, gibt es (Stand 16.12.2026) keinen Ordner GEMEINSAM. Dann gelten die Kernregeln unten. Die Einbindung in den LEITSTAND macht der Leitstand-Agent.

## Was die Seite ist
Deutschsprachiges, unabhängiges KI-Handbuch (Anbieter, Preise, News, Finder, Kostenrechner, KI-Lehrer für Schulen) und ab 2027 **„Mit KI bauen – Das KI-Fließband“**: ein Weg von der Idee bis zum Monitoring, belegt mit dem echten 7-Portale-Netz von R. Schwertfechter („der lebende Beweis“).
Der verbindliche Plan steht in **docs/PLAN-FLIESSBAND.md**. Entscheidungen von Rolle stehen dort in Kapitel 11.

## Netlify – Vorsicht
- Das richtige Projekt ist **ki-standheute**, Site-ID `99544eb5-1144-4ee8-83ca-4474169094fb`, Konto ph-schwertfechter. CLI-Befehle immer mit `--site 99544eb5-1144-4ee8-83ca-4474169094fb`.
- Der Ordner ist lokal mit einem **fremden Projekt „standheute“** (anderes Konto) verknüpft. Das nie anfassen, nie `netlify link` darauf ändern, nie dort deployen.
- Jeder Push auf `main` baut (Credits). Änderungen bündeln, **Liefertag Samstag** (Vorschlag, im Netz noch frei). Vor dem Push lokal `npm run build`.

## Stack (keinen zweiten einführen)
- Statisch: `public/` → `dist/` über `scripts/build.mjs`, Prüfungen in `scripts/check.mjs` (`npm run build` = check + build). Keine Frameworks.
- Netlify Functions in `netlify/functions/` (ESM, `.mjs`/`.mts`): `/go/:slug` (Partner-Weiterleitung + Klickzählung), `/api/klicks`, `/api/mail-eingang` (Resend, info@ → Weiterleitung), KI-Lehrer `ask`, tägliche Recherche, **Zähler v2** (`/zaehler/hit`, `/zaehler/daten`, stündlicher Rollup).
- Daten: `data/partners.json` (CRLF! nur gezielt ändern), ab Fließband `data/band/*.json`. Speicher: Netlify Blobs.
- Zähler v2 ist von HV übernommen (`netlify/functions/_zaehler/`, `public/zaehler.js`). Lesen nur mit Header `x-admin-token` = Netlify-Variable `ADMIN_SECRET` (≥ 32 Zeichen, setzt Rolle selbst).

## Harte Regeln
1. **Keine erfundene Zahl.** Jede Zahl mit Quelle und Stand. Fehlt sie, bleibt sie weg. Zahlen im Text setzt der Build aus den Daten ein.
2. **Partnerlinks** nur über `data/partners.json` → `/go/<slug>`, immer `rel="sponsored nofollow noopener"`, Label „Anzeige“, Provisionshinweis. Auswahl und Reihenfolge **nie** nach Provision (prüft `check.mjs`).
3. **Keine Geldbeträge aus dem Netz** öffentlich (keine Provision, kein Umsatz). Besucher, Aufrufe, Klicks dürfen öffentlich sein (Rolle 16.12.2026).
4. **Keine Einnahme-Versprechen**, kein „passives Einkommen“, kein Hype. Fehler genauso zeigen wie Erfolge.
5. **Datenschutz:** keine Cookies, keine fremden Schriften oder Skripte; neue fremde Quellen nur mit CSP-Eintrag in `netlify.toml` und Absatz in `public/datenschutz.html`.
6. **Ansprache:** du-Form, Klartext. Öffentlich nur „R. Schwertfechter“, kein Foto.
7. Jede SEO-wirksame Änderung mit Datum in **CHANGELOG-SEO.md**.
8. Keine Schlüssel, Tokens oder Passwörter in Repo, Chat oder Logs. Rolle setzt sie selbst.

## Prüfen vor dem Push
`npm run build` muss grün sein. Nach dem Deploy live prüfen (≤ 2 Abrufe/s): Startseite 200, `/go/<slug>` 302, `POST /zaehler/hit` 204, `/zaehler/daten` ohne Schlüssel 403/503.
