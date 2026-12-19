// Einstellungen und Wochenkarte mit lokalen Beispieldaten, ohne Konto.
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
    p.setDefaultTimeout(7500);
    const zeit = t => p.clock.setFixedTime(new Date("2026-12-09T" + t + ":00+01:00"));
    const tippe = sel => p.locator(sel).tap();
    const blatt = id => tippe('.setmenu__item[data-ziel="' + id + '"]');
    await zeit("10:00");
    await p.route("https://**", route => route.abort());
    await p.goto(pathToFileURL(path.resolve(__dirname, "..", "index.html")).href);
    await p.waitForFunction(() => syncSettled);
    await p.evaluate(() => {
      closeModal({ sofort: true });
      beispielFuellen();
      state.settings.sleep = { on: true, from: 1335, to: 420, wind: 30 };
      state.settings.dayStart = 7; state.settings.dayEnd = 22;
      save(); renderAll();
      window.zaehler = 0;
      const speichern = Store.save;
      Store.save = function (...args) { window.zaehler++; return speichern.apply(this, args); };
      settingsSheet();
    });
    const seiten = await p.locator(".setmenu__item").evaluateAll(zeilen =>
      zeilen.map(z => [z.dataset.ziel, z.querySelector(".setmenu__name").textContent]));
    assert.deepEqual(seiten.map(x => x[0]), ["person", "zeit", "pausen", "bereiche", "orte", "ansicht", "konto", "daten", "app"]);
    for (const [id, titel] of seiten) {
      await blatt(id);
      assert.equal(await p.getByRole("dialog", { name: titel, exact: true }).count(), 1, id);
      assert.equal(await p.locator(".sheet__title").innerText(), titel);
      if (id === "app") {
        assert.doesNotMatch(await p.innerText("#sAppStand"), /liegt weiter in deinem Konto/);
        if (await p.evaluate(() => "serviceWorker" in navigator)) assert.match(await p.innerText("#sAppStand"), /Sicherung/);
      }
      if (id === "daten") assert.equal(await p.evaluate(() =>
        $("#sReset").closest(".sheet__row").contains($("#sImport"))), false);
      await tippe(".setback");
    }
    assert.equal(await p.evaluate(() => window.zaehler), 0);
    await blatt("zeit");
    for (const id of ["#sFrom", "#sTo", "#sSleepFrom", "#sSleepTo", "#sSleepWind"]) await p.fill(id, "");
    await tippe(".setback");
    await blatt("zeit");
    assert.deepEqual(await p.evaluate(() => [$("#sFrom"), $("#sTo"), $("#sSleepFrom"), $("#sSleepTo"), $("#sSleepWind")].map(f => f.value)),
      ["7", "22", "22:15", "07:00", "30"]);
    await p.fill("#sFrom", "0");
    await tippe("#sRitual");
    assert.equal(await p.evaluate(() => state.settings.dayStart), 0);
    console.log("Alle neun Menüwege, leere Zeitfelder und Wechsel zum Wochenstart geprüft.");

    await p.evaluate(() => settingsSheet("ansicht"));
    // Nach Entfernen des Ortes gelten weiterhin die festen Grenzen der Gerätezeit.
    assert.match(await p.innerText("#sSeeName"), /Pforzheim/);
    await tippe("#sSeeLoeschen");
    await p.emulateMedia({ colorScheme: "dark" });
    const palette = { morgen: ["#195942", "#9de2b9"], mittag: ["#11615e", "#8bded4"],
      abend: ["#a43f12", "#ffb275"], nacht: ["#354e86", "#b5caff"] };
    for (const [uhr, modus, thema, licht] of [
      ["04:59", "wald", "dark", "nacht"], ["05:00", "wald", "light", "morgen"],
      ["11:00", "dark", "dark", "mittag"], ["17:59", "auto", "dark", "mittag"],
      ["18:00", "light", "light", "abend"], ["21:29", "wald", "light", "abend"],
      ["21:30", "wald", "dark", "nacht"], ["22:19", "light", "light", "nacht"]
    ]) {
      await zeit(uhr);
      await p.evaluate(() => applyTheme());
      const btn = p.locator('#sTheme button[value="' + modus + '"]');
      const knopf = await btn.elementHandle();
      await btn.tap();
      assert.equal(await knopf.evaluate(b => b.isConnected && b.getAttribute("aria-pressed") === "true"), true);
      assert.equal(await p.locator('#sTheme [aria-pressed="true"]').count(), 1);
      const farben = await p.evaluate(() => {
        const el = document.documentElement;
        return [el.dataset.theme, el.dataset.licht, getComputedStyle(el).getPropertyValue("--ink").trim()];
      });
      assert.deepEqual(farben, [thema, licht, palette[licht][thema === "dark" ? 1 : 0]], uhr);
      const akzent = await btn.evaluate(el => getComputedStyle(el).color);
      await tippe(".setback");
      await blatt("zeit");
      assert.ok(await p.isChecked("#sSleepOn"));
      assert.equal(await p.locator("#sSleepOn").evaluate(el => getComputedStyle(el).backgroundColor),
        akzent, uhr + " Schalter und Darstellung");
      assert.equal(await p.locator("#sSleepOn").evaluate(el => getComputedStyle(el, "::after").backgroundColor),
        await p.locator(".sheet__foot .btn--primary").evaluate(el => getComputedStyle(el).color),
        uhr + " Schalterknopf mit derselben Kontrastfarbe wie „Fertig“");
      await tippe(".setback");
      await blatt("ansicht");
    }
    await tippe(".setback");
    await blatt("orte");
    await p.evaluate(() => {
      state.orte = [{ id: "ort1", name: "Wohnung" }, { id: "ort10", name: "Café" }, { id: "ort2", name: "Park" }];
      state.wege = { "ort1>ort2": 30, "ort10>ort2": 15 };
      state.settings.heimOrt = "ort1";
      state.areas[0].plan.ortId = state.blocks[0].ortId = "ort1";
      save(); settingsSheet("orte");
    });
    await tippe("#sOrte .arearow:first-child .schritt__weg");
    assert.deepEqual(await p.evaluate(() => [state.wege, state.settings.heimOrt, state.areas[0].plan.ortId,
      !!state.blocks[0].ortId]), [{ "ort10>ort2": 15 }, "ort10", null, false]);
    await tippe("#toasts [data-undo] button");
    assert.deepEqual(await p.evaluate(() => [$("#sOrte").children.length, state.wege["ort1>ort2"],
      state.settings.heimOrt, state.areas[0].plan.ortId, state.blocks[0].ortId]), [3, 30, "ort1", "ort1", "ort1"]);

    await p.evaluate(() => {
      const [a, b] = planBereiche();
      const anker = { ref: a.id, min: 15, max: 60, sonst: "aus" };
      b.regeln = { anker, fenster: [{ tage: [1], von: 480, bis: 600 }] };
      state.tasks[0].regeln = { anker };
      state.tasks[0].areaId = state.blocks[0].areaId = a.id;
      save(); settingsSheet("bereiche");
    });
    const vorher = await p.locator("#sAreas .arearow").count();
    const loeschen = "#sAreas .arearow:first-child button.btn--danger";
    await tippe(loeschen);
    await p.getByRole("button", { name: "Abbrechen" }).tap();
    assert.equal(await p.locator("#sAreas .arearow").count(), vorher);
    await tippe(loeschen);
    await p.getByRole("button", { name: "Bereich löschen", exact: true }).tap();
    assert.deepEqual(await p.evaluate(() => {
      const b = planBereiche()[0];
      return [b.regeln.anker, b.regeln.fenster.length, state.tasks[0].regeln,
        state.tasks[0].areaId === b.id && state.blocks[0].areaId === b.id];
    }), [null, 1, null, true]);
    await tippe("#toasts [data-undo] button");
    assert.equal(await p.locator("#sAreas .arearow").count(), vorher);
    assert.ok(await p.evaluate(() => planBereiche()[1].regeln.anker.ref === planBereiche()[0].id));
    assert.ok(await p.evaluate(() => {
      const kopie = JSON.parse(JSON.stringify(state));
      kopie.tasks[0].regeln.anker.ref = "nicht-mehr-vorhanden";
      migrate(kopie);
      return kopie.tasks[0].regeln === null && !!kopie.areas[1].regeln.anker.ref;
    }));
    const sw = p.locator("#sAreas .arearow__swatch").first();
    const farbe = await p.evaluate(() => planBereiche()[0].hue);
    await sw.tap();
    assert.notEqual(await p.evaluate(() => planBereiche()[0].hue), farbe);
    console.log("Farbwechsel, Zeitgrenzen, Fahrzeiten, Bereiche, Abbruch und Rückgängig geprüft.");

    await p.evaluate(() => monatSheet());
    await p.locator("button.monatweek").first().tap({ trial: true });
    // Bei schmalen Kalendern darf die vergrößerte Touchfläche des
    // Nachbartages die Ränder der eigenen Taste nicht abfangen.
    const falsch = await p.evaluate(() => {
      const treffer = [];
      for (const b of document.querySelectorAll("button.monatcell, button.monatweek")) {
        const r = b.getBoundingClientRect(), y = (r.top + r.bottom) / 2;
        if (y < 0 || y > Math.min(innerHeight, document.querySelector(".sheet__foot").getBoundingClientRect().top)) {
          b.scrollIntoView({ block: "center", behavior: "instant" });
        }
        const mitte = b.getBoundingClientRect().top + r.height / 2;
        for (const x of [r.left + 2, r.right - 2]) {
          if (document.elementFromPoint(x, mitte)?.closest("button") !== b) treffer.push(b.textContent);
        }
      }
      return treffer;
    });
    assert.deepEqual(falsch, []);
    await p.evaluate(() => signInSheet());
    await p.fill("#inEmail", "probe@example.invalid");
    await tippe("#inSwap");
    assert.equal(await p.getByRole("dialog", { name: "Konto anlegen" }).count(), 1);
    assert.equal(await p.inputValue("#inEmail"), "probe@example.invalid");
    await p.evaluate(() => {
      closeModal({ sofort: true });
      anchor = new Date(2026, 11, 31, 12);
      wochenkarteSheet();
    });
    await p.waitForSelector("#wkBild img");
    assert.match(await p.locator("#wkBild img").getAttribute("alt"), /2026.*2027.*eingeplant/);
    assert.match(await p.evaluate(() => bilanzSatz({ mitZiel: 4, geschafft: 2 })), /^Die Hälfte/);
    assert.match(await p.evaluate(() => bilanzSatz({ mitZiel: 4, geschafft: 3 })), /^Mehr als/);
    await p.evaluate(() => {
      HTMLCanvasElement.prototype.toBlob = callback => callback(null);
      wochenkarteSheet();
    });
    await p.waitForSelector("#wkBild[role=status]");
    assert.equal(await p.locator("#wkSpeichern").isVisible(), false);
    assert.deepEqual(fehler, []);
    console.log("Kontowechsel im Dialog, Jahreswechsel, Bilanz und Exportfehler geprüft.");
  } finally { await br.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
