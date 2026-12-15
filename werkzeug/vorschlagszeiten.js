/* Ausweichzeiten, ungefähre Vorschläge und Tageshaken im Eintragsblatt.
   Lokale Beispielwoche, wahlweise mit WP_ENGINE=webkit. */
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, webkit } = require("playwright");

(async () => {
  const br = process.env.WP_ENGINE === "webkit" ? await webkit.launch() :
    await chromium.launch({ executablePath: process.env.WP_CHROMIUM });
  try {
    const p = await br.newPage({ viewport: { width: 320, height: 568 }, isMobile: true,
      hasTouch: true, timezoneId: "Europe/Berlin", reducedMotion: "reduce" });
    const fehler = [];
    p.on("pageerror", e => fehler.push(e.message));
    p.setDefaultTimeout(5000);
    await p.clock.setFixedTime(new Date("2026-12-09T14:00:00+01:00"));
    await p.goto(pathToFileURL(path.resolve(__dirname, "..", "index.html")).href + "?beispiel");
    await p.waitForFunction(() => syncSettled);
    await p.evaluate(() => {
      closeModal({ sofort: true });
      state = freshState(); migrate(state); state.profile.name = "Sunny";
      areaById("a4").plan.goal = 1;
      areaById("a4").plan.days = [2];
      buildSuggestions(); save(); setView("heute"); renderAll();
      editBlock(state.blocks[0].id);
    });
    const text = await p.innerText(".sheet");
    assert.match(text, /Mittwoch abends · 1 h/);
    assert.doesNotMatch(text, /\d\d:\d\d|Raster|zu dieser Zeit/);
    assert.match(text, /Jede Woche abends/);
    await p.check("#sugWeekly");
    await p.tap(".sheet__foot .btn--primary");
    assert.deepEqual(await p.evaluate(() => {
      const b = state.blocks[0];
      return [b.grob, b.teil, b.dauer, !!b.sug, onDay(b, "2026-12-16", 2)];
    }), [true, "ab", 60, false, true]);
    console.log("Ungefähre Vorschläge bleiben auch bei wöchentlicher Übernahme ohne Uhrzeit.");

    const fenster = await p.evaluate(() => {
      state = freshState(); migrate(state);
      const a = areaById("a4");
      Object.assign(a.plan, { goal: 1, days: [3], from: 480, to: 540 });
      buildSuggestions();
      const vorher = state.blocks[0];
      Object.assign(a.plan, { from: 600, to: 660 });
      const passtNoch = vorschlagGueltig(vorher);
      buildSuggestions();
      const b = state.blocks[0];
      save(); renderAll(); editBlock(b.id);
      return [vorher.teil, passtNoch, state.blocks.length, b.teil, b.dauer];
    });
    assert.deepEqual(fenster, ["mo", false, 1, "vm", 60]);
    await p.tap(".sheet__foot button:has-text('Ändern')");
    assert.equal(await p.innerText("#bTeil [aria-pressed=true]"), "Vormittags");
    await p.tap("#bTeil button:has-text('Abends')");
    await p.tap(".sheet__foot--eintrag .btn--primary");
    assert.deepEqual(await p.evaluate(() => {
      buildSuggestions();
      const b = state.blocks[0];
      return [state.blocks.length, b.teil, b.dauer, b.fix, !!b.sug, !!b.grund];
    }), [1, "ab", 60, true, false, false]);
    console.log("Ein neues Fenster aktualisiert den Tagesabschnitt. Die manuelle Wahl bleibt bestehen.");

    assert.deepEqual(await p.evaluate(() => {
      state = freshState(); migrate(state);
      const a = areaById("a4");
      Object.assign(a.plan, { goal: 1, days: [3] });
      a.regeln = { fenster: [{ tage: [3], von: 480, bis: 540 }],
        anker: { ref: "a1", min: 30, max: 90, sonst: "aus" } };
      const ohne = buildSuggestions().placed;
      state.blocks.push({ id: "arbeit", title: "Arbeit", areaId: "a1", repeat: "none",
        day: 3, date: "2026-12-10", start: 420, end: 450 });
      const mit = buildSuggestions().placed;
      const teil = state.blocks.find(b => b.sug).teil;
      state.settings.sleep = { on: true, from: 1350, to: 540, wind: 0 };
      buildSuggestions();
      const gesperrt = state.blocks.filter(b => b.sug).length;
      state.settings.sleep.on = false;
      buildSuggestions();
      // Eine Aufgabe beansprucht das einzige erlaubte Fenster beim nächsten Verteilen.
      Object.assign(areaById("a2").plan, { days: [3], from: 480, to: 540 });
      state.tasks = [{ id: "lernen", title: "Lernen", areaId: "a2", dauer: 60, done: false }];
      const r = buildSuggestions();
      return [ohne, mit, teil, gesperrt, state.blocks.filter(b => b.sug).map(b => b.taskId),
        r.missing, r.hinweise.some(h => /Freitag/.test(h))];
    }), [0, 60, "mo", 0, ["lernen"], 60, false]);
    console.log("Bestehendes Zeitfenster, Anker, Nachtruhe und Aufgaben wirken zusammen.");

    assert.deepEqual(await p.evaluate(() => {
      state = freshState(); migrate(state);
      Object.assign(areaById("a4").plan, { goal: 2, from: 1080, to: 1200, must: true });
      Object.assign(areaById("a3").plan, { goal: 1, from: 1080, to: 1200, must: false });
      const r = restDesTagesBauen();
      return [r.placed, r.missing, state.blocks.map(b => [b.areaId, b.teil, b.dauer, vorschlagGueltig(b)])];
    }), [120, 60, [["a4", "ab", 120, true]]]);
    console.log("Beim Tagesrest bleibt Platz für den wichtigeren Tagesabschnitt.");

    assert.deepEqual(await p.evaluate(() => {
      const ergebnis = [];
      for (const [von, bis] of [[1080, 1140], [1110, 1170], [1140, 1200]]) {
        state = freshState(); migrate(state);
        Object.assign(areaById("a4").plan, { goal: 1, days: [3], grob: true, from: 1080, to: 1140 });
        Object.assign(areaById("a5").plan, { goal: 1, days: [3], grob: true, from: von, to: bis });
        const r = buildSuggestions();
        ergebnis.push([r.placed, r.missing]);
      }
      for (const planen of [buildSuggestions, restDesTagesBauen]) {
        state = freshState(); migrate(state);
        Object.assign(areaById("a4").plan, { goal: 2, days: [2], from: 1080, to: 1200, must: true });
        Object.assign(areaById("a3").plan, { goal: 1, days: [2], from: 1080, to: 1200, must: false });
        const r = planen();
        ergebnis.push([r.placed, r.missing, ...state.blocks.map(b => b.areaId)]);
      }
      return ergebnis;
    }), [[60, 60], [60, 60], [120, 0], [120, 60, "a4"], [120, 60, "a4"]],
      "Fenster nur einmal belegen und Pflichtziele in Woche und Tagesrest gleich behandeln");

    const wachstum = await p.evaluate(() => {
      state = freshState(); migrate(state);
      const a = areaById("a1");
      const basis = { day: 3, date: "2026-12-10", repeat: "none" };
      const b = { ...basis, id: "arbeit", areaId: a.id, start: 540, end: 600, sug: true };
      state.blocks = [b, { ...basis, id: "arzt", areaId: "a7", start: 580, end: 635 }];
      const kollidiert = growSuggestions(a, 45);
      state.blocks = [b];
      a.regeln = { fenster: [{ tage: [3], von: 540, bis: 615 }, { tage: [3], von: 645, bis: 720 }] };
      const geteilt = growSuggestions(a, 45);
      a.regeln = null;
      Object.assign(b, { day: 2, date: "2026-12-09", start: 810, end: 870 });
      const laufend = growSuggestions(a, 30);
      return [kollidiert, geteilt, laufend, b.end];
    });
    assert.deepEqual(wachstum, [0, 15, 30, 900]);
    console.log("Verlängerung nur in derselben Lücke, auch bei laufenden Vorschlägen.");

    // Bei der Verteilung können spätere Blöcke die ersten Alternativen belegen.
    const zeiten = await p.evaluate(() => {
      state = freshState(); migrate(state);
      anchor = addDays(mondayOf(anchor), 7);
      areaById("a1").plan.goal = 20;
      areaById("a2").plan.goal = 12;
      buildSuggestions();
      return state.blocks.flatMap(b => b.alternativen.map(a => ({
        dauer: a.end - a.start === dauerVon(b),
        kollision: state.blocks.some(x => x !== b && x.date === a.date && x.start < a.end && x.end > a.start)
      })));
    });
    assert.ok(zeiten.length > 0 && zeiten.every(a => a.dauer && !a.kollision));

    // Ein weiterer Termin blockiert nur das verlängerte Ende am Freitag.
    await p.evaluate(() => {
      anchor = new Date();
      const b = { id: "lesen", title: "Lesen", areaId: "a1", repeat: "none", sug: true,
        day: 3, date: "2026-12-10", start: 540, end: 600, grund: "Donnerstag war am leersten",
        alternativen: [
          { day: 4, date: "2026-12-11", start: 540, end: 600, grund: "Früh am Tag" },
          { day: 5, date: "2026-12-12", start: 600, end: 660, grund: "Am Wochenende" }
        ] };
      state.blocks = [b];
      growSuggestions(areaById("a1"), 30);
      state.blocks.push({ id: "termin", title: "Abholung", areaId: "a7", repeat: "none",
        day: 4, date: "2026-12-11", start: 620, end: 650 });
      save(); renderAll(); editBlock("lesen");
    });
    assert.equal(await p.locator("#sugAlt button").count(), 1);
    assert.match(await p.innerText("#sugAlt"), /Samstag, 10:00–11:30/);
    assert.doesNotMatch(await p.innerText("#sugAlt"), /Freitag/);

    // Auch nach Öffnen des Blatts kann eine Zeit wegfallen.
    await p.evaluate(() => { dayMeta("2026-12-12").frei = true; });
    await p.tap("#sugAlt button");
    const platz = () => p.evaluate(() => {
      const b = state.blocks[0];
      return [b.date, b.start, b.end, !!b.fix, !!b.alternativen];
    });
    assert.deepEqual(await platz(), ["2026-12-10", 540, 630, false, true]);
    assert.match(await p.innerText("#toasts"), /passt nicht mehr/);
    await p.evaluate(() => { dayMeta("2026-12-12").frei = false; editBlock("lesen"); });
    await p.tap("#sugAlt button");
    assert.deepEqual(await platz(), ["2026-12-12", 600, 690, true, false]);
    assert.equal(await p.evaluate(() => state.blocks[0].grund), undefined);
    console.log("Nur freie Alternativen mit voller Dauer, auch bei Änderungen im offenen Blatt.");

    await p.evaluate(() => {
      const b = { id: "urlaub", title: "Urlaub", areaId: "a1", repeat: "none", day: 0,
        date: "2026-12-07", bis: "2026-12-10", ganztag: true, grob: true, teil: "mo", dauer: 0,
        start: 0, end: 0 };
      state.blocks = [b];
      setzeErledigt(b, b.date, true);
      save(); setView("heute"); renderAll();
    });
    const speichern = ".sheet__foot--eintrag .btn--primary";
    const haken = () => p.evaluate(() => ["2026-12-07", "2026-12-09"].map(key => istErledigt(state.blocks[0], key)));
    await p.tap(".agenda__body");
    assert.match(await p.innerText("#bDoneHint"), /Mittwoch, 9\.12\./);
    await p.fill("#bTitle", "Ferien");
    await p.tap(speichern);
    assert.deepEqual(await haken(), [true, false]);
    for (const an of [true, false]) {
      await p.tap(".agenda__body");
      await p.setChecked("#bDone", an);
      await p.tap(speichern);
      assert.deepEqual(await haken(), [true, an]);
    }
    console.log("Änderungen am Mittwoch lassen den Montagshaken im mehrtägigen Eintrag stehen.");
    assert.deepEqual(fehler, []);
  } finally { await br.close(); }
})();
