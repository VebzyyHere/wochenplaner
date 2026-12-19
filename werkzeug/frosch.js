// Der Frosch zeigt denselben Schwerpunkt in Heute, Liste und Raster.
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
    const fehler = [];
    p.on("pageerror", e => fehler.push(e.message));
    p.setDefaultTimeout(6000);
    await p.clock.setFixedTime(new Date("2026-12-14T09:00:00+01:00"));
    await p.goto(pathToFileURL(path.resolve(__dirname,"..","index.html")).href + "?beispiel");
    await p.waitForFunction(() => syncSettled);
    const schritt = p.locator("#tkSchrittHint");
    const frosch = p.locator("#agendaFrog");
    const sprung = p.locator(".jubel--frosch");
    const titel = "Präsentation vorbereiten";
    assert.equal(await frosch.locator(".seeFrosch").getAttribute("aria-hidden"),"true");
    assert.equal(await p.textContent("#taskList .task__title"),titel);
    await frosch.tap();
    assert.equal(await p.inputValue("#tkTitle"),titel);
    assert.match(await schritt.innerText(),/Frosch/);
    await p.tap("#tkFrog");
    assert.doesNotMatch(await schritt.innerText(),/Frosch/);
    await p.keyboard.press("Escape");
    await p.tap("#tabbar [data-view=aufgaben]");
    const haken = p.locator("#taskList .task__check").first();
    await haken.tap();
    assert.ok(await sprung.isVisible());
    assert.equal(await sprung.evaluate(el => getComputedStyle(el).pointerEvents),"none");
    assert.ok(await p.evaluate(() => {
      const t = state.tasks.find(t => t.frog);
      const b = aufgabenBlock(t);
      return t.done && istErledigt(b,b.date);
    }));
    await sprung.waitFor({state:"detached"});
    await p.tap("#tabbar [data-view=heute]");
    assert.match(await frosch.innerText(),/Schwerpunkt wählen/);
    await frosch.tap();
    await p.tap(".tasks__toggle");
    const erledigt = p.locator(".task.is-done").filter({hasText:titel});
    await erledigt.locator(".task__check").tap();
    assert.equal(await sprung.count(),0, "Rücknahme ohne Hüpfer");
    await p.emulateMedia({reducedMotion:"reduce"});
    await haken.tap();
    assert.equal(await sprung.count(),0);
    if (!await erledigt.isVisible()) await p.tap(".tasks__toggle");
    await erledigt.locator(".task__check").tap();
    await p.emulateMedia({reducedMotion:"no-preference"});
    await p.evaluate(() => { dayMeta(iso(new Date())).energy="low"; renderAll(); });
    await haken.tap();
    assert.equal(await sprung.count(),0);
    await p.tap("#tabbar [data-view=heute]");
    assert.ok(await frosch.locator(".froschRuhe").isVisible());

    // Ein Wechsel lässt die Markierung auf dem alten Termin verschwinden.
    await p.reload();
    await p.waitForFunction(() => syncSettled);
    await p.tap("#tabbar [data-view=aufgaben]");
    await p.locator(".task__body").filter({hasText:"Hausarbeit Kapitel 2"}).tap();
    await p.tap("#tkFrog");
    await p.getByRole("button",{name:"Speichern",exact:true}).tap();
    assert.deepEqual(await p.evaluate(() => {
      const titel = state.tasks.filter(t => t.frog).map(t => t.title);
      return [titel, state.blocks.filter(istSchwerpunkt).map(b => b.title)];
    }),[["Hausarbeit Kapitel 2"],["Hausarbeit Kapitel 2"]]);
    const alt = p.locator(".task").filter({hasText:titel});
    assert.ok(await p.evaluate(() => !aufgabenBlock(state.tasks.find(t => t.id === "bsp-t1")).frog));
    await alt.locator(".task__check").tap();
    await p.tap(".tasks__toggle");
    await p.getByRole("button",{name:"Erledigte weg"}).tap();
    await p.setViewportSize({width:1366,height:900});
    await p.waitForFunction(() => document.querySelectorAll("#grid .daycol").length === 7);
    assert.deepEqual(await p.evaluate(() => {
      const b = aufgabenBlock(state.tasks.find(t => t.frog));
      return [...document.querySelectorAll("#grid .block.is-frog")].map(el => el.dataset.id === b.id);
    }),[true],"Nach dem Aufräumen trägt nur die neue Aufgabe den Punkt im Raster");
    await p.setViewportSize({width:390,height:844});
    await p.tap("#tabbar [data-view=heute]");
    await p.setViewportSize({width:320,height:568});
    await p.evaluate(() => {
      const t = state.tasks.find(t => t.frog);
      t.title = "Frühlingsfest ".repeat(9);
      t.schritt = "Termin und Einkaufsliste klären";
      renderAll();
    });
    assert.ok(await frosch.evaluate(el => el.scrollWidth <= el.clientWidth + 1 &&
      el.querySelector(".agenda__frogtext").getBoundingClientRect().left >
      el.querySelector(".schwerpunktIcon").getBoundingClientRect().right));
    await frosch.tap();
    assert.equal(await p.inputValue("#tkSchritt"),"Termin und Einkaufsliste klären");
    await p.keyboard.press("Escape");
    const nachtId = await p.evaluate(() => {
      const t = state.tasks.find(t => t.frog), b = aufgabenBlock(t);
      b.start = 1320; b.end = 1440; b.day = 0;
      b.date = b.since = "2026-12-14";
      delete b.sug;
      const teil = zweiterNachtteil(b,360);
      state.blocks.push(teil);
      return istSchwerpunkt(teil) && istSchwerpunkt(b) && teil.id;
    });
    assert.ok(nachtId,"Beide Nachthälften zeigen denselben Schwerpunkt");
    await p.clock.setFixedTime(new Date("2026-12-15T07:00:00+01:00"));
    await p.evaluate(() => aktualisiereUhr());
    await p.tap("#frueherOffen summary");
    await p.tap('#frueherOffen [data-abschluss="ab"][data-id="'+nachtId+'"]');
    assert.ok(await sprung.isVisible());
    assert.ok(await p.evaluate(() => state.tasks.find(t => t.frog).done));
    assert.deepEqual(fehler,[]);
    console.log("Frosch, Schwerpunktwechsel, Haken, ruhige Variante und schmale Ansicht OK");
  } finally { await br.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
