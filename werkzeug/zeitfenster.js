// Sichtbare Wege von 1.81 an einem Mittwoch, ohne Konto und mit isolierten Daten.
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const path = require("node:path");
const { chromium, webkit } = require("playwright");

(async () => {
  const br = process.env.WP_ENGINE === "webkit" ? await webkit.launch() :
    await chromium.launch({ executablePath: process.env.WP_CHROMIUM });
  try {
    const p = await br.newPage({ viewport: { width: 390, height: 844 }, isMobile: true,
      hasTouch: true, timezoneId: "Europe/Berlin", reducedMotion: "reduce" });
    p.setDefaultTimeout(5000);
    const fehler = [];
    p.on("pageerror", e => fehler.push(e.message));
    const uhr = zeit => p.clock.setFixedTime(new Date("2026-08-05T" + zeit + ":00+02:00"));
    const laden = async zeit => {
      await uhr(zeit);
      await p.goto(pathToFileURL(path.resolve(__dirname, "..", "index.html")).href + "?beispiel");
      await p.waitForFunction(() => syncSettled);
    };
    const plan = () => p.evaluate(() => JSON.stringify(state));
    const tab = v => p.tap("#tabbar [data-view=" + v + "]");
    await laden("16:29");
    await p.tap("#agendaHero");
    await p.tap('[data-klang="regen"]');
    assert.ok(await p.evaluate(() => {
      const see = $(".fokus__see");
      return see.style.getPropertyValue("--panorama") === $("#agenda .wald").style.getPropertyValue("--panorama") &&
        see.clientWidth > 100 && getComputedStyle(see.querySelector("i")).display === "block" &&
        getComputedStyle(see.querySelector("i")).animationName === "none";
    }));
    await p.keyboard.press("Escape");
    await p.setViewportSize({ width: 320, height: 568 });
    await p.evaluate(() => {
      state.settings.heimOrt = "heim";
      state.orte = [{ id: "heim", name: "Zuhause" }, { id: "arbeit", name: "Büro" },
        { id: "praxis", name: "Zahnarztpraxis am Hauptbahnhof" }];
      state.wege = { [wegKey("arbeit", "praxis")]: 20, [wegKey("heim", "praxis")]: 45 };
      for (const b of state.blocks) {
        if (b.title === "Büro") b.ortId = "arbeit";
        if (b.title === "Zahnarzt") b.ortId = "praxis";
      }
      renderAll();
    });
    for (const zeit of ["16:29", "16:31", "16:40"]) {
      await uhr(zeit);
      await p.evaluate(() => aktualisiereUhr());
      assert.equal(await p.innerText(".abfahrt"), zeit === "16:40" ? "Jetzt los" : "16:40 los");
      assert.ok(await p.evaluate(() => $(".abfahrt").parentElement.scrollWidth <= $(".abfahrt").parentElement.clientWidth + 1));
    }
    assert.deepEqual(await p.evaluate(() => {
      const b = state.blocks.find(b => b.title === "Zahnarzt");
      const f = (von, nach) => abfahrtText({ ...b, start: 10 }, von, nach, false, 0);
      return [f("arbeit", "praxis").includes("Vortag 23:50"), f("arbeit", "arbeit"), f(null, "praxis"),
        reiseOrt({ ort: "Freitext", areaId: "a1" })];
    }), [true, "", "", null]);

    await uhr("18:30");
    await p.reload();
    await p.waitForFunction(() => syncSettled);
    const anzahl = await p.evaluate(() => sugBlockeDieserWoche().length);
    assert.equal(await p.innerText(".sugbar__accept"), "Alle " + anzahl + " übernehmen");
    await p.tap(".sugbar__accept");
    assert.equal(await p.evaluate(() => sugBlockeDieserWoche().length), 0);
    await p.tap("#toasts .toast__act");
    assert.equal(await p.evaluate(() => sugBlockeDieserWoche().length), anzahl);
    await tab("plan");
    await p.tap("#zurUhr");
    await p.waitForFunction(() => $("#zurUhr").hidden);
    assert.ok(await p.evaluate(() => {
      const r = $(".timecol__jetzt").getBoundingClientRect();
      return r.top >= $(".dayhead").getBoundingClientRect().bottom && r.bottom <= $("#sugBar").getBoundingClientRect().top + 1;
    }));
    await p.tap("#loseSchalter");
    assert.ok(await p.isVisible("#looseBand"));
    assert.ok(!await p.isVisible("#gridWrap"));
    await p.tap("#loseSchalter");
    assert.ok(await p.isVisible("#gridWrap"));
    await tab("ziele");
    await p.locator(".zielDetails summary").first().tap();
    const termin = p.locator(".zielDetails button").first();
    assert.match(await termin.textContent(), /Di 14:00/);
    await termin.tap();
    assert.match(await p.innerText(".zielLicht"), /Vorlesung/);
    await p.setViewportSize({ width: 390, height: 844 });
    await tab("heute");
    await p.evaluate(() => {
      selectedDayIdx = 2;
      state = freshState(); migrate(state);
      state.profile.name = "Sunny";
      state.settings.dayEnd = 20;
      state.blocks = [{ id: "d", title: "Abendessen", date: currentDayIso(), day: 2, repeat: "none",
        areaId: "a7", start: 1155, end: 1195 }];
      state.tasks = [30, 20, 20].map((dauer, i) => ({ id: "t" + i, title: "Aufgabe " + i,
        dauer, areaId: "a7", done: false, ...(i === 1 ? { geplant: "d" } : {}) }));
      save(); renderAll();
    });
    const stand = await plan();
    assert.match(await p.innerText("#agendaZeit"), /25 min/);
    for (const abbrechen of [true, false]) {
      await p.tap("#agendaZeit");
      await p.tap("#passtAufgabe");
      assert.equal(await p.inputValue("#bTitle"), "Aufgabe 2");
      assert.equal(await p.locator(".zeitSchritte button:disabled").count(), 4);
      if (abbrechen) {
        await p.tap("#passtAufgabe");
        assert.ok(await p.locator(".zeitSchritte button").last().isEnabled());
        await p.tap("#passtAufgabe");
      }
      assert.equal(await p.inputValue("#bTo"), "19:05");
      if (abbrechen) {
        await p.keyboard.press("Escape");
        assert.equal(await plan(), stand);
      } else {
        await p.tap(".sheet__foot--eintrag .btn--primary");
        assert.ok(await p.evaluate(() => state.blocks.length === 2 &&
          state.blocks[1].taskId === "t2" && state.tasks[2].geplant === state.blocks[1].id));
      }
    }
    await uhr("20:30");
    await p.evaluate(() => {
      state.settings.dayEnd = 22;
      state.blocks = ["Lesen", "Gitarre"].map(title => ({ id: title, title, areaId: "a4", day: 2,
        date: currentDayIso(), repeat: "none", start: 1020, end: 1080, dauer: 60, grob: true, teil: "ab" }));
      renderAll();
    });
    assert.equal(await p.evaluate(() => {
      const tag = { i: 2, key: currentDayIso(), d: new Date() };
      const a = state.blocks;
      state.blocks = [a[0]];
      state.tasks = [{ id: "kurz", title: "Kurz", areaId: "a7", dauer: 15 }];
      const angebot = fensterAufgabe({ tag, fenster: { start: 1245, end: 1320 } });
      state.blocks = a;
      return angebot;
    }), null, "Die Pause nach der Aufgabe muss noch Platz für das flexible Ziel lassen");
    const gitarre = await p.evaluate(() => { const b = state.blocks.pop(); renderAll(); return b; });
    await p.tap("#agendaZeit");
    assert.equal(await p.inputValue("#bTo"), "21:00", "15 min statt einer Stunde");
    await p.keyboard.press("Escape");
    await p.evaluate(b => { state.blocks.push(b); renderAll(); }, gitarre);
    assert.match(await p.innerText("#flexZeit"), /fehlen 45 min/);
    await p.tap("#flexZeit");
    assert.equal(await p.locator(".flexPlan").count(), 2);
    await p.locator(".flexPlan button").first().tap();
    assert.ok(await p.isVisible("#bTitle"));
    assert.deepEqual(fehler, []);
    console.log("Fokus, Wege, Vorschläge, Zeitmarke, Ziele und freie Fenster OK");
  } finally { await br.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
