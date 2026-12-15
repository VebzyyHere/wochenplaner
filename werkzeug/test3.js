const assert = require('node:assert/strict');
const { kalender } = require('./bedienung.cjs');
const { chromium } = require('playwright');

const U = 'http://localhost:8899/';

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.WP_CHROMIUM });
  const errors = [];

  // Zwei getrennte Kontexte = zwei Geräte (eigener Speicher je Kontext)
  const handy = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const pc    = await browser.newContext({ viewport: { width: 1400, height: 900 } });
  const h = await handy.newPage(), p = await pc.newPage();
  [h, p].forEach((pg, i) => {
    pg.on('pageerror', e => errors.push((i ? 'PC' : 'HANDY') + ' PAGEERROR: ' + e.message));
    pg.on('console', m => { if (m.type() === 'error') errors.push((i ? 'PC' : 'HANDY') + ' CONSOLE: ' + m.text()); });
  });

  // Der Erststart ist ein Assistent — fuer diesen Test wegklicken
  const dismiss = async pg => {
    await pg.evaluate(() => { if (typeof closeModal === 'function') closeModal(); });
    await pg.waitForTimeout(200);
  };

  // ---------- Handy: Plan anlegen, dann Konto ----------
  await h.goto(U); await h.waitForTimeout(500); await dismiss(h);
  await h.evaluate(() => {
    const mon = mondayOf(anchor);
    state.blocks.push({ id: "fix1", title: "Arbeit", areaId: "a1", day: 0,
      date: iso(addDays(mon, 0)), repeat: "weekly", start: 360, end: 810, frog: false });
    state.tasks.push({ id: "t1", title: "Hausarbeit", areaId: "a2", done: false, frog: false });
    state.areas.find(a => a.id === "a2").plan.goal = 8;
    state.days["stern:2026-08-05"] = { moment:"Abend am See", weiter:"Zeichnen" };
    save(); renderAll();
  });
  await h.waitForTimeout(300);

  const badgeVorher = await h.evaluate(() => document.getElementById('syncBadge').textContent);

  await kalender(h);
  await h.click('#syncBadge');
  await h.waitForTimeout(400);
  await h.click('#inSwap');                       // auf "Konto anlegen"
  await h.waitForTimeout(200);
  assert.equal(await h.isChecked("#inSterne"), false);
  await h.check("#inSterne");
  await h.fill('#inEmail', 'sunny@test.de');
  await h.fill('#inPass', 'geheim123');
  await h.screenshot({ path: 's1-anmelden-handy.png', fullPage: false });
  await h.click('.sheet__foot button:has-text("Konto anlegen")');
  await h.waitForTimeout(1200);

  const nachLogin = await h.evaluate(() => ({
    aktiv: Sync.active(), status: Sync.status, email: Sync.email,
    blocks: state.blocks.length, tasks: state.tasks.length,
    ziel: state.areas.find(a => a.id === "a2").plan.goal,
    speicherplatz: Store.scope
  }));
  console.log('1) Handy angemeldet, lokaler Plan übernommen:', nachLogin);
  await h.screenshot({ path: 's2-handy-angemeldet.png', fullPage: true });

  // Ein zweites Gerät hat für denselben Tag einen abweichenden lokalen Stern.
  // Auch zwei Kopien mit identischer Zeit dürfen den Kontostand nicht überschreiben.
  const gast = await browser.newPage();
  await gast.goto(U);
  await gast.waitForFunction(() => syncSettled);
  await dismiss(gast);
  const kopie = await gast.evaluate(async () => {
    state.days["stern:2026-08-05"] = { moment:"Berg", weiter:"" };
    save();
    await Sync.signInPassword("sunny@test.de", "geheim123");
    await Sync.afterSignIn(true);
    return sternAm("2026-08-05")?.moment;
  });
  assert.equal(kopie, "Abend am See");
  await gast.close();

  // ---------- PC: dasselbe Konto, Plan muss ankommen ----------
  await p.goto(U); await p.waitForTimeout(500); await dismiss(p);
  await p.evaluate(() => {
    state.days["stern:2026-08-06"] = { moment:"Nur hier", weiter:"" };
    save();
  });
  await kalender(p);
  await p.click('#syncBadge');
  await p.waitForTimeout(300);
  await p.fill('#inEmail', 'sunny@test.de');
  await p.fill('#inPass', 'geheim123');
  await p.click('.sheet__foot button:has-text("Anmelden")');
  await p.waitForTimeout(1500);

  const amPc = await p.evaluate(() => ({
    aktiv: Sync.active(),
    blocks: state.blocks.map(b => b.title),
    tasks: state.tasks.map(t => t.title),
    ziel: state.areas.find(a => a.id === "a2").plan.goal
  }));
  console.log('2) PC sieht den Plan vom Handy:', amPc);
  assert.deepEqual(await p.evaluate(() => [sternAm("2026-08-05")?.moment, !!sternAm("2026-08-06")]),
    ["Abend am See", false], "Nur ausdrücklich übernommene Sterne gelangen ins Konto");
  await p.screenshot({ path: 's3-pc-uebernommen.png' });

  // ---------- PC ändert, Handy holt ab ----------
  await p.evaluate(() => {
    const mon = mondayOf(anchor);
    sternAm("2026-08-05").moment = "Mondlicht";
    state.blocks.push({ id: "vom-pc", title: "Vorlesung", areaId: "a2", day: 2,
      date: iso(addDays(mon, 2)), repeat: "none", start: 600, end: 720, frog: false });
    save(); renderAll();
  });
  await p.waitForTimeout(2200);   // debounce abwarten

  await h.evaluate(() => Sync.pull());
  await h.waitForTimeout(1200);
  const handyNachPull = await h.evaluate(() => state.blocks.map(b => b.title).sort());
  console.log('3) Handy holt die PC-Änderung:', handyNachPull);
  assert.equal(await h.evaluate(() => sternAm("2026-08-05")?.moment), "Mondlicht");

  // ---------- Handy löscht, PC darf ihn nicht zurückbringen ----------
  await h.evaluate(() => {
    state.blocks = state.blocks.filter(b => b.id !== "vom-pc");
    delete state.days["stern:2026-08-05"];
    save();
  });
  await h.waitForTimeout(2200);
  await p.evaluate(() => Sync.pull());
  await p.waitForTimeout(1200);
  const pcNachLoeschen = await p.evaluate(() => ({
    titel: state.blocks.map(b => b.title).sort(),
    grabstein: !!state.tombs["vom-pc"]
  }));
  console.log('4) Gelöschtes bleibt gelöscht:', pcNachLoeschen);
  assert.equal(await p.evaluate(() => sternTage(state).length), 0);

  // ---------- Gleichzeitige Änderung: neuere gewinnt ----------
  await p.evaluate(() => {
    state.blocks.find(b => b.id === "fix1").title = "Arbeit (PC)";
    save();
  });
  await p.waitForTimeout(2200);
  await h.evaluate(() => {
    state.blocks.find(b => b.id === "fix1").title = "Arbeit (Handy, später)";
    save();
  });
  await h.waitForTimeout(2200);
  await p.evaluate(() => Sync.pull());
  await p.waitForTimeout(1200);
  const konflikt = await p.evaluate(() => state.blocks.find(b => b.id === "fix1").title);
  console.log('5) Bei Konflikt gewinnt die spätere Änderung:', konflikt);

  assert.equal(konflikt, "Arbeit (Handy, später)");
  assert.ok(pcNachLoeschen.grabstein && !pcNachLoeschen.titel.includes("Vorlesung"));

  // Beide Geräte lesen dieselbe Revision, bevor der erste PATCH starten darf.
  let anzahl = 0, freigeben;
  const bereit = new Promise(resolve => { freigeben = resolve; });
  const muster = "**/rest/v1/plans?*";
  const warten = async route => {
    if (route.request().method() === "PATCH" && ++anzahl <= 2) {
      if (anzahl === 2) freigeben();
      await bereit;
    }
    await route.continue();
  };
  await h.route(muster, warten);
  await p.route(muster, warten);
  const frist = setTimeout(freigeben, 6000);
  await Promise.all([h, p].map((pg, i) => pg.evaluate(async id => {
    state.tasks.push({ id, title: id, done: false, areaId: "a1" });
    save();
    await Sync.pull();
  }, "gleich" + i)));
  clearTimeout(frist);
  assert.equal(anzahl, 3, "Ein veralteter Schreibversuch wird genau einmal wiederholt");
  const frisch = await browser.newPage();
  await frisch.goto(U);
  await dismiss(frisch);
  await frisch.evaluate(async () => {
    await Sync.signInPassword("sunny@test.de", "geheim123");
    await Sync.afterSignIn();
  });
  for (const pg of [frisch, h, p]) {
    if (pg !== frisch) await pg.evaluate(() => Sync.pull());
    assert.deepEqual(await pg.evaluate(() => [Sync.status, ...state.tasks.map(t => t.id).sort()]),
      ["ok", "gleich0", "gleich1", "t1"]);
  }
  const reihenfolge = pg => pg.evaluate(() => state.tasks.map(t => t.id));
  const gemeinsam = await reihenfolge(frisch);
  for (const pg of [h, p, h, p]) {
    await pg.evaluate(() => Sync.pull());
    assert.deepEqual(await reihenfolge(pg), gemeinsam, "Beide Geräte zeigen die gleiche Reihenfolge");
  }
  assert.equal(anzahl, 3, "Keine weiteren Schreibzugriffe nach der Zusammenführung");
  await h.unroute(muster, warten);
  await p.unroute(muster, warten);
  await frisch.close();

  // ---------- Abmelden: lokaler Plan kommt zurück ----------
  await p.evaluate(() => Sync.signOut());
  await p.waitForTimeout(800);
  const nachAbmelden = await p.evaluate(() => ({
    aktiv: Sync.active(), speicherplatz: Store.scope, blocks: state.blocks.length
  }));
  console.log('6) Nach dem Abmelden:', nachAbmelden);
  assert.equal(await p.evaluate(() => sternAm("2026-08-06")?.moment), "Nur hier");

  // ---------- Wieder anmelden: Serverstand ist da ----------
  await kalender(p);
  await p.click('#syncBadge');
  await p.waitForTimeout(300);
  await p.fill('#inEmail', 'sunny@test.de');
  await p.fill('#inPass', 'geheim123');
  await p.click('.sheet__foot button:has-text("Anmelden")');
  await p.waitForTimeout(1500);
  const wieder = await p.evaluate(() => ({
    aktiv: Sync.active(), titel: state.blocks.map(b => b.title).sort()
  }));
  console.log('7) Wieder angemeldet:', wieder);

  // ---------- Falsches Passwort ----------
  await p.evaluate(() => Sync.signOut());
  await p.waitForTimeout(600);
  await kalender(p);
  await p.click('#syncBadge');
  await p.waitForTimeout(300);
  await p.fill('#inEmail', 'sunny@test.de');
  await p.fill('#inPass', 'falschesding');
  await p.click('.sheet__foot button:has-text("Anmelden")');
  await p.waitForTimeout(900);
  const fehler = await p.evaluate(() => {
    const m = document.getElementById('inMsg');
    return m ? m.textContent : '(kein Dialog)';
  });
  console.log('8) Falsches Passwort:', fehler);
  await p.screenshot({ path: 's4-falsches-passwort.png' });

  // ---------- Zweiter Nutzer bekommt nichts vom ersten ----------
  await p.click('.sheet__foot button:has-text("Abbrechen")');
  await p.waitForTimeout(200);
  await kalender(p);
  await p.click('#syncBadge'); await p.waitForTimeout(300);
  await p.click('#inSwap'); await p.waitForTimeout(200);
  await p.fill('#inEmail', 'freundin@test.de');
  await p.fill('#inPass', 'anderes123');
  await p.click('.sheet__foot button:has-text("Konto anlegen")');
  await p.waitForTimeout(1500);
  const zweiter = await p.evaluate(() => ({
    email: Sync.email,
    fremdeBloecke: state.blocks.filter(b => b.title.indexOf("Handy") >= 0 || b.title.indexOf("PC") >= 0).length,
    speicherplatz: Store.scope
  }));
  console.log('9) Zweiter Nutzer getrennt:', zweiter);
  assert.equal(await p.evaluate(() => sternTage(state).length), 0, "Zweites Konto erhält keine lokalen Sterne");

  // ---------- Offline: Änderung geht nicht verloren ----------
  await pc.setOffline(true);
  await p.evaluate(() => {
    const mon = mondayOf(anchor);
    state.blocks.push({ id: "offline1", title: "Ohne Netz", areaId: "a1", day: 3,
      date: iso(addDays(mon, 3)), repeat: "none", start: 900, end: 960, frog: false });
    save();
  });
  await p.waitForTimeout(2200);
  const imOffline = await p.evaluate(() => ({ status: Sync.status, drin: state.blocks.some(b => b.id === "offline1") }));
  await pc.setOffline(false);
  await p.evaluate(() => Sync.retryPending());
  await p.waitForTimeout(1500);
  const nachOffline = await p.evaluate(() => Sync.status);
  console.log('10) Offline und zurück:', { imOffline, danach: nachOffline });

  console.log('\n=== Fehler ==='); console.log(errors.length ? errors : 'keine');
  await browser.close();
  assert.equal(zweiter.fremdeBloecke, 0);
  assert.equal(nachOffline, "ok");
  assert.deepEqual(errors.filter(e => e.includes("PAGEERROR")), []);
})().catch(e => { console.error(e); process.exit(1); });
