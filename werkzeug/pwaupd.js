const { chromium, webkit, devices } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { once } = require("node:events");
const { testServer } = require("./serve");

(async () => {
  const br = process.env.WP_ENGINE === "webkit" ? await webkit.launch() :
    await chromium.launch({ executablePath: process.env.WP_CHROMIUM });
  const ersatz = new Map();
  const server = testServer(ersatz);
  try {
    server.listen(0, "127.0.0.1");
    await once(server, "listening");
    const p = await br.newPage({ ...devices["iPhone 13"], serviceWorkers: "allow" });
    p.setDefaultTimeout(15000);
    const fehler = [];
    p.on("pageerror", e => fehler.push(e.message));
    await p.goto("http://127.0.0.1:" + server.address().port + "/");
    await p.waitForFunction(() => swReg && navigator.serviceWorker.controller);
    await p.evaluate(() => closeModal({ sofort: true }));
    const laden = p.getByRole("button", { name: "Jetzt laden" });
    assert.equal(await laden.count(), 0, "Bei der Erstinstallation keine Update-Meldung");
    const datei = name => fs.readFileSync(path.join(__dirname, "..", name), "utf8");
    const sw = datei("sw.js");
    const version = sw.match(/const V = "([^"]+)"/)[1];
    const caches = () => p.evaluate(() => window.caches.keys());
    assert.deepEqual(await caches(), [version]);
    assert.equal(await p.locator('meta[name="application-version"]').getAttribute("content"), version.slice(4));
    await p.evaluate(async () => {
      const fremd = await window.caches.open("anderes-projekt");
      await fremd.put("./index.html", new Response("Fremde Startseite"));
    });
    assert.equal(await p.title(), "Wochenplaner");
    console.log("Erstinstallation ohne Update-Hinweis OK");

    ersatz.set("sw.js", sw.replace(version, version + "-test"));
    ersatz.set("index.html", datei("index.html").replace("<title>Wochenplaner</title>", "<title>Wochenplaner NEU</title>"));
    await p.evaluate(() => sucheNeueFassung());
    await laden.waitFor();
    assert.match(await p.locator(".toast").innerText(), /Eine neue Fassung ist da/);
    await Promise.all([p.waitForEvent("load"), laden.click()]);
    await p.waitForFunction(() => swReg && navigator.serviceWorker.controller);
    assert.equal(await p.title(), "Wochenplaner NEU");
    assert.equal(await laden.count(), 0);
    assert.deepEqual((await caches()).sort(), ["anderes-projekt", version + "-test"]);
    assert.equal(await p.evaluate(async () => {
      const fremd = await window.caches.open("anderes-projekt");
      return (await fremd.match("./index.html")).text();
    }), "Fremde Startseite");
    // Den echten Testserver abschalten. WebKits Offline-Emulation kann schon
    // vor dem Aufruf des Service Workers die Navigation abbrechen.
    await new Promise(resolve => {
      server.close(resolve);
      server.closeAllConnections();
    });
    await p.goto(new URL("index.html?beispiel", p.url()).href);
    assert.equal(await p.title(), "Wochenplaner NEU");
    assert.equal(await laden.count(), 0);
    assert.deepEqual(fehler, []);
    console.log("Update über „Jetzt laden“, neuer Titel und Cache-Wechsel OK");
  } finally {
    if (server.listening) server.close();
    await br.close();
  }
})().catch(err => { console.error(err); process.exitCode = 1; });
