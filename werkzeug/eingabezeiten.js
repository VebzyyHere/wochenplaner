/* Die Alternative füllt nur den Entwurf. Das Fristwort bleibt bis zum Tipp Text. */
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium, webkit, devices } = require('playwright');

(async () => {
  const br = process.env.WP_ENGINE === 'webkit' ? await webkit.launch() :
    await chromium.launch({ executablePath: process.env.WP_CHROMIUM });
  try {
    const p = await br.newPage({ ...devices['iPhone 14 Pro'], viewport: { width: 393, height: 852 },
      deviceScaleFactor: 1, timezoneId: 'Europe/Berlin' });
    p.setDefaultTimeout(4000);
    const fehler = [];
    p.on('pageerror', err => fehler.push(err.message));
    await p.clock.setFixedTime(new Date('2026-12-09T10:15:00+01:00'));
    await p.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href + '?beispiel');
    await p.waitForFunction(() => syncSettled);
    await p.evaluate(() => {
      closeModal({ sofort: true });
      state.tasks = [];
      const fest = { areaId: state.areas[0].id, repeat: 'none', date: currentDayIso(), day: 2 };
      state.blocks = [
        { ...fest, id: 'physio', title: 'Physio', start: 780, end: 840 },
        { ...fest, id: 'meeting', title: 'Besprechung', start: 840, end: 930, date: '2026-12-10', day: 3 }
      ];
      setView('heute'); renderAll(); neuerEintragOeffnen();
    });
    const zeit = async (von, bis) => { await p.fill('#bFrom', von); await p.fill('#bTo', bis); };
    const plan = () => p.evaluate(() => JSON.stringify([state.blocks, state.tasks]));
    const vorher = await plan();
    await p.fill('#bTitle', 'Zahnarzt');
    await zeit('13:30', '14:30');
    assert.match(await p.textContent('#bKollision'), /30 Min\. Überschneidung mit „Physio“/);
    await p.click('#bDays button:text-is("Do")');
    assert.match(await p.textContent('#bKollision'), /Donnerstag.*Besprechung/);
    const angebot = await p.textContent('#bAlternative');
    await p.click('#bAlternative');
    const zeiten = await p.evaluate(() => [parseTime($('#bFrom').value), parseTime($('#bTo').value)]);
    assert.equal(zeiten[1] - zeiten[0], 60);
    assert.ok(zeiten[1] <= 780 || zeiten[0] >= 930, angebot);
    assert.ok(await p.isHidden('#bKonflikt'));
    assert.equal(await plan(), vorher);
    await p.evaluate(() => { state.days['2026-12-10'] = { frei: true }; });
    await zeit('13:30', '14:30');
    assert.ok(await p.isVisible('#bKonflikt'));
    assert.ok(await p.isHidden('#bAlternative'), 'Kein gemeinsamer Vorschlag an freigehaltenem Tag');
    await p.click('#bDays button:text-is("Do")');
    await zeit('14:00', '15:00');
    assert.ok(await p.isHidden('#bKonflikt'));
    await zeit('13:30', '14:30');
    await p.click('.sheet__foot .btn--primary');
    assert.equal(await p.evaluate(() => state.blocks.some(b => b.title === 'Zahnarzt' && b.start === 810)), true);

    await p.evaluate(() => {
      const basis = { areaId: state.areas[0].id, repeat: 'none', title: 'Nacht' };
      state.blocks = [
        { ...basis, id: 'n1', nacht: 'n2', start: 1380, end: 1440, date: currentDayIso(), day: 2 },
        { ...basis, id: 'n2', nacht: 'n1', start: 0, end: 60, date: '2026-12-10', day: 3 }
      ];
      blockSheet(state.blocks[1], '2026-12-10');
    });
    assert.ok(await p.isHidden('#bKonflikt'));
    await p.evaluate(() => { closeModal({ sofort: true }); neuerEintragOeffnen(); });
    await zeit('23:30', '00:20');
    assert.match(await p.textContent('#bKollision'), /50 Min\. Überschneidung mit „Nacht“/);
    await p.locator('#bGenau button').last().click();
    assert.ok(await p.isHidden('#bKonflikt'));

    await p.fill('#bTitle', 'Unterlagen bis übermorgen 30 min');
    await p.click('#alsAufgabe');
    assert.equal(await p.inputValue('#tkTitle'), 'Unterlagen bis übermorgen');
    assert.equal(await p.inputValue('#tkFrist'), '');
    await p.click('#tkFristVorschlag');
    assert.equal(await p.inputValue('#tkFrist'), '2026-12-11');
    assert.equal(await p.inputValue('#tkTitle'), 'Unterlagen');
    await p.fill('#tkFrist', '2026-12-17');
    await p.fill('#tkTitle', 'Morgen Bescheid geben');
    assert.ok(await p.isHidden('#tkFristVorschlag'));
    await p.click('.sheet__foot .btn--primary');
    assert.deepEqual(await p.evaluate(() => [state.tasks[0].title, state.tasks[0].frist, state.tasks[0].dauer]),
      ['Morgen Bescheid geben', '2026-12-17', 30]);

    await p.setViewportSize({ width: 320, height: 568 });
    await p.evaluate(() => setView('aufgaben'));
    const aufgabe = () => p.evaluate(() => [state.tasks[0].title, state.tasks[0].frist || '', state.tasks[0].dauer || 0]);
    const feld = p.locator('#taskInput'), frist = p.locator('#taskFristVorschlag');
    await feld.fill('Brot holen morgen');
    assert.ok(await frist.isVisible());
    await feld.press('Enter');
    assert.deepEqual(await aufgabe(), ['Brot holen morgen', '', 0]);
    for (const text of ['Morgen', 'Frühstück heute oder morgen', 'Morgenrot', 'Morgen 30 min']) {
      await feld.fill(text);
      assert.ok(await frist.isHidden(), text);
    }
    await feld.fill('Einkaufen morgen 30 min');
    await frist.click();
    assert.equal(await feld.inputValue(), 'Einkaufen 30 min');
    await frist.click();
    assert.equal(await feld.inputValue(), 'Einkaufen morgen 30 min');
    await frist.click();
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await feld.press('Enter');
    assert.deepEqual(await aufgabe(), ['Einkaufen', '2026-12-10', 30]);
    await feld.fill('Post');
    await feld.press('Enter');
    assert.deepEqual(await aufgabe(), ['Post', '', 0]);
    await feld.fill('Rückruf heute');
    await frist.click();
    await feld.press('Enter');
    assert.deepEqual(await aufgabe(), ['Rückruf', '2026-12-09', 0]);
    assert.deepEqual(fehler, []);
    console.log('OK: Konfliktminuten, gemeinsame Alternative, Nachtpaar, Speichern und Fristen in beiden Aufgabenfeldern');
  } finally { await br.close(); }
})();
