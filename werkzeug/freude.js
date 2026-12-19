/* ============================================================
   Prüfskript Freude (v1.33) — „Frisch & verspielt"

     a) Begrüßung  — gruss() zu fünf Tageszeiten, mit und ohne Namen; sie
                     steht nur heute im Wald. „Heute zählt“ steht direkt
                     über dem Schwerpunkt im selben Knopf.
     b) Etiketten  — keine gesperrten Großbuchstaben mehr (.label,
                     .agenda__label, .loose__lab), Schwerpunkt ohne Welle,
                     „frei“ ohne Drehung.
     c) Abhaken    — v1.42: ein Stein klackt in die Mulde, 3–5 Splitter
                     springen ab, „+Dauer Bereich" schwebt auf; alles
                     verschwindet wieder; Aufheben und ein schon gesetzter
                     Haken lösen nichts aus; mit „Bewegung reduzieren" nichts.
     d) Momente    — ein erreichtes Wochenziel meldet sich genau einmal;
                     der ganz abgehakte Tag meldet sich; nichts davon landet
                     in state.

   Feste Uhr und Zone; jeder Fall stellt seine Uhr selbst.
   ============================================================ */
const { chromium } = require('playwright');
const path = require('path');
const F = 'file://' + path.resolve(__dirname, '..', 'index.html');

const fehler = [];
const ok = (bed, txt) => { console.log((bed ? '   OK   ' : '   FEHLER ') + txt); if (!bed) fehler.push(txt); };

const aufbau = () => {
  closeModal(); state = freshState(); migrate(state);
  state.profile.name = 'Alex';
  state.settings.sleep = { on: true, from: 1380, to: 420, wind: 30 };
  const mon = mondayOf(new Date()); anchor = new Date(); selectedDayIdx = (new Date().getDay() + 6) % 7;
  state.rituale[iso(mon)] = Date.now();
  state.areas.forEach(a => { a.plan.goal = a.id === 'a3' ? 1 : 0; });
  const heute = iso(new Date()), i = selectedDayIdx;
  state.blocks = [
    { id: 'lauf', title: 'Laufen', areaId: 'a3', day: i, date: heute, start: 1020, end: 1080, repeat: 'none' },
    { id: 'lesen', title: 'Lesen', areaId: 'a2', day: i, date: heute, start: 1140, end: 1170, repeat: 'none' },
    { id: 'sonntag', title: 'Frühstück', areaId: 'a6', day: 6, date: iso(addDays(mon, 6)), start: 600, end: 660, repeat: 'none' }
  ];
  state.tasks = [{ id: 't1', title: 'Bewerbung abschicken', areaId: 'a7', done: false, frog: true, dauer: 30 }];
  dayMeta(iso(addDays(mon, 5))).frei = true;
  save(); renderAll(); setView('heute');
};

(async () => {
  const br = await chromium.launch({ executablePath: process.env.WP_CHROMIUM });
  const konsolenfehler = [];
  const seite = async (uhr, opts = {}) => {
    const ctx = await br.newContext({ viewport: { width: 1440, height: 1000 }, timezoneId: 'Europe/Berlin', ...opts });
    const p = await ctx.newPage();
    p.on('pageerror', e => konsolenfehler.push('PAGEERROR: ' + e.message));
    p.on('console', m => { if (m.type() === 'error' && !/favicon/i.test(m.text())) konsolenfehler.push('CONSOLE: ' + m.text()); });
    await p.clock.setFixedTime(new Date(uhr));
    await p.goto(F);
    await p.waitForFunction(() => typeof syncSettled !== 'undefined' && syncSettled);
    await p.evaluate(aufbau);
    await p.waitForTimeout(200);
    return { ctx, p };
  };

  console.log('a) Begrüßung');
  // Der feste Feierabend beginnt um 17 Uhr. Schlaf weiterhin ab 21:30.
  const zeiten = [['2026-09-09T08:00:00+02:00', 'Einen wunderschönen guten Morgen, Alex ☀️'], ['2026-09-09T12:30:00+02:00', 'Hallihallöchen, Alex'],
    ['2026-09-09T15:00:00+02:00', 'Hallihallöchen, Alex'], ['2026-09-09T16:59:00+02:00', 'Hallihallöchen, Alex'],
    ['2026-09-09T17:00:00+02:00', 'Feierabend-Modus an, Alex 🌙'], ['2026-09-09T20:00:00+02:00', 'Feierabend-Modus an, Alex 🌙'],
    ['2026-09-09T21:29:00+02:00', 'Feierabend-Modus an, Alex 🌙'], ['2026-09-09T21:30:00+02:00', 'Schlaf was Schönes, Alex ✨'],
    ['2026-09-09T22:30:00+02:00', 'Schlaf was Schönes, Alex ✨'], ['2026-09-09T23:30:00+02:00', 'Schlaf was Schönes, Alex ✨']];
  for (const [uhr, erwartet] of zeiten) {
    const { ctx, p } = await seite(uhr);
    const r = await p.evaluate(() => {
      const lab = document.querySelector('#agenda .agenda__label');
      const g = document.querySelector('#agenda .agenda__gruss');
      state.profile.name = ''; const ohne = gruss();
      const titel = document.querySelector('#agendaFrog .agenda__frogtext');
      const rect = lab.getBoundingClientRect();
      return { lab: lab.textContent, gruss: g && g.textContent, ohne,
        beimTitel: lab.parentElement.id === 'agendaFrog' && lab.nextElementSibling === titel &&
          !g.closest('.wald').contains(lab) && rect.height > 0 && rect.top >= g.getBoundingClientRect().bottom &&
          rect.bottom <= titel.getBoundingClientRect().top && Math.abs(rect.left - titel.getBoundingClientRect().left) < 1 };
    });
    ok(r.gruss === erwartet, uhr.slice(11, 16) + ' Uhr: „' + r.gruss + '"');
    ok(r.lab === 'Heute zählt' && r.beimTitel, uhr.slice(11, 16) + ' Uhr: „Heute zählt“ steht unter dem Gruß direkt über dem Schwerpunkt');
    if (uhr.includes('23:30')) ok(r.ohne === 'Schlaf was Schönes ✨', 'ohne Namen: „' + r.ohne + '"');
    if (uhr.includes('08:00')) {
      ok(r.ohne === 'Einen wunderschönen guten Morgen ☀️', 'ohne Namen: „' + r.ohne + '"');
      const anderer = await p.evaluate(() => { selectedDayIdx = (selectedDayIdx + 1) % 7; renderAgenda(); return !document.querySelector('#agenda .agenda__gruss'); });
      ok(anderer, 'an einem anderen Tag keine Begrüßung');
    }
    await ctx.close();
  }

  for (const [width, height] of [[320, 568], [844, 390], [1440, 1000]]) {
    const { ctx, p } = await seite('2026-09-09T17:15:00+02:00', { viewport: { width, height } });
    const stand = () => p.locator('#agenda [data-stand]').evaluateAll(els => {
      if (els.length !== 1) return 'Anzahl ' + els.length;
      const el = els[0], r = el.getBoundingClientRect();
      return r.height && !el.closest('.wald') && el.matches('.agenda__label') ? el.dataset.stand.replace(/^(Heute|So) · /, '') : 'falsch platziert';
    });
    const frog = p.locator('#agendaFrog');
    const label = frog.locator('.agenda__label');
    ok(await label.textContent() === 'Heute zählt' && await label.evaluate(el =>
      el.getBoundingClientRect().bottom <= el.nextElementSibling.getBoundingClientRect().top &&
      el.getBoundingClientRect().top >= document.querySelector('.agenda__gruss').getBoundingClientRect().bottom),
      width + ' px: Etikett zwischen Gruß und Schwerpunkt');
    ok(await stand() === '0 von 2 erledigt', width + ' px: einmaliger Fortschritt');
    await p.locator('#agenda .agenda__check[data-id="lesen"]').click();
    await p.waitForFunction(() => document.querySelector('#agenda [data-stand$="1 von 2 erledigt"]'));
    ok(await stand() === '1 von 2 erledigt', width + ' px: Fortschritt nach Abhaken');
    await label.click();
    ok(await p.inputValue('#tkTitle') === 'Bewerbung abschicken', width + ' px: Etikett öffnet die richtige Aufgabe');
    await p.evaluate(() => { closeModal(); selectedDayIdx = 6; state.tasks = []; renderAgenda(); });
    ok(await label.textContent() === 'Sonntag zählt' && await stand() === '0 von 1 erledigt',
      width + ' px: anderer Tag mit korrektem Fortschritt');
    await frog.click();
    ok(await p.evaluate(() => document.body.dataset.panel === 'aufgaben'), width + ' px: ohne Schwerpunkt zur Aufgabenliste');
    await ctx.close();
  }

  const { ctx, p } = await seite('2026-09-09T10:15:00+02:00');

  console.log('b) Etiketten und Akzente');
  const b = await p.evaluate(() => {
    goalsSheet(); const lab = document.querySelector('.sheet .label'); const t1 = getComputedStyle(lab).textTransform; closeModal();
    return { label: t1, agenda: getComputedStyle(document.querySelector('.agenda__label')).textTransform,
      frog: getComputedStyle(document.querySelector('.agenda__frogtext')).backgroundImage,
      frei: getComputedStyle(document.querySelector('.dayhead__frei')).transform };
  });
  ok(b.label === 'none' && b.agenda === 'none', 'Etiketten ohne Großbuchstaben (' + b.label + ' / ' + b.agenda + ')');
  ok(!/data:image\/svg/.test(b.frog), 'der Schwerpunkt trägt keine dekorative SVG-Welle');
  ok(b.frei === 'none', '„frei" liegt ruhig und gerade (' + b.frei + ')');
  await p.evaluate(() => setView('plan'));
  const loose = await p.evaluate(() => { const l = document.querySelector('.loose__lab'); return l ? getComputedStyle(l).textTransform : 'none'; });
  ok(loose === 'none', 'Band-Etikett ohne Großbuchstaben');
  await p.evaluate(() => setView('heute'));

  console.log('c) Abhaken');
  const vorher = await p.evaluate(() => JSON.stringify({ b: state.blocks, t: state.tasks }));
  await p.click('#agenda .agenda__check[data-id="lesen"]');
  // v1.42: statt ≥ 10 Konfetti-Schnipseln der Stein-Klack aus Entwurf B.
  const klack = await p.evaluate(() => ({ stein: document.querySelectorAll('.jubel--stein').length,
    splitter: document.querySelectorAll('.jubel--splitter').length,
    schwebt: [...document.querySelectorAll('.jubel--schwebt')].map(s => s.textContent) }));
  ok(klack.stein === 1 && klack.splitter >= 3 && klack.splitter <= 5, 'ein Haken: ein Stein klackt in die Mulde, 3–5 Splitter (' + JSON.stringify(klack) + ')');
  ok(klack.schwebt.length === 1 && klack.schwebt[0] === '+30 min Uni & Lernen', 'darüber schwebt die Dauer mit Bereich („' + klack.schwebt.join(' | ') + '")');
  ok(await p.evaluate(() => [...document.querySelectorAll('.jubel')].every(s => getComputedStyle(s).pointerEvents === 'none')), 'Stein, Splitter und Schwebetext sind nie anklickbar');
  // v1.42: das Schweben dauert 1,2 s. Auf langsamen Maschinen endet die Animation später als
  // eine feste Wartezeit (v1.54: wackelte in der Cloud) — deshalb auf das Verschwinden warten.
  await p.waitForFunction(() => document.querySelectorAll('.jubel').length === 0, null, { timeout: 6000 }).catch(() => {});
  ok(await p.evaluate(() => document.querySelectorAll('.jubel').length === 0), 'und verschwinden wieder');
  ok(await p.evaluate(() => { abhaken(state.blocks.find(b => b.id === 'lesen'), iso(new Date()), true, document.querySelector('#agenda .agenda__check[data-id="lesen"]'));
    return document.querySelectorAll('.jubel').length === 0; }), 'ein schon gesetzter Haken (z.B. Speichern im Editor) feiert nicht noch einmal');
  await p.click('#agenda .agenda__check[data-id="lesen"]');
  ok(await p.evaluate(() => document.querySelectorAll('.jubel').length === 0), 'Aufheben eines Hakens löst nichts aus');
  ok(await p.evaluate(v => JSON.stringify({ b: state.blocks, t: state.tasks }) === v, vorher), 'Blöcke und Aufgaben unverändert (nur der Haken selbst wechselt)');

  console.log('d) Momente');
  await p.evaluate(() => document.querySelectorAll('.toasts .toast').forEach(t => t.remove()));
  await p.click('#agenda .agenda__check[data-id="lauf"]');
  const ziel = await p.evaluate(() => [...document.querySelectorAll('.toasts .toast')].map(t => t.textContent).join(' | '));
  ok(/Sport: Wochenziel geschafft/.test(ziel), 'erreichtes Wochenziel meldet sich (' + ziel + ')');
  // v1.42: großer Moment = mehr Splitter, weiter geworfen — kein zweiter Stein, kein Konfettiregen.
  const gross = await p.evaluate(() => ({ stein: document.querySelectorAll('.jubel--stein').length, splitter: document.querySelectorAll('.jubel--splitter').length }));
  ok(gross.stein === 1 && gross.splitter >= 10 && gross.splitter <= 16, 'mit mehr Splittern als ein einzelner Haken, ohne Konfettiregen (' + JSON.stringify(gross) + ')');
  await p.click('#agenda .agenda__check[data-id="lauf"]');
  await p.evaluate(() => document.querySelectorAll('.toasts .toast').forEach(t => t.remove()));
  await p.click('#agenda .agenda__check[data-id="lauf"]');
  const zweit = await p.evaluate(() => [...document.querySelectorAll('.toasts .toast')].map(t => t.textContent).join(' | '));
  ok(!/Wochenziel geschafft/.test(zweit), 'dasselbe Ziel feiert nicht zweimal in einer Sitzung');
  await p.evaluate(() => document.querySelectorAll('.toasts .toast').forEach(t => t.remove()));
  await p.click('#agenda .agenda__check[data-id="lesen"]');
  const tag = await p.evaluate(() => [...document.querySelectorAll('.toasts .toast')].map(t => t.textContent).join(' | '));
  ok(/Alles abgehakt/.test(tag), 'der ganz abgehakte Tag meldet sich (' + tag + ')');
  ok(await p.evaluate(() => !JSON.stringify(state).includes('gefeiert') && !JSON.stringify(state).includes('jubel')), 'nichts davon landet in state');
  await ctx.close();

  console.log('e) Ring am Termin und runde Schrift (v1.34)');
  {
    const { ctx, p } = await seite('2026-09-09T10:15:00+02:00');
    await p.evaluate(() => setView('plan'));
    await p.waitForTimeout(150);
    const vor = await p.evaluate(() => getComputedStyle(document.querySelector('.block[data-id="lauf"] .block__done')).opacity);
    await p.hover('.block[data-id="lauf"]');
    await p.waitForTimeout(250);
    const nach = await p.evaluate(() => getComputedStyle(document.querySelector('.block[data-id="lauf"] .block__done')).opacity);
    ok(vor === '0' && nach === '1', 'Desktop: Ring erscheint erst beim Überfahren (' + vor + ' → ' + nach + ')');
    await p.click('.block[data-id="lauf"] .block__done');
    ok(await p.evaluate(() => istErledigt(state.blocks.find(b => b.id === 'lauf'), iso(new Date())) && document.querySelectorAll('.jubel').length > 0),
      'Klick auf den Ring hakt ab und feiert');
    ok(await p.evaluate(() => getComputedStyle(document.querySelector('.block[data-id="lauf"] .block__done')).opacity === '1'), 'abgehakt bleibt der gefüllte Ring sichtbar');
    const schrift = await p.evaluate(async () => { await document.fonts.ready;
      // v1.42: die eingebettete Textschrift ist Gabarito; seit v1.43
      // „Waldlichtung" stehen Überschriften in der eingebetteten Fraunces.
      // Geprüft über die FontFace selbst — fonts.check() meldet auch für eine
      // gar nicht vorhandene Familie „true".
      const geladen = n => [...document.fonts].some(f => f.family.replace(/["']/g, '') === n && f.status === 'loaded');
      return { da: geladen('Gabarito'), fr: geladen('Fraunces'),
        text: getComputedStyle(document.body).fontFamily,
        stapel: getComputedStyle(document.querySelector('.planhead h1')).fontFamily }; });
    ok(schrift.da && /^"?Gabarito/.test(schrift.text), 'eingebettete Gabarito ist geladen und trägt den Text (' + schrift.text.slice(0, 40) + ')');
    ok(schrift.fr && /^"?Fraunces/.test(schrift.stapel), 'eingebettete Fraunces ist geladen und steht vorn bei Überschriften (' + schrift.stapel.slice(0, 40) + ')');
    await ctx.close();
  }
  {
    const { ctx, p } = await seite('2026-09-09T10:15:00+02:00', { viewport: { width: 393, height: 852 }, isMobile: true, hasTouch: true });
    await p.evaluate(() => setView('plan'));
    await p.waitForTimeout(150);
    ok(await p.evaluate(() => getComputedStyle(document.querySelector('.block[data-id="lauf"] .block__done')).opacity === '1'), 'Telefon: Ring ist immer sichtbar');
    await ctx.close();
  }

  console.log('f) Wischen zum Abhaken, Überblendung (v1.35)');
  {
    const { ctx, p } = await seite('2026-09-09T10:15:00+02:00', { viewport: { width: 393, height: 852 }, isMobile: true, hasTouch: true });
    await p.evaluate(() => { setView('heute'); renderAll(); });
    await p.waitForTimeout(150);
    // Wischgeste mit Touch-Pointern: Start, Zwischenstand, Ende.
    const wisch = (id, bis, dy = 0) => p.evaluate(({ id, bis, dy }) => {
      const row = document.querySelector('#agenda .agenda__check[data-id="' + id + '"]').closest('.agenda__row');
      const r = row.getBoundingClientRect(), x0 = r.left + 120, y0 = r.top + r.height / 2;
      const ev = (typ, x, y) => row.dispatchEvent(new PointerEvent(typ, { bubbles: true, pointerType: 'touch', pointerId: 7, clientX: x, clientY: y }));
      ev('pointerdown', x0, y0);
      ev('pointermove', x0 + bis / 2, y0 + dy / 2);
      ev('pointermove', x0 + bis, y0 + dy);
      const zwischen = { wisch: row.classList.contains('is-wisch'), voll: row.classList.contains('is-wisch-voll'),
        text: getComputedStyle(row, '::after').content };
      ev('pointerup', x0 + bis, y0 + dy);
      return zwischen;
    }, { id, bis, dy });
    const erledigt = id => p.evaluate(i => istErledigt(state.blocks.find(b => b.id === i), iso(new Date())), id);

    const kurz = await wisch('lesen', 40);
    ok(kurz.wisch && !kurz.voll, 'kurzes Wischen zeigt die Zeile in Bewegung, noch unter der Schwelle');
    ok(!(await erledigt('lesen')), 'kurzes Wischen hakt nicht ab');
    const lang = await wisch('lesen', 110);
    ok(lang.voll && /Erledigt/.test(lang.text), 'über der Schwelle steht „Erledigt" hinter der Zeile');
    ok(await erledigt('lesen'), 'langes Wischen hakt ab');
    ok(await p.evaluate(() => document.querySelectorAll('.jubel').length > 0), 'und feiert wie ein Tipp auf den Haken');
    const zurueck = await wisch('lesen', 110);
    ok(/Wieder offen/.test(zurueck.text) && !(await erledigt('lesen')), 'erneutes Wischen hebt den Haken wieder auf');
    await wisch('lesen', 110, 90);
    ok(!(await erledigt('lesen')), 'eine eher senkrechte Bewegung ist Scrollen, kein Abhaken');
    ok(await p.evaluate(() => !document.querySelector('.agenda__row.is-wisch')), 'nach dem Loslassen steht jede Zeile wieder an ihrem Platz');
    // v1.40: nach links wischen öffnet „Verschieben" — ohne etwas zu speichern.
    const vorher = await p.evaluate(() => JSON.stringify(state.blocks));
    const links = await wisch('lesen', -110);
    ok(links.voll && /Verschieben/.test(links.text), 'nach links über der Schwelle steht „Verschieben" hinter der Zeile');
    ok(await p.evaluate(() => !!document.querySelector('.scrim .sheet')), 'Wischen nach links öffnet das Verschieben-Blatt');
    ok(await p.evaluate(v => JSON.stringify(state.blocks) === v, vorher) && !(await erledigt('lesen')), 'dabei wird nichts abgehakt oder verändert');
    await p.evaluate(() => closeModal());

    await p.click('#tabbar button[data-view="ziele"]');
    ok(await p.evaluate(() => $('#main').classList.contains('is-wechsel')), 'Tipp auf die Tabbar blendet die neue Ansicht auf');
    await p.waitForTimeout(400);
    ok(await p.evaluate(() => !$('#main').classList.contains('is-wechsel')), 'die Überblendung räumt sich selbst weg');
    await p.evaluate(() => setView('heute'));
    ok(await p.evaluate(() => !$('#main').classList.contains('is-wechsel')), 'programmgesteuertes setView() blendet nicht');
    await ctx.close();
  }

  console.log('g) Wochenkarte (v1.35)');
  {
    const { ctx, p } = await seite('2026-09-09T10:15:00+02:00', { acceptDownloads: true });
    const bz = await p.evaluate(() => {
      const heute = iso(new Date());
      setzeErledigt(state.blocks.find(b => b.id === 'lauf'), heute, true);
      setzeErledigt(state.blocks.find(b => b.id === 'lesen'), heute, true);
      save();
      return wochenBilanz();
    });
    ok(bz.ist === 90 && bz.haken === 2 && bz.geschafft === 1 && bz.mitZiel === 1, 'Bilanz: 90 min gemacht, 2 Haken, 1 von 1 Ziel geschafft');
    ok(await p.evaluate(b => bilanzSatz(b) === 'Jedes Wochenziel geschafft. Legendär.', bz), 'Satz zur Bilanz passt');
    ok(await p.evaluate(() => { const r = oklchRgb(1, 0, 0); const s = oklchRgb(0, 0, 0); return r === 'rgb(255,255,255)' && s === 'rgb(0,0,0)'; }), 'OKLCH-Umrechnung trifft Weiß und Schwarz');
    const bild = await p.evaluate(async () => {
      const k = await wochenkarteZeichnen();
      const img = new Image(); img.src = URL.createObjectURL(k.blob); await img.decode();
      return { w: img.naturalWidth, h: img.naturalHeight, groesse: k.blob.size, name: k.dateiname };
    });
    ok(bild.w === 1080 && bild.h === 1350 && bild.groesse > 20000, 'Karte ist ein 1080×1350-PNG (' + Math.round(bild.groesse / 1024) + ' KB)');
    ok(bild.name === 'wochenplaner-kw37.png', 'Dateiname nennt die Woche (' + bild.name + ')');
    const vorher = await p.evaluate(() => JSON.stringify(state));
    await p.evaluate(() => setView('ziele'));
    await p.evaluate(() => {
      Object.defineProperty(navigator, 'canShare', { value: undefined, configurable: true });
    });
    await p.click('#wochenkarteBtn');
    await p.waitForSelector('#wkBild img');
    ok(await p.evaluate(() => $('#wkTeilen').hidden && $('#wkSpeichern').classList.contains('btn--primary')), 'ohne Teilen-Funktion ist „Bild speichern" die Hauptaktion');
    const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#wkSpeichern')]);
    ok(dl.suggestedFilename() === 'wochenplaner-kw37.png', '„Bild speichern" lädt die Karte herunter');
    ok(await p.evaluate(v => JSON.stringify(state) === v, vorher), 'die Karte verändert den Plan nicht');
    await ctx.close();
  }

  console.log('c2) Bewegung reduziert');
  {
    const { ctx, p } = await seite('2026-09-09T10:15:00+02:00', { reducedMotion: 'reduce' });
    await p.click('#agenda .agenda__check[data-id="lesen"]');
    ok(await p.evaluate(() => document.querySelectorAll('.jubel').length === 0 && state.erledigt && Object.values(state.erledigt).some(e => e.on)),
      'mit „Bewegung reduzieren": Haken gesetzt, keine Schnipsel');
    await ctx.close();
  }

  await br.close();
  ok(konsolenfehler.length === 0, 'keine Konsolenfehler' + (konsolenfehler.length ? ': ' + konsolenfehler.join(' | ') : ''));
  console.log(fehler.length ? '\n' + fehler.length + ' FEHLER' : '\nalles grün');
  process.exit(fehler.length ? 1 : 0);
})();
