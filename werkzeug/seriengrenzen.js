/* Zusammenspiel von Serienende, Ausnahmen, Kalenderdatei, Haken und
   Verschieben im Raster. Lokale Daten, auch mit WP_ENGINE=webkit. */
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, webkit } = require("playwright");

(async () => {
  const br = process.env.WP_ENGINE === "webkit" ? await webkit.launch() :
    await chromium.launch({ executablePath: process.env.WP_CHROMIUM });
  try {
    const fehler = [];
    async function seite(mobil) {
      const p = await br.newPage({ viewport: mobil ? { width: 393, height: 852 } : { width: 1440, height: 940 },
        isMobile: mobil, hasTouch: mobil, timezoneId: "Europe/Berlin", reducedMotion: "reduce" });
      p.on("pageerror", e => fehler.push(e.message));
      p.setDefaultTimeout(5000);
      await p.clock.setFixedTime(new Date("2026-12-09T14:00:00+01:00"));
      await p.goto(pathToFileURL(path.resolve(__dirname, "..", "index.html")).href + "?beispiel");
      await p.waitForFunction(() => syncSettled);
      await p.evaluate(() => {
        closeModal({ sofort: true });
        state = freshState(); migrate(state); state.profile.name = "Sunny";
        state.blocks = [{ id: "s", areaId: state.areas[0].id, repeat: "weekly", date: "2026-12-02",
          since: "2026-12-02", bis: "2026-12-09", day: 2, start: 940, end: 1030,
          title: "Training", schritte: [{ t: "Tasche", ok: "2026-12-02" }] }];
        save(); setView("heute"); renderAll();
      });
      return p;
    }
    const p = await seite(true);
    const speichern = ".sheet__foot--eintrag .btn--primary";
    const zeile = p.locator(".agenda__row--zeit .agenda__body");
    assert.match(await zeile.getAttribute("aria-label"), /15:40 bis 17:10/);
    assert.equal(await zeile.locator(".agenda__ende").textContent(), "17:10");
    await zeile.tap();
    assert.equal(await p.inputValue("#bDatum"), await p.inputValue("#bBis"));
    await p.fill("#bTitle", "Übung");
    await p.tap(speichern);
    assert.deepEqual(await p.evaluate(() => {
      const s = state.blocks[0];
      return [s.title, s.bis, onDay(s, "2026-12-16", 2), s.schritte[0].ok];
    }), ["Übung", "2026-12-09", false, "2026-12-02"]);
    console.log("Serienende einschließlich letztem Termin und bestehende Checkliste OK");

    const ex = await p.evaluate(() => {
      const s = state.blocks[0]; delete s.bis;
      const faelle = [
        ["weekly", "2026-12-02", ["2026-12-02", "2026-12-09", "2026-12-16"], "2026-12-23"],
        ["2wochen", "2026-12-02", ["2026-12-02", "2026-12-16"], "2026-12-30"],
        ["monatlich", "2026-12-31", ["2026-12-31", "2027-01-31", "2027-02-28"], "2027-03-31"]
      ];
      return faelle.map(([repeat, since, ausnahmen, datum]) => {
        Object.assign(s, { repeat, date: since, since, ausnahmen });
        return [suchDatum(s, since) === datum, kalenderIcs().includes("DTSTART:" + datum.replace(/-/g, "") + "T154000")];
      });
    });
    assert.deepEqual(ex, [[true, true], [true, true], [true, true]]);
    console.log("Suche und Kalenderexport auch bei mehreren ausgelassenen Wiederholungen OK");

    await p.evaluate(() => {
      const s = state.blocks[0];
      Object.assign(s, { repeat: "weekly", date: "2026-12-02", since: "2026-12-02", ausnahmen: ["2026-12-16"] });
      save(); renderAll(); editBlock(s.id, currentDayIso());
    });
    await p.fill("#bFrom", "23:00"); await p.fill("#bTo", "01:45");
    await p.tap(speichern);
    assert.deepEqual(await p.evaluate(() => {
      const [a, b] = state.blocks;
      const t = { id: "tk", title: a.title, areaId: a.areaId, geplant: a.id, done: false };
      state.tasks = [t]; a.taskId = t.id;
      aufgabeAbhaken(t, true);
      const haken = [istErledigt(a, "2026-12-09"), istErledigt(b, "2026-12-10")];
      setzeErledigt(b, "2026-12-10", false);
      return [onDay(a, "2026-12-16", 2), onDay(b, "2026-12-17", 3), onDay(b, "2026-12-24", 3),
        haken, istErledigt(a, "2026-12-09"), t.done];
    }), [false, false, true, [true, true], false, false]);
    console.log("Nachtserie, Folgetag und verknüpfte Aufgabe OK");

    await p.evaluate(() => {
      const s = { id: "eins", title: "Yoga", areaId: state.areas[0].id, start: 610, end: 670,
        repeat: "none", day: 2, date: currentDayIso() };
      state.blocks = [s]; state.tasks = []; setzeErledigt(s, s.date, true);
      save(); renderAll(); moveSheet(s.id, s.date);
    });
    await p.tap('#mvDays button[data-datum="10"]');
    const nachher = await p.evaluate(() => structuredClone(state));
    assert.equal(nachher.blocks[0].date, "2026-12-10");
    assert.ok(nachher.erledigt["eins|2026-12-10"].on);
    await p.clock.setFixedTime(new Date("2026-12-09T14:01:00+01:00"));
    await p.tap("#toasts .toast__act");
    assert.deepEqual(await p.evaluate(alt => {
      const neu = mergeStates(structuredClone(state), alt);
      return [neu.blocks[0].date, neu.erledigt["eins|2026-12-09"].on, neu.erledigt["eins|2026-12-10"].on];
    }, nachher), ["2026-12-09", true, false]);
    console.log("Erledigter Einzeltermin, Rückgängig und Zusammenführen OK");

    const q = await seite(false);
    const ziehen = async (resize = false) => {
      const block = q.locator('.block[data-id="s"]' + (resize ? " .block__resize" : ""));
      await block.scrollIntoViewIfNeeded();
      const r = await block.boundingBox();
      const x = r.x + r.width / 2, y = r.y + r.height / 2;
      await q.mouse.move(x, y); await q.mouse.down();
      await q.mouse.move(x, y + 34, { steps: 6 }); await q.mouse.up();
      await q.waitForSelector(".serienwahl");
    };
    const alt = await q.evaluate(() => JSON.stringify(state.blocks));
    await ziehen();
    assert.equal(await q.evaluate(() => JSON.stringify(state.blocks)), alt);
    await q.getByRole("button", { name: "Abbrechen", exact: true }).click();
    assert.equal(await q.evaluate(() => JSON.stringify(state.blocks)), alt);
    await ziehen(true);
    await q.getByRole("button", { name: "Nur diesen Termin", exact: true }).click();
    assert.ok(await q.evaluate(() => {
      const [serie, einzel] = state.blocks;
      return serie.end === 1030 && !onDay(serie, "2026-12-09", 2) && einzel.repeat === "none"
        && einzel.date === "2026-12-09" && einzel.end > serie.end;
    }));
    await q.click("#toasts .toast__act");
    await ziehen();
    await q.getByRole("button", { name: "Ganze Serie", exact: true }).click();
    assert.ok(await q.evaluate(() => state.blocks.length === 1 && state.blocks[0].start > 940
      && onDay(state.blocks[0], "2026-12-02", 2) && state.blocks[0].bis === "2026-12-09"));
    assert.deepEqual(fehler, []);
    console.log("Raster mit Maus, Abbruch, Einzeltermin und ganze Serie OK");
  } finally { await br.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
