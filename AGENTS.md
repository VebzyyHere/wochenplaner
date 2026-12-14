# Wochenplaner

Lies vor Änderungen die [Projekthinweise](CLAUDE.md) und die
[Prüfanleitung](.claude/skills/verify/SKILL.md). Beides gilt auch in der Cloud.

Die App braucht keinen Build. Für die Tests im Projektordner `npm ci` und
`npx playwright install chromium` ausführen. `npm test` startet die vollständige
Prüfkette samt lokalen Servern. Die Vorschau läuft mit `npm start` auf Port 8902.

Ein Push auf `main` veröffentlicht die App auf GitHub Pages. Nur bei einem
entsprechenden Auftrag veröffentlichen. Persönliche Pläne, Sicherungen und
Zugangsdaten bleiben außerhalb des Repositorys.
