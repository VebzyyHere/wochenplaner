/* Tastatur im Wochenraster und in der Agenda. Die beiden Hälften einer
   Nacht liegen absichtlich in verschiedenen Kalenderwochen. */
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, webkit } = require("playwright");

(async () => {
  const browser = process.env.WP_ENGINE === "webkit" ? await webkit.launch() :
    await chromium.launch({ executablePath: process.env.WP_CHROMIUM });
  try {
    const p = await browser.newPage({ viewport: { width: 1440, height: 920 },
      timezoneId: "Europe/Berlin", reducedMotion: "reduce" });
    const fehler = [];
    p.on("pageerror", e => fehler.push(e.message));
    p.setDefaultTimeout(5000);
    await p.clock.setFixedTime(new Date("2026-12-07T08:00:00+01:00"));
    await p.goto(pathToFileURL(path.resolve(__dirname, "..", "index.html")).href + "?beispiel");
    await p.waitForFunction(() => syncSettled);
    await p.evaluate(() => {
      state = freshState();
      const basis = { title: "Nachtschicht", areaId: "a1", repeat: "weekly" };
      state.blocks = [
        { ...basis, id: "abend", nacht: "morgen", day: 6, date: "2026-11-29", since: "2026-11-29",
          start: 1320, end: 1440, taskId: "tk" },
        { ...basis, id: "morgen", nacht: "abend", day: 0, date: "2026-11-30", since: "2026-11-30",
          start: 0, end: 120 }
      ];
      state.tasks = [{ id: "tk", title: basis.title, areaId: "a1", geplant: "abend", done: false }];
      migrate(state); save(); renderAll();
    });
    const morgen = p.locator('.block[data-id="morgen"]');
    const abend = p.locator('.block[data-id="abend"]');
    const knopf = name => p.getByRole("dialog").getByRole("button", { name, exact: true });
    const stand = () => p.evaluate(() => JSON.stringify(state));
    const vorher = await stand();
    await morgen.press("Delete");
    assert.equal(await stand(), vorher, "Entf darf vor der Rückfrage nichts löschen");
    assert.match(await p.locator(".sheet p").textContent(), /Sonntag, 6\.12\./);
    await p.keyboard.press("Escape");
    assert.equal(await stand(), vorher);
    assert.ok(await morgen.evaluate(el => document.activeElement === el));

    await morgen.press("Backspace");
    await knopf("Nur diesen Termin").click();
    assert.deepEqual(await p.evaluate(() => {
      const [a, b] = state.blocks;
      return [a.ausnahmen, b.ausnahmen, onDay(a, "2026-12-13", 6), onDay(b, "2026-12-14", 0), state.tasks[0].geplant];
    }), [["2026-12-06"], ["2026-12-07"], true, true, "abend"]);
    await p.click("#toasts .toast__act");
    await abend.press("Delete");
    await knopf("Aus allen Wochen löschen").click();
    assert.ok(await p.evaluate(() => !state.blocks.length && state.tombs.abend && state.tombs.morgen &&
      state.tasks.length === 1 && !state.tasks[0].geplant));
    await p.click("#toasts .toast__act");
    assert.ok(await p.evaluate(() => state.blocks.length === 2 && state.tasks[0].geplant === "abend"));
    console.log("Serienrückfrage, Abbruch, einzelne Nacht, ganze Serie und Rückgängig OK");

    await morgen.press("Enter");
    await p.fill("#bTitle", "Entwurf");
    await knopf("Löschen").click();
    await knopf("Abbrechen").click();
    assert.equal(await p.inputValue("#bTitle"), "Entwurf");
    await p.selectOption("#bUmfang", "ab");
    await knopf("Löschen").click();
    await knopf("Serie beenden").click();
    assert.deepEqual(await p.evaluate(() => state.blocks.map(b => b.bis)), ["2026-12-05", "2026-12-06"]);
    await p.click("#toasts .toast__act");

    await morgen.press("Delete");
    await p.evaluate(() => { state.blocks[0].title = "Inzwischen geändert"; save(); renderAll(); });
    const geaendert = await stand();
    await knopf("Aus allen Wochen löschen").click();
    assert.equal(await stand(), geaendert, "Keine Löschung nach zwischenzeitlicher Änderung");
    await p.evaluate(() => {
      state.blocks.forEach((b, i) => {
        b.repeat = "none"; delete b.since;
        b.date = i ? "2026-12-07" : "2026-12-06";
      });
      save(); renderAll();
    });
    await morgen.press("Backspace");
    assert.ok(await p.evaluate(() => !openModal && !state.blocks.length && !state.tasks[0].geplant));
    console.log("Editorentwurf, Serie beenden, veraltete Bestätigung und einzelne Nacht OK");

    for (const ort of [".block", ".agenda__row"]) {
      const zeile = p.locator(ort + '[data-id="idee"]');
      for (const ja of [false, true]) {
        await p.evaluate(() => {
          state.blocks = [{ id: "idee", title: "Vorschlag", taskId: "tk", areaId: "a1", date: currentDayIso(),
            day: 0, start: 660, end: 750, repeat: "none", sug: true }];
          state.tasks[0].geplant = "idee"; save(); renderAll();
        });
        const vorschlag = await stand();
        await zeile.press("Enter");
        assert.equal(await p.locator(".sheet h2").textContent(), "Vorschlag");
        assert.equal(await stand(), vorschlag);
        await p.keyboard.press("Escape");
        const aktion = zeile.getByRole("button", { name: ja ? "Vorschlag übernehmen" : "Vorschlag verwerfen" });
        await aktion.press("Delete");
        assert.equal(await stand(), vorschlag);
        await aktion.press(ja ? "Space" : "Enter");
        assert.ok(await p.evaluate(ja => !openModal && (ja
          ? state.blocks.length === 1 && !state.blocks[0].sug && state.tasks[0].geplant === "idee"
          : !state.blocks.length && !state.tasks[0].geplant), ja), ort + " " + (ja ? "Übernehmen" : "Verwerfen"));
      }
    }
    assert.deepEqual(fehler, []);
    console.log("Vorschläge im Raster und in der Agenda per Tastatur öffnen, verwerfen und übernehmen OK");
  } finally { await browser.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
