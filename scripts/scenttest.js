const {chromium} = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const [, , root, shots, tag] = process.argv;
(async () => {
  const srv = http.createServer((q, r) => {
    const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
    fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, {'content-type': f.endsWith('.jpg') ? 'image/jpeg' : 'text/html; charset=utf-8'}); r.end(d); });
  });
  await new Promise(r => srv.listen(0, r));
  const base = `http://localhost:${srv.address().port}/`;
  const b = await chromium.launch();
  const run = async (w, h, l) => {
    const p = await b.newPage({viewport: {width: w, height: h}, reducedMotion: 'reduce'});
    p.setDefaultTimeout(8000);
    p.on('pageerror', e => console.log('ERR', e.message));
    const ok = (n, c) => { if (!c) console.log('FAIL', tag, w, l, n); };
    const cards = () => p.locator('.card:not(.set)').count();
    const open = async () => { if (!await p.evaluate(() => document.querySelector('#filter').open)) await p.click('#filter>summary'); };
    const chip = async (f, v) => { await open(); await p.click(`#filt [data-f="${f}"][data-v="${v}"]`); };
    await p.goto(base + '#' + l);
    ok('tags on every card', await p.locator('.tags').count() === 50 && await p.locator(".tags .who").count() === 45);
    ok('no undefined', !/undefined/.test(await p.innerText('body')));
    await open(); await p.waitForTimeout(150);
    await p.screenshot({path: `${shots}/s${tag}${w}${l}1.png`});
    const out = [];
    for (const [f, v] of await p.locator('#filt [data-f]').evaluateAll(a => a.map(x => [x.dataset.f, x.dataset.v]))) {
      await chip(f, v); const n = await cards(), said = +(await p.innerText(`#filt [data-f="${f}"][data-v="${v}"] small`)).match(/\d+/)[0];
      ok(`${f} ${v} count`, n === said && n > 0); out.push(v + ' ' + n);
      if (f === 'scent') { const word = (await p.innerText(`#filt [data-v="${v}"]`)).split(' (')[0].trim(); ok('tag shown ' + v, await p.locator('.card .tags').evaluateAll((a, word) => a.every(t => [...t.children].some(x => x.textContent.trim() === word)), word)); }
      if (v === 'him') ok('two sections', await p.locator('section h2').count() === 2);
      await chip(f, v); ok('off again', await cards() === 45);
    }
    if (w === 390) console.log(l, out.join(', '));
    await chip('scent', 'floral'); await chip('forWho', 'her'); await chip('size', '10');
    const three = await cards(); ok('three together', three > 0 && three < 10);
    ok('button total', (await p.innerText('#apply')).includes(String(three)));
    await p.click('#apply'); ok('closes', !await p.isVisible('#filt'));
    ok('badge', (await p.innerText('#filterword')).includes('3'));
    await p.waitForTimeout(400); await p.screenshot({path: `${shots}/s${tag}${w}${l}2.png`});
    await p.selectOption('#sort', 'low'); ok('sort keeps filter', await cards() === three);
    await p.selectOption('#sort', 'cat');
    await p.click('#cats [data-c=gemstone]'); ok('empty message', await p.isVisible('#none'));
    await p.click('#none button'); ok('reset', await cards() === 3 && !(await p.innerText('#filterword')).includes('('));
    await p.click('#cats [data-c=all]');
    await chip('scent', 'oud'); await p.click('#menu>summary'); ok('menu closes filter', !await p.isVisible('#filt'));
    await p.locator('#in>details:has([href="#full-moon"])>summary').click(); await p.click('#in a[href="#full-moon"]'); ok('menu jump', await p.isVisible('#full-moon'));
    await chip('size', '150'); await p.keyboard.press('Escape'); ok('escape', !await p.isVisible('#filt'));
    await p.click(`#lang [data-l=${l === 'en' ? 'ar' : 'en'}]`); ok('kept across language', await cards() === 4);
    ok('overflow', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    console.log('done', tag, w, l, 'nav', await p.evaluate(() => document.querySelector('nav').offsetHeight));
    await p.close();
  };
  await Promise.all([[360, 740, 'en'], [390, 844, 'en'], [390, 844, 'ar'], [720, 900, 'ar'], [1280, 900, 'en'], [1280, 900, 'ar']].map(a => run(...a)));
  await b.close(); srv.close();
})();
