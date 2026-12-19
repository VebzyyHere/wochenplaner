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
- [Prüfskripte](werkzeug/README.md) und [Änderungshistorie](RELEASES.md) ergänzen
  das in der App und ihren Tests nachvollziehbare Verhalten.

## Gestaltung und Bedienung

**Waldlicht.** `lichtStand()` und `lichtVerlauf()` liefern für den ersten Anstrich,
den offenen Planer und das Panorama dieselbe Sonnenminute. Am gewählten Ort geht
Apricot morgens in Waldgrün über. Mittags folgt Petrol, vor dem Untergang Orange,
in der Dämmerung Violett und nachts Blau. `lichtfarben()` färbt auch Schalter,
Auswahl und Flächen. Die Schrift am See folgt der Helligkeit des Himmels.
Im Modus Waldlicht beginnt die dunkle Oberfläche unterhalb von −6° Sonnenhöhe.
Festes Hell, Dunkel und die Systemvorgabe behalten ihre Helligkeit.
Bereichsfarben kennzeichnen weiterhin die Zugehörigkeit eines Eintrags.
Ohne Ort gelten die Gerätezeiten aus `tageslicht()` und `lichtPosition()`.
`waldZeichnen()` hält pro Lichtstimmung und Farbmodus nur die jüngste Zeichnung bereit.

**Begrüßung.** `gruss()` folgt immer der Geräteuhr. Die Grenzen sind 5 Uhr,
11 Uhr, 17 Uhr für den Feierabend und 21.30 Uhr für die Nacht. `naechsteMinute()`
aktualisiert die sichtbare App zum Minutenwechsel. Eine offene Eingabe bleibt dabei
erhalten. Die Tagesplanung und der Tagesabschluss behalten ihre bisherigen Zeiten.

**Licht am See.** `SeeOrt` merkt sich die GeoNames-ID und die Wetterwahl je
`Store.scope` lokal unter `wochenplaner.<scope>.himmel`. Ohne gespeicherte Wahl
gilt die gerundete Stadtmitte von Pforzheim mit ausgeschaltetem Wetter.
„Ort entfernen“ hinterlegt `id: null` für die Gerätezeit. In der Beispielwoche
bleibt die Wahl im Arbeitsspeicher. Sie gehört weder zu den Plandaten noch zum
Abgleich, Export oder Rückgängig-Verlauf. Die Ortsliste enthält einen auf 0,1°
gerundeten Auszug aus [GeoNames](https://www.geonames.org/export/). Die Sonne
folgt näherungsweise der [NOAA-Berechnung](https://gml.noaa.gov/grad/solcalc/solareqns.PDF).
Der Mond ist eine Illustration. Erst nach ausdrücklicher Wetterwahl fragt der
Browser [Open-Meteo](https://open-meteo.com/en/docs) für die gerundete Stadtmitte
ab. Ortswechsel beendet die Freigabe. Ist der Widerruf im Browser blockiert,
erscheint ein Hinweis unter „Darstellung“. Der aktuelle Verlaufseintrag merkt
sich dafür nur die Sperre je Kontobereich bis zum erneuten Versuch.
Quellen und [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
stehen unter „Darstellung“. Das Wochenbild verwendet die Landschaft ohne Wetterdaten.

**Persönliche Details.** Den Wortlaut der Begrüßungen und `GEHEIM_SPRUECHE` erhalten,
ebenso die Kaffeekatze, die Pfote und den Dreifachtipp. `geheimSheet()` öffnet diese Extras.
Spotify lädt erst auf Wunsch. Der Kurz-Rave entsteht lokal. Beim Wechsel der Tonquelle
und beim Schließen endet die laufende Wiedergabe.

Der Frosch zeigt den vorhandenen Schwerpunkt der Aufgabe. Bei verknüpften
Terminen liest `istSchwerpunkt()` die Aufgabe, da ein älterer Termin noch
die frühere Markierung tragen kann. Die jahreszeitlichen Motive verwenden
die Gerätezeit. `weihnachtszeit()` gilt vom 22. bis 26. Dezember. Die Lichter
der Tanne folgen der Lichtstimmung am See. `silvesterAmSee()` zeigt die
Raketen pro Seitenaufruf einmal am 31. Dezember ab 18 Uhr und einmal am
1. Januar vor 2 Uhr. Das Neuzeichnen der Agenda setzt die Flugbahn fort.
Bei wenig Energie und reduzierter Bewegung bleiben die Funken still.

Die saisonale Zeichnung folgt `kirschzeit()` vom 19. März bis einschließlich
8. April nach Gerätezeit. Das wiederkehrende Fenster orientiert sich an der
[Blühprognose für Tokio und Kyoto](https://n-kishou.com/corp/news-contents/sakura/?lang=en)
für 2027. Die App ruft keine Blühdaten ab. Ein Tipp auf einen Gast am Ufer darf
den nächsten Katzenspruch bestimmen. Zufällige Einstiege vermeiden Wiederholungen.
Die Tagesform „Wenig“ reduziert Bewegung und klappt Vorschläge unter „Heute“
zunächst ein. `pausenMoment()` verändert weder Termine noch die Verteilungsregeln.

**Speicherpunkt.** Der kurze Klang ist als MP3 in der Einzeldatei eingebettet.
`sternKlang()` dekodiert ihn bei der Hörprobe oder beim ersten erfolgreichen
Setzen eines Sterns. Die Abschaltung am Speicherpunkt gilt für diesen Browser.
Der gemeinsame Audiokontext beendet alte Wiedergaben auch während der Freigabe
und beim Schließen.
`sternSheet()` öffnet über die Pfote und nachts auch über
`#seeStern`. Pro Kalendertag gibt es höchstens einen freiwilligen Stern in
`state.days["stern:JJJJ-MM-TT"]`. Der eigene Schlüssel trennt ihn von der Tagesform
und hält den Abgleich mit 1.81 kompatibel. Die Löschmarke bleibt bei 1.82
erhalten. Planlink, Kalenderexport und Druck lassen den Text aus. Die vollständige
Sicherung enthält ihn. Bei der Anmeldung nur mit ausdrücklicher Auswahl kopieren.
Unbearbeitete Kopien haben Zeitstempel 0, vorhandene Kontosterne haben Vorrang.
Die Beispielwoche bleibt flüchtig.

**Navigation.** `setView()` wechselt die Ansicht, `ansichtWechseln()` ergänzt den animierten
Übergang. `plan` bezeichnet den Reiter „Woche“. `anchor` und `selectedDayIdx` bestimmen
die ausgewählte Woche und den Tag. Das Ziehen im Tagesband und das Blättern im Kalender lassen die Auswahl stehen.
`#weekLabel` öffnet `kalenderSheet()`. Woche, Monat und Ausblick teilen sich Dialog,
Datumsauswahl und Rückweg zu heute. Die Kürzel W und M öffnen Woche und Monat direkt.
Eine KW im Monat zeigt die Wochenvorschau. Ein Tagestipp führt ins Raster.
Erst „KW … planen“ startet die Planung für eine künftige Woche. Der Ausblick
zählt ab heute und zeigt die Einträge des aktiven Plans. `arbeitsStand()`
unterscheidet pausierbare Arbeit, einzelne Dienste und laufende Nachtschichten.
Auf dem Handy stehen „Tag“, „3 Tage“ und „Liste“ direkt im Wochenkopf.
Ein Reiterwechsel merkt sich die Liste. Direkte Sprünge zu einem Termin führen ins Raster.
Die Lupe und die Taste S öffnen `sucheSheet()` für den gewählten Plan.
Der Plan lässt sich dort wechseln. Nach dem Schließen des Treffers bleiben Begriff und Filter erhalten. `suchDatum()`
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
  ohne feste Uhrzeit kein konkretes Zeitfenster dafür sperren. Die Wochenliste und „Heute“ verwenden
  `groesstesFenster()` mit denselben Puffern, zeitlich reservierten Vorschlägen und Vorlauf. `fensterBilanz()` zeigt die
  verbleibende Zeit nach offenen flexiblen Plänen. `fensterAufgabe()` prüft die
  ausgewählte Aufgabe vor dem Verknüpfen und Speichern nochmals im selben Fenster.
  `groberPlatz()` prüft gemeinsam genutzte Zeitfenster ohne feste Uhrzeiten einzutragen.
- `steinReihe()` stellt die Wochenziele in Stunden dar. Die Zahlen sind auch als Text
  verfügbar. Angezeigte Summen wie `areaGrobOffen()` dienen der Übersicht.
- `verteilenMitGate()` prüft die Kapazität vor dem Verteilen. `buildSuggestions()`
  berücksichtigt Zeitfenster, Abstände zu anderen Bereichen und gesperrte Tage.
  Vorschläge tragen `sug: true`. Agenda und Raster nutzen dafür `acceptOne()` und
  `dropOne()`. `restDesTagesBauen()` lässt bereits vergangene Vorschläge unverändert.
- `serienpauseSheet()` verwaltet Zeiträume bis 366 Tage und jährliche
  Feiertagsregeln für Baden-Württemberg in `b.pausen`. Entscheidend ist der Starttag
  des Termins. Beim Ändern bleiben vergangene Tage und einzelne Ausnahmen erhalten.
  `settings.feiertageFrei` steuert die automatischen Vorschläge unabhängig davon.
  Eine Vorwahl der Jahresregel gibt es nur beim Einrichten einer üblichen
  Arbeitswoche. Der Planlink enthält die Regeln. Der Kalenderexport schreibt
  Feiertagsausnahmen bis Ende des zehnten Folgejahres.
- `serienRegel()` liest die bisherigen und die neuen Rhythmen aus `repeat`.
  `onDay()` entscheidet, ob ein Termin an einem Datum gilt, einschließlich Serienende
  und Ausnahmen. Beim Aufteilen begrenzt `serienAb` den späteren Abschnitt, während
  `since` den ursprünglichen Rhythmus bestimmt. `b.nacht` verbindet beide Teile über Mitternacht. Für Serien hängen
  Haken und Checklisten vom Datum ab. Der Erststart und der Termindialog erzeugen
  mit `zweiterNachtteil()` dieselbe Verknüpfung. Ende um 00:00 bleibt ein
  einzelner Termin bis Mitternacht. `schrittTageSpeichern()` hält das jüngste Datum
  eines Schritts in `ok` und frühere Daten in `weitereTage`. Für Serien merkt
  `hakenAt` Änderungen und Rücknahmen je Tag. Neue Schritte bekommen eine `sid`.
  Ältere Schritte werden nach Text und Vorkommen zugeordnet. Bei Einzelterminen bleibt
  `ok` ein Wahrheitswert. `setzeErledigt()` hält die Nachthälften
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
  Je Sitzung laufen Abgleiche nacheinander. Maßgeblich ist `lastSavedJson`, da offene
  Dialoge Entwürfe in `state` halten können. Änderungen anderer Geräte nach dem Schließen
  erneut abrufen. Beim ersten Anlegen entscheidet der eindeutige Schlüssel
  `user_id`. Beim Aktualisieren muss der Server im PATCH die gelesene Spalte
  `updated_at` vergleichen und die betroffene Zeile zurückgeben. Bei Konflikten
  höchstens dreimal neu lesen und zusammenführen. Keinen ungeprüften Schreibversuch
  als Rückfall verwenden. Vor Veröffentlichung in einer getrennten Umgebung prüfen.
- `sw.js` lädt die App-Dateien zuerst über das Netz und greift offline auf den eigenen
  Cache zurück. Andere Anfragen, insbesondere an Supabase, bleiben außerhalb des Caches.
  Die absolute `id` in `manifest.json` erhält die Identität bereits installierter Apps.

## Prüfen und veröffentlichen

Vor einem Commit mit Produktänderungen in `werkzeug/` die vollständige Prüfkette
mit `node alles.js` erfolgreich abschließen. Für die Sichtprüfung,
gezielte Tests und den Ablauf der PWA-Prüfung siehe
[Prüfanleitung](.claude/skills/verify/SKILL.md).

Bei einer neuen Fassung `application-version` in `index.html` und die Cache-Kennung
`V` in `sw.js` gemeinsam erhöhen und `RELEASES.md` ergänzen. Ein Push oder Merge auf `main` veröffentlicht auf
[GitHub Pages](https://vebzyyhere.github.io/wochenplaner/). Bis zur Freigabe zur
Veröffentlichung bleiben die Änderungen im Arbeitsbranch.
