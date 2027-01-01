const {chromium} = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const S = process.argv[2];
(async () => {
  const srv = http.createServer((q, r) => {
    const f = path.join(S, 'cat', decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
    fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, {'content-type': f.endsWith('.jpg') ? 'image/jpeg' : 'text/html; charset=utf-8'}); r.end(d); });
  });
  await new Promise(r => srv.listen(0, r));
  const url = `http://localhost:${srv.address().port}/`;
  const b = await chromium.launch();
  const run = async (w, l, big) => {
    const p = await b.newPage({viewport: {width: w, height: 780}, reducedMotion: 'reduce'});
    p.setDefaultTimeout(8000);
    p.on('pageerror', e => console.log('ERR', e.message));
    const ok = (n, c) => { if (!c) console.log('FAIL', w, l, big, n); };
    const href = () => p.getAttribute('#send', 'href');
    const txt = async () => new URL(await href()).searchParams.get('text');
    await p.goto(url + '#' + l);
    if (big) await p.addStyleTag({content: '#see{font-size:22px!important}#see small{font-size:18px!important}#bar .wa{font-size:22px!important}#ship{font-size:21px!important}'});
    await p.click('.add[data-k="elixir-de-bronze|box"]');
    await p.click('.add[data-k="vintage-tobacco-100|100"]');
    await p.click('#see'); await p.click('#ship');
    ok('total', (await txt()).includes('*Delivery:* Free\n*Total:* $120'));
    if (w === 390 && !big) console.log(l, (await href()).length, await href(), '\n' + await txt());
    ok('one row', await p.evaluate(() => { const a = document.querySelector('#see').getBoundingClientRect(), c = document.querySelector('#send').getBoundingClientRect(); return Math.abs((a.top + a.bottom) / 2 - (c.top + c.bottom) / 2) < 3 && c.left >= 0 && c.right <= innerWidth && (a.right <= c.left + 1 || c.right <= a.left + 1); }));
    ok('overflow', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await p.waitForTimeout(300);
    if (l === 'en' && w < 400) await p.screenshot({path: `${S}/ar/c${w}${big ? 'big' : ''}.png`});
    await p.click('#see'); await p.click('#list [data-k="elixir-de-bronze|box"] [data-d="1"]');
    ok('quantity', (await txt()).includes('• *Élixir de Bronze, Box set*\nItem 1, Quantity 2, $150') && (await txt()).includes('*Delivery:* Free\n*Total:* $195'));
    await p.click('#see'); await p.click('#ship');
    ok('no delivery', (await txt()).includes('*Delivery:* No\n*Total:* $195'));
    await p.click('#clear');
    let n = 0;
    for (const k of await p.locator('.add[data-k]').evaluateAll(a => a.map(x => x.dataset.k))) { await p.click(`.add[data-k="${k}"]`); n++; }
    ok('all items', n === 51 && (await txt()).endsWith("*Total:* $1373") && (await txt()).split('*Offers*')[0].split('•').length === 52);
    console.log('done', w, l, big ? 'large text' : '');
    await p.close();
  };
  await Promise.all([[360, 'en', 1], [360, 'ar', 1], [360, 'en'], [390, 'en'], [390, 'ar'], [720, 'en'], [1280, 'ar']].map(a => run(...a)));
  await b.close(); srv.close();
})();
