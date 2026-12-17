// Kleine Begegnungen im sichtbaren Kalender. Feste Zeiten, kein Konto,
// kein echter Wetterabruf und keine Veröffentlichung.
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, webkit } = require("playwright");

(async () => {
  const br = process.env.WP_ENGINE === "webkit" ? await webkit.launch() :
    await chromium.launch({ executablePath:process.env.WP_CHROMIUM });
  try {
    const p = await br.newPage({ viewport:{ width:390, height:844 }, isMobile:true,
      hasTouch:true, timezoneId:"Europe/Berlin", reducedMotion:"no-preference" });
    const datei = pathToFileURL(path.resolve(__dirname, "..", "index.html")).href;
    const fehler = [], netz = [];
    p.on("pageerror", e => fehler.push(e.message));
    await p.route("https://**/*", r => { netz.push(new URL(r.request().url()).hostname); return r.abort(); });
    p.setDefaultTimeout(7500);
    const zeit = t => p.clock.setFixedTime(new Date(t));
    const laden = async t => {
      await zeit(t);
      await p.goto(datei + "?beispiel");
      await p.waitForFunction(() => syncSettled);
      await p.evaluate(() => { closeModal({ sofort:true }); setView("heute"); return document.fonts.ready; });
    };
    const plan = () => p.evaluate(() => JSON.stringify([state.blocks,state.tasks]));
    const zurueck = () => p.keyboard.press("Escape");
    const treffer = async () => {
      const fehler = await p.evaluate(() => {
        const falsch = [];
        for (const b of document.querySelectorAll(".wald button")) {
          const r = b.getBoundingClientRect();
          if (r.width < 43.9 || r.height < 43.9) falsch.push([b.id,"zu klein",r.width,r.height]);
          for (const x of [.25,.5,.75]) for (const y of [.15,.5,.85]) {
            const ziel = document.elementFromPoint(r.left+x*r.width,r.top+y*r.height);
            if (!b.contains(ziel)) falsch.push([b.id,x,y,ziel?.id || ziel?.className]);
          }
        }
        return falsch;
      });
      assert.deepEqual(fehler, [], "Alle sichtbaren Gäste haben eigene, erreichbare Tippflächen");
    };

    await laden("2026-12-17T22:12:00+01:00");
    const alt = await plan();
    await treffer();
    const nachtkarte = () => p.locator("#waldNacht").boundingBox();
    const lage = await nachtkarte();
    await p.tap("#waldbesuch");
    assert.match(await p.innerText("#toasts"), /Nachtara.*Stern/);
    assert.match(await p.innerText("#waldNacht"),/Nachtara/);
    assert.deepEqual(await nachtkarte(),lage,"Kein Sprung unter dem Finger");
    assert.equal(await p.locator(".toast--ufer").count(),0);
    await p.tap("#waldNacht");
    assert.match(await p.innerText("#geheimSpruch"), /Nachtara/);
    await zurueck();
    await p.tap("#waldbesuch");
    await p.tap("#waldNacht");
    assert.match(await p.innerText("#geheimSpruch"), /Nachtara/,"Ein bewusster zweiter Besuch bleibt möglich");
    await p.tap("#sternZugang");
    assert.ok(await p.isVisible("#sternHimmel .schwebebahn"));
    assert.ok(!await p.evaluate(() => !!fokusKlangStopRef), "Kein automatischer Klang");
    await p.tap("#sternSetzen");
    assert.ok(await p.isVisible("#sternHimmel.aufgeladen"));
    await p.tap("#sternSetzen");
    await p.waitForSelector(".sternheimweg");
    assert.ok(await p.isVisible("#seeStern.hat-stern"));
    await p.waitForSelector(".sternheimweg", { state:"detached" });
    await p.tap("#seeStern");
    await p.tap("#sternSetzen");
    await p.evaluate(() => new Promise(requestAnimationFrame));
    assert.equal(await p.locator(".sternheimweg").count(),0,"Reines Lesen erzeugt keine neue Sternschnuppe");
    assert.equal(await plan(),alt);

    await p.emulateMedia({ reducedMotion:"reduce" });
    await laden("2026-12-19T18:20:00+01:00");
    await treffer();
    await p.tap("#lagerfunke");
    assert.match(await p.innerText("#toasts"),/Glurak/);
    assert.equal(await p.locator(".uferschein").count(),0);
    await p.tap(".pfote");
    assert.match(await p.innerText("#geheimSpruch"),/Glurak/);
    await zurueck();
    await p.evaluate(() => {
      SeeOrt.setzen(passendeStaedte("Köln")[0],true);
      const s = SeeOrt.laden();
      s.erneut = Date.now()+1200000;
      s.daten = wetterAusAntwort({ time:Date.now()/1000, weather_code:63, temperature_2m:4 });
      himmelGeaendert();
    });
    assert.equal(await p.locator(".lagerfeuer").count(),0, "Kein offenes Feuer im Regen");
    await treffer();
    await p.tap("#fensterkatze");
    assert.match(await p.innerText("#geheimSpruch"),/Fensterplatz/);
    assert.ok(await p.isVisible(".fensterkissen"));
    assert.ok(await p.evaluate(() => {
      const hintergrund = el => el.style.getPropertyValue("--panorama");
      return hintergrund($(".fensterscheibe")) === hintergrund($("#agenda .wald")) &&
        getComputedStyle($(".fenstersitz")).animationName === "none" &&
        getComputedStyle($("#katzeSvg .katze-brille")).display === "none";
    }),"Dieselbe Landschaft, freie Sicht auf den Regen und ruhige Katze");
    const platz = await p.locator("#katzeSvg").boundingBox();
    const text = await p.locator("#geheimSpruch").boundingBox();
    await p.mouse.move(text.x+text.width/2,text.y+text.height/2);
    await p.mouse.down();
    assert.equal((await p.locator("#katzeSvg").boundingBox()).x,platz.x, "Auch während des Drucks keine Größenänderung");
    await p.mouse.up();
    await p.tap("#geheimSpruch");
    assert.equal((await p.locator("#katzeSvg").boundingBox()).x,platz.x);
    await zurueck();

    await laden("2026-12-21T08:20:00+01:00");
    const montag = await plan();
    await p.tap("#uferkatze");
    assert.ok(await p.isVisible("#katzeSvg .zweite-tasse"));
    assert.match(await p.innerText("#geheimSpruch"),/Herz.*Schnurrbart/s);
    const schaum = () => p.locator("#katzeSvg .katze-schaum").innerHTML();
    const bart = await schaum();
    await p.tap("#geheimSpruch");
    assert.notEqual(await schaum(),bart);
    await zurueck();
    assert.equal(await plan(),montag);
    await p.evaluate(() => {
      for (const {block} of tagesAgenda(currentDayIso(),selectedDayIdx)) block.sug = true;
      renderAgenda();
    });
    assert.equal(await p.locator("#uferkatze").count(),0, "Unbestätigte Vorschläge ergeben keinen vollen Montag");
    await laden("2026-12-18T17:59:00+01:00");
    assert.equal(await p.locator("#uferkatze").count(),0);
    await zeit("2026-12-18T18:00:00+01:00");
    await p.evaluate(() => aktualisiereUhr());
    await p.tap("#uferkatze");
    assert.equal(await p.getAttribute("#katzeSvg","data-zeit"),"freitag");
    assert.equal(await p.getAttribute("#geheimRave","aria-pressed"),"false");
    assert.equal(await p.locator(".geheim iframe").count(),0);

    await laden("2027-03-30T10:22:00+02:00");
    for (const [width,height] of [[320,568],[375,667],[390,844],[430,932]]) {
      await p.setViewportSize({width,height});
      assert.ok(await p.isVisible("#agendaHero"));
      await treffer();
    }
    await p.tap("#kirschgruss");
    assert.match(await p.innerText("#geheimSpruch"),/Hanami/);
    assert.equal(await p.locator(".geheim .kirschwind i").count(),8);
    assert.ok(await p.isVisible("#katzeSvg .ohrbluete"));
    assert.ok(await p.evaluate(() => $("#katzeSvg .katze-schaum").innerHTML.includes("path")));
    await p.tap("#sternZugang");
    await p.tap("#sternSetzen");
    assert.equal(await p.evaluate(() => $("#sternHimmel").getAnimations({subtree:true}).length),0);
    await p.tap("#sternSetzen");
    await p.evaluate(() => new Promise(requestAnimationFrame));
    assert.equal(await p.locator(".sternheimweg").count(),0);

    assert.deepEqual(await p.evaluate(() => [2027,2028].map(jahr => {
      const tage = [];
      for (let d = new Date(jahr,0,1,12); d.getFullYear()===jahr; d.setDate(d.getDate()+1)) {
        const blume = kirschzeit(d);
        if (blume) tage.push(iso(d).slice(5)+"/"+blume.phase);
      }
      return [tage.length,tage[0],tage[8],tage.at(-1)];
    })),Array(2).fill([21,"03-19/beginn","03-27/voll","04-08/wind"]));
    await zeit("2027-04-08T23:59:00+02:00");
    await p.evaluate(() => aktualisiereUhr());
    assert.ok(await p.isVisible("#kirschgruss"));
    await treffer();
    await zeit("2027-04-09T00:00:00+02:00");
    await p.evaluate(() => aktualisiereUhr());
    assert.equal(await p.locator("#kirschgruss,.kirschwind,.ohrbluete").count(),0);
    assert.ok(await p.evaluate(() => !$("#agenda .wald").style.getPropertyValue("--panorama").includes("kirschkelch")));
    assert.deepEqual(netz,[]);
    assert.deepEqual(fehler,[]);
    console.log("Ufergäste, zwei Tassen, Musikpause, Sternenlicht und Kirschzeit geprüft");
  } finally { await br.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
