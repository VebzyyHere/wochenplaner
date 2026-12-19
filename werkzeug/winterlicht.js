// Saisonale Details dürfen weder Daten noch Trefferflächen übernehmen.
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, webkit } = require("playwright");

(async () => {
  const br = process.env.WP_ENGINE === "webkit" ? await webkit.launch() :
    await chromium.launch({ executablePath:process.env.WP_CHROMIUM });
  try {
    const p = await br.newPage({ viewport:{width:390,height:844}, hasTouch:true,
      isMobile:true, timezoneId:"Europe/Berlin", reducedMotion:"no-preference" });
    const fehler = [], netz = [];
    p.on("pageerror", e => fehler.push(e.message));
    await p.route(/^https?:/, r => { netz.push(new URL(r.request().url()).hostname); return r.abort(); });
    p.setDefaultTimeout(6000);
    const datum = t => p.clock.setFixedTime(new Date(t+":00+01:00"));
    const weiter = async t => {
      await datum(t);
      await p.evaluate(() => aktualisiereUhr());
    };
    const motiv = () => p.evaluate(() => {
      const bild = decodeURIComponent($("#agenda .wald").style.getPropertyValue("--panorama"));
      return [bild.includes("festtanne"),bild.includes("kerze"),!!$("#agenda .nikolausmuetze")];
    });
    const daten = () => p.evaluate(() => JSON.stringify([state.blocks,state.tasks,state.days]));
    const treffer = async () => assert.deepEqual(await p.evaluate(() => {
      const falsch = [];
      for (const b of document.querySelectorAll("#agenda .wald button, #kopfPfote, #waldNacht, #agendaFrog")) {
        const r = b.getBoundingClientRect();
        if (r.width < 43.9 || r.height < 43.9) falsch.push([b.id,"zu klein"]);
        for (const x of [.2,.5,.8]) for (const y of [.15,.5,.85]) {
          if (!b.contains(document.elementFromPoint(r.left+x*r.width,r.top+y*r.height))) falsch.push([b.id,x,y]);
        }
      }
      return falsch;
    }),[]);
    await datum("2026-12-21T23:59");
    await p.goto(pathToFileURL(path.resolve(__dirname,"..","index.html")).href + "?beispiel");
    await p.waitForFunction(() => syncSettled);
    const vorher = await daten();
    assert.deepEqual(await motiv(),[false,false,false]);
    await weiter("2026-12-22T00:00");
    assert.deepEqual(await motiv(),[true,true,true]);
    assert.equal(await p.locator("#agenda .kaffeekatze").count(),1);
    // Bei wenig Höhe weicht der See dem laufenden Termin. Die Katze
    // darf dabei weder hinter den Tagesstreifen noch unter die Pfote rutschen.
    for (const [width,height] of [[568,320],[844,390]]) {
      await p.setViewportSize({width,height});
      for (const uhr of ["11:40","20:20"]) {
        await weiter("2026-12-24T" + uhr);
        assert.equal(await p.isVisible("#agendaHero"),uhr === "11:40");
        await p.locator("#agenda .wald #kopfPfote").waitFor();
        assert.ok(await p.evaluate(() => {
          const gast = $("#uferkatze"), pfote = $("#kopfPfote");
          const a = gast.getBoundingClientRect(), b = pfote.getBoundingClientRect();
          return [gast,pfote].every(el => {
            const r = el.getBoundingClientRect();
            return r.width >= 43.9 && r.height >= 43.9 &&
              el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
          }) && (a.right <= b.left || a.top >= b.bottom);
        }), "Katze und Pfote im Querformat sind einzeln erreichbar");
      }
    }
    await p.setViewportSize({width:390,height:844});
    // WebKit kann die neue Fenstergröße vor dem Media-Query-Wechsel
    // melden. Erst im Hochformat gehört die Pfote wieder in die Kopfzeile.
    await p.locator("#kurzkopf #kopfPfote").waitFor();
    await weiter("2026-12-25T10:15");
    assert.deepEqual(await motiv(),[true,false,true]);
    assert.equal(await p.getAttribute("#uferkatze","data-gast"),"fest","Mütze auch am Freitag");
    for (const [width,height] of [[320,568],[375,667],[390,844],[430,932]]) {
      await p.setViewportSize({width,height});
      await treffer();
    }
    await weiter("2026-12-25T18:35");
    assert.deepEqual(await motiv(),[true,true,true]);
    await treffer();
    await p.tap("#uferkatze");
    assert.match(await p.innerText("#geheimSpruch"), /Vier Kugeln/);
    assert.ok(await p.isVisible("#katzeSvg .nikolausmuetze"));
    await p.tap("#sternZugang");
    assert.ok(await p.evaluate(() => decodeURIComponent($("#sternHimmel").style.getPropertyValue("--panorama")).includes("festtanne")));
    await p.tap("#sternZu");
    await p.locator(".sheet:not([inert])").waitFor({state:"detached"});
    await weiter("2026-12-26T23:59");
    assert.deepEqual(await motiv(),[true,true,true]);
    await weiter("2026-12-27T00:00");
    assert.deepEqual(await motiv(),[false,false,false]);
    await p.tap("#seeStern");
    assert.equal(await p.evaluate(() => decodeURIComponent($("#sternHimmel").style.getPropertyValue("--panorama")).includes("festtanne")),false);
    await p.tap("#sternZu");
    await p.locator(".sheet:not([inert])").waitFor({state:"detached"});

    await weiter("2026-12-31T17:59");
    assert.equal(await p.locator(".silvester").count(),0);
    await weiter("2026-12-31T18:00");
    const start = () => p.evaluate(() => letzterAufstieg.start);
    const abends = await start();
    assert.equal(await p.locator(".silvester.bewegt .garbe").count(),3);
    await treffer();
    assert.ok(await p.evaluate(() => $(".silvester").getAnimations({subtree:true}).length > 0));
    await p.evaluate(() => { wetterZeichnen(); renderAgenda(); });
    assert.equal(await start(),abends, "Kein Neustart durch Reiter oder Wetter");
    // Auch nach einem echten Bildwechsel darf CSS die bereits beendeten
    // Bahnen nicht beim nächsten Einblenden von vorne starten.
    await p.evaluate(() => {
      letzterAufstieg.start -= 8000;
      $(".silvester").getAnimations({subtree:true}).forEach(a => a.finish());
    });
    await p.tap("#tabbar [data-view=aufgaben]");
    await p.locator("#agenda").waitFor({state:"hidden"});
    await p.tap("#tabbar [data-view=heute]");
    await p.locator("#agenda").waitFor({state:"visible"});
    assert.equal(await p.locator(".silvester").count(),0);
    // Die Einblendung skaliert kurz die ganze Karte samt Tasten.
    await p.locator("#main.is-wechsel").waitFor({state:"detached"});
    assert.ok(await p.evaluate(() => !fokusKlangStopRef && !fokusKlangCtx));
    await weiter("2027-01-01T00:00");
    assert.ok(await start() > abends);
    assert.equal(await p.locator(".silvester .garbe").count(),3);
    await treffer();
    await weiter("2027-01-01T02:00");
    assert.equal(await p.locator(".silvester").count(),0);
    assert.equal(await daten(),vorher,"Die Jahreszeiten schreiben keine Plandaten");

    await p.emulateMedia({reducedMotion:"reduce"});
    await weiter("2027-12-31T22:30");
    const still = async () => assert.deepEqual(await p.evaluate(() => [
      $(".silvester").getAnimations({subtree:true}).length,document.querySelectorAll(".silvester .funkenkranz").length,
      getComputedStyle($(".silvester")).pointerEvents]),[0,2,"none"]);
    await still();
    await p.emulateMedia({reducedMotion:"no-preference"});
    await datum("2028-01-01T00:30");
    await p.evaluate(() => { dayMeta(iso(new Date())).energy="low"; aktualisiereUhr(); });
    await still();
    assert.deepEqual(netz,[]);
    assert.deepEqual(fehler,[]);
    console.log("Mütze, Licht, Spiegelung, Jahreswechsel, Pausen und Tippflächen OK");
  } finally { await br.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
