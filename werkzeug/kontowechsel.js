// Der Ersatzdienst lebt nur in der Testseite. Er lässt Antworten gezielt
// erst nach dem Abmelden eintreffen, unabhängig von Netz und Rechenzeit.
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, webkit } = require("playwright");

(async () => {
  const engine = process.env.WP_ENGINE === "webkit" ? webkit : chromium;
  const browser = await engine.launch(engine === chromium ? { executablePath: process.env.WP_CHROMIUM } : {});
  try {
    const p = await browser.newPage({ timezoneId: "Europe/Berlin" });
    const fehler = [];
    p.on("pageerror", e => fehler.push(e.message));
    await p.route(/^https?:/, anfrage => anfrage.abort());
    await p.clock.install({ time: new Date("2026-08-05T10:00:00+02:00") });
    await p.goto(pathToFileURL(path.resolve(__dirname, "..", "index.html")).href);
    assert.equal(await p.evaluate(() => Store.hasVorV9()), false, "Keine leere Sicherung beim Erststart");
    await p.evaluate(() => {
      closeModal();
      settingsSheet("zeit");
      document.querySelector("#sFrom").value = "0";
      document.querySelector(".sheet__foot .btn--primary").click();
    });
    await p.reload();
    assert.equal(await p.evaluate(() => state.settings.dayStart), 0, "Mitternacht nach erneutem Laden");
    await p.evaluate(() => {
      const alt = freshState();
      alt.tasks.push({ id: "lokal", areaId: "a1", title: "Lokal" });
      Store.save(alt);
    });
    await p.reload();
    assert.deepEqual(await p.evaluate(() => {
      const alt = Store.loadVorV9();
      return [alt?.version, alt?.tasks[0]?.id, state.version];
    }), [8, "lokal", 10], "Echter Altstand bleibt vor der Umstellung erhalten");

    const ergebnis = await p.evaluate(async () => {
      closeModal();
      const geprueft = [];
      const pruefe = (bedingung, text) => {
        if (!bedingung) throw new Error(text);
        geprueft.push(text);
      };
      const aufgabe = id => ({ id, title: id, areaId: "a1", at: Date.now() });
      const hat = (id, s = state) => s.tasks.some(t => t.id === id);
      const zugang = id => ({ user: { id, email: id + "@test.invalid" }, access_token: id, refresh_token: id });
      const plaene = new Map(), zeitstempel = new Map();
      let pause, offline = false, abgelaufen = false, ungueltig = false;
      let konflikte = 0, ersterKonflikt = false;
      window.sendungen = 0;
      window.fetch = async (url, opts = {}) => {
        const { pathname, searchParams } = new URL(url);
        const art = searchParams.get("grant_type") || (pathname.endsWith("/logout") ? "logout" : opts.method || "GET");
        const id = opts.headers.Authorization?.slice(7);
        const body = opts.body && JSON.parse(opts.body);
        const antwort = (daten, status = 200) => new Response(JSON.stringify(daten), { status });
        if (offline) throw new Error("Offline");
        if (pause?.art === art) {
          const anfrage = pause;
          pause = null;
          anfrage.gestartet();
          await anfrage.warten;
        }
        if (art === "logout") return antwort({});
        if (art === "password") return antwort(zugang(body.email.split("@")[0]));
        if (art === "refresh_token") {
          if (ungueltig) return antwort({}, 400);
          return antwort(zugang(body.refresh_token));
        }
        if (abgelaufen) { abgelaufen = false; return antwort({}, 401); }
        if (art === "GET") {
          // Auch bei unverändertem Inhalt darf der Dienst die Schlüssel
          // anders anordnen. Zwei Geräte können denselben Zeitstempel senden.
          const data = plaene.has(id) && Object.fromEntries(Object.entries(plaene.get(id)).reverse());
          return antwort(data ? [{ data, updated_at: zeitstempel.get(id) }] : []);
        }
        if (art === "POST" || art === "PATCH") {
          if (art === "POST") {
            if (body.user_id !== id) return antwort({}, 403);
            if (ersterKonflikt) {
              ersterKonflikt = false;
              const fremd = freshState();
              fremd.tasks.push(aufgabe("erstesGerät"));
              plaene.set(id, fremd);
              zeitstempel.set(id, new Date().toISOString());
            }
            if (plaene.has(id)) return antwort({}, 409);
          } else {
            if (searchParams.get("user_id") !== "eq." + id) return antwort({}, 403);
            if (konflikte > 0) { konflikte--; return antwort([]); }
            if (searchParams.get("updated_at") !== "eq." + zeitstempel.get(id)) return antwort([]);
          }
          window.sendungen++;
          plaene.set(id, body.data);
          zeitstempel.set(id, body.updated_at);
          return antwort([{ updated_at: body.updated_at }]);
        }
        throw new Error("Unerwarteter Aufruf");
      };

      // Auf den Beginn der Anfrage warten. Erst der zurückgegebene Aufruf
      // gibt die Antwort frei und wartet auf die Verarbeitung in der App.
      async function anhalten(art, starten = () => Sync.pull()) {
        let gestartet, freigeben, frist;
        const beginn = new Promise((resolve, reject) => {
          gestartet = resolve;
          frist = setTimeout(() => reject(new Error("Keine Anfrage für " + art)), 5000);
        });
        pause = { art, gestartet, warten: new Promise(resolve => { freigeben = resolve; }) };
        const fertig = starten();
        await beginn;
        clearTimeout(frist);
        return async () => { freigeben(); await fertig; };
      }
      async function anmelden(id) {
        await Sync.signInPassword(id + "@test.invalid", "Testkonto");
        await Sync.afterSignIn();
      }

      ersterKonflikt = true;
      localStorage.setItem(SESSION_KEY, JSON.stringify({ ...zugang("a"), user_id: "a" }));
      await Sync.boot();
      pruefe(Store.scope === "a" && !hat("lokal") && !hat("lokal", plaene.get("a")) && !Store.hasVorV9(),
        "Gespeicherte Anmeldung ohne eigene Kopie übernimmt keinen fremden lokalen Plan");
      pruefe(hat("erstesGerät"), "Gleichzeitige Erstanlage übernimmt den fremden Stand nach 409");
      konflikte = 4;
      state.tasks.push(aufgabe("handy"));
      save();
      await Sync.pull();
      pruefe(Sync.status === "error" && !konflikte && !hat("handy", plaene.get("a")), "Begrenzte Wiederholungen melden keinen falschen Erfolg");
      await Sync.retryPending();
      pruefe(Sync.status === "ok" && hat("handy", plaene.get("a")), "Lokale Änderung bleibt für erneuten Versuch erhalten");
      pruefe(undoStapel.length === 1 && prevSavedJson, "Abgleich ohne Änderung erhält Rückgängig");
      const versendet = window.sendungen;
      await Sync.pull();
      pruefe(window.sendungen === versendet && undoStapel.length === 1 && Sync.status === "ok",
        "Ein unveränderter Plan wird beim Zurückkehren in die App nicht erneut geschrieben");
      plaene.get("a").tasks.push(aufgabe("pc"));
      await Sync.pull();
      pruefe(hat("pc"), "Gleicher Zeitstempel verdeckt keine Änderung vom zweiten Gerät");
      undoLast();
      pruefe(hat("handy") && hat("pc") && !state.tombs.pc && !prevSavedJson && !undoStapel.length,
        "Rückgängig entfernt keine neu abgeholte Aufgabe");

      const ziel = state.areas[0].plan.goal;
      goalsSheet();
      state.areas[0].plan.goal = ziel + 2;
      await Sync.pull();
      pruefe(plaene.get("a").areas[0].plan.goal === ziel, "Unbestätigte Ziele bleiben im Formular");
      closeModal();
      pruefe(state.areas[0].plan.goal === ziel, "Abbrechen greift auch nach einem Abgleich");
      state.tasks.push(aufgabe("daheim"));
      save();
      goalsSheet();
      state.areas[0].plan.goal = ziel + 1;
      plaene.get("a").tasks.push(aufgabe("unterwegs"));
      await Sync.pull();
      pruefe(!hat("unterwegs") && hat("unterwegs", plaene.get("a")), "Fremde Änderung bleibt bis zum Schließen erhalten");
      const nachSchliessen = await anhalten("PATCH", () => { closeModal(); });
      await nachSchliessen();
      pruefe(hat("unterwegs") && hat("daheim", plaene.get("a")) && state.areas[0].plan.goal === ziel &&
        plaene.get("a").areas[0].plan.goal === ziel, "Schließen gleicht beide Änderungen ohne den Entwurf ab");

      state.tasks.push(aufgabe("zuerst"));
      save();
      const langsam = await anhalten("PATCH");
      state.tasks.push(aufgabe("danach"));
      save();
      const zweiterLauf = Sync.pull();
      await langsam();
      await zweiterLauf;
      pruefe(hat("zuerst", plaene.get("a")) && hat("danach", plaene.get("a")),
        "Eine langsame Sendung überschreibt die nächste nicht");

      offline = true;
      state.tasks.push(aufgabe("zug"));
      save();
      await Sync.pull();
      pruefe(Sync.status === "offline", "Verbindungsabbruch wird gemeldet");
      plaene.get("a").tasks.push(aufgabe("schreibtisch"));
      offline = false;
      await Sync.retryPending();
      pruefe(Sync.status === "ok" && [state, plaene.get("a")].every(s => hat("zug", s) && hat("schreibtisch", s)),
        "Nach Netzrückkehr bleiben beide Änderungen erhalten");

      const lesen = await anhalten("GET");
      await Sync.signOut();
      await lesen();
      pruefe(Store.scope === "local" && Sync.status === "signedout" && hat("lokal") && !hat("pc") && !hat("pc", Store.load()),
        "Späte Antwort nach Abmeldung lässt den lokalen Plan unberührt");

      const abgebrochen = await anhalten("password", () => {
        signInSheet();
        document.querySelector("#inEmail").value = "a@test.invalid";
        document.querySelector("#inPass").value = "Testkonto";
        return document.querySelector(".sheet__foot .btn--primary").onclick();
      });
      closeModal();
      await abgebrochen();
      pruefe(!Sync.active() && Store.scope === "local" && !localStorage.getItem(SESSION_KEY),
        "Abgebrochene Anmeldung bleibt ohne Wirkung");

      await anmelden("a");
      abgelaufen = true;
      const erneuern = await anhalten("refresh_token");
      await Sync.signOut();
      await anmelden("b");
      const vorher = window.sendungen;
      await erneuern();
      pruefe(Store.scope === "b" && JSON.parse(localStorage.getItem(SESSION_KEY)).user_id === "b" &&
        Sync.status === "ok" && !hat("pc") && hat("lokal") && vorher === window.sendungen,
        "Späte Erneuerung einer Sitzung ändert weder Konto noch Daten");

      state.tasks.push(aufgabe("vorAbmeldung"));
      save();
      const senden = await anhalten("PATCH");
      await Sync.signOut();
      await senden();
      pruefe(Sync.status === "signedout", "Späte Speicherbestätigung ändert den Status nicht");
      await anmelden("a");
      abgelaufen = true;
      await Sync.pull();
      pruefe(Sync.status === "ok" && hat("pc"), "Gültige Erneuerung wiederholt den Abgleich");
      abgelaufen = ungueltig = true;
      await Sync.pull();
      pruefe(Sync.status === "signedout" && Store.scope === "local" && hat("lokal") && !hat("pc"),
        "Endgültig abgelaufene Sitzung wechselt zum lokalen Speicher");

      await anmelden("a");
      state.tasks.push(aufgabe("neu"));
      save();
      await Sync.signOut();
      await anmelden("b");
      return { geprueft, vorher: window.sendungen };
    });
    await p.clock.fastForward(2000);
    assert.equal(await p.evaluate(() => window.sendungen), ergebnis.vorher, "Kein verzögerter Schreibzugriff nach Kontowechsel");
    assert.deepEqual(fehler, []);
    console.log(ergebnis.geprueft.join("\n"));
    console.log("Kontowechsel, Abgleich, Rückgängig, Altstand und Mitternacht geprüft.");
  } finally {
    await browser.close();
  }
})().catch(err => { console.error(err); process.exitCode = 1; });
