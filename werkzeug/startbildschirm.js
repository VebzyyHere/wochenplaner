// WebKit 313800: Beim Start kann die dynamische Höhe noch um die Statusleiste
// kürzer als die große Höhe sein. Playwright liefert sonst immer gleiche Werte.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { chromium, webkit, devices } = require("playwright");

(async () => {
  const browser = process.env.WP_ENGINE === "webkit" ? await webkit.launch() :
    await chromium.launch({ executablePath: process.env.WP_CHROMIUM });
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  try {
    for (const [breite, hoch, oben, kurz, app, soll] of [
      [393, 852, 59, 793, true, 852], [402, 874, 62, 812, true, 874],
      [393, 852, 59, 852, true, 852], [393, 852, 0, 793, true, 793],
      [393, 852, 59, 793, false, 793]
    ]) {
      const p = await browser.newPage({ ...devices["iPhone 14 Pro"], deviceScaleFactor: 1,
        viewport: { width: breite, height: hoch }, screen: { width: breite, height: hoch },
        reducedMotion: "reduce", timezoneId: "Europe/Berlin", serviceWorkers: "block" });
      p.setDefaultTimeout(7500);
      const fehler = [];
      p.on("pageerror", e => fehler.push(e.message));
      await p.clock.setFixedTime(new Date("2026-12-13T23:45:00+01:00"));
      // Die Zeichenfläche und 100lvh bleiben groß. Nur die dynamischen Maße
      // und die gemeldeten Ränder simulieren, keine Layoutregeln ersetzen.
      const seite = html.replaceAll("100dvh", "var(--test-dvh)").replace("</head>",
        `<style>:root{--test-dvh:${kurz}px;--safe-top:${oben}px;--safe-bottom:34px}</style></head>`);
      await p.addInitScript(({ app, kurz }) => {
        Object.defineProperty(navigator, "standalone", { value: app });
        Object.defineProperty(window, "innerHeight", { value: kurz, configurable: true });
        Object.defineProperty(visualViewport, "height", { value: kurz, configurable: true });
      }, { app, kurz });
      await p.route("**/*", r => r.request().isNavigationRequest()
        ? r.fulfill({ contentType: "text/html", body: seite }) : r.abort());
      await p.goto("http://localhost/");
      await p.waitForFunction(() => syncSettled);
      await p.evaluate(() => {
        closeModal({ sofort: true });
        state.settings.dayStart = 6;
        state.blocks = [{ id: "fr", title: "Arbeit", areaId: "a1", repeat: "none",
          day: 4, date: "2026-12-11", start: 390, end: 900 }];
        setView("heute"); renderAll();
        return document.fonts.ready;
      });
      await p.tap('#tabbar [data-view="plan"]');
      await p.waitForSelector("#main:not(.is-wechsel) #grid .block");
      const unten = sel => p.locator(sel).evaluate(el => el.getBoundingClientRect().bottom);
      const rand = async hoehe => {
        assert.equal(await unten("#tabbar"), hoehe, "App nutzt die verfügbare Höhe genau einmal");
        assert.equal(await unten("#gridWrap"), (await p.locator("#tabbar").boundingBox()).y);
        assert.ok(await p.locator("#tabbar button").evaluateAll((buttons, ende) => buttons.length === 5 &&
          buttons.every(b => {
            const r = b.getBoundingClientRect();
            return r.width >= 44 && r.height >= 44 && Math.abs(ende - 34 - r.bottom) <= 1 &&
              b.contains(document.elementFromPoint(r.x + r.width / 2, r.bottom - 2));
          }), hoehe), "Alle Tasten bis zum sicheren Rand bedienbar");
      };
      await rand(soll);
      if (app && oben) {
        const kopf = async () => p.evaluate(() => ["#anzeige", "#settingsBtn", "#kopfPfote"].map(sel => {
          const r = document.querySelector(sel).getBoundingClientRect();
          return [r.top, r.height];
        }));
        const woche = await kopf();
        const zeitraum = await p.locator("#zeitraumText").boundingBox();
        for (const tab of ["ziele", "aufgaben", "heute", "plan"]) {
          await p.tap('#tabbar [data-view="' + tab + '"]');
          assert.deepEqual(await kopf(), woche, "Identische Oberkante und Tippflächen in " + tab);
          if (tab === "ziele") assert.deepEqual(await p.locator("#zeitraumText").boundingBox(), zeitraum);
          const r = await p.locator("#anzeige span:first-child").boundingBox();
          assert.ok(r.y >= oben + 28, tab + " außerhalb des weichen Randes");
        }
        await p.waitForSelector("#main:not(.is-wechsel) #grid .block");
        const kw = await p.locator("#anzeige span:first-child").boundingBox();
        const datum = await p.locator("#zeitraumText").boundingBox();
        assert.ok(kw.y >= oben + 25 && datum.y >= oben + 25 && kw.x + kw.width < datum.x,
          "KW und Datum nebeneinander unter dem weichen Rand");
        await p.evaluate(() => {
          state.blocks[0].sug = true;
          renderAll();
        });
        await p.waitForSelector("#sugBar button");
        assert.equal(await unten("#sugBar"), (await p.locator("#tabbar").boundingBox()).y);
        // Der Erststart-Dialog schützt das Plus kurz vor einem zweiten Tipp.
        await p.waitForFunction(() => performance.now() - zuletztGeschlossen >= 300);
        await p.tap("#tabAdd");
        await p.fill("#bTitle", "Test");
        await p.locator(".sheet").evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)));
        assert.equal(await unten(".sheet"), soll);
        await p.evaluate(() => {
          Object.defineProperty(visualViewport, "height", { value: 454 });
          visualViewport.dispatchEvent(new Event("resize"));
        });
        assert.ok(await unten(".sheet__foot .btn--primary") <= 454, "Speichern oberhalb der Tastatur");
        await p.evaluate(() => {
          delete visualViewport.height;
          delete window.innerHeight;
          document.documentElement.style.setProperty("--test-dvh", "100lvh");
          visualViewport.dispatchEvent(new Event("resize"));
        });
        assert.equal(await unten(".sheet"), hoch);
        await p.evaluate(() => closeModal({ sofort: true }));
        await rand(hoch);
      }
      assert.deepEqual(fehler, []);
      console.log(app ? "Startbildschirm" : "Browser", { breite, hoch, oben, kurz, soll });
      await p.close();
    }
  } finally { await browser.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
