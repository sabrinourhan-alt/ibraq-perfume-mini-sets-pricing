// node tiletest.js <folder with index.html> [screenshot folder]: two perfumes per row on phones, and the full picture that a tap opens.
const {chromium} = require('playwright'), [, , D, shots] = process.argv;
(async () => {
  const b = await chromium.launch();
  await Promise.all([[320, 'en'], [360, 'en'], [360, 'ar'], [360, 'en', 1.15], [430, 'ar'], [700, 'en'], [1280, 'en']].map(async ([w, l, z = 1]) => {
    const p = await b.newPage({viewport: {width: w, height: 780}, deviceScaleFactor: 2, hasTouch: w < 620}), fails = [], ok = (n, c) => { if (!c) fails.push(n); };
    p.setDefaultTimeout(6000); p.on('pageerror', e => fails.push(e.message));
    await p.goto(`file://${D}/index.html#${l}`); await p.evaluate(() => document.fonts.ready);
    if (z > 1) await p.evaluate(z => { for (const q of ['.tiles h3.sr', '.tiles .num', '.tiles .cost', '.tiles .cost b', '.tiles .cost small', '.tiles .add']) { const c = document.createElement('style'); c.textContent = `${q}{font-size:${parseFloat(getComputedStyle(document.querySelector(q)).fontSize) * z}px!important}`; document.body.append(c); } }, z);
    const phone = w < 620, r = await p.evaluate(async () => {
      for (const i of document.images) i.loading = 'eager'; await Promise.all([...document.images].map(i => i.decode()));
      const cards = [...document.querySelectorAll('.tiles .card')], x = new Set(cards.map(c => Math.round(c.getBoundingClientRect().left))), q = e => e.getBoundingClientRect(), bad = [];
      for (const c of cards) {
        const k = q(c), parts = [...c.querySelectorAll('img,.num,h3,.cost,.add')].map(e => [e, q(e)]).filter(([, r]) => r.width > 2);
        for (const [e, r] of parts) { if (r.left < k.left - 1 || r.right > k.right + 1 || r.bottom > k.bottom + 1) bad.push(c.id + ' out ' + e.className); if (e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 2) bad.push(c.id + ' cut ' + e.className); if (e.matches('.add') && r.height < 43.5) bad.push(c.id + ' tap'); }
        for (let a = 0; a < parts.length; a++) for (let d = a + 1; d < parts.length; d++) { const [e, r] = parts[a], [f, s] = parts[d]; if (innerWidth < 620 && !e.contains(f) && r.left < s.right - 1 && s.left < r.right - 1 && r.top < s.bottom - 1 && s.top < r.bottom - 1) bad.push(`${c.id} ${e.className || e.tagName} on ${f.className || f.tagName}`); }
      }
      return {n: cards.length, cols: x.size, tiles: cards.filter(c => /\/tile\//.test(c.querySelector('img').currentSrc)).length, big: [...document.querySelectorAll('.card')].filter(c => !c.closest('.tiles')).filter(c => /\/tile\//.test(c.querySelector('img').currentSrc)).length, over: document.documentElement.scrollWidth - innerWidth, bad, h: document.documentElement.scrollHeight};
    });
    ok('44 small', r.n === 44); ok('columns ' + r.cols, r.cols === (w < 620 ? 2 : w < 1080 ? 2 : 4)); ok('pictures ' + r.tiles, r.tiles === (phone ? 44 : 0) && !r.big); ok('sideways', r.over <= 0); ok(r.bad.slice(0, 6).join('; '), !r.bad.length);
    const shot = async n => { if (shots) { await p.waitForTimeout(350); await p.screenshot({path: `${shots}/tile${w}${l}${z > 1 ? 'L' : ''}-${n}.png`}); } };
    const at = id => p.evaluate(id => scrollTo({top: document.getElementById(id).getBoundingClientRect().top + scrollY - 110, behavior: 'instant'}), id);
    if (phone) {
      ok('price above its button', await p.evaluate(() => [...document.querySelectorAll('.tiles .opt')].every(o => o.querySelector('.cost').getBoundingClientRect().bottom <= o.querySelector('.add').getBoundingClientRect().top + 1)));
      ok('menu stays on top', await p.evaluate(() => { const a = document.querySelector('#musk-al-fajr .add'), n = document.querySelector('nav'); scrollTo({top: a.getBoundingClientRect().top + scrollY - 24, behavior: 'instant'}); const r = a.getBoundingClientRect(); return n.contains(document.elementFromPoint(r.left + r.width / 2, r.top + 22)); }));
      for (const id of ['musk-al-fajr', 'jamaican-tobacco-20', 'emerald-soul-150', 'pink-diamond-sakura', 'irth-thara']) { await at(id); await shot(id); }
      await at('grey-pearl'); const y = await p.evaluate(() => scrollY);
      await p.tap('#grey-pearl img', {force: true}); ok('opens', await p.isVisible('#look .card .tags')); await p.waitForTimeout(300);
      const d = await p.evaluate(() => { const c = document.querySelector('#look .card').getBoundingClientRect(), i = document.querySelector('#look img'); return {in: c.left >= 0 && c.right <= innerWidth && c.bottom <= innerHeight, pic: !/tile/.test(i.currentSrc), ids: document.querySelectorAll('[id="grey-pearl"]').length}; });
      ok('full picture ' + JSON.stringify(d), d.in && d.pic && d.ids === 1); await shot('open');
      await p.tap('#look .add[data-k="grey-pearl|50"]'); ok('add inside', await p.isVisible('#look .step')); await shot('added');
      await p.tap('#shut'); ok('closes', !await p.isVisible('#look')); ok('same place', Math.abs(await p.evaluate(() => scrollY) - y) < 3);
      ok('kept on card', await p.isVisible('#grey-pearl .step')); await shot('after');
      await p.tap('#grey-pearl .step [data-d="1"]'); ok('plus does not open', !await p.isVisible('#look') && (await p.innerText('#grey-pearl .step')).includes('2')); ok('bar', await p.isVisible('#bar'));
      await at('white-regent'); await p.tap('#white-regent h3', {force: true}); ok('name opens', await p.isVisible('#look')); await p.keyboard.press('Escape'); ok('escape', !await p.isVisible('#look'));
      await p.tap('#white-regent h3', {force: true}); ok('opens again', await p.isVisible('#look')); await p.touchscreen.tap(w / 2, 772); ok('tap outside', !await p.isVisible('#look'));
      await p.selectOption('#sort', 'low'); ok('sorted two', await p.evaluate(() => new Set([...document.querySelectorAll('.card')].map(c => Math.round(c.getBoundingClientRect().left))).size === 2)); await shot('sorted');
      await p.setViewportSize({width: 740, height: 340}); await p.waitForTimeout(200);
    } else ok('no overlay', !await p.isVisible('.peek'));
    console.log(w, l, z > 1 ? 'large text' : '', r.h + 'px', fails.length ? 'FAIL ' + fails.join(' | ') : 'ok'); await p.close();
  }));
  await b.close();
})();
