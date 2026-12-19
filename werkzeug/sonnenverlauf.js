// Sonnenfarben und Gruß laufen unabhängig. Nur Beispieldaten, keine externen Abrufe.
// Zweiter Browser mit WP_ENGINE=webkit.
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, webkit } = require("playwright");

const ziel = pathToFileURL(path.resolve(__dirname, "..", "index.html")).href + "?beispiel";
const winter = zeit => new Date("2026-12-21T" + zeit + "+01:00");
const sommer = zeit => new Date("2027-06-21T" + zeit + "+02:00");
const mobil = { viewport:{ width:390, height:844 }, timezoneId:"Europe/Berlin",
  isMobile:true, hasTouch:true, locale:"de-DE" };

function beispiel() {
  state.profile.name = "Sunny";
  state.blocks = [{ id:"yoga", title:"Yoga", areaId:state.areas[0].id, repeat:"weekly",
    date:"2026-12-21", start:18*60, end:19*60, day:0 }];
  state.tasks = [];
  setView("heute");
  renderAll();
}

// Kontrast und Farbsprünge auch zwischen den sichtbaren Ankerpunkten
// testen. Auch an den Rändern der Dämmerung wird jede Minute geprüft.
function zwischenfarben() {
  const ort = lichtOrt();
  const tage = ["2026-12-21","2027-03-21","2027-06-21","2027-09-21"];
  const paare = [["himmel-tinte","himmel"],["ink","bg"],["ink","selected"],["on-ink","ink"],
    ["on-ink","ink-hover"],["on-ink","ink-active"],["text","surface-3"],["text-muted","surface"],
    ["text-faint","surface-2"],["selected-text","selected"],["bar-ink","bar-bg"],
    ["bar-btn-ink","bar-btn"],["jetzt-tinte","jetzt-knopf"],["#fffdf6","jetzt"]];
  const cache = new Map();
  function helligkeit(ton) {
    if (!cache.has(ton)) {
      if (!/^#[a-f0-9]{6}$/i.test(ton)) throw Error("Farbe fehlt " + ton);
      const [r,g,b] = ton.slice(1).match(/../g).map(x => parseInt(x,16)/255)
        .map(c => c <= .04045 ? c/12.92 : ((c+.055)/1.055)**2.4);
      cache.set(ton,.05 + .2126*r + .7152*g + .0722*b);
    }
    return cache.get(ton);
  }
  let kleinster = Infinity, sprunghoehe = 0, messungen = 0;
  let knapp, sprung;
  for (const tag of tage) for (const dunkel of [false,true]) {
    const start = +new Date(tag + "T00:00:00");
    let vorher;
    for (let min = 0; min < 1440; min++) {
      const zeit = new Date(start + min*60000);
      const stand = lichtStand(ort, dunkel ? "dark" : "light", zeit);
      const f = lichtfarben(stand.verlauf,dunkel);
      for (const [a,b] of paare) {
        const x = helligkeit(f[a] || a), y = helligkeit(f[b]);
        const kontrast = Math.max(x/y,y/x);
        messungen++;
        if (kontrast >= kleinster) continue;
        kleinster = kontrast;
        knapp = [zeit.toISOString(), dunkel, a, b, kontrast];
      }
      // Bei fester Helligkeit müssen auch die Schalter und Flächen
      // stetig bis in die Nacht übergehen. Keine Prüfung auf Texte,
      // deren Kontrast beim Wechsel von Weiß auf Schwarz Vorrang hat.
      if (vorher) for (const k of ["himmel","ink","bg","jetzt","selected","surface"]) {
        for (const i of [1,3,5]) {
          const kanal = hex => parseInt(hex.slice(i,i+2),16);
          const unterschied = Math.abs(kanal(f[k])-kanal(vorher[k]));
          if (unterschied <= sprunghoehe) continue;
          sprunghoehe = unterschied;
          sprung = [zeit.toISOString(), dunkel, k, vorher[k], f[k], unterschied];
        }
      }
      vorher = f;
    }
  }
  return { kleinster, knapp, sprunghoehe, sprung, messungen };
}

(async () => {
  const br = process.env.WP_ENGINE === "webkit" ? await webkit.launch() :
    await chromium.launch({ executablePath:process.env.WP_CHROMIUM });
  try {
    const fehler = [], abrufe = [];
    async function seite(bewegung) {
      const p = await br.newPage({ ...mobil, reducedMotion:bewegung });
      p.on("pageerror", e => fehler.push(e.message));
      await p.route(/^https?:/, route => { abrufe.push(route.request().url()); return route.abort(); });
      p.setDefaultTimeout(7500);
      return p;
    }
    const p = await seite("reduce");
    await p.clock.setFixedTime(winter("08:16:00"));
    await p.goto(ziel);
    await p.waitForFunction(() => syncSettled);
    await p.evaluate(beispiel);
    await p.evaluate(() => document.fonts.ready);
    const plan = () => p.evaluate(() => JSON.stringify(state));
    const anfang = await plan();
    const farben = await p.evaluate(zwischenfarben);
    assert.ok(farben.messungen > 150000);
    assert.ok(farben.kleinster >= 4.5, "Kontrast " + farben.knapp);
    assert.ok(farben.sprunghoehe <= 12, "Unvermittelter Farbwechsel " + farben.sprung);
    console.log(farben.messungen, "Kontraste, kleinster Wert", farben.kleinster.toFixed(2),
      "größter Minutenschritt", farben.sprunghoehe);

    async function ansehen(zeit) {
      await p.clock.setFixedTime(zeit);
      const ansicht = await p.evaluate(() => {
        const blende = minutenwechsel();
        const css = el => getComputedStyle(document.querySelector(el));
        const el = document.documentElement;
        return {
          licht:el.dataset.licht, thema:el.dataset.theme, ink:css("html").getPropertyValue("--ink").trim(),
          kopf:css("#kopf").backgroundColor, himmel:css("#agenda .wald").backgroundColor,
          meta:$("#themeColor").content, gruss:$(".agenda__gruss").textContent,
          blende:!!blende || !!$(".lichtwechsel") || el.classList.contains("lichtblende"),
          position:$(".agenda__check[data-id=yoga]")?.getBoundingClientRect().top
        };
      });
      const rgb = "rgb(" + ansicht.meta.slice(1).match(/../g).map(s => parseInt(s,16)).join(", ") + ")";
      assert.equal(ansicht.kopf, ansicht.himmel);
      assert.equal(ansicht.kopf, rgb);
      assert.equal(ansicht.blende, false, "Keine Bewegung bei reduzierter Bewegung");
      return ansicht;
    }
    const aufgang = await ansehen(winter("08:16:00"));
    assert.match(aufgang.gruss, /guten Morgen, Sunny/);
    assert.equal(aufgang.ink, "#924413", "Apricot bei Sonnenaufgang");
    assert.equal((await ansehen(winter("09:30:00"))).ink,"#195942");
    assert.equal((await ansehen(winter("14:22:00"))).ink,"#11615e");
    assert.equal((await ansehen(winter("16:30:00"))).ink,"#a43f12");
    const vorher = await ansehen(winter("16:59:00"));
    const danach = await ansehen(winter("17:00:00"));
    assert.equal(vorher.gruss,"Hallihallöchen, Sunny");
    assert.equal(danach.gruss,"Feierabend-Modus an, Sunny 🌙");
    assert.ok(Number.isFinite(vorher.position) && Math.abs(vorher.position-danach.position)<1, "Yoga bleibt an Ort und Stelle");
    assert.equal(danach.thema, "light", "Der Abendgruß schaltet den Dunkelmodus nicht ein");
    assert.equal((await ansehen(winter("17:08:00"))).thema,"dark");
    assert.equal((await ansehen(winter("18:30:00"))).ink,"#b5caff");
    assert.match((await ansehen(winter("21:30:00"))).gruss,/Schlaf was Schönes/);
    const sommerAbend = await ansehen(sommer("17:20:00"));
    assert.deepEqual([sommerAbend.gruss,sommerAbend.ink],["Feierabend-Modus an, Sunny 🌙","#11615e"]);
    assert.equal((await ansehen(sommer("21:32:00"))).ink,"#a43f12");
    assert.equal((await ansehen(sommer("22:30:00"))).thema,"dark");
    await p.evaluate(() => { SeeOrt.setzen(passendeStaedte("Tokyo")[0]); himmelGeaendert(); });
    const japan = await ansehen(sommer("16:59:00"));
    assert.deepEqual([japan.gruss,japan.thema], ["Hallihallöchen, Sunny","dark"]);
    await p.evaluate(() => { SeeOrt.setzen(null); himmelGeaendert(); });
    const ohne = await ansehen(sommer("17:00:00"));
    assert.deepEqual([ohne.gruss,ohne.licht,ohne.ink],["Feierabend-Modus an, Sunny 🌙","mittag","#11615e"]);
    assert.equal(await plan(),anfang, "Weder Sonnenstand noch Zeitwechsel ändern den Plan");
    console.log("Winter und Sommer am See, Ortswechsel, Gerätezeit und ruhiger Gruß geprüft");
    await p.close();

    // Start mitten in der Minute. Ein Intervall ab Öffnungszeit würde
    // den Feierabend hier erst 45 Sekunden zu spät anzeigen.
    const live = await seite("no-preference");
    await live.clock.install({ time:winter("16:59:40") });
    await live.clock.pauseAt(winter("16:59:45"));
    await live.goto(ziel);
    await live.waitForFunction(() => syncSettled);
    await live.evaluate(beispiel);
    await live.clock.fastForward(14999);
    assert.equal(await live.textContent(".agenda__gruss"),"Hallihallöchen, Sunny");
    await live.clock.runFor(1);
    assert.equal(await live.textContent(".agenda__gruss"),"Feierabend-Modus an, Sunny 🌙");
    await live.evaluate(() => newBlock(0,"2026-12-21",18*60,19*60));
    const feld = await live.waitForSelector("#bTitle");
    await feld.evaluate(input => {
      input.value = "Gitarre und Tee";
      input.focus();
      input.setSelectionRange(3,5);
    });
    await live.clock.fastForward(8*60000);
    assert.equal(await live.getAttribute("html","data-theme"),"dark");
    assert.deepEqual(await feld.evaluate(input => [input.isConnected, document.activeElement===input,
      input.value, input.selectionStart, input.selectionEnd]), [true,true,"Gitarre und Tee",3,5]);
    await live.evaluate(() => closeModal());
    await live.waitForSelector("#seeStern", { state:"attached" });
    await live.close();

    // Ein Speichern zeichnet die Agenda bereits vor dem Schließen neu.
    // Auch dann muss der Wochenwechsel sofort nachgeholt werden.
    for (const speichern of [true,false]) {
      const woche = await seite("reduce");
      await woche.clock.setFixedTime(new Date("2026-12-27T23:59:00+01:00"));
      await woche.goto(ziel);
      await woche.waitForFunction(() => syncSettled);
      await woche.evaluate(() => {
        setView("heute");
        renderAll();
        newBlock(6,"2026-12-27",1380,1410);
      });
      if (speichern) await woche.fill("#bTitle","Nachtprobe");
      await woche.clock.setFixedTime(new Date("2026-12-28T00:01:00+01:00"));
      await woche.evaluate(() => aktualisiereUhr());
      if (speichern) await woche.tap(".sheet__foot--eintrag .btn--primary");
      else await woche.keyboard.press("Escape");
      await woche.waitForFunction(() => !openModal);
      assert.deepEqual(await woche.evaluate(() => [currentDayIso(), !!$(".agenda__gruss"),
        state.blocks.find(b => b.title==="Nachtprobe")?.date ?? null]),
        ["2026-12-28",true,speichern ? "2026-12-27" : null]);
      await woche.close();
    }

    // Die kurze Blende gehört nur zum automatischen Hell/Dunkel-Wechsel.
    const normal = await seite("no-preference");
    await normal.clock.setFixedTime(winter("07:50:00"));
    await normal.goto(ziel);
    await normal.waitForFunction(() => syncSettled);
    await normal.evaluate(beispiel);
    // Die Lupe und die Einstellungen erben die Kopffarbe. Eine eigene
    // CSS-Überblendung über Grau würde sie gegen den Himmel ausblenden.
    for (const [von,nach] of [["07:50:00","07:51:00"],["16:55:00","16:56:00"]]) {
      await normal.clock.setFixedTime(winter(von));
      const vorher = await normal.evaluate(() => {
        aktualisiereUhr();
        return getComputedStyle($("#kopf")).color;
      });
      await normal.clock.setFixedTime(winter(nach));
      const kopf = await normal.evaluate(async () => {
        minutenwechsel();
        const farbe = el => getComputedStyle(el).color;
        const tinte = farbe($("#kopf"));
        const beginn = performance.now();
        do {
          await new Promise(requestAnimationFrame);
          for (const knopf of ["#anzeige","#sucheAuf","#kopfPfote","#settingsBtn",".agenda__gruss"]) {
            if (farbe($(knopf)) !== tinte) throw Error(knopf + " verliert beim Wechsel den Kontrast");
          }
        } while (performance.now()-beginn < 250);
        return tinte;
      });
      assert.notEqual(kopf,vorher);
    }
    await normal.clock.setFixedTime(winter("17:07:00"));
    await normal.evaluate(() => aktualisiereUhr());
    await normal.clock.setFixedTime(winter("17:08:00"));
    const uebergang = await normal.evaluate(async () => {
      const moeglich = typeof document.startViewTransition === "function";
      const wechsel = minutenwechsel();
      if (wechsel) await wechsel.finished;
      return [moeglich,!!wechsel,document.documentElement.classList.contains("lichtblende"),
        document.documentElement.dataset.theme];
    });
    assert.deepEqual(uebergang,[uebergang[0],uebergang[0],false,"dark"]);
    await normal.clock.setFixedTime(winter("17:07:00"));
    await normal.evaluate(() => {
      dayMeta(iso(new Date())).energy = "low";
      if (!heuteLeise() || minutenwechsel()) throw Error("Bei wenig Energie ohne Blende wechseln");
    });
    assert.equal(await normal.getAttribute("html","data-theme"),"light");
    assert.deepEqual(fehler,[]);
    assert.deepEqual(abrufe,[]);
    console.log("Minutentakt, Eingabe, Nachtblende, wenig Energie und Offlinebetrieb geprüft");
  } finally { await br.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
