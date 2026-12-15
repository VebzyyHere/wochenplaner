// Lokale Beispielwoche. Reines Blättern muss Daten und ausgewählte Woche erhalten.
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const path = require("node:path");
const { chromium, webkit } = require("playwright");

(async () => {
  const br = process.env.WP_ENGINE === "webkit" ? await webkit.launch() :
    await chromium.launch({ executablePath: process.env.WP_CHROMIUM });
  try {
    const fehler = [];
    for (const width of [390, 1101, 1440]) {
      const mobil = width === 390;
      const p = await br.newPage({ viewport: { width, height: mobil ? 844 : 940 },
        hasTouch: mobil, isMobile: mobil, timezoneId: "Europe/Berlin", reducedMotion: "reduce" });
      p.setDefaultTimeout(4500);
      p.on("pageerror", e => fehler.push(e.message));
      const klick = sel => mobil ? p.tap(sel) : p.click(sel);
      const zeit = t => p.clock.setFixedTime(new Date("2026-08-05T" + t + ":00+02:00"));
      await zeit("17:15");
      await p.goto(pathToFileURL(path.resolve(__dirname, "..", "index.html")).href + "?beispiel");
      await p.waitForFunction(() => syncSettled);
      const daten = () => p.evaluate(() => JSON.stringify([state, iso(mondayOf(anchor)), selectedDayIdx]));
      const vor = await daten();
      assert.equal(await p.locator(".wald [data-stand], .wald .agenda__fort").count(), 0);
      assert.equal(await p.getAttribute(".agenda__geplant", "data-stand"), "Heute · 0 von 3 erledigt");
      assert.match(await p.innerText(".schwerpunktTermin"), /Do.*13:30/);
      if (mobil) await klick("#anzeige");
      assert.ok(await p.isVisible("#weekLabel .weeknav__icon"));
      assert.deepEqual(await p.locator("#langkopf .weeknav button").evaluateAll(bs => bs.map(b => b.id)),
        ["prevWeek", "weekLabel", "nextWeek"], "Nur ein Kalenderzugang zwischen den Pfeilen");
      await klick("#weekLabel");
      assert.equal(await p.getAttribute("#wocheBtn", "aria-pressed"), "true");
      assert.ok(await p.isDisabled("#kalenderHeute"));
      const dialog = await p.locator(".sheet.kalender").elementHandle();
      await klick("#gesichtUmschalter button:text-is('Belegt')");
      assert.match(await p.innerText("#wochenRest"), /Rest der Woche/);
      await klick("#gesichtUmschalter button:text-is('Frei')");
      await klick("#monthBtn");
      assert.ok(await dialog.evaluate(el => el.isConnected && el.getAttribute("aria-labelledby") === "monatTitel"));
      assert.equal(await p.locator("#monatFuss, #wochenRest").count(), 0);
      assert.equal(await p.getAttribute(".monatweek[aria-current]", "data-monday"), "2026-08-03");
      await klick("#monatNext");
      await klick("#monatPrev");
      assert.equal(await p.getAttribute(".monatweek[aria-current]", "data-monday"), "2026-08-03");
      await klick('.monatweek[aria-current]');
      assert.ok(await p.isDisabled("#kalenderHeute"), "Gewählte laufende KW bleibt heute");
      assert.equal(await p.getAttribute(".freizeitrow.is-heute", "data-date"), "2026-08-05");
      await klick("#gesichtUmschalter button:text-is('Belegt')");
      assert.ok(await p.isVisible("#wochenRest"));
      assert.equal(await p.getAttribute(".wochenzeile.is-heute", "data-date"), "2026-08-05");
      await klick("#gesichtUmschalter button:text-is('Frei')");
      await klick("#monthBtn");
      await klick('.monatweek[data-monday="2026-08-10"]');
      assert.equal(await p.innerText("#kwPlanen"), "KW 33 planen");
      await klick("#freizeitPrev");
      assert.equal(await p.isVisible("#kwPlanen"), false);
      await klick(".kalenderWahl [aria-pressed=false]");
      await klick("#monatNext");
      await klick('.monatweek[data-monday="2026-08-31"]');
      await klick("#monthBtn");
      assert.equal(await p.textContent("#monatTitel"), "September 2026");
      assert.equal(await p.getAttribute(".monatweek[aria-current]", "data-monday"), "2026-08-31");
      await klick("#wocheBtn");
      assert.ok(await dialog.evaluate(el => el.isConnected && el.getAttribute("aria-labelledby") === "freizeitTitel"));
      await klick("#kalenderHeute");
      assert.equal(await p.textContent("#freizeitTitel"), "KW 32 3.–9. August 2026");
      await p.keyboard.press("Escape");
      assert.equal(await daten(), vor, "Blättern und Umschalten bleiben ohne Nebenwirkungen");
      if (mobil) await klick("#anzeige");
      {
        await klick("#sucheAuf");
        await p.fill("#suchfeld", "Festival");
        assert.equal(await p.locator(".suchzeile").count(), 0);
        assert.doesNotMatch(await p.innerText("#suchListe"), /Wähle/);
        await p.selectOption("#suchPlan", { index: 1 });
        assert.ok(await p.locator(".suchzeile").count() > 0);
        await p.selectOption("#suchPlan", { index: 0 });
        await klick('#suchArt [data-art="1"]');
        await p.fill("#suchfeld", "Zahnarzt");
        await klick(".suchzeile");
        await p.waitForSelector("#bTitle");
        await p.keyboard.press("Escape");
        await p.waitForSelector("#suchfeld");
        assert.equal(await p.inputValue("#suchfeld"), "Zahnarzt");
        assert.equal(await p.getAttribute('#suchArt [data-art="1"]', "aria-pressed"), "true");
        await p.waitForTimeout(120);
        assert.ok(await p.locator(".suchzeile:focus").count(), "Fokus bleibt nach dem Öffnen auf dem Treffer");
        await klick("#sucheZu");
        assert.equal(await daten(), vor);
      }
      if (mobil) {
        await klick("#tabbar [data-view=plan]");
        await klick("#wochenListe");
        const mi = await p.innerText("#wochenZeilen button:nth-child(3)");
        assert.match(mi, /3 h 5 min übrig/);
        assert.match(mi, /17:55–22:00/);
        assert.match(mi, /1 h flexibel/);
        await klick('#tagModus [data-tage="3"]');
        assert.ok(await p.isVisible("#loseSchalter"));
        assert.equal(await p.isVisible("#looseBand"), false);
        await klick("#loseSchalter");
        assert.ok(await p.isVisible("#looseBand"));
        await klick("#loseSchalter");
      }
      for (const [t, imTermin] of [["17:15", true], ["16:50", false], ["10:10", true]]) {
        await zeit(t);
        const info = await p.evaluate(() => {
          verschiebeJetztLinie();
          const linie = document.querySelector(".now"), stil = getComputedStyle(linie);
          return [linie.classList.contains("imTermin"), stil.pointerEvents, stil.backgroundImage, stil.borderTopWidth];
        });
        assert.equal(info[0], imTermin, t);
        assert.equal(info[1], "none");
        if (imTermin) {
          assert.match(info[2], /gradient/);
          assert.equal(info[3], "0px");
        } else assert.equal(info[3], "2px");
      }
      // In einen anderen Plan wechseln und die Auswahl beim Zurückgehen behalten.
      await zeit("17:15");
      await klick("#sucheAuf");
      await p.fill("#suchfeld", "Festival");
      await p.selectOption("#suchPlan", { index: 1 });
      const festival = await p.inputValue("#suchPlan");
      await klick(".suchzeile");
      await p.waitForSelector("#bTitle");
      await p.keyboard.press("Escape");
      await p.waitForSelector(".suchzeile:focus");
      assert.equal(await p.inputValue("#suchPlan"), festival);
      assert.equal(await p.inputValue("#suchfeld"), "Festival");
      await p.selectOption("#suchPlan", { index: 0 });
      await p.fill("#suchfeld", "Kaffeerezept");
      await klick(".suchzeile");
      await klick('.sheet button:text-is("Ändern")');
      await p.waitForSelector("#bTitle");
      await p.keyboard.press("Escape");
      await p.waitForSelector(".suchzeile:focus");
      assert.equal(await p.inputValue("#suchfeld"), "Kaffeerezept");
      await klick("#sucheZu");
      if (!mobil) {
        await p.evaluate(() => { state.areas.forEach(a => a.plan.goal = 35); renderAll(); });
        const anzahl = await p.evaluate(() => state.blocks.length);
        await klick("#weekLabel");
        await klick("#monthBtn");
        await klick('.monatweek[data-monday="2026-08-10"]');
        await klick("#kwPlanen");
        await p.waitForSelector("#wAmpel");
        await p.waitForTimeout(550);
        await p.keyboard.press("Escape");
        assert.deepEqual(await p.evaluate(() => [
          iso(mondayOf(anchor)), document.querySelector(".daycol").dataset.date,
          document.querySelector("#weekLabel .weeknav__kw").textContent,
          sugBlockeDieserWoche().length, document.body.dataset.sugbar, state.blocks.length
        ]), ["2026-08-10", "2026-08-10", "KW 33", 0, "0", anzahl], "Abbruch zeigt dieselbe Woche wie die Aktionen");
      }
      await p.evaluate(() => { anchor = new Date(); selectedDayIdx = 2; renderAll(); setView("heute"); });
      await klick("#agenda .agenda__check");
      if (mobil) await klick("#anzeige");
      await klick("#weekLabel");
      assert.doesNotMatch(await p.innerText("#freizeitListe"), /Gitarre üben offen/);
      assert.match(await p.innerText("#freizeitListe"), /Freizeit & Pausen vorgeschlagen/);
      await p.keyboard.press("Escape");
      if (width === 1440) {
        // Zweiter Plan mit eigenem Vorschlag. Das Neuzeichnen liest wie
        // nach einem Planwechsel in einem zweiten Tab den gespeicherten Plan.
        await p.evaluate(() => {
          const fremd = state.areas.find(a => planVon(a) === plaene()[1].id);
          const muster = state.blocks.find(b => b.sug);
          state.blocks.push({ ...muster, id: "vorwoche", title: "Test", date: "2026-07-29", day: 2,
            grob: false, sug: false, start: 600, end: 630, repeat: "none" });
          state.blocks.push({ ...muster, id: "zweiter-plan", areaId: fremd.id, title: "Plan B" });
        });
        for (const aktion of ["Alle abhaken", "verwerfen", "übernehmen", "Trotzdem verteilen"]) {
          await p.evaluate(aktion => {
            planMerken(null); renderAll();
            if (aktion === "Trotzdem verteilen") verteilenMitGate(() => buildSuggestions());
            else ritualSheet();
          }, aktion);
          if (aktion === "Alle abhaken") await p.waitForSelector(".hakenkopf button");
          else if (aktion !== "Trotzdem verteilen") {
            await klick('.sheet button:text-is("Weiter")');
            await klick('.sheet button:text-is("Weiter")');
          } else await p.waitForSelector("#wAmpel");
          await p.evaluate(() => { planMerken(plaene()[1].id); renderAll(); });
          const b = await daten();
          await klick('.sheet button:has-text("' + aktion + '")');
          assert.equal(await daten(), b, "Veralteter Auftrag darf Plan B nicht ändern");
          assert.equal(await p.isVisible(".sheet"), false);
          assert.match(await p.innerText("#toasts"), /Auswahl hat sich geändert/);
        }
      }
      if (width === 1101) {
        await p.keyboard.press("m");
        await p.waitForSelector("#monatGrid");
        await klick("#wocheBtn");
        await klick(".freizeitrow[data-date='2026-08-09']");
        assert.equal(await p.evaluate(() => currentDayIso()), "2026-08-09");
        await p.keyboard.press("w");
        await p.waitForSelector("#freizeitListe");
        await klick("#monthBtn");
        for (let n = 0; n < 4; n++) await klick("#monatNext");
        await klick(".monatweek[data-monday='2026-12-28']");
        assert.equal(await p.textContent("#freizeitTitel"), "KW 53 28.12.2026 – 3.1.2027");
        await klick("#monthBtn");
        assert.equal(await p.textContent("#monatTitel"), "Dezember 2026");
        await klick("#monatNext");
        await klick(".monatcell[data-date='2027-01-02']");
        assert.equal(await p.evaluate(() => currentDayIso()), "2027-01-02");
        await p.keyboard.press("m");
        assert.equal(await p.textContent("#monatTitel"), "Januar 2027");
        await p.keyboard.press("Escape");
        await p.clock.setFixedTime(new Date("2026-08-09T23:59:00+02:00"));
        await p.evaluate(() => aktualisiereUhr());
        await klick("#weekLabel");
        await klick("#freizeitNext");
        const sonntag = await daten();
        assert.ok(await p.isVisible("#kwPlanen"));
        await p.clock.setFixedTime(new Date("2026-08-10T00:01:00+02:00"));
        await klick("#kwPlanen");
        assert.ok(await p.isHidden("#kwPlanen") && await p.isDisabled("#kalenderHeute"));
        assert.equal(await daten(), sonntag, "Über Nacht angelaufene Woche wird nicht automatisch verplant");
        await klick(".freizeitrow[data-date='2026-08-12']");
        await p.evaluate(() => aktualisiereUhr());
        assert.equal(await p.evaluate(() => currentDayIso()), "2026-08-12");
      }
      await p.close();
    }
    // Die letzte Feiertagszeile muss auch über dem festen Dialogfuß lesbar sein.
    const klein = await br.newPage({ viewport: { width: 320, height: 568 }, isMobile: true,
      hasTouch: true, timezoneId: "Europe/Berlin", reducedMotion: "reduce" });
    klein.on("pageerror", e => fehler.push(e.message));
    await klein.clock.setFixedTime(new Date("2026-12-15T16:45:00+01:00"));
    await klein.goto(pathToFileURL(path.resolve(__dirname, "..", "index.html")).href + "?beispiel");
    await klein.waitForFunction(() => syncSettled);
    await klein.evaluate(() => document.fonts.ready);
    for (const id of ["#anzeige", "#weekLabel", "#monthBtn"]) await klein.tap(id);
    await klein.locator(".sheet.kalender").evaluate(el => { el.scrollTop = el.scrollHeight; });
    await klein.waitForFunction(() => {
      const letzte = document.querySelector("#monatFeiertage span:last-child");
      const fuss = document.querySelector(".kalender .sheet__foot");
      return letzte && letzte.getBoundingClientRect().bottom + 10 <= fuss.getBoundingClientRect().top;
    }, null, { timeout: 3000 });
    assert.match(await klein.innerText("#monatFeiertage span:last-child"), /2\. Weihnachtstag/);
    await klein.close();
    assert.deepEqual(fehler, []);
    console.log("Kalender, Suche, freie Zeit, Fortschritt und Zeitmarken OK");
  } finally { await br.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
