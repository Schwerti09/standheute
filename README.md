# StandHeute

Responsive, statische Informations- und Lernwebsite rund um neun KI-Systeme.

## Lokal starten

Die Website benötigt keinen Build-Schritt. Öffne `index.html` direkt im Browser oder starte einen lokalen statischen Server.

## Netlify-Deployment

Das Repository ist für Netlify als statische Website vorbereitet:

- Build command: leer lassen
- Publish directory: `.`
- Base directory: leer lassen
- Functions directory: nicht erforderlich

Netlify kann nach dem Verbinden des GitHub-Repositories direkt deployen. Die Datei `netlify.toml` setzt das Publish-Verzeichnis bereits auf das Repository-Wurzelverzeichnis.

## Wichtige Hinweise

- Die interaktiven Lernmodule laufen lokal im Browser.
- Der KI-Lehrer verwendet vorbereitete Demo-Erklärungen. Es ist keine Live-KI-API angebunden.
- Preis- und Funktionsangaben sind redaktionelle Momentaufnahmen und müssen vor Veröffentlichung anhand von Originalquellen geprüft und aktuell gehalten werden.
- Für echte KI-Antworten später ausschließlich eine serverseitige Funktion mit geschützten API-Schlüsseln verwenden; niemals API-Schlüssel in `index.html` ablegen.
