// Ein Tag vom Morgen bis zum Tagesabschluss, einschließlich der Wechsel
// zwischen Tastatur, Tagesband, Agenda und Formular.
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
    const uhr = zeit => p.clock.setFixedTime(new Date("2026-08-05T" + zeit + ":00+02:00"));
    await uhr("08:00");
    await p.goto(pathToFileURL(path.resolve(__dirname, "..", "index.html")).href + "?beispiel");
    await p.waitForFunction(() => syncSettled);
    const plan = () => p.evaluate(() => JSON.stringify(state));
    const stand = await plan();
    const licht = () => p.evaluate(() => {
      aktualisiereUhr();
      const art = document.documentElement.dataset.licht;
      const bild = waldBilder.get(art + (document.documentElement.dataset.theme === "dark" ? "-dunkel" : ""));
      return [art, bild.x, waldBilder.size, $("#agenda .wald").style.getPropertyValue("--panorama").length];
    });
    const morgen = await licht();
    await uhr("10:10");
    const spaeter = await licht();
    assert.equal(spaeter[0], "morgen");
    assert.ok(spaeter[1] > morgen[1] && spaeter[2] === morgen[2] && spaeter[3] > 1000);
    assert.equal(await plan(), stand);

    // Den ersten Frame direkt im Wechsel messen. Nach Rückkehr vom
    // Playwright-Tipp kann eine sehr kurze Animation schon vorbei sein.
    assert.deepEqual(await p.evaluate(() => {
      ansichtWechseln("plan");
      const stil = getComputedStyle($("#gridWrap"));
      const start = [stil.animationName, stil.transform];
      ansichtWechseln("heute");
      return start;
    }), ["none", "none"], "Bei reduzierter Bewegung steht das Raster sofort");
    await p.tap('#tabbar [data-view="plan"]');
    const marke = p.locator(".timecol__jetzt");
    for (const zeit of ["10:10", "10:30", "11:00"]) {
      await uhr(zeit);
      await p.evaluate(() => aktualisiereUhr());
      assert.equal(await marke.textContent(), zeit);
      assert.ok(await marke.evaluate(el => {
        const r = el.getBoundingClientRect();
        return r.width >= el.scrollWidth && [...document.querySelectorAll(".timecol__mark:not([hidden])")]
          .every(m => m.getBoundingClientRect().bottom <= r.top || m.getBoundingClientRect().top >= r.bottom);
      }), "Uhr verdeckt keine Stundenmarke bei " + zeit);
    }
    assert.equal((await licht())[0], "morgen", "Am 5. August reicht das Morgenlicht in Pforzheim bis nach elf");
    await p.evaluate(() => { SeeOrt.setzen(null); himmelGeaendert(); });
    assert.equal((await licht())[0], "mittag");
    await p.tap('#tagModus [data-tage="3"]');
    await p.locator('#daySwitch [aria-pressed=true]').press("ArrowRight");
    const tage = () => p.evaluate(() => [currentDayIso(), document.activeElement.dataset.tag]);
    assert.deepEqual(await tage(), ["2026-08-05", "2026-08-06"], "Im Band wandert nur der Fokus");
    await p.keyboard.press("Enter");
    assert.equal((await tage())[0], "2026-08-06");
    await p.tap('#tabbar [data-view="heute"]');
    await p.locator("#anzeige").press("ArrowLeft");
    assert.equal((await tage())[0], "2026-08-05", "Heute wechselt einen Tag, selbst nach der Dreitagesansicht");
    assert.equal(await p.evaluate(() => {
      for (const key of ["n", "t", "ArrowRight"]) {
        const e = new KeyboardEvent("keydown", { key, ctrlKey: true, bubbles: true, cancelable: true });
        if (!document.body.dispatchEvent(e) || openModal || currentDayIso() !== "2026-08-05") return false;
      }
      return true;
    }), true, "Browserkürzel bleiben frei");
    await p.keyboard.press("n");
    assert.ok(await p.isVisible("#alsAufgabe"), "N öffnet dasselbe Formular wie das Plus");
    await p.keyboard.press("Escape");
    console.log("Lichtverlauf, Uhr und Navigation OK");

    const felder = () => p.evaluate(() => [$("#bDatum").value, $("#bFrom").value, $("#bTo").value]);
    const zeile = p.locator("#agendaZeit");
    const von = await zeile.locator(".num").textContent();
    await zeile.tap();
    const daten = await felder();
    assert.equal(daten[0], "2026-08-05");
    assert.ok(von.startsWith(daten[1]));
    assert.equal(await p.evaluate(() => parseTime($("#bTo").value) - parseTime($("#bFrom").value)), 60);
    await p.keyboard.press("Escape");
    assert.equal(await plan(), stand, "Ein Entwurf belegt keine Zeit");
    await p.evaluate(() => {
      const fremd = state.areas.find(a => !bereichImPlan(a.id));
      state.settings.sleep.on = false;
      state.settings.dayEnd = 16;
      const b = { date: currentDayIso(), day: selectedDayIdx, repeat: "none", title: "Test" };
      state.blocks = [
        { ...b, id: "frueh", areaId: "a1", start: 660, end: 720 },
        { ...b, id: "fremd", areaId: fremd.id, start: 720, end: 840 },
        { ...b, id: "angebot", areaId: "a1", sug: true, start: 890, end: 960 }
      ];
      renderAll();
    });
    const kurz = await zeile.locator(".num").textContent();
    await zeile.tap();
    const [tag, start, ende] = await felder();
    assert.equal(tag, "2026-08-05");
    assert.equal(start + "–" + ende, kurz, "Ein kurzes freies Fenster bleibt vollständig erhalten");
    assert.ok(start >= "14:00" && ende <= "14:50", "Fremder Plan und Vorschlag belegen Zeit");
    await p.keyboard.press("Escape");
    await p.evaluate(() => { dayMeta(currentDayIso()).frei = true; });
    await zeile.tap();
    assert.equal(await p.locator("#agendaZeit, #bTitle").count(), 0, "Veraltete Zeit nach Sperre gesperrt");
    console.log("Freies Zeitfenster, Entwurf, Fremdplan, Sperre und erneute Prüfung OK");

    await uhr("22:30");
    await p.reload();
    await p.waitForFunction(() => syncSettled);
    assert.equal((await licht())[0], "nacht");
    await p.locator(".abschlussrow__title").first().tap();
    const aktion = p.locator('[data-abschluss="schieben"]').first();
    await aktion.focus();
    await uhr("22:31");
    await p.evaluate(() => aktualisiereUhr());
    assert.ok(await aktion.isVisible() && await aktion.evaluate(el => el === document.activeElement));
    assert.equal(await p.locator(".timecol__jetzt").count(), 0, "Keine Marke außerhalb der Rasterzeit");
    await p.evaluate(() => ritualSheet());
    for (let i = 1; i <= 3; i++) {
      if (i > 1) await p.tap(".sheet__foot .btn--primary");
      assert.equal(await p.textContent(".steps__lab"), "Schritt " + i + " von 3");
      assert.ok(await p.evaluate(() => {
        const s = document.querySelector(".sheet");
        return document.getElementById(s.getAttribute("aria-labelledby")) === s.querySelector("h2");
      }));
    }
    assert.deepEqual(fehler, []);
    console.log("Tagesabschluss behält Fokus, alle Schritte des Wochenstarts haben einen Namen.");
  } finally { await browser.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
