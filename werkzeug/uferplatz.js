// Das Feuer sitzt links der Hütte. Der Tageswechsel bleibt eine bewusste Auswahl.
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, webkit } = require("playwright");

(async () => {
  const br = process.env.WP_ENGINE === "webkit" ? await webkit.launch() :
    await chromium.launch({ executablePath: process.env.WP_CHROMIUM });
  try {
    const p = await br.newPage({ viewport: { width:390, height:844 }, hasTouch:true,
      isMobile:true, timezoneId:"Europe/Berlin", reducedMotion:"reduce" });
    const fehler = [];
    p.on("pageerror", e => fehler.push(e.message));
    await p.route(/^https?:/, r => r.abort());
    p.setDefaultTimeout(6000);
    const start = async datum => {
      await p.clock.setFixedTime(new Date(datum + ":00+01:00"));
      await p.goto(pathToFileURL(path.resolve(__dirname, "../index.html")).href + "?beispiel");
      await p.waitForFunction(() => syncSettled);
      await p.evaluate(() => { closeModal({ sofort:true }); setView("heute"); });
    };
    for (const [datum, ziel] of [
      ["2026-12-19T22:15", "#lagerfunke svg"],
      ["2026-12-12T22:15", ".waldleben .lagerfeuer"],
      ["2026-12-15T16:30", "#fensterkatze svg"]
    ]) {
      await start(datum);
      for (const [width, height] of [[320,568],[390,844],[430,932],[844,390],[375,812]]) {
        await p.setViewportSize({ width, height });
        await p.locator(ziel).waitFor();
        await p.waitForFunction(w => innerWidth === w, width);
        const bild = await p.evaluate(sel => {
          const see = document.querySelector("#agenda .wald");
          const rahmen = see.getBoundingClientRect();
          const h = see.querySelector(".waldleben").getBoundingClientRect().height;
          const el = see.querySelector(sel), r = el.getBoundingClientRect();
          // Das Ufer liegt im SVG bei y=93 von 156. Scheite und Hausboden
          // liegen jeweils etwas oberhalb des transparenten unteren Randes.
          const boden = r.top + r.height * (sel.includes("fenster") ? 39/48 : 27/30);
          const verdeckt = [...see.querySelectorAll("button")].filter(b => {
            const t = b.getBoundingClientRect();
            return !b.contains(document.elementFromPoint(t.x+t.width/2,t.y+t.height/2));
          }).map(b => b.id);
          return { x:(r.x+r.width/2-rahmen.x)/rahmen.width, abstand:boden-(rahmen.bottom-h*63/156),
            rechts:(r.right-rahmen.x)/rahmen.width, verdeckt };
        }, ziel);
        const info = [datum, width, JSON.stringify(bild)].join(" ");
        assert.ok(Math.abs(bild.abstand) < 4, info);
        if (ziel.includes("fenster")) assert.ok(Math.abs(bild.x - 116/393) < .01, info);
        else assert.ok(bild.rechts < 101/393 && Math.abs(bild.x - .21) < .01, info);
        assert.deepEqual(bild.verdeckt, [], info);
      }
    }
    await start("2026-12-19T22:15");
    await p.tap("#waldNacht");
    await p.locator(".geheim__spruch").waitFor();
    await p.getByText("Schließen",{exact:true}).last().tap();
    // Der Plusknopf schützt kurz vor einem zweiten Tipp durch das geschlossene Blatt.
    await p.waitForFunction(() => !openModal && performance.now() - zuletztGeschlossen >= 300);
    await p.tap("#tabAdd");
    await p.fill("#bTitle","Teamtreffen");
    const zeit = async (von,bis) => { await p.fill("#bFrom",von); await p.fill("#bTo",bis); };
    const pruefen = async (von,bis) => {
      assert.equal(await p.inputValue("#bFrom"), von);
      assert.equal(await p.inputValue("#bTo"), bis);
    };
    const schritt = i => p.locator(".zeitSchritte button").nth(i);
    await zeit("23:30","00:30");
    assert.ok(await schritt(2).isDisabled());
    await schritt(1).tap(); await pruefen("23:00","00:00");
    await schritt(2).tap(); await pruefen("23:30","00:30");
    await zeit("00:00","00:30");
    assert.ok(await schritt(1).isDisabled());
    await zeit("21:00","22:00");
    assert.match(await p.innerText("#bKollision"), /60 Min/);
    await schritt(2).tap(); await pruefen("21:30","22:30");
    assert.match(await p.innerText("#bKollision"), /30 Min/);
    await schritt(1).tap();
    await schritt(0).tap(); await pruefen("20:00","21:00");
    await schritt(3).tap(); await schritt(3).tap(); await pruefen("22:00","23:00");
    assert.ok(await p.isHidden("#bKonflikt"));
    await p.getByRole("button",{name:"Eintragen",exact:true}).tap();
    await p.locator("#bTitle").waitFor({state:"hidden"});
    assert.equal(await p.evaluate(() => state.blocks.filter(b =>
      b.title === "Teamtreffen" && b.start === 1320 && b.end === 1380).length), 1);
    // Beim laufenden Nachttermin darf auch das Ohr nicht in die Restzeit ragen.
    for (const [width, height] of [[390,844],[844,390],[320,568]]) {
      await p.setViewportSize({ width, height });
      await p.locator("#agendaHero").waitFor();
      await p.waitForFunction(w => innerWidth === w && !!document.querySelector("#agendaHero ~ #waldNacht"), width);
      const luecke = await p.evaluate(() => {
        const rand = s => document.querySelector(s).getBoundingClientRect();
        return Math.min(rand("#waldNacht").top, rand("#waldNacht .katze-svg").top) - rand("#agendaHero").bottom;
      });
      assert.ok(luecke >= 2, "Abstand zum laufenden Termin bei " + width + " px beträgt " + luecke);
    }
    assert.deepEqual(fehler, []);
    console.log("Ufer, Katze und Zeitverschiebung geprüft.");
  } finally { await br.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
