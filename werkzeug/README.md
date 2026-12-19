# Wochenplaner prüfen

## Einrichten

Im Projektordner mit Node.js ab 20 starten. Das gilt auch für eine neue Cloud-Umgebung.

```sh
node werkzeug/pruefbestand.js
npm ci
npx playwright install chromium
npm test
```

Auf einem frischen Linux-System lassen sich fehlende Systembibliotheken mit `npx playwright install --with-deps chromium` installieren. Dafür können Administratorrechte nötig sein. Bei vorhandenem Chrome kann die Umgebungsvariable `WP_CHROMIUM` auf dessen ausführbare Datei zeigen.

Für die Sichtprüfung öffnet `npm start` einen lokalen Server auf Port 8902.
Die [Beispielwoche](http://127.0.0.1:8902/?beispiel) ist vom eigenen Plan getrennt und startet bei jedem Laden neu.
Der Server erhält auch die bisherigen Pfade `/beispiel` und `/app`.

## Tests auswählen

Ab hier laufen die Befehle im Ordner `werkzeug/`.

```sh
node alles.js --parallel 4
node alles.js --nur pwa
node alles.js --nur alltagsserien
node vorschau.js
```

`alles.js` findet die Skripte beim Start. Unabhängige Tests laufen parallel, die PWA-Tests am Ende einzeln. Der Testlauf verwaltet die Server für `test3.js` (Port 8899) und `pwatest.js` (Port 8901). Fehler und übersprungene Skripte führen zu Exit-Code 1.

Für WebKit einmal `npx playwright install webkit` ausführen und für unterstützte Einzeltests `WP_ENGINE=webkit` setzen. Beispiel in PowerShell für den Wechsel der App-Version und den Offline-Start mit abgeschaltetem Server.

```powershell
$env:WP_ENGINE = "webkit"
node pwaupd.js
node vorschau.js
Remove-Item Env:WP_ENGINE
```

Der [optionale Git-Hook](hook-einrichten.md) startet nur `check.js` und `kontrast.js`. Vor der Veröffentlichung den [vollständigen Prüflauf](../.claude/skills/verify/SKILL.md) ausführen.

## Schnelleinstieg

| Skript | Prüft |
|---|---|
| `node abschluss.js` | Arbeitsbereiche, Speicherfehler, Wochenwechsel und Sommerzeit. |
| `node frosch.js` | Schwerpunkt und Aufgabe, Wechsel, Abhaken, Tagesform und reduzierte Bewegung. Auch mit `WP_ENGINE=webkit`. |
| `node uferplatz.js` | Position von Lagerfeuer und Fensterkatze, Trefferflächen nach Drehung, Nachtkarte und Verschieben fester Termine über Mitternacht. Auch mit `WP_ENGINE=webkit`. |
| `node winterlicht.js` | Weihnachten und Silvester über zwei Jahreswechsel, Uhrzeit, Wiederholung, Ruhe und Tippflächen. Auch mit `WP_ENGINE=webkit`. |
| `node sternenklang.js` | Aufnahme, Audiofreigabe, Neustart, Unterbrechung, Ende und Eingabe bei später eingeblendeter Tastatur. Automatik beim Sternsetzen, Lautloswahl und Speicherfehler. Ohne Web Audio wird der stumme Weg geprüft. Auch mit `WP_ENGINE=webkit`. |
| `node serienpause.js` | Desktopbreite, Urlaub, freie Vormittage, Feiertage BW, Rückkehr, Aufheben, Nachtpaare, Planlink und Kalenderdatei. Auch mit `WP_ENGINE=webkit`. |
| `node kalenderpause.js` | Wechsel zwischen Woche, Monat und Ausblick, Wischabbruch, Tageskopf, Fristen, Brückentipps, Einzel- und Jahreswahl, Ersteinrichtung, Ersatzdienste, Änderung und Aufheben von Pausen über den Jahreswechsel. Auch mit `WP_ENGINE=webkit`. |
| `node startnacht.js` | Ersteinrichtung von Nachtschichten, Tagesansicht und Fokus, Mitternacht sowie Wochen- und Jahreswechsel. Auch mit `WP_ENGINE=webkit`. |
| `node nutzerablauf.js` | Weg von der Aufgabe über den Vorschlag zum Termin, auch bei fehlerhaften Eingaben. |
| `node release.js` | Aufgaben bearbeiten, gespeicherte Daten erhalten und Dialoge auf kleinen Bildschirmen bedienen. |
| `node vorcommit.js` | Kurzprüfung mit `check.js` und `kontrast.js` vor einem Commit. |
| `node vorschau.js` | Lokale Demo, Zurücksetzen der Testaufgabe, Schutz des eigenen Plans, Versionsanzeige und ausgelieferte Dateien. |
| `node pruefbestand.js` | Fehlende Skripte erkennen, auch wenn sie in einer frischen Arbeitskopie bei der automatischen Suche fehlen. |
| `node himmel.js` | Standardort, Offline-Ortswahl, Sonnenzeiten, Zeitzonen und freiwilliges Wetter. Prüft übermittelte Felder, Ortswechsel, dauerhaftes Entfernen, verspätete Antworten und Ausfall mit simuliertem Wetterdienst. Auch mit `WP_ENGINE=webkit`. |
| `node ortswechsel.js` | Prüft Themenwechsel, den Übergang zur Nacht im Fokus, Offlinebetrieb, Widerruf in einem zweiten Tab bei laufender Ortssuche, getrennte Kontobereiche und gesperrten Speicher. Eigener lokaler Testserver, simuliertes Wetter. Auch mit `WP_ENGINE=webkit`. |
| `node begegnungen.js` | Ufergäste, Kaffeekatze, Blüte in zwei Kalenderjahren, Tippflächen auf kleinen Geräten, Speicherpunkt und reduzierte Bewegung. Auch mit `WP_ENGINE=webkit`. |
| `node tagesform.js` | Entlastung bei wenig Energie, Aufklappen der Vorschläge, unveränderte Termine, freie Pause vor einer Abfahrt und Zeiger der kleinen Uhr. Auch mit `WP_ENGINE=webkit`. |
| `node kalenderwege.js` | Prüft die Beispielwoche mit 320, 390, 1101 und 1440 Pixeln, Feiertage über der Fußzeile, gemeinsamen Kalenderdialog, KW-Markierung, Monats- und Jahresgrenzen, Tageswahl, Kürzel, Abbruch der Wochenplanung, Suchrückwege, Zeitmarken und Restzeit. Läuft auch mit `WP_ENGINE=webkit`. |
| `node zeitfenster.js` | Fokussee, Abfahrtszeit, Sammelaktionen und Rückgängig, mobile Zeitmarke, Wochenziele, Aufgaben im freien Zeitraum und flexible Abendpläne. |
| `node lichtblicke.js` | Prüft die Uhr nach Reiterwechseln, Tagesform, Fokus im Querformat, Klangwechsel und gesperrten Ton, Streicheln und Milchschaum, eigene Ideen, Sterne, Monatsansicht, Panorama im exportierten Wochenbild, Zeitbilanz, Serienchecklisten sowie den Tastaturfokus im Raster und in langen Aufgabenlisten. Auch in WebKit mit `WP_ENGINE=webkit`, dort Streicheln per Maus. |
| `node tagesverlauf.js` | Lichtverlauf und Uhr im Raster, Tastatur im Tagesband, Entwurf im freien Zeitfenster, Fokus beim Minutenwechsel und Wochenstart. |
| `node sonnenverlauf.js` | Prüft die berechneten Farbpaare im Minutentakt an vier Tagen, die Kopfschrift beim Wechsel, Sommer und Winter, den Gruß um 17 Uhr, Ortswechsel, die Nachtblende, reduzierte Bewegung und das Speichern über Mitternacht. Auch mit `WP_ENGINE=webkit`. |
| `node vorschlagszeiten.js` | Zeitfenster für ungefähre Vorschläge, zusammenhängende Dauer, Alternativen nach Planänderungen und mehrtägige Ganztagstermine. |
| `node seriencheckliste.js` | Abgehakte Schritte an mehreren Tagen im Fokus, im Formular, nach dem Laden, bei Rückgängig und beim Aufteilen einer Serie. |
| `node rastertasten.js` | Tastaturaktionen für Vorschläge und Löschen im Raster, einschließlich Serien, Nachthälften und verknüpfter Aufgaben. |
| `node kontowechsel.js` | Verzögerte Kontoantworten, Geräteabgleich, Entwürfe, Offlineänderungen, Rückgängig, alte Sicherungen und Tagesbeginn um Mitternacht. |
| `node scrollnavigation.js` | Automatisches Ein- und Ausblenden der Navigation in allen Reitern, Platz für Vorschläge, reduzierte Bewegung und Drehung. Touch in Chromium und Mausrad in WebKit. |
| `node check.js` | JavaScript-Syntax beider Script-Blöcke. Zwei Sekunden, fängt Tippfehler ab, bevor der Browser startet |
| `node statusleiste.js` | iPhone-Kopf und Navigation mit verschiedenen sicheren Rändern, Breite der Nachtkarte, Wechsel zwischen heute und morgen, Tageszeit als Startwert und Erhalt gespeicherter Modi. Prüft Kopf- und Statusleistenfarbe beim Tabwechsel und beim Öffnen des Kalenders in allen vier Darstellungsmodi und Tageszeiten. Auch mit `WP_ENGINE=webkit` ausführbar. |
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
| `node sternstunden.js` | Prüft Sternbild und Speicherpunkt, Eingabeschutz, Mitternacht, Folgetext, Druck, Planlink, Kalenderexport, Löschung und Rückgängig, Kaffeekatze und Monat. Mit `WP_ENGINE=webkit` auch in WebKit. Die Wischgeste nutzt Chromium. |
| `node waldlicht.js` | Prüft am Beispiel-Mittwoch die Begrüßung, Aufgabenentwürfe, Zeitkonflikte, alle sieben Trefferflächen im Wochenband, Nachtkarte und Musikwechsel. Die Spotify-Antwort ist simuliert. Mit `WP_ENGINE=webkit` ist alternativ ein installierter Playwright-WebKit nutzbar. |
| `node kurzrave.js` | Prüft offline in stummgeschaltetem Chromium die 16 Takte bei 200 BPM im Audiopuffer, den Vergleich mit der Hörprobe, Abbruch, Neustart, Ende beim Schließen, WAV-Wiedergabe und die Datei bei abgelehnter Wiedergabe. |
| `node ausrichtung.js` | Vertikale und horizontale Ausrichtung von KW-Pille, Kopfzeile, einzeiligen Knöpfen/Chips/SVGs und Dialogreihen über Desktop (Hell/Dunkel), Tablet, Handy hoch/quer sowie alle Dialoge. Exit-Code 1 bei Abweichungen |

Falsch-positive Meldungen in `audit.js`: Häkchen und Farbfelder sind bewusst
klein und haben ihre Trefferfläche über ein unsichtbares `::before`. Das Skript
sieht Pseudo-Elemente nicht. Alles andere ist echt.

## Oberfläche und Bedienung

| Skript | prüft |
|---|---|
| `node beispiel.js` | Eigene Daten und Speicher der Beispielwoche getrennt halten, Eintragskarte bedienen. |
| `node fokus.js` | Schritte in einer Checkliste erfassen, ändern und im Fokus bearbeiten. |
| `node freude.js` | Begrüßung mit und ohne Namen zu verschiedenen Tageszeiten. |
| `node iphone.js` | Simulierte iPhone-Abstände, Glasdarstellung und die Frage „Passt das noch?“. |
| `node plaene.js` | Zwischen Hauptplan und weiteren Plänen wechseln. |
| `node pruefung.js` | Tagesband, lange Titel und zugängliche Beschriftung der Woche. |
| `node uebersicht.js` | Titel langer Einträge beim Scrollen sichtbar halten. |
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
| `node vorschlagzeilen.js` | Vorschläge als Geisterzeilen in der Heute-Agenda: eigene Sektion unter „Danach", Einzel-Übernehmen/-Verwerfen über dieselben `acceptOne()`/`dropOne()` wie im Raster (Feldgleichheit beider Wege), Leerzustand „Noch nichts fest", die Übersicht führt zum ersten Vorschlag der angezeigten Woche, 44px-Trefferflächen, AA-Kontrast der gedämpften Zeile in Hell und Dunkel, Tastaturweg (Tab + Enter/Leertaste öffnet das Vorschlags-Blatt) |
| `node blattzu.js` | Ghost-Click-Schutz der Blätter: Scrim schließt auf pointerdown, der Folge-Klick desselben Tipps wird einmalig verschluckt — erneuter Tipp auf `#weekLabel` bei geöffneter Woche oder geöffnetem Monat toggelt sauber zu, ein Tipp daneben öffnet nichts Fremdes, Escape bleibt schluckerfrei, normaler Gebrauch nach 400 ms unverändert. Läuft mit **echten Touch-Events** auf dem iPhone-15-Pro-Profil — mit Maus-Klicks reproduziert die Fehlerklasse nicht |
| `node streifenwisch.js` | Der wischbare Tagesstreifen (echte CDP-Touch-Gesten, 393×852): Wisch wechselt den Tag inkl. nahtlosem Wochenübergang (`anchor`+Idx+Label in einem Zug), Tap bleibt Tap (TAP_SLOP), Pfeile funktionieren weiter, vertikales Scrollen wird nicht gekapert; Formatwerte ab 360/390 px (Pfeile 34 px, Lücken 3 px, ✓/× sichtbar 40 px, `--hourh` 60) und der Beweis, dass das 320-px-SE-Format byte-identisch bleibt |
| `node monat.js` | Die Monatsübersicht im Kalender (`#weekLabel` → `#monthBtn`): Kalenderraster mit KW-Rinne inkl. Monatsränder und 53-Wochen-Jahreswechsel, Serienprojektion (auch zweiwöchentliche Parität), „heute"-Kreis/„freigehalten"-Ring/Auslastungsstriche, Tages-Tipp in den Plan, KW-Tipp ins Wochen-Blatt, ausdrückliche Wochenplanung mit Kapazitätsprüfung und passender Rückmeldung, Titel samt Jahr bei 320 px einzeilig, `anchor` bleibt beim bloßen Blättern unberührt |
| `node zielfrage.js` | Die verschmolzene Wann-Frage der Ziele-Karte: genau eine Mo–So-Reihe und ein Zeitpaar, Saat = Schnittmenge aus `plan.days`/`from`/`to` und Alt-`fenster`, Speichern schreibt das Trio und räumt das Fenster (Anker bleibt), unverändertes Speichern ändert die Verteilung nicht, ein zeitlich unvereinbares Alt-Fenster wird als Konfliktzeile benannt (nie stillschweigend aufgeweitet — `p.to` fällt nie auf null), der Einschränkungs-Chip liest das Trio, die Einmal-Umlegung gefensterter Bereiche wird als Summe+Fenstertreue gemessen, das Aufgaben-Blatt behält seinen Fenster-Block |
| `node wochenzeilen.js` | Wochenansicht im Kalender mit Frei/Belegt-Umschalter (Frei = Voreinstellung, `freiwoche.js` prüft dieses Gesicht unverändert), Belegt = sieben Zeilen mit Segmentleiste (exakt gefüllt, grob gestrichelt, Vorschläge gedämpft), Klartext mit „+N"-Kappung und Maskierung, Zeilen-Tipp in den Tag (setzt `anchor` genau dort), Wechsel zum Monat der gezeigten Woche und zurück bei gleicher Auswahl von Frei oder Belegt |
| `node nachtraster.js` | Über-Mitternacht-Termine (`22:00–06:00`) im Standardraster `7–22` (iPhone + Desktop), Aktualisierung von `#looseBand` beim Tageswechsel, schmale `.dayhead__energy`-Balken und Aufgabenliste am Telefon ohne Quer-Overflow oder verwaisten Umbruch-Strich |
| `node szenarien.js` | Multi-Persona-iPhone-Durchspiel (`390×844` + `320×568` SE, Hell & Dunkel): ungekürztes Header-Datum, ruhige „Heute“-Ansicht, Toast oben, bündiges „+“, 3-Tage-Ansicht mit `#looseBand` oben und durchgehendem Festival-Balken, automatische `#bSperrt`-Sperre (Gegenprobe eintägig), Schlafpuffer nach Nacht-Terminen bis `14:00` und 0 Quer-Überlauf |

## Inhalt und Logik

| Skript | prüft |
|---|---|
| `node ausblick.js` | Osterdatum, Feiertage in Baden-Württemberg, Brückentage und Monatswechsel. |
| `node frist.js` | Fristen beim Verteilen einhalten und Feiertage freihalten. |
| `node lieblinge.js` | Häufig geplante Einträge erkennen und beim Anlegen anbieten. |
| `node schnell.js` | Tag, Uhrzeit, Dauer und Wiederholung in der Termineingabe erkennen. |
| `node waage.js` | Wochenzeiten je Bereich aus festen Einträgen und Serien berechnen. |
| `node wuerfel.js` | Ideen nur für geeignete freie Zeitfenster anbieten. |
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
| `node stufe5.js` | Direktes Abhaken und Verschieben im regulären Testlauf. |
| `node restdestag.js` | Der Rest-des-Tages-Knopf in „Heute": Sichtbarkeit nur unter allen Bedingungen zugleich (heutiger Tag, schon Belegtes, offene Minuten, vor Feierabend, `istFrei()`), Vorschläge erst ab der festgenagelten Uhrzeit, feste Termine und Serien bleiben unverändert, ein bereits vergangener eigener Vorschlag von heute bleibt Feld für Feld unangetastet, ohne Antippen passiert nichts |
| `node feedback.js` | Nutzer-Feedback 2026-11 im Eintrags-Editor und Aufgabenblatt: ganztägig (grob mit Dauer 0, zählt nicht als verplante Zeit, Band-Zeile „Ganztags", ICS `VALUE=DATE`), Notizen an Termin und Aufgabe (Agenda zeigt die erste Zeile, ICS `DESCRIPTION`), frei getippter Ort ohne Anlegen (`b.ort`, gemerkter Name wird `ortId`, „Als Ort merken"), Abschnitt „morgens", Termine über Mitternacht als verbundenes Blockpaar (`b.nacht`: anlegen, ändern, kürzen, löschen, Sonntag→Montag-Serie, ICS als ein Termin), `migrate()` idempotent; feste Uhr Mi 2026-08-05 10:00 |
| `node importfuzz.js` | Fuzzing des einzigen Wegs, auf dem fremde Daten in den Zustand kommen (`importData()`), über den echten Weg Dateiauswahl → `FileReader` → `JSON.parse()` → `migrate()`: Oberfläche bleibt bedienbar, keine Konsolenfehler, bestehender Zustand bleibt byte-identisch außer bei ausdrücklichem „Ersetzen" |
| `node zeitrand.js` | Die Zeitrechnung an ihren Rändern: Sommerzeitwechsel bleiben ein lückenloser Wochenanker (2026–2030), zweiwöchentliche Parität über mehrere Jahre, Jahresgrenze und echte 53-Wochen-Jahre, die beim Herbstwechsel doppelt vorkommende lokale Stunde verschiebt „Heute" nicht |
| `node freiwoche.js` | Freie Zeit im Kalender mit sieben Tageszeilen, KW und Zeitraum. Blättern lässt `anchor` unverändert. „Vorbei“ und „heute“ gehören zur laufenden Woche. |
| `node kapazitaet.js` | Die Kapazität rechnet in der laufenden Woche **ab jetzt**: vergangene Tage zählen weder in `wach` noch in `fest`, der laufende Block nur mit Restanteil; zukünftige/vergangene Wochen wie bisher. „Das wird eng"-Gate an allen drei Verteil-Einstiegen (Ziele, Heute-Leerzustand, Erststart-Assistent), „Nächste Woche planen" als Ausweg im Gate und in Ritual-Schritt 3, Anzeige ohne NaN im `wach = 0`-Randfall |
| `node grobstandard.js` | Die Erholungs-Startbereiche a4–a6 (Hobby, Freizeit & Pausen, Menschen) starten mit `plan.grob = true` und bekommen grobe Vorschläge (`teil` + `dauer` statt Uhrzeit); `migrate()` bleibt idempotent, ein selbst angelegter neuer Bereich startet weiterhin exakt |
| `node steine.js` | Stundensteine (v1.42): Ziele als Steinreihe aus den vorhandenen Werten (abgehakt massiv, eingeplant Ring, vorgeschlagen blass, offen Mulde, grob gestrichelt, Überplanung außerhalb der Schiene mit „+x"), 80-h-Ziel bricht um ohne Überlauf, Fallen einmal je Öffnen und nie bei „Bewegung reduzieren", Bearbeiten-Blatt: Stein tippen/±½ synchron mit dem Zahlenfeld, Abbrechen stellt zurück, „Passt das noch?" als Steinzeile (Mulden = Luft, verdrängt = Rest) ohne zu speichern, kurze Rastervorschläge ohne halb abgeschnittene Zeile, Aufgaben-Haken in derselben Farbe wie der fallende Stein (Bereichsfarbe, ohne Bereich Jade) |

Wichtig bei `realtest.js`: **grobe Blöcke dürfen in den Kennzahlen nicht
mitzählen.** Sie haben keine echte Uhrzeit und liegen im Band unter dem Raster —
zählt man sie mit, erscheinen sie als „Übergang ohne Lücke". Dieser Messfehler
ist beim Prüfen einmal passiert und hat eine Verschlechterung vorgetäuscht, die
es nicht gab.

## Abgleich mit dem Server

`node alles.js --nur test3.js` startet den lokalen Supabase-Nachbau und prüft konkurrierende Schreibvorgänge von zwei Geräten. Ein drittes Gerät liest den gemeinsamen Stand. Weitere Abrufe dürfen nichts erneut schreiben. Für Sterne prüft der Test die freiwillige Übernahme, zwei lokale Kopien am selben Tag, den Abgleich nach Änderungen und Löschung sowie den Wechsel des Kontos.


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
node alles.js --nur pwatest.js   # Manifest, Service Worker, Zwischenspeicher, Offline-Start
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

## Veröffentlichung

Die [Projekthinweise](../CLAUDE.md) beschreiben die Versionskennung und die Veröffentlichung auf GitHub Pages. Nach der Veröffentlichung App, Manifest, Service Worker und einen Neustart ohne Netz prüfen.
