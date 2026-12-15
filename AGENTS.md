# Wochenplaner

## Hier fortsetzen

Lies die [Projekthinweise](CLAUDE.md), die [Prüfanleitung](.claude/skills/verify/SKILL.md)
und den jüngsten Abschnitt der [Änderungshistorie](RELEASES.md). Vergleiche Zweig, Commit,
Arbeitskopie einschließlich neuer Dateien, Versionsanzeige in `index.html` und Kennung
in `sw.js`. Lokal zusätzlich die private `SESSION-UEBERGABE.md` lesen, wenn vorhanden.
Bei fehlender Übergabe in der Cloud nur den dort wirklich sichtbaren Stand voraussetzen.
Laufende lokale Arbeit erhalten. Keine älteren Fassungen darüberkopieren.

## Ändern und prüfen

Eine konkrete Abnahmebedingung aus dem Ziel ableiten. Für wesentliche sichtbare
Änderungen die Gestaltung am echten Nutzerweg mit Beispieldaten gegenprüfen lassen.
Bei Logik, Daten oder mehreren betroffenen Komponenten eine unabhängige Codeprüfung
einschließlich neuer Tests und Altlasten anfordern. Die passenden Unteragenten
`designkritik` und `qualitaet` einsetzen, sofern verfügbar, sonst entsprechende
Prüfaufträge an normale Unteragenten geben. Pro Rolle reicht eine Prüfung.
Nur der Hauptagent ändert Dateien. Fehlt Delegation, die Eigenprüfung kennzeichnen.

Die App braucht keinen Build. In frischen Arbeitskopien vor der Installation
`node werkzeug/pruefbestand.js` aufrufen. Danach `npm ci` und
`npx playwright install chromium` ausführen. `npm test` startet die vollständige
Prüfkette samt lokalen Servern. Die Vorschau läuft mit `npm start` auf Port 8902.
Bei Oberflächen die Beispielwoche auch im schmalen Fenster prüfen. Für Änderungen
an Speicher oder Abgleich die lokalen Testserver nutzen. Alle vorgesehenen
Prüfskripte einschließlich neuer Dateien beim späteren Commit berücksichtigen.

## Abschließen

Am endgültigen Stand prüfen. Ergebnis, tatsächliche Prüfungen mit Grenzen, offenen
Stand und nächsten Schritt festhalten. Lokale Übergabe privat halten. In der Cloud
die Übergabe im Ergebnis bereitstellen. Keine doppelte Anleitung pflegen.

Das Repository ist öffentlich. Ein Push auf `main` veröffentlicht die App auf
GitHub Pages. Upload und Veröffentlichung nur im jeweils beauftragten Umfang.
Persönliche Pläne, Sicherungen und Zugangsdaten bleiben außerhalb des Repositorys.
