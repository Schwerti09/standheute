# StandHeute · Das lebendige KI-Handbuch

Eine hochwertige, responsive KI-Wissensplattform mit neun Anbieterprofilen, vollständiger Übernahme der gelieferten Handbuch-Angaben, interaktiven Lernmodulen, Gemini-KI-Lehrer und Web-Recherche.

## Netlify-Deployment
- Build command: `npm run build`
- Publish directory: `dist`
- Functions directory: `netlify/functions` (in netlify.toml gesetzt)
- Node.js 20 oder neuer empfohlen

## Umgebungsvariablen
In Netlify unter Project configuration → Environment variables:
- `GEMINI_API_KEY`: Google AI Studio API-Key, Scope muss **Functions** enthalten.
- Optional `GEMINI_MODEL`: Standard `gemini-3.8-flash` (muss für deinen Google-API-Key freigeschaltet sein).

API-Key niemals in HTML/Browser-JavaScript oder im Repository hinterlegen. Nach Änderungen an Environment Variables neu deployen.

## Funktionen
- `/.netlify/functions/ask`: Gemini-KI-Lehrer mit Google Search Grounding.
- `/.netlify/functions/research`: recherchiert aktuelle Anbieterinformationen und speichert Ergebnisse in Netlify Blobs.
- `/.netlify/functions/live-data`: liefert den letzten gespeicherten Recherche-Stand.
- `daily-refresh`: täglicher Scheduler um 06:00 UTC; startet `daily-research-background`.
- `daily-research-background`: führt die längere Gemini-Recherche im Background aus und speichert das Ergebnis. In Netlify kann der Scheduler unter Functions über **Run now** manuell gestartet werden.

Netlify Blobs speichert den letzten Stand dauerhaft im EU-Frankfurt-Store. Der Scheduler läuft nur für den veröffentlichten Production-Deploy. Der eigentliche Recherchejob läuft als Background Function und hat dadurch ein längeres Ausführungsfenster.

## Redaktionelle Daten
Die Angaben aus der gelieferten Datei „StandHeute – dein KI-Lehrer“ wurden in die Website übernommen. Die Ausgangsdatei enthält für die Produktmeldungen keine Quellen-URLs. Daher sind sie als Ausgangsbestand gekennzeichnet und nicht automatisch verifiziert. Die Gemini-Live-Recherche ergänzt Webquellen und kennzeichnet Unsicherheiten. Vor öffentlicher Verwendung sind Aussagen und Preise redaktionell zu prüfen.

## Module
Anbieter-Handbuch, Preis-Radar, Neuigkeiten, Gemini-KI-Lehrer, Token-Labor, Notiz-Check, KI-Zeitreise, Agenten-Lernmodul, KI-Finder, Kosten-Rechner, Wissens-Quiz und Browser-Selbsttest.
