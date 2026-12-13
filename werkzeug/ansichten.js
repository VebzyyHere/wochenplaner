/* Direkte Wochenansichten und alternative Zeiten. Lokale Beispieldaten,
   echte Touch-Ereignisse. Auch mit WP_ENGINE=webkit ausführbar. */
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
    await p.clock.setFixedTime(new Date("2026-12-09T10:15:00+01:00"));
    await p.goto(pathToFileURL(path.resolve(__dirname, "..", "index.html")).href + "?beispiel");
    await p.waitForFunction(() => syncSettled);
    await p.evaluate(() => {
      closeModal({ sofort: true });
      state.blocks = [{ id: "fest", title: "Belegt", date: currentDayIso(), day: 2,
        areaId: state.areas[0].id, repeat: "none", start: 660, end: 780 }];
      dayMeta("2026-12-11").frei = true;
      save(); setView("heute"); renderAll();
    });
    const daten = () => p.evaluate(() => JSON.stringify([state.blocks, state.tasks, state.areas]));
    const vorher = await daten();
    const woche = '#tabbar [data-view="plan"]';
    const aktiv = () => p.locator('#tagModus [aria-pressed="true"]').allTextContents();
    const pruefeTasten = async () => {
      const tasten = await p.locator(".zeitraum button, #tabbar button").evaluateAll(alle => alle.map(b => {
        const r = b.getBoundingClientRect();
        return r.width >= 44 && r.height >= 44 && r.left >= 0 && r.right <= innerWidth + 0.5
          && r.bottom <= innerHeight && b.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
      }));
      assert.deepEqual(tasten, Array(9).fill(true), "Alle neun Tasten sichtbar, frei und mindestens 44 × 44");
    };
    await p.tap(woche);
    await p.waitForTimeout(300);
    await pruefeTasten();
    assert.deepEqual(await aktiv(), ["3 Tage"]);
    assert.equal(await p.getAttribute("#anzeige", "aria-expanded"), "false");
    assert.match(await p.getAttribute("#anzeige", "aria-label"), /KW 50.*7\. – 13\. Dezember/);
    for (const [klick, text, n] of [["#wochenListe", "Liste", 0], ["#wochenListe", "Liste", 0],
      [woche, "Liste", 0], ['#tagModus [data-tage="3"]', "3 Tage", 3],
      ["#wochenListe", "Liste", 0], ['#tagModus [data-tage="1"]', "Tag", 1]]) {
      await p.tap(klick);
      assert.deepEqual(await aktiv(), [text]);
      assert.equal(await p.isVisible("#wochenTage"), !n);
      assert.equal(await p.isVisible("#gridWrap"), !!n);
      if (n) assert.equal(await p.locator("#grid .daycol").count(), n);
      assert.equal(await p.evaluate(() => currentDayIso()), "2026-12-09");
    }
    await p.tap("#wochenListe");
    await p.tap('#tabbar [data-view="ziele"]');
    await p.tap(woche);
    assert.deepEqual(await aktiv(), ["Liste"], "Zurück zum zuletzt gewählten Überblick");
    await p.tap("#wochenZeilen button:nth-child(3)");
    assert.deepEqual(await aktiv(), ["Tag"]);
    await p.setViewportSize({ width: 430, height: 932 });
    await p.waitForTimeout(300);
    await pruefeTasten();
    await p.tap("#wuerfelBtn");
    const idee = () => p.evaluate(() => ({
      titel: document.querySelector(".idee__titel").textContent,
      zeit: document.querySelector(".idee__wann").textContent,
      bereich: document.querySelector(".idee__meta").textContent,
      verlauf: [...ideeVerlauf]
    }));
    const wurf = await idee();
    await p.tap("#ideeZeit");
    const neu = await idee();
    assert.notEqual(wurf.zeit, neu.zeit);
    assert.doesNotMatch(neu.zeit, /Freitag/);
    assert.deepEqual(neu, { ...wurf, zeit: neu.zeit }, "Nur die Zeit ändert sich");
    await p.tap("#ideePlanen");
    assert.equal(await p.inputValue("#bTitle"), neu.titel);
    assert.ok(neu.zeit.includes(await p.inputValue("#bFrom") + "–" + await p.inputValue("#bTo")));
    assert.equal(await daten(), vorher, "Weder Würfeln noch ein Entwurf ändern den Plan");
    await p.evaluate(() => {
      closeModal({ sofort: true });
      for (let i = 9; i <= 12; i++) dayMeta("2026-12-" + String(i).padStart(2, "0")).frei = true;
      renderAll();
    });
    await p.tap("#wuerfelBtn");
    assert.ok(await p.isVisible(".idee__titel"));
    assert.ok(await p.isHidden("#ideeZeit"), "Bei einem einzigen Zeitfenster keine Scheinwahl");
    await p.tap("#ideeZu");
    await p.waitForSelector(".ideenblatt", { state: "hidden" });
    assert.ok(await p.evaluate(() => {
      const abend = { ab: 1080, min: 60 };
      return ideeStart(abend, { start: 600, end: 1140 }) === 1080
        && ideeStart(abend, { start: 600, end: 1139 }) === null;
    }), "Auch beim Zeitwechsel muss die gesamte Abendidee passen");
    await p.setViewportSize({ width: 320, height: 568 });
    await p.evaluate(() => {
      document.documentElement.style.fontSize = "150%";
      state.areas.forEach(a => { a.name = "Weiterbildung und Ehrenamt im Nachbarschaftsverein"; });
      state.tasks[0].title = "Präsentationsvorbereitungen für den Jahresrückblick";
      renderAll();
    });
    for (const [view, sel] of [["ziele", ".goal__name"], ["aufgaben", ".task__title"]]) {
      await p.tap('#tabbar [data-view="' + view + '"]');
      await p.waitForTimeout(300);
      assert.ok(await p.locator(sel).evaluateAll(zeilen => zeilen.length > 0
        && zeilen.every(el => el.scrollWidth <= el.clientWidth + 1 && el.scrollHeight <= el.clientHeight + 1)
        && document.documentElement.scrollWidth <= innerWidth), "Umbruch bei großer Schrift in " + view);
    }
    assert.deepEqual(fehler, []);
    console.log("OK Wochenansichten, Touch-Flächen, Ideenzeit und unveränderte Plandaten");
  } finally { await br.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
