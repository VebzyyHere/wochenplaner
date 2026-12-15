// Eine tägliche Serie von Montag bis Freitag. Alte Einzelhaken, neue Haken
// aus dem Fokus, Änderungen im Editor und die Wochenübersicht greifen ineinander.
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const path = require("node:path");
const { chromium, webkit } = require("playwright");

(async () => {
  const browser = process.env.WP_ENGINE === "webkit" ? await webkit.launch() :
    await chromium.launch({ executablePath: process.env.WP_CHROMIUM });
  try {
    const p = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true,
      hasTouch: true, timezoneId: "Europe/Berlin", reducedMotion: "reduce" });
    const fehler = [];
    p.on("pageerror", e => fehler.push(e.message));
    p.setDefaultTimeout(5000);
    await p.clock.setFixedTime(new Date("2026-12-09T08:30:00+01:00"));
    await p.goto(pathToFileURL(path.resolve(__dirname, "..", "index.html")).href + "?beispiel");
    await p.waitForFunction(() => syncSettled);
    await p.evaluate(() => {
      state = freshState();
      state.blocks = [{ id: "A", title: "Lernen", areaId: "a1", day: 0, date: "2026-12-07",
        since: "2026-12-07", bis: "2026-12-11", start: 480, end: 540, repeat: "tage:1",
        schritte: [{ t: "Wiederholen", ok: "2026-12-07" }] }];
      migrate(state); save(); renderAll();
    });
    const offen = () => p.evaluate(() => wochenMehr().offen.map(o => o.key.slice(-2)));
    assert.deepEqual(await offen(), ["08", "09", "10", "11"]);
    await p.tap("#agendaHero");
    await p.tap("#fokusSchritte input");
    await p.keyboard.press("Escape");
    assert.deepEqual(await offen(), ["08", "10", "11"], "Mittwoch verändert den Montag nicht");
    const bearbeiten = tag => p.evaluate(t => editBlock("A", "2026-12-" + t), tag);
    const speichern = () => p.tap(".sheet__foot--eintrag .btn--primary");
    await bearbeiten("08");
    await p.tap("#bSchritte input");
    await speichern();
    assert.deepEqual(await offen(), ["10", "11"]);
    await p.evaluate(() => {
      state = JSON.parse(JSON.stringify(state));
      migrate(state); migrate(state);
      state = mergeStates(state, JSON.parse(lastSavedJson));
      renderAll();
    });
    assert.deepEqual(await offen(), ["10", "11"], "Erneutes Laden und Zusammenführen behalten alle Tage");
    await bearbeiten("07");
    assert.ok(await p.isChecked("#bSchritte input"));
    await p.tap("#bSchritte input");
    await speichern();
    assert.deepEqual(await offen(), ["07", "10", "11"]);
    await p.evaluate(() => undoLast());
    assert.deepEqual(await offen(), ["10", "11"], "Rückgängig stellt die alte Checkliste wieder her");
    await bearbeiten("08");
    await p.selectOption("#bUmfang", "ab");
    await p.fill("#bTitle", "Üben");
    await speichern();
    assert.deepEqual(await offen(), ["10", "11"]);
    assert.deepEqual(await p.evaluate(() => state.blocks.map(b => ["07", "08", "09"].map(t =>
      schrittOk(b, b.schritte[0], "2026-12-" + t)))), [[true, false, false], [false, true, true]]);
    await p.evaluate(() => editBlock(state.blocks[1].id, "2026-12-09"));
    await p.selectOption("#bUmfang", "einzeln");
    await speichern();
    assert.deepEqual(await offen(), ["10", "11"]);
    assert.deepEqual(await p.evaluate(() => state.blocks.at(-1).schritte), [{ t: "Wiederholen", ok: true }]);
    // Die Geräte starten mit derselben Serie und ändern offline verschiedene Tage.
    assert.deepEqual(await p.evaluate(() => {
      const basis = freshState();
      basis.blocks = [{ id: "s", title: "Lernen", areaId: "a1", repeat: "tage:1", day: 0,
        date: "2026-12-07", since: "2026-12-07", start: 480, end: 540, schritte: [{ t: "Üben" }] }];
      const setzen = (s, tag, an) => {
        state = structuredClone(s);
        migrate(state);
        lastSnap = snapshot(state);
        schrittSetzen(state.blocks[0], state.blocks[0].schritte[0], tag, an);
        save();
        return JSON.parse(lastSavedJson);
      };
      const mo = "2026-12-07", di = "2026-12-08";
      const a = setzen(basis, mo, true), b = setzen(basis, di, true);
      const beide = mergeStates(a, b);
      migrate(beide);
      const entfernt = setzen(beide, mo, false);
      const tage = s => schrittTage(s.blocks[0].schritte[0]).sort();
      return [tage(beide), tage(mergeStates(b, a)), tage(mergeStates(beide, entfernt)), tage(mergeStates(entfernt, a))];
    }), [["2026-12-07", "2026-12-08"], ["2026-12-07", "2026-12-08"], ["2026-12-08"], ["2026-12-08"]]);
    assert.deepEqual(fehler, []);
    console.log("Seriencheckliste je Tag in Fokus, Editor, Wochenübersicht, Rückgängig, Teilung und Einzeltermin OK");
  } finally { await browser.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
