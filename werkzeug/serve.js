const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const root = path.join(__dirname, "..");
const appDateien = new Set(["index.html", "sw.js", "manifest.json", "apple-touch-icon.png",
  ...require("../manifest.json").icons.map(icon => icon.src)]);
const TYP = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".json": "application/manifest+json", ".png": "image/png" };

// Für den Update-Test wechseln die Antworten im Speicher. Die eigentlichen
// Projektdateien bleiben auch bei einem Abbruch des Tests unverändert.
function testServer(ersatz = new Map()) {
  return http.createServer((req, res) => {
    const url = req.url.split("?")[0];
    if (url === "/beispiel" || url === "/app") {
      res.writeHead(302, { Location: url === "/beispiel" ? "/?beispiel" : "/" });
      return res.end();
    }
    const datei = url === "/" ? "index.html" : url.slice(1);
    const typ = TYP[path.extname(datei)];
    if (!typ || !appDateien.has(datei) || !fs.existsSync(path.join(root, datei))) {
      res.writeHead(404);
      return res.end();
    }
    res.writeHead(200, { "Content-Type": typ, "Cache-Control": "no-cache" });
    res.end(ersatz.get(datei) ?? fs.readFileSync(path.join(root, datei)));
  });
}

module.exports = { testServer };
if (require.main === module) {
  const port = Number(process.argv[2] || 8901);
  testServer().listen(port, "127.0.0.1", () => {
    console.log(`Eigener Plan    http://127.0.0.1:${port}/\nBeispielwoche   http://127.0.0.1:${port}/?beispiel`);
  });
}
