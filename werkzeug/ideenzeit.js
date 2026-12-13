// Zeitregeln, veraltete Vorschläge und Wochenwechsel am Ideenwürfel.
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
    const zeit = t => p.clock.setFixedTime(new Date(t + "+01:00"));
    await zeit("2026-12-09T10:00:00");
    await p.goto(pathToFileURL(path.resolve(__dirname, "..", "index.html")).href + "?beispiel");
    await p.waitForFunction(() => syncSettled);
    const start = () => p.evaluate(() => {
      closeModal({ sofort: true });
      state = freshState(); migrate(state); state.blocks = [];
      anchor = new Date(); selectedDayIdx = (anchor.getDay() + 6) % 7;
      setView("plan"); renderAll();
    });
    const daten = () => p.evaluate(() => JSON.stringify(state));
    await start();

    const sonne = await p.evaluate(() => {
      const tags = alleIdeen().filter(i => /sonne|Tageslicht/.test(i.t));
      const spaziergang = tags.find(i => i.t.includes("Nachmittagssonne"));
      return [
        tags.length, tags.every(i => !ideeZeiten(i, [{ start: 1080, end: 1320 }]).length),
        ideeStart(spaziergang, { start: 540, end: 960 }),
        ideeStart(spaziergang, { start: 990, end: 1200 }),
        ideeStart(spaziergang, { start: 1005, end: 1200 })
      ];
    });
    assert.deepEqual(sonne, [4, true, 720, 990, null], "Tageslicht und vollständige Dauer im Nachmittag");

    const regeln = await p.evaluate(() => {
      const freitag = "2026-12-11";
      for (const a of state.areas) {
        Object.assign(a.plan, { days: [4], from: 1080, to: 1290, ortId: "daheim" });
        a.ideen = [{ t: "Meine Idee " + a.id, min: 30 }];
      }
      state.wege = { [wegKey("arbeit", "daheim")]: 45 };
      state.blocks = [{ id: "buero", areaId: "a1", date: freitag, day: 4, ortId: "arbeit",
        repeat: "weekly", since: freitag, start: 840, end: 1095 }];
      const vorher = JSON.stringify(state);
      const n = new Set();
      let letzte, eigene = 0;
      for (let i = 0; i < 1000; i++) {
        const w = ideeWuerfeln(letzte);
        if (!w || w.day.key !== freitag || w.start < 1140 || w.end > 1290 ||
            w.end - w.start !== w.idee.min || w.start % 15 || w.idee.t === letzte?.t)
          throw Error("Ungültiger Wurf " + i + " " + JSON.stringify(w));
        letzte = w.idee;
        if (letzte.eigen) eigene++;
        n.add(letzte.t);
      }
      const unveraendert = JSON.stringify(state) === vorher;
      state.areas.forEach(a => { a.regeln = { anker: { tageszeit: "morgen" } }; });
      const gesperrt = ideeWuerfeln(null) === null;
      state.areas.forEach(a => { delete a.regeln; });
      dayMeta(freitag).frei = true;
      return [eigene > 0, n.size >= 25, unveraendert, gesperrt, ideeWuerfeln(null) === null];
    });
    assert.deepEqual(regeln, [true, true, true, true, true]);
    console.log("1.000 Würfe mit Wochentag, Bereichszeiten, 45 Minuten Weg, Wochenserie und Ideenglas OK");

    await start();
    await p.evaluate(() => {
      for (const a of state.areas) Object.assign(a.plan, { days: [2], to: 960 });
      renderAll();
    });
    const vor = await daten();
    await p.tap("#wuerfelBtn");
    const titel = await p.textContent(".idee__titel");
    assert.match(await p.textContent(".idee__wann"), /10:15/);
    await zeit("2026-12-09T12:15:00");
    await p.tap("#ideePlanen");
    assert.equal(await p.textContent(".idee__titel"), titel);
    assert.match(await p.textContent(".idee__wann"), /12:30/);
    assert.ok(await p.isVisible("#ideeHinweis"));
    assert.ok(!await p.isVisible("#bTitle"));
    assert.equal(await daten(), vor);
    await p.tap("#ideePlanen");
    assert.equal(await p.inputValue("#bFrom"), "12:30");
    assert.equal(await p.inputValue("#bTitle"), titel);
    assert.equal(await daten(), vor);
    await p.tap(".sheet__foot--eintrag .btn--primary");
    await p.waitForSelector("#bTitle", { state: "hidden" });
    assert.deepEqual(await p.evaluate(() => state.blocks.map(b => [b.title, b.date, b.start])),
      [[titel, "2026-12-09", 750]]);
    console.log("Zeit abgelaufen, Vorschlag erneuert und erst nach Bestätigung einmal gespeichert OK");

    await start();
    await p.evaluate(() => {
      state.areas.forEach(a => Object.assign(a.plan, { days: [3], from: 660, to: 960 }));
    });
    await p.tap("#wuerfelBtn");
    await p.evaluate(() => state.areas.forEach(a => { a.plan.from = 600; }));
    await p.tap("#ideePlanen");
    assert.equal(await p.inputValue("#bFrom"), "11:00", "Eine größere Lücke verschiebt die gewählte Zeit nicht");

    await start();
    await p.evaluate(() => {
      // Nur die eigene 15-Minuten-Idee ist möglich.
      for (const a of state.areas) Object.assign(a.plan, { days: [0] });
      const eigen = state.areas.find(a => a.id === "a7");
      eigen.ideen = [{ t: "Kräuter gießen", min: 15 }];
      Object.assign(eigen.plan, { days: [3], from: 600, to: 615 });
      renderAll();
    });
    await p.tap("#wuerfelBtn");
    assert.equal(await p.textContent(".idee__titel"), "Kräuter gießen");
    assert.ok(await p.isHidden("#ideeZeit"));
    assert.ok(await p.isHidden("#ideeNochmal"), "Keine Scheinwahl bei einer einzigen passenden Idee");
    await p.tap("#ideeNeuAuf");
    await p.fill("#ideeNeuText", "Post holen");
    await p.tap("#ideeNeuDauer button:first-child");
    await p.tap("#ideeNeuBereich button:last-child");
    await p.tap("#ideeNeuOk");
    assert.ok(await p.isVisible("#ideeNochmal"), "Zusätzliche passende Idee sofort verfügbar");
    await p.tap("#ideeNochmal");
    assert.equal(await p.textContent(".idee__titel"), "Post holen");
    await p.tap("#ideenglasListe button:last-child");
    assert.equal(await p.textContent(".idee__titel"), "Kräuter gießen");
    assert.ok(await p.isHidden("#ideeNochmal"));
    await p.tap("#ideenglasListe button");
    assert.ok(await p.isHidden("#ideePlanen"));
    assert.ok(await p.isVisible("#ideeWoche"));
    await p.tap("#ideeZu");

    await start();
    await p.tap("#wuerfelBtn");
    await p.evaluate(() => {
      state.blocks = [{ id: "neu", title: "Reise", areaId: "a1", date: currentDayIso(),
        repeat: "none", day: 2, bis: "2026-12-13", ganztag: true, sperrt: true, grob: true }];
    });
    const besetzt = await daten();
    await p.tap("#ideePlanen");
    assert.ok(await p.isHidden("#bTitle"));
    assert.ok(await p.isHidden("#ideePlanen"));
    assert.equal(await daten(), besetzt);
    console.log("Einzige 15-Minuten-Lücke, Entfernen der aktiven Idee und neue Sperre während des Dialogs OK");

    await zeit("2026-12-27T22:15:00");
    await start();
    const sonntag = await daten();
    await p.tap("#wuerfelBtn");
    assert.match(await p.textContent("#ideeWoche"), /28\. Dezember/);
    const rect = await p.locator("#ideeWoche").boundingBox();
    assert.ok(rect.height >= 44 && rect.x >= 0 && rect.x + rect.width <= 320);
    await p.tap("#ideeWoche");
    assert.ok(await p.isVisible("#ideePlanen"));
    assert.ok(await p.isHidden("#ideeWoche"));
    assert.equal(await p.evaluate(() => iso(mondayOf(anchor))), "2026-12-28");
    await p.tap("#ideePlanen");
    const tag = await p.inputValue("#bDatum");
    assert.ok(tag >= "2026-12-28" && tag <= "2027-01-03");
    assert.equal(await daten(), sonntag);
    assert.deepEqual(fehler, []);
    console.log("Sonntagabend, Folgewoche über Silvester und Entwurf am kleinen Bildschirm OK");
  } finally { await br.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
