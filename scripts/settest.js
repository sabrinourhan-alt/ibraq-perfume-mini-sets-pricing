const {chromium} = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const [, , root, shots, tag] = process.argv;
(async () => {
  const srv = http.createServer((q, r) => {
    const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
    fs.readFile(f, (e, d) => { if (e && !/favicon/.test(f)) console.log('404', f); r.writeHead(e ? 404 : 200, {'content-type': f.endsWith('.jpg') ? 'image/jpeg' : 'text/html; charset=utf-8'}); r.end(d); });
  });
  await new Promise(r => srv.listen(0, r));
  const base = `http://localhost:${srv.address().port}/`;
  const b = await chromium.launch();
  const run = async (w, h, l) => {
    const p = await b.newPage({viewport: {width: w, height: h}, reducedMotion: 'reduce'});
    p.setDefaultTimeout(8000);
    p.on('pageerror', e => console.log('ERR', e.message));
    const ok = (n, c) => { if (!c) console.log('FAIL', tag, w, l, n); };
    const txt = async () => new URL(await p.getAttribute('#send', 'href')).searchParams.get('text');
    const total = async () => +(await txt()).match(/\$(\d+)$/)[1];
    const shot = n => p.screenshot({path: `${shots}/t${tag}${w}${l}${n}.png`});
    // reload with a given order and read the total
    const put = async o => { await p.evaluate(o => localStorage.setItem('ibraq-order', JSON.stringify(o)), o); await p.reload(); return total(); };
    await p.goto(base + '#' + l);
    ok('five sets', await p.locator('.set').count() === 5 && await p.locator('.card:not(.set)').count() === 40);
    ok('order', await p.evaluate(() => { const s = [...document.querySelectorAll('#list section')], d = [...document.querySelectorAll('#in>details')]; return !!s[0].querySelector('#elixir-de-bronze') && s.length === 8 && !!s[7].querySelector('.set') && !!d[7].querySelector('[href="#set-her"]') && document.querySelector('#cats').lastElementChild.dataset.c === 'sets'; }));
    ok('no undefined', !/undefined|NaN/.test(await p.innerText('body')));
    await p.click('#cats [data-c=sets]'); ok('sets tab', await p.locator('.card').count() === 5);
    for (const i of await p.locator('.set img').all()) { await i.scrollIntoViewIfNeeded(); await p.waitForTimeout(80); ok('pic', await i.evaluate(x => x.decode().then(() => x.naturalWidth === 1350))); }
    await p.evaluate(() => scrollTo(0, 0)); await p.locator('.set').first().scrollIntoViewIfNeeded(); await p.waitForTimeout(150); await shot(1);
    for (const [s, t] of [['her:0', 32], ['him:0', 29], ['tobacco3:0', 42]]) {
      await p.click(`.add[data-s="${s}"]`); ok(s, await total() === t);
      await p.click(`[data-s="${s}"] [data-d="1"]`); ok(s + ' x2', await total() === 2 * t);
      await p.click(`[data-s="${s}"] [data-d="-1"]`); if (s === 'her:0') await shot(2);
      if (s === 'her:0' && w === 390) console.log(await txt());
      await p.click(`[data-s="${s}"] [data-d="-1"]`); ok(s + ' gone', !await p.isVisible('#bar'));
    }
    for (const [id, n, price, each] of [['diamond3', 6, 32, 12], ['any-tobacco', 7, 42, 16]]) {
      await p.click('#cats [data-c=sets]'); await p.click(`[data-pick="${id}"]`);
      ok(id + ' choices', await p.locator('.card').count() === n && await p.isVisible('#offer'));
      if (n === 6) await shot(3);
      const add = async x => p.locator('.card').nth(x).locator('.add,[data-d="1"]').first().click();
      const o10 = async x => { const c = p.locator('.card').nth(x), k = c.locator(`[data-k$="|${n === 6 ? 10 : 20}"]`); await ((await k.getAttribute('data-d')) ? k : k.locator('[data-d="1"]')).click(); };
      await o10(0); ok('one', await total() === each); await o10(2); ok('two', await total() === each * 2 && await p.isVisible('#nudge'));
      if (n === 6) { await p.waitForTimeout(100); await shot(4); }
      await o10(4); ok('three', await total() === price); await p.click('#see'); if (n === 6) await shot(5);
      await p.locator('#lines [data-d="-1"]').first().click(); ok('taken back', await total() === each * 2);
      await p.click('#clear');
    }
    const D = ['emerald-soul|10', 'nude-coral|10', 'grey-pearl|10', 'white-regent|10', 'black-carbon|10', 'purple-heart|10'], o = (...k) => k.reduce((t, x) => ({...t, [x]: (t[x] || 0) + 1}), {});
    const Q = 'grey-pearl|10', M = 'musk-al-qamar|duo', V = 'vintage-tobacco-10|10';
    ok('her + him', await put(o(D[1], D[5], Q, V, D[4], D[3])) === 61);
    ok('no double count', await put(o(D[1], D[5], Q, D[0])) === 44);
    ok('her and three others', await put(o(D[1], D[5], Q, D[0], D[4], D[3])) === 64);
    ok('coral oil not in offer', await put(o('nude-coral-oil|15', D[0], D[2])) === 36);
    ok('50 mL not in offer', await put(o('grey-pearl|50', 'white-regent|50', 'black-carbon|50')) === 72);
    ok('7 tobacco', await put({'cuban-tobacco-20|20': 7}) === 100);
    ok('mini sets have no offer', await put(o(M, 'musk-al-shams|duo', 'musk-al-lail|duo', 'pomegranate-musk-minis|duo')) === 56);
    const t0 = Date.now(); await put(Object.fromEntries([...D, Q, V].map(k => [k, 99]))); if (Date.now() - t0 > 4000) console.log('SLOW', Date.now() - t0);
    await p.click('#see'); await p.click('#clear');
    await p.click('#cats [data-c=sets]'); await p.selectOption('#sort', 'low'); ok('sort sets', await p.locator('.set').first().getAttribute('id') === 'set-him'); await p.selectOption('#sort', 'cat');
    await p.click('#filter>summary'); await p.click('#filt [data-v=oud]'); await p.click('#apply'); ok('filter leaves sets', await p.locator('.card').count() === 6 && await p.locator('.set').count() === 0);
    await p.click('#cats [data-c=sets]'); ok('sets clears filter', await p.locator('.set').count() === 5 && !(await p.innerText('#filterword')).includes('('));
    await p.click('#menu>summary'); await p.locator('#in>details').last().locator('summary').click(); await p.click('#in a[href="#set-him"]'); ok('menu to set', await p.isVisible('#set-him'));
    await p.goto(base + '#full-moon'); ok('link', await p.isVisible('#full-moon')); await p.goto(base + '?a#set-her'); ok('set link', await p.isVisible('#set-her'));
    await p.click('.add[data-s="her:0"]'); await p.waitForTimeout(100);
    ok('one row', await p.evaluate(() => { const a = document.querySelector('#see').getBoundingClientRect(), c = document.querySelector('#send').getBoundingClientRect(); return Math.abs((a.top + a.bottom - c.top - c.bottom) / 2) < 3; }));
    ok('footer clear', await p.evaluate(() => { scrollTo({top: 1e6, behavior: 'instant'}); return document.querySelector('#note').getBoundingClientRect().bottom <= document.querySelector('#bar').getBoundingClientRect().top; }));
    ok('overflow', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    ok('buttons fit', await p.evaluate(() => [...document.querySelectorAll('.set .buy>*')].every(e => e.scrollWidth <= e.clientWidth + 1)));
    console.log('done', tag, w, l); await p.close();
  };
  await Promise.all([[360, 740, 'en'], [390, 844, 'en'], [390, 844, 'ar'], [720, 900, 'ar'], [1280, 900, 'en'], [1280, 900, 'ar']].map(a => run(...a)));
  await b.close(); srv.close();
})();
