# Änderungen am Wochenplaner

[App öffnen](https://vebzyyhere.github.io/wochenplaner/) · [Beispielwoche](https://vebzyyhere.github.io/wochenplaner/?beispiel)

## v1.79 · Ein neuer Gedanke von der Kaffeekatze

Beim Öffnen wählt die Katze einen zufälligen Spruch. Sie überspringt den vorherigen Startspruch und den zuletzt gelesenen Gedanken. Beim Antippen geht es wie gewohnt der Reihe nach weiter.

## v1.78 · Mehr Platz beim Scrollen

Auf dem Telefon im Hochformat gleitet die untere Navigation beim Scrollen nach unten aus dem Bild. Ein kurzes Zurückscrollen holt sie wieder hervor. Kalender und Listen nutzen den freien Platz, während die Vorschläge erreichbar bleiben. Bei reduzierter Bewegung erfolgt der Wechsel ohne Animation.

## v1.77 · 14. Dezember 2026

- Unter **Einstellungen → Daten und Sicherung** steht jetzt die Versionsnummer. Die App-Kennung, das Speicherformat und die gewohnte Ansicht bleiben erhalten.
- Der Offline-Speicher enthält nur die App-Dateien. Beim Update entfernt der Planer seine alten Versionscaches und lässt die Caches anderer Projekte unangetastet.
- Die Vorschau verwendet die eingebaute Beispielwoche. Sie startet ohne Kontoabgleich und richtet bei einem ersten Besuch keinen Offline-Speicher ein.
- Die [Projektseite](README.md) verlinkt direkt zur App und zur Demo. Für lokale Tests und die Cloud gibt es ein einheitliches [Testsetup](werkzeug/README.md).

## v1.76 · Gemeinsame Kopfzeile, ruhige Wechsel und flexible Serien

Der Cache heißt `wp-v1.76`. Bestehende wöchentliche, zweiwöchentliche und monatliche Serien behalten ihren Rhythmus. Vor der ersten neuen Serienart bitte auf allen Geräten aktualisieren. Ältere Fassungen erkennen die neuen Abstände nicht.

- Die vier Reiter der iPhone-App verwenden den oberen Abstand der Wochenansicht. Die Begrüßung lässt Platz für die Unterlängen der Buchstaben. Der Platz für Raster und untere Navigation bleibt erhalten.
- „Termin“ und „Aufgabe“ teilen sich ein Blatt. Die Felder beider Entwürfe bleiben beim Wechsel erhalten. Auch die Schnelleingabe füllt das offene Formular aus. Die Wechsel in den Einstellungen, beim Wochenstart und im Kalender berücksichtigen reduzierte Bewegung.
- Unter „Wiederholen & Details“ stehen jetzt auch täglich, Montag bis Freitag, jährlich und eigene Abstände in Tagen, Wochen, Monaten oder Jahren zur Wahl. Monatstermine können an einem Datum, am Monatsende oder beispielsweise am zweiten oder letzten Dienstag stattfinden. Die Vorschau zeigt bis zu drei Termine.
- Unter „Änderungen für“ lässt sich ein einzelner Termin, die ganze Serie oder ab einem späteren Termin der verbleibende Teil ändern. Der Planlink enthält auch den ursprünglichen Beginn und ausgelassene Termine. Der Kalenderexport übernimmt die neuen Regeln.

## v1.75 · Volle Höhe beim Start über das iPhone-App-Symbol

Der Cache heißt `wp-v1.75`. Gespeicherte Pläne und Einstellungen bleiben erhalten.

- Meldet iOS beim Start eine verkürzte Fensterhöhe, nutzt die App die verfügbare Höhe bis zum unteren sicheren Rand. Der Ausgleich ist auf die überlagerte Statusleiste begrenzt. Vorschlagsleiste und Dialoge folgen mit. Bei geöffneter Tastatur zählt der sichtbare Ausschnitt.
- In der Wochenansicht stehen Kalenderwoche und Datum nach Möglichkeit nebeneinander, weiter weg vom unscharfen oberen Rand. Im WebKit-Test mit 393 × 852 Pixeln bleibt so eine zusätzliche Stunde im Raster sichtbar.
- Die dunklen Flächen am Morgen und Mittag folgen jetzt dem Waldgrün und Petrol des Banners. Auch „Neuer Eintrag“, Schalter, Schatten und die Fortschrittsanzeige am Desktop verwenden die Farben der Tageszeit. Das Plus ist abends orange und nachts blau.

## v1.74 · Mehr Platz auf dem iPhone und Farben zum Tageslicht

Der Cache heißt `wp-v1.74`. App-Kennung, gespeicherte Darstellung und Plandaten bleiben erhalten.

- Bei überlagerter Statusleiste lässt die Home-Bildschirm-App über den Tasten noch bis zu 6 statt 40 Pixel zusätzlich frei. Der feste Kopf bleibt deckend. Die schwebende Navigation nutzt ihren Innenrand für den Abstand zum Home-Indikator.
- Tageskarten, Wochenliste, Ziele und Aufgaben nutzen die Breite mit 12 Pixeln Rand. Das Wochenraster erhält mehr Höhe. Die Landschaft passt sich der Bildschirmhöhe an.
- Bis v1.74 blieb das zentrale Plus grün. Seit v1.75 folgt es der Tageszeit. Navigation, Schalter und weitere Aktionen folgen der Landschaft in Waldgrün, Petrol, Orange und Nachtblau. Das gilt auch bei fest gewählter heller oder dunkler Darstellung. Bereichs- und Warnfarben behalten ihre Bedeutung.

## Frühere Versionen

Das [frühere Änderungsprotokoll](https://github.com/VebzyyHere/wochenplaner/blob/ee85dcced0d4d4b81b7c564391a2fb07af507be7/RELEASES.md) und die [einzelnen Versionsnotizen](https://github.com/VebzyyHere/wochenplaner/tree/ee85dcced0d4d4b81b7c564391a2fb07af507be7/release) bleiben im Git-Archiv verfügbar. Alle Änderungen stehen im [Verlauf von main](https://github.com/VebzyyHere/wochenplaner/commits/main/).
