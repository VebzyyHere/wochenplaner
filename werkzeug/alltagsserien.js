// Alltagsszenarien mit lokalem Testplan. Keine Kontodaten oder externen Dienste.
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, webkit } = require("playwright");

(async () => {
  const br = process.env.WP_ENGINE === "webkit" ? await webkit.launch() :
    await chromium.launch({ executablePath: process.env.WP_CHROMIUM });
  try {
    const p = await br.newPage({ viewport: { width: 393, height: 852 }, timezoneId: "Europe/Berlin",
      isMobile: true, hasTouch: true, reducedMotion: "no-preference" });
    const fehler = [];
    p.on("pageerror", e => fehler.push(e.message));
    p.setDefaultTimeout(7500);
    await p.clock.setFixedTime(new Date("2026-12-14T07:41:00+01:00"));
    await p.goto(pathToFileURL(path.resolve(__dirname, "..", "index.html")).href + "?beispiel");
    await p.waitForFunction(() => syncSettled);
    await p.evaluate(() => {
      closeModal({ sofort: true });
      state = freshState(); migrate(state); state.profile.name = "Sunny";
      state.blocks = []; save(); setView("heute"); renderAll();
      neuerEintragOeffnen();
    });
    const speichern = ".sheet__foot--eintrag .btn--primary";
    const dialog = p.locator(".sheet");
    const fertig = () => dialog.evaluate(s => Promise.all(s.getAnimations().map(a => a.finished)));
    await fertig();
    const blatt = await dialog.elementHandle();
    const oben = await p.locator(".wahl").boundingBox();
    await p.fill("#bFrom", "16:35"); await p.fill("#bTo", "18:10");
    await p.getByText("Ganztägig", { exact: true }).last().tap();
    await p.locator("#bGenau button").first().tap();
    assert.deepEqual([await p.inputValue("#bFrom"), await p.inputValue("#bTo")], ["16:35", "18:10"]);
    await p.tap("#alsAufgabe"); await p.fill("#tkTitle", "Schulheft mitnehmen");
    await p.tap("#alsTermin");
    await p.fill("#bTitle", "Lerngruppe alle 3 Wochen");
    await p.tap("#bSchnellOk");
    assert.equal(await p.inputValue("#bAbstand"), "3");
    await p.tap("#alsAufgabe");
    assert.equal(await p.inputValue("#tkTitle"), "Schulheft mitnehmen");
    await p.tap("#alsTermin");
    assert.ok(await blatt.evaluate(el => el === document.querySelector(".sheet") && !el.getAnimations().length));
    assert.deepEqual(await p.locator(".wahl").boundingBox(), oben);
    assert.equal(await p.evaluate(() => state.blocks.length), 0);
    assert.match(await p.textContent("#bVorschau"), /14.12.2026.*04.01.2027.*25.01.2027/);
    await p.fill("#bAbstand", "0"); await p.tap(speichern);
    assert.equal(await p.evaluate(() => state.blocks.length), 0);
    await p.fill("#bAbstand", "3"); await p.tap(speichern);
    assert.equal(await p.evaluate(() => state.blocks[0].repeat), "wochen:3");
    console.log("Lerngruppe, Uhrzeit und Entwürfe im selben Dialog OK");

    await p.emulateMedia({ reducedMotion: "reduce" });
    await p.evaluate(() => neuerEintragOeffnen());
    await p.fill("#bTitle", "Nachtschicht");
    await p.fill("#bFrom", "22:30"); await p.fill("#bTo", "06:00");
    await p.tap("#bMehr summary"); await p.tap('#bRepeat [data-wert="mo-fr"]');
    await p.fill("#bBis", "2026-12-18"); await p.tap(speichern);
    const naechte = () => p.evaluate(() => {
      const tage = Array.from({ length: 8 }, (_, j) => iso(addDays(new Date("2026-12-14T12:00:00"), j)));
      return state.blocks.slice(1).map(b => tage.filter((k, j) => onDay(b, k, j % 7)));
    });
    const woche = ["2026-12-14","2026-12-15","2026-12-16","2026-12-17","2026-12-18"];
    assert.deepEqual(await naechte(), [woche, woche.slice(1).concat("2026-12-19")]);
    await p.evaluate(() => editBlock(state.blocks[2].id, "2026-12-17"));
    assert.equal(await p.inputValue("#bDatum"), "2026-12-16");
    await p.selectOption("#bUmfang", "einzeln");
    await p.fill("#bTitle", "Diensttausch"); await p.fill("#bTo", "05:00"); await p.tap(speichern);
    assert.deepEqual(await naechte(), [woche.filter(d => d !== "2026-12-16"),
      ["2026-12-15","2026-12-16","2026-12-18","2026-12-19"], ["2026-12-16"], ["2026-12-17"]]);
    assert.deepEqual(await p.evaluate(() => [state.blocks[2].end, state.blocks[4].end]), [360,300]);
    assert.match(await p.evaluate(() => kalenderIcs()), /BYDAY=MO,TU,WE,TH,FR;UNTIL=20261218T235959/);
    await p.evaluate(() => undoLast());
    assert.deepEqual(await naechte(), [woche, woche.slice(1).concat("2026-12-19")]);
    console.log("Nachtschicht, Bearbeitung vom Folgetag, Einzeltermin und Rückgängig OK");

    await p.evaluate(() => neuerEintragOeffnen());
    await p.fill("#bTitle", "Monatsabschluss"); await p.fill("#bDatum", "2027-01-31");
    await p.tap("#bMehr summary"); await p.tap('#bRepeat [data-wert="monatlich"]');
    await p.tap(speichern);
    await p.evaluate(() => editBlock(state.blocks.at(-1).id, "2027-02-28"));
    await p.selectOption("#bUmfang", "ab");
    await p.fill("#bTitle", "Abschluss neu"); await p.tap(speichern);
    assert.deepEqual(await p.evaluate(() => {
      const alt = state.blocks.at(-2), neu = state.blocks.at(-1);
      const kopie = JSON.parse(JSON.stringify(state)); migrate(kopie); migrate(kopie);
      const sync = mergeStates(kopie, JSON.parse(JSON.stringify(kopie)));
      const gesp = sync.blocks.find(x => x.id === neu.id);
      return [alt.bis, onDay(alt, "2027-01-31", 6), onDay(neu, "2027-01-31", 6),
        suchDatum(gesp, "2027-01-01"), suchDatum(gesp, "2027-03-01"), gesp.title];
    }), ["2027-02-27", true, false, "2027-02-28", "2027-03-31", "Abschluss neu"]);
    console.log("Geteilte Monatsserie mit Februar, Migration und Abgleich OK");

    // Großer Text, kleines Telefon und reduzierte Bewegung. Über Tab und
    // Enter lässt sich der neue Abstand auch ohne Tippen übernehmen.
    await p.setViewportSize({ width: 320, height: 568 });
    await p.addStyleTag({ content: ":root {font-size:20px!important}" });
    await p.evaluate(() => neuerEintragOeffnen());
    await p.fill("#bTitle", "Stammtisch");
    await p.fill("#bDatum", "2026-12-14");
    await p.tap("#bMehr summary");
    await p.tap('#bRepeat [data-wert="eigen"]');
    await p.fill("#bAbstand", "2");
    await p.selectOption("#bEinheit", "monate");
    await p.selectOption("#bMonatArt", "letzter");
    assert.equal(await p.textContent("#bMonatArt option:checked"), "Letzter Montag");
    assert.match(await p.textContent("#bVorschau"), /28.12.2026.*22.02.2027.*26.04.2027/);
    assert.ok(await dialog.evaluate(s => s.scrollWidth <= s.clientWidth), "Abstand ohne horizontales Scrollen");
    await p.focus("#alsAufgabe"); await p.keyboard.press("Enter");
    await p.focus("#alsTermin"); await p.keyboard.press("Enter");
    assert.equal(await p.inputValue("#bMonatArt"), "letzter");
    await p.focus(speichern); await p.keyboard.press("Enter");
    assert.equal(await p.evaluate(() => state.blocks.at(-1).repeat), "letzter:2");
    console.log("Stammtisch, 320 Pixel, große Schrift und Tastatur OK");

    const faelle = [
      ["Pflanzen", "tage:3", "2027-03-26", "2027-03-29", "DAILY;INTERVAL=3"],
      ["Vereinstreffen", "position:1", "2026-12-14", "2027-01-11", "MONTHLY;BYDAY=2MO"],
      ["Stammtisch", "letzter:1", "2026-12-28", "2027-01-25", "MONTHLY;BYDAY=-1MO"],
      ["Quartalsende", "monatsende:3", "2026-12-31", "2027-03-31", "MONTHLY;INTERVAL=3;BYMONTHDAY=-1"],
      ["Geburtstag", "jahre:1", "2028-02-29", "2029-02-28", "YEARLY;BYMONTH=2;BYMONTHDAY=28,29;BYSETPOS=-1"],
      ["Inspektion", "jahre:2", "2026-12-19", "2028-12-19", "YEARLY;INTERVAL=2"],
      ["Training", "wochen:6", "2027-03-14", "2027-04-25", "WEEKLY;INTERVAL=6"]
    ];
    for (const [title, repeat, date, next, regel] of faelle) {
      const res = await p.evaluate(({ title, repeat, date, next, regel }) => {
        const tag = k => (new Date(k + "T12:00:00").getDay() + 6) % 7;
        const b = { id: uid(), title, areaId: state.areas[0].id, date, day: tag(date), since: date,
          start: 0, end: 0, grob: true, ganztag: true, repeat };
        state.blocks = [b];
        const daten = planLinkLesen(new URL(planLinkBauen(null)).hash);
        return [suchDatum(b, tagDanach(date)), onDay(b, next, tag(next)),
          kalenderIcs().replace(/\r\n /g, "").includes("RRULE:FREQ=" + regel), daten.blocks[0][8]];
      }, { title, repeat, date, next, regel });
      assert.deepEqual(res, [next, true, true, repeat], title);
    }
    assert.deepEqual(fehler, []);
    console.log("Tag, Woche, Monat, Jahr, Schaltjahr, Zeitumstellung, Export und Planlink OK");
  } finally { await br.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
