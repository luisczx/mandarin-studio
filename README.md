# Mandarin Studio – HSK 1–3 (Phase 1 bis 3)

Progressive Web App zum Lernen von Mandarin (vereinfachte Zeichen) nach **HSK 3.0 (Standard GF0025-2021), Stufen 1–3**.
Optimiert für Tablet + Stift (Xiaomi Pad 7S Pro / Focus Pen Pro). Schwerpunkt: Schriftzeichen lesen und schreiben.

## Architektur

```
index.html, manifest.webmanifest, sw.js      PWA-Hülle, Offline-Cache (Netzwerk zuerst, offline aus dem Cache)
css/app.css                                  Designsystem (hell, Beige/Grau, dunkle Tinte)
js/app.js                                    Navigation + Hash-Router (#/home, #/lesson/1-01, #/char/学 …)
js/db.js                                     IndexedDB über Dexie: kv, words, chars, lessons, grammar, log; JSON-Backup
js/srs.js                                    Spaced Repetition (SM-2-Variante) für Vokabeln und Zeichen
js/data.js                                   lädt Daten, baut Lernpfad (Stufe → Kapitel → Lektion), Segmentierung, Satzbank
js/exercises.js                              Übungsmaschine (9 Vokabel-Übungsarten inkl. Diktat, Grammatik, Schreiben)
js/writing/pad.js                            Schreibfläche: Pointer Events, Stiftdruck, Handballen-Unterdrückung, Radierer
js/writing/strokes.js                        SVG-Vorlage, Strichfolge-Animation, Strichfolge-Bewertung (Heuristik)
js/writing/recognize.js                      Handschrifterkennung (HanziLookupJS, offline) + 4 Ergebnisklassen
js/writing/task.js                           Schreibaufgaben: Nachzeichnen, frei mit Hinweis, Gedächtnis, geführt (Hanzi Writer)
js/views/*.js                                Seiten: Start, Lernpfad, Lektion, Vokabeln, Schreiben, Zeichen, Grammatik, …
js/reader.js                                 Lesetext mit Schaltern für Pinyin, Deutsch, Schriftgröße
js/generate.js                               Kurztexte aus gelernten Wörtern (Satzbausteine, offline, ohne KI)
js/backup.js                                 Export und Sicherungs-Erinnerung
js/content/*.js                              Grammatik (37 Punkte), Satzbank und 15 Geschichten (eigene Inhalte)
data/words.json  chars.json  dict.json       aufbereitete Daten (siehe tools/build-data.ps1)
data/strokes/level-N.json                    Strichdaten der 899 Lehrplan-Zeichen
tools/curated/level-*.tsv                    kuratierte Pinyin + deutsche Bedeutungen + Hinweise (HSK 1–3)
tools/build-data.ps1, tools/serve.ps1        Datenaufbereitung, lokaler Testserver
```

Kein Build-Schritt, keine Server-Komponente: Die Seite läuft als statische Dateien auf GitHub Pages.
Erweiterung über HSK 3 hinaus: `LEVELS` in `js/data.js` erweitern, Wortliste in `tools/build-data.ps1` ergänzen, Grammatikdatei `grammar-4.js` anlegen.

## Stand: implementiert

**Phase 1 – Fundament**
- Dashboard mit „Weiterlernen“ (angefangene Lektion → fällige Wiederholungen → nächste Lektion), Statistik, 14-Tage-Historie
- Lernpfad HSK 1–3: 222 Lektionen à 10 Wörter in 38 Kapiteln, neue Zeichen je Lektion, Grammatik verteilt
- Lektionsablauf: Einführung → Vokabeln → Schreiben → Grammatik → Lesen → Abschlusstest (Bestehen ab 60 %) → Fehleranalyse → gespeichert
- Vokabeltrainer: Abrufen (Karteikarte), 中→DE, DE→中, Pinyin→Zeichen, Zeichen→Lesung, Lückentext, Satzbau, Schreiben, Diktat, Gemischt; Auswahl nach Stufe/Lektionen/fällig/schwierig/„Meine Liste“; Wortliste mit Suche und Detailansicht
- Spaced Repetition für Vokabeln und Zeichen (schwierige häufiger)
- Grammatik: 37 Punkte (HSK 1: 15, HSK 2: 12, HSK 3: 10) mit Erklärung, Satzstruktur, Beispielen (Pinyin, Deutsch), typischen Fehlern, Vergleich, Übungen
- Pinyin-Vorkurs (kompakt, überspringbar) mit Tonhörübung
- Automatische Speicherung (IndexedDB), Fortsetzen an letzter Stelle, JSON-Export/-Import, Anfrage auf dauerhaften Speicher

**Phase 2 – Schreiben**
- Strichfolge-Animation: Play/Pause, Strich vor/zurück, Schrittmodus, Geschwindigkeit, Strichnummern, Strichzahl
- Nachzeichnen über transparente Vorlage (Deckkraft einstellbar)
- Mit Hilfe: geführter Modus (Hanzi Writer prüft jeden Strich) oder frei mit „nächster Strich“-Hinweis
- Ohne Hilfe: aus dem Gedächtnis (Bedeutung/Wort mit Lücke, optional 1,5 s Aufblitzen)
- Echte Handschrifterkennung (offline, ~9 500 Zeichen): zeigt das erkannte Zeichen mit Pinyin und Bedeutung; Ergebnisse: richtig / anderes Zeichen / nicht eindeutig / keine verwertbare Eingabe
- Strichfolge wird **getrennt** von der Erkennung bewertet (Reihenfolge, Richtung, Strichzahl)
- Schreibfortschritt je Zeichen: Status (neu/in Arbeit/unsicher/beherrscht), Versuche, Erkennungsquote, Gedächtnis-Treffer, häufige Verwechslungen, Strichfolgefehler, letzte Wiederholung, nächste Fälligkeit
- „Freies Schreiben“: beliebiges Zeichen schreiben und erkennen lassen

**Phase 3 – Lesen**
- 15 Geschichten (je 5 pro Stufe) mit Verständnisfragen; Pinyin (aus / nur neue Wörter / an), Deutsch (aus / pro Wort / pro Satz) und Schriftgröße einstellbar
- Kurztexte aus gelernten Wörtern; eigene Texte einfügen (Format „中文 | Deutsch“) samt kopierbarer Anfrage an Claude
- Zeichen vergleichen (ähnliche Zeichen, eigene Verwechslungen) und Zeichen nach Bausteinen
- Tagesplan (5/10/20 Minuten), Sicherungs-Erinnerung

## Bekannte Einschränkungen (transparent)
- **Geschichten**: KI-gestützt geschrieben, nicht muttersprachlich lektoriert. Die Kurztexte aus gelernten Wörtern beruhen auf sechs Satzgerüsten und wiederholen sich mit der Zeit.
- **Deutsche Bedeutungen**: Alle 2 209 Wörter (HSK 1–3) sind kuratiert: Pinyin in der gebräuchlichen Lesung (一/不 mit Tonsandhi), deutsche Bedeutung, Hinweise zu Gebrauch und Mehrfachlesungen. Die Übersetzungen sind von Hand (KI-gestützt) erstellt und nicht von einem Muttersprachler lektoriert – Fehler bitte melden. Englisch (CC-CEDICT) bleibt in den Einstellungen wählbar.
- **Beispielsätze**: aus Grammatik, Satzbank und Geschichten (294 Sätze); viele Wörter haben noch keinen Beispielsatz.
- **Audio**: Sprachausgabe des Geräts (Web Speech API), keine Muttersprachler-Aufnahmen.
- **Erkennung**: In Tests mit simulierter, verzerrter Handschrift ~80 % Treffer auf Platz 1, ~90 % unter den Top 3; echte Stifteingabe ist auf dem Tablet zu prüfen. Die Strichfolge-Bewertung im freien Modus ist eine Heuristik; der geführte Modus (Hanzi Writer) ist strenger.
- **Wortzahl**: 506/750/953 statt offiziell 500/772/973 (die Quelle trennt/vereint einige Varianten).
- **Grammatik**: Auswahl, deckt das offizielle Verzeichnis noch nicht vollständig ab.
- Noch nicht gebaut: Hörverständnis/Aussprache/YouTube (Phase 4), Cloud-Sync.

## Auf dem Tablet testen (GitHub Pages)
1. Neues GitHub-Repository anlegen, **alle Dateien dieses Ordners** hochladen (Weboberfläche: „Add file → Upload files“ – Ordner per Drag & Drop).
2. Repository → Settings → Pages → „Deploy from a branch“, Branch `main`, Ordner `/ (root)` → Save.
3. Nach 1–2 Minuten `https://<benutzer>.github.io/<repo>/` in Chrome auf dem Tablet öffnen.
4. Chrome-Menü → „Zum Startbildschirm hinzufügen“ / „App installieren“. Danach startet die App im Vollbild und funktioniert offline.
5. Für die Sprachausgabe: Android-Einstellungen → Text-in-Sprache → Google → Sprachdaten „Chinesisch (Mandarin)“ installieren.

Lokal am PC: `powershell -ExecutionPolicy Bypass -File tools\serve.ps1` → http://localhost:8321

## Daten neu erzeugen
Rohdaten in einen Ordner laden (Quellen siehe unten; `hanzi-writer-data` aus dem npm-Paket entpacken) und
`powershell -ExecutionPolicy Bypass -File tools\build-data.ps1 -Src <Ordner>` ausführen. Kuratierte Einträge in `tools/curated/level-N.tsv` haben Vorrang.

## Quellen und Lizenzen (geprüft)
| Komponente | Lizenz | Hinweis |
|---|---|---|
| Eigener Code dieser App | **GPL-3.0** | erforderlich, da HanziLookupJS GPL-3.0 ist |
| HanziLookupJS (Erkennung) | GPL-3.0 | `vendor/hanzilookup.min.js` |
| mmah.json (Erkennungsdaten) | Arphic Public License | aus Make Me a Hanzi graphics.txt |
| Hanzi Writer 3.7.3 | MIT | `vendor/hanzi-writer.min.js` |
| hanzi-writer-data 2.0.1 / Make Me a Hanzi graphics.txt | Arphic Public License | `data/strokes/` |
| Make Me a Hanzi dictionary.txt (Radikal, Zerlegung, Herkunft) | LGPL-3.0 | in `data/chars.json` |
| CC-CEDICT (MDBG) | CC BY-SA 4.0 | `data/dict.json`, englische Bedeutungen – abgeleitete Daten unter gleicher Lizenz |
| complete-hsk-vocabulary (HSK-3.0-Wortlisten) | MIT | `data/words.json` |
| Dexie.js 4.4.7 | Apache-2.0 | `vendor/dexie.min.js` |
| Kuratierte Übersetzungen, Grammatik, Satzbank | eigene Inhalte | |

Lizenztexte: Ordner `LICENSES/`. Die Arphic-, LGPL- und CC-BY-SA-Bedingungen erlauben die Weitergabe auf GitHub Pages, sofern Lizenzhinweise beiliegen (erfüllt).
