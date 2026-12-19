// Ortswahl und Sonnenbahn ohne Standortrechte. Sämtliche Antworten des
// Wetterdienstes kommen im Test aus dem Browser, auch im Fehlerfall.
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, webkit } = require("playwright");

(async () => {
  const br = process.env.WP_ENGINE === "webkit" ? await webkit.launch() :
    await chromium.launch({ executablePath:process.env.WP_CHROMIUM });
  try {
    const p = await br.newPage({ viewport:{ width:390, height:844 }, timezoneId:"Europe/Berlin",
      isMobile:true, hasTouch:true, reducedMotion:"reduce" });
    const datei = pathToFileURL(path.resolve(__dirname, "..", "index.html")).href;
    const fehler = [], abrufe = [];
    p.on("pageerror", e => fehler.push(e.message));
    p.setDefaultTimeout(7500);
    let zeit, code = 61, defekt = false;
    const uhr = async iso => {
      zeit = +new Date(iso);
      await p.clock.setFixedTime(new Date(zeit));
    };
    await p.route("https://**/*", async r => {
      const anfrage = r.request(), url = new URL(anfrage.url());
      if (url.origin !== "https://api.open-meteo.com") return r.abort();
      abrufe.push({ url, kopf:anfrage.headers(), inhalt:anfrage.postData() });
      if (defekt) return r.fulfill({ status:503, body:"offline" });
      await r.fulfill({ headers:{ "access-control-allow-origin":"*" }, json:{
        current:{ time:zeit/1000, weather_code:code, temperature_2m:6.4, cloud_cover:90 }
      } });
    });
    const tap = sel => p.locator(sel).first().tap();
    const laden = async demo => {
      await p.goto(datei + (demo ? "?beispiel" : ""));
      await p.waitForFunction(() => syncSettled);
      await p.evaluate(() => { closeModal({ sofort:true }); setView("heute"); return document.fonts.ready; });
    };
    await uhr("2026-12-17T17:30:00+01:00");
    await laden(false);
    const probe = await p.evaluate(() => {
      const orte = seeOrte(), berlin = passendeStaedte("Berlin")[0];
      const tage = ["2026-12-21", "2027-06-21", "2027-03-27", "2027-03-28"];
      return {
        anzahl:orte.length, ids:new Set(orte.map(o => o.id)).size,
        plausibel:orte.every(o => o.name && /^[0-9]+$/.test(o.id) && o.nord > 20 && o.nord < 60 && o.ost > 0 && o.ost < 150),
        zeiten:tage.map(tag => sonnenzeiten(berlin, new Date(tag + "T12:00:00Z"))),
        andereZone:sonnenstand(passendeStaedte("Tokyo")[0], new Date("2027-03-27T03:00:00Z")).licht,
        namen:["Muenchen","Munchen","Zürich","Wien","Kyoto","10117 Berlin","D-90402 Nürnberg"].map(name => passendeStaedte(name)[0].name),
        ortszeit:seeOrtszeit(passendeStaedte("Tokio")[0],new Date("2026-12-17T17:30:00+01:00")),
        ungueltig:[null, {}, { time:1, weather_code:null, temperature_2m:0 },
          { time:1, weather_code:255, temperature_2m:25 }, { time:1, weather_code:3, temperature_2m:Infinity }]
          .every(x => wetterAusAntwort(x) === null)
      };
    });
    assert.ok(probe.anzahl > 1000 && probe.anzahl === probe.ids && probe.plausibel && probe.ungueltig);
    assert.deepEqual(probe.namen, ["München","München","Zürich","Wien","Kyoto","Berlin","Nürnberg"]);
    assert.equal(probe.ortszeit,"01:30","Wetter und Sonnenzeiten am gewählten Ort");
    assert.equal(probe.andereZone, "mittag");
    // Ortszeiten für Berlin, mit Toleranz für Stadtmitte und Näherungsformel.
    // https://ferien.schulkreis.de/sonne/berlin/2026/dezember und /2027/juni
    const min = u => Number(u.slice(0,2))*60 + Number(u.slice(3,5));
    for (const [i,auf,unter] of [[0,"08:14","15:54"],[1,"04:43","21:33"]]) {
      assert.ok(Math.abs(min(probe.zeiten[i].auf)-min(auf)) <= 4);
      assert.ok(Math.abs(min(probe.zeiten[i].unter)-min(unter)) <= 4);
    }
    assert.ok(min(probe.zeiten[3].auf)-min(probe.zeiten[2].auf) > 54, "Ortszeit folgt der Sommerzeit");
    const plan = () => p.evaluate(() => JSON.stringify([state,planLinkBauen(null)]));
    const alt = await plan();
    const ansicht = async () => {
      await tap("#settingsBtn");
      await tap('.setmenu__item[data-ziel="ansicht"]');
    };
    await ansicht();
    assert.match(await p.innerText("#sSeeName"), /Pforzheim/);
    assert.deepEqual(await p.evaluate(() => {
      const { ort, wetter } = SeeOrt.laden();
      return [ort.nord,ort.ost,wetter,seeLicht(),tageslicht(),localStorage.getItem("wochenplaner.local.himmel")];
    }), [48.9,8.7,false,"nacht","mittag",null], "Ohne gespeicherte Wahl nur die gerundete Stadtmitte, keine Wetterfreigabe");
    assert.ok(!await p.isChecked("#sWetter"));
    assert.equal(abrufe.length,0);
    await tap("#sSeeAendern");
    await p.fill("#sSeeOrt", "Kein solcher Ort");
    assert.equal(await p.locator("#sSeeTreffer button").count(), 0);
    await p.fill("#sSeeOrt", "Berlin");
    await tap("#sSeeTreffer button");
    assert.equal(abrufe.length, 0, "Sonne und Suche rein lokal");
    assert.match(await p.innerText("#sSeeName"), /Berlin/);
    assert.ok(!await p.isChecked("#sWetter"));
    assert.equal(await p.locator(".wald .flocke").count(),0, "Mit Ort nur echte Wetterdaten");
    assert.deepEqual(await p.evaluate(() => [tageslicht(),seeLicht(),document.documentElement.dataset.licht]),
      ["mittag","nacht","nacht"]);
    assert.match(await p.textContent(".agenda__gruss"), /Feierabend-Modus an/, "Um 17:30 Uhr ist Feierabend, auch bei früher Winterdunkelheit");
    assert.ok(await p.isHidden("#waldNacht"), "Frühe Winterdunkelheit zieht die Nachtruhe nicht vor");
    assert.equal(await plan(), alt);
    await p.check("#sWetter");
    await p.waitForFunction(() => SeeOrt.aktuell()?.art === "regen");
    assert.equal(abrufe.length, 1);
    const { url, kopf, inhalt } = abrufe[0];
    assert.equal(url.pathname, "/v1/forecast");
    assert.deepEqual(Object.fromEntries(url.searchParams), {
      latitude:"52.5", longitude:"13.4", current:"weather_code,temperature_2m,cloud_cover", timeformat:"unixtime"
    });
    assert.equal(inhalt, null);
    for (const feld of ["cookie","referer","authorization","apikey"]) assert.ok(!kopf[feld]);
    assert.match(await p.textContent("#sWetterStand"), /Regen.*6 °C/);
    await tap(".sheet__foot .btn--primary");
    assert.equal((await p.innerText(".wald .wetterzeile")).replace(/\s+/g, " "), "6 °C · Regen Open-Meteo ↗");
    assert.equal(await p.locator(".wald .tropfen").count(), 14);
    assert.equal(await plan(), alt, "Ort und Wetter fehlen in Plan und geteilter Woche");
    await p.evaluate(() => { for (let i=0; i<10; i++) renderAgenda(); });
    assert.equal(abrufe.length, 1);
    code = 71;
    await uhr("2026-12-17T18:01:00+01:00");
    await p.evaluate(() => aktualisiereUhr());
    await p.waitForFunction(() => SeeOrt.aktuell()?.art === "schnee");
    assert.equal(await p.locator(".wald .tropfen").count(), 0);
    assert.ok(await p.locator(".wald .flocke").count() > 0);
    defekt = true;
    await uhr("2026-12-17T19:00:00+01:00");
    await p.evaluate(() => aktualisiereUhr());
    await p.waitForFunction(() => SeeOrt.laden().fehler);
    assert.ok(await p.isHidden(".wald .wetterzeile"));
    assert.equal(await p.evaluate(() => seeLicht()), "nacht");
    assert.equal(abrufe.length, 3);
    await p.evaluate(() => renderAll());
    assert.equal(abrufe.length, 3, "Kein Dauerabruf im Fehlerfall");

    await laden(true);
    assert.deepEqual(await p.evaluate(() => [SeeOrt.laden().ort.name,SeeOrt.laden().wetter]), ["Pforzheim",false]);
    assert.equal(abrufe.length, 3, "Beispielwoche erbt keine Wetterfreigabe");
    defekt = false;
    await laden(false);
    await p.waitForFunction(() => SeeOrt.aktuell()?.art === "schnee");
    assert.equal(abrufe.length, 4, "Gespeicherte Wahl im eigenen Profil wiederhergestellt");
    assert.equal(await p.evaluate(() => SeeOrt.laden().ort.name), "Berlin");
    await ansicht();
    await tap("#sSeeAendern");
    await p.fill("#sSeeOrt","Hamburg");
    await tap("#sSeeTreffer button");
    assert.ok(!await p.isChecked("#sWetter"), "Ein neuer Ort braucht neue Zustimmung");
    assert.equal(abrufe.length, 4);
    await p.evaluate(() => {
      // Eine verspätete Antwort trotz Abbruch nachstellen.
      window.fetch = () => new Promise(resolve => {
        window.spaeter = () => resolve({ ok:true, json:async () => ({ current:{
          time:Date.now()/1000, weather_code:61, temperature_2m:8
        } }) });
      });
    });
    await p.check("#sWetter");
    await p.waitForFunction(() => !!window.spaeter);
    await p.uncheck("#sWetter");
    await p.evaluate(() => window.spaeter());
    assert.equal(await p.evaluate(() => SeeOrt.aktuell()), null);
    await tap("#sSeeLoeschen");
    assert.ok(await p.isVisible("#sSeeOrt"));
    assert.deepEqual(await p.evaluate(() => JSON.parse(localStorage.getItem("wochenplaner.local.himmel"))), {id:null,wetter:false});
    await laden(false);
    assert.equal(await p.evaluate(() => SeeOrt.laden().ort),null,"Ort bleibt auch beim nächsten Start entfernt");
    assert.equal(abrufe.length,4);
    assert.equal(await p.evaluate(() => seeLicht()), "abend");
    assert.deepEqual(fehler, []);
    console.log("Sonnenzeiten, Ortswahl, freiwilliges Wetter, Wechsel, Ausfall und Abschalten geprüft");
  } finally { await br.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
