/* Kalender und Serienpausen im Zusammenspiel. Ausschließlich lokale
   Testpläne, auch mit WP_ENGINE=webkit. */
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, webkit } = require("playwright");

(async () => {
  const br = process.env.WP_ENGINE === "webkit" ? await webkit.launch() :
    await chromium.launch({ executablePath:process.env.WP_CHROMIUM });
  const url = pathToFileURL(path.resolve(__dirname, "..", "index.html")).href;
  const fehler = [];
  async function start(width, tag = "2026-12-21", einrichten = false, bewegung = "reduce") {
    const mobil = width < 800;
    const p = await br.newPage({ viewport:{ width, height:width === 320 ? 568 : mobil ? 844 : 940 },
      isMobile:mobil, hasTouch:mobil, locale:"de-DE", timezoneId:"Europe/Berlin", reducedMotion:bewegung });
    p.on("pageerror", e => fehler.push(e.message));
    p.setDefaultTimeout(7500);
    await p.clock.setFixedTime(new Date(tag + "T07:15:00+01:00"));
    await p.goto(url + (einrichten ? "" : "?beispiel"));
    await p.waitForFunction(() => syncSettled);
    if (!einrichten) await p.evaluate(woche);
    await p.evaluate(() => document.fonts.ready);
    return p;
  }
  function woche() {
    closeModal({ sofort:true });
    state = freshState(); migrate(state); state.profile.name = "Test";
    const mon = mondayOf(new Date());
    const areaId = state.areas[0].id;
    state.blocks = [0,1,2,3,4].map(day => ({
      id:"arbeit"+day, areaId, day, repeat:"weekly", date:iso(addDays(mon,day)), since:iso(addDays(mon,day)),
      start:480, end:990, title:day === 1 ? "Homeoffice" : "Arbeit"
    }));
    const fr = state.blocks[4];
    // Gleicher Bereich, anderer Zweck. Gleicher Titel, anderer Plan.
    const fremd = state.areas.at(-1);
    fremd.kalender = { id:"reise", name:"Reise", emoji:"🌊" };
    state.blocks.push({ ...fr, id:"kurs", title:"Yoga", start:1050,end:1110 },
      { ...fr, id:"reise", areaId:fremd.id },
      { ...fr, id:"reiseTag", title:"Reisebeginn", repeat:"none", grob:true, ganztag:true, areaId:fremd.id });
    state.tasks = [{ id:"post", title:"Post", areaId, frist:"2026-12-23", done:false },
      { id:"koffer", title:"Koffer", areaId:fremd.id, frist:"2026-12-24", done:false }];
    migrate(state); save(); setView("heute"); renderAll();
  }
  const stand = p => p.evaluate(() => JSON.stringify([state.blocks, state.tasks, iso(anchor), selectedDayIdx]));
  const passt = async p => assert.ok(await p.locator(".sheet").evaluate(s => {
    s.scrollLeft = 100;
    return s.scrollLeft === 0 && s.scrollWidth <= s.clientWidth + 1;
  }), "Dialog ist seitlich fest");
  try {
    const p = await start(320);
    const vorher = await stand(p);
    if (!await p.isVisible("#weekLabel")) await p.tap("#anzeige");
    await p.tap("#weekLabel");
    await passt(p);
    const reiter = p.locator(".kalenderWahl button");
    assert.deepEqual(await reiter.allTextContents(), ["Woche","Monat","Ausblick"]);
    assert.ok(await reiter.evaluateAll(bs => bs.every(b => b.scrollWidth <= b.clientWidth &&
      b.getBoundingClientRect().height >= 44)));
    assert.match(await p.innerText(".freizeitrow[data-date='2026-12-25']"), /1\. Weihnachtstag[\s\S]*Arbeit 08:00/);
    await p.tap("#freizeitNext");
    const kw = await p.innerText("#freizeitTitel");
    assert.match(kw, /KW 53/);
    await p.tap("#monatAusblick");
    assert.equal(await p.locator(".kalender .weeknav button:visible").count(),0);
    assert.match(await p.innerText(".kommt"),/Post/);
    assert.doesNotMatch(await p.innerText(".kommt"),/Reisebeginn|Koffer/);
    assert.equal(await p.locator(".kommt__row.is-feiertag").count(),3);
    assert.equal(await p.locator(".kommt__pruefen").count(),2);
    await p.locator(".kommt__pruefen").last().tap();
    assert.match(await p.innerText("#pauseAnlass"),/Neujahr/);
    await p.tap("#pauseZu");
    await passt(p);
    await p.locator(".kalender").evaluate(s => { s.scrollTop = s.scrollHeight; });
    assert.ok(await p.locator(".kalenderKopf").evaluate(h =>
      Math.abs(h.getBoundingClientRect().top - h.parentElement.getBoundingClientRect().top) < 3));
    await p.tap("#monthBtn");
    assert.equal(await p.getAttribute(".monatweek[aria-current]","data-monday"),"2026-12-28");
    await p.tap("#monatAusblick");
    await p.tap("#wocheBtn");
    assert.equal(await p.innerText("#freizeitTitel"),kw);
    assert.ok(await p.isVisible("#kwPlanen"));
    await p.tap("#kalenderHeute");
    await p.tap(".kalender .feiertagsfrage");
    await passt(p);
    assert.equal(await p.getAttribute("#pauseZeit","aria-pressed"),"true");
    assert.equal(await p.locator("#pauseListe input:visible:checked").count(),1);
    await p.tap("#pauseBW");
    assert.equal(await p.getAttribute("#pauseBW","aria-pressed"),"true");
    assert.ok(await p.locator("#pauseInfo").evaluate(el => el.getBoundingClientRect().bottom <
      document.querySelector(".serienpause .sheet__foot").getBoundingClientRect().top));
    assert.equal(await p.locator("#pauseListe input:checked").count(),5);
    assert.equal(await p.locator("#pauseListe input").count(),6);
    await p.tap("#pauseZeit");
    assert.match(await p.innerText("#pauseInfo"),/28\. Dez/);
    assert.match(await p.innerText("#pauseOK"),/1 Termin/);
    await p.tap("#pauseZu");
    assert.equal(await stand(p),vorher);
    await p.tap("#monthBtn");
    await p.tap(".kalender .feiertagsfrage");
    await p.tap("#pauseOK");
    assert.deepEqual(await p.evaluate(() => [state.blocks.filter(b => b.pausen).map(b => b.id),
      onDay(state.blocks[4],"2026-12-25",4),onDay(state.blocks[4],"2027-01-01",4)]),[["arbeit4"],false,true]);
    assert.ok(await p.isVisible("#monatGrid"));
    assert.ok(await p.isHidden(".kalender .feiertagsfrage"));
    await p.tap(".kalenderMeldung [data-undo] button");
    assert.equal(await stand(p),vorher);
    await p.tap(".kalender .feiertagsfrage");
    await p.tap("#pauseBW");
    await p.tap("#pauseOK");
    assert.deepEqual(await p.evaluate(() => [onDay(state.blocks[0],"2027-03-29",0),
      onDay(state.blocks[2],"2027-01-06",2),onDay(state.blocks[2],"2027-01-13",2),
      onDay(state.blocks[5],"2026-12-25",4),onDay(state.blocks[6],"2026-12-25",4)]),[false,false,true,true,true]);
    await p.tap("#monatAusblick");
    assert.match(await p.innerText(".kommt"),/Arbeit pausiert/);
    assert.equal(await p.locator(".kommt__pruefen").count(),0);
    await p.tap("#ausblickPause");
    assert.match(await p.innerText("#pauseInfo"), /8 Termine.*4\. Jan/);
    await p.tap("#pauseOK");
    assert.equal(await p.locator(".kommt__aendern").count(),1);
    await p.tap(".kommt__aendern");
    assert.ok(await p.isDisabled("#pauseOK"));
    await p.fill("#pauseBis","2026-12-27");
    assert.match(await p.innerText("#pauseInfo"),/4 Termine.*28\. Dez/);
    await p.tap("#pauseOK");
    assert.deepEqual(await p.evaluate(() => [onDay(state.blocks[0],"2026-12-21",0),
      onDay(state.blocks[0],"2026-12-28",0),onDay(state.blocks[4],"2027-01-01",4)]),[false,true,false]);
    await p.clock.setFixedTime(new Date("2026-12-23T09:00:00+01:00"));
    await p.evaluate(() => aktualisiereUhr());
    await p.tap(".kommt__aendern");
    assert.equal(await p.inputValue("#pauseVon"),"2026-12-23");
    await p.tap("#pauseAktiv button");
    assert.deepEqual(await p.evaluate(() => [onDay(state.blocks[1],"2026-12-22",1),
      onDay(state.blocks[2],"2026-12-23",2),onDay(state.blocks[4],"2026-12-25",4)]),[false,true,false]);
    assert.equal(await p.locator(".kommt__aendern").count(),0);
    await p.close();
    console.log("Kalender, Einzeltag, Jahresregel, Rückgängig, Urlaub und vorzeitige Rückkehr OK");

    // Innerhalb eines Frames prüfen, bevor eine Blende den Fehler verdecken könnte.
    // Echte Gerätegesten per Chromium-Protokoll deckt zusätzlich ausblick.js ab.
    for (const bewegung of ["no-preference","reduce"]) {
      const touch = await start(320,"2026-12-21",false,bewegung);
      const alt = await stand(touch);
      await touch.evaluate(() => monatSheet());
      const messung = await touch.locator(".kalender").evaluate(s => {
        let ueberstand = 0, gezogen = false, laufend = 0;
        const messen = () => {
          s.scrollLeft = 100;
          ueberstand = Math.max(ueberstand, s.scrollLeft, s.scrollWidth - s.clientWidth);
        };
        const grid = s.querySelector("#monatGrid");
        const senden = (name, x) => {
          const e = new Event(name,{ bubbles:true });
          Object.defineProperty(e, "touches", { value:x == null ? [] : [{clientX:x,clientY:190}] });
          grid.dispatchEvent(e);
          messen();
        };
        const monate = [];
        for (const [dx,abbruch] of [[105,true],[32,false],[-120,false],[150,false]]) {
          senden("touchstart",150);
          senden("touchmove",150+dx);
          gezogen ||= !!grid.style.transform;
          senden(abbruch ? "touchcancel" : "touchend");
          const a = grid.blende;
          if (a && a.playState === "running") {
            a.currentTime = 90;
            messen();
          }
          laufend = Math.max(laufend,grid.getAnimations().filter(a => a.playState === "running").length);
          monate.push(s.querySelector("#monatTitel").textContent);
        }
        grid.querySelector("button.monatcell").dispatchEvent(new MouseEvent("click", {bubbles:true,detail:1}));
        for (const id of ["monatAusblick","wocheBtn","monthBtn","monatAusblick"]) {
          s.querySelector("#"+id).click();
          messen();
        }
        return { ueberstand, gezogen, laufend, monate };
      });
      assert.deepEqual(messung.monate,["Dezember 2026","Dezember 2026","Januar 2027","Dezember 2026"]);
      assert.equal(messung.gezogen,bewegung !== "reduce");
      assert.equal(messung.laufend,bewegung === "reduce" ? 0 : 1);
      assert.ok(messung.ueberstand <= 1, "Blättern verschiebt das Fenster nicht");
      assert.ok(await touch.getByRole("dialog",{name:"Ausblick"}).isVisible());
      await passt(touch);
      assert.equal(await stand(touch),alt);
      await touch.tap("#kalenderHeute");
      assert.match(await touch.innerText("#freizeitTitel"),/KW 52/);
      await touch.close();
    }
    console.log("Wischen, Abbruch, schnelle Wechsel und reduzierte Bewegung OK");

    const d = await start(1440,"2026-12-01",false,"no-preference");
    await d.evaluate(() => {
      // Ein Geburtstag liegt auf den vier freien Tagen, aber niemand hat Urlaub genommen.
      state.blocks.push({ id:"fest", title:"Geburtstag", date:"2026-12-21", bis:"2026-12-24",
        repeat:"none", grob:true, ganztag:true, teil:"mo", dauer:0, areaId:"a1", day:0, start:0,end:0 });
      save(); renderAll();
    });
    const vorTipp = await stand(d);
    await d.click("#weekLabel");
    await d.click("#monatAusblick");
    const ersteOption = d.locator(".tipp__opt").first();
    assert.match(await ersteOption.innerText(),/Arbeit pausieren/);
    await ersteOption.focus();
    await d.keyboard.press("Enter");
    assert.equal(await d.inputValue("#pauseVon"),"2026-12-19");
    assert.equal(await d.inputValue("#pauseBis"),"2026-12-27");
    await passt(d);
    await d.keyboard.press("Escape");
    assert.equal(await stand(d),vorTipp);
    assert.ok(await d.evaluate(() => document.activeElement?.classList.contains("tipp__opt")));
    assert.ok(await ersteOption.evaluate(o => o.getBoundingClientRect().top >=
      document.querySelector(".kalenderKopf").getBoundingClientRect().bottom));
    await ersteOption.click();
    await d.click("#pauseBW");
    assert.ok(await d.isHidden("#pauseEintragen"));
    await d.click("#pauseZeit");
    await d.fill("#pauseVon","2026-12-21");
    for (const ende of ["2026-12-20","2027-12-22"]) {
      await d.fill("#pauseBis",ende);
      assert.ok(await d.isDisabled("#pauseEintragen"));
      assert.ok(await d.isDisabled("#pauseOK"));
      assert.match(await d.innerText("#pauseInfo"),/1 bis 366/);
    }
    await d.fill("#pauseVon","2026-11-30");
    await d.fill("#pauseBis","2026-12-23");
    assert.ok(await d.isDisabled("#pauseOK"));
    await d.fill("#pauseVon","2026-12-21");
    await d.fill("#pauseBis","2026-12-23");
    await d.click("#pauseEintragen");
    assert.equal(await d.inputValue("#bDatum"),"2026-12-21");
    assert.equal(await d.inputValue("#bBis"),"2026-12-23");
    assert.equal(await d.inputValue("#bTitle"),"Urlaub");
    assert.equal(await stand(d),vorTipp);
    await d.keyboard.press("Escape");
    await d.evaluate(() => ausblickSheet());
    await ersteOption.click();
    await d.click("#pauseOK");
    assert.ok(await ersteOption.evaluate(el => el.classList.contains("is-da")));
    const rueck = d.locator(".kalenderMeldung [data-undo] button");
    await rueck.focus();
    await d.keyboard.press("Enter");
    assert.match(await ersteOption.innerText(),/Arbeit pausieren/);
    // Ein anderer Tab hat seit der Vorschau einen Eintrag geändert.
    await ersteOption.click();
    await d.evaluate(() => { state.blocks[0].title = "Freiwilliger Dienst"; save(); });
    await d.click("#pauseOK");
    assert.ok(await d.evaluate(() => !state.blocks.some(b => b.pausen)));
    await d.evaluate(() => {
      closeModal({ sofort:true });
      dayMeta(currentDayIso()).energy = "low"; renderAll(); freizeitSheet();
      document.querySelector("#monthBtn").click(); document.querySelector("#monatAusblick").click();
    });
    assert.ok(await d.locator(".kalender").evaluate(s =>
      !s.getAnimations({ subtree:true }).some(a => a.playState === "running")));
    await d.close();
    console.log("Brückentipp, Entwurf, Tastatur, Planwechsel und wenig Bewegung OK");

    const tag = await start(320);
    await tag.tap("#tabbar [data-view=plan]");
    await tag.tap("#wochenListe");
    const fr = "#wochenZeilen button:nth-child(5)";
    assert.match(await tag.innerText(fr),/Arbeit[\s\S]*1\. Weihnachtstag/);
    assert.doesNotMatch(await tag.innerText(fr),/Gesperrt/);
    await tag.tap(fr);
    const hinweis = tag.locator("button.planhead__feiertag");
    assert.ok(await hinweis.evaluate(b => b.offsetHeight >= 44 && b.getBoundingClientRect().right <= innerWidth));
    await hinweis.tap();
    assert.match(await tag.innerText("#pauseAnlass"),/1\. Weihnachtstag/);
    await tag.tap("#pauseOK");
    assert.equal(await hinweis.count(),0);
    assert.match(await tag.innerText(".planhead__feiertag"),/Arbeit pausiert/);
    await tag.tap("#wochenListe");
    assert.match(await tag.innerText(fr),/1\. Weihnachtstag[\s\S]*Arbeit pausiert/);
    await tag.tap(fr);
    await tag.evaluate(() => monatSheet());
    await tag.tap("#monatNext");
    const januar = tag.locator("#monatFeiertage .feiertagsfrage");
    assert.equal(await januar.count(),2);
    assert.match(await januar.first().innerText(),/Neujahr/);
    await januar.last().tap();
    assert.match(await tag.innerText("#pauseAnlass"),/Heilige Drei Könige/);
    await tag.tap("#pauseOK");
    assert.equal(await januar.count(),1);
    assert.match(await januar.first().innerText(),/Neujahr/);
    await tag.evaluate(() => {
      closeModal({ sofort:true });
      state.blocks.push({ id:"einmal",title:"Arbeit",areaId:"a1",date:"2026-12-23",day:2,
        start:600,end:840,repeat:"none" });
      save(); renderAll(); editBlock("arbeit0","2026-12-21");
    });
    await tag.tap("#bPause");
    assert.equal(await tag.locator("#pauseListe input:checked").count(),5);
    assert.match(await tag.innerText("#pauseInfo"),/9 Termine.*23\.12\..*10:00.*4\. Jan/);
    await tag.tap("#pauseZu");
    await tag.evaluate(() => {
      closeModal({ sofort:true });
      settingsSheet();
    });
    await tag.tap('[data-ziel="pausen"]');
    assert.equal(await tag.locator("#pauseListe input:checked").count(),5);
    assert.match(await tag.innerText("#pauseInfo"),/9 Termine.*23\.12\..*10:00/);
    // Selbst nach langem Scrollen und mehr als acht früheren Fristen
    // soll genau die gespeicherte Pause sichtbar und direkt änderbar sein.
    await tag.evaluate(() => {
      closeModal({ sofort:true });
      for (let i=0; i<10; i++) state.tasks.push({ id:"noch"+i, title:"Frist "+i, areaId:"a1", frist:"2026-12-24" });
      save(); ausblickSheet();
      const s = document.querySelector(".kalender");
      s.scrollTop = s.scrollHeight;
    });
    await tag.tap("#ausblickPause");
    assert.deepEqual(await tag.locator("#pauseListe label:has(input:checked) small").evaluateAll(
      zeilen => zeilen.map(z => z.textContent.slice(0,2))),["Mo","Di","Mi","Do","Fr"]);
    await tag.fill("#pauseVon","2027-01-18");
    await tag.tap("#pauseOK");
    const gespeichert = tag.locator(".kommt__row:focus");
    await gespeichert.waitFor();
    assert.ok(await gespeichert.evaluate(b => {
      const r = b.getBoundingClientRect();
      return r.top >= document.querySelector(".kalenderKopf").getBoundingClientRect().bottom - 1 &&
        r.bottom <= document.querySelector(".kalender .sheet__foot").getBoundingClientRect().top + 1;
    }), "Die Bestätigung lässt die neue Pause vollständig sichtbar");
    await tag.keyboard.press("Enter");
    assert.equal(await tag.inputValue("#pauseVon"),"2027-01-18");
    assert.equal(await tag.inputValue("#pauseBis"),"2027-01-31");
    await tag.close();
    console.log("Tageskopf, Liste, zwei Feiertage im Monat und Hinweis auf Einzeltermin OK");

    const v = await start(390);
    await v.evaluate(() => {
      // Ein Wochentag ist schon vor dem Urlaub in zwei Serienabschnitte geteilt.
      serieTeilen(state.blocks[1],null,"2026-12-29");
      save(); ausblickSheet();
    });
    await v.tap("#ausblickPause");
    await v.fill("#pauseBis","2026-12-21");
    await v.tap("#pauseOK");
    await v.tap(".kommt__aendern");
    assert.equal(await v.locator("#pauseListe input:checked").count(),6);
    await v.fill("#pauseBis","2027-01-03");
    assert.match(await v.innerText("#pauseInfo"),/10 Termine.*4\. Jan/);
    await v.tap("#pauseOK");
    assert.ok(await v.evaluate(() => Array.from({ length:14 }, (_,i) => {
      const key = iso(addDays(new Date(),i));
      return arbeitsStand(arbeitsTermine(),key).geplant.length === 0;
    }).every(Boolean)));
    await v.tap(".kommt__aendern");
    await v.tap("#pauseAktiv button");
    assert.ok(await v.evaluate(() => !state.blocks.some(b => b.pausen)));
    await v.locator(".tipp__opt").first().tap();
    await v.tap("#pauseOK");
    const lang = v.locator(".tipp").first().locator(".tipp__opt").last();
    assert.match(await lang.innerText(),/Noch 4 von 8 Urlaubstagen/);
    assert.doesNotMatch(await lang.innerText(),/28\.12/);
    await lang.tap();
    assert.equal(await v.inputValue("#pauseVon"),"2027-01-04");
    await v.tap("#pauseZu");
    // Eine Jahresregel gilt nach Aufheben eines Urlaubs auch für die
    // befristete Freitagsserie, deren zwei Feiertage im Urlaub liegen.
    await v.evaluate(() => {
      state.blocks = [state.blocks[2],state.blocks[4]].map(b => ({ ...b, bis:"2027-01-10",
        pausen:[{ von:"2026-12-21", bis:"2027-01-03" }] }));
      save(); ausblickSheet();
    });
    await v.tap("#ausblickPause");
    await v.tap("#pauseBW");
    assert.match(await v.innerText("#pauseInfo"),/Heilige Drei Könige/);
    await v.tap("#pauseOK");
    await v.tap(".kommt__aendern");
    await v.tap("#pauseAktiv button");
    assert.deepEqual(await v.evaluate(() => [onDay(state.blocks[1],"2026-12-25",4),
      onDay(state.blocks[1],"2027-01-01",4),onDay(state.blocks[1],"2027-01-08",4)]),[false,false,true]);
    await v.locator(".kommt__row").filter({hasText:"Post"}).tap();
    assert.equal(await v.inputValue("#tkTitle"),"Post");
    await v.close();
    console.log("Verlängerung, Serienabschnitte, offene Urlaubstage, Jahresregel und Fristsprung OK");

    // Umgekehrte Reihenfolge: erst pausieren, dann eine Serie teilen.
    const teil = await start(390);
    await teil.evaluate(() => ausblickSheet());
    await teil.tap("#ausblickPause");
    await teil.fill("#pauseBis","2026-12-21");
    await teil.tap("#pauseOK");
    await teil.evaluate(() => {
      closeModal({ sofort:true });
      serieTeilen(state.blocks[0],null,"2026-12-28");
      save(); renderAll(); ausblickSheet();
    });
    await teil.tap(".kommt__aendern");
    assert.equal(await teil.locator("#pauseListe input:checked").count(),6);
    await teil.fill("#pauseBis","2027-01-03");
    assert.match(await teil.innerText("#pauseInfo"),/10 Termine.*4\. Jan/);
    await teil.tap("#pauseOK");
    assert.deepEqual(await teil.evaluate(() => ["2026-12-21","2026-12-28","2027-01-04"].map(
      key => arbeitsStand(arbeitsTermine(),key).geplant.length)),[0,0,1]);
    await teil.tap(".kommt__aendern");
    await teil.tap("#pauseAktiv button");
    assert.ok(await teil.evaluate(() => !state.blocks.some(b => b.pausen)));
    await teil.evaluate(() => {
      closeModal({ sofort:true });
      const n = { id:"nacht", title:"Nachtschicht", areaId:"a1", date:"2026-12-21", day:0,
        start:1320, end:1440, repeat:"mo-fr", since:"2026-12-21",
        pausen:[{ von:"2026-12-21",bis:"2026-12-24" }] };
      state.blocks = [n,zweiterNachtteil(n,360)];
      save(); renderAll(); ausblickSheet();
    });
    await teil.tap(".kommt__aendern");
    await teil.fill("#pauseVon","2026-12-22");
    assert.match(await teil.innerText("#pauseInfo"),/3 Termine.*22\.12\..*00:00–06:00/);
    assert.ok(!await teil.evaluate(() => onDay(state.blocks[1],"2026-12-22",1)));
    await teil.tap("#pauseOK");
    assert.deepEqual(await teil.evaluate(() => [onDay(state.blocks[1],"2026-12-22",1),
      onDay(state.blocks[1],"2026-12-23",2)]),[true,false]);
    await teil.tap(".kommt__aendern");
    await teil.fill("#pauseVon","2026-12-21");
    assert.doesNotMatch(await teil.innerText("#pauseInfo"),/00:00–06:00/);
    await teil.close();
    console.log("Teilung nach dem Pausieren und Vorschau auf die Vornacht OK");

    const h = await start(390,"2026-12-25");
    await h.evaluate(() => {
      state.blocks = state.blocks.filter(b => b.id.startsWith("arbeit")); save(); renderAll();
    });
    assert.match(await h.innerText("#agenda .feiertagsfrage"),/1\. Weihnachtstag/);
    await h.tap("#agenda .feiertagsfrage");
    await h.tap("#pauseBW");
    await h.tap("#pauseOK");
    assert.ok(await h.isVisible(".agendaFeiertag"));
    assert.match(await h.innerText(".agendaFeiertag"),/Arbeit pausiert/);
    assert.ok(await h.isHidden("#agendaVorschlag"));
    await h.tap("#agendaEintragen");
    await h.fill("#bTitle","Arbeit");
    await h.tap("#bMehr summary");
    await h.tap("#bRepeat [data-wert=mo-fr]");
    assert.ok(!await h.isChecked("#bFeiertage"));
    await h.check("#bFeiertage");
    assert.match(await h.innerText("#bVorschau"),/28\.12\.2026, 29\.12\.2026/);
    await h.tap(".sheet__foot--eintrag .btn--primary");
    assert.deepEqual(await h.evaluate(() => {
      const neu = state.blocks.at(-1);
      return [onDay(neu, "2026-12-25",4),onDay(neu,"2026-12-28",0),onDay(neu,"2027-01-06",2)];
    }),[false,true,false]);
    // Der Feiertag bleibt sichtbar, der einzelne Ersatzdienst ist kein Serienvorschlag.
    await h.evaluate(() => {
      state.blocks.push({ id:"einmal",title:"Arbeit",areaId:"a1",date:"2026-12-25",day:4,
        start:600,end:840,repeat:"none" });
      save(); renderAll(); freizeitSheet();
    });
    const freitag = ".freizeitrow[data-date='2026-12-25']";
    for (const selector of [freitag, ".agendaFeiertag"]) {
      assert.match(await h.textContent(selector),/Arbeit 10:00–14:00/);
      assert.doesNotMatch(await h.textContent(selector),/pausiert/);
    }
    await h.tap("#monatAusblick");
    assert.match(await h.locator(".kommt__row.is-feiertag").first().innerText(),/Arbeit 10:00–14:00/);
    assert.ok(!await h.locator(".kommt__row.is-feiertag").first().evaluate(b => b.parentElement.matches(".kommt__paar")));
    // Die Arbeit vom Vorabend läuft am Feiertag bis sechs Uhr weiter.
    await h.evaluate(() => {
      closeModal({ sofort:true });
      state.blocks = state.blocks.filter(b => b.id !== "einmal");
      const nacht = { id:"dienst", title:"Nachtschicht", areaId:"a1", date:"2026-12-24", day:3,
        start:1320, end:1440, repeat:"weekly", since:"2026-12-24", pausen:[{ von:"2026-12-24", bw:true }] };
      state.blocks.push(nacht,zweiterNachtteil(nacht,360));
      save(); renderAll(); ausblickSheet();
    });
    const erster = h.locator(".kommt__row.is-feiertag").first();
    assert.match(await erster.innerText(),/Arbeit 00:00–06:00/);
    assert.doesNotMatch(await erster.innerText(),/pausiert/);
    assert.ok(!await erster.evaluate(b => b.parentElement.matches(".kommt__paar")));
    await h.close();

    for (const abwaehlen of [false,true]) {
      const s = await start(abwaehlen ? 390 : 320,"2026-12-21",true);
      await s.fill("#wName","Test");
      const weiter = () => s.tap(".erststart .sheet__foot .btn--primary");
      await weiter(); await weiter();
      assert.ok(await s.isChecked("#wFestBW"));
      assert.ok(await s.locator("#wFestBW").evaluate(b => b.getBoundingClientRect().bottom <
        document.querySelector(".erststart .sheet__foot").getBoundingClientRect().top));
      await s.fill("#wFestName","Hausarbeit");
      assert.ok(await s.isHidden("#wFestBW"));
      await s.fill("#wFestName","Nachtschicht");
      assert.ok(!await s.isChecked("#wFestBW"));
      await s.fill("#wFestName","Büro");
      await s.locator("#wFestTage button").last().tap();
      assert.ok(!await s.isChecked("#wFestBW"));
      await s.locator("#wFestTage button").last().tap();
      assert.ok(await s.isChecked("#wFestBW"));
      if (abwaehlen) await s.uncheck("#wFestBW");
      await s.fill("#wFestVon","08:00");
      assert.equal(await s.isChecked("#wFestBW"), !abwaehlen);
      await weiter(); await weiter();
      assert.deepEqual(await s.evaluate(() => {
        const fr = state.blocks.find(b => b.title === "Büro" && b.day === 4);
        return [onDay(fr,"2026-12-25",4),onDay(fr,"2027-01-08",4)];
      }),[abwaehlen,true]);
      await s.close();
    }
    console.log("Heute, Eintragsvorschau, Feiertage beim Einrichten und Abwahl OK");
    assert.deepEqual(fehler,[]);
  } finally { await br.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
