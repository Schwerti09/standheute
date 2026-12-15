# KI StandHeute · Das lebendige KI-Handbuch

Eine hochwertige, responsive KI-Wissensplattform unter https://ki-standheute.online (bisher https://standheute.netlify.app) mit neun Anbieterprofilen, interaktiven Lernmodulen, einem KI-Lehrer mit Echtzeit-Streaming und Live-Web-Recherche.

## Netlify-Deployment
- Build command: `npm run build`
- Publish directory: `dist`
- Functions directory: `netlify/functions` (in netlify.toml gesetzt)
- Node.js 20 oder neuer empfohlen

## KI-Anbindung
Alle KI-Funktionen laufen über das Netlify AI Gateway – es werden keine eigenen API-Keys benötigt.
- KI-Lehrer und Live-Recherche nutzen OpenAI (`gpt-5.5`, niedrige Denkstufe) über die Responses API mit Streaming. Die Antwort wird Wort für Wort an den Browser gestreamt, die ersten Wörter erscheinen nach etwa einer Sekunde.
- Websuche (mit Quellenlinks) wird beim KI-Lehrer nur zugeschaltet, wenn die Frage aktuelle Fakten braucht (Preise, News, Versionen) oder der Modus „Quellen“ gewählt ist. Die Live-Recherche sucht immer im Web.
- Optional `TEACHER_MODEL`: überschreibt das Modell für Lehrer und Recherche.
- Die tägliche Hintergrund-Recherche nutzt weiterhin Gemini (`GEMINI_MODEL`, Standard `gemini-3.8-flash`) mit Google Search Grounding.

## Funktionen
- `/.netlify/functions/ask`: KI-Lehrer, streamt NDJSON-Ereignisse (`start`, `status`, `text`, `done`, `error`) und unterstützt Gesprächsverlauf für Rückfragen.
- `/.netlify/functions/research`: streamt eine aktuelle Anbieter-Recherche und speichert das Ergebnis in Netlify Blobs.
- `/.netlify/functions/live-data`: liefert den letzten gespeicherten Recherche-Stand.
- `daily-refresh`: täglicher Scheduler um 06:00 UTC; löscht Missbrauchsschutz-Einträge vom Vortag und startet `daily-research-background`.
- `daily-research-background`: führt die längere Recherche im Background aus und speichert das Ergebnis.
- `/go/:slug`: Weiterleitung auf Partnerlinks, zählt nur Partner, Modul und Tag (keine IP, kein Cookie).
- `/api/klicks?key=…&tage=30`: Klick-Auswertung pro Partner und Modul. Nur aktiv, wenn `KLICK_KEY` gesetzt ist.

## Kosten-Bremsen (Umgebungsvariablen in Netlify)
- `TEACHER_DAILY_LIMIT` (Standard 600): KI-Lehrer-Fragen pro Tag für die ganze Seite.
- `RESEARCH_DAILY_LIMIT` (Standard 60): Live-Recherchen pro Tag.
- Pro Besucher: 25 Lehrer-Fragen in 10 Minuten, 12 Recherchen in 15 Minuten.

Netlify Blobs speichert den letzten Stand dauerhaft im EU-Frankfurt-Store. Der Scheduler läuft nur für den veröffentlichten Production-Deploy.

## Redaktionelle Daten
Die Angaben aus der gelieferten Datei „StandHeute – dein KI-Lehrer“ wurden in die Website übernommen. Die Ausgangsdatei enthält für die Produktmeldungen keine Quellen-URLs. Daher sind sie als Ausgangsbestand gekennzeichnet und nicht automatisch verifiziert. Die Live-Recherche ergänzt Webquellen und kennzeichnet Unsicherheiten. Vor öffentlicher Verwendung sind Aussagen und Preise redaktionell zu prüfen.

## Partnerlinks (Affiliate)
Einzige Quelle ist `data/partners.json`. Ein Partner erscheint erst auf der Seite, wenn dort zwei Felder gefüllt sind:
1. `ziel`: der eigene Tracking-Link aus dem Partner-Dashboard (`https://…`).
2. `geprueft`: das Datum, an dem die Konditionen geprüft wurden (`JJJJ-MM-TT`).

`anmeldung` enthält die Bewerbungsseite, `welle` die Reihenfolge (1 zuerst). `module` steuert die Platzierung (Finder, Notiz-Check, Agenten, Quiz, Lehrer, Kosten, Handbuch), `finder` die passenden Finder-Antworten, `stichworte` die Lehrer-Zeile. `konditionen` ist eine interne Notiz und gelangt nie in den Browser. `direkt: true` (Amazon) verlinkt ohne `/go/`.

Regeln, die `scripts/check.mjs` bei jedem Build prüft: jeder Partnerlink trägt „Anzeige“ und `rel="sponsored nofollow noopener"`; Auswahl und Reihenfolge hängen nie von Provision oder Listenreihenfolge ab; die Finder-Rangliste nutzt keine Partnerdaten; aktive Partner brauchen ein Prüfdatum (Warnung ab 90 Tagen); jede Seite verlinkt Impressum und Datenschutz; keine Google-Fonts.

## Rechtliches
`/impressum.html`, `/datenschutz.html`, `/transparenz.html` („So verdient KI StandHeute“, listet aktive Partner automatisch). Schriften liegen lokal unter `public/fonts/`.

## Module
Anbieter-Handbuch, Preis-Radar, Neuigkeiten mit Filter, KI-Lehrer (Chat mit Streaming), Schnellsuche (⌘K / Strg+K), Token-Labor, Notiz-Check, KI-Zeitreise, Agenten-Lernmodul, KI-Finder, Kosten-Rechner, Wissens-Quiz und Browser-Selbsttest.
