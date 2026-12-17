// Feinschliff der Beispielwoche mit echten Reiterwechseln und Touch.
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const path = require("node:path");
const { chromium, webkit } = require("playwright");

(async () => {
  const browser = process.env.WP_ENGINE === "webkit" ? await webkit.launch() :
    await chromium.launch({ executablePath: process.env.WP_CHROMIUM });
  try {
    const p = await browser.newPage({ viewport: { width: 320, height: 667 }, isMobile: true,
      hasTouch: true, timezoneId: "Europe/Berlin", reducedMotion: "no-preference" });
    const fehler = [];
    p.on("pageerror", e => fehler.push(e.message));
    p.setDefaultTimeout(5000);
    const zeit = t => p.clock.setFixedTime(new Date("2026-12-09T" + t + ":00+01:00"));
    await zeit("19:45");
    await p.goto(pathToFileURL(path.resolve(__dirname, "..", "index.html")).href + "?beispiel");
    await p.waitForFunction(() => syncSettled);
    await p.evaluate(() => document.fonts.ready);
    const tab = async v => {
      await p.tap("#tabbar [data-view=" + v + "]");
      await p.waitForFunction(v => document.body.dataset.mview === v && !$("#main").classList.contains("is-wechsel"), v);
    };

    // Nach dem Einblenden von links stand die 19:45 bei -16 px, von rechts im ersten Termin.
    for (const von of ["heute", "aufgaben"]) {
      await tab(von);
      await tab("plan");
      await p.waitForSelector("#zurUhr");
      const { x, links, rechts } = await p.evaluate(() => {
        const uhr = $("#zurUhr").getBoundingClientRect(), spalte = $(".timecol").getBoundingClientRect();
        return { x: uhr.left, links: spalte.left, rechts: spalte.right - uhr.right };
      });
      assert.match(await p.innerText("#zurUhr"), /19:45\s*↓/);
      assert.ok(x >= 0 && Math.abs(x - links) < 1 && rechts >= -1, von + " → Woche, Uhr bei " + x);
    }
    await p.tap("#zurUhr");
    await p.waitForFunction(() => $("#zurUhr").hidden);
    assert.ok(await p.evaluate(() => {
      const r = $(".timecol__jetzt").getBoundingClientRect();
      return r.top >= $("#gridWrap").getBoundingClientRect().top && r.bottom <= $("#sugBar").getBoundingClientRect().top;
    }));
    await p.evaluate(() => {
      const el = [...document.querySelectorAll(".block")].find(b => b.querySelector(".block__title").textContent === "Büro");
      $("#gridWrap").scrollTop = el.offsetTop + 125;
    });
    const buero = p.locator(".block").filter({ has: p.getByText("Büro", { exact:true }) }).first();
    assert.ok(await buero.evaluate(el => {
      const kopf = $("#gridWrap").getBoundingClientRect().top + ($(".dayhead")?.offsetHeight || 0);
      const titel = el.querySelector(".block__title").getBoundingClientRect();
      const zeit = el.querySelector(".block__time").getBoundingClientRect();
      return titel.top >= kopf - 1 && titel.top < kopf + 9 && zeit.top >= titel.bottom - 1 && zeit.height > 0;
    }), "Die Zeit bleibt beim Titel, wenn der Termin oben aus dem Bild läuft");
    await p.tap('#tagModus [data-tage="1"]');
    assert.match(await buero.locator(".block__time").getAttribute("data-zusatz"), /Arbeit · 7 h 30 min/);

    await tab("heute");
    await p.evaluate(() => { state.areas.forEach(a => a.plan.must = false); renderAll(); });
    await p.tap("#formZeigen");
    await p.tap('.energy__opt[data-lvl="low"]');
    await p.waitForFunction(() => {
      const r = $("#energyAct button")?.getBoundingClientRect();
      return r?.height >= 44 && r.bottom <= $("#sugBar").getBoundingClientRect().top &&
        r.top >= $("#kopf").getBoundingClientRect().bottom;
    });

    await zeit("09:45");
    await p.reload();
    await p.waitForFunction(() => syncSettled);
    await tab("heute");
    const eintrag = p.locator(".agenda__check").first();
    await eintrag.focus();
    await p.keyboard.press("Space");
    assert.ok(await eintrag.isChecked());
    assert.ok(await eintrag.evaluate(el => el === document.activeElement), "Der Tageshaken behält den Tastaturfokus");
    await p.keyboard.press("Space");
    assert.ok(!await eintrag.isChecked());
    await p.evaluate(() => {
      state.areas.forEach(a => a.plan.must = true);
      const b = state.blocks.find(e => e.title === "Zahnarzt");
      areaById(b.areaId).plan.must = false;
      state.days[currentDayIso()] = { energy:"low" };
      renderAll();
    });
    const zahnarzt = p.getByRole("checkbox", { name:"Erledigt: Zahnarzt", exact:true });
    assert.equal(await p.locator("#energyAct button").count(), 1);
    await zahnarzt.check();
    assert.equal(await p.locator("#energyAct button").count(), 0, "Erledigte Termine nicht zum Streichen anbieten");
    assert.equal(await p.evaluate(() => optionalToday().length), 0);
    await zahnarzt.uncheck();
    assert.equal(await p.locator("#energyAct button").count(), 1);
    await p.reload();
    await p.waitForFunction(() => syncSettled);
    await tab("heute");
    // Beim Abhaken im Fokus darf die Liste nicht mitsamt Fokus verschwinden.
    await p.evaluate(() => {
      state.blocks.find(e => e.id === $("#agendaHero").dataset.id).schritte = [{ t:"Milch holen" }, { t:"Tasse vorwärmen" }];
    });
    await p.tap("#agendaHero");
    const schritt = p.locator("#fokusSchritte input").first();
    await schritt.focus();
    await p.keyboard.press("Space");
    assert.ok(await schritt.isChecked());
    assert.ok(await schritt.evaluate(el => el === document.activeElement));
    assert.equal(await p.innerText("#fokusSchritteLab"), "Checkliste · 1 von 2");
    if (await p.evaluate(() => !!(window.AudioContext || window.webkitAudioContext))) {
      for (const art of ["regen", "rauschen"]) {
        await p.tap('[data-klang="' + art + '"]');
        await p.waitForFunction(() => fokusKlangCtx?.state === "running");
        await p.waitForTimeout(120);
        assert.equal(await p.evaluate(() => fokusKlangCtx.state), "running");
        assert.equal(await p.getAttribute('#fokusKlang [aria-pressed=true]', "data-klang"), art);
        assert.ok(await p.isHidden("#fokusStumm"));
      }
      await p.tap('[data-klang="aus"]');
      await p.waitForFunction(() => fokusKlangCtx.state === "suspended");
      await p.evaluate(() => { fokusKlangCtx.resume = () => Promise.reject(new Error("Ton gesperrt")); });
    }
    // Audio gesperrt oder in diesem Browser nicht vorhanden.
    await p.tap('[data-klang="regen"]');
    await p.waitForSelector("#fokusStumm");
    assert.ok(await p.isVisible(".fokus__see i"), "Die Regentropfen sind auch ohne Ton zu sehen");
    assert.ok(await p.evaluate(() => !fokusKlangStopRef && fokusKlangCtx?.state !== "running"));
    await p.tap('[data-klang="aus"]');
    assert.ok(await p.isHidden("#fokusStumm") && await p.isHidden(".fokus__see i"));
    await p.setViewportSize({ width:667, height:375 });
    await p.waitForFunction(() => {
      const klang = $("#fokusKlang").getBoundingClientRect();
      const ring = $("#fokusRing").getBoundingClientRect();
      return klang.left >= ring.right && klang.bottom <= $(".sheet__foot").getBoundingClientRect().top;
    });
    await p.keyboard.press("Escape");
    assert.equal(await p.evaluate(() => fokusKlangStopRef), null);
    await p.waitForFunction(() => !document.querySelector(".blatt-abgang"));
    await p.setViewportSize({ width:320, height:667 });
    await p.reload();
    await p.waitForFunction(() => syncSettled);
    await tab("heute");
    const daten = () => p.evaluate(() => JSON.stringify(state));
    const vorher = await daten();
    await p.tap(".pfote");
    await p.waitForFunction(() => !$(".geheim").getAnimations().some(a => a.playState === "running"));
    await p.evaluate(() => document.fonts.ready);
    const katze = p.locator("#katzeSvg");
    const lesen = () => p.innerText("#geheimSpruch");
    const spruch = await lesen();
    const r = await katze.boundingBox();
    const punkt = anteil => ({ x: r.x + r.width * anteil, y: r.y + r.height * .44 });
    if (browser.browserType() === chromium) {
      const session = await p.context().newCDPSession(p);
      for (let i = 0; i <= 6; i++) {
        await session.send("Input.dispatchTouchEvent", { type: i ? "touchMove" : "touchStart",
          touchPoints: [punkt(.35 + i / 18)] });
        // Langsam streicheln, ohne am Ende eine schnelle Wischgeste auszulösen.
        await p.waitForTimeout(i < 6 ? 42 : 140);
      }
      await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      await session.detach();
    } else {
      const a = punkt(.35), z = punkt(.68);
      await p.mouse.move(a.x, a.y);
      await p.mouse.down();
      await p.mouse.move(z.x, z.y, { steps: 6 });
      await p.mouse.up();
    }
    assert.match(await p.innerText(".geheim__hinweis"), /Mrrrr/);
    assert.equal(await lesen(), spruch, "Streicheln lässt den Gedanken stehen");
    await p.waitForFunction(() => !$("#katzeSvg").classList.contains("gestreichelt"));
    assert.ok(await p.isVisible("#katzeSvg .katze-augen"));
    await p.tap("#katzeSvg");
    assert.notEqual(await lesen(), spruch, "Der nächste Tipp blättert wieder");
    await p.waitForFunction(() => !$("#katzeSvg").classList.contains("is-schnurr"));
    await p.emulateMedia({ reducedMotion: "reduce" });
    for (const [width, height] of [[320,568],[390,844]]) {
      await p.setViewportSize({ width, height });
      await p.waitForFunction(w => innerWidth === w, width);
      const wechsel = await p.evaluate(() => {
        const k = $("#geheimKarte"), bild = $("#katzeSvg");
        const y = bild.getBoundingClientRect().top;
        const texte = new Set(), motive = new Set();
        let sprung = 0;
        for (let i = 0; i < GEHEIM_SPRUECHE.length; i++) {
          k.click();
          texte.add($("#geheimSpruch").innerText);
          motive.add(k.querySelector(".katze-schaum").innerHTML);
          sprung = Math.max(sprung, Math.abs(bild.getBoundingClientRect().top - y));
        }
        return { sprung, anzahl: texte.size, motive: motive.size, gesamt: GEHEIM_SPRUECHE.length };
      });
      assert.equal(wechsel.anzahl, wechsel.gesamt);
      assert.ok(wechsel.motive >= 6);
      assert.ok(wechsel.sprung < 1, "Katze bleibt beim Blättern stehen, Breite " + width);
    }
    assert.equal(await daten(), vorher);
    const milch = await p.evaluate(() => ideenGeneriert().filter(i => i.schaum != null).map(i => ideenBild(i)));
    assert.equal(new Set(milch).size, 7, "Jede Latte-Art-Idee hat ihr eigenes Motiv");
    assert.ok(milch.every(svg => !svg.includes("undefined")));
    await p.tap("#sternZugang");
    await p.tap("#sternSetzen");
    const stern = p.locator('#sternHimmel button[aria-pressed="true"]');
    assert.match(await stern.getAttribute("aria-label"), /Stern vom 9. Dezember/);
    assert.equal(await stern.evaluate(el => el.getAnimations({ subtree: true }).length), 0);

    await p.keyboard.press("Escape");
    await p.keyboard.press("m");
    await p.waitForSelector("#monatGrid");
    assert.ok(await p.isVisible(".kartenrand svg"), "Freier Platz unter dem Monat");
    assert.equal(await p.locator(".monatSpuren").count(), 0);
    // Zwei Feiertagszeilen und der untere iPhone-Rand lassen im Dezember
    // nur Platz für die kleine Fassung. Der Monat wächst dabei nicht.
    await p.setViewportSize({ width:375, height:812 });
    await p.evaluate(() => document.documentElement.style.setProperty("--safe-bottom", "34px"));
    await p.waitForFunction(() => {
      const bild = $(".kartenrand svg").getBoundingClientRect();
      return bild.height > 0 && bild.height < 54 &&
        bild.bottom <= $(".kalender .sheet__foot").getBoundingClientRect().top &&
        bild.top >= $(".monatfeiertage").getBoundingClientRect().bottom;
    });
    await p.evaluate(() => document.documentElement.style.removeProperty("--safe-bottom"));
    await p.setViewportSize({ width: 320, height: 568 });
    await p.waitForFunction(() => !$(".kartenrand").clientHeight);
    assert.ok(!await p.isVisible(".kartenrand svg"), "Für die Karte wird der Monat nicht länger");
    await p.keyboard.press("Escape");
    await zeit("21:00");
    await p.tap(".pfote");
    const abends = await p.evaluate(() => {
      let motive = 0, decke = 0;
      for (let i = 0; i < GEHEIM_SPRUECHE.length; i++) {
        $("#geheimKarte").click();
        const bild = $("#katzeSvg .katze-schaum");
        if (TASSEN_SPRUECHE.has($("#geheimSpruch").innerText)) {
          if (bild.getBoundingClientRect().width && !$("#katzeSvg .katze-decke").getBoundingClientRect().width) motive++;
        } else if ($("#katzeSvg .katze-decke").getBoundingClientRect().width) decke++;
      }
      return { motive, decke };
    });
    assert.equal(abends.motive, 2, "Bei den beiden Milchschaumsprüchen ist die Tasse auch nachts sichtbar");
    assert.ok(abends.decke > 0);
    await p.keyboard.press("Escape");
    await zeit("09:45");

    // Der Fuß darf beim Schreiben nicht die gewürfelte Idee einplanen.
    await tab("plan");
    await p.tap("#wuerfelBtn");
    const wurf = await p.innerText("#ideeFeld");
    const vorherTermine = await p.evaluate(() => JSON.stringify(state.blocks));
    await p.tap("#ideeNeuAuf");
    const idee = "Einfach am See sitzen und nichts tun";
    await p.fill("#ideeNeuText", idee);
    assert.ok(await p.isHidden("#ideePlanen") && await p.isHidden("#ideeNochmal"));
    for (const id of ["#ideeNeuAuf", "#ideeNeuOk"]) {
      const r = await p.locator(id).boundingBox();
      assert.ok(r.height >= 44 && r.y >= 0 && r.y + r.height <= 568);
    }
    await p.keyboard.press("Escape");
    assert.ok(await p.isVisible("text=Idee verwerfen?"));
    await p.getByRole("button", { name:"Abbrechen" }).tap();
    assert.equal(await p.inputValue("#ideeNeuText"), idee);
    await p.keyboard.press("Escape");
    await p.keyboard.press("Escape");
    await p.keyboard.type("!");
    assert.equal(await p.inputValue("#ideeNeuText"), idee + "!");
    await p.tap("#ideeNeuOk");
    assert.ok((await p.innerText("#ideenglasListe")).includes(idee + "!"));
    assert.ok(await p.evaluate(() =>
      $("#ideeNeuAuf").getBoundingClientRect().bottom <= $(".sheet__foot").getBoundingClientRect().top));
    assert.equal(await p.innerText("#ideeFeld"), wurf);
    assert.equal(await p.evaluate(() => JSON.stringify(state.blocks)), vorherTermine);
    await p.keyboard.press("Escape");

    await p.setViewportSize({ width: 390, height: 844 });
    await tab("ziele");
    // Eine gültige PNG-Datei kann trotzdem unten leer sein, wenn der
    // Browser das eingebettete Panorama nicht als SVG dekodieren konnte.
    await p.tap("#wochenkarteBtn");
    await p.waitForSelector("#wkBild img");
    const farben = await p.locator("#wkBild img").evaluate(async bild => {
      await bild.decode();
      const c = document.createElement("canvas");
      c.width = 180; c.height = 60;
      const g = c.getContext("2d");
      g.drawImage(bild, 0, bild.naturalHeight-360, bild.naturalWidth, 360, 0, 0, c.width, c.height);
      return new Set(new Uint32Array(g.getImageData(0,0,c.width,c.height).data.buffer)).size;
    });
    assert.ok(farben > 100, "Auch die gespeicherte Wochenkarte zeigt den See");
    await p.keyboard.press("Escape");
    await p.locator(".zielDetails summary").first().tap();
    const bilanz = await p.innerText("#zielAmpel");
    await zeit("12:45");
    await p.evaluate(() => aktualisiereUhr());
    assert.notEqual(await p.innerText("#zielAmpel"), bilanz);
    assert.equal(await p.locator(".zielDetails[open]").count(), 1);
    const bedarf = await p.evaluate(() => {
      state.blocks = [];
      state.tasks = [];
      renderAll();
      const k = wochenKapazitaet();
      return { ohneTermine:k.fest === 0, offen:fmtDauerGenau(k.offen), pausen:fmtDauerGenau(k.pausen) };
    });
    assert.ok(bedarf.ohneTermine);
    const info = await p.innerText("#zielAmpel .bedarf");
    assert.ok(info.includes(bedarf.offen) && info.includes(bedarf.pausen));

    // Nach dem Abhaken der 16. Aufgabe sprang die Liste ganz nach oben.
    // Auf dem Desktop scrollt das ganze Seitenfeld, mobil die Aufgabenliste.
    for (const width of [390, 1440]) {
      await p.setViewportSize({ width, height: 844 });
      await p.waitForFunction(w => innerWidth === w, width);
      await p.evaluate(() => {
        state.tasks = Array.from({ length:22 }, (_,i) => ({
          id:"t" + i, title:"Aufgabe " + String(i+1).padStart(2,"0"), areaId:"a1", done:false, frog:false
        }));
        setView("aufgaben"); renderAll();
      });
      const haken = p.locator("#taskList .task__check").nth(15);
      await p.waitForFunction(() => !$("#main").classList.contains("is-wechsel"));
      await haken.evaluate(el => { el.focus(); el.scrollIntoView({ block:"center", behavior:"instant" }); });
      const vor = await haken.boundingBox();
      if (width === 390) await haken.tap();
      else await haken.press("Space");
      await p.waitForFunction(() => state.tasks[15].done);
      const danach = await haken.boundingBox();
      assert.ok(Math.abs(danach.y - vor.y) < 3, "Aufgabenposition erhalten bei " + width);
      assert.equal(await p.locator("#taskList :focus").getAttribute("aria-label"), "Erledigt: Aufgabe 17");
      assert.equal(await p.evaluate(() => state.tasks.filter(t => t.done).length), 1);
    }

    // Zwei Ausschnitte derselben Serie. Beim Schließen des Fokusblatts
    // müssen Agenda und Raster den Zähler am richtigen Datum zeigen.
    await zeit("09:45");
    await p.reload();
    await p.waitForFunction(() => syncSettled);
    const id = await p.evaluate(() => {
      const b = state.blocks.find(e => e.title === "Zahnarzt");
      b.repeat = "tage:1";
      b.end = b.start + 90;  // Bei kurzen Terminen fehlt im siebenspaltigen Touchraster der Haken.
      b.schritte = [{ t:"Karte" }, { t:"Heft" }];
      renderAll();
      fokusSheet(b.id, currentDayIso());
      return b.id;
    });
    await p.locator("#fokusSchritte input").first().check();
    await p.keyboard.press("Escape");
    const block = tag => p.locator('.block[data-id="' + id + '"][data-ziel-tag="2026-12-' + tag + '"]');
    assert.match(await p.textContent('.agenda__check[data-id="' + id + '"] + .agenda__body .agenda__sub'), /✓ 1\/2/);
    assert.match(await block("09").locator(".block__schritte").textContent(), /✓ 1\/2/);
    assert.match(await block("10").locator(".block__schritte").textContent(), /✓ 0\/2/);
    const morgen = block("10").locator(".block__done");
    await morgen.waitFor();
    await morgen.focus();
    for (const fertig of [true, false]) {
      await p.keyboard.press("Space");
      assert.equal(await morgen.isChecked(), fertig);
      assert.ok(await morgen.evaluate(el => el === document.activeElement));
      assert.ok(!await block("09").locator(".block__done").isChecked());
    }
    assert.deepEqual(fehler, []);
    console.log("Uhr, Raster, Tagesform, Fokus, Katze, Latte Art, Ideenglas, Sterne, Kalender, Ziele und Aufgaben geprüft");
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
