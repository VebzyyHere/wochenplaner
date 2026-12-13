// Plus auf schmalem Display. Umschalten speichert erst bei ausdrücklichem Bestätigen.
const { chromium } = require('playwright');
const { pathToFileURL } = require('url');
const path = require('path');
const assert = require('node:assert/strict');

(async () => {
  const b = await chromium.launch({ executablePath: process.env.WP_CHROMIUM });
  try {
    const p = await b.newPage({ viewport: {width: 320, height: 568}, isMobile: true, hasTouch: true, timezoneId: 'Europe/Berlin' });
    await p.clock.setFixedTime(new Date('2026-12-09T10:15:00+01:00'));
    await p.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href + '?beispiel');
    await p.waitForFunction(() => syncSettled);
    const vorher = await p.evaluate(() => {
      closeModal({ sofort: true });
      setView('heute');
      neuerEintragOeffnen();
      return JSON.stringify([state.blocks, state.tasks]);
    });
    p.setDefaultTimeout(3000);
    assert.deepEqual(await p.locator('#bDays button').evaluateAll(bs => bs.map(el => el.dataset.zahl)), ['7','8','9','10','11','12','13']);
    await p.fill('#bTitle', 'Yoga');
    await p.click('.eingabe__bereich');
    await p.locator('#bAreas button').nth(1).click();
    assert.equal(await p.textContent('.eingabe__bereich'), await p.textContent('#bAreas [aria-pressed="true"]'));
    assert.equal(await p.isVisible('#bAreas'), false);
    await p.click('#alsAufgabe');
    await p.fill('#tkTitle', 'Kaffee holen');
    await p.fill('#tkNotiz', 'Lieblingssorte');
    await p.check('#tkFrog');
    await p.click('#alsTermin');
    assert.equal(await p.inputValue('#bTitle'), 'Yoga');
    await p.click('#alsAufgabe');
    assert.equal(await p.inputValue('#tkTitle'), 'Kaffee holen');
    assert.equal(await p.inputValue('#tkNotiz'), 'Lieblingssorte');
    assert.equal(await p.isChecked('#tkFrog'), true);
    assert.equal(await p.evaluate(() => JSON.stringify([state.blocks, state.tasks])), vorher);
    assert.equal(await p.evaluate(() => document.querySelector('.eingabe').scrollWidth <= document.querySelector('.eingabe').clientWidth), true);
    await p.click('.eingabe .sheet__foot .btn--primary');
    assert.deepEqual(await p.evaluate(() => state.tasks.filter(x => x.frog && bereichImPlan(x.areaId)).map(x => x.title)), ['Kaffee holen']);
    console.log('OK: Bereich, Kalenderwoche, Entwurfswechsel, schmaler Bildschirm und wichtigste Aufgabe');
  } finally { await b.close(); }
})();
