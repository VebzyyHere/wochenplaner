/* .ics – echter Dateidialog, Vorschau, Auswahl, Duplikate, Übernahme und Rückgängig. */
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright");
const termin = (titel, zeit) => ["BEGIN:VEVENT", "SUMMARY:" + titel, zeit, "END:VEVENT"].join("\r\n");
const kalender = (...eintraege) => ["BEGIN:VCALENDAR", "VERSION:2.0", ...eintraege, "END:VCALENDAR"].join("\r\n");
const zeit = "DTSTART:20270501T230000\r\nDTEND:20270502T000000";
const name = '<img src=x onerror=alert(1)> Ä';
const datei = kalender(
  termin(name, zeit + "\r\nLOCATION:Hier\\, da\r\nDESCRIPTION:Käf\r\n fchen\\nund Tee"),
  termin("Frei", "DTSTART;VALUE=DATE:20270501\r\nDTEND;VALUE=DATE:20270504"),
  termin("Abwählen", "DTSTART;VALUE=DATE:20270509"),
  termin(name, zeit),
  termin("Mit UTC", "DTSTART:20270501T110000Z\r\nDTEND:20270501T113000Z"),
  termin("Mit Zone", "DTSTART;TZID=Europe/Berlin:20270501T110000\r\nDTEND:20270501T113000"),
  termin("Wöchentlich", zeit + "\r\nRRULE:FREQ=WEEKLY"),
  termin("Ungültig", "DTSTART;VALUE=DATE:20270229"),
  termin("Nacht", "DTSTART:20270501T220000\r\nDTEND:20270502T010000"),
  termin("Abgesagt", zeit + "\r\nSTATUS:CANCELLED")
);
(async () => {
  const br = await chromium.launch({ executablePath: process.env.WP_CHROMIUM });
  try {
    const p = await br.newPage({ viewport: { width: 375, height: 812 }, timezoneId: "Europe/Berlin", hasTouch: true });
    p.setDefaultTimeout(5000);
    const errors = [];
    p.on("pageerror", e => { errors.push(e.message); console.error(e.message); });
    p.on("dialog", async d => { errors.push(d.message()); await d.dismiss(); });
    await p.goto(pathToFileURL(path.resolve(__dirname, "..", "index.html")).href + "?beispiel");
    await p.waitForFunction(() => syncSettled);
    const starten = () => p.evaluate(() => { closeModal({ sofort: true }); settingsSheet("daten"); });
    const laden = async text => {
      const [wahl] = await Promise.all([p.waitForEvent("filechooser"), p.click("#sKalenderImport")]);
      await wahl.setFiles({ name: "test.ics", mimeType: "text/calendar", buffer: Buffer.from(text) });
    };
    const bestand = () => p.evaluate(() => state.blocks);
    await starten();
    const vorher = await bestand();
    await laden("BEGIN:VCALENDAR\r\nBEGIN:VEVENT");
    await p.waitForSelector("#sKalenderFehler");
    await laden(datei);
    await p.waitForSelector("#icsListe");
    assert.equal(await p.locator("#icsListe input:checked").count(), 3);
    assert.equal(await p.locator("#icsListe img").count(), 0);
    const vorschau = await p.innerText("#icsListe");
    for (const t of ["Doppelt", "Zeitzone", "Serie", "Ungültiges Datum", "Über Nacht", "Abgesagt", "Käffchen", name]) assert.ok(vorschau.includes(t), t);
    assert.ok(await p.locator(".ics-vorschau").evaluate(el => el.scrollWidth <= el.clientWidth + 1));
    if (process.env.WP_ICS_PREVIEW) await p.screenshot({path: process.env.WP_ICS_PREVIEW, animations:"disabled"});
    assert.deepEqual(await bestand(), vorher);
    await p.click("#icsAbbruch");
    assert.deepEqual(await bestand(), vorher);
    await laden(datei);
    await p.waitForSelector("#icsListe");
    await p.evaluate(() => { state.blocks.push({ ...state.blocks[0], id: uid(), title: "Inzwischen geändert" }); save(); });
    await p.click("#icsUebernehmen");
    await p.waitForSelector(".ics-vorschau .field-error:not([hidden])");
    assert.equal((await bestand()).length, vorher.length + 1);
    await p.click("#icsAbbruch");
    await p.evaluate(() => undoLast());
    await starten();
    await laden(datei);
    await p.waitForSelector("#icsListe");
    const ziel = (await p.selectOption("#icsBereich", { index: 1 }))[0];
    await p.locator("#icsListe input").nth(2).uncheck();
    await p.click("#icsUebernehmen");
    const nachher = await bestand();
    assert.equal(nachher.length, vorher.length + 2);
    assert.deepEqual(nachher.slice(0, -2), vorher);
    const [a,b] = nachher.slice(-2);
    assert.equal(a.title, name);
    assert.equal(a.areaId, ziel);
    assert.equal(b.areaId, ziel);
    assert.equal(a.start, 1380);
    assert.equal(a.end, 1440);
    assert.equal(a.notiz, "Käffchen\nund Tee");
    assert.equal(a.ort, "Hier, da");
    assert.equal(b.bis, "2027-05-03");
    assert.equal(b.ganztag, true);
    assert.equal(await p.evaluate(() => kalenderLesen(kalenderIcs(aktiverPlan)).filter(x => x.block).length), 0);
    await p.locator(".toast__act").filter({hasText:"Rückgängig"}).last().click();
    assert.deepEqual((await bestand()).map(b => b.id), vorher.map(b => b.id));
    await starten();
    await laden(datei);
    await p.click("#icsUebernehmen");
    await starten();
    await laden(datei);
    await p.waitForSelector("#icsListe");
    assert.ok(await p.isDisabled("#icsUebernehmen"));
    assert.equal(await p.locator("#icsListe").getByText("Schon im Plan", {exact:false}).count(), 3);
    assert.deepEqual(errors, []);
    console.log("Kalenderdatei, Vorschau, Auswahl, Übernahme, Abbruch, Rückgängig und Duplikate geprüft.");
  } finally { await br.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
