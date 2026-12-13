const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const root = path.join(__dirname, "..");
const TYP = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".json": "application/manifest+json", ".png": "image/png" };

// Für den Update-Test wechseln die Antworten im Speicher. Die eigentlichen
// Projektdateien bleiben auch bei einem Abbruch des Tests unverändert.
function testServer(ersatz = new Map()) {
  return http.createServer((req, res) => {
    const url = req.url.split("?")[0];
    const datei = url === "/" ? "index.html" : url.slice(1);
    const typ = TYP[path.extname(datei)];
    if (!typ || !/^[\w.-]+$/.test(datei) || !fs.existsSync(path.join(root, datei))) {
      res.writeHead(404);
      return res.end();
    }
    res.writeHead(200, { "Content-Type": typ, "Cache-Control": "no-cache" });
    res.end(ersatz.get(datei) ?? fs.readFileSync(path.join(root, datei)));
  });
}

module.exports = { testServer };
if (require.main === module) {
  testServer().listen(8901, "127.0.0.1", () => console.log("läuft auf 8901"));
}
