// Persönliche Momente bleiben von Aufgaben, Planlinks und Kalenderexport getrennt.
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const path = require("node:path");
const { chromium, webkit } = require("playwright");

(async () => {
  const br = process.env.WP_ENGINE === "webkit" ? await webkit.launch() :
    await chromium.launch({ executablePath: process.env.WP_CHROMIUM });
  const fehler = [];
  const url = pathToFileURL(path.resolve(__dirname, "..", "index.html")).href;
  const seite = async (width, height, demo = true) => {
    const p = await br.newPage({ viewport: { width, height }, hasTouch: width < 900,
      isMobile: width < 900, timezoneId: "Europe/Berlin", reducedMotion: "reduce" });
    p.setDefaultTimeout(4500);
    p.on("pageerror", e => fehler.push(e.message));
    await p.clock.setFixedTime(new Date("2026-08-05T22:14:00+02:00"));
    await p.goto(url + (demo ? "?beispiel" : ""));
    await p.waitForFunction(() => syncSettled);
    return p;
  };
  try {
    const p = await seite(390, 844);
    const plan = () => p.evaluate(() => JSON.stringify([state.blocks, state.tasks,
      Object.entries(state.days).filter(([k]) => !k.startsWith("stern:")), planLinkBauen(null)]));
    const vorher = await plan();
    await p.tap("#waldbesuch");
    assert.match(await p.innerText("#toasts"), /goldene Augen/);
    await p.tap("#seeStern");
    assert.equal(await p.evaluate(() => !!fokusKlangStopRef), false);
    await p.tap("#sternTon");
    if (await p.evaluate(() => !!(window.AudioContext || window.webkitAudioContext))) {
      assert.ok(await p.evaluate(() => !!fokusKlangStopRef));
    } else {
      assert.match(await p.innerText("#toasts"), /Klang.*nicht verfügbar/);
    }
    await p.tap("#sternZu");
    assert.equal(await p.evaluate(() => !!fokusKlangStopRef || sternTage(state).length > 0), false);
    await p.tap(".pfote");
    assert.equal(await p.getAttribute("#katzeSvg", "data-zeit"), "nacht");
    await p.tap("#sternZugang");
    const privat = "Zaubersee <img src=x>";
    const morgen = privat + " ganz früh".repeat(15);
    await p.fill("#sternMoment", privat);
    await p.fill("#sternWeiter", morgen);
    if (br.browserType().name() === "chromium") {
      // Erst den Griff im sichtbaren, fertig geöffneten Blatt greifen.
      await p.locator(".sheet__griff").tap({trial:true});
      const session = await p.context().newCDPSession(p);
      await p.locator(".sternblatt").evaluate(el => { el.scrollTop = 0; });
      const {y} = await p.locator(".sheet__griff").boundingBox();
      for (let i=0; i<=8; i++) {
        await session.send("Input.dispatchTouchEvent", { type:i ? "touchMove" : "touchStart",
          touchPoints:[{x:190,y:Math.round(y+18*i)}] });
        await p.waitForTimeout(42);
      }
      await session.send("Input.dispatchTouchEvent", {type:"touchEnd",touchPoints:[]});
      await p.getByText("Eingabe verwerfen?", {exact:true}).waitFor();
      await p.waitForTimeout(850);
      await p.getByRole("button", {name:"Abbrechen"}).tap();
      assert.equal(await p.inputValue("#sternMoment"), privat);
    }
    for (const weg of ["Escape", "Schließen", "Rand"]) {
      if (weg === "Escape") await p.keyboard.press("Escape");
      if (weg === "Rand") await p.touchscreen.tap(6, 6);
      if (weg === "Schließen") await p.tap("#sternZu");
      await p.getByText("Eingabe verwerfen?", { exact: true }).waitFor();
      // Nach einem Tipp neben das Blatt den zugehörigen iOS-Klick abwarten.
      if (weg === "Rand") await p.waitForTimeout(420);
      await p.keyboard.press("Escape");
      assert.equal(await p.inputValue("#sternMoment"), privat);
    }
    await p.tap("#sternSetzen");
    assert.equal(await p.innerText("#sternSetzen"), "Fertig");
    const alt = await p.evaluate(() => state);
    assert.equal(Object.keys(alt.days).filter(k => k.startsWith("stern:")).length, 1);
    assert.equal(alt.days["stern:2026-08-05"].moment, privat);
    assert.equal(await plan(), vorher);
    assert.ok(!String(await p.evaluate(() => kalenderIcs())).includes("Zaubersee"));
    await p.fill("#sternMoment", privat + "!");
    await p.tap("#sternSetzen");
    const neu = await p.evaluate(() => state);
    assert.ok(neu.days["stern:2026-08-05"].at > alt.days["stern:2026-08-05"].at);
    await p.tap("#sternEntfernen");
    await p.getByRole("button", { name:"Löschen", exact:true }).tap();
    const weg = await p.evaluate(() => state);
    assert.equal(Object.keys(weg.days).filter(k => k.startsWith("stern:")).length, 0);
    await p.tap("#toasts [data-undo] button");
    assert.deepEqual(await p.evaluate(({ alt, neu, weg }) => {
      const fremd = JSON.parse(JSON.stringify(alt));
      fremd.days["2026-08-05"] = { energy:"low", at:Date.now()+1000 };
      const beide = mergeStates(fremd, neu);
      return [beide.days["2026-08-05"].energy, beide.days["stern:2026-08-05"].moment, Object.keys(mergeStates(neu, weg).days).filter(k => k.startsWith("stern:")).length,
        Object.keys(mergeStates(weg, neu).days).filter(k => k.startsWith("stern:")).length, mergeStates(weg, state).days["stern:2026-08-05"]?.moment];
    }, { alt, neu, weg }), ["low", privat+"!", 0, 0, privat+"!"]);
    assert.equal(await plan(), vorher);
    assert.ok(await p.evaluate(({weg, neu}) => {
      const vorJahr = Date.now() - 365*86400000;
      weg.tombs["day:stern:2026-08-05"] = vorJahr;
      neu.days["stern:2026-08-05"].at = vorJahr-1;
      const bereinigt = mergeStates(weg, weg);
      return !sternTage(mergeStates(bereinigt, neu)).length;
    }, {weg, neu}));
    await p.clock.setFixedTime(new Date("2026-08-06T08:20:00+02:00"));
    await p.evaluate(() => aktualisiereUhr());
    assert.ok((await p.innerText("#sternWeiterlesen")).includes("Zaubersee"));
    assert.equal(await p.locator("#sternWeiterlesen img").count(), 0);
    assert.ok((await p.locator("#sternWeiterlesen").boundingBox()).height < 65);
    await p.emulateMedia({media:"print"});
    assert.equal(await p.isVisible("#sternWeiterlesen"), false);
    await p.emulateMedia({media:"screen"});
    await p.tap("#sternWeiterlesen");
    assert.equal(await p.inputValue("#sternWeiter"), morgen);
    await p.tap("#sternHeute");
    await p.tap("#sternSetzen");
    assert.equal(await p.evaluate(() => sternTage(state).length), 2);
    await p.tap("#sternSetzen");
    await p.tap("#anzeige");
    await p.tap("#weekLabel");
    await p.tap("#monthBtn");
    assert.equal(await p.locator(".monatSpuren").count(), 0);
    await p.reload();
    await p.waitForFunction(() => syncSettled);
    assert.equal(await p.evaluate(() => sternTage(state).length), 0);
    await p.close();

    const d = await seite(1440, 940);
    await d.emulateMedia({ reducedMotion:"no-preference" });
    await d.click("#weekLabel");
    await d.click("#monthBtn");
    assert.equal(await d.locator(".monatSpuren i").count(), 8);
    assert.equal(await d.locator(".monatSpuren").evaluate(el => getComputedStyle(el).pointerEvents), "none");
    await d.click('[data-date="2026-08-05"].monatcell');
    await d.click(".pfote");
    const katze = d.locator("#katzeSvg");
    const spruch = await d.innerText("#geheimSpruch");
    const {x,y,width,height} = await katze.boundingBox();
    await d.mouse.move(x+width*.45,y+height*.45);
    await d.mouse.down();
    await d.mouse.move(x+width*.65,y+height*.45,{steps:5});
    await d.mouse.up();
    assert.match(await d.innerText("#geheimKarte"), /Mrrrr/);
    assert.equal(await d.innerText("#geheimSpruch"), spruch);
    await d.click("#geheimKarte");
    assert.notEqual(await d.innerText("#geheimSpruch"), spruch);
    await d.keyboard.press("Escape");
    assert.deepEqual(await d.evaluate(() => {
      const key = currentDayIso();
      state.days[key] = {energy:"low"};
      state.blocks.push({ id:"voll", date:key, start:60, end:1380, repeat:"none" });
      renderEnergy();
      return [document.querySelector("#energyHint").textContent.includes("Zeitumkehrer"),
        katzenZeit(new Date(2026,7,7,12)), katzenZeit(new Date(2026,11,25,12))];
    }), [true, "freitag", "fest"]);
    await d.close();

    const q = await seite(320, 568, false);
    await q.evaluate(() => {
      closeModal({ sofort:true });
      state.profile.name = "Test";
      for (let i=0; i<9; i++) {
        state.days["stern:"+iso(addDays(new Date(),-i-1))] = { moment:"See "+i, weiter:"" };
      }
      save(); renderAll();
    });
    await q.reload();
    await q.waitForFunction(() => syncSettled);
    assert.equal(await q.evaluate(() => sternTage(state).length), 9);
    await q.tap(".pfote");
    await q.tap("#sternZugang");
    assert.equal(await q.locator("#sternHimmel button").count(), 7);
    for (let i=0; i<9; i++) await q.tap("#sternVor");
    assert.equal(await q.inputValue("#sternMoment"), "See 8");
    assert.ok(await q.isDisabled("#sternVor"));
    await q.tap("#sternHeute");
    assert.equal(await q.innerText("#sternDatum"), "Heute");
    assert.ok(await q.evaluate(() => document.querySelector(".sheet").scrollWidth <= innerWidth));
    assert.deepEqual(await q.evaluate(() => {
      const probe = { days: { "stern:2026-02-31":{}, "stern:2026-02-01":null,
        "stern:2026-02-02":{moment:"x".repeat(200),at:2} } };
      migrate(probe, {sichern:false});
      return probe.days;
    }), {"stern:2026-02-02":{moment:"x".repeat(180),weiter:"",at:2}});
    await q.fill("#sternMoment", "Knapp vor Mitternacht");
    await q.clock.setFixedTime(new Date("2026-08-06T00:01:00+02:00"));
    await q.evaluate(() => aktualisiereUhr());
    await q.tap("#sternSetzen");
    await q.getByRole("button", {name:"Speichern",exact:true}).tap();
    assert.deepEqual(await q.evaluate(() => [sternAm("2026-08-05").moment, !!sternAm("2026-08-06")]),
      ["Knapp vor Mitternacht", false]);
    assert.deepEqual(fehler, []);
    console.log("Speicherpunkt, Sternbild, Folgetag, Abgleich, Kaffeekatze und Monat geprüft.");
  } finally { await br.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
