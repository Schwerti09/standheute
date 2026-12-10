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
- Optional `GEMINI_MODEL`: Standard `gemini-2.5-flash`.
- Optional `GOOGLE_GEMINI_BASE_URL`: nur setzen, wenn bewusst ein kompatibler Gemini-Gateway-Endpunkt genutzt wird.

API-Key niemals in HTML/Browser-JavaScript oder im Repository hinterlegen. Nach Änderungen an Environment Variables neu deployen.

## Funktionen
- `/.netlify/functions/ask`: Gemini-KI-Lehrer mit Google Search Grounding.
- `/.netlify/functions/research`: recherchiert aktuelle Anbieterinformationen und speichert Ergebnisse in Netlify Blobs.
- `/.netlify/functions/live-data`: liefert den letzten gespeicherten Recherche-Stand.
- `daily-refresh`: automatische tägliche Recherche um 06:00 UTC. In Netlify unter Functions kann sie über **Run now** manuell gestartet werden.

Netlify Blobs speichert den letzten Stand dauerhaft im EU-Frankfurt-Store. Die geplante Funktion läuft nur für den veröffentlichten Production-Deploy.

## Redaktionelle Daten
Die Angaben aus der gelieferten Datei „StandHeute – dein KI-Lehrer“ wurden in die Website übernommen. Die Ausgangsdatei enthält für die Produktmeldungen keine Quellen-URLs. Daher sind sie als Ausgangsbestand gekennzeichnet und nicht automatisch verifiziert. Die Gemini-Live-Recherche ergänzt Webquellen und kennzeichnet Unsicherheiten. Vor öffentlicher Verwendung sind Aussagen und Preise redaktionell zu prüfen.

## Module
Anbieter-Handbuch, Preis-Radar, Neuigkeiten, Gemini-KI-Lehrer, Token-Labor, Notiz-Check, KI-Zeitreise, Agenten-Lernmodul, KI-Finder, Kosten-Rechner, Wissens-Quiz und Browser-Selbsttest.
