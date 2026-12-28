// node cattest.js <repo folder>: New arrival holds one perfume, and Musk comes second and starts with the newest musks.
const {chromium} = require('playwright'), S = process.argv[2], N = ['pomegranate-musk', 'powder-musk', 'blueberry-musk'];
(async () => {
  const b = await chromium.launch();
  await Promise.all([[360, 'en'], [390, 'ar'], [1280, 'en'], [1280, 'ar']].map(async ([w, l]) => {
    const p = await b.newPage({viewport: {width: w, height: 850}}), bad = [], ok = (n, v) => { if (!v) bad.push(n); }; p.on('pageerror', e => bad.push(e.message));
    await p.goto('file://' + S + '/cat/index.html#' + l); await p.waitForTimeout(400);
    const ids = () => p.evaluate(() => [...document.querySelectorAll('#list .card')].map(c => c.id)), heads = () => p.locator('#list section h2').count();
    let a = await ids(); ok('once in all', new Set(a).size === a.length && a.length === 50 && a[0] === 'elixir-de-bronze' && N.every((x, i) => a[i + 1] === x)); ok('numbers', await p.evaluate(() => [...document.querySelectorAll('#list .card:not(.set) .num')].every((e, i) => +e.textContent === i + 1)));
    for (const [c, n] of [['new', 1], ['tobacco', 11], ['diamond', 11], ['gemstone', 3], ['moon', 3], ['irth', 3], ['musk', 13]]) { await p.click(`#cats [data-c=${c}]`); a = await ids(); ok(c + ' ' + a.length, a.length === n && await heads() === 1); if (c === 'musk') ok('newest first', N.every((x, i) => a[i] === x)); if (c === 'new') ok('one new', a[0] === 'elixir-de-bronze'); }
    if (process.argv[3]) { await p.waitForTimeout(700); await p.screenshot({path: `${process.argv[3]}/musk${w}${l}.png`}); }
    await p.selectOption('#sort', 'low'); a = await ids(); ok('sort', a.length === 13 && a[12] === 'musk-collection-box' && N.includes(a[11])); await p.selectOption('#sort', 'cat');
    await p.click('#menu>summary'); const d = p.locator('#in>details').nth(1); ok('menu count', (await d.locator('summary i').innerText()) === '13'); await d.locator('summary').click(); await p.waitForTimeout(200);
    if (process.argv[3]) await p.screenshot({path: `${process.argv[3]}/menu${w}${l}.png`});
    ok('menu lists', await d.locator('a').count() === 13); await d.locator('a[href="#powder-musk"]').click(); await p.waitForTimeout(900); ok('jump', await p.evaluate(() => { const r = document.querySelector('#powder-musk').getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; }));
    console.log(w, l, bad.length ? 'FAIL ' + bad.join(', ') : 'ok');
  }));
  await b.close();
})();
