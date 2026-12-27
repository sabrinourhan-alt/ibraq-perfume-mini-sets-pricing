// node headtest.js <repo folder>: the page header on phones, also with the phone's text made larger.
const {chromium} = require('playwright'), S = process.argv[2];
(async () => {
  const b = await chromium.launch();
  await Promise.all([[320, 1], [360, 1], [360, 1.15], [360, 1.3], [360, 1.6], [390, 1], [1280, 1]].flatMap(([w, z]) => ['en', 'ar'].map(async l => {
    const p = await b.newPage({viewport: {width: w, height: 800}, deviceScaleFactor: 2});
    await p.goto('file://' + S + '/cat/index.html#' + l); await p.evaluate(() => document.fonts.ready);
    if (z > 1) await p.evaluate(z => { const all = [...document.querySelectorAll('header *')].map(e => [e, parseFloat(getComputedStyle(e).fontSize)]); for (const [e, f] of all) if (e.tagName !== 'H1') e.style.fontSize = f * z + 'px'; const c = document.createElement('style'); c.textContent = `html header h1{font-size:${all.find(x => x[0].tagName === 'H1')[1] * z}px!important}`; if (parseFloat(getComputedStyle(document.querySelector('h1')).fontSize) * z) { c.textContent = c.textContent.replace('!important', ''); document.head.append(c); } const g = document.querySelector('#slogan'), k = document.createElement('style'); k.textContent = `html[lang] body #slogan{font-size:${parseFloat(getComputedStyle(g).fontSize) * z}px}`; document.head.append(k); dispatchEvent(new Event('resize')); }, z);
    await p.waitForTimeout(400);
    const r = await p.evaluate(() => { const h = document.querySelector('header'), o = [], n = e => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); }; for (const q of ['h1', '#original', 'p:last-of-type', '#lang']) { const e = h.querySelector(q), k = n(e); if (k.left < 12 || k.right > innerWidth - 12) o.push('edge ' + q); } { const g = n(document.querySelector('#slogan')); if (g.left < 12 || g.right > innerWidth - 12) o.push('edge slogan ' + Math.round(g.left)); if (!document.fonts.check(document.documentElement.lang === 'ar' ? '30px Gulzar' : '30px "Pinyon Script"') ) o.push('slogan font'); const m = document.querySelector('.line').getBoundingClientRect(), b = document.querySelector('#hero').getBoundingClientRect(); if (g.left < m.right && g.right > m.left) o.push('slogan on bottle'); if (b.height > (innerWidth < 720 ? 135 : 200)) o.push('space too tall ' + Math.round(b.height)); } if (h.querySelector('#original').offsetHeight > 40) o.push('two lines'); if ([...h.querySelectorAll('button')].some(e => e.offsetHeight < 44)) o.push('tap'); return h.offsetHeight + 'px ' + (o.join(', ') || 'ok'); });
    console.log(w, l, 'text x' + z, r); if (process.argv[3]) await p.screenshot({path: `${process.argv[3]}/h${w}-${z}-${l}.png`, clip: {x: 0, y: 0, width: w, height: w > 900 ? 780 : 520}});
  })));
  await b.close();
})();
