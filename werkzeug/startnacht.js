// Der Erststart verwendet bei Nachtschichten dieselben verbundenen
// Tageshälften wie der normale Editor. Nur leere lokale Testprofile.
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, webkit } = require("playwright");

(async () => {
  const br = process.env.WP_ENGINE === "webkit" ? await webkit.launch() :
    await chromium.launch({ executablePath:process.env.WP_CHROMIUM });
  const url = pathToFileURL(path.resolve(__dirname, "..", "index.html")).href;
  const fehler = [];
  try {
    async function einrichten(tag, width) {
      const p = await br.newPage({ viewport:{ width, height:width === 320 ? 568 : 844 },
        hasTouch:true, isMobile:true, reducedMotion:"reduce", timezoneId:"Europe/Berlin" });
      p.on("pageerror", e => fehler.push(e.message));
      p.setDefaultTimeout(5500);
      await p.clock.setFixedTime(new Date(tag+"T09:00:00+01:00"));
      await p.goto(url);
      await p.fill("#wName","Test");
      const weiter = () => p.tap(".erststart .sheet__foot .btn--primary");
      await weiter();
      await weiter();
      await p.fill("#wFestName", "Nachtdienst");
      await p.fill("#wFestVon", "22:00");
      return { p, weiter };
    }

    const { p, weiter } = await einrichten("2026-12-28", 390);
    for (const ungültig of ["", "22:00"]) {
      await p.fill("#wFestBis", ungültig);
      await weiter();
      assert.equal(await p.getAttribute("#wFestBis","aria-invalid"), "true");
      assert.ok(await p.isVisible("#wFestHinweis"));
      assert.equal(await p.evaluate(() => state.blocks.length), 0);
    }
    await p.fill("#wFestBis", "06:00");
    assert.match(await p.innerText("#wFestHinweis"), /06:00.*nächsten Tag.*8 h/);
    await weiter();
    assert.match(await p.innerText(".erststart .ritual__summe"), /40 h Nachtdienst/);
    assert.equal(await p.evaluate(() => state.blocks.length), 0, "Der Entwurf bleibt flüchtig");
    await weiter();
    await p.reload();
    await p.waitForFunction(() => syncSettled);
    const zeiten = await p.evaluate(() => state.blocks.filter(b => b.title === "Nachtdienst")
      .map(b => [b.date,b.since,b.start,b.end,!!nachtPaar(b),b.repeat]));
    assert.equal(zeiten.length,10);
    assert.ok(zeiten.every(([date,since,,,paar,regel]) => date === since && paar && regel === "weekly"));
    assert.deepEqual(zeiten.filter(t => t[0] === "2027-01-01").map(t => t.slice(2,4)), [[0,360],[1320,1440]]);
    const dienst = p.locator(".agenda__row .agenda__body").filter({hasText:"Nachtdienst"}).first();
    assert.equal(await dienst.locator(".agenda__ende").innerText(), "Di, 06:00");
    assert.doesNotMatch(await dienst.innerText(), /24:00/);
    await p.evaluate(() => {
      state.blocks.find(b => b.date === "2026-12-28" && b.title === "Nachtdienst").notiz = "Schlüssel mitnehmen";
      renderAgenda();
    });
    assert.match(await dienst.innerText(), /Schlüssel mitnehmen/);
    assert.equal(await dienst.locator(".agenda__ende").innerText(), "Di, 06:00");
    assert.match(await dienst.getAttribute("aria-label"), /22:00 bis Di, 06:00/);
    await dienst.tap();
    assert.equal(await p.inputValue("#bFrom"), "22:00");
    assert.equal(await p.inputValue("#bTo"), "06:00");
    await p.keyboard.press("Escape");
    await p.evaluate(() => {
      state.blocks.find(b => b.date === "2026-12-31" && b.start === 1320).ort = "Halle 7";
    });
    for (const [zeit, rest, fortschritt] of [["2026-12-31T23:00",7,12.5],["2027-01-01T02:00",4,50]]) {
      await p.clock.setFixedTime(new Date(zeit + ":00+01:00"));
      await p.evaluate(() => aktualisiereUhr());
      assert.match(await p.innerText("#agendaHero"), /22:00.*06:00/);
      const restText = await p.evaluate(h => restzeit(h * 60),rest);
      assert.ok((await p.innerText("#agendaHero")).includes(restText));
      assert.equal(await p.locator("#agendaHero .zeitspur i").evaluate(i => parseFloat(i.style.width)),fortschritt);
      if (zeit.endsWith("23:00")) {
        await p.tap("#abschlussSpaeter summary");
        const zeile = p.locator("#abschlussSpaeter .abschlussrow__title").filter({hasText:"Nachtdienst"});
        assert.match(await zeile.innerText(), /Halle 7 · bis Fr, 06:00/);
        assert.doesNotMatch(await zeile.innerText(), /24:00/);
      }
      await p.tap("#agendaHero");
      assert.ok((await p.innerText("#fokusRest")).includes(restText));
      await p.keyboard.press("Escape");
    }
    await p.close();

    for (const ende of ["00:00","06:15"]) {
      const { p, weiter } = await einrichten("2026-12-14",320);
      await p.fill("#wFestBis",ende);
      for (let i=0; i<5; i++) await p.locator("#wFestTage button").nth(i).tap();
      await p.locator("#wFestTage button").last().tap();
      assert.match(await p.innerText("#wFestHinweis"),ende === "00:00" ? /Mitternacht/ : /06:15/);
      await weiter();
      await p.locator("#wJetzt").check();
      await weiter();
      const bloecke = await p.evaluate(() => state.blocks.filter(b => !b.sug)
        .map(b => [b.day,b.since,b.start,b.end,!!nachtPaar(b)]));
      assert.deepEqual(bloecke,ende === "00:00" ? [[6,"2026-12-20",1320,1440,false]] :
        [[6,"2026-12-20",1320,1440,true],[0,"2026-12-21",0,375,true]]);
      await p.clock.setFixedTime(new Date("2026-12-20T09:00:00+01:00"));
      await p.evaluate(() => aktualisiereUhr());
      const zeit = p.locator(".agenda__row .agenda__body").filter({hasText:"Nachtdienst"}).locator(".agenda__ende");
      assert.equal(await zeit.innerText(), ende === "00:00" ? "24:00" : "Mo, 06:15");
      assert.ok(await zeit.evaluate(el => el.scrollWidth <= el.clientWidth));
      await p.close();
    }
    assert.deepEqual(fehler,[]);
    console.log("Erststart, 22–06 Uhr, Fokus, Jahreswechsel, Sonntag und Mitternacht OK");
  } finally { await br.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
