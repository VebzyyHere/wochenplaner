# Werkzeug

Die Skripte laden `../index.html` im Browser mit lokalen Testdaten. Für die vollständige
Prüfkette und die Besonderheiten beim PWA-Test siehe [Prüfanleitung](../.claude/skills/verify/SKILL.md).

## Einrichten

Version 1.48 ergänzt `waage.js`: Wochenwaage (Rechnung je Bereich über die ganze Woche, Rasterkopf bleibt 56 px,
Legende im Wochen-Blatt nur im Belegt-Gesicht, Telefon ohne Balken im Rasterkopf). Feste Uhr Mi 5.8.2026.
`lieblinge.js`: „Oft geplant" im neuen Eintrag (Ableitung aus mehrfach Geplantem, Tipp füllt vor, nichts gespeichert
vor dem Fußknopf, nicht in Bearbeiten/Kopie, iPhone SE). Feste Uhr Mi 5.8.2026.
`schnell.js`: Schnelleingabe Termine im neuen Eintrag (Leser `terminAusEingabe()`, „Übernehmen" füllt die Felder, Enter übernimmt statt zu speichern, nichts gespeichert vor „Eintragen").
`fokus.js`: Checkliste am Eintrag (`b.schritte`, migrate, Serie je Tag) und Fokus-Blatt (Laufend-Karte als Tür ohne Mehrhöhe, Ring folgt der Uhr, „Erledigt" über `abhaken()`).
`wuerfel.js`: Ideen würfeln (nur echte Lücken ab jetzt, 200 Würfe ohne Kollision, nichts gespeichert vor dem
Fußknopf, volle Woche, iPhone SE; Ideenglas: `area.ideen` speichern, säubern in `migrate()`, Abgleich,
Herausnehmen). Feste Uhr Mi 5.8.2026.
Version 1.54 ergänzt dort Abschnitt i: Filter mit Stunden im Wochen-Blatt am Telefon, „x von y Einträgen abgehakt“
und offene Checklisten-Punkte im Belegt-Gesicht.
Version 1.55 ergänzt `beispiel.js`: Beispielwoche (`?beispiel`, eigener Speicherplatz, kein Abgleich, echter Plan
unverändert) und die Eintrags-Karte am Telefon (Bereichsraster, „Dazu“ einzeilig, runde Mulde, Fuß ohne Überlappen).
Version 1.56 ergänzt `plaene.js`: mehrere Pläne (Vorlage, offener Plan je Gerät, schraffierte Termine anderer Pläne
bleiben für den Verteiler belegt, Aufgaben/Vorschläge je Plan, Umbenennen/Löschen, migrate/merge, Kopf am Telefon).
Version 1.58 erweitert `beispiel.js` um f): mehrtägiges Festival als ein Balken im Ganztags-Band, zwei Aufgaben bestätigt.

Version 1.47 ergänzt `ausblick.js`: Osterformel, zwölf Feiertage Baden-Württemberg, Brückentag-Tipps,
Monat wischen (echte Touch-Events), Ausblick-Blatt speichert nichts. Feste Uhr Mi 18.11.2026.
`frist.js`: Feiertage im Verteiler frei (Schalter), Frist an Aufgaben, Platz vor der Frist. Feste Uhr Mo 21.12.2026.

Version 1.46 ergänzt `pruefung.js` (Nutzerprüfung 2026-11): Tagesband-Pille heute+gewählt
ohne Überlappung und ohne Höhenzuwachs, Umbruch langer Wörter in der Laufend-Karte,
zugänglicher Name des Wochen-Knopfs, „Kopieren“ im Eintrags-Editor und die
Schnelleingabe „30 min #Bereich“ für Aufgaben.

Version 1.35 erweitert `freude.js` um Wischen zum Abhaken (Touch-Pointer), die
Überblendung beim Ansichtswechsel und die Wochenkarte (Bilanz, PNG 1080×1350, Download);
`iphone.js` prüft den festen Kopf im installierten Modus.

Version 1.34 erweitert `freude.js` um den Ring am Termin (Desktop erst beim Überfahren,
Telefon immer, Abhaken samt Konfetti) und die eingebettete runde Schrift.

Version 1.33 ergänzt `freude.js`: Begrüßung zu fünf festen Uhrzeiten, Etiketten ohne
Großbuchstaben, Welle unter dem Schwerpunkt, „frei"-Aufkleber, Konfetti beim Abhaken
(und keins beim Aufheben oder bei reduzierter Bewegung), einmalige Ziel- und
Tagesmeldung. `iphone.js` prüft zusätzlich den flachen Kopf im installierten Modus.

Version 1.32 ergänzt `iphone.js`: iPhone 15 Pro hoch und quer mit Safe-Areas, die wie auf
dem Gerät schon beim Laden gelten (Temp-Kopie mit Stilblock), Glas-Kopf, senkrechte Leiste
im Querformat, Vorschlagspille in der Kopfzeile, Drehen, aufgeräumter Desktop und
„Passt das noch?". `fuss.js` misst quer die Tab-Knöpfe statt des Leistenbehälters. Die
vollständige Kette umfasst 60 Skripte.

Version 1.31 ergänzt `uebersicht.js`: klebende Blocktitel unter dem echten
Tageskopf (Desktop, Tablet, Telefon), Stunden je Tag im Wochenkopf samt
Tastaturwahl, die Stufenanzeige der Tagesform, den Kalender-Export
(`kalenderIcs()`: RRULE, EXDATE, Faltung, Maskierung, Download) und die
Tastenkürzel `?`, `m`, `w`. Die vollständige Kette umfasst 59 Skripte.

Version 1.28 ergänzt `abschluss.js`: 17 Zusicherungen zu Arbeitsbereichen,
Tablet-Drehung, Datenerhalt, Touch-Navigation und Speicherwarnungen. Die aktuelle
vollständige Kette umfasst 57 Skripte. Desktop-Dragtests öffnen vor dem Ziehen
den Aufgabenbereich über die sichtbare Navigation.

Version 1.27 ergänzt `release.js`: 27 Zusicherungen zu verknüpften
Aufgaben, erneutem Einplanen, Titeländerungen, Wochenzuordnung, ersten Schritten,
Migration, Tastaturbedienung und dynamischer Fußleiste. Die Kette umfasste damals
56 Skripte. Für einen fehlenden Playwright-Browser kann der vorhandene Chrome
über `$env:WP_CHROMIUM = 'C:\Program Files\Google\Chrome\Application\chrome.exe'`
verwendet werden. `alles.js` endet auch bei übersprungenen Server-Tests mit Fehler.

```bash
cd werkzeug
npm init -y
npm install --save-dev playwright
npx playwright install chromium
```

Liegt ein Chromium schon woanders (z.B. in einer Cloud-Umgebung), kann man ihn
angeben, statt einen zweiten herunterzuladen:

```bash
export WP_CHROMIUM=/pfad/zu/chromium     # Windows: $env:WP_CHROMIUM = "..."
```

Ohne die Variable nimmt Playwright seinen eigenen.

## Nach jeder Änderung

| Skript | prüft |
|---|---|
| `node check.js` | JavaScript-Syntax beider Script-Blöcke. Zwei Sekunden, fängt Tippfehler ab, bevor der Browser startet |
| `node statusleiste.js` | iPhone-Kopf und Navigation mit verschiedenen sicheren Rändern, Breite der Nachtkarte, Wechsel zwischen heute und morgen, Tageszeit als Startwert und Erhalt gespeicherter Modi. Auch mit `WP_ENGINE=webkit` ausführbar. |
| `node startbildschirm.js` | Simuliert den Start vom iPhone-Home-Bildschirm mit gleicher und abweichender dynamischer Höhe sowie einen Browserstart. Prüft die Kopfzeilen aller vier Reiter, Raster, Tippflächen, Vorschlagsleiste und Dialog mit und ohne Tastatur. Auch mit `WP_ENGINE=webkit` ausführbar. |
| `node alltagsserien.js` | Prüft Entwürfe im selben Dialog, Uhrzeiten, individuelle Abstände, Monatsende, Werktagsnächte, einzelne und zukünftige Änderungen, Suche, Export und Abgleich. Einschließlich großer Schrift und Tastatur. Auch mit `WP_ENGINE=webkit` ausführbar. |
| `node menuewege.js` | Alle Einstellungsseiten, Zeitfelder, Farbwechsel von Auswahl und Schaltern, Bereiche und Orte mit Rückgängig, Touchflächen im Monat, Kontodialog und Wochenkarte am Jahreswechsel. Auch mit `WP_ENGINE=webkit` ausführbar. |
| `node ideenzeit.js` | 1.000 Würfe mit Zeitfenster und Anfahrt, abgelaufene und gesperrte Vorschläge, eigene Idee, Sonntagabend und Jahreswechsel |
| `node seriengrenzen.js` | Anfang und Ende in der Tagesliste, letzter Serientermin, Checklisten, Suche und Export mit Ausnahmen, Nachtschicht mit Aufgabe, Rückgängig beim Zusammenführen sowie Verschieben und Daueränderung im Raster |
| `node nachlese.js` | Suche und Plantrennung, Tagesabschluss, beide Nachthälften, Serienausnahme mit Schritten, Abgleich und ICS, Rückgängig, freie Zeit als Entwurf und alle Tage beim Jahreswechsel. Auch mit `WP_ENGINE=webkit`. |
| `node eingabezeiten.js` | Konfliktdauer, freie Alternativen, bewusstes Speichern und bestätigte Aufgabenfristen. Auch mit `WP_ENGINE=webkit`. |
| `node startwoche.js` | Erststart am Montag und Sonntag, Wahl der Zielwoche, Beginn der Arbeitstermine, Wochenziele und Kapazitätsprüfung. |
| `node kalenderlesen.js` | Lokale ICS-Datei, Vorschau, übersprungene Formate, Duplikate, zwischenzeitliche Änderungen, Abbruch, Übernahme und Rückgängig. |
| `node audit.js` | **Der wichtigste.** Geht auf einem iPhone SE (320 × 568) durch alle vier Ansichten und siebzehn Dialoge. Meldet: Trefferflächen unter 44 px, waagerechtes Scrollen, abgeschnittenen Text, Dialogfüße außerhalb des Bildes. Legt zu jedem Schritt ein Bild `au-*.png` ab |
| `node dev.js` | Gerätematrix (iPhone SE/13/14 Pro Max, iPad, iPad Pro): zu kleine Ziele, Rasterhöhe |
| `node kontrast.js` | Design-Tokens im `<style>`-Block: fehlende Fallbacks (`var(--x, ...)`), Hex-Werte außerhalb `:root`, WCAG-Kontrast von Text, Buttons und Auswahlzuständen für alle vier Tageszeiten in Hell und Dunkel. Exit-Code 1 bei Fehlern |
| `node kontrastlauf.js` | Kontraste an der **laufenden** App (v1.42): Handy 390 × 844 und Desktop 1440 × 900, je hell und dunkel; Ansichten Heute/Woche/Ziele/Aufgaben (auch „Erledigt" aufgeklappt), Blätter Eintrag, Ziele bearbeiten, Passt das noch?, Monat, Woche, Einstellungen (Menü und jede Seite), Toast und Vorschlagsleiste. Jeder sichtbare Text gegen den wirklich dahinterliegenden Grund (Vorfahren samt flächiger `::before`/`::after` und Deckkraft gemischt, Farben per Canvas nach sRGB): ≥ 4.5:1, große Schrift ≥ 3:1. Bedienelemente ≥ 3:1: Rand/Ring ungefüllter Knöpfe und Felder, Haken-Mulden und abgehakte Haken, Schalter, Symbole in Knöpfen, Steine (massiv, Ring, gestrichelt), tippbare Mulden im Ziele-Blatt, Heute-Ring. Ausnahmen einzeln benannt im Skriptkopf (deaktiviert, vergangene Monatstage/-wochen, blasser Vorschlag-Stein). Druckt das Minimum je Thema. Exit-Code 1 bei jedem Fall unter Soll |
| `node hover.js` | Der Primärknopf unter echtem Zeiger: die Kaskade muss im `:hover`-Zustand wirklich die Primär-Regel liefern, nicht die gleich spezifische generische `.btn:hover`-Fläche — WCAG-Kontrast von Schrift auf Hintergrund an einer Sonde `.btn.btn--primary`, Hell und Dunkel. Exit-Code 1 bei Fehlern |
| `node ansichten.js` | Prüft die direkten Wechsel zwischen Tag, drei Tagen und Liste, die Rückkehr über die Reiter, alle neun Tasten oben und unten, alternative Ideenzeiten, unveränderte Daten im Entwurf und lange Namen bei 150 % Schrift. Läuft auch mit `WP_ENGINE=webkit`. |
| `node abend.js` | Prüft den kompakten Kalenderkopf, die Tagesform, die Wochenliste und die Rückkehr aus dem Querformat. Kontrolliert die Akzentfarbe in Hell, Dunkel und „Mit Tageszeit“ an den Wechselzeiten sowie den Tagesabschluss am Sonntag und den Blick auf Montag. Mit `WP_ENGINE=webkit` auch in einem installierten Playwright-WebKit ausführbar. |
| `node eingabe.js` | Prüft bei 320 Pixeln Breite die Datumszeile und den Bereich, den Wechsel zwischen Termin- und Aufgabenentwurf sowie das Speichern der wichtigsten Aufgabe. |
| `node waldlicht.js` | Prüft am Beispiel-Mittwoch die Begrüßung, Aufgabenentwürfe, Zeitkonflikte, alle sieben Trefferflächen im Wochenband, Nachtkarte und Musikwechsel. Die Spotify-Antwort ist simuliert. Mit `WP_ENGINE=webkit` ist alternativ ein installierter Playwright-WebKit nutzbar. |
| `node kurzrave.js` | Prüft offline in stummgeschaltetem Chromium die 16 Takte bei 200 BPM im Audiopuffer, den Vergleich mit der Hörprobe, Abbruch, Neustart, Ende beim Schließen, WAV-Wiedergabe und die Datei bei abgelehnter Wiedergabe. |
| `node ausrichtung.js` | Vertikale und horizontale Ausrichtung von KW-Pille, Kopfzeile, einzeiligen Knöpfen/Chips/SVGs und Dialogreihen über Desktop (Hell/Dunkel), Tablet, Handy hoch/quer sowie alle Dialoge. Exit-Code 1 bei Abweichungen |

Falsch-positive Meldungen in `audit.js`: Häkchen und Farbfelder sind bewusst
klein und haben ihre Trefferfläche über ein unsichtbares `::before`. Das Skript
sieht Pseudo-Elemente nicht. Alles andere ist echt.

Vor jedem Commit läuft `node vorcommit.js`: führt `check.js` und `kontrast.js`
aus, bricht bei Rot ab — bewusst nur diese zwei, die Playwright-Skripte
brauchen einen Browser und sind für einen Hook zu langsam. Einrichtung als
Git-Hook: `hook-einrichten.md`.

## Alles auf einmal

```bash
node alles.js              # jedes *.js in diesem Ordner, außer sich selbst,
                            # mockserver.js und serve.js (die laufen endlos)
node alles.js --nur audit  # nur Skripte, deren Name "audit" enthält
```

Sucht die Skripte bei jedem Lauf neu im Ordner, statt eine Liste zu pflegen,
die beim nächsten neuen Prüfskript sowieso veraltet wäre. Führt sie nacheinander
aus, zeigt bei Rot sofort die volle Ausgabe des betroffenen Skripts, und druckt
am Ende eine Tabelle mit Skript, Ampel (grün/rot/übersprungen) und Dauer.
Für `test3.js` startet `alles.js` den `mockserver.js` und für `pwatest.js` den
`serve.js`. Schlägt der Start fehl, erscheinen die betroffenen Skripte als
übersprungen. Der Gesamtlauf liefert bei Fehlern und übersprungenen Tests den Exit-Code 1.

## Oberfläche und Bedienung

| Skript | prüft |
|---|---|
| `node sicht.js` | Bilder von allen vier Ansichten auf iPhone SE und 13, hell, dunkel und quer (`s-*.png`) |
| `node diag7.js` | Wie viele Stunden vom Tag sichtbar sind, je Gerät. Zeigt die Aufteilung Kopfzeile / Tagwechsler / Raster / Band / Leiste |
| `node woche.js` | Der Auslastungsbalken im Tagwechsler: Füllung je Tag, Warnfarbe über der Marke, bewegt sich beim Verteilen |
| `node tap2.js` | Tippen gegen Wischen mit echten Touch-Ereignissen, dazu (seit Stufe 8) langer Druck zum Verschieben um ein Raster und ein per CDP simulierter echter Scrollversuch auf `.block__resize` |
| `node wisch.js` | Tageswechsel per Wischen, auch über den Wochenrand. Seit Stufe 8 über echte ("trusted") Touch-Events per CDP statt `dispatchEvent` — die Achsen-/Geschwindigkeitsschwellen hängen an echtem Timing, das synthetische PointerEvents nicht zuverlässig nachbilden |
| `node scroll.js` | Rasterposition je Tag (`scrollMerk`, seit Stufe 8): übersteht Tabwechsel und einen simulierten Minutentakt-Durchlauf; „nie gescrollt" (Startposition) und „bewusst ganz oben" (0) bleiben unterscheidbar |
| `node drag.js` | Aufgabe ins Raster ziehen (Rechner) und dass ein Klick stattdessen das Aufgabenblatt öffnet |
| `node grob3.js` | Das Band für Einträge ohne feste Uhrzeit am Telefon |
| `node funktion.js` | Einstellungen mit Unterseiten: speichern, Dunkelmodus, Bereich anlegen |
| `node agenda.js` | iPhone SE, gestaffelter Falz-Vertrag bei Standardschrift (Agenda passt ohne Scrollen über die Tabbar), 44px-Trefferflächen, grobe Einträge, Maskierung über `escapeHtml()`; eigener Abschnitt h) für den Abend mit Tagesabschluss, eigene 23-Uhr-Uhr |
| `node schrift.js` | Derselbe Falz-Vertrag bei zwei Stufen größerer Systemschrift: kein waagerechtes Scrollen, kein abgeschnittener Text, nur noch die Antwort muss ohne Scrollen sichtbar bleiben |
| `node fuss.js` | Stapelung von Tabbar, Tagesstreifen, Vorschlagsleiste, FAB und Toast im Fußbereich, Hoch- und Querformat |
| `node leiste.js` | Die Vorschlagsleiste schwebt in „Heute" und „Plan" nicht mehr über Karten- bzw. Rasterinhalt, iPhone SE und iPhone 13 — und umgekehrt: ihr Polster darf die sichtbare Höhe von `.gridwrap` nicht schrumpfen |
| `node dialog.js` | Barrierefreiheit der Dialoge: Tab bleibt im offenen Blatt, Fokus kehrt beim Schließen zurück, `aria-labelledby`, `.app[inert]` |
| `node doppeltipp.js` | Der hastige Doppeltipp auf „Woche anlegen" (iPhone SE, Samstagabend-Uhr): „Das wird eng" öffnet sich unter dem Finger, sein Fuß liegt an derselben Stelle — die 300-ms-Schonfrist in `verteilenMitGate()` muss Tipp 2 folgenlos machen, egal ob er „Ziele anpassen" oder den Scrim träfe; danach bedient sich das Blatt normal (rohe `p.mouse`-Klicks für den Doppeltipp, Klicks mit Trefferprüfung warten die Frist von selbst ab) |
| `node haken.js` | Abhaken hängt am Paar Eintrag+Datum (`hakenKey`), nicht am Weg über den abgehakt wurde und nicht an der Serie; 44×44-Trefferfläche des Häkchens |
| `node abbrechen.js` | Ziele-Editor: Abbrechen, Escape oder Klick auf den Hintergrund stellen nicht nur Art-/Grob-/Ort-Chips zurück, sondern jedes getippte Feld (Zahl, Haken, Tage, Von/Bis) — über eine Sicherung von `a.plan`/`a.regeln` beim Öffnen; „Speichern" übernimmt weiterhin alles |
| `node vorschlagzeilen.js` | Vorschläge als Geisterzeilen in der Heute-Agenda: eigene Sektion unter „Danach", Einzel-Übernehmen/-Verwerfen über dieselben `acceptOne()`/`dropOne()` wie im Raster (Feldgleichheit beider Wege), Leerzustand „Noch nichts fest", das Leisten-Label springt zum frühesten Vorschlag, 44px-Trefferflächen, AA-Kontrast der gedämpften Zeile in Hell und Dunkel, Tastaturweg (Tab + Enter/Leertaste öffnet das Vorschlags-Blatt) |
| `node blattzu.js` | Ghost-Click-Schutz der Blätter: Scrim schließt auf pointerdown, der Folge-Klick desselben Tipps wird einmalig verschluckt — erneuter Tipp auf `#monthBtn`/`#weekLabel` toggelt sauber zu, ein Tipp daneben öffnet nichts Fremdes, Escape bleibt schluckerfrei, normaler Gebrauch nach 400 ms unverändert. Läuft mit **echten Touch-Events** auf dem iPhone-15-Pro-Profil — mit Maus-Klicks reproduziert die Fehlerklasse nicht |
| `node streifenwisch.js` | Der wischbare Tagesstreifen (echte CDP-Touch-Gesten, 393×852): Wisch wechselt den Tag inkl. nahtlosem Wochenübergang (`anchor`+Idx+Label in einem Zug), Tap bleibt Tap (TAP_SLOP), Pfeile funktionieren weiter, vertikales Scrollen wird nicht gekapert; Formatwerte ab 360/390 px (Pfeile 34 px, Lücken 3 px, ✓/× sichtbar 40 px, `--hourh` 60) und der Beweis, dass das 320-px-SE-Format byte-identisch bleibt |
| `node monat.js` | Die Monatsübersicht (`#monthBtn`): Kalenderraster mit KW-Rinne inkl. Monatsränder und 53-Wochen-Jahreswechsel, Serienprojektion (auch zweiwöchentliche Parität), „heute"-Kreis/„freigehalten"-Ring/Auslastungsstriche, Tages-Tipp in den Plan, KW-Tipp ins Wochen-Blatt, „+"-Vorausplanen durchs Gate mit distanzabhängigem Toast, Titel bei 320 px einzeilig (Jahr per `.sr`-Technik weiterhin im Dialognamen), `anchor` bleibt beim bloßen Blättern unberührt |
| `node zielfrage.js` | Die verschmolzene Wann-Frage der Ziele-Karte: genau eine Mo–So-Reihe und ein Zeitpaar, Saat = Schnittmenge aus `plan.days`/`from`/`to` und Alt-`fenster`, Speichern schreibt das Trio und räumt das Fenster (Anker bleibt), unverändertes Speichern ändert die Verteilung nicht, ein zeitlich unvereinbares Alt-Fenster wird als Konfliktzeile benannt (nie stillschweigend aufgeweitet — `p.to` fällt nie auf null), der Einschränkungs-Chip liest das Trio, die Einmal-Umlegung gefensterter Bereiche wird als Summe+Fenstertreue gemessen, das Aufgaben-Blatt behält seinen Fenster-Block |
| `node wochenzeilen.js` | Das zweigesichtige Wochen-Blatt: Frei/Belegt-Umschalter (Frei = Voreinstellung, `freiwoche.js` prüft dieses Gesicht unverändert), Belegt = sieben Zeilen mit Segmentleiste (exakt gefüllt, grob gestrichelt, Vorschläge gedämpft), Klartext mit „+N"-Kappung und Maskierung, Zeilen-Tipp in den Tag (setzt `anchor` genau dort), Titel-Tipp öffnet den Monat der gezeigten Woche, Gesicht überlebt Wochenblättern und Zoom-Rundweg |
| `node nachtraster.js` | Über-Mitternacht-Termine (`22:00–06:00`) im Standardraster `7–22` (iPhone + Desktop), Aktualisierung von `#looseBand` beim Tageswechsel, schmale `.dayhead__energy`-Balken und Aufgabenliste am Telefon ohne Quer-Overflow oder verwaisten Umbruch-Strich |
| `node szenarien.js` | Multi-Persona-iPhone-Durchspiel (`390×844` + `320×568` SE, Hell & Dunkel): ungekürztes Header-Datum, ruhige „Heute“-Ansicht, Toast oben, bündiges „+“, 3-Tage-Ansicht mit `#looseBand` oben und durchgehendem Festival-Balken, automatische `#bSperrt`-Sperre (Gegenprobe eintägig), Schlafpuffer nach Nacht-Terminen bis `14:00` und 0 Quer-Überlauf |

## Inhalt und Logik

| Skript | prüft |
|---|---|
| `node realtest.js` | **Verteiler-Kennzahlen** mit der Eingabe aus der Produktanalyse: Übergänge ohne Lücke, längste Strecke ohne Pause, Spanne zwischen vollstem und leerstem Tag. Die Zielwerte stehen am Ende der Ausgabe |
| `node rt.js` | Wochenritual: Rückblick, Abhaken einzeln und in einem Rutsch, Ziele, Verteilen, Migration v7 → v8 |
| `node rt2.js` | Zusammenführen beim Abgleich (wer gewinnt bei gleichzeitiger Änderung) und das Ritual am iPhone SE |
| `node frei.js` | Freigehaltene Tage: Vorschläge werden zurückgenommen, Neuverteilung lässt den Tag aus, von Hand eintragen bleibt erlaubt |
| `node ob.js` | Erststart-Assistent auf Rechner und iPhone SE bis zum fertigen Plan |
| `node tk.js` | Aufgabenblatt: Titel, Bereich, Dauer, Stern, in den Plan legen, löschen |
| `node regeln.js` | Der kontextbewusste Verteiler: Fenster (erlaubte Wochentage/Uhrzeit) und Anker (Mindestabstand zu einem anderen Bereich) in `area.regeln`, most-constrained-first |
| `node erklaer.js` | Die Begründungszeile jedes Vorschlags: nicht-leer, lesbarer deutscher Satz, Handlungsanweisung bei unlösbaren Fällen, Alternativen samt Abzugsgrund. Prüft die **Datenebene** — auf Blöcken und Agenda-Zeilen wird der generische Fallback seit der v1.22-Runde bewusst nicht mehr angezeigt (nur in den Blättern) |
| `node stabil.js` | Der Verteiler bleibt ruhig: zweimal verteilen ohne Änderung bewegt nichts, ein neuer Termin ändert nur seinen Tag, heute und von Hand gezogene Blöcke bleiben unberührt |
| `node wunsch.js` | Median der Vorschlag-Startzeiten je Art gegen den bevorzugten „Wunschpunkt" der Art, verglichen vorher/nachher aus echten Kopien von `index.html` |
| `node serie.js` | Zweiwöchentliche Termine: Parität zur `since`-Woche über die Sommerzeitumstellung hinweg, eigener Haken-Schlüssel je Woche, Serien-Rückfrage bei Löschen/Verschieben. Abschnitt h: Einzel-Ausnahmen (`b.ausnahmen`) — Drei-Wege-Rückfrage „Nur diesen Termin", nur das eine Datum verschwindet (Parität der übrigen unverändert), `migrate()`-Idempotenz, mergeStates-Duell (neueres `at` gewinnt), der verwaiste `erledigt`-Schlüssel bleibt liegen, `freeGaps()` gibt den Slot frei, „Ganze Serie" löscht weiter mit Grabstein |
| `node aufgabenverteiler.js` | Aufgaben werden über `buildSuggestions()` verplant: echte `areaId` statt erfundener „task:..."-ID, `naechsteStelle()` findet die nächste freie Lücke |
| `node aufgaben.js` | Ergänzt `aufgabenverteiler.js` um Datenkorruption beim Verplanen: keine Duplikate beim Abhaken, kein verwaister Block nach dem Löschen einer Aufgabe |
| `node netz.js` | Das Sicherheitsnetz vor der v9-Migration: `Store.backupVorV9()`/`hasVorV9()`/`loadVorV9()` sichern den unveränderten v8-Stand genau einmal und lassen ihn sich wiederherstellen |
| `node rueckblick.js` | Wochenrückblick: geplant gegen tatsächlich je Bereich mit Wochenziel, Mehrwochen-Angebot zur Zielanpassung ab drei von vier Wochen unter der Marke |
| `node schleife.js` | „Die Schleife schließt sich": Grund/Ort in der Agenda, Anker-Chips im Wochenstart, Tagesabschluss ab Feierabend, abgeschaltete Vorschlagstypen überleben `migrate()` |
| `node stufe5.js` | Einwegskript zur Verifikation von Abhaken & Verschieben ohne Umweg, nicht Teil der Standardsuite |
| `node restdestag.js` | Der Rest-des-Tages-Knopf in „Heute": Sichtbarkeit nur unter allen Bedingungen zugleich (heutiger Tag, schon Belegtes, offene Minuten, vor Feierabend, `istFrei()`), Vorschläge erst ab der festgenagelten Uhrzeit, feste Termine und Serien bleiben unverändert, ein bereits vergangener eigener Vorschlag von heute bleibt Feld für Feld unangetastet, ohne Antippen passiert nichts |
| `node feedback.js` | Nutzer-Feedback 2026-11 im Eintrags-Editor und Aufgabenblatt: ganztägig (grob mit Dauer 0, zählt nicht als verplante Zeit, Band-Zeile „Ganztags", ICS `VALUE=DATE`), Notizen an Termin und Aufgabe (Agenda zeigt die erste Zeile, ICS `DESCRIPTION`), frei getippter Ort ohne Anlegen (`b.ort`, gemerkter Name wird `ortId`, „Als Ort merken"), Abschnitt „morgens", Termine über Mitternacht als verbundenes Blockpaar (`b.nacht`: anlegen, ändern, kürzen, löschen, Sonntag→Montag-Serie, ICS als ein Termin), `migrate()` idempotent; feste Uhr Mi 2026-08-05 10:00 |
| `node importfuzz.js` | Fuzzing des einzigen Wegs, auf dem fremde Daten in den Zustand kommen (`importData()`), über den echten Weg Dateiauswahl → `FileReader` → `JSON.parse()` → `migrate()`: Oberfläche bleibt bedienbar, keine Konsolenfehler, bestehender Zustand bleibt byte-identisch außer bei ausdrücklichem „Ersetzen" |
| `node zeitrand.js` | Die Zeitrechnung an ihren Rändern: Sommerzeitwechsel bleiben ein lückenloser Wochenanker (2026–2030), zweiwöchentliche Parität über mehrere Jahre, Jahresgrenze und echte 53-Wochen-Jahre, die beim Herbstwechsel doppelt vorkommende lokale Stunde verschiebt „Heute" nicht |
| `node freiwoche.js` | „Frei diese Woche": `#weekLabel` öffnet ein Blatt, das `freeGaps()` endlich zeigt — sieben Zeilen in Worten statt eines Rasters, aus dem man Lücken erst heraussuchen muss. Seit der v1.22-Runde zusätzlich: der lokale ‹ ›-Wochen-Umschalter im Blatt (der globale `anchor` bleibt unberührt), Titel relativ zu heute, „vorbei"/„· heute" nur in der echten aktuellen Woche |
| `node kapazitaet.js` | Die Kapazität rechnet in der laufenden Woche **ab jetzt**: vergangene Tage zählen weder in `wach` noch in `fest`, der laufende Block nur mit Restanteil; zukünftige/vergangene Wochen wie bisher. „Das wird eng"-Gate an allen drei Verteil-Einstiegen (Ziele, Heute-Leerzustand, Erststart-Assistent), „Nächste Woche planen" als Ausweg im Gate und in Ritual-Schritt 3, Anzeige ohne NaN im `wach = 0`-Randfall |
| `node grobstandard.js` | Die Erholungs-Startbereiche a4–a6 (Hobby, Freizeit & Pausen, Menschen) starten mit `plan.grob = true` und bekommen grobe Vorschläge (`teil` + `dauer` statt Uhrzeit); `migrate()` bleibt idempotent, ein selbst angelegter neuer Bereich startet weiterhin exakt |
| `node steine.js` | Stundensteine (v1.42): Ziele als Steinreihe aus den vorhandenen Werten (abgehakt massiv, eingeplant Ring, vorgeschlagen blass, offen Mulde, grob gestrichelt, Überplanung außerhalb der Schiene mit „+x"), 80-h-Ziel bricht um ohne Überlauf, Fallen einmal je Öffnen und nie bei „Bewegung reduzieren", Bearbeiten-Blatt: Stein tippen/±½ synchron mit dem Zahlenfeld, Abbrechen stellt zurück, „Passt das noch?" als Steinzeile (Mulden = Luft, verdrängt = Rest) ohne zu speichern, kurze Rastervorschläge ohne halb abgeschnittene Zeile, Aufgaben-Haken in derselben Farbe wie der fallende Stein (Bereichsfarbe, ohne Bereich Jade) |

Wichtig bei `realtest.js`: **grobe Blöcke dürfen in den Kennzahlen nicht
mitzählen.** Sie haben keine echte Uhrzeit und liegen im Band unter dem Raster —
zählt man sie mit, erscheinen sie als „Übergang ohne Lücke". Dieser Messfehler
ist beim Prüfen einmal passiert und hat eine Verschlechterung vorgetäuscht, die
es nicht gab.

## Abgleich mit dem Server

```bash
node mockserver.js &     # baut die Supabase-Endpunkte nach, Port 8899
node test3.js            # zwei Geräte, ein Konto
pkill -f mockserver.js
```

`mockserver.js` liefert `../index.html` aus und tauscht dabei die echten
Supabase-Werte gegen den Nachbau — es wird also **nie** die echte Datenbank
angefasst. Geprüft werden: Konto anlegen, Plan übernehmen, Änderung auf dem
zweiten Gerät, Gelöschtes bleibt gelöscht, Konflikt (spätere Änderung gewinnt),
Abmelden, falsches Passwort, Trennung zweier Nutzer, Offline und zurück.

Drei Konsolenfehler in der Ausgabe sind erwartet: ein fehlendes Favicon, die
abgelehnte Anmeldung mit falschem Passwort, und der abgeschaltete Netzzugang im
Offline-Test.

## App-Verpackung

```bash
node alles.js --nur pwatest   # Manifest, Service Worker, Zwischenspeicher, Offline-Start
node pwaupd.js           # Ablauf beim Erscheinen einer neuen Fassung
```

`pwaupd.js` verwendet einen eigenen lokalen Server auf einem freien Port. Die neue
Fassung entsteht nur im Speicher. Erstinstallation, Hinweis, Laden und Cache-Wechsel
werden geprüft. Mit `WP_ENGINE=webkit` läuft der Test auch in Playwright-WebKit.

Ein Service Worker braucht http oder https — über `file://` läuft er nicht,
deshalb der kleine Server.

## Symbole

```bash
python3 icon.py          # braucht Pillow
```

Zeichnet `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` und
`apple-touch-icon.png` neu — vier Spalten, drei gefüllt, eine als Umriss.
Die Datei ist kurz und leicht zu ändern; das maskierbare Symbol braucht 28 %
Rand, sonst schneidet Android hinein.

## Wenn eine neue Fassung veröffentlicht wird

`V` in `../sw.js` hochzählen. Sonst merkt der Browser nicht, dass es etwas Neues
gibt — die Seite selbst kommt zwar trotzdem frisch (sie wird immer zuerst aus
dem Netz geholt), aber der Hinweis „Eine neue Fassung ist da" bleibt aus.

Der ganze Veröffentlichungsweg steht im Projektdokument `sync-einrichten.md`.
