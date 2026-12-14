# Wochenplaner

Der Wochenplaner verbindet feste Termine, Aufgaben, Wochenziele in Stunden und freie Zeit.
Sunny hat ihn für eine bestimmte Person gestaltet. Die Oberfläche, Kommentare und
Änderungsbeschreibungen sind deutsch. Bestehende Bezeichner geben den Sprachstil im Code vor.

## Einstieg

- `index.html` enthält Markup, CSS, JavaScript und die eingebetteten Schriften Gabarito und Fraunces.
  Der Planer läuft ohne Build, auch offline und als einzelne Datei über `file://`.
- `index.html?beispiel` öffnet den Planer mit Beispieldaten.
  `beispielFuellen()` erstellt die Woche bei jedem Laden neu. Die Demo hat einen eigenen
  Speicherbereich und keinen Kontoabgleich.
- `werkzeug/README.md` beschreibt die Prüfskripte. `RELEASES.md` und `release/` enthalten
  die Änderungshistorie. Das aktuelle Verhalten lässt sich in der App und ihren Tests nachvollziehen.

## Gestaltung und Bedienung

**Waldlicht.** Die persönliche Begrüßung und die Landschaft wechseln mit der Tageszeit.
`gruss()`, `tageslicht()` und `applyTheme()` gehören zusammen. „Neuer Eintrag“, Schalter,
Auswahl und weitere Aktionen folgen dem Banner in Grün, Petrol, Orange oder Nachtblau.
Die Wahl von Hell oder Dunkel bestimmt den Kontrast. Bereichsfarben vermitteln unabhängig
davon die Zugehörigkeit eines Eintrags. Der Tagesabschluss richtet sich nach dem
eingestellten Tagesende und dem Beginn der Nachtruhe.

**Persönliche Details.** Den Wortlaut der Begrüßungen und `GEHEIM_SPRUECHE` erhalten,
ebenso die Kaffeekatze, die Pfote und den Dreifachtipp. `geheimSheet()` öffnet diese Extras.
Spotify lädt erst auf Wunsch. Der Kurz-Rave entsteht lokal. Beim Wechsel der Tonquelle
und beim Schließen endet die laufende Wiedergabe.

**Navigation.** `setView()` wechselt die Ansicht, `ansichtWechseln()` ergänzt den animierten
Übergang. `plan` bezeichnet den Reiter „Woche“. `anchor` und `selectedDayIdx` bestimmen
die ausgewählte Woche und den Tag. Das Ziehen im Tagesband und das Blättern innerhalb
von `monatSheet()` und `freizeitSheet()` lassen die Auswahl stehen, bis ein Tag gewählt wird.
Auf dem Handy stehen „Tag“, „3 Tage“ und „Liste“ direkt im Wochenkopf.
Ein Reiterwechsel merkt sich die Liste. Direkte Sprünge zu einem Termin führen ins Raster.
Die Lupe und die Taste S öffnen `sucheSheet()` für den gewählten Plan. `suchDatum()`
ermittelt den passenden Serientermin ab dem ausgewählten Tag und beachtet Ausnahmen.
Ansichten und Filter sind lokale Bedienzustände. Beim Umschalten bleiben die Plandaten erhalten.

**Handy.** Die Media Queries im CSS und ihre Entsprechungen im JavaScript steuern
Bildschirmaufteilung, Tagesumfang, Querformat und Platz der Vorschlagsleiste.
`kopfhoeheMessen()` und `fussbereichMessen()` halten den Inhalt zwischen den Bedienelementen
erreichbar. Dabei zählen auch Warnbanner, die seitliche Navigation im Querformat und
die vier Safe-Area-Abstände. Die Statusleiste übernimmt die Farbe des Kopfes.
Eine Änderung an der Navigation auch mit langer Beschriftung, großer Schrift,
im installierten Modus und nach dem Drehen prüfen.

**Interaktion.** Bei Dialogen gibt `closeModal()` den Fokus an den Auslöser zurück.
Die Schließanimation läuft auf einer inaktiven Kopie. Nach Wischen, langem Drücken
oder Schließen darf ein Folgetipp keine darunterliegende Aktion auslösen.
Bedienelemente per Touch und Tastatur erreichbar halten und reduzierte Bewegung beachten.

## Planung und Berechnungen

- Ein Plan gruppiert Bereiche über `area.kalender`. Ohne Zuordnung gehört ein Bereich
  zu „Meine Woche“. `planLaden()` liest die Auswahl lokal je Konto. `imPlan()` und
  `planBereiche()` filtern die Anzeige. Termine anderer Pläne belegen weiterhin Zeit.
- `wochenWaage()` summiert fest eingeplante Zeit im ausgewählten Plan über die ganze Woche.
  `wochenKapazitaet()` betrachtet in der laufenden Woche die verbleibende Zeit ab jetzt.
  `tagesAuslastung()` zählt auch die Dauer ungefähr geplanter Einträge. `freeGaps()` kann
  ohne feste Uhrzeit kein konkretes Zeitfenster dafür sperren.
- `steinReihe()` stellt die Wochenziele in Stunden dar. Die Zahlen sind auch als Text
  verfügbar. Angezeigte Summen wie `areaGrobOffen()` dienen der Übersicht.
- `verteilenMitGate()` prüft die Kapazität vor dem Verteilen. `buildSuggestions()`
  berücksichtigt Zeitfenster, Abstände zu anderen Bereichen und gesperrte Tage.
  Vorschläge tragen `sug: true`. Agenda und Raster nutzen dafür `acceptOne()` und
  `dropOne()`. `restDesTagesBauen()` lässt bereits vergangene Vorschläge unverändert.
- `serienRegel()` liest die bisherigen und die neuen Rhythmen aus `repeat`.
  `onDay()` entscheidet, ob ein Termin an einem Datum gilt, einschließlich Serienende
  und Ausnahmen. Beim Aufteilen begrenzt `serienAb` den späteren Abschnitt, während
  `since` den ursprünglichen Rhythmus bestimmt. `b.nacht` verbindet beide Teile über Mitternacht. Für Serien hängen
  Haken und Checklisten vom Datum ab. `setzeErledigt()` hält die Nachthälften
  und die verknüpfte Aufgabe beim Abhaken zusammen. `task.geplant` verweist auf
  den zugeordneten Termin. `rasterVerschieben()` fragt bei einer Serie vor dem
  Verschieben oder Ändern der Dauer, für welche Termine die Änderung gelten soll.
  `auslassen()` markiert eine einzelne Ausnahme, `einzelVerschieben()` erstellt den
  Ersatztermin. `terminEntfernen()` löst Aufgabenverknüpfungen und entfernt bei
  einem Nachttermin beide Hälften.
- `passendeIdeen()` kombiniert `alleIdeen()` mit den je Bereich erlaubten Zeiten
  aus `ideeFenster()`. Nur für einen Wurf teilen sich Bereiche ohne eigene Regeln
  und ohne abweichenden Ort die Berechnung. „Andere Zeit“ und „Einplanen“ prüfen
  die freien Fenster für dieselbe Idee erneut.
  Eigene Ideen gehören zu `area.ideen`. Würfeln, „Passt das noch?“, Schnelleingabe
  und Kopieren können einen Entwurf vorbereiten. Der Termin entsteht erst beim Bestätigen.
  Beim Wechsel zwischen Termin und Aufgabe bleiben die Entwürfe im offenen Formular erhalten.
- Kalenderexport und Wochenkarte lesen die Plandaten. `kalenderIcs()` behandelt
  ganztägige Termine, Serien, Ausnahmen und verbundene Nachthälften gesondert.
  Vorschläge und ungefähre Einträge ohne feste Uhrzeit bleiben außerhalb des Exports.
  Beim Import erstellt `kalenderLesen()` die Vorschau. `kalenderAuswahl()` übernimmt
  die bestätigten Einträge nur bei unverändertem Konto, Plan und Datenstand.

## Daten, Datenschutz und Offlinebetrieb

- `freshState()` erzeugt den Ausgangszustand. `migrate()` bereitet bestehende Daten beim
  Laden, Importieren, Zusammenführen und Rückgängigmachen auf. Migrationen müssen auch
  bei wiederholtem Aufruf funktionieren. Bestehende lokale Sicherungen bleiben getrennt
  vom synchronisierten Zustand.
- `save()` nutzt `stampChanges()`, `Store.save()`, den Rückgängig-Stapel und
  `syncPush()`. Neue Felder auf Erhalt in `migrate()`, `snapshot()` und `mergeStates()`
  prüfen. Insbesondere wird `area.plan` feldweise neu aufgebaut. Zeitstempel und
  Löschvermerke gehören zum Abgleich. Manuelle Eingriffe können gelöschte Einträge
  auf anderen Geräten wiederherstellen.
- `Store` trennt Konten unter `wochenplaner.<scope>` in `localStorage`. Ohne verfügbaren
  Speicher bleiben Änderungen nur im Arbeitsspeicher. Warnungen über fehlende oder
  fehlgeschlagene Speicherung sichtbar halten.
- `importData()` prüft Sicherungen vor der Migration. „Zusammenführen“ ist die Vorgabe.
  „Ersetzen“ kann Einträge, die in der Sicherung fehlen, auch auf anderen Geräten löschen.
  Nutzertexte über `textContent` ausgeben oder bei HTML-Ausgabe mit `escapeHtml()` schützen.
- `Sync` verwendet Supabase. Der öffentliche Client-Schlüssel ist für den Browser
  vorgesehen. Die Datenbank muss den Zugriff je Konto per Row Level Security begrenzen.
  Private Schlüssel, Sitzungsdaten und echte Pläne gehören weder ins Repo noch in Testdaten.
- `sw.js` versucht bei eigenen GET-Anfragen zuerst das Netz und greift offline auf
  den Cache zurück. Fremde Anfragen, insbesondere an Supabase, bleiben außerhalb des Caches.
  Die absolute `id` in `manifest.json` erhält die Identität bereits installierter Apps.

## Prüfen und veröffentlichen

Vor einem Commit mit Produktänderungen in `werkzeug/` die vollständige Prüfkette
mit `node alles.js` erfolgreich abschließen. Für die Sichtprüfung,
gezielte Tests und den Ablauf der PWA-Prüfung siehe
[Prüfanleitung](.claude/skills/verify/SKILL.md).

Eine neue App-Fassung erhält in `sw.js` eine eigene Cache-Kennung `V`, damit installierte
Apps das Update erkennen. Ein Push oder Merge auf `main` veröffentlicht unmittelbar auf
[GitHub Pages](https://vebzyyhere.github.io/wochenplaner/). Bis zur Freigabe zur
Veröffentlichung bleiben die Änderungen im Arbeitsbranch.
