/* Auch in alten Szenarien die Bedienelemente nur auf ihrem sichtbaren Weg
   benutzen. Desktop und Querformat haben die Zusatzzeile dauerhaft. */
async function kalender(p, offen = true) {
  const b = p.locator('#anzeige');
  if (await b.isVisible() && await b.getAttribute('aria-expanded') !== String(offen)) await b.click();
}
async function tagesform(p) {
  const b = p.locator('#formZeigen');
  if (await b.isVisible() && await b.getAttribute('aria-expanded') === 'false') await b.click();
}
module.exports = { kalender, tagesform };
