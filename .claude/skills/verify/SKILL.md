---
name: verify
description: Prüft Änderungen am Wochenplaner mit den passenden Playwright-Szenarien, einer Sichtprüfung und der vollständigen Prüfkette.
---

# Wochenplaner prüfen

Die Befehle laufen in `werkzeug/` mit Node.js, Playwright und Chromium.
Für ein vorhandenes Chrome kann `WP_CHROMIUM` den Pfad zur ausführbaren Datei angeben.
[Die Skriptübersicht](../../../werkzeug/README.md) hilft bei der Auswahl.

## Während der Arbeit

- Einzelne Szenarien lassen sich mit `node alles.js --nur <name>` starten.
  Für einen ersten Überblick über die Oberfläche eignen sich `node check.js`,
  `node audit.js` und `node dev.js`.
- Die geänderten Wege mit Beispieldaten im Browser ausprobieren. Auf kleinen
  Displays auch bis zum letzten Eintrag scrollen und mit geöffneter Tastatur prüfen,
  ob der Inhalt erreichbar bleibt. Bei Änderungen am Kalenderkopf oder an der Navigation
  auf die Position der Vorschlagsleiste und den Wechsel ins Querformat achten.
- Safe-Area-Abstände vor dem Laden simulieren, da die App das Layout beim Start misst.
  Für zeitabhängige Szenarien Datum, Uhrzeit und Zeitzone festlegen. Bei Touch-Gesten
  echte Touch-Ereignisse verwenden. `kontrastlauf.js` prüft an der laufenden App
  die Kontraste für Text (4,5:1), große Schrift und Bedienelemente (je 3:1).
- Für Abgleich und Offlineverhalten die lokalen Testserver des Prüflaufs verwenden.
  `test3.js` nutzt den Supabase-Nachbau. Die PWA-Tests brauchen HTTP.

## Vollständiger Lauf

`node alles.js` findet die Prüfskripte und startet die benötigten Server selbst.
Mit `node alles.js --parallel 4` laufen unabhängige Skripte parallel.
Die PWA-Tests folgen einzeln am Ende. **Während des Laufs keine Änderungen an
`index.html` oder `sw.js` vornehmen.** `pwaupd.js` überschreibt beide Dateien kurzzeitig
und stellt seinen Ausgangsstand wieder her. Nach einem Abbruch mit `git status` und
`git diff` kontrollieren, ob noch Teständerungen vorliegen.

Ein erfolgreicher Lauf endet mit Exit-Code 0 und enthält weder fehlgeschlagene
noch übersprungene Skripte. Bei einem Fehler die Ursache prüfen, beheben und
den Lauf wiederholen. Im Ergebnis die getesteten Wege und verbleibende Grenzen nennen,
etwa eine Simulation ohne Prüfung auf einem physischen Gerät.
