// Start vom Home-Bildschirm mit und ohne ausgesparte Statusleiste.
// Die Systemunschärfe selbst liegt außerhalb des Browserfensters.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { once } = require("node:events");
const { chromium, webkit, devices } = require("playwright");
const { testServer } = require("./serve");

(async () => {
  const br = process.env.WP_ENGINE === "webkit" ? await webkit.launch() :
    await chromium.launch({ executablePath: process.env.WP_CHROMIUM });
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  const antwort = new Map(), server = testServer(antwort);
  try {
    server.listen(0, "127.0.0.1");
    await once(server, "listening");
    const start = "http://127.0.0.1:" + server.address().port + "/";
    const fehler = [];
    for (const [app, oben, hoehe] of [[true, 0, 793], [true, 59, 852], [false, 59, 852]]) {
      const p = await br.newPage({ ...devices["iPhone 14 Pro"], deviceScaleFactor: 1,
        viewport: { width: 393, height: hoehe }, colorScheme: "light", reducedMotion: "reduce",
        timezoneId: "Europe/Berlin" });
      p.on("pageerror", e => fehler.push(e.message));
      p.setDefaultTimeout(7500);
      await p.route("https://**", route => route.abort());
      await p.addInitScript(flag => Object.defineProperty(navigator, "standalone", { value: flag }), app);
      antwort.set("index.html", html.replace("</head>",
        "<style>:root{--safe-top:" + oben + "px!important;--safe-bottom:34px!important}</style>" +
        "<script>window.startmodus = document.documentElement.dataset.theme;</script></head>"));
      const uhr = t => p.clock.setFixedTime(new Date("2026-12-13T" + t + ":00+01:00"));
      await uhr("22:19");
      await p.goto(start);
      const bereit = async () => {
        await p.waitForFunction(() => syncSettled);
        await p.evaluate(() => { closeModal({ sofort: true }); return document.fonts.ready; });
      };
      await bereit();
      assert.equal(await p.locator('meta[name="apple-mobile-web-app-status-bar-style"]').getAttribute("content"), "default");
      assert.deepEqual(await p.evaluate(() => [window.startmodus, state.settings.theme, document.documentElement.dataset.theme]),
        ["dark", "wald", "dark"]);
      await p.evaluate(() => {
        state.profile.name = "Sunny";
        state.blocks = [{ id: "montag", title: "Arbeit", day: 0, date: "2026-12-14",
          areaId: "a1", repeat: "none", start: 390, end: 900 }];
        setView("heute"); renderAll();
      });

      const pruefeKopf = async (heute, tag) => {
        const werte = await p.evaluate(heute => {
          const kopf = document.getElementById("kopf"), css = getComputedStyle(kopf);
          const r = kopf.getBoundingClientRect(), dat = document.querySelector("#anzeige span");
          const probe = document.createElement("span");
          probe.style.color = document.getElementById("themeColor").content;
          document.body.appendChild(probe);
          const farbe = getComputedStyle(probe).color;
          probe.remove();
          const nebenan = document.querySelector(heute ? "#agenda .wald" : ".card[data-card=heute]");
          return {
            oben: r.top, breit: r.width === innerWidth, farbe, hintergrund: css.backgroundColor,
            flaeche: getComputedStyle(nebenan).backgroundColor, position: css.position,
            filter: css.backdropFilter || css.webkitBackdropFilter, deckkraft: css.opacity,
            rand: !!document.elementFromPoint(innerWidth / 2, 4)?.closest("#kopf"),
            datum: dat.getBoundingClientRect().top, hoehe: dat.getBoundingClientRect().height,
            zeile: parseFloat(getComputedStyle(dat).lineHeight),
            tasten: [...document.querySelectorAll("#kurzkopf button:not([hidden])")].map(b => {
              const k = b.getBoundingClientRect();
              return [k.top, k.height, k.right <= innerWidth && k.left >= 0];
            })
          };
        }, heute);
        assert.equal(werte.position, "fixed");
        assert.ok(werte.breit && werte.rand && werte.oben === 0);
        assert.equal(werte.filter, "none");
        assert.equal(werte.deckkraft, "1");
        assert.equal(werte.farbe, werte.hintergrund);
        assert.equal(werte.hintergrund, werte.flaeche);
        assert.ok(werte.hoehe <= werte.zeile + 1, tag + " einzeilig");
        assert.match(await p.getAttribute("#anzeige", "aria-label"), new RegExp(tag));
        if (app && oben) assert.ok(werte.datum >= 105, "Beschriftung unter dem alten iOS-Rand");
        else assert.ok(werte.datum <= oben + 20, "kein zusätzlicher Leerraum");
        assert.ok(werte.tasten.length >= 4 && werte.tasten.every(([y, h, frei]) => y >= oben && h >= 44 && frei));
      };
      await pruefeKopf(true, "Sonntag, 13. Dezember");
      await p.tap("#morgenZeigen");
      await pruefeKopf(false, "Montag, 14. Dezember");
      await p.tap("#todayBtn");
      await pruefeKopf(true, "Sonntag, 13. Dezember");

      if (app && oben === 0) {
        await p.tap("#settingsBtn");
        await p.locator('[data-ziel="ansicht"]').tap();
        assert.equal(await p.innerText('#sTheme [aria-pressed="true"]'), "Mit Tageszeit");
        await p.getByRole("button", { name: "Fertig", exact: true }).tap();
        await p.emulateMedia({ colorScheme: "dark" });
        for (const [t, thema] of [["04:59", "dark"], ["05:00", "light"], ["18:00", "light"], ["21:30", "dark"]]) {
          await uhr(t);
          await p.evaluate(() => aktualisiereUhr());
          assert.equal(await p.getAttribute("html", "data-theme"), thema, t);
          await pruefeKopf(true, "Sonntag, 13. Dezember");
        }
        await p.emulateMedia({ colorScheme: "light" });
        for (const [wahl, soll] of [["auto", "light"], ["light", "light"], ["dark", "dark"], ["wald", "dark"]]) {
          await p.evaluate(wert => { state.settings.theme = wert; save(); }, wahl);
          await p.reload();
          await bereit();
          assert.deepEqual(await p.evaluate(() => [state.settings.theme, window.startmodus,
            document.documentElement.dataset.theme, state.blocks[0].id]), [wahl, soll, soll, "montag"]);
        }
        assert.deepEqual(await p.evaluate(() => [undefined, {}, { theme: "unbekannt" }].map(settings => {
          const s = freshState(); s.settings = settings; migrate(s); return s.settings.theme;
        })), ["wald", "wald", "wald"]);
      }
      console.log(app ? "Home-Bildschirm" : "Browser", oben, "px oben, Tageswechsel und Statusleiste geprüft.");
      await p.close();
    }
    assert.deepEqual(fehler, []);
  } finally { server.close(); await br.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
