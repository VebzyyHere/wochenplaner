/* Kalenderkopf und Lichtwechsel. Offline, nur mit einer Beispielwoche.
   Über WP_ENGINE=webkit auch mit einem installierten WebKit ausführbar. */
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, webkit } = require("playwright");
const { kalender } = require("./bedienung.cjs");

(async () => {
  const br = process.env.WP_ENGINE === "webkit" ? await webkit.launch() :
    await chromium.launch({ executablePath: process.env.WP_CHROMIUM });
  try {
    const p = await br.newPage({ viewport: { width: 320, height: 568 }, isMobile: true,
      hasTouch: true, timezoneId: "Europe/Berlin", reducedMotion: "reduce" });
    const fehler = [];
    p.on("pageerror", e => fehler.push(e.message));
    p.setDefaultTimeout(5000);
    const zeit = t => p.clock.setFixedTime(new Date("2026-12-13T" + t + ":00+01:00"));
    await zeit("10:15");
    await p.goto(pathToFileURL(path.resolve(__dirname, "..", "index.html")).href + "?beispiel");
    await p.waitForFunction(() => syncSettled);
    await p.evaluate(() => {
      closeModal({ sofort: true });
      state.profile.name = "Sunny";
      state.settings.dayEnd = 21;
      const tag = { areaId: "a1", date: currentDayIso(), day: 6, repeat: "none" };
      state.blocks = [
        { ...tag, id: "fest", title: "Frühstück", start: 540, end: 660 },
        { ...tag, id: "offen", title: "Gitarre", teil: "ab", grob: true, dauer: 60 },
        { ...tag, id: "idee", title: "Vorschlag", start: 800, end: 830, sug: true }
      ];
      state.settings.theme = "wald";
      save(); applyTheme(); setView("heute"); renderAll();
    });
    const status = () => p.evaluate(() => JSON.stringify([state.blocks, state.tasks, state.erledigt]));
    const vorher = await status();
    assert.equal(await p.textContent("#anzeige span:first-child"), "Sonntag, 13. Dezember");
    assert.ok(await p.isHidden("#daySwitch"));
    assert.ok(await p.evaluate(() => document.querySelector(".agenda__gruss").getBoundingClientRect().bottom
      <= document.querySelector("#agendaHero").getBoundingClientRect().top), "Begrüßung frei auf 320 px");
    await kalender(p);
    assert.ok(await p.isVisible("#weekLabel") && await p.isVisible("#daySwitch"));
    await kalender(p, false);
    await p.tap("#formZeigen");
    assert.ok(await p.isVisible("#formWahl"));
    await p.tap('#formWahl [data-lvl="high"]');
    assert.equal(await p.getAttribute("#formZeigen", "data-lvl"), "high");
    await p.tap('#tabbar [data-view="plan"]');
    assert.equal(await p.locator("#grid .dayhead:not(.dayhead--gutter)").count(), 3);
    await p.tap("#wochenListe");
    assert.ok(await p.isHidden("#gridWrap"));
    assert.equal(await p.locator("#wochenZeilen button").count(), 7);
    assert.match(await p.textContent("#wochenBilanz"), /^3 h verplant/);
    assert.match(await p.textContent("#wochenZeilen [aria-current=date]"), /Frühstück.*1 weiterer.*1 Vorschlag/);
    await p.tap("#wochenZeilen button:nth-child(2)");
    assert.equal(await p.evaluate(() => currentDayIso()), "2026-12-08");
    assert.ok(await p.isVisible("#gridWrap"));
    await p.tap("#todayBtn");
    assert.equal(await p.evaluate(() => currentDayIso()), "2026-12-13");
    await p.tap("#wochenListe");
    await p.setViewportSize({ width: 852, height: 393 });
    await p.waitForSelector("#langkopf #settingsBtn");
    assert.ok(await p.isVisible("#gridWrap") && await p.isHidden("#wochenTage"));
    await p.setViewportSize({ width: 393, height: 852 });
    await p.waitForSelector("#kurzkopf #settingsBtn");
    await p.tap('#tabbar [data-view="heute"]');

    await zeit("05:00");
    await p.evaluate(() => aktualisiereUhr());
    assert.equal(await p.getAttribute("html", "data-licht"), "nacht", "Im Dezember vor Sonnenaufgang");
    assert.match(await p.textContent(".agenda__gruss"), /guten Morgen/);
    await p.evaluate(() => { SeeOrt.setzen(null); himmelGeaendert(); });
    for (const [t, licht] of [["04:59","nacht"], ["05:00","morgen"], ["11:00","mittag"],
      ["17:59","mittag"], ["18:00","abend"], ["21:29","abend"], ["21:30","nacht"]]) {
      await zeit(t);
      await p.evaluate(() => aktualisiereUhr());
      for (const theme of ["light", "dark", "wald"]) {
        const farben = await p.evaluate(async theme => {
          state.settings.theme = theme;
          applyTheme(); renderAgenda();
          await new Promise(resolve => setTimeout(resolve, 300));
          const css = s => getComputedStyle(document.querySelector(s));
          return { ...document.documentElement.dataset, plus: css("#tabAdd").backgroundColor,
            symbol: css("#tabAdd").color, aufAkzent: css(".sugbar__accept").color,
            auswahl: css("#formWahl [aria-pressed=true]").backgroundColor,
            uebernehmen: css(".sugbar__accept").backgroundColor,
            tab: css("#tabbar [aria-current=true]").color, kopf: css("#kopf").backgroundColor,
            himmel: css(".wald").backgroundColor };
        }, theme);
        assert.equal(farben.licht, licht, t);
        assert.equal(farben.kopf, farben.himmel, t + " " + theme + " durchgehender Himmel");
        assert.equal(farben.plus, farben.tab, t + " " + theme + " Plus in der Bannerfarbe");
        assert.equal(farben.symbol, farben.aufAkzent, t + " " + theme + " Pluszeichen auf Akzent");
        if (licht === "morgen") assert.equal(farben.plus,
          farben.theme === "dark" ? "rgb(157, 226, 185)" : "rgb(25, 89, 66)", "Waldgrün am Morgen");
        assert.equal(farben.auswahl, farben.tab, t + " " + theme + " Tagesform");
        assert.equal(farben.uebernehmen, farben.tab, t + " " + theme + " Vorschlagsleiste");
        const [r, g, b] = farben.tab.match(/[0-9]+/g).map(Number);
        assert.ok({ morgen: g - b > 10 && b > r, mittag: g > b && b > r && g - b <= 10,
          abend: r > g && g > b, nacht: b > g && g > r }[licht], t + " " + theme + " " + farben.tab);
      }
    }
    assert.equal(await p.locator(".abschlussrow").count(), 2);
    assert.equal(await p.locator(".agenda__row").filter({ hasText: "Gitarre" }).count(), 0);
    await p.locator(".abschlussrow__title").last().tap();
    assert.ok(await p.isVisible('[data-abschluss="schieben"][data-id="offen"]'));
    assert.ok(await p.isVisible('[data-abschluss="aufgabe"][data-id="offen"]'));
    await p.tap("#morgenZeigen");
    assert.equal(await p.evaluate(() => currentDayIso()), "2026-12-14");
    await p.tap("#todayBtn");
    assert.equal(await p.evaluate(() => currentDayIso()), "2026-12-13");
    assert.equal(await status(), vorher, "Ansichtswechsel verändert keine Einträge");
    await p.tap('[data-abschluss="ab"][data-id="fest"]');
    assert.equal(await p.locator(".abschlussrow").count(), 1);
    assert.deepEqual(fehler, []);
    console.log("OK: Kurzansicht, Tagesform, Wochenliste, Drehung, Lichtwechsel, Abschluss und Wochenwechsel");
  } finally { await br.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
