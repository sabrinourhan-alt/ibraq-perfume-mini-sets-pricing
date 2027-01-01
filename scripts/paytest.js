// node paytest.js <repo folder> [screenshot folder]: choosing cash, Whish or card, and what the WhatsApp message says about it.
const {chromium} = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), [, , S, shots] = process.argv;
(async () => {
  const srv = http.createServer((q, r) => fs.readFile(path.join(S, 'cat', decodeURIComponent(q.url.split('?')[0])), (e, d) => { r.writeHead(e ? 404 : 200, {'content-type': q.url.includes('.html') ? 'text/html; charset=utf-8' : q.url.includes('.webp') ? 'image/webp' : 'image/jpeg'}); r.end(d); }));
  await new Promise(r => srv.listen(0, r));
  const b = await chromium.launch(), number = '+961 3 001 964';
  await Promise.all([[320, 'en', 1, 640], [360, 'en'], [360, 'ar'], [360, 'en', 1.15], [360, 'ar', 1.3], [768, 'ar'], [1280, 'en'], [1280, 'ar']].map(async ([w, l, z = 1, h = 780]) => {
    const ctx = await b.newContext({viewport: {width: w, height: h}, deviceScaleFactor: w < 620 ? 2 : 1, reducedMotion: 'reduce'}), opened = [], bad = [], ok = (n, v) => { if (!v) bad.push(n); };
    await ctx.route('https://wa.me/**', r => { opened.push(r.request().url()); r.fulfill({body: 'ok'}); });
    const p = await ctx.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', e => bad.push(e.message));
    const txt = async () => new URL(await p.getAttribute('#send', 'href')).searchParams.get('text');
    const grow = () => z > 1 ? p.evaluate(z => { const a = [...document.querySelectorAll('#bar *')].map(e => [e, parseFloat(getComputedStyle(e).fontSize) * z]); for (const [e, s] of a) if (!e.style.fontSize) e.style.fontSize = s + 'px'; }, z) : 0;
    const shot = async n => { if (shots) { await p.waitForTimeout(150); await p.screenshot({path: `${shots}/p${w}${l}${z > 1 ? z : ''}-${n}.png`}); } };
    const look = async n => { const r = await p.evaluate(() => {
      const q = e => e.getBoundingClientRect(), bar = q(document.querySelector('#bar')), x = [...document.querySelectorAll('#lines li>*,#pay label,#pay b,#pay p,#who label,#shiprow')].map(e => [e.id || e.tagName, q(e), e]).filter(a => a[1].height), o = [];
      if (bar.top < 0 || bar.bottom > innerHeight + 1) o.push('bar'); if (document.documentElement.scrollWidth > innerWidth) o.push('wide');
      for (const [n, r, e] of x) { if (r.left < 0 || r.right > innerWidth) o.push(n + ' edge'); if (e.scrollWidth > e.clientWidth + 1 && e.clientWidth) o.push(n + ' cut'); if (e.matches('#pay label') && r.height < 44) o.push('tap'); }
      for (let i = 0; i < x.length; i++) for (const [n, s] of x.slice(i + 1)) { const r = x[i][1]; if (r.left < s.right - 1 && s.left < r.right - 1 && r.top < s.bottom - 1 && s.top < r.bottom - 1) o.push(x[i][0] + ' on ' + n); }
      return o.join(); }); ok(n + ': ' + r, !r); };
    const wait = async n => { for (let k = 0; k < 30 && opened.length < n; k++) await p.waitForTimeout(100); await p.waitForTimeout(200); return opened.length === n; };
    await p.goto(`http://localhost:${srv.address().port}/index.html#${l}`); await p.click('.add[data-k="full-moon|150"]'); await grow();
    ok('bar stays small', !await p.isVisible('#pay')); ok('not in the message yet', !(await txt()).includes('Payment'));
    await p.click('#send'); ok('no red at first', await p.isVisible('#pay') && await p.isVisible('#pname') && !await p.isVisible('#payoops') && !await p.isVisible('#oops') && await wait(0)); await shot('first'); await p.click('#send'); ok('asks', await p.isVisible('#pay') && await p.isVisible('#payoops') && await p.isVisible('#pname') && !await p.isVisible('#pphone') && await wait(0)); await look('asks'); await shot('ask');
    await p.fill('#pname', 'Sara'); ok('name alone', (await txt()).startsWith('*Name:* Sara\n\n*Products*') && !await p.isVisible('#oops')); await p.press('#pname', 'Enter'); ok('enter goes to payment', await p.evaluate(() => document.activeElement.name === 'pay'));
    await p.click('#pay label >> nth=1'); const t = await p.innerText('#payhint'); ok('hint ' + t, t.includes('$49') && t.includes(number)); await look('whish'); await shot('whish');
    ok('whish in the message', (await txt()).endsWith(`*Payment:* Whish, ${number}\n*Delivery:* No\n*Total:* $49`));
    await p.click('#pay label >> nth=2'); const c = await p.innerText('#payhint'); ok('card hint ' + c, c.includes('$49') && !c.includes('961')); await look('card'); await shot('card'); ok('card in the message', (await txt()).includes('*Payment:* Card, please send me the payment link\n*Delivery:* No\n*Total:* $49')); await p.waitForTimeout(200); await p.reload(); ok('card remembered', (await txt()).includes('*Payment:* Card')); await grow(); await p.click('#see'); await p.click('#pay label >> nth=1'); await p.click('#see'); await p.click('#send'); ok('always shown before sending', await p.isVisible('#lines') && await wait(0));
    await p.click('#send'); ok('sends', await wait(1)); ok('number arrives whole', new URL(opened[0]).searchParams.get('text').includes(number));
    await p.mouse.click(3, 20); ok('closes', !await p.isVisible('#pay'));
    await p.click('#see'); await p.click('#ship'); ok('with the details', await p.isVisible('#paddress') && await p.isVisible('#pay')); ok('sum follows', (await p.innerText('#payhint')).includes('$53')); await look('form'); await shot('form');
    await p.fill('#pname', 'Sara'); await p.fill('#pphone', '03 123 456'); await p.fill('#paddress', 'Beirut');
    await p.click('#pay label >> nth=0'); ok('no hint for cash', !await p.isVisible('#payhint')); ok('cash on delivery', (await txt()).endsWith('*Payment:* Cash on delivery\n*Delivery:* $4\n*Total:* $53'));
    await p.click('#send'); ok('sends again', await wait(2));
    await p.mouse.click(3, 20); await p.click('#see'); ok('can be changed in the list', await p.isVisible('#pay')); await look('list'); await shot('list');
    await p.click('#ship'); ok('cash without delivery', (await txt()).includes('*Payment:* Cash\n'));
    await p.reload(); ok('remembered', (await txt()).includes('*Payment:* Cash\n') && !await p.isVisible('#pay')); await p.click('#send'); ok('shows it first', await p.isVisible('#pay') && await wait(2)); await p.click('#send'); ok('then WhatsApp', await wait(3));
    await p.click('#clear'); await p.click('.add[data-k="full-moon|150"]'); ok('forgotten after clearing', !(await txt()).includes('Payment'));
    await p.click('#send'); await p.click('#send'); ok('name asked again', await p.evaluate(() => document.activeElement.id === 'pname' && !document.activeElement.value)); await p.keyboard.type('Sara'); await p.keyboard.press('Enter'); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(100); ok('keyboard', (await txt()).includes('*Payment:*'));
    ok('undefined', !/undefined|NaN/.test(await p.innerText('body')));
    console.log(w, l, z > 1 ? 'large text' : '', bad.length ? 'FAIL ' + bad.slice(0, 6).join(' | ') : 'ok'); await ctx.close();
  }));
  await b.close(); srv.close();
})();
