/* Von der Suche in einen Termin, vom Tagesabschluss in die Aufgaben und
   wieder zurück. Die Seite läuft ausschließlich mit flüchtigen Testdaten. */
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, webkit } = require("playwright");

(async () => {
  const br = process.env.WP_ENGINE === "webkit" ? await webkit.launch() :
    await chromium.launch({ executablePath: process.env.WP_CHROMIUM });
  try {
    const p = await br.newPage({ viewport: { width: 393, height: 852 }, isMobile: true,
      hasTouch: true, timezoneId: "Europe/Berlin", reducedMotion: "reduce" });
    const fehler = [];
    p.on("pageerror", e => fehler.push(e.message));
    p.setDefaultTimeout(5000);
    const zeit = t => p.clock.setFixedTime(new Date("2026-12-09T" + t + ":00+01:00"));
    const zu = () => p.evaluate(() => closeModal({ sofort: true }));
    const daten = () => p.evaluate(() => JSON.stringify([state.blocks, state.tasks, state.erledigt]));
    await zeit("14:00");
    await p.goto(pathToFileURL(path.resolve(__dirname, "..", "index.html")).href + "?beispiel");
    await p.waitForFunction(() => syncSettled);
    await p.evaluate(() => {
      closeModal({ sofort: true });
      state = freshState(); migrate(state);
      state.profile.name = "Sunny";
      const areaId = state.areas[0].id;
      state.areas.push({ ...state.areas[0], id: "extern", kalender: { id: "zweiter", name: "Zweiter Plan" } });
      state.blocks = [
        { id: "serie", title: "Büro", areaId, day: 2, repeat: "weekly", since: "2026-12-02",
          start: 540, end: 615, ort: "Büro", notiz: "Straße 15", taskId: "job",
          schritte: [{ t: "Kaffee", ok: "2026-12-09" }, { t: "Post", ok: false }] },
        { id: "sonst", title: "Büro nebenan", areaId: "extern", day: 2, date: currentDayIso(),
          repeat: "none", start: 615, end: 670 },
        { id: "frueh", title: "Gitarre", areaId, day: 2, date: currentDayIso(),
          repeat: "none", start: 980, end: 1020 }
      ];
      state.tasks = [
        { id: "job", title: "Büro", areaId, geplant: "serie", done: false },
        { id: "foto", title: "Foto <b>mitnehmen</b>", areaId, done: false }
      ];
      save(); setView("heute"); renderAll();
    });
    const alt = await p.evaluate(() => structuredClone(state));
    const vorher = await daten();
    await p.evaluate(() => toast("Deine Woche steht."));
    await p.waitForFunction(() => {
      const hinweis = document.querySelector("#toasts .toast")?.getBoundingClientRect();
      const gruss = document.querySelector("#agenda .agenda__gruss")?.getBoundingClientRect();
      return gruss?.height && hinweis?.top >= gruss.bottom;
    });
    await p.tap("#sucheAuf");
    await p.fill("#suchfeld", "buRo");
    assert.equal(await p.locator(".suchzeile").count(), 1, "Weder fremder Plan noch doppelte Aufgabe");
    await p.fill("#suchfeld", "buro strasse");
    assert.equal(await p.locator(".suchzeile").count(), 1);
    assert.doesNotMatch(await p.textContent(".suchzeile small"), /Büro/);
    await p.tap(".suchzeile");
    assert.equal(await p.inputValue("#bTitle"), "Büro");
    await zu();
    await p.tap("#sucheAuf");
    await p.tap('#suchArt [data-art="2"]');
    await p.fill("#suchfeld", "Foto");
    assert.equal(await p.textContent(".suchzeile b"), "Foto <b>mitnehmen</b>");
    await p.tap(".suchzeile");
    assert.equal(await p.inputValue("#tkTitle"), "Foto <b>mitnehmen</b>");
    await zu();
    assert.equal(await daten(), vorher);
    console.log("Suche und Plantrennung OK");

    await zeit("14:01");
    await p.tap("#frueherOffen summary");
    await p.tap(".frueherListe .abschlussrow__title");
    await p.tap('[data-abschluss="schieben"][data-id="serie"]');
    await p.tap('#mvDays button[data-datum="10"]');
    const einzeln = p.locator(".serienwahl .btn--primary");
    assert.equal(await einzeln.textContent(), "Nur diesen Termin");
    await einzeln.tap();
    await p.waitForSelector("#toasts .toast__act");
    const ergebnis = await p.evaluate(vorher => {
      const s = state.blocks.find(b => b.id === "serie");
      const k = state.blocks.find(b => b.date === "2026-12-10");
      const neu = mergeStates(structuredClone(state), vorher);
      return {
        hier: onDay(s, "2026-12-09", 2), dort: onDay(s, "2026-12-16", 2),
        schritte: k.schritte.map(x => x.ok), notiz: k.notiz, kopie: k.taskId || null,
        link: state.tasks.find(t => t.id === "job").geplant,
        neu: neu.blocks.find(b => b.id === s.id).ausnahmen,
        treffer: suchDatum(s, "2026-12-09"), kalender: kalenderIcs()
      };
    }, alt);
    assert.equal(ergebnis.hier, false);
    assert.equal(ergebnis.dort, true);
    assert.deepEqual(ergebnis.schritte, [true, false]);
    assert.equal(ergebnis.notiz, "Straße 15");
    assert.equal(ergebnis.kopie, null);
    assert.equal(ergebnis.link, "serie");
    assert.deepEqual(ergebnis.neu, ["2026-12-09"]);
    assert.equal(ergebnis.treffer, "2026-12-16");
    assert.match(ergebnis.kalender, /RRULE:FREQ=WEEKLY/);
    assert.match(ergebnis.kalender, /EXDATE:20261209T090000/);
    assert.match(ergebnis.kalender, /DTSTART:20261210T090000/);
    await zeit("14:02");
    await p.tap("#toasts .toast__act");
    assert.deepEqual(await p.evaluate(() => state.blocks.map(b => b.id)), alt.blocks.map(b => b.id));
    assert.ok(await p.evaluate(() => onDay(state.blocks.find(b => b.id === "serie"), currentDayIso(), 2)));
    console.log("Einzeltermin, Schritte, Zusammenführen, Export und Rückgängig OK");

    await p.evaluate(() => { state.settings.dayEnd = 14; save(); renderAll(); });
    assert.equal(await p.locator(".abschlussliste > .abschlussrow").count(), 1);
    assert.equal(await p.locator("#abschlussSpaeter .abschlussrow").count(), 1);
    await p.tap(".abschlussliste > .abschlussrow .abschlussrow__title");
    await p.tap('[data-abschluss="aufgabe"][data-id="serie"]');
    assert.deepEqual(await p.evaluate(() => {
      const s = state.blocks.find(b => b.id === "serie");
      return [s.ausnahmen, onDay(s, "2026-12-16", 2), state.tasks[0].dauer, state.tasks[0].notiz,
        state.tasks.find(t => t.id === "job").geplant];
    }), [["2026-12-09"], true, 75, "Straße 15", "serie"]);
    await p.tap("#toasts .toast__act");
    await p.tap("#abschlussWeg");
    assert.ok(await p.isVisible("#frueherOffen summary"));
    await p.evaluate(() => {
      const n = { title: "Spätschicht", areaId: state.areas[0].id, repeat: "none" };
      state.blocks = [
        { ...n, id: "a", nacht: "b", day: 1, date: "2026-12-08", start: 1380, end: 1440 },
        { ...n, id: "b", nacht: "a", day: 2, date: "2026-12-09", start: 0, end: 90 }
      ];
      save(); renderAll();
    });
    await p.tap("#frueherOffen:not([open]) summary");
    await p.tap(".frueherListe .abschlussrow__title");
    await p.tap('[data-abschluss="aufgabe"][data-id="b"]');
    assert.deepEqual(await p.evaluate(() => [state.blocks.length, state.tasks[0].dauer]), [0, 150]);
    await p.tap("#toasts .toast__act");
    assert.ok(await p.evaluate(() => nachtPaar(state.blocks[1]).erst.id === "a"));
    await p.evaluate(() => {
      state.areas[0].plan.must = false;
      state.tasks.push({ id: "nacht", title: "Spätschicht", areaId: state.areas[0].id, geplant: "a" });
      state.blocks[0].taskId = "nacht";
      save(); renderAll(); relieveSheet();
    });
    await p.tap("#reliefList .btn--danger");
    assert.deepEqual(await p.evaluate(() => [state.blocks.length, state.tasks.at(-1).geplant || null]), [0, null]);
    await p.tap("#toasts .toast__act");
    assert.deepEqual(await p.evaluate(() => [state.blocks.length, state.tasks.at(-1).geplant]), [2, "a"]);
    assert.equal(await p.locator("#reliefList .reliefrow").count(), 1);
    await zu();
    console.log("Tagesabschluss, Ausblenden und beide Nachthälften OK");

    const meldung = await p.evaluate(() => {
      toast("Eins"); toast("Zwei");
      const anzeige = document.querySelector("#toasts").textContent;
      state.tasks.pop(); save(); toastUndo("Entfernt");
      const alt = document.querySelector("#toasts .toast__act");
      state.tasks.push({ id: "neu", title: "Neu", areaId: state.areas[0].id }); save();
      toast("Gespeichert"); alt.click();
      return [anzeige, document.querySelectorAll("#toasts .toast").length,
        document.querySelector("#toasts").textContent, state.tasks.at(-1).title];
    });
    assert.deepEqual(meldung, ["Zwei", 1, "Gespeichert", "Neu"]);
    console.log("Schnelle Meldungen und veraltete Aktion OK");

    await p.evaluate(() => { state.settings.dayEnd = 22; save(); renderAll(); });
    const vorEntwurf = await daten();
    await p.tap('#tabbar [data-view="plan"]');
    await p.tap("#wochenListe");
    await p.tap("#wochenZusage");
    const slot = p.locator(".zusage__var").first().locator("button.zSlot").nth(1);
    const vorschlag = await slot.textContent();
    await slot.tap();
    assert.ok(vorschlag.includes(await p.inputValue("#bFrom") + "–" + await p.inputValue("#bTo")));
    assert.equal(await daten(), vorEntwurf);
    await zu();
    console.log("Zweiter Alternativtermin als ungespeicherter Entwurf OK");

    await p.setViewportSize({ width: 320, height: 568 });
    await p.tap('#tagModus button[data-tage="1"]');
    const silvester = p.locator('#daySwitch button[data-tag="2026-12-31"]');
    await silvester.scrollIntoViewIfNeeded();
    await silvester.tap();
    await p.waitForTimeout(380);
    assert.ok(await p.locator("#zeitraumText").evaluate(e =>
      e.scrollWidth <= e.clientWidth && e.clientHeight <= parseFloat(getComputedStyle(e).lineHeight) + 1
    ), "Auch mit Heute-Knopf passt der Jahreswechsel in eine Zeile");
    const tage = await p.locator("#daySwitch .is-woche").evaluateAll(els => els.map(el => el.dataset.tag));
    assert.deepEqual(tage, ["2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31",
      "2027-01-01", "2027-01-02", "2027-01-03"]);
    for (const tag of tage.slice().reverse()) {
      const wahl = p.locator('#daySwitch button[data-tag="' + tag + '"]');
      await wahl.tap();
      assert.equal(await p.evaluate(() => currentDayIso()), tag);
    }
    await p.tap("#todayBtn");
    assert.equal(await p.evaluate(() => currentDayIso()), "2026-12-09");
    assert.deepEqual(fehler, []);
    console.log("Jahreswechsel, Montag und Heute bei 320 px OK");
  } finally { await br.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
