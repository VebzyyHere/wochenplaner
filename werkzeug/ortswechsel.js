// Der fiktive Plan läuft auf einem zufälligen lokalen Port. Beide Tabs
// benutzen dieselbe Browserablage. Wetteranfragen bleiben im Test.
const assert = require("node:assert/strict");
const { once } = require("node:events");
const { chromium, webkit } = require("playwright");
const { testServer } = require("./serve");

(async () => {
  const br = process.env.WP_ENGINE === "webkit" ? await webkit.launch() :
    await chromium.launch({ executablePath:process.env.WP_CHROMIUM });
  const server = testServer();
  try {
    server.listen(0,"127.0.0.1");
    await once(server,"listening");
    const url = "http://127.0.0.1:"+server.address().port+"/";
    const ctx = await br.newContext({ viewport:{ width:390, height:844 }, timezoneId:"Europe/Berlin",
      isMobile:true, hasTouch:true, reducedMotion:"reduce", serviceWorkers:"block", colorScheme:"light" });
    ctx.setDefaultTimeout(7500);
    const fehler = [], abrufe = [];
    let zeit;
    await ctx.route("https://**/*", r => {
      if (!r.request().url().startsWith("https://api.open-meteo.com/")) return r.abort();
      abrufe.push(r.request().url());
      return r.fulfill({ headers:{ "access-control-allow-origin":"*" }, json:{
        current:{ time:zeit/1000, weather_code:63, temperature_2m:5.2, cloud_cover:98 }
      } });
    });
    const uhr = async t => {
      zeit = +new Date("2026-12-17T"+t+":00+01:00");
      await ctx.clock.setFixedTime(new Date(zeit));
    };
    const oeffnen = async () => {
      const p = await ctx.newPage();
      p.on("pageerror", e => fehler.push(e.message));
      await p.goto(url);
      await p.waitForFunction(() => syncSettled);
      await p.evaluate(() => { closeModal({sofort:true}); setView("heute"); });
      return p;
    };
    await uhr("13:15");
    const p = await oeffnen();
    await p.evaluate(() => {
      SeeOrt.setzen(passendeStaedte("Berlin")[0]); himmelGeaendert();
      settingsSheet("ansicht");
    });
    const gleich = () => p.waitForFunction(() => {
      const bild = s => $(s).style.getPropertyValue("--panorama");
      return bild("#sSeebild") && bild("#sSeebild") === bild("#agenda .wald");
    });
    for (const thema of ["light","dark","auto"]) {
      await p.tap("#sTheme [value="+thema+"]");
      await gleich();
    }
    await p.emulateMedia({ colorScheme:"dark" });
    await p.waitForFunction(() => document.documentElement.dataset.theme==="dark");
    await gleich();
    await p.tap("#sTheme [value=wald]");
    await p.keyboard.press("Escape");
    assert.equal(abrufe.length,0);

    // Aus der Woche direkt in den Fokus. Wenn die Dämmerung während
    // der Checkliste endet, darf deren Eingabe nicht ausgetauscht werden.
    await uhr("16:05");
    await p.evaluate(() => {
      state.blocks = [{ id:"licht", date:currentDayIso(), title:"Lesen", areaId:state.areas[0].id,
        start:960, end:1050, schritte:[{sid:"s1",t:"Erstes Kapitel"}] }];
      setView("plan");
      SeeOrt.setzen(passendeStaedte("Berlin")[0],true);
      himmelGeaendert();renderAll();
    });
    assert.equal(abrufe.length,0);
    await p.evaluate(() => fokusSheet("licht",currentDayIso()));
    await p.waitForSelector(".fokus__kopf .wetterzeile");
    assert.equal(abrufe.length,1);
    assert.equal(await p.getAttribute("html","data-licht"),"abend");
    const schritt = await p.waitForSelector("#fokusSchritte input");
    await schritt.focus();
    await uhr("17:20");
    await p.evaluate(() => aktualisiereUhr());
    await p.waitForFunction(() => SeeOrt.aktuell()?.zeit === Date.now());
    assert.equal(await p.getAttribute("html","data-licht"),"nacht");
    assert.equal(await p.getAttribute("html","data-theme"),"dark");
    assert.ok(await schritt.evaluate(n => n===document.activeElement && n.isConnected));
    await p.keyboard.press("Escape");
    await p.waitForSelector("#seeStern", { state:"attached" });
    assert.equal(await p.getAttribute("#tabMinute","transform"),"rotate(120 12 12)");
    await p.evaluate(() => setView("heute"));
    assert.ok(await p.isVisible("#seeStern"));
    assert.match(await p.innerText(".wald .wetterzeile"),/Regen/);
    await ctx.setOffline(true);
    await p.waitForFunction(() => !SeeOrt.aktuell() && !$(".wald .wetterzeile"));
    assert.equal(await p.evaluate(() => seeLicht()),"nacht");
    await ctx.setOffline(false);
    await p.waitForSelector(".wald .wetterzeile");

    // Echte Storage-Ereignisse. Beim Abschalten verschwinden Bild und Zeile
    // auch in der anderen Ansicht, beim Entfernen ebenfalls die Ortswahl.
    const q = await oeffnen();
    await q.waitForSelector(".wald .wetterzeile");
    await q.evaluate(() => settingsSheet("ansicht"));
    await p.bringToFront();
    await p.evaluate(() => settingsSheet("ansicht"));
    await p.tap("#sSeeAendern");
    const eingabe = await p.waitForSelector("#sSeeOrt");
    await eingabe.fill("Stutt");
    await eingabe.evaluate(el => el.setSelectionRange(2,4));
    const entwurf = () => eingabe.evaluate(el => [el.isConnected, document.activeElement===el,
      el.value, el.selectionStart, el.selectionEnd, $("#sSeeTreffer")?.textContent.includes("Stuttgart")]);
    const erwartet = [true,true,"Stutt",2,4,true];
    assert.deepEqual(await entwurf(),erwartet);
    await q.bringToFront();
    await q.uncheck("#sWetter");
    await p.bringToFront();
    await p.waitForFunction(() => !SeeOrt.laden().wetter && !$(".wald .wetterzeile"));
    assert.equal(await p.evaluate(() => SeeOrt.laden().ort.name),"Berlin");
    assert.deepEqual(await entwurf(),erwartet,"Wetterwahl im zweiten Tab erhält die laufende Ortssuche");
    assert.equal(await p.isChecked("#sWetter"),false);
    await q.bringToFront();
    await q.tap("#sSeeLoeschen");
    await p.bringToFront();
    await p.waitForFunction(() => !SeeOrt.laden().ort);
    await q.close();
    assert.deepEqual(await entwurf(),erwartet,"Auch das Entfernen des Ortes erhält die Eingabe");
    assert.ok(await p.isHidden("#sSeeAbbruch"));
    await p.locator("#sSeeTreffer button").filter({hasText:"Stuttgart"}).first().tap();
    assert.deepEqual(await p.evaluate(() => [SeeOrt.laden().ort.name,SeeOrt.laden().wetter]),["Stuttgart",false]);
    await p.tap("#sSeeLoeschen");
    await p.keyboard.press("Escape");

    // Getrennte Kontobereiche ohne Netz, Anmeldung oder Kontodaten.
    assert.deepEqual(await p.evaluate(() => {
      Store.setScope("probeA"); SeeOrt.setzen(passendeStaedte("Wien")[0],true);
      Store.setScope("probeB"); const standard = SeeOrt.laden();
      SeeOrt.setzen(passendeStaedte("Bern")[0]);
      Store.setScope("probeA"); const a = SeeOrt.laden();
      Store.setScope("probeB"); const b = SeeOrt.laden();
      Store.setScope("local");
      return [standard.ort.name,standard.wetter,a.ort.name,a.wetter,b.ort.name,b.wetter,SeeOrt.laden().ort];
    }),["Pforzheim",false,"Wien",true,"Bern",false,null]);

    // Selbst wenn der Browser sowohl Schreiben als auch Löschen sperrt,
    // darf die App einen fehlgeschlagenen Widerruf nicht verschweigen.
    await p.evaluate(() => {
      SeeOrt.setzen(passendeStaedte("Berlin")[0],true);himmelGeaendert();
      settingsSheet("ansicht");
    });
    await p.waitForSelector(".wald .wetterzeile");
    const vorher = abrufe.length;
    await p.evaluate(() => {
      for (const methode of ["setItem","removeItem"]) {
        const original = Storage.prototype[methode];
        Storage.prototype[methode] = function(k,...args) {
          if (k.includes(".himmel")) throw new Error("Gesperrter Speicher");
          return original.call(this,k,...args);
        };
      }
    });
    await p.uncheck("#sWetter");
    assert.ok(await p.isVisible("#sSeeWarnung"));
    await p.tap("#sSeeLoeschen");
    assert.ok(await p.isVisible("#sSeeWarnung button"));
    assert.equal(await p.evaluate(() => SeeOrt.aktuell()),null);
    await p.reload();
    await p.waitForFunction(() => syncSettled);
    await p.evaluate(() => { closeModal({sofort:true});setView("heute");settingsSheet("ansicht"); });
    assert.ok(await p.isVisible("#sSeeWarnung"));
    assert.equal(await p.evaluate(() => SeeOrt.laden().wetter),false);
    await p.tap("#sSeeWarnung button");
    await p.waitForSelector("#sSeeWarnung",{state:"hidden"});
    assert.deepEqual(await p.evaluate(() => JSON.parse(localStorage.getItem("wochenplaner.local.himmel"))),{id:null,wetter:false});
    assert.equal(abrufe.length,vorher);
    // Nach dem Widerruf kann Löschen wieder möglich sein, obwohl zum
    // Schreiben der neuen Wahl weiterhin der Speicherplatz fehlt.
    await p.evaluate(() => {
      SeeOrt.setzen(passendeStaedte("Berlin")[0],true);
      himmelGeaendert();
      window.loeschfunktion = Storage.prototype.removeItem;
      Storage.prototype.removeItem = Storage.prototype.setItem = () => { throw new Error("Voll"); };
    });
    await p.uncheck("#sWetter");
    await p.evaluate(() => { Storage.prototype.removeItem = window.loeschfunktion; });
    await p.tap("#sSeeWarnung button");
    assert.equal(await p.evaluate(() => localStorage.getItem("wochenplaner.local.himmel")),null);
    assert.match(await p.innerText("#toasts"),/nur bis zum Neuladen/);
    assert.ok(await p.isHidden("#sSeeWarnung"));
    // Entfernen ohne Schreibrecht darf die Gerätezeit nicht still verlieren.
    await p.tap("#sSeeLoeschen");
    assert.ok(await p.isVisible("#sSeeWarnung"));
    await p.reload();
    await p.waitForFunction(() => syncSettled);
    await p.evaluate(() => { closeModal({sofort:true}); settingsSheet("ansicht"); });
    assert.equal(await p.evaluate(() => SeeOrt.laden().ort),null);
    await p.tap("#sSeeWarnung button");
    assert.ok(await p.isHidden("#sSeeWarnung"));
    assert.deepEqual(await p.evaluate(() => JSON.parse(localStorage.getItem("wochenplaner.local.himmel"))),{id:null,wetter:false});
    assert.deepEqual(fehler,[]);
    console.log("Themenwechsel, Dämmerung im Fokus, offline, zwei Tabs, Kontobereiche und gesperrter Speicher geprüft");
  } finally {
    await br.close();
    if (server.listening) { server.close(); server.closeAllConnections(); }
  }
})().catch(err => { console.error(err); process.exitCode = 1; });
