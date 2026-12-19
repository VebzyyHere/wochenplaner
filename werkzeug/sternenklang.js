// Eingebettete Aufnahme, die Freigabe und das Ende der Wiedergabe.
// Keine externen Tonquellen und keine echten Plandaten.
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, webkit } = require("playwright");

(async () => {
  const br = process.env.WP_ENGINE === "webkit" ? await webkit.launch() :
    await chromium.launch({ executablePath:process.env.WP_CHROMIUM });
  try {
    const p = await br.newPage({ viewport:{width:375,height:812}, hasTouch:true,
      isMobile:true, timezoneId:"Europe/Berlin", reducedMotion:"no-preference" });
    const fehler = [], netz = [];
    p.on("pageerror", e => fehler.push(e.message));
    await p.route(/^https?:/, r => { netz.push(new URL(r.request().url()).hostname); return r.abort(); });
    p.setDefaultTimeout(6000);
    await p.clock.setFixedTime(new Date("2026-12-24T20:20:00+01:00"));
    await p.goto(pathToFileURL(path.resolve(__dirname,"..","index.html")).href + "?beispiel");
    await p.tap("#seeStern");
    assert.ok(await p.evaluate(() => !fokusKlangStopRef && !fokusKlangCtx));
    const play = () => p.tap("#sternTon");
    const mitTon = await p.evaluate(() => !!(window.AudioContext || window.webkitAudioContext));
    if (mitTon) {
      // Den tatsächlich vom Knopf an den Browser übergebenen Puffer messen.
      await p.evaluate(() => {
        window.quellen = [];
        const AC = window.AudioContext || window.webkitAudioContext;
        const erstellen = AC.prototype.createBufferSource;
        AC.prototype.createBufferSource = function() {
          const quelle = erstellen.call(this);
          quellen.push(quelle);
          return quelle;
        };
      });
      await play();
      await p.waitForFunction(() => quellen[0]?.buffer);
      const messung = await p.evaluate(() => {
        const b = quellen[0].buffer;
        const spur = b.getChannelData(0);
        const anschlag = spur.findIndex(x => Math.abs(x) > .001) / b.sampleRate;
        return [b.duration, b.numberOfChannels, anschlag, spur.some(x => Math.abs(x) > .03)];
      });
      assert.ok(messung[0] > 2.15 && messung[0] < 2.28 && messung[1] === 2);
      assert.ok(messung[2] >= .18 && messung[2] < .25 && messung[3]);
      await play();
      await p.waitForFunction(() => quellen[1]?.buffer);
      assert.ok(await p.evaluate(() => !quellen[0].onended && !!quellen[1].onended));
      await p.tap("#sternZu");
      await p.waitForFunction(() => !fokusKlangStopRef && fokusKlangCtx.state !== "running");
      assert.ok(await p.evaluate(() => !quellen[1].onended));
      await p.tap("#seeStern");
      await p.emulateMedia({reducedMotion:"reduce"});
      await play();
      await p.waitForFunction(() => quellen[2]?.buffer);
      assert.equal(await p.locator('#sternHimmel [aria-pressed=true] svg').evaluate(s => s.getAnimations().length),0);
      await p.waitForFunction(() => !fokusKlangStopRef && fokusKlangCtx.state !== "running");

      // Ein offener Decoder darf nach dem Schließen nicht mehr losspielen.
      await p.evaluate(() => {
        const ctx = fokusKlangCtx;
        const lesen = ctx.decodeAudioData.bind(ctx);
        ctx.decodeAudioData = bytes => new Promise(resolve => {
          window.freigabe = () => resolve(lesen(bytes));
        });
        $("#sternTon").click();
        $("#sternZu").click();
        freigabe();
      });
      await p.waitForTimeout(300);
      assert.deepEqual(await p.evaluate(() => [quellen.length,!!fokusKlangStopRef]),[3,false]);
      await p.tap("#seeStern");
    }
    await p.evaluate(() => {
      Object.defineProperty(window,"AudioContext",{value:undefined});
      Object.defineProperty(window,"webkitAudioContext",{value:undefined});
    });
    await play();
    assert.match(await p.innerText("#toasts"),/Klang.*nicht verfügbar/);
    assert.ok(await p.evaluate(() => !fokusKlangStopRef && !sternAm(iso(new Date()))));

    // Eine spät aufgeklappte Tastatur verkleinert nur die sichtbare Höhe.
    // Die Eingabe muss auch nach dem ersten Zentrieren über dem Fuß bleiben.
    await p.emulateMedia({reducedMotion:"reduce"});
    await p.setViewportSize({width:320,height:568});
    await p.fill("#sternMoment","Die Lichter am See");
    await p.waitForTimeout(650);
    await p.evaluate(() => {
      Object.defineProperty(visualViewport,"height",{value:320,configurable:true});
      visualViewport.dispatchEvent(new Event("resize"));
    });
    await p.waitForFunction(() => {
      const feld = $("#sternMoment"), r = feld.getBoundingClientRect();
      const fuss = $(".sternblatt .sheet__foot").getBoundingClientRect();
      return document.activeElement === feld && r.top >= $(".sternblatt").getBoundingClientRect().top &&
        r.bottom <= fuss.top && fuss.bottom <= 321;
    });
    assert.equal(await p.inputValue("#sternMoment"),"Die Lichter am See");
    assert.ok(await p.evaluate(() => !sternAm(iso(new Date()))));
    // Der echte Setzen-Knopf spielt die Aufnahme nur beim ersten Speichern.
    await p.reload();
    await p.tap("#seeStern");
    assert.ok(await p.isChecked("#sternAuto"));
    await p.evaluate(() => {
      window.klangStarts = 0;
      const klang = sternKlang;
      sternKlang = automatisch => { if (automatisch) klangStarts++; return klang(automatisch); };
    });
    await p.tap("#sternSetzen");
    assert.equal(await p.evaluate(() => klangStarts),1);
    if (mitTon) await p.waitForFunction(() => fokusKlangCtx?.state === "running");
    await p.fill("#sternMoment","Ein schöner Abend");
    await p.tap("#sternSetzen");
    await p.tap("#sternSetzen");
    assert.equal(await p.evaluate(() => klangStarts),1);
    await p.tap("#seeStern");
    await p.tap("#sternAuto");
    await p.evaluate(() => { closeModal({sofort:true}); Store.setScope("testkonto"); sternSheet(); });
    assert.ok(!await p.isChecked("#sternAuto"));
    await p.reload();
    await p.tap("#seeStern");
    assert.ok(!await p.isChecked("#sternAuto"));
    await p.evaluate(() => { window.klangStarts = 0; sternKlang = () => klangStarts++; });
    await p.tap("#sternSetzen");
    assert.ok(await p.evaluate(() => !!sternAm(iso(new Date())) && klangStarts === 0));
    await p.tap("#sternAuto");
    await p.reload();
    await p.tap("#seeStern");
    await p.evaluate(() => {
      window.klangStarts = 0;
      sternKlang = () => klangStarts++;
      Object.defineProperty(Store,"full",{get:() => true});
    });
    await p.tap("#sternSetzen");
    assert.equal(await p.evaluate(() => klangStarts),0);
    assert.match(await p.innerText("#sternRuhe"),/nicht möglich/);
    console.log("Automatischer Klang, Bearbeiten, Stummschalten und Speicherfehler OK");
    assert.deepEqual(netz,[]);
    assert.deepEqual(fehler,[]);
    console.log(mitTon ? "Stereoaufnahme, Neustart, Ende, Abbruch, stummer Fallback OK" :
      "Kein AudioContext im Testbrowser, stummer Fallback OK");
  } finally { await br.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
