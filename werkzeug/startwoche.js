/* Erststart über die echte Oberfläche. Die Kapazitäts- und Doppeltipp-Tests
   decken das anschließende Warnblatt bei bewusst gewählter Restwoche ab. */
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium, devices } = require('playwright');

const url = pathToFileURL(path.resolve(__dirname, '..', 'index.html')).href;
const standard = { a3: 3, a4: 2, a5: 6, a6: 3, a7: 2 };

async function pruefen(browser, sonntag, rest = false) {
  const kontext = await browser.newContext({
    ...devices[sonntag ? 'iPhone SE' : 'iPhone 13'],
    timezoneId: 'Europe/Berlin'
  });
  const p = await kontext.newPage();
  const fehler = [];
  p.on('pageerror', e => fehler.push(e.message));
  await p.clock.setFixedTime(new Date(sonntag ? '2026-08-09T20:00:00+02:00' : '2026-08-03T08:00:00+02:00'));
  await p.goto(url);
  const weiter = p.locator('.erststart .btn--primary');
  await p.locator('#wName').fill('Alex');
  const vorher = await p.evaluate(() => JSON.stringify(state));
  for (let n = 0; n < 3; n++) await weiter.click();
  const jetzt = p.locator('#wJetzt'), danach = p.locator('#wDanach');
  assert.equal(await jetzt.isChecked(), !sonntag);
  assert.equal(await danach.isChecked(), sonntag);
  assert.ok(await p.getByText('10.8. – 16.8.', { exact: true }).isVisible());
  assert.ok(await p.getByText(sonntag ? 'Heute, 9.8.' : '3.8. – 9.8.', { exact: true }).isVisible());
  assert.ok(await p.locator('.erststart').evaluate(s => {
    const wahl = s.querySelector('.startwoche').getBoundingClientRect();
    const fuss = s.querySelector('.sheet__foot').getBoundingClientRect();
    return s.scrollWidth <= s.clientWidth + 1 && wahl.top >= 0 && wahl.bottom <= fuss.top && fuss.bottom <= innerHeight + 1;
  }), 'Zielwoche und Bestätigung vor dem Anlegen gleichzeitig sichtbar');
  if (sonntag) assert.ok(await p.getByText('Nur den Rest planen').isVisible());
  if (rest) {
    await jetzt.check();
    await p.getByRole('button', { name: 'Zurück', exact: true }).click();
    await weiter.click();
    assert.ok(await jetzt.isChecked(), 'Bewusste Auswahl beim Zurückgehen erhalten');
    await p.getByRole('button', { name: 'Sport: eine Stunde mehr' }).click();
    assert.ok(await jetzt.isChecked(), 'Bewusste Auswahl beim Ändern der Ziele erhalten');
    await p.getByRole('button', { name: 'Sport: eine Stunde weniger' }).click();
  }
  assert.equal(await p.evaluate(() => JSON.stringify(state)), vorher, 'Bis zum Bestätigen kein Eingriff in die Daten');
  await weiter.click();
  await p.locator('.erststart').waitFor({state:'detached'});
  const ergebnis = await p.evaluate(() => ({
    name: state.profile.name,
    tag: currentDayIso(),
    ziele: Object.fromEntries(state.areas.filter(a => a.plan.goal).map(a => [a.id, a.plan.goal])),
    fest: state.blocks.filter(b => !b.sug).map(b => b.since),
    vorschlag: state.blocks.filter(b => b.sug).map(b => b.date),
    summe: state.blocks.filter(b => b.sug).reduce((n,b) => n + dauerVon(b),0)
  }));
  assert.deepEqual(ergebnis.ziele, standard);
  assert.equal(ergebnis.name, 'Alex');
  assert.equal(ergebnis.tag, rest ? '2026-08-09' : sonntag ? '2026-08-10' : '2026-08-03');
  assert.equal(ergebnis.fest.length, 5);
  assert.ok(ergebnis.fest.every(d => d >= (sonntag ? '2026-08-10' : '2026-08-03') && d <= (sonntag ? '2026-08-14' : '2026-08-07')));
  if (rest) {
    assert.ok(await p.getByRole('heading', { name: 'Das wird eng' }).isVisible());
    assert.equal(ergebnis.vorschlag.length, 0);
  } else {
    assert.equal(await p.locator('.sheet').count(), 0);
    assert.equal(ergebnis.summe, 16 * 60);
    assert.ok(ergebnis.vorschlag.every(d => d >= ergebnis.tag && d <= (sonntag ? '2026-08-16' : '2026-08-09')));
  }
  assert.deepEqual(fehler, []);
  console.log('OK', rest ? 'Restwoche mit Kapazitätsprüfung' : sonntag ? 'Sonntag, Start ab Montag' : 'Montag, aktuelle Woche');
  await kontext.close();
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.WP_CHROMIUM });
  try {
    await pruefen(browser, false);
    await pruefen(browser, true);
    await pruefen(browser, true, true);
  } finally { await browser.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
