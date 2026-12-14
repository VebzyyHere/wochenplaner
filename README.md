# Wochenplaner

[**App öffnen**](https://vebzyyhere.github.io/wochenplaner/) · [**Beispielwoche ausprobieren**](https://vebzyyhere.github.io/wochenplaner/?beispiel) · [Was ist neu?](RELEASES.md)

Wie viel Zeit bleibt diese Woche für Sport, Freunde oder einfach eine Pause?
Trage deine festen Termine ein, setze dir Wochenziele in Stunden und prüfe,
wo Aufgaben noch Platz haben. Der Planer macht Vorschläge. Du entscheidest, welche du übernimmst.

## So planst du deine Woche

| Ansicht | Was du dort tun kannst |
| --- | --- |
| **Heute** | Den nächsten Termin sehen, eine wichtige Aufgabe auswählen und den Fokus starten. |
| **Woche** | Freie Zeit finden, Termine verschieben und Serien anlegen. Einzelne Termine, den Rest ab einem Datum oder die ganze Serie bearbeiten. |
| **Ziele** | Stunden auf Lebensbereiche verteilen und sehen, wie viel Zeit noch offen ist. |
| **Aufgaben** | Aufgaben mit Dauer, Frist und erstem Schritt sammeln und später einplanen. |

Die **Beispielwoche** startet bei jedem Laden neu. Probiere sie ohne Anmeldung aus. Dein eigener Plan bleibt dabei unverändert.

## Auf dem iPhone und offline

Öffne die [App](https://vebzyyhere.github.io/wochenplaner/) in Safari und wähle **Teilen → Zum Home-Bildschirm**.
Öffne sie einmal mit Internetverbindung über das neue Symbol. Anschließend kannst du auch offline planen.
Die Farben folgen auf Wunsch der Tageszeit. Die installierte Version findest du unter **Einstellungen → Daten und Sicherung**.

Ohne Konto liegt dein Plan im Browser auf diesem Gerät. Sichere ihn vor einem Gerätewechsel oder dem Löschen von Websitedaten über **Sicherung speichern**.
Dort kannst du eine Sicherung auch wieder laden oder Kalenderdateien (`.ics`) importieren und exportieren.
Für den Abgleich zwischen Geräten gibt es ein optionales Konto.

## Lokal starten

Die App läuft direkt aus `index.html`. Für die installierbare App und den Offline-Test starte mit Node.js einen lokalen Server im Projektordner.

```sh
npm start
```

[Lokaler Plan](http://127.0.0.1:8902/) · [Lokale Beispielwoche](http://127.0.0.1:8902/?beispiel)

Der lokale Server und die Live-App haben getrennte Browserspeicher. Für die App selbst ist kein Build nötig.

## Entwicklung und Tests

Mit Node.js ab Version 20 im Projektordner ausführen.

```sh
npm ci
npx playwright install chromium
npm test
```

[Prüfskripte und WebKit](werkzeug/README.md) · [Projekthinweise](CLAUDE.md) · [Änderungen](RELEASES.md)

GitHub Pages veröffentlicht den Stand von `main`. Die Konfiguration in [`_config.yml`](_config.yml) hält Werkzeuge und Projektdokumentation aus der Live-Seite heraus.
