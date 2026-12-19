/* Urlaub und Feiertage im echten Editor, bei der Planung und im Export.
   Nur lokale, synthetische Pläne. Auch mit WP_ENGINE=webkit. */
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, webkit } = require("playwright");

(async () => {
  const br = process.env.WP_ENGINE === "webkit" ? await webkit.launch() :
    await chromium.launch({ executablePath:process.env.WP_CHROMIUM });
  try {
    const fehler = [];
    async function start(mobil) {
      const p = await br.newPage({ viewport:mobil ? { width:320,height:568 } : { width:1440,height:940 },
        isMobile:mobil, hasTouch:mobil, timezoneId:"Europe/Berlin", reducedMotion:"reduce" });
      p.on("pageerror", e => fehler.push(e.message));
      p.setDefaultTimeout(5500);
      await p.clock.setFixedTime(new Date("2026-12-21T07:00:00+01:00"));
      await p.goto(pathToFileURL(path.resolve(__dirname,"..","index.html")).href + "?beispiel");
      await p.waitForFunction(() => syncSettled);
      await p.evaluate(() => {
        closeModal({ sofort:true });
        state = freshState(); migrate(state); state.profile.name = "Sunny";
        const mon = mondayOf(new Date());
        state.blocks = [0,1,2,3,4].map(day => ({
          id:"job"+day, areaId:state.areas[0].id, repeat:"weekly", date:iso(addDays(mon,day)),
          since:iso(addDays(mon,day)), day, start:480, end:990, title:"Arbeit"
        }));
        state.blocks.push({ id:"sport", title:"Yoga", areaId:state.areas[2].id,
          start:1080, end:1140, date:iso(mon), day:0, repeat:"weekly" });
        save(); setView("heute"); renderAll();
      });
      return p;
    }
    const p = await start(false);
    const arbeit = p.locator(".agenda__row--zeit .agenda__body").filter({hasText:"Arbeit"}).first();
    await arbeit.click();
    async function passt(page) {
      assert.ok(await page.locator(".sheet").evaluate(s => {
        s.scrollLeft = 100;
        return s.scrollLeft === 0 && s.scrollWidth <= s.clientWidth;
      }));
    }
    await passt(p);
    assert.ok(await p.locator(".sheet__foot--eintrag").evaluate(f => {
      const knoepfe = [...f.querySelectorAll("button")].map(b => b.getBoundingClientRect());
      return knoepfe.length === 4 && knoepfe.every(r => r.top === knoepfe[0].top && r.right <= f.getBoundingClientRect().right);
    }));
    await p.selectOption("#bUmfang","einzeln");
    assert.ok(await p.isHidden("#bPause"));
    await p.selectOption("#bUmfang","alle");
    await p.click("#bPause");
    assert.equal(await p.locator("#pauseListe input:checked").count(),5);
    assert.equal(await p.inputValue("#pauseBis"),"2027-01-03");
    assert.match(await p.innerText("#pauseInfo"),/10 Termine.*4\. Jan/);
    await p.fill("#pauseBis","2026-12-20");
    assert.ok(await p.isDisabled("#pauseOK"));
    await p.fill("#pauseBis","2027-01-03");
    await p.fill("#pauseVon","2026-12-22");
    assert.equal(await p.inputValue("#pauseBis"),"2027-01-03");
    await p.fill("#pauseVon","2026-12-21");
    await p.click("#pauseOK");
    assert.deepEqual(await p.evaluate(() => {
      const di = weekDays().find(d => d.key === "2026-12-22");
      return [state.blocks.length, istFrei(di.key), freeGaps(di,{}).some(g => g.start <= 540 && g.end >= 600),
        onDay(state.blocks[5],"2026-12-21",0), onDay(state.blocks[0],"2027-01-04",0)];
    }),[6,false,true,true,true]);
    await p.evaluate(() => newBlock(1,"2026-12-22",540,600));
    await p.fill("#bTitle","Frühstück");
    await p.click(".sheet__foot--eintrag .btn--primary");
    assert.ok(await p.evaluate(() => state.blocks.some(b => b.title === "Frühstück" && b.date === "2026-12-22" && b.start === 540)));
    await p.evaluate(() => editBlock(state.blocks.at(-1).id));
    await passt(p);
    const verwalten = async page => {
      await page.evaluate(() => settingsSheet());
      await page.click('[data-ziel="pausen"]');
    };
    await verwalten(p);
    await p.click("#pauseBW");
    assert.match(await p.innerText("#pauseInfo"),/Heilige Drei Könige/);
    await p.click("#pauseOK");
    assert.deepEqual(await p.evaluate(() => {
      const b = state.blocks[2];
      const kopie = JSON.parse(JSON.stringify(state));
      migrate(kopie);
      const link = planLinkLesen(new URL(planLinkBauen(null)).hash);
      const kalender = kalenderIcs();
      return [onDay(b,"2027-01-06",2), onDay(b,"2027-01-13",2), suchDatum(b,"2026-12-21",true),
        onDay(state.blocks[3],"2027-05-27",3), onDay(state.blocks[0],"2027-03-29",0),
        onDay(state.blocks[5],"2027-03-29",0), onDay(state.blocks[0],"2029-01-01",0),
        onDay(kopie.blocks[2],"2027-01-06",2), link.blocks[2][20].length,
        kalender.includes("EXDATE:20261222T080000"), kalender.includes("EXDATE:20270106T080000"),
        (kalender.match(/EXDATE:20261225T080000/g) || []).length];
    }),[false,true,"2027-01-13",false,false,true,false,false,2,true,true,1]);
    console.log("Zwei Wochen Urlaub, freier Vormittag, Rückkehr, Feiertage BW, Link und ICS OK");

    const m = await start(true);
    await m.evaluate(() => { auslassen(state.blocks[1],"2026-12-29"); save(); });
    await verwalten(m);
    await passt(m);
    await m.locator("#pauseListe label").last().tap();
    assert.match(await m.innerText("#pauseInfo"),/7 Termine/);
    await m.tap("#pauseOK");
    assert.ok(await m.evaluate(() => onDay(state.blocks[4],"2026-12-25",4)));
    await m.clock.setFixedTime(new Date("2026-12-23T09:00:00+01:00"));
    await verwalten(m);
    await m.tap("#pauseAktiv button");
    assert.deepEqual(await m.evaluate(() => {
      const di = state.blocks[1], mi = state.blocks[2];
      const heute = onDay(mi,"2026-12-23",2);
      const vorher = onDay(di,"2026-12-22",1);
      const manuell = onDay(di,"2026-12-29",1);
      undoLast();
      return [vorher,heute,manuell,onDay(state.blocks[2],"2026-12-23",2)];
    }),[false,true,false,false]);
    assert.deepEqual(await m.evaluate(() => {
      const b = { ...state.blocks[0], id:"nacht", start:1320, end:1440, repeat:"mo-fr" };
      const z = zweiterNachtteil(b,180);
      state.blocks.push(b,z);
      const tage = [onDay(z,"2026-12-22",1),onDay(z,"2027-01-05",1)];
      const neu = serieTeilen(b,nachtPaar(b),"2026-12-28");
      setzeSerienpausen(b,[null, {von:"2026-02-31",bw:true}, {von:"2026-12-01"}, {von:"2026-12-01",bis:"9999-12-31"}]);
      return [...tage,onDay(neu,"2026-12-31",3),onDay(nachtPaar(neu).zweit,"2027-01-01",4),!!b.pausen];
    }),[false,true,false,false,false]);
    await p.evaluate(() => {
      state.blocks = ["2026-12-21","2026-12-28"].map((since,i) => ({
        ...state.blocks[0], id:"schicht"+i, date:since, since, repeat:"2wochen", pausen:undefined
      }));
      save(); renderAll();
    });
    await verwalten(p);
    assert.match(await p.innerText("#pauseListe"),/21\. Dez[\s\S]*28\. Dez/);
    await p.locator("#pauseListe label").first().click();
    await p.click("#pauseOK");
    assert.deepEqual(await p.evaluate(() => state.blocks.map(b => onDay(b,b.since,0))),[true,false]);
    assert.deepEqual(fehler,[]);
    console.log("Schmaler Bildschirm, einzelne Tage, Aufheben, Undo, Nachtpaar und Teilung OK");
  } finally { await br.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
