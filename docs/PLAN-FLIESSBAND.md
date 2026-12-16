# PLAN – Das KI-Fließband (ki-standheute.online)

Stand: 16.12.2026 · Auftrag Rolle: „das wird unser Meilenstein … der lebende Beweis … wie ein Fließband: der User kommt, stellt sich drauf und sieht, was er machen will, was er dafür braucht, so geht das – und das machen wir zusammen. Tutorials, fertig, Feinjustierung, Skalierung, Monitoring.“

Dieser Plan ist die Grundlage für alle Fenster, die an ki-standheute arbeiten. Die Einbindung in den LEITSTAND macht der Leitstand-Agent; ki-standheute liefert dafür die Schnittstellen aus Kapitel 8.

---

## 1. Die Idee in einem Satz

**Wir zeigen nicht, wie man mit KI ein digitales Geschäft aufbauen könnte – wir zeigen, wie wir es tun. Live, mit echten Zahlen, echten Fehlern und dem Bauplan zum Nachbauen.**

Grundlage ist ein System, das es schon gibt: sieben Portale, jedes mit eigenem Claude-Fenster, ein gemeinsames Regelwerk (GEMEINSAM/REGELN.md), ein gemeinsames Gedächtnis (LEHREN.md) und ein Leitstand, der täglich alles misst, prüft und eine Morgenrunde abhält.

## 2. Alleinstellungsmerkmal

### 2.1 Was die anderen zeigen (Annahme, vor dem Start mit einer Stichprobe prüfen)
- Kurse und Gurus mit Einnahme-Screenshots und „passivem Einkommen“.
- Tool-Listen und Vergleiche ohne eigene Messung, oft mit Partnerlinks sortiert.
- Einzelne Tutorials („Lovable in 10 Minuten“) ohne den Weg davor und danach: Recht, Betrieb, Kosten, Wachstum.

### 2.2 Was nur wir zeigen können
| Merkmal | Beleg, den es schon gibt |
|---|---|
| **Der lebende Beweis:** ein echtes Netz aus 7 (+1) Seiten, gebaut und betrieben mit KI | LEITSTAND, Chronik aus git (Commits, aktive Tage) |
| **KI-Team mit gemeinsamem Gedächtnis:** was ein Portal lernt, übernehmen die anderen | 56 Lehren in LEHREN.md, Lehren-Netz im Leitstand |
| **Ehrlichkeitsregeln:** keine erfundene Zahl, jede Zahl mit Quelle und Stand | REGELN.md, Prüfer in der Morgenrunde („79 ✓ 0 ✗“) |
| **Echte Fehler mit Datum:** SSL-Ausfall 20.11., 115 Deploys ≈ 1.725 Credits am 28.11., Affiliate-Portale ohne eigene Daten fallen bei Google auf fast null (LEHRE BELLA 12.12.) | Leitstand, LEHREN.md |
| **Automatische Regelprüfung:** 20 Regeln × 7 Portale, täglich | Regel-Matrix im Leitstand |
| **Echte Partnerprogramm-Erfahrung:** welche Programme annehmen, ablehnen, was sie verlangen | unsere Anmeldungen seit 12/2026 (HeyGen ab 5.000 Followern, Lovable ab 10.000 Besuchern, Synthesia lehnt Freemail ab, Pictory prüft von Hand …) |
| **Die Seite ist selbst Teil des Beweises:** ki-standheute wird mit genau dem Fließband gebaut, das sie zeigt | dieses Dokument, CHANGELOG-SEO.md |

**Positionierung:** „Der ehrliche Bauplan für dein digitales Geschäft mit KI – vom ersten Prompt bis zum Leitstand.“
**Ton:** du-Form, Klartext, kein Hype. Keine Einnahme-Versprechen, keine „passives Einkommen“-Sprache.

### 2.3 Warum das bei Google trägt
LEHRE BELLA 12.12.2026: Die Katalog- und Affiliate-Portale ohne eigene Daten fallen nach Juni/Juli auf fast null; nur TWM mit eigenen Daten wächst. Darum braucht jede Seite des Fließbands **eigene Daten oder eigene Erfahrung** (Kapitel 5). Eine reine Vergleichsseite ohne beides wird nicht gebaut.

---

## 3. Das Fließband – Aufbau für den Nutzer

Ein durchgehender Weg in 8 Stationen. Jede Station ist eine eigene URL (SEO), alle hängen an einer sichtbaren Bandleiste (Fortschritt, „du bist hier“).

```
[0 Was willst du?] → [1 Was brauchst du?] → [2 So geht das] → [3 Zusammen bauen]
        → [4 Fertig & startklar] → [5 Feinjustierung] → [6 Skalierung] → [7 Monitoring]
```

### Station 0 – „Was willst du machen?“  (/bauen/)
- 6–8 Ziele als große Karten: **Ratgeber-/Infoseite**, **Vergleichs- und Partnerseite**, **Rechner oder Werkzeug**, **App mit Login und Daten**, **kleiner Shop / digitales Produkt**, **Automatisierung**, **mehrere Projekte („Netz“)**.
- Drei kurze Fragen: Vorwissen (kein Code / etwas / Entwickler), Budget im Monat, Zeit pro Woche.
- Ergebnis: dein persönliches Band (Stationen, Bausteine, Tutorials), gespeichert nur im Browser (localStorage), teilbar per Link-Hash.
- Daneben immer: **„So haben wir es gemacht“** – das passende Portal aus unserem Netz als echtes Beispiel.

### Station 1 – „Was brauchst du dafür?“  (/bauen/bauplan/)
- **Bauplan-Generator:** Baukasten in Schichten
  - KI-Werkzeug: Claude Code / Lovable / Replit / Bolt
  - Code und Versionen: GitHub
  - Daten: Neon / Supabase / Netlify Blobs / keine
  - Hosting: Netlify / Vercel / Railway / Hostinger
  - Mail: Resend
  - Domain
  - Zähler, cookiefrei
  - Partnernetzwerke: Awin, Adcell, Digistore24, PartnerStack
- Je Baustein: wofür, Gratis-Grenze, Kosten pro Monat (**mit Quelle und Stand**), unsere Wahl und warum, Partnerlink offengelegt.
- **Stack-Kostenrechner:** Summe pro Monat, Netlify-Credits-Schätzer nach Deploys pro Woche (aus unserer Lehre: Deploys bündeln).

### Station 2 – „So geht das“  (/bauen/anleitung/…)
Tutorials aus echten Sitzungen. Jedes Tutorial hat dieselbe Form:
1. Ziel, Dauer, Kosten, Vorwissen
2. Schritte mit Bildschirmfotos (eigene)
3. **Prompt-Kit:** Prompts zum Kopieren für Claude oder Lovable
4. **Stolperfallen** aus LEHREN.md, mit Datum
5. Prüfliste: „Woran du merkst, dass es klappt“
6. „So lief es bei uns“: Zeit, Kosten, was schiefging

Erste Tutorial-Reihe (alle schon einmal echt erlebt):
- Domain-Mail mit Resend: info@ in 30 Minuten (inklusive „t-online lehnt Weiterleitung als Spam ab“, 16.12.2026)
- GitHub + Netlify: erste Seite live, Deploys bündeln, Credits sparen
- Partnerlinks richtig: /go/-Weiterleitung, Klickzählung, Offenlegung, rel="sponsored"
- Impressum, Datenschutz, cookiefreier Zähler
- Partnerprogramme beantragen: was sie wirklich verlangen (Erfahrungsbericht mit Tabelle)
- Eigene Daten statt Katalog: warum Google das will (LEHRE BELLA 12.12.)
- Ein Claude-Fenster pro Projekt + gemeinsames Regelwerk (GEMEINSAM)

### Station 3 – „Das machen wir zusammen“  (/bauen/mitmachen/)
- **Mitmach-Modus:** Häkchen pro Schritt, Fortschrittsring, „nächste 3 Schritte“. Alles im Browser, kein Konto.
- **Bau-Assistent:** der vorhandene KI-Helfer (ask.mjs), mit dem Kontext deiner Station und deines Bauplans; Antworten nur zu dem, was auf der Seite belegt ist, sonst „weiß ich nicht“.
- Später, wenn Rolle es will: Newsletter „Bau-Tagebuch“ (Double-Opt-in), Sprechstunde / Beratung als eigenes Angebot.

### Station 4 – „Fertig & startklar“  (/bauen/startklar/)
- **Startklar-Check für deine Seite:** URL eingeben → wir prüfen öffentlich sichtbare Punkte, genau wie die Regel-Matrix des Leitstands:
  - Erreichbarkeit, Antwortzeit, SSL-Resttage
  - HSTS, CSP, nosniff, Referrer-Policy
  - Sitemap, robots.txt, noindex-Pannen, HTML-Größe
  - Impressum- und Datenschutz-Link gefunden
- Höchstens 2 Abrufe pro Sekunde, Rate-Limit, nichts gespeichert außer anonymer Zählung.
- Ergebnis: Ampel + „so behebst du es“ mit Link aufs Tutorial.
- Eigene Daten daraus (nur gesammelt und erst ab ausreichender Menge): „Wie startklar sind KI-gebaute Seiten?“

### Station 5 – „Feinjustierung“  (/bauen/feinjustierung/)
Hebel mit Beleg aus unserem Netz, jeder als kurze Karte (Problem → Messung → Änderung → Ergebnis mit Stand):
- Angebot in den ersten Bildschirm (HANSI: Partnerklicks 0 → 11 in 7 Tagen)
- Systemschrift statt Webschrift (HOL: TBT 431 → 149 ms)
- Startseite aus dem Cache, HTML unter 250 KB (BELLA)
- Klickrate in Google: Titel und Description; Messruhe nach Änderungen (TWM: erst nach drei Wochen auswerten)
- Bot-Bremse ohne Googlebot auszusperren (HANSI/BELLA 12/2026, Ergebnis abwarten)

### Station 6 – „Skalierung“  (/bauen/skalierung/)
- Von 1 auf 7 Seiten: gemeinsames Regelwerk, Lehren-Datei, ein Fenster pro Projekt, fester Liefertag pro Seite, Credit-Budget.
- Fehlerkosten mit Zahlen: 115 Deploys ≈ 1.725 Credits (28.11.2026).
- Vorlagen zum Mitnehmen: REGELN-Grundgerüst, LEHREN-Format, CLAUDE.md-Muster (bereinigt, ohne Schlüssel und Interna).

### Station 7 – „Monitoring“  (/bauen/monitoring/)
- **Schaufenster:** Ausschnitt aus dem echten Leitstand, gerundet, mit Stand
  - Aufrufe im Netz (7 Tage)
  - Regeln erfüllt (x von y)
  - Lehren im Gedächtnis
  - Commits in 30 Tagen
  - Anteil der Besuche über KI-Assistenten
- „Mini-Leitstand selbst bauen“: Zähler, Search Console API, PageSpeed, tägliche Runde, Leitplanken für Autopiloten (Notaus, Credit-Wächter, Live-Check + Rückweg).

### Querschnitt „Der lebende Beweis“  (/beweis/)
- Live-Schaufenster (s. Station 7), Chronik (git), **Lehren-Archiv** (öffentlich freigegebene Lehren mit Datum), „Heute im Team“ (gekürzte, freigegebene Morgenrunde).
- Diese Seite ist der Aufhänger für Presse, LinkedIn und die Fortbildung „Fachexperte für Generative KI“.

---

## 4. Wie es zum bestehenden ki-standheute passt
- Die bestehende Startseite bleibt: KI-Handbuch, Anbieter, Preise, News, Lehrer, Finder, Kosten, Quiz.
- Neu im Menü: **„Mit KI bauen“** (Fließband) und **„Der Beweis“**.
- Auf der Startseite kommt ein Band-Einstieg in den ersten Bildschirm (Lehre HANSI: Angebot oben).
- Die Inhalte für Lehrer und kleine Firmen bleiben. Sie sind eine eigene Zielgruppe und ein Einstieg ins Fließband („Station 0: Ratgeberseite“).

## 5. Eigene Daten (Pflicht, sonst wird nicht gebaut)
| Datensatz | Quelle | Wer liefert |
|---|---|---|
| Kostenbuch: echte Monatskosten je Werkzeug (Netlify, Domains, Resend, Claude …) | Rechnungen / Konten | **Rolle** (Zahlen), Fenster trägt ein |
| Preis- und Gratis-Grenzen-Tabelle der Bausteine | offizielle Preisseiten, Abrufdatum | tägliche Recherche (vorhandene daily-research erweitern) + Prüfung |
| Partnerprogramm-Report: beantragt, angenommen, abgelehnt, Bedingungen, Provision | eigene Anmeldungen | ki-standheute-Fenster |
| Netz-Kennzahlen (gerundet) | LEITSTAND-Schnittstelle (Kap. 8.3) | Leitstand-Agent |
| Lehren (öffentlich freigegeben) | LEHREN.md | Leitstand-Agent + Rolles Freigabe |
| Startklar-Check-Statistik (gesammelt, anonym) | eigenes Werkzeug | ab genug Prüfungen |
| Bau-Zeiten: wie lange hat Tutorial X bei uns gedauert | Sitzungsprotokolle | Fenster |

Regeln für alle Zahlen: Quelle und Stand daneben; Zahlen im Text setzt der Build aus den Daten ein, nie von Hand getippt (wie TWM §96.6); fehlt eine Zahl, bleibt sie weg.

## 6. Geld (bleibt Rolles Entscheidung)
1. **Partnerlinks** in Station 1/2: Webflow, Framer, Netlify, Railway, Softr, Glide, Hostinger, Make, Zapier, ElevenLabs …
   - Immer offengelegt.
   - Die Reihenfolge richtet sich nie nach Provision.
   - Unsere echte Wahl steht immer zuerst, auch wenn sie nichts zahlt (Neon, Supabase, GitHub).
2. **Digistore-Produkte** passend zum Thema (KI-Kompetenz-Toolkit ist schon drin).
3. **Eigene Produkte, später:** Bauplan-Paket (Vorlagen REGELN/LEHREN/CLAUDE.md, Mini-Leitstand-Starter), Kurs, Begleitung „Wir bauen deine erste Seite zusammen“. Preise, Steuer und Rechtliches entscheidet Rolle.

## 7. Bauweise auf ki-standheute (Technik)
- Bleibt statisch: `public/` → `dist/` über `scripts/build.mjs`, Prüfung über `scripts/check.mjs`. Kein zweiter Stack, kein Framework-Wechsel.
- **Daten getrennt vom Layout:**
  - `data/band/ziele.json`: Station 0
  - `data/band/bausteine.json`: Station 1, je Baustein Preis, Grenze, Quelle, Stand, Partner-Slug
  - `data/band/anleitungen/*.json` oder `*.md`: Station 2
  - `data/band/hebel.json`: Station 5
  - `data/schaufenster.json`: Momentaufnahme mit Stand, bis die Leitstand-Schnittstelle live ist
- Der Build erzeugt je Station und Anleitung eine eigene HTML-Seite, dazu Sitemap-Einträge, Brotkrumen und JSON-LD (HowTo / Article).
- `check.mjs` wird strenger:
  - jede Zahl in den Daten braucht `quelle` und `stand`
  - Stand älter als 60 Tage → Warnung
  - tote interne Links → Abbruch
  - Partnerlink ohne Offenlegung → Abbruch
  - Startseiten-HTML über 250 KB → Abbruch
- Neue Functions: `startklar.mjs` (/api/startklar, Rate-Limit, ≤ 2 Abrufe/s, Zeitlimit), Zähler v2 (Kap. 8.2).
- Sicherheits-Header ergänzen: HSTS und CSP in netlify.toml. Heute fehlen beide, der Leitstand prüft sie.
- Deploys bündeln: höchstens 1 Produktiv-Deploy pro Woche am festen Liefertag (Kap. 9). Netlify-Credits sind knapp.

## 8. Bereit für den LEITSTAND (Vorgaben für ki-standheute; die Einbindung macht der Leitstand-Agent)

### 8.1 Regeln und Arbeitsweise
- `CLAUDE.md` im Repo mit der Einbinde-Zeile `> **Gemeinsame Regeln aller Projekte:** @../GEMEINSAM/REGELN.md – vor einem neuen Paket auch ../GEMEINSAM/LEHREN.md und IDEEN.md lesen.` und dem Kürzel (Vorschlag **KSH**).
- `CHANGELOG-SEO.md` ab dem ersten Bündel: jede SEO-wirksame Änderung mit Datum.
- Arbeitsbaum sauber, keine fertigen Commits lokal liegen lassen.
- Netlify-Projekt **ki-standheute** (Site-ID 99544eb5-1144-4ee8-83ca-4474169094fb, Konto ph-schwertfechter). Achtung: Das Repo ist zusätzlich mit einem fremden Projekt „standheute“ (anderes Konto) verknüpft; das nie anfassen.

### 8.2 Zähler v2 (cookiefrei, wie HV/SAM/HMV)
- Vorlage: `handyvertrag-app/src/lib/zaehler/` (kern + speicher), nach JavaScript übertragen.
- Ereignisse:
  - Aufruf (Seite, Herkunft)
  - sichtbare Zeit
  - Scrolltiefe
  - Partnerklick (je Slug und Platz; die bestehende /go/-Zählung wird angebunden)
  - Ziele (Station erreicht, Häkchen gesetzt, Startklar-Check ausgeführt)
- Speicher: Netlify Blobs, Store `zaehler`. Nie personenbezogen, keine Cookies, keine IP speichern.
- Endpunkte mit Header `x-admin-token`:
  - `GET /zaehler/daten?tage=56` → Tagesliste im DaySummary-Format (`day, views, pages, refs, hours, clicks, …`)
  - `GET /zaehler/cockpit?tage=28`
- Den Schlüssel setzt Rolle als Netlify-Variable. Der Leitstand bekommt ihn als `KSH_KEY`.

### 8.3 Schaufenster-Schnittstelle (wünscht sich ki-standheute vom Leitstand)
- Vorschlag: `GET https://leitstand-portale.netlify.app/api/schaufenster`, öffentlich, gerundet, ohne Geldbeträge.
- Antwort: `{stand, aufrufe7, regeln:{erfuellt,gesamt}, lehren:n, commits30, kiAnteil, portale:[{kuerzel, aufrufe7Gerundet, gesundheit}], lehrenOeffentlich:[{datum, von, text}]}`
- ki-standheute lädt sie beim Build und optional im Browser. Ohne Antwort nimmt es `data/schaufenster.json` mit Stand-Datum.
- Was öffentlich sein darf (Domains der Portale? Geld? welche Lehren?), entscheidet Rolle (Kap. 11).

## 9. Ablauf in Bündeln (jedes Bündel = 1 Deploy)
| Bündel | Inhalt | Deploy |
|---|---|---|
| **B0 Fundament** | CLAUDE.md, CHANGELOG-SEO.md, Datenmodell, strengeres check.mjs, HSTS/CSP, Zähler v2. Parallel: Partner-Anmeldungen (Webflow, Framer, Netlify, Railway, Softr, Glide) | 1 |
| **B1 Rohbau** | Station 0 + 1 (Ziele, Bauplan, Kostenrechner), Bandleiste, Menü, Einstieg auf der Startseite, 3 Leit-Tutorials (Resend-Mail, GitHub+Netlify, Partnerlinks richtig), /beweis/ mit Momentaufnahme | 1 |
| **B2 Werkzeuge** | Startklar-Check, Mitmach-Modus, Prompt-Kits, Bau-Assistent mit Stationskontext, Partnerprogramm-Report | 1 |
| **B3 Beweis live** | Schaufenster live über die Leitstand-Schnittstelle, Lehren-Archiv, Chronik | 1, sobald der Leitstand-Agent die Schnittstelle liefert |
| **B4 Oben raus** | Stationen 5–7 voll, Reihe „Mini-Leitstand selbst bauen“, Vorlagen-Paket | 1–2 |
| **B5 Messen** | Nach jedem Bündel 3 Wochen Messruhe, dann auswerten: Search Console (Impressionen, Klickrate je Station), Partnerklicks je Station, Häkchen, Check-Läufe | – |

Vorschlag Liefertag: **Samstag**. Der ist im Netz noch frei: Mo TWM, Di HANSI, Mi BELLA, Do HV, Fr SAM, So HOL.

## 10. Woran wir Erfolg messen (Ziele erst nach der ersten Messung festlegen, nichts schätzen)
- Google: Impressionen und Klicks je Station (Search Console, ab Woche 3).
- Band: Anteil der Besucher von Station 0 → 1 → 2 (Zähler-Ziele).
- Partnerklicks je Station und Platz.
- Startklar-Checks pro Woche.
- Besuche über KI-Assistenten (ChatGPT, Perplexity, Gemini).

## 11. Entscheidungen Rolle (16.12.2026)
1. **Offenheit:** Domains der Portale, Besucher, Aufrufe und Klicks dürfen öffentlich sein. **Nie Geldbeträge** (keine Provision, kein Umsatz).
2. **Kostenbuch:** ja, echte Kosten zeigen. Netlify immer im Pro-Tarif. Beträge mit Quelle und Stand; fehlende Beträge liefert Rolle.
3. **Name:** Menü/Bereich **„Mit KI bauen“** (Suchbegriff), das Produkt darin heißt **„Das KI-Fließband“** (Rolle hat die Wahl dem Fenster überlassen).
4. **Gesicht:** Rolles Geschichte ja (Erbauer, Fortbildung), **kein Foto**. Öffentlich nur „R. Schwertfechter“.
5. **Eigene Produkte:** ja (Vorlagen-Paket, Kurs, Begleitung). Auf der Seite trotzdem keine Einnahme-Versprechen.
6. **Liefertag Samstag:** vorgeschlagen, noch nicht ausdrücklich bestätigt.

## 12. Risiken und wie wir sie klein halten
- **Interna verraten:** Keine Schlüssel, Site-IDs, Konten oder Rohdaten öffentlich, nur freigegebene, gerundete Zahlen.
- **Hype-Falle:** keine Einnahme-Versprechen; Fehler genauso groß zeigen wie Erfolge.
- **Masse statt Klasse:** Jede Anleitung muss einmal echt durchgespielt sein, bevor sie online geht. Kein KI-Massentext.
- **Credits:** Bündel und Liefertag; vor jedem Push prüfen, was gebaut wird.
- **Veraltete Preise:** Stand-Datum Pflicht, Warnung ab 60 Tagen, die tägliche Recherche prüft nach.
- **Startklar-Check als Angriffswerkzeug:** nur öffentliche Startseite plus robots.txt und Sitemap, Rate-Limit, keine internen Adressen (localhost, private Netze) erlauben.
