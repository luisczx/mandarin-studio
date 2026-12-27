# Mandarin Studio – HSK 1–9 (Phase 1 bis 3)

Progressive Web App zum Lernen von Mandarin (vereinfachte Zeichen) nach **HSK 3.0 (Standard GF0025-2021), Stufen 1–9** (7–9 als gemeinsame Stufe wie im Standard).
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
js/tts.js                                    Ton: Aufnahmen für Silben und Wörter (über das Pinyin gesucht), sonst Sprachausgabe
js/quests.js                                 Tagesaufgaben (drei pro Tag, gezählt aus der Lernhistorie) und Tagessiegel
js/journey.js                                Reise durch China: Karte, Etappen, Postkarten (eigene, vereinfachte Zeichnung)
js/content/*.js                              Grammatik (61 Punkte), Satzbank und 21 Geschichten (eigene Inhalte)
data/words.json  chars.json  dict.json       aufbereitete Daten HSK 1–3 (siehe tools/build-data.ps1)
data/words-high.json  chars-high.json        dasselbe für HSK 4–9 (siehe tools/build-levels-high.ps1)
data/strokes/level-N.json                    Strichdaten der 2 970 Lehrplan-Zeichen (level-7 = HSK 7–9)
tools/curated/level-*.tsv                    kuratierte Pinyin + deutsche Bedeutungen + Hinweise (HSK 1–3)
tools/curated/level-4.txt … level-7.txt      dasselbe für HSK 4–6 (Format Wort=Deutsch); level-7 nur Lesungen
data/audio/v1/                               Aufnahmen in Paketen + index.json (siehe tools/build-audio.ps1)
tools/build-data.ps1, tools/serve.ps1        Datenaufbereitung, lokaler Testserver
tools/build-audio.ps1, audio-choice.json     wählt und bündelt die Aufnahmen; tone-check.js misst ihre Töne im Browser
```

Kein Build-Schritt, keine Server-Komponente: Die Seite läuft als statische Dateien auf GitHub Pages.
Deutsche Bedeutungen für HSK 7–9 ergänzen: Zeilen `Wort=Deutsch` in `tools/curated/level-7.txt` eintragen und `tools/build-levels-high.ps1` ausführen.

## Stand: implementiert

**Phase 1 – Fundament**
- Dashboard mit „Weiterlernen“ (angefangene Lektion → fällige Wiederholungen → nächste Lektion), Statistik, 14-Tage-Historie
- Lernpfad HSK 1–9: 1 100 Lektionen à 10 Wörter in 186 aufklappbaren Kapiteln, neue Zeichen je Lektion, Grammatik verteilt
- Lektionsablauf: Einführung → Vokabeln → Schreiben → Grammatik → Lesen → Abschlusstest (Bestehen ab 60 %) → Fehleranalyse → gespeichert
- Vokabeltrainer: Abrufen (Karteikarte), 中→DE, DE→中, Pinyin→Zeichen, Zeichen→Lesung, Lückentext, Satzbau, Schreiben, Diktat, Gemischt; Auswahl nach Stufe/Lektionen/fällig/schwierig/„Meine Liste“; Wortliste mit Suche und Detailansicht
- Spaced Repetition für Vokabeln und Zeichen (schwierige häufiger)
- Grammatik: 61 Punkte (HSK 1: 15, HSK 2: 12, HSK 3: 10, HSK 4–6: je 8) mit Erklärung, Satzstruktur, Beispielen (Pinyin, Deutsch), typischen Fehlern, Vergleich, Übungen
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
- 21 Geschichten (je 5 für HSK 1–3, je 2 für HSK 4–6) mit Verständnisfragen; Pinyin (aus / nur neue Wörter / an), Deutsch (aus / pro Wort / pro Satz) und Schriftgröße einstellbar
- Kurztexte aus gelernten Wörtern; eigene Texte einfügen (Format „中文 | Deutsch“) samt kopierbarer Anfrage an Claude
- Zeichen vergleichen (ähnliche Zeichen, eigene Verwechslungen) und Zeichen nach Bausteinen
- Tagesplan (5/10/20 Minuten), Sicherungs-Erinnerung
- Reise durch China (Karte und Postkarten zum Lernpfad), drei Tagesaufgaben mit Tagessiegel
- Tonübung und Tonvergleich mit echten Aufnahmen; Aufnahmen auf Wunsch komplett offline

## Bekannte Einschränkungen (transparent)
- **Geschichten**: KI-gestützt geschrieben, nicht muttersprachlich lektoriert. Die Kurztexte aus gelernten Wörtern beruhen auf sechs Satzgerüsten und wiederholen sich mit der Zeit.
- **Deutsche Bedeutungen**: Alle 5 363 Wörter von HSK 1–6 sind kuratiert: Pinyin in der gebräuchlichen Lesung (一/不 mit Tonsandhi), deutsche Bedeutung, bei HSK 1–3 auch Hinweise zum Gebrauch. **HSK 7–9 (5 606 Wörter) hat bisher nur englische Bedeutungen aus CC-CEDICT**; bei Wörtern mit mehreren Lesungen wurde die Lesung überwiegend automatisch gewählt. Die Übersetzungen sind von Hand (KI-gestützt) erstellt und nicht von einem Muttersprachler lektoriert – Fehler bitte melden. Englisch (CC-CEDICT) bleibt in den Einstellungen wählbar.
- **Beispielsätze**: aus Grammatik, Satzbank und Geschichten (391 Sätze); viele Wörter, vor allem ab HSK 4, haben noch keinen Beispielsatz.
- **Audio**: Echte Aufnahmen für 1 239 Silben und 5 445 mehrsilbige Wörter (HSK 1–6: 3 262 von 4 313, HSK 7–9: 2 183 von 5 130). Alles andere (Sätze, Geschichten, übrige Wörter, 了 und 着) liest die Sprachausgabe des Geräts, erkennbar am gestrichelten Rand. Die Töne der Silben und zweisilbigen Wörter wurden per Tonhöhenmessung mit dem Pinyin verglichen, aber nicht von einem Muttersprachler abgehört. Ob die Sprecher Muttersprachler sind, steht nicht in der Quelle.
- **Erkennung**: In Tests mit simulierter, verzerrter Handschrift ~80 % Treffer auf Platz 1, ~90 % unter den Top 3; echte Stifteingabe ist auf dem Tablet zu prüfen. Die Strichfolge-Bewertung im freien Modus ist eine Heuristik; der geführte Modus (Hanzi Writer) ist strenger.
- **Wortzahl**: 506/750/953/972/1 059/1 123/5 606; weicht leicht vom Standard ab, weil die Quelle einige Varianten trennt oder vereint.
- **Grammatik**: Auswahl ohne HSK 7–9, deckt das offizielle Verzeichnis noch nicht vollständig ab.
- Noch nicht gebaut: Hörverständnis/Aussprache/YouTube (Phase 4), Cloud-Sync.

## Auf dem Tablet testen (GitHub Pages)
1. Neues GitHub-Repository anlegen, **alle Dateien dieses Ordners** hochladen (Weboberfläche: „Add file → Upload files“ – Ordner per Drag & Drop).
2. Repository → Settings → Pages → „Deploy from a branch“, Branch `main`, Ordner `/ (root)` → Save.
3. Nach 1–2 Minuten `https://<benutzer>.github.io/<repo>/` in Chrome auf dem Tablet öffnen.
4. Chrome-Menü → „Zum Startbildschirm hinzufügen“ / „App installieren“. Danach startet die App im Vollbild und funktioniert offline.
5. Für Sätze (Computerstimme): Android-Einstellungen → Text-in-Sprache → Google → Sprachdaten „Chinesisch (Mandarin)“ installieren.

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
| Make Me a Hanzi dictionary.txt (Radikal, Zerlegung, Herkunft) | LGPL-3.0 | in `data/chars.json`, `data/chars-high.json` |
| CC-CEDICT (MDBG) | CC BY-SA 4.0 | `data/dict.json`, englische Bedeutungen – abgeleitete Daten unter gleicher Lizenz |
| complete-hsk-vocabulary (HSK-3.0-Wortlisten) | MIT | `data/words.json`, `data/words-high.json` |
| Audio-CMN (Aufnahmen; Chen Wang, Yue Tan, Nicolas Vion, Hugo Pierre Lopez) | CC BY-SA 4.0 | `data/audio/`, Auswahl, unverändert gebündelt |
| Dexie.js 4.4.7 | Apache-2.0 | `vendor/dexie.min.js` |
| Kuratierte Übersetzungen, Grammatik, Satzbank | eigene Inhalte | |

Lizenztexte: Ordner `LICENSES/`. Die Arphic-, LGPL- und CC-BY-SA-Bedingungen erlauben die Weitergabe auf GitHub Pages, sofern Lizenzhinweise beiliegen (erfüllt).
