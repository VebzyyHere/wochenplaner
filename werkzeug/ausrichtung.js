// Dauerhafter Ausrichtungstest für Knöpfe, Pillen, Icons und Kopfzeilen
// über Desktop (Hell & Dunkel), Tablet, Handy hoch/quer sowie alle Dialoge.
// Feste Uhr Mi 5.8.2026 10:00, lädt ?beispiel und fasst keine echte DB an.
const { chromium } = require('playwright');
const path = require('path');

const F = 'file://' + path.resolve(__dirname, '..', 'index.html') + '?beispiel';
const SHOT = path.join(__dirname, 'ausrichtung-topbar-dunkel.png');

const pruefeSeite = () => {
  const fehler = [];
  const R = el => el.getBoundingClientRect();
  const versteckt = el => {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) return true;
    const q = R(el);
    if (q.width <= 1.5 && q.height <= 1.5) return true;
    if (cs.clip === 'rect(0px, 0px, 0px, 0px)') return true;
    return false;
  };
  const label = el => {
    const id = el.id ? '#' + el.id : '';
    const cls = el.className && typeof el.className === 'string'
      ? '.' + el.className.trim().split(/\s+/).filter(Boolean).slice(0, 2).join('.')
      : '';
    const txt = (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 24);
    return (id || cls || el.tagName.toLowerCase()) + (id && cls ? cls : '') + ' [' + txt + ']';
  };
  const nodeRect = node => {
    const r = document.createRange();
    r.selectNodeContents(node);
    const qs = [...r.getClientRects()].filter(q => q.width > 0.5 && q.height > 0.5);
    if (!qs.length) return null;
    const top = Math.min(...qs.map(q => q.top));
    const bottom = Math.max(...qs.map(q => q.bottom));
    return { top, bottom, mid: (top + bottom) / 2, h: bottom - top };
  };
  const textRects = root => {
    const rects = [];
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = w.nextNode())) {
      if (!n.nodeValue.trim()) continue;
      const p = n.parentElement;
      if (!p || versteckt(p) || p.classList.contains('sr')) continue;
      const nr = nodeRect(n);
      if (nr) rects.push(nr);
    }
    return rects;
  };

  // 1) Topbar & KW-Pille (#weekLabel / #planBtn) auf derselben Linie und vertikal mittig
  const topbar = document.querySelector('.topbar');
  if (topbar && !versteckt(topbar)) {
    const ids = ['#planBtn', '#prevWeek', '#weekLabel', '#nextWeek', '#todayBtn', '#syncBadge', '#settingsBtn'];
    const sichtbare = ids.map(s => document.querySelector(s)).filter(el => el && !versteckt(el));
    if (sichtbare.length >= 2) {
      const items = sichtbare.map(el => ({ el, q: R(el), mid: (R(el).top + R(el).bottom) / 2 }));
      const avg = items.reduce((s, x) => s + x.mid, 0) / items.length;
      items.forEach(x => {
        const dy = +(x.mid - avg).toFixed(1);
        if (Math.abs(dy) > 1.5) {
          fehler.push({ typ: 'topbar-mitte', dy, el: label(x.el) });
        }
      });
    }
    ['#weekLabel', '#planBtn'].forEach(sel => {
      const el = document.querySelector(sel);
      if (!el || versteckt(el)) return;
      const q = R(el);
      const mid = (q.top + q.bottom) / 2;
      for (const n of el.childNodes) {
        if (n.nodeType === 3 && n.nodeValue.trim()) {
          const nr = nodeRect(n);
          if (nr) {
            const dy = +(nr.mid - mid).toFixed(1);
            if (Math.abs(dy) > 1.8) fehler.push({ typ: 'kopfknopf-text', dy, el: label(el), teil: n.nodeValue.trim().slice(0, 16) });
          }
        } else if (n.nodeType === 1 && !versteckt(n) && !n.classList.contains('sr')) {
          const nq = R(n);
          const dy = +(((nq.top + nq.bottom) / 2) - mid).toFixed(1);
          if (Math.abs(dy) > 1.8) fehler.push({ typ: 'kopfknopf-teil', dy, el: label(el), teil: n.tagName.toLowerCase() });
        }
      }
    });
  }

  // 2) Alle einzeiligen Knöpfe, Pillen, Chips und Icon-Buttons
  const scope = document.querySelector('.sheet') || document.body;
  const ctrlSel = 'button, .btn, .chip, .syncbadge, .loosechip, .nav__btn, .energy__opt, .freizeit__tab, .planhead__feiertag, .sugbar__accept, .badge, .pill, .wuerfel';
  scope.querySelectorAll(ctrlSel).forEach(el => {
    if (versteckt(el)) return;
    const q = R(el);
    if (q.width < 4 || q.height < 4) return;
    const cs = getComputedStyle(el);
    if (
      cs.flexDirection === 'column' ||
      el.classList.contains('monatcell') ||
      el.classList.contains('tabbar__btn') ||
      el.classList.contains('dayswitch__btn') ||
      el.classList.contains('agenda__frog') ||
      el.classList.contains('planzeile__wahl') ||
      el.classList.contains('planvorlage') ||
      el.classList.contains('setmenu__item')
    ) return;

    const midY = (q.top + q.bottom) / 2;
    const tRects = textRects(el);
    if (tRects.length) {
      const minT = Math.min(...tRects.map(x => x.top));
      const maxB = Math.max(...tRects.map(x => x.bottom));
      if (maxB - minT <= 26) {
        const dy = +(((minT + maxB) / 2) - midY).toFixed(1);
        if (Math.abs(dy) > 2.2) {
          fehler.push({ typ: 'ctrl-text-v', dy, boxH: +q.height.toFixed(1), txtH: +(maxB - minT).toFixed(1), el: label(el) });
        }
      }
    }
    el.querySelectorAll('svg').forEach(svg => {
      if (versteckt(svg)) return;
      const sq = R(svg);
      if (sq.width < 2 || sq.height < 2) return;
      // Der Pfeil des zweizeiligen Wochenkopfs gehört zur Kalenderwoche.
      // Für ihn ist deren Textzeile die vertikale Bezugsmitte.
      const kw = el.matches('body:is([data-mview=plan],[data-mview=ziele]) #anzeige') && el.querySelector('span:first-child');
      const bezug = kw ? (R(kw).top + R(kw).bottom) / 2 : midY;
      const dy = +(((sq.top + sq.bottom) / 2) - bezug).toFixed(1);
      if (Math.abs(dy) > 2.2) {
        fehler.push({ typ: 'ctrl-svg-v', dy, boxH: +q.height.toFixed(1), svgH: +sq.height.toFixed(1), el: label(el) });
      }
      if (!tRects.length && q.width <= 56) {
        const dx = +(((sq.left + sq.right) / 2) - ((q.left + q.right) / 2)).toFixed(1);
        if (Math.abs(dx) > 2.0) {
          fehler.push({ typ: 'icon-h', dx, boxW: +q.width.toFixed(1), svgW: +sq.width.toFixed(1), el: label(el) });
        }
      }
    });
  });

  // 3) Keine align-items:baseline-Falle in einzeiligen hohen Flex-Containern
  scope.querySelectorAll('button, a, .chip, .pill, .badge, .nav__btn').forEach(el => {
    if (versteckt(el)) return;
    const cs = getComputedStyle(el);
    if ((cs.display === 'flex' || cs.display === 'inline-flex') && cs.alignItems === 'baseline') {
      const q = R(el);
      const tRects = textRects(el);
      if (!tRects.length) return;
      const minT = Math.min(...tRects.map(x => x.top));
      const maxB = Math.max(...tRects.map(x => x.bottom));
      const txtH = maxB - minT;
      if (txtH <= 26 && q.height - txtH > 8) {
        const dy = +(((minT + maxB) / 2) - ((q.top + q.bottom) / 2)).toFixed(1);
        if (Math.abs(dy) > 2.5) {
          fehler.push({ typ: 'baseline-falle', dy, boxH: +q.height.toFixed(1), txtH: +txtH.toFixed(1), el: label(el) });
        }
      }
    }
  });

  // 4) Waagerechte Reihen: direkte sichtbare Kinder auf derselben vertikalen Mitte
  scope.querySelectorAll('.topbar, .weeknav, .sheet__head, .sheet__foot, .agenda__hero-sub, .tagesform, .waage__kopf, .sugbar, .planhead, .goalrow, .datumzeile, .stepper, .seg').forEach(row => {
    if (versteckt(row)) return;
    const kids = [...row.children].filter(k => !versteckt(k) && getComputedStyle(k).position !== 'absolute');
    if (kids.length < 2) return;
    const items = kids.map(k => ({ k, q: R(k), mid: (R(k).top + R(k).bottom) / 2 }));
    const minTop = Math.min(...items.map(x => x.q.top));
    const maxTop = Math.max(...items.map(x => x.q.top));
    if (maxTop - minTop > 22) return;
    const avg = items.reduce((s, x) => s + x.mid, 0) / items.length;
    items.forEach(x => {
      const dy = +(x.mid - avg).toFixed(1);
      if (Math.abs(dy) > 3.5) {
        fehler.push({ typ: 'reihe-v', dy, parent: label(row), el: label(x.k) });
      }
    });
  });

  return fehler;
};

(async () => {
  const br = await chromium.launch({ executablePath: process.env.WP_CHROMIUM });
  const befunde = [];
  const pruefen = async (p, ort) => {
    const f = await p.evaluate(pruefeSeite);
    if (f.length) befunde.push({ ort, fehler: f });
  };

  for (const [name, vp, isMobile, colorScheme] of [
    ['desktop-hell-1280', { width: 1280, height: 800 }, false, 'light'],
    ['desktop-dunkel-1280', { width: 1280, height: 800 }, false, 'dark'],
    ['tablet-900', { width: 900, height: 700 }, false, 'light'],
    ['mobile-390', { width: 390, height: 844 }, true, 'light'],
    ['mobile-320', { width: 320, height: 568 }, true, 'light'],
    ['land-667', { width: 667, height: 375 }, true, 'light'],
  ]) {
    const ctx = await br.newContext({ viewport: vp, hasTouch: isMobile, isMobile, colorScheme, timezoneId: 'Europe/Berlin' });
    const p = await ctx.newPage();
    await p.clock.setFixedTime(new Date('2026-08-05T10:00:00+02:00'));
    await p.goto(F);
    await p.waitForTimeout(450);

    if (name === 'desktop-dunkel-1280') {
      const box = await p.locator('.topbar').boundingBox();
      if (box) await p.screenshot({ path: SHOT, clip: { x: 0, y: 0, width: 1280, height: Math.ceil(box.y + box.height + 8) } });
    }

    const views = isMobile ? ['plan', 'heute', 'ziele', 'aufgaben'] : ['main'];
    for (const v of views) {
      if (isMobile) { await p.evaluate(x => setView(x), v); await p.waitForTimeout(180); }
      await pruefen(p, name + '/' + v);
    }

    if (name === 'desktop-hell-1280' || name === 'tablet-900' || name === 'mobile-390') {
      const sheets = [
        ['weekSheet-frei', () => document.querySelector('#weekLabel').click()],
        ['weekSheet-belegt', () => { document.querySelector('#weekLabel').click(); setTimeout(() => { const b = document.querySelectorAll('#gesichtUmschalter .chip')[1]; if (b) b.click(); }, 40); }],
        ['monthSheet', () => { document.querySelector('#weekLabel').click(); document.querySelector('#monthBtn').click(); }],
        ['planSheet', () => document.querySelector('#planBtn').click()],
        ['settings', () => document.querySelector('#settingsBtn').click()],
        ['blockSheet-neu', () => blockSheet({}, currentDayIso())],
        ['blockSheet-edit', () => { const b = state.blocks.find(x => !x.sug && !x.grob); if (b) blockSheet(Object.assign({}, b), b.date); }],
        ['taskSheet', () => taskSheet(state.tasks[0] || {})],
        ['goalsSheet', () => goalsSheet()],
        ['ritualSheet', () => ritualSheet()],
        ['moveSheet', () => { const b = state.blocks.find(x => !x.sug && !x.grob); if (b) moveSheet(b.id); }],
        ['relieveSheet', () => relieveSheet()],
        ['loginSheet', () => document.querySelector('#syncBadge').click()],
        ['wochenkarteSheet', () => { if (typeof wochenkarteSheet === 'function') wochenkarteSheet(); }],
        ['zusageSheet', () => { if (typeof zusageSheet === 'function') zusageSheet(); }],
      ];
      for (const [sn, fn] of sheets) {
        await p.evaluate(() => closeModal());
        await p.evaluate(fn);
        await p.waitForTimeout(240);
        await pruefen(p, name + '/' + sn);
        if (sn === 'settings') {
          const n = await p.evaluate(() => document.querySelectorAll('.setmenu__item').length);
          for (let i = 0; i < n; i++) {
            await p.evaluate(idx => document.querySelectorAll('.setmenu__item')[idx].click(), i);
            await p.waitForTimeout(180);
            await pruefen(p, name + '/settings-' + i);
            await p.evaluate(() => { const b = document.querySelector('.setback'); if (b) b.click(); });
            await p.waitForTimeout(140);
          }
        }
      }
      await p.evaluate(() => closeModal());
    }
    await ctx.close();
  }

  await br.close();
  if (befunde.length) {
    console.log('ROT Ausrichtungsfehler:\n' + JSON.stringify(befunde.slice(0, 12), null, 2));
    process.exit(1);
  }
  console.log('GRÜN Ausrichtung über 6 Ansichten + 15 Dialoge einwandfrei (0 Abweichungen)');
})();
