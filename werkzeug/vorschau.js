// Vorschau über dieselben Dateien und denselben Demomodus wie die Live-App.
const { chromium, webkit, devices } = require("playwright");
const assert = require("node:assert/strict");
const { once } = require("node:events");
const fs = require("node:fs");
const path = require("node:path");
const { testServer } = require("./serve");

(async () => {
  const br = process.env.WP_ENGINE === "webkit" ? await webkit.launch() :
    await chromium.launch({ executablePath: process.env.WP_CHROMIUM });
  const server = testServer();
  try {
    server.listen(0, "127.0.0.1");
    await once(server, "listening");
    const basis = "http://127.0.0.1:" + server.address().port + "/";
    const p = await br.newPage({ ...devices["iPhone 13"], deviceScaleFactor: 1, timezoneId: "Europe/Berlin" });
    const extern = [], fehler = [];
    p.on("request", r => { if (!r.url().startsWith(basis)) extern.push(r.url()); });
    p.on("pageerror", e => fehler.push(e.message));
    await p.goto(basis + "beispiel");
    assert.equal(p.url(), basis + "?beispiel");
    await p.waitForFunction(() => syncSettled);
    await p.evaluate(() => localStorage.setItem("wochenplaner.local", "Vorschau-Schutzprobe"));
    const pruefeSpeicher = async () => assert.equal(
      await p.evaluate(() => localStorage.getItem("wochenplaner.local")), "Vorschau-Schutzprobe");
    const testAufgabe = () => p.evaluate(() => state.tasks.some(t => t.title === "Nur in dieser Vorschau"));
    await p.locator('#tabbar [data-view="aufgaben"]').click();
    await p.locator("#taskInput").fill("Nur in dieser Vorschau");
    await p.locator("#taskForm button").click();
    assert.ok(await testAufgabe());
    await pruefeSpeicher();
    await p.reload();
    await p.waitForFunction(() => syncSettled);
    assert.ok(!await testAufgabe());
    await pruefeSpeicher();
    assert.equal(await p.evaluate(() => Sync.configured()), false);
    assert.equal(await p.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length), 0);
    await p.evaluate(() => settingsSheet("daten"));
    await p.locator("#sVersion").waitFor();
    const version = await p.locator('meta[name="application-version"]').getAttribute("content");
    assert.equal(await p.locator("#sVersion").innerText(), "Wochenplaner · Version " + version);
    assert.deepEqual(extern, []);
    assert.deepEqual(fehler, []);
    const app = await p.request.get(basis);
    assert.equal(await app.text(), fs.readFileSync(path.resolve(__dirname, "../index.html"), "utf8"));
    for (const pfad of ["%2e%2e%2fCLAUDE.md", "package.json", "werkzeug/check.js", "release/beispieldaten.json"]) {
      assert.equal((await p.request.get(basis + pfad)).status(), 404, pfad);
    }
    console.log("Beispielwoche, Speicherschutz, Versionsanzeige und Vorschau-Server OK");
  } finally {
    server.close();
    await br.close();
  }
})().catch(err => { console.error(err); process.exitCode = 1; });
