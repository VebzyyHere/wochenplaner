// Der Teststarter findet nur vorhandene Dateien. Wenn ein dokumentiertes Prüfskript
// beim Übertragen fehlt, muss auch eine frische Arbeitskopie das erkennen.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

function fehlendeSkripte(anleitung, dateien) {
  const dokumentiert = new Set();
  const muster = /\bnode[ \t]+([\p{L}\d._-]+\.js)\b(?:[ \t]+--nur[ \t]+([\p{L}\d._-]+\.js)\b)?/gu;
  for (const [, skript, ziel] of anleitung.matchAll(muster)) {
    dokumentiert.add(skript);
    // Ohne Endung ist --nur ein Suchbegriff, z. B. "pwa", und kein Dateiname.
    if (skript === 'alles.js' && ziel) dokumentiert.add(ziel);
  }
  assert.ok(dokumentiert.size, 'Keine Prüfkommandos in werkzeug/README.md gefunden. Format prüfen.');
  return [...dokumentiert].filter(datei => !dateien.has(datei));
}

// Gegenprobe mit einem absichtlich fehlenden Skript und einer wiederholten Nennung.
assert.deepEqual(
  fehlendeSkripte('node a.js\nnode b.js --mobil\nnode b.js', new Set(['a.js', 'c.js'])),
  ['b.js']
);
assert.deepEqual(
  fehlendeSkripte('node alles.js --nur pwa\nnode alles.js --nur test3.js', new Set(['alles.js'])),
  ['test3.js']
);
const dateien = new Set(fs.readdirSync(__dirname, {withFileTypes: true})
  .filter(eintrag => eintrag.isFile())
  .map(eintrag => eintrag.name));
const fehlt = fehlendeSkripte(fs.readFileSync(path.join(__dirname, 'README.md'), 'utf8'), dateien);
assert.deepEqual(fehlt, [], 'Dokumentierte Skripte fehlen im Arbeitsordner: ' + fehlt.join(', '));
console.log('Alle in der Prüfanleitung aufgerufenen Skripte sind vorhanden.');
