const { kalender } = require('./bedienung.cjs');
/* Waldlicht: isolierte Beispielwoche, keine echten Spotify- oder Kontoanfragen.
   Auch mit WP_ENGINE=webkit für einen zweiten mobilen Browser ausführbar. */
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, webkit, devices } = require("playwright");

(async () => {
  const br = process.env.WP_ENGINE === "webkit" ? await webkit.launch() :
    await chromium.launch({ executablePath: process.env.WP_CHROMIUM, args: ["--mute-audio"] });
  try {
    const p = await br.newPage({ ...devices["iPhone 14 Pro"], timezoneId: "Europe/Berlin" });
    p.setDefaultTimeout(5000);
    const fehler = [], abrufe = [];
    p.on("pageerror", e => fehler.push(e.message));
    await p.route("https://open.spotify.com/**", route => {
      abrufe.push(route.request().url());
      return route.fulfill({ contentType: "text/html", body: "<title>Test</title>" });
    });
    const zeit = hhmm => p.clock.setFixedTime(new Date("2026-12-09T" + hhmm + ":00+01:00"));
    await zeit("10:15");
    await p.goto(pathToFileURL(path.resolve(__dirname, "..", "index.html")).href + "?beispiel");
    await p.waitForFunction(() => syncSettled);
    await p.evaluate(() => {
      closeModal({ sofort: true });
      state.profile.name = "Sunny";
      state.settings.theme = "wald";
      state.blocks = [
        { id: "buero", title: "Büro", areaId: "a1", start: 540, end: 990, date: currentDayIso(), day: 2, repeat: "none" },
        { id: "morgen", title: "Abholung", areaId: "a1", start: 20, end: 40, date: "2026-12-10", day: 3, repeat: "none" }
      ];
      state.tasks = [];
      applyTheme(); setView("heute"); renderAll();
    });
    const text = sel => p.locator(sel).textContent();
    assert.equal(await text(".agenda__gruss"), "Einen wunderschönen guten Morgen, Sunny ☀️");
    assert.match(await text("#agendaHero"), /6 Std. 15 Min./);
    await p.waitForTimeout(420);
    await p.click("#tabAdd");
    assert.match(await text("#bKonflikt"), /Büro/);
    await p.fill("#bFrom", "16:30");
    await p.fill("#bTo", "17:15");
    assert.ok(await p.isHidden("#bKonflikt"), "Direkt angrenzende Zeit ist frei");
    await p.fill("#bFrom", "23:30");
    await p.fill("#bTo", "00:30");
    assert.match(await text("#bKonflikt"), /Donnerstag.*Abholung/);
    await p.fill("#bTitle", "Kaffee holen 20 min");
    await p.click("#alsAufgabe");
    assert.equal(await p.inputValue("#tkTitle"), "Kaffee holen");
    await p.getByRole("button", { name: "Abbrechen", exact: true }).click();
    assert.equal(await p.inputValue("#bTitle"), "Kaffee holen 20 min");
    assert.equal(await p.evaluate(() => state.tasks.length), 0);
    await p.click("#alsAufgabe");
    await p.getByRole("button", { name: "Speichern", exact: true }).click();
    assert.deepEqual(await p.evaluate(() => [state.tasks.length, state.tasks[0].dauer, state.blocks.length, !!openModal]), [1,20,2,false]);
    await p.waitForTimeout(480);
    await p.click('#tabbar [data-view="plan"]');
    await kalender(p);
    await p.click("#nextWeek");
    await p.waitForTimeout(660);
    const tage = p.locator("#daySwitch .is-woche");
    assert.equal(await tage.count(), 7);
    assert.ok(await tage.evaluateAll(alle => alle.every(e => {
      const r = e.getBoundingClientRect();
      return e.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2));
    })), "Alle sieben Wochentage sind direkt erreichbar");
    await tage.first().tap();
    assert.equal(await p.evaluate(() => currentDayIso()), "2026-12-14");
    await p.click("#todayBtn");
    await p.waitForTimeout(460);
    await p.click("#wochenListe");
    assert.equal(await p.locator('#wochenZeilen button').count(), 7);
    await p.click('#wochenBilanz');
    assert.equal(await p.evaluate(() => freizeitGesicht), "belegt");
    await p.evaluate(() => { closeModal(); setView("heute"); });
    await p.waitForTimeout(400);
    await zeit("21:30");
    await p.evaluate(() => aktualisiereUhr());
    assert.equal(await text(".agenda__gruss"), "Schlaf was Schönes, Sunny ✨");
    assert.equal(await p.evaluate(() => document.documentElement.dataset.theme), "dark");
    assert.match(await text("#agenda"), /Ein Eintrag ist noch offen/);
    assert.doesNotMatch(await text("#agenda"), /Nichts mehr offen/);
    await p.click("#waldNacht");
    const spruch = await text("#geheimSpruch");
    const sprueche = await p.evaluate(() => GEHEIM_SPRUECHE);
    assert.ok(sprueche.includes(spruch));
    await p.click("#geheimKarte");
    const weiter = await text("#geheimSpruch");
    assert.notEqual(weiter, spruch);
    assert.equal(weiter, sprueche[(sprueche.indexOf(spruch) + 1) % sprueche.length]);
    assert.equal(abrufe.length, 0);
    await p.context().setOffline(true);
    await p.click("#geheimPlayerBtn");
    await p.waitForSelector("#geheimPlayer .geheim__offline");
    assert.equal(await p.locator("iframe").count(), 0);
    await p.context().setOffline(false);
    await p.getByRole("button", { name: "Erneut laden" }).click();
    await p.waitForSelector("#geheimPlayer iframe");
    assert.ok(!(await p.getAttribute("#geheimPlayer iframe", "allow")).includes("autoplay"));
    await p.click("#geheimRave");
    assert.equal(await p.locator("iframe").count(), 0);
    await p.click("#geheimPlayerBtn");
    assert.equal(await p.evaluate(() => geheimRaveTimer), null);
    await p.keyboard.press("Escape");
    assert.equal(await p.locator("iframe").count(), 0);
    await p.waitForTimeout(400);
    await p.click(".pfote");
    assert.ok(await p.isVisible("#katzeSvg"));
    const neu = await text("#geheimSpruch");
    assert.ok(sprueche.includes(neu) && neu !== spruch && neu !== weiter, "Neuer Einstieg über die Pfote");
    await p.reload();
    await p.waitForFunction(() => syncSettled);
    await p.click(".pfote");
    assert.notEqual(await text("#geheimSpruch"), neu, "Neuer Einstieg nach Neustart");
    assert.deepEqual(fehler, []);
    console.log("OK: Waldlicht, Aufgabenentwurf, Konflikte, Wochenwechsel, Nachtkarte und Musikwechsel");
  } finally { await br.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
