/* Kurz-Rave: offline, Abbruch beim Rendern, echte Audiopuffer, Schließen.
   Nutzt ausschließlich stummgeschaltetes Chromium und lokale Beispieldaten. */
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright");

(async () => {
  const br = await chromium.launch({ executablePath: process.env.WP_CHROMIUM, args: ["--mute-audio"] });
  try {
    const p = await br.newPage();
    const fehler = [];
    p.on("pageerror", e => fehler.push(e.message));
    await p.context().setOffline(true);
    await p.goto(pathToFileURL(path.resolve(__dirname, "..", "index.html")).href + "?beispiel");
    await p.evaluate(() => { closeModal(); geheimSheet(); });
    const knopf = p.locator("#geheimRave");
    assert.equal(await knopf.textContent(), "200 BPM · Kurz-Rave");
    assert.equal(await p.evaluate(() => geheimRaveTimer), null);
    await knopf.click();
    assert.equal(await p.evaluate(() => {
      const an = geheimRaveTimer;
      document.querySelector("#geheimRave").click();
      return !!an && geheimRaveTimer === null;
    }), true, "Stopp während der Berechnung");
    await knopf.click();
    await p.waitForFunction(() => geheimRaveTimer?.quelle?.buffer, null, { timeout: 15000 });
    const ton = await p.evaluate(() => {
      const src = geheimRaveTimer.quelle;
      const b = src.buffer, l = b.getChannelData(0), r = b.getChannelData(1);
      let spitze = 0, stereo = 0;
      const pegel = [];
      const schlag = b.sampleRate * 60 / 200;
      for (let i = 0; i < l.length; i++) {
        const n = Math.floor(i / schlag);
        if (i % schlag === 0) pegel[n] = 0;
        pegel[n] += l[i] ** 2 / schlag;
        spitze = Math.max(spitze, Math.abs(l[i]), Math.abs(r[i]));
        stereo += Math.abs(l[i] - r[i]);
      }
      return { takte: pegel.length / 4, spitze, stereo, pegel, loop: src.loop, hz: b.sampleRate, dauer: b.duration,
        rand: Math.max(Math.abs(l[0]), Math.abs(l[l.length - 1])) };
    });
    assert.equal(ton.takte, 16);
    assert.equal(ton.hz, 48000);
    assert.equal(ton.dauer, 19.2);
    assert.equal(await knopf.textContent(), "200 BPM · Stoppen");
    assert.ok(ton.loop && ton.spitze > .1 && ton.spitze < 1 && ton.stereo > 1);
    // Der 16. Schlag ist ein absichtlich leiser Aussetzer vor dem Drop.
    assert.ok(ton.pegel.every((v, i) => i === 15 ? v > .000009 && v < .000010 : v > .0001),
      "Kein ausgefallener Schlag und korrekte Atempause vor dem Drop");
    assert.ok(ton.pegel[16] > .06, "Drop ab Takt fünf");
    assert.ok(ton.rand < .01, "Kein Sprung an der Loop-Grenze");
    await p.keyboard.press("Escape");
    await p.waitForFunction(() => geheimRaveTimer === null && fokusKlangCtx.state === "suspended");
    // WAV-Fallback für Browser ohne AudioContext mit echtem HTMLAudioElement.
    await p.evaluate(() => {
      Object.defineProperty(window, "AudioContext", { value: undefined });
      Object.defineProperty(window, "webkitAudioContext", { value: undefined });
      geheimSheet();
    });
    await p.click("#geheimRave");
    await p.waitForFunction(() => geheimRaveTimer?.audio?.currentTime > 0, null, { timeout: 15000 });
    const audio = await p.evaluateHandle(() => geheimRaveTimer.audio);
    assert.ok(await audio.evaluate(a => a.loop && Math.abs(a.duration - 19.2) < .02));
    await p.click("#geheimRave");
    assert.ok(await audio.evaluate(a => a.paused && !a.hasAttribute("src")));
    // Lehnt der Decoder die Blob-URL ab, bleibt eine gültige Datei übrig.
    await p.evaluate(() => { HTMLMediaElement.prototype.play = () => Promise.reject(new Error('Kein Decoder')); });
    await p.click('#geheimRave');
    await p.waitForSelector('#geheimDatei', {timeout: 15000});
    // Vergleiche beide Stereokanäle mit der freigegebenen 200-BPM-Hörprobe.
    assert.equal(await p.evaluate(async () => {
      const url = document.querySelector('#geheimDatei').href;
      const blob = await (await fetch(url)).blob();
      if (blob.size !== 3686444 || await blob.slice(0, 4).text() !== 'RIFF') return "";
      const hash = await crypto.subtle.digest("SHA-256", await blob.arrayBuffer());
      return [...new Uint8Array(hash)].map(n => n.toString(16).padStart(2, "0")).join("");
    }), "f1499b273be7766930d095f50dbabd8afe70f648a0f4cb0bc98c0f0a6213da79");
    await p.keyboard.press('Escape');
    assert.deepEqual(fehler, []);
    console.log("OK: Espresso offline, Abbruch, Neustart, 16 Takte, Stopp beim Schließen und identische Hörprobe");
  } finally { await br.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
