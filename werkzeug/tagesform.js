// Eine leise Ansicht braucht dieselben Termine und Wege wie die normale.
// Die Pause vor dem nächsten Termin darf weder Einträge noch Arbeit erzeugen.
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, webkit } = require("playwright");

(async () => {
  const br = process.env.WP_ENGINE === "webkit" ? await webkit.launch() :
    await chromium.launch({ executablePath:process.env.WP_CHROMIUM });
  try {
    const p = await br.newPage({ viewport:{ width:320, height:568 }, isMobile:true,
      hasTouch:true, timezoneId:"Europe/Berlin", reducedMotion:"no-preference" });
    const datei = pathToFileURL(path.resolve(__dirname, "..", "index.html")).href;
    const fehler = [];
    p.on("pageerror", e => fehler.push(e.message));
    p.setDefaultTimeout(7500);
    const zeit = t => p.clock.setFixedTime(new Date("2026-12-16T"+t+":00+01:00"));
    const tab = async v => {
      await p.tap("#tabbar [data-view="+v+"]");
      await p.waitForFunction(v => document.body.dataset.mview===v && !$("#main.is-wechsel"),v);
    };
    const plan = () => p.evaluate(() => JSON.stringify([state.blocks,state.tasks]));
    await zeit("10:24");
    await p.goto(datei+"?beispiel");
    await p.waitForFunction(() => syncSettled);
    await p.evaluate(() => {
      state.areas.forEach(a => a.plan.must = false);
      renderAll();
      return document.fonts.ready;
    });
    const vorher = await plan();
    assert.ok(await p.isVisible(".sugbar__accept"));
    assert.ok(await p.isVisible("#agendaHero"));
    await p.tap("#formZeigen");
    await p.tap(".energy__opt[data-lvl=low]");
    await p.waitForFunction(() => {
      const r = $("#energyAct button").getBoundingClientRect();
      return r.top >= $("#kopf").getBoundingClientRect().bottom - 1 &&
        r.bottom <= $("#sugBar").getBoundingClientRect().top + 1;
    });
    assert.ok(await p.isHidden(".sugbar__accept"), "Keine hervorgehobene Sammelaktion bei wenig Energie");
    assert.equal(await p.getAttribute(".sugbar__close","aria-expanded"),"false");
    assert.ok(await p.isVisible("#agendaHero"));
    assert.ok(await p.isVisible("#ruhigeVorschlaege summary"));
    assert.ok(!await p.isVisible("#ruhigeVorschlaege [data-vorschlag-ok]"));
    await p.tap("#energyAct button");
    assert.ok(await p.isVisible("#reliefList .reliefrow"));
    await p.keyboard.press("Escape");
    await p.locator("#ruhigeVorschlaege summary").press("Enter");
    await p.waitForSelector("#ruhigeVorschlaege[open] [data-vorschlag-ok]");
    await p.evaluate(() => aktualisiereUhr());
    assert.equal(await p.evaluate(() => document.activeElement.matches("#ruhigeVorschlaege summary")),true);
    assert.ok(await p.isVisible("#ruhigeVorschlaege[open] [data-vorschlag-ok]"));
    await p.tap(".sugbar__close");
    assert.ok(await p.isVisible(".sugbar__accept"));
    await tab("plan");
    assert.ok(await p.isVisible(".sugbar__accept"));
    await tab("ziele");
    assert.equal(await p.locator(".stein.is-fall").count(),0);
    await tab("heute");
    assert.equal(await p.getAttribute(".sugbar__close","aria-expanded"),"true");
    assert.equal(await plan(),vorher,"Ansehen, Öffnen und Tagesform erhalten alle Einträge");
    await p.tap(".sugbar__close");
    await tab("plan");
    assert.ok(await p.isVisible(".sugbar__accept"));
    await tab("heute");
    assert.ok(await p.isHidden(".sugbar__accept"));
    // Der ortslose Winterhimmel hat auch ohne Wetterdienst Schneeflocken.
    await p.evaluate(() => { SeeOrt.setzen(null); himmelGeaendert(); });
    assert.deepEqual(await p.evaluate(() => {
      const el = $("#agendaHero");
      jubel(el,142,true);
      return [document.querySelectorAll(".jubel").length,
        document.querySelectorAll(".waldleben *").length > 0 &&
          [...document.querySelectorAll(".waldleben *")].every(e => getComputedStyle(e).animationName === "none")];
    }),[0,true]);
    await p.evaluate(() => {
      selectedDayIdx = 3;
      renderAll();
    });
    assert.ok(await p.isVisible(".sugbar__accept"),"Morgen ist ein eigener Tag");
    await p.evaluate(() => { selectedDayIdx = 2; renderAll(); });
    if (await p.getAttribute("#formZeigen","aria-expanded") === "false") await p.tap("#formZeigen");
    await p.tap(".energy__opt[data-lvl=mid]");
    assert.ok(await p.isVisible(".sugbar__accept"));
    assert.equal(await p.locator("#ruhigeVorschlaege").count(),0);
    assert.equal(await plan(),vorher);

    await p.setViewportSize({width:390,height:844});
    await zeit("13:30");
    await p.evaluate(() => {
      const datum = currentDayIso();
      state.orte = [{id:"buero",name:"Büro"},{id:"stadt",name:"Stadt"}];
      state.wege = {};
      const block = { areaId:state.areas[0].id, date:datum, at:Date.now() };
      state.blocks = [
        { ...block, id:"vor", title:"Büro", start:530, end:780, ortId:"buero" },
        { ...block, id:"nach", title:"Verabredung", start:840, end:900, ortId:"stadt" }
      ];
      renderAll();
    });
    assert.match(await p.innerText(".pausenmoment"),/halbe Stunde/);
    assert.ok(await p.evaluate(() => $("#agendaZeit").innerText.includes("22:00")), "Größtes Planungsfenster bleibt erhalten");
    const planPause = await plan();
    const ohnePause = async grund => assert.equal(await p.locator(".pausenmoment").count(),0,grund);
    await p.evaluate(() => { state.wege[wegKey("buero","stadt")] = 30; renderAgenda(); });
    await ohnePause("Fahrt beginnt jetzt");
    const ausgang = await p.evaluate(() => {
      state.areas.push({ ...state.areas[0], id:"andererBereich", kalender:{ id:"firma", name:"Arbeit" } });
      const b = state.blocks[0], alt = { ...b };
      Object.assign(b, { areaId:"andererBereich", end:810, title:"Anderer Plan" });
      renderAgenda();
      return alt;
    });
    await ohnePause("Die Abfahrt zählt auch direkt nach einem Termin in einem anderen Plan");
    assert.ok(!(await p.innerText("#agenda")).includes("Anderer Plan"));
    await p.evaluate(alt => {
      Object.assign(state.blocks[0],{ id:"andererTermin", start:780, ortId:"stadt" });
      state.blocks.push(alt);
      renderAgenda();
    },ausgang);
    assert.equal(await p.innerText(".abfahrt--jetzt"),"Jetzt los");
    await ohnePause("Eigene Abfahrt und Pausengruß schließen einander aus");
    await p.evaluate(() => { state.blocks[0] = state.blocks.pop(); state.areas.pop(); });
    await p.evaluate(() => {
      state.blocks.splice(1,0,{ ...state.blocks[1], id:"gleichzeitig", ortId:"buero" });
      renderAgenda();
    });
    assert.equal(await p.innerText(".abfahrt--jetzt"),"Jetzt los");
    await ohnePause("Auch bei einem gleichzeitigen Termin am bisherigen Ort zählt die Abfahrt");
    await p.evaluate(() => state.blocks.splice(1,1));
    await p.evaluate(() => {
      state.wege = {};
      dayMeta(currentDayIso()).energy = "low"; renderAgenda();
    });
    assert.match(await p.innerText(".pausenmoment"),/frei bleiben/);
    assert.equal(await plan(),planPause);
    await p.evaluate(() => {
      state.blocks.push({ ...state.blocks[0], id:"flex", grob:true, dauer:25, teil:"nm" });
      renderAgenda();
    });
    await ohnePause("Noch ein offener flexibler Plan");
    await p.evaluate(() => {
      state.blocks.pop();
      state.blocks.push({ ...state.blocks[0], id:"entwurf", start:815, end:830, sug:true });
      renderAgenda();
    });
    await ohnePause("Noch ein Vorschlag in dieser Lücke");
    await p.evaluate(() => {
      state.blocks.pop();
      dayMeta(currentDayIso()).frei=true;
      renderAgenda();
    });
    await ohnePause("Bewusst frei");
    await zeit("14:01");
    await p.evaluate(() => { delete state.days[currentDayIso()]; aktualisiereUhr(); });
    assert.ok(await p.isVisible("#agendaHero"));
    await ohnePause("Laufender Termin");
    assert.equal(await p.getAttribute("#tabMinute","transform"),"rotate(6 12 12)");
    assert.equal(await p.getAttribute("#tabStunde","transform"),"rotate(60.5 12 12)");
    assert.deepEqual(fehler,[]);
    console.log("Tagesform, erreichbare Entlastung, Vorschläge, freie Pause, Wege und Tab-Uhr geprüft");
  } finally { await br.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
