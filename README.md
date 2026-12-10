# StandHeute · Das lebendige KI-Handbuch

Eine hochwertige, responsive KI-Wissensplattform unter https://standheute.netlify.app mit neun Anbieterprofilen, interaktiven Lernmodulen, einem KI-Lehrer mit Echtzeit-Streaming und Live-Web-Recherche.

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
- `daily-refresh`: täglicher Scheduler um 06:00 UTC; startet `daily-research-background`.
- `daily-research-background`: führt die längere Recherche im Background aus und speichert das Ergebnis.

Netlify Blobs speichert den letzten Stand dauerhaft im EU-Frankfurt-Store. Der Scheduler läuft nur für den veröffentlichten Production-Deploy.

## Redaktionelle Daten
Die Angaben aus der gelieferten Datei „StandHeute – dein KI-Lehrer“ wurden in die Website übernommen. Die Ausgangsdatei enthält für die Produktmeldungen keine Quellen-URLs. Daher sind sie als Ausgangsbestand gekennzeichnet und nicht automatisch verifiziert. Die Live-Recherche ergänzt Webquellen und kennzeichnet Unsicherheiten. Vor öffentlicher Verwendung sind Aussagen und Preise redaktionell zu prüfen.

## Module
Anbieter-Handbuch, Preis-Radar, Neuigkeiten mit Filter, KI-Lehrer (Chat mit Streaming), Schnellsuche (⌘K / Strg+K), Token-Labor, Notiz-Check, KI-Zeitreise, Agenten-Lernmodul, KI-Finder, Kosten-Rechner, Wissens-Quiz und Browser-Selbsttest.
