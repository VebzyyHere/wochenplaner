// Mobil mit echten Touch-Gesten in Chromium. Playwright bietet in WebKit
// keine Wischgeste an, daher dort dieselben Scrollflächen per Mausrad prüfen.
const assert = require("node:assert/strict");
const { chromium, webkit, devices } = require("playwright");
const { pathToFileURL } = require("node:url");
const path = require("node:path");

(async () => {
  const wk = process.env.WP_ENGINE === "webkit";
  const br = wk ? await webkit.launch() : await chromium.launch({ executablePath: process.env.WP_CHROMIUM });
  try {
    const p = await br.newPage({ ...devices["iPhone 14 Pro"], deviceScaleFactor: 1, isMobile: !wk,
      viewport: { width: 393, height: 852 }, timezoneId: "Europe/Berlin", reducedMotion: "no-preference" });
    const fehler = [];
    p.on("pageerror", e => fehler.push(e.message));
    p.setDefaultTimeout(6000);
    await p.clock.setFixedTime(new Date("2026-12-14T08:18:00+01:00"));
    await p.addInitScript(() => Object.defineProperty(navigator, "standalone", { value: true }));
    await p.goto(pathToFileURL(path.resolve(__dirname, "../index.html")).href + "?beispiel");
    await p.addStyleTag({ content: ":root{--safe-top:59px;--safe-bottom:34px}" });
    await p.waitForFunction(() => syncSettled);
    await p.evaluate(() => {
      window.bewegungen = 0;
      const nav = document.querySelector("#tabbar");
      nav.addEventListener("transitionend", e => {
        if (e.target === nav && !e.pseudoElement && e.propertyName === "transform") window.bewegungen++;
      });
      return document.fonts.ready;
    });
    const rect = sel => p.locator(sel).boundingBox();
    const zeige = async sichtbar => {
      await p.waitForFunction(an => {
        const nav = document.querySelector("#tabbar"), r = nav.getBoundingClientRect();
        return an ? Math.abs(r.bottom - 852) < 1 && getComputedStyle(nav).marginTop === "0px"
          : r.top > 851 && getComputedStyle(nav).opacity === "0";
      }, sichtbar);
    };
    const rad = async dy => {
      await p.mouse.move(160, 560);
      await p.mouse.wheel(0, dy);
    };
    const tippe = async sel => {
      await p.tap(sel);
      await p.waitForSelector("#main:not(.is-wechsel)");
    };
    await zeige(true);
    for (const [tab,bereich] of [["heute",".panel"], ["ziele",".panel"], ["aufgaben","#taskList"],
        ["plan","#gridWrap"], ["liste","#wochenTage"]]) {
      if (tab !== "heute") await tippe(tab === "liste" ? "#wochenListe" : '#tabbar [data-view="' + tab + '"]');
      await p.locator(bereich).evaluate(el => { el.scrollTop = 0; });
      await p.waitForTimeout(100);
      const start = await rect(bereich), kopf = await rect("#kopf");
      const fuss = tab === "aufgaben" && await rect("#tasksFoot");
      await rad(8);
      await p.waitForTimeout(100);
      assert.equal(await p.locator(".app.liest").count(), 0, "Kein Flackern bei kurzen Bewegungen");
      await rad(61);
      await zeige(false);
      const gross = await rect(bereich);
      assert.ok(gross.height - start.height >= 48, "Mehr Platz in " + tab);
      assert.equal(gross.y, start.y);
      assert.deepEqual(await rect("#kopf"), kopf);
      if (fuss) {
        const neu = await rect("#tasksFoot");
        assert.ok(Math.abs((neu.y - fuss.y) - (gross.height - start.height)) < 1);
      }
      if (await p.locator("#sugBar").isVisible()) {
        const v = await rect("#sugBar");
        assert.ok(Math.abs(v.y + v.height - 818) <= 1, "Vorschläge über dem Home-Indikator");
      }
      await rad(-18);
      await zeige(true);
      assert.ok(await p.locator(bereich).evaluate(el => el.scrollTop > 5), "Leiste kommt vor dem Seitenanfang zurück");
      assert.deepEqual(await rect(bereich), start);
      console.log(tab, "Scrollrichtung und Abstände OK");
    }

    assert.ok(await p.evaluate(() => window.bewegungen >= 5), "Leiste gleitet in jeder Ansicht");
    await tippe('#tagModus button[data-tage="1"]');
    await p.locator("#gridWrap").evaluate(el => { el.scrollTop = 140; });
    await p.waitForTimeout(300);
    await zeige(true);
    if (!wk) {
      const cdp = await p.context().newCDPSession(p);
      async function wischen(von, bis) {
        const punkt = y => [{ x: 25, y }];
        await cdp.send("Input.dispatchTouchEvent", { type:"touchStart", touchPoints:punkt(von) });
        for (let i = 1; i <= 8; i++) {
          await cdp.send("Input.dispatchTouchEvent", { type:"touchMove", touchPoints:punkt(von + (bis-von)*i/8) });
        }
        await p.waitForTimeout(130);
        await cdp.send("Input.dispatchTouchEvent", { type:"touchEnd", touchPoints:[] });
      }
      await wischen(643, 511);
      await zeige(false);
      await wischen(511, 586);
      await zeige(true);
    }
    await p.emulateMedia({ reducedMotion:"reduce" });
    await rad(76);
    await zeige(false);
    assert.equal(await p.locator("#tabbar").evaluate(el => el.getAnimations().length), 0);
    await p.keyboard.press("Tab");
    await zeige(true);
    await p.evaluate(() => document.documentElement.style.fontSize = "125%");
    await rad(58);
    await zeige(false);
    await p.setViewportSize({ width:852, height:393 });
    await p.waitForSelector(".app:not(.liest)");
    const quer = await rect("#tabbar");
    assert.ok(quer.height > quer.width, "Seitliche Navigation bleibt sichtbar");
    await p.setViewportSize({ width:393, height:852 });
    await zeige(true);
    assert.deepEqual(fehler, []);
    console.log("Kalendersprung, reduzierte Bewegung, Tastatur, große Schrift und Drehung OK");
  } finally { await br.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
