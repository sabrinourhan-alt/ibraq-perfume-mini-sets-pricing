// node freetest.js <repo folder> [screenshot folder]: free delivery from $70, and the message that leads there.
const {chromium} = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), [, , S, shots] = process.argv;
// order, goods after set discounts, name
const cases = [
  [{'vintage-tobacco-10|10': 1}, 9, 'far'], [{'full-moon|150': 1}, 49, 'mid'], [{'black-diamond-incense|150': 1, 'jamaican-tobacco-20|20': 1}, 64, 'almost'],
  [{'vintage-tobacco-100|100': 1, 'pink-diamond-sakura|50': 1}, 69, 'one'], [{'musk-al-lail|duo': 5}, 70, 'exact'], [{'elixir-de-bronze|box': 1}, 75, 'got'],
  [{'grey-pearl|10': 6}, 64, 'setsoff'], [{'grey-pearl|10': 2}, 24, 'near']
];
(async () => {
  // Served as a website: the test browser sometimes blanks its storage for pages opened straight from a file.
  const srv = http.createServer((q, r) => fs.readFile(path.join(S, 'cat', decodeURIComponent(q.url.split('?')[0])), (e, d) => { r.writeHead(e ? 404 : 200, {'content-type': q.url.includes('.html') ? 'text/html; charset=utf-8' : q.url.includes('.webp') ? 'image/webp' : 'image/jpeg'}); r.end(d); }));
  await new Promise(r => srv.listen(0, r));
  const b = await chromium.launch();
  await Promise.all([[320, 'en'], [360, 'en'], [360, 'ar'], [360, 'en', 1.15], [360, 'ar', 1.3], [768, 'ar'], [1280, 'en'], [1280, 'ar']].map(async ([w, l, z = 1]) => {
    const p = await b.newPage({viewport: {width: w, height: 780}, deviceScaleFactor: w < 620 ? 2 : 1, reducedMotion: 'reduce'}), bad = [], ok = (n, v) => { if (!v) bad.push(n); };
    p.setDefaultTimeout(8000); p.on('pageerror', e => bad.push(e.message));
    const txt = async () => new URL(await p.getAttribute('#send', 'href')).searchParams.get('text');
    const shot = async n => { if (shots) { await p.waitForTimeout(150); await p.screenshot({path: `${shots}/f${w}${l}${z > 1 ? z : ''}-${n}.png`}); } };
    await p.goto(`http://localhost:${srv.address().port}/index.html#${l}`);
    for (const [o, goods, name] of cases) for (const d of ['no', 'yes']) {
      await p.evaluate(([o, d]) => { localStorage.setItem('ibraq-order', JSON.stringify(o)); localStorage.setItem('ibraq-delivery', d); }, [o, d]); await p.reload(); await p.waitForTimeout(60);
      if (z > 1) await p.evaluate(z => { const a = [...document.querySelectorAll('#bar *')].map(e => [e, parseFloat(getComputedStyle(e).fontSize) * z]); for (const [e, s] of a) e.style.fontSize = s + 'px'; }, z);
      const free = goods >= 70, t = await txt(), g = await p.innerText('#goalword'), total = goods + (d === 'yes' && !free ? 4 : 0);
      ok(`${name} ${d} total`, t.endsWith(`*Delivery:* ${d === 'no' ? 'No' : free ? 'Free' : '$4'}\n*Total:* $${total}`) && (await p.innerText('#count')).includes('$' + total));
      ok(`${name} says ${g}`, free ? !/\d/.test(g) : g.includes('$' + (70 - goods)));
      ok(name + ' label', (await p.textContent('#shipword')).includes('$4') === !free);
      const r = await p.evaluate(() => {
        const q = e => document.querySelector(e).getBoundingClientRect(), x = ['#goal', '#nudge', '#shiprow', '#see', '#send'].map(q).filter(r => r.height); scrollTo({top: 1e6, behavior: 'instant'});
        return {h: Math.round(q('#bar').height), wide: document.documentElement.scrollWidth > innerWidth || x.some(r => r.left < 0 || r.right > innerWidth), hit: x.some((a, i) => x.slice(i + 1).some(c => a.left < c.right - 1 && c.left < a.right - 1 && a.top < c.bottom - 1 && c.top < a.bottom - 1)), foot: q('#up').bottom <= q('#bar').top};
      });
      ok(name + ' layout ' + JSON.stringify(r), !r.wide && !r.hit && r.foot);
      if (d === 'yes') { await p.evaluate(() => scrollTo({top: 900, behavior: 'instant'})); await shot(name); }
      if (name === 'got' && d === 'yes') {
        await p.click('#see'); ok('free in the list', (await p.innerText('#lines')).includes(l === 'en' ? 'Free' : 'مجاني')); await shot('list');
        await p.click('#ship'); await p.click('#ship'); ok('stays in the order', await p.isVisible('#goal') && await p.isVisible('#pname'));
      }
    }
    ok('undefined', !/undefined|NaN/.test(await p.innerText('body')));
    console.log(w, l, z > 1 ? 'large text' : '', bad.length ? 'FAIL ' + bad.slice(0, 6).join(', ') : 'ok'); await p.close();
  }));
  await b.close(); srv.close();
})();
