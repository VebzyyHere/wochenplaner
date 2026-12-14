# Release-Log (aus CLAUDE.md ausgelagert am 2026-10-04)

Die älteren Einträge stammen aus `CLAUDE.md`. Versionsnummern und Messwerte beziehen sich
jeweils auf den damaligen Stand. Die aktuellen Projekthinweise stehen in [CLAUDE.md](CLAUDE.md).

---

### v1.76 · Gemeinsame Kopfzeile, ruhige Wechsel und flexible Serien

Der Cache heißt `wp-v1.76`. Bestehende wöchentliche, zweiwöchentliche und monatliche Serien behalten ihren Rhythmus. Vor der ersten neuen Serienart bitte auf allen Geräten aktualisieren. Ältere Fassungen erkennen die neuen Abstände nicht.

- Die vier Reiter der iPhone-App verwenden den oberen Abstand der Wochenansicht. Die Begrüßung lässt Platz für die Unterlängen der Buchstaben. Der Platz für Raster und untere Navigation bleibt erhalten.
- „Termin“ und „Aufgabe“ teilen sich ein Blatt. Die Felder beider Entwürfe bleiben beim Wechsel erhalten. Auch die Schnelleingabe füllt das offene Formular aus. Die Wechsel in den Einstellungen, beim Wochenstart und im Kalender berücksichtigen reduzierte Bewegung.
- Unter „Wiederholen & Details“ stehen jetzt auch täglich, Montag bis Freitag, jährlich und eigene Abstände in Tagen, Wochen, Monaten oder Jahren zur Wahl. Monatstermine können an einem Datum, am Monatsende oder beispielsweise am zweiten oder letzten Dienstag stattfinden. Die Vorschau zeigt bis zu drei Termine.
- Unter „Änderungen für“ lässt sich ein einzelner Termin, die ganze Serie oder ab einem späteren Termin der verbleibende Teil ändern. Der Planlink enthält auch den ursprünglichen Beginn und ausgelassene Termine. Der Kalenderexport übernimmt die neuen Regeln.

### v1.75 · Volle Höhe beim Start über das iPhone-App-Symbol

Der Cache heißt `wp-v1.75`. Gespeicherte Pläne und Einstellungen bleiben erhalten.

- Meldet iOS beim Start eine verkürzte Fensterhöhe, nutzt die App die verfügbare Höhe bis zum unteren sicheren Rand. Der Ausgleich ist auf die überlagerte Statusleiste begrenzt. Vorschlagsleiste und Dialoge folgen mit. Bei geöffneter Tastatur zählt der sichtbare Ausschnitt.
- In der Wochenansicht stehen Kalenderwoche und Datum nach Möglichkeit nebeneinander, weiter weg vom unscharfen oberen Rand. Im WebKit-Test mit 393 × 852 Pixeln bleibt so eine zusätzliche Stunde im Raster sichtbar.
- Die dunklen Flächen am Morgen und Mittag folgen jetzt dem Waldgrün und Petrol des Banners. Auch „Neuer Eintrag“, Schalter, Schatten und die Fortschrittsanzeige am Desktop verwenden die Farben der Tageszeit. Das Plus ist abends orange und nachts blau.

### v1.74 · Mehr Platz auf dem iPhone und Farben zum Tageslicht

Der Cache heißt `wp-v1.74`. App-Kennung, gespeicherte Darstellung und Plandaten bleiben erhalten.

- Bei überlagerter Statusleiste lässt die Home-Bildschirm-App über den Tasten noch bis zu 6 statt 40 Pixel zusätzlich frei. Der feste Kopf bleibt deckend. Die schwebende Navigation nutzt ihren Innenrand für den Abstand zum Home-Indikator.
- Tageskarten, Wochenliste, Ziele und Aufgaben nutzen die Breite mit 12 Pixeln Rand. Das Wochenraster erhält mehr Höhe. Die Landschaft passt sich der Bildschirmhöhe an.
- Das zentrale Plus bleibt grün. Navigation, Schalter und weitere Aktionen folgen der Landschaft in Waldgrün, Petrol, Orange und Nachtblau. Das gilt auch bei fest gewählter heller oder dunkler Darstellung. Bereichs- und Warnfarben behalten ihre Bedeutung.

### v1.73 · Statusleiste am iPhone und Tageszeit

Der Cache heißt `wp-v1.73`. Die App-Kennung und das Speicherformat bleiben erhalten.

- Die Home-Bildschirm-App verwendet die normale iOS-Statusleiste. Startet eine ältere Installation noch unter der Systemleiste, hält der Kalenderkopf zusätzlich Platz für den weichen oberen Rand frei. Im Browser bleibt der Abstand unverändert.
- Der Kopf übernimmt beim Tageswechsel die Farbe des Himmels oder der Tagesansicht. Neben „Heute“ erscheint auf schmalen Geräten eine kürzere Datumsangabe. Für die Sprachausgabe bleibt der volle Name erhalten.
- „Mit Tageszeit“ ist beim ersten Start und bei fehlender oder ungültiger Einstellung vorausgewählt. Bereits gespeicherte Darstellungen bleiben erhalten, auch „Wie das Gerät“.

### v1.72 · Menüs, Kalender und Wochenkarte

Der Cache heißt `wp-v1.72`. Das Speicherformat bleibt unverändert.

- Die Einstellungen haben pro Seite eine Überschrift und kehren zur gewählten Zeile zurück. Vier Schalter zeigen die Darstellung an. Der Wechsel zwischen Unterseiten löst ohne Änderung keinen Abgleich aus. Leere Zeitfelder behalten ihren bisherigen Wert.
- Sicherung und Zurücksetzen stehen getrennt. Die Installationshilfe erklärt Gästen die lokale Sicherung. Beim Umschalten zwischen Anmeldung und Registrierung bleibt der Dialog beschriftet.
- Vor dem Löschen eines Bereichs siehst du, wohin Termine und Aufgaben wechseln. Gelöschte Bereiche blockieren keine Zeitregeln mehr. Beim Löschen eines Orts bleiben die Fahrzeiten anderer Orte erhalten. „Rückgängig“ aktualisiert auch offene Listen.
- Der Monat zeigt vergangene Tage lesbarer. Die Touchflächen greifen nicht in die Nachbartage. Flexible Termine und die Nachtkarte haben mehr Kontrast.
- In der Beispielwoche stellt „Rückgängig“ bereits nach der ersten Änderung die vollständige Woche wieder her.
- Die Wochenkarte übernimmt Tageszeit und Farben. Auch bei langen Bereichsnamen bleiben die Werte sichtbar. Die Bilanz unterscheidet genau die Hälfte von mehr als der Hälfte. Die Datumszeile nennt am Jahreswechsel beide Jahre.

### v1.71 · Ideenwürfel und Kalenderleistung

Der Cache heißt `wp-v1.71`. Pläne und Sicherungen behalten ihr bisheriges Datenformat.

- Der Ideenwürfel berücksichtigt je Bereich die erlaubten Tage, Uhrzeiten, Zeitregeln und Wege. Ideen mit Tageslicht enden spätestens zum Abendabschnitt. Die persönlichen Texte bleiben erhalten.
- „Einplanen“ prüft den Zeitpunkt erneut. Passt er nach einer Pause oder einer Planänderung nicht mehr, lässt sich eine Alternative bestätigen. Bei einer einzigen passenden Idee entfällt „Neu würfeln“. Ein Tipp führt bei einer vollen Woche zur Folgewoche.
- Das Tagesband verwendet vorhandene Tasten weiter und summiert Einzeltermine in einem Durchgang. Auch ein Sprung über viele Jahre erzeugt nur 20 Wochen im Band. Im Minutentakt wandert die Zeitlinie, die Kalenderblöcke bleiben stehen.
- Bei der ersten Installation in WebKit entfällt der irrtümliche Update-Hinweis. Der Update-Test prüft auch den Wechsel des Offline-Caches und ändert dabei keine Projektdateien.

### v1.70 · Serienenden, Nachtschichten und Tagesansicht

Der Cache heißt `wp-v1.70`. Pläne und Sicherungen behalten ihr bisheriges Datenformat.

- Wer im Wochenraster eine Wiederholung verschiebt oder ihre Dauer ändert, wählt zwischen „Nur diesen Termin“ und „Ganze Serie“. Beim Umwandeln in einen Einzeltermin benennt „Serie auflösen“ die Folgen.
- Das Enddatum bleibt beim Bearbeiten des letzten Serientermins erhalten. Auch Häkchen einer früheren Checkliste bleiben beim Umbenennen bestehen. Suche und Kalenderexport finden die nächste Wiederholung selbst nach mehreren ausgelassenen Wochen oder Monaten.
- Bei Nachtschichten gelten Ausnahmen und der Erledigt-Status für beide Hälften. Auch verknüpfte Aufgaben berücksichtigen das. Verschobene Einzeltermine behalten ihren Erledigt-Status. „Rückgängig“ stellt die Häkchen auch beim Zusammenführen wieder her.
- Die Tagesliste zeigt bei festen Zeiten Beginn und Ende. Doppelte Ortsangaben entfallen. Kurze Bestätigungen lassen auf dem Handy Platz für die persönliche Begrüßung.

### v1.69 · Freie Zeiten, Suche und einzelne Serientermine

Der Cache heißt `wp-v1.69`. Die vorhandenen Pläne, Sicherungen und persönlichen Inhalte verwenden weiterhin dasselbe Datenformat.

- Die Lupe und die Taste S öffnen die Suche im gewählten Plan. Titel, Ort und Notiz sind durchsuchbar. Ein Treffer führt zum Termin oder zur Aufgabe. Bei Serien berücksichtigt die Suche Ausnahmen.
- Die Wochenliste zeigt den längsten freien Zeitraum pro Tag mit Anfang und Ende. Oben führen zwei Tasten zu den Wochenzielen und zu „Passt das noch?“. Dort öffnet jede vorgeschlagene Zeit einen eigenen Entwurf.
- „Von vorhin“ hält frühere offene Termine erreichbar, auch nach dem Ausblenden des Tagesabschlusses. Laufende und spätere Termine lassen sich im Tagesabschluss aufklappen. „Tag anpassen“ bündelt am Handy die Tagesform und das Freihalten.
- Beim Verschieben und Löschen einer Serie steht „Nur diesen Termin“ zuerst. Der Wochenwechsel ist auch beim Verschieben möglich. Einzelausnahmen übernehmen die Schritte des gewählten Tages. „Zu Aufgaben“ erhält die anderen Wiederholungen und berücksichtigt bei Nachtterminen beide Tage. Dasselbe gilt für „Streichen“ bei wenig Energie.
- Bei einer Überschneidung zeigt die Eingabe die betroffenen Minuten und nach Möglichkeit eine freie Alternative mit gleicher Dauer. Speichern bleibt eine eigene Entscheidung. Bei Aufgaben lassen sich „heute“, „morgen“ und „übermorgen“ als Frist bestätigen.
- Beim ersten Einrichten ist vor dem Anlegen die Zielwoche sichtbar. Bei knapper Restwoche wird die kommende Woche vorausgewählt. Die Wochenziele bleiben erhalten.
- Meldungen stehen einzeln. „Rückgängig“ gilt für den an die Meldung gebundenen Speicherstand. Auf kleinen Displays bleibt beim Monatswechsel Platz für „Heute“.
- Unter „Einstellungen → Daten und Sicherung → Kalenderdatei öffnen“ lassen sich einzelne Termine aus einer lokalen ICS-Datei auswählen und hinzufügen. Unterstützt sind lokale Uhrzeiten mit Ende am selben Tag oder um Mitternacht und ganztägige Termine über einen oder mehrere Tage. Die Vorschau erklärt übersprungene Einträge, etwa Duplikate, Serien, UTC- und Zeitzonenangaben oder Nachtschichten. Die Grenzen liegen bei 1 MiB und 500 Einträgen. Der Import ist einmalig.

### v1.68 · Wochenansichten und Ideenwürfel

Der Cache heißt `wp-v1.68`. Speicherformat, Synchronisation und persönliche Inhalte bleiben unverändert.

- Auf dem Handy im Hochformat stehen „Tag“, „3 Tage“ und „Liste“ nebeneinander. Beim Wechsel der Reiter bleibt die zuletzt gewählte Ansicht erhalten. Ein Tipp auf einen Listentag öffnet das Raster für die Auswahl.
- „Idee“ ist direkt daneben erreichbar. „Andere Zeit“ behält die Idee und zeigt das nächste passende freie Fenster. „Neu würfeln“ wechselt die Idee. „Einplanen“ öffnet den Entwurf zur Bestätigung.
- Die untere Navigation hat eine Lichtkante und einen eigenen Platz oberhalb des Home-Indikators. Die Markierung folgt dem aktiven Reiter, auf Wunsch ohne Bewegung.
- Der Schwerpunkt steht einmal mit allen Aktionen in der Aufgabenliste. Termine außerhalb der ausgewählten Woche bleiben unter „Andere Wochen“. Lange Zielnamen brechen um. Auf schmalen Bildschirmen wandern die Aktionen unter den Aufgabentitel.
- Kalenderkopf, Wochenbilanz und leere Tage zeigen weniger doppelte Angaben. Die Hinweise zur Projektarbeit und zum Prüfen wurden gekürzt.

### v1.67 · Kalenderkopf, Feierabend und Espresso

Der Cache heißt `wp-v1.67`. Speicherformat und Synchronisation bleiben unverändert.

- Auf dem Telefon im Hochformat zeigt der Kopf das Datum oder die Kalenderwoche, die Pfote und die Einstellungen. Ein Tipp auf den Titel öffnet Wochenwechsel, Monat, Pläne und den Abgleich. Bei einem Abgleichproblem erscheint ein Punkt neben dem Titel.
- „Woche“ beginnt auf dem Telefon mit drei Tagen. Wer über die Kalenderwoche „Tag“ auswählt, behält die Auswahl bis zum Neuladen. „Liste“ zeigt sieben Tage. Die Bilanz führt zum bisherigen Wochenblatt. Vorschläge beanspruchen erst nach Annahme Zeit in der Bilanz.
- Der Akzent bleibt grün. Im Feierabend-Modus von 18 Uhr bis 21:30 Uhr ist er orange. Die eigene Tagesendzeit entscheidet weiter, wann der Tagesabschluss erscheint.
- Der Schwerpunkt steht bei „Heute zählt“. Die Tagesform lässt sich aufklappen. Ein Tipp auf einen Eintrag im Tagesabschluss zeigt „Schieben“ und „Zu Aufgaben“. Der Kreis hakt ihn direkt ab. „Morgen ansehen“ wechselt das Datum ohne Einträge zu verschieben.
- Im neuen Eintrag zeigen die Wochentage auch das Datum. Der Wechsel zwischen Termin und Aufgabe erhält beide Entwürfe im geöffneten Formular.
- Die Kaffeekatze spielt „Espresso“ lokal mit 200 BPM über 16 Takte (19,2 Sekunden). Web Audio und die WAV-Ausgabe verwenden dieselbe Stereospur. Die persönlichen Begrüßungen und Sprüche bleiben im Wortlaut erhalten.

### v1.66 · Waldlicht

PWA-Cache `wp-v1.66`, gleiches Speicherformat wie v1.65, 79 Prüfskripte.

- Die Waldszene folgt den vier persönlichen Begrüßungen. „Mit Tageszeit“ schaltet von 21:30 Uhr bis 5 Uhr auf die dunkle Darstellung. Die Voreinstellung folgt weiter dem Gerät.
- Der laufende Termin zeigt Fortschritt, Restzeit und den Einstieg in den Fokus. „Passt das noch?“ ist direkt aus der Tagesansicht erreichbar. Vergangene, noch offene Einträge werden beim Tagesabschluss berücksichtigt.
- „Heute“ steht in der Kopfzeile und verdeckt keinen Tag im Wochenband. „Liste“ öffnet auf dem Handy die belegten Zeiten.
- Über das Plus lässt sich auch eine Aufgabe anlegen. Beim Abbrechen bleibt der Terminentwurf erhalten. Der Editor meldet die erste Überschneidung an den ausgewählten Tagen, einschließlich der zweiten Hälfte eines Nachttermins. Er prüft die konkreten Daten, keine vollständigen zukünftigen Serien. Speichern bleibt möglich.
- Die Pfote führt zur Kaffeekatze. Dreimaliges Tippen auf die Begrüßung funktioniert weiterhin. Nachts hat die Katze einen eigenen Platz.
- Der Spotify-Player lädt erst auf Wunsch. Direktlink und „Erneut laden“ bleiben auch bei Verbindungsproblemen erreichbar. Beim Wechsel stoppt die andere Tonquelle im Planer.
- Der Kurz-Rave besteht aus 16 Takten bei 150 BPM. Beide Stereokanäle entstehen lokal. Ohne Web Audio versucht der Browser die Wiedergabe als WAV. Bei Ablehnung der lokalen Datei erscheint ein Downloadlink.

### Release v1.64 vom 2026-11-25

PWA-Cache `wp-v1.64`, Datenschema 10, Kette 76 Skripte.

- Funktions- & iOS-Korrekturen: `settingsSheet(startSeite)` benannt herausgezogen (Ziele → „Bereiche & Farben verwalten“ springt direkt auf Bereiche), vollständige Mehrplan-Isolation für Vorschläge/Kapazität/Tagesform/Bilanz/Rückblick, `#teilen=`-Validierung & `hashchange`-Listener, `blockSheet`-Zieltag/`pruefeBis`/iOS-`change`-Handler, Mitternachtsblöcke (`tagDavor`, gepaartes Abhaken, Fokus-Spanne, Drag-Schutz) sowie WebAudio-Stopp bei Tab-Wechsel, Undo-Reset bei Konto-Wechsel und Objekt-URL-Freigabe.
- Handy-, iPhone- & Desktop-Polishing: einzelnes `+` im Querformat, ungekürztes Datum auf iPhone 13–16 Pro, 320-px-SE ohne Quer-Overflow in `Wochenziele` (44×44-Buttons), sauber umbrochene `.reliefrow` („Was kann heute weg?“), gleich hohe Fuß-Buttons & Bereichsfarben im `Idee`-Blatt, linksbündige `Waage`-Legende, 44-px-Gutter im 3-Tage-`#looseBand`, 3-Spalten-Chipgrid `#bGenau`, runde Rückblick-Checkboxen, sichtbarer Dunkelmodus-Fortschrittsring, `tabular-nums`, Touch-Trefferflächen ≥ 44 px und bereinigtes `@media print`.
- Prüfkette erweitert: `kontrastlauf.js` um 6 fehlende Blätter/Ansichten (Hell/Dunkel, Handy/Desktop), `szenarien.js` um Persona 8 (`P8a`–`P8k`) und `alles.js` um `importfuzz.js`/`feedback.js` im Schwer-Pool; 76/76 Skripte grün.

### Release v1.63 vom 2026-11-24

PWA-Cache `wp-v1.63`, Datenschema 10, Kette 76 Skripte.

- iPhone-Eingabefelder (`date` & `time`): `display: flex; align-items: center; text-align: left` samt `::-webkit-date-and-time-value`, damit Datum, „Von“ und „Bis“ linksbündig und vertikal mittig sitzen.
- „150 BPM · Kurz-Rave“: Offline-WebAudio-Beat im Achteltakt (entsperrt per Tipp für iOS Safari, stoppt automatisch beim Schließen oder Öffnen des Spotify-Players), 7-Balken-Equalizer per `scaleY(...)`, Katze-Wippen, Karten-Rahmen und Statuswechsel auf „150 BPM · Stoppen“.
- Mobiler Geheimpunkt: ganze `.agenda__kopfzeile` als zoom- und markierungsfreie Trefferfläche (`touch-action: manipulation`, `user-select: none`) mit vergrößertem Touch-Bereich und `3500 ms`-Tippzähler zwischen den Tipps.

### Release v1.62 vom 2026-11-24

PWA-Cache `wp-v1.62`, Datenschema 10, Kette 76 Skripte.

- Bereinigung (Paket B/C): Kalender-Export in „Daten und Sicherung" zusammengeführt, einheitliche `16×16`-Einstellungs-Pfeile, monochromes Plan-Symbol `PLAN_STANDARD_SVG` und entfernte CSS-Altlasten.
- Paket D: Checklisten-Fortschritt `✓ x/y` in Raster & Heute, `#bFokus`-Schnellstart + Offline-Regen/Rauschen im Fokus-Timer, horizontaler Tag-zu-Tag-Drag am Desktop, Plan-Teilen per `#teilen=`-Hash, 15-stufiges `Strg+Z`-Rückgängig und `@media print`-Drucklayout.
- Persönlicher Feinschliff & Geheimpunkt: Versteckter „Kleiner Geheimpunkt" (3× Tippen mit Tipp-2-Hinweis + Namens-Ansprache, graue Katze mit Kaffeetasse & Wintersonne, 150-BPM-Equalizer, On-Demand Spotify-Embed ohne Autoplay), Evoli/Glurak/Wintersonne-Spuren in Mikroideen und Abhak-Funken sowie wärmere Begleitsätze bei Tagesform „Wenig".
- Paralleler Prüfläufer `werkzeug/alles.js`: Worker-Pool mit `--parallel N`/`-j N` und exklusiver PWA-Schlussrunde.

### Release v1.44 vom 2026-10-25

PWA-Cache `wp-v1.44`, Datenschema 10, Kette 63 Skripte. Notizen für Nutzer: `release/v1.44.md`.

- Design-Review: heute = `--honig-ring` (3:1) auf Tagesband, `.dayhead__num` und Monat; gewählt =
  gefüllt; Ringe im Tagesband nur `inset` (das Band schneidet ab). Frei = `--tray` + kleiner Ring im `i`.
  Dunkel: Spezifitätsfehler aus v1.42 behoben (gewählter freier Tag war dunkel auf dunkel).
- Zweig an `.agenda__frog` (Zeile hält 50 px frei), Tasse über „Bewusst frei" (`.empty--frei`).
- `gruss()` rechnet in Minuten: 5–10:59 Morgen, 11–17:59 Hallihallöchen, 18–21:29 „Feierabend-Modus an 🌙“,
  ab 21:30 Schlaf (Sunny; „Mahlzeit" entfällt). `freude.js` prüft die Grenzen 21:29/21:30.
- `kontrastlauf.js` wartet aufs Blatt statt nur 250 ms (unter Last „nur 0 Messungen").
- Kette 61/63: `doppeltipp.js` d (Testvoraussetzung < 100 ms) war in der Cloud-Maschine 105–147 ms,
  v1.43 dort genauso; `kontrastlauf.js` einmal leer, einzeln grün. Veröffentlicht auf Sunnys Wort.

### Release v1.43 vom 2026-10-23

PWA-Cache `wp-v1.43`, Datenschema 10, Kette 63 Skripte. Notizen für Nutzer: `release/v1.43.md`.

- **Look „Waldlichtung mit Aufklebern"** (Sunny): Stilschicht nach v1.42. Grünfamilie `--gruen-1..6`,
  Honig `--honig` für „heute"; Kontur/Versatz nur per `box-shadow` (`--hart`), dunkel `--ol` = `--rand`.
  Fraunces (Base64, SOFT 100) für Überschriften und große Zahlen, Text bleibt Gabarito (`freude.js`).
- Zweig-Aufkleber an „Heute zählt" (hinter dem Text, ohne Zeigerereignisse, keine Dauer-Animation),
  Honigstern an ganz abgehakten Zielen (`.goal.is-geschafft`), Hügel am Desktop-Arbeitsbereich.

### Release v1.42 vom 2026-10-07

PWA-Cache `wp-v1.42`, Datenschema 10, Kette 63 Skripte (neu: `steine.js`, `kontrastlauf.js`).
Notizen für Nutzer: `release/v1.42.md`.

- **Look „Stundensteine"** (Entwurf B, von Sunny gewählt): Stilschicht am Ende des `<style>`-Blocks
  (Banner `v1.42 „Stundensteine"`) über Bestand und v1.36. Steingrund, Jade für Aktionen, Bereiche
  als Steine gleicher Helligkeit (nur `--h` je Bereich). Schrift Gabarito (Base64) statt Rundschrift.
  Kein Glas: Kopf, Tabbar, Leiste deckend; `--kopf-flach` = `--bg` als Hex (theme-color).
- Haken = runde Mulde; `jubel()` = Stein-Klack + Splitter, `jubelSchweben()` „+1 h Bereich",
  nur bei echtem Wechsel auf erledigt. Aufgaben-Haken in Bereichsfarbe, ohne Bereich Jade.
- **Ziele als Steine:** `steinReihe()`/`steinHtml()`, `areaGrobOffen()` (reine Anzeige-Summe),
  `steineFallen()` nur über `ansichtWechseln()`. Ziele-Blatt: Steine tippen, ±½. „Passt das noch?"
  als Steinzeile mit verdrängten Steinen. Seitenkante an Hero/Zeile/Block entfällt.
- Blätter federn herein; Abgang über eine Kopie im geschlossenen Shadow-Root (`blattAbgang()`), das
  echte Blatt ist sofort weg. `blockZeilenEinpassen()`: ganze Zeilen statt halb abgeschnittener.
- `kontrastlauf.js` misst Kontraste an der laufenden App; nachgeschärft: Uhrzeit/Begründung in
  vorgeschlagenen und erledigten Rasterblöcken, Mulden im Ziele-Blatt (Ring `--rand`), Rand der
  Konto-Pille, Schlaf-Hinweis bei abgeschalteter Schlafenszeit nicht mehr mitgedimmt.
- Falz-Verträge gehalten: „Heute zählt" am Telefon kompakt (ohne Wochenziel-Satz), am Desktop reicher.

### Release v1.41 vom 2026-09-27

PWA-Cache `wp-v1.41`, Datenschema 10, Kette 61 Skripte.

- **Tagesband statt Tagesstreifen-Wisch.** `renderDaySwitch()` baut `.dayswitch__band` über
  `BAND_ZURUECK`/`BAND_VOR` Wochen um heute (plus die gezeigte Woche, falls weiter weg);
  natives waagerechtes Scrollen mit `scroll-snap` je Tag, `bandEinrasten()` als Rückfall.
  **Ziehen bewegt `anchor` nie** — erst ein Tipp (andere Woche → `anchor = Tag`, `renderAll()`).
  Die sieben Tage der gezeigten Woche tragen `.is-woche` (Tests zählen nur diese).
  `bandAusrichten()` hält die Scrollposition, solange der gewählte Tag sichtbar ist
  (auch aus `setView()`); `.dayswitch__heute` erscheint, wenn heute außer Sicht ist.
  Tastatur: ein Tab-Stopp (Roving tabindex), Pfeile wandern. `streifenwischenEinrichten()` ist entfallen;
  `tagWechseln()` bleibt fürs Inhalts-Wischen. Die Leiste `.dayswitch` läuft nie über (diag7/sicht).
- Tab „Plan" heißt „Woche" (neues Symbol); `data-view` bleibt `plan`.

### Release v1.40 vom 2026-09-27

PWA-Cache `wp-v1.40`, Datenschema 10, Kette 61 Skripte.

- `gruss()`: 5–11 „Einen wunderschönen guten Morgen, Name ☀️", 14–18 „Hallihallöchen",
  ab 22 Uhr „Schlaf was Schönes, Name ✨" (Nutzerwunsch, wörtlich). Grüße > 22 Zeichen setzen
  `.agenda__kopfzeile.is-lang`: Gruß in eigener Zeile, Ring bleibt oben. Nur am Telefon rücken
  dann Schwerpunkt/Schritt/Hero/„Danach"/`#restTagBtn` enger — sonst reißt der Falz (agenda.js).
- Agenda-Zeile nach links wischen (≥ `WISCH_AB`) öffnet `moveSheet()` — dieselbe Tür wie
  langes Drücken, speichert nichts (Prüfung: freude.js f).
- Toasts = dunkle Pille (`--pille`) mit Limetten-Aktion; Tagesform-Kacheln flächig; Desktop-Tageskopf
  gewählt = `--selected`, heute = Limette.

### Release v1.36/v1.37 vom 2026-09-27

PWA-Cache `wp-v1.39` (v1.39: hell ein Moosgruen fuer --ink/--tief, Tabbar-Pille ueber --pille/--pille-an; v1.38: Farbabgleich, Dunkel-Aktion = Limette, Glas im Papierton, Einstellungen als gruppierte Liste), Datenschema 10, Kette 61 Skripte. Look „Moos & Papier": eigene
Stilschicht am Ende des `<style>`-Blocks (Banner „v1.36"), Tokens `--lime`/`--on-lime`/`--tief`.

- Tabbar (Hochformat, `min-height: 501px`) ist eine schwebende dunkle Pille (`::before`) mit
  `#tabAdd` („+") in der Mitte; es ruft `#fabAdd.onclick` auf, der Plankopf-FAB ist dort
  ausgeblendet. Tab-Schleifen nutzen `#tabbar button[data-view]`. Innerhalb von 450 ms nach
  `closeModal()` (`zuletztGeschlossen`) ignoriert `#tabAdd` Tipps (Doppeltipp-Schutz).
- Blätter sind am Telefon (≤ 640px, coarse) Bottom Sheets mit Griff; `blattZiehenEinrichten()`
  in `modal()` schließt beim Herunterziehen > 110 px.
- Agenda-Kopfzeile: Fortschrittsring `.agenda__fort` (x/y über `istErledigt()`).
- Falz-Vertrag hält knapp (~2 px): Agenda-Abstände und Tabbar-Höhe nicht vergrößern.

### Release v1.35 vom 2026-09-26

Aktuelle Änderungen: `release/v1.35.md`. PWA-Cache `wp-v1.35`, Datenschema 10, Kette 61 Skripte.

- `.kopf` ist am Telefon `position: fixed` (nicht absolute) — WebKits Randabtaster zählt nur
  feste/klebende Elemente; installiert trägt auch `html` die Farbe `--kopf-flach`.
- Agenda-Zeilen: Wischen nach rechts (`WISCH_AB` = 72 px, nur Touch) schaltet den Haken über
  ein synthetisches `change` am `.agenda__check` — dieselbe Kette wie ein Tipp (`abhaken()`).
  Die Klick-Sperre nach Wischen/langem Drücken teilt sich eine Stelle.
- `ansichtWechseln(v)` = `setView(v)` + Überblendung (`#main.is-wechsel`, nur opacity); nur die
  Nutzerwege (Tabbar, `#panelNav`) nutzen es. Tests und Code rufen weiter `setView()`.
- `wochenBilanz()`, `bilanzSatz()`, `oklchRgb()`, `wochenkarteZeichnen()`, `wochenkarteSheet()`
  (vor `renderGoals()`): Canvas-Bild der angezeigten Woche, Knopf `#wochenkarteBtn` in der
  Ziele-Karte; `navigator.share` mit Datei, sonst Download. Nur lesen.

### Release v1.34 vom 2026-09-26

Aktuelle Änderungen: `release/v1.34.md`. PWA-Cache `wp-v1.34`, Datenschema 10, Kette 61 Skripte.

- `.block__done` ist ein sichtbarer Ring (Touch immer, Maus bei Hover/Fokus); Blöcke unter
  52 px tragen `.is-knapp` und halten rechts Platz frei; in der Sieben-Tage-Ansicht auf
  `pointer: coarse` fehlt der Ring an knappen/kurzen Blöcken.
- Am Anfang des `<style>`-Blocks steht ein `@font-face` „Wochenplaner Rund" (Nunito, OFL,
  Base64, ~52 KB) — deshalb ist `index.html` jetzt ~575 KB. `--font-display` nennt es nach
  `ui-rounded`; Apple-Geräte dekodieren es nie. Nicht durch eine externe Webfont ersetzen
  (Offline-/Einzeldatei-Vertrag).

### Release v1.33 vom 2026-09-26

Aktuelle Änderungen: `release/v1.33.md`. Prüfung: `werkzeug/freude.js`; Kette 61 Skripte.
PWA-Cache `wp-v1.33`, Datenschema weiterhin 10.

- **Installiert kein Glas oben.** iOS 26/27 legt in Home-Bildschirm-Web-Apps einen
  Liquid-Glass-Effekt über jeden nicht flachen oberen Rand. `applyTheme()` setzt
  `html[data-app]` (über `laeuftAlsApp()`) und meldet `--kopf-flach` als `theme-color`;
  `html[data-app="1"] .kopf` ist deckend in genau dieser Farbe. Beide Werte nur gemeinsam
  ändern. Kein `black-translucent`. Nach Änderungen an diesen Angaben muss das
  Home-Bildschirm-Symbol neu angelegt werden (iOS speichert sie mit dem Symbol).
- **Gestaltung „Frisch & verspielt"** (vom Nutzer gewählt, Zielgruppe 20–30): `--font-display`
  (`ui-rounded`) für Zahlen/Titel; keine `text-transform: uppercase`-Etiketten außer
  Wochentags-Kürzeln; Agenda-Kopf ist `.agenda__kopfzeile` mit `gruss()` rechts — das erste
  `.agenda__label` bleibt wörtlich „Heute zählt" (Tests); Welle `kringel(hue)` unter dem
  Schwerpunkt; runde Haken.
- **Freude beim Abhaken:** UI-Haken laufen über `abhaken(b, dayKey, on, el)` statt direkt
  `setzeErledigt()` — Konfetti `jubel()`, einmalige Ziel- und Tagesmeldung (`gefeiert`,
  nur Sitzung, nie in `state`). Nie beim Aufheben, nie bei reduzierter Bewegung.
- **Lehre aus dieser Runde:** während `alles.js` läuft, `index.html` nicht bearbeiten —
  `pwaupd.js` stellt die Datei auf den Stand bei seinem Start zurück und verschluckt
  Zwischenänderungen still.

### Release v1.32 vom 2026-09-26

Aktuelle Änderungen: `release/v1.32.md`. Prüfung: `werkzeug/iphone.js`; Kette 60 Skripte.
PWA-Cache `wp-v1.32`, Datenschema weiterhin 10, keine neuen Felder.

- **Glas-Kopf.** `#banner`, `.topbar` und `#daySwitch` stecken in `<div class="kopf" id="kopf">`.
  Am Telefon (≤ 1100px) liegt `.kopf` absolut über dem Inhalt; `.panel` und `.planwrap`
  beginnen per `padding-top: var(--kopf-h)` darunter. `--kopf-h` setzt `kopfhoeheMessen()`
  (ResizeObserver auf `#kopf`). Wer dort eine eigene `.panel`-Polsterung setzt (Tablet-Regel!),
  muss `--kopf-h` einrechnen, sonst liegt der Karteninhalt unter dem Kopf.
  Glas = Tokens `--glas*` in beiden Themes, `@supports (backdrop-filter)` und
  `prefers-reduced-transparency` fallen auf `--surface` zurück.
- **Querformat** (`QUER_Q` in JS und gleichlautendes CSS `max-height:500px and max-width:1000px`):
  Tabbar = senkrechte Leiste (`--rail`, volle Höhe), `.kopf` beginnt rechts davon, `.fab`
  unten in der Leiste. `fussbereichMessen()` setzt dort `--fussleiste` = Safe-Area unten
  (`sicherUnten()`), nicht die Tabbar-Höhe. Ab 700px Breite (`SUG_OBEN_Q`) hängt
  `sugbarPlatzieren()` `#sugBar` in die `.topbar` (`body[data-sugoben="1"]`) und beim Drehen
  zurück; die Pille zählt dann nicht zu `--fuss-oben`.
- **Passt das noch?** `zusageDurchspielen(minuten, areaId, montag)` rechnet über `inWoche()`
  (anchor nur für die Rechnung umgestellt) mit `wochenKapazitaet()` und `freeGaps()`;
  `zusageSheet()` zeigt Varianten und öffnet nur `blockSheet()` vorausgefüllt — nie still
  speichern. Keine Rangfolge der Ziele erfinden (s. `IDEEN.md`).
- Entfernt: `#weekOverviewBtn` („Freie Zeit", doppelt zu `#weekLabel`/`W`), `.planhead__hint`,
  „Das Wichtigste" in `renderEnergy()` (steht schon in der Agenda).

### Release v1.31 vom 2026-09-26

Aktuelle Änderungen: `release/v1.31.md`. Prüfung: `werkzeug/uebersicht.js`; die Kette
hat damit 59 Skripte. PWA-Cache `wp-v1.31`, Datenschema weiterhin 10, keine neuen Felder.

- Der Desktop-/Tablet-Wochenkopf (`.dayhead` in `renderGrid()`) zeigt je Tag die Stunden
  aus `tagesAuslastung()` — dieselbe Rechnung wie der Tagesstreifen-Balken, nicht
  auseinanderlaufen lassen. Die Köpfe sind Knöpfe mit `aria-pressed` für `selectedDayIdx`.
- Klebende Blocktitel stehen bei `top: var(--kopf)`. `renderGrid()` misst die Kopfhöhe
  (Modul-`ResizeObserver` `kopfBeobachter`, 0 ohne Kopf). Kein fester Pixelwert mehr,
  auch nicht in der `max-width: 1100px`-Regel — Tablets zeigen dort sieben Tage MIT Kopf.
- `kalenderIcs()`/`kalenderExport()` (hinter `exportData()`): nur Blöcke mit Uhrzeit, ohne
  `sug`; Serien als RRULE, erster Termin über `onDay()`, `b.ausnahmen` als EXDATE,
  schwebende Ortszeit. Liest nur, kein `save()`. Einstellungsseite `kalender`.
- Tastenkürzel stehen einmal in `TASTENKUERZEL` (`kuerzelSheet()`), neu `?`, `W`, `M`.

### Release v1.30 vom 2026-09-25

Aktuelle Änderungen und visuelle Prüfbeschränkungen: `release/v1.30.md`.
Am Telefon steht der Tagesstreifen nun vor dem Inhalt. Die Eintragsaktion
gehört zum Plankopf statt zum schwebenden Fußbereich; `fussbereichMessen()`
zählt nur noch Tabbar und Vorschlagsleiste. Der Termin-Dialog priorisiert Tag
und Uhrzeit. PWA-Cache: `wp-v1.30`; Datenschema weiterhin 10.

### Release v1.28 vom 2026-09-10

Aktuelle Änderungen: `release/v1.28.md`. Der lokale Abnahmebericht liegt in
`release/abschluss-2026-09-10/ABNAHME.md` (gitignored).

- `MOBILE_Q` und das CSS wechseln gemeinsam bei **1100px** zu eigenständigen
  Arbeitsflächen mit unterer Navigation. `EINTAG_Q` bleibt bei 640px: ein
  Tablet zeigt weiterhin sieben Kalendertage. In der Tablet-Heute-Ansicht bleibt
  die Tagesauswahl erreichbar.
- Am Desktop zeigt `body.dataset.panel` den gewählten Arbeitsbereich neben
  dem Raster. `setView()` setzt nur Ansichtsstatus; keine neuen Datenfelder.
  Vor echten Klicks/Ziehen auf Aufgaben muss auch ein Test den Aufgabenbereich öffnen.
- Die Breite der Desktop-Arbeitsfläche liegt zwischen 352 und 440px. Alle
  Kalenderspalten passen in die verbleibende Fläche; kurze Titel werden gekürzt.
- `--safe-top/right/bottom/left` übernehmen die Plattform-Inset-Werte.
  App, schwebende Leiste und Dialoge beachten seitliche Ränder. `#banner` ist
  ein Flex-Kind der App, damit Speicherwarnungen die Navigation nicht verdrängen.
- `werkzeug/abschluss.js` ergänzt 17 Regressionen zu Navigation, Tablet-Drehung,
  Datenerhalt und Speicherwarnung. Die vollständige Kette umfasst 57 Skripte.
- Interner Worker-Stand: `wp-v1.28`. Datenschema weiterhin 10. Keine sichtbaren
  Versionsnummern im Produkt; keine Umsetzung der geparkten Idee in `IDEEN.md`.

### Release v1.27 vom 2026-09-06

Änderungen und Prüfungsumfang stehen in `release/v1.27.md`. Der ausführliche
lokale Produktreview liegt zusätzlich in `release/PROJEKTBERICHT.md` (gitignored).
Der Nutzer hat grüne Akzente ausdrücklich beauftragt; ältere Hinweise auf rein
achromatischen Chrome sind damit überholt. Waldgrün steht für Aktionen, dezente
Salbeiflächen für Auswahl. Bereichsfarben behalten ihre inhaltliche Bedeutung.

- Migration endet jetzt bei **version 10**. `task.schritt` ist optionaler Text
  bis 240 Zeichen, wertbasiert abgesichert; es gibt kein neues Wurzelfeld.
- `aufgabeAbhaken()` schreibt Aufgabe und zugehörigen Termin gemeinsam. Ein
  ausdrücklich abgehakter Vorschlag wird dabei als durchgeführt bestätigt.
- `planTask()` öffnet bei vorhandener Verknüpfung den bestehenden Termin in
  seiner tatsächlichen Woche. Dasselbe gilt für einen erneuten Drop. Alte
  doppelte Termine bleiben erhalten; `migrate()` entfernt nur nichtkanonische
  Aufgabenverweise (maßgeblich ist `task.geplant`).
- Aufgaben unterscheiden „Ohne Platz“, „Vorgeschlagen“, „Eingeplant“, „Andere
  Wochen“ und „Erledigt“. Nur bestätigte Termine in der gezeigten Woche zählen
  im Fuß. Datumsangaben nennen Tag und Monat, grobe Termine ihren Abschnitt.
- `#panelNav` scrollt am Desktop direkt zum jeweiligen Abschnitt; der Kalender
  bleibt daneben. `setView()` bringt dort jetzt auch programmgesteuert Aufgaben
  und Ziele ins Bild. Mobile Ansichten und Navigation bleiben erhalten.
- `fussbereichMessen()` setzt die beiden bestehenden CSS-Fußvariablen aus
  tatsächlichen Höhen (`ResizeObserver`). Die festen CSS-Werte bleiben Fallback.
  Den sichtbaren Dialogbereich liefert `visualViewport` bei unvergrößerter Seite.
- `werkzeug/release.js` prüft diese Abläufe einschließlich Datenerhalt,
  Titelsynchronisierung, Migration, Tastaturweg und großer Schrift. Die vollständige
  Kette hat damit 56 Skripte. Ein übersprungener Server-Test lässt `alles.js`
  ebenfalls fehlschlagen, statt eine unvollständige Kette als grün auszugeben.
- Lokale Vorschau: `node release/preview.cjs`, Port 8902, nur `127.0.0.1`.
  `/` liefert die echte App, `/beispiel` eine flüchtige Beispielwoche mit fixierter
  Uhr, isoliertem Speicherdummy, deaktiviertem Cloudabgleich und ohne SW-Registrierung.
  Die Vorschau wird durch `release/vorschau-pruefen.cjs` geprüft.

Die Worker-Version für diesen Release lautet `wp-v1.27`.
Die darunterstehenden Zeilennummern beschreiben teilweise den vorherigen Stand;
für aktuelle Stellen die Abschnittsbanner oder Funktionsnamen suchen.
