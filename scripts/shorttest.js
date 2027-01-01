// node shorttest.js <repo folder> [screenshot folder]: the Best sellers, Gifts and Under $20 shortcuts.
const {chromium} = require('playwright'), [, , S, shots] = process.argv;
(async () => {
  const b = await chromium.launch();
  await Promise.all([[320, 'en'], [360, 'en'], [360, 'ar'], [768, 'ar'], [1240, 'en'], [1240, 'ar'], [1280, 'en'], [1280, 'ar']].map(async ([w, l]) => {
    const p = await b.newPage({viewport: {width: w, height: 780}, deviceScaleFactor: w < 620 ? 2 : 1}), bad = [], ok = (n, v) => { if (!v) bad.push(n); }; p.setDefaultTimeout(8000); p.on('pageerror', e => bad.push(e.message));
    await p.goto(`file://${S}/cat/index.html#${l}`); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
    const ids = q => p.evaluate(q => [...document.querySelectorAll('#list .card' + q)].map(c => c.id), q || ''), low = () => p.evaluate(() => [...document.querySelectorAll('#list .card')].map(c => Math.min(...[...c.querySelectorAll('.cost b')].map(x => +x.textContent.replace(/\D/g, '')))));
    const tabs = await p.evaluate(() => { const c = document.querySelector('#cats'), r = c.getBoundingClientRect(); return {order: [...c.children].map(x => x.dataset.c).slice(0, 5).join(), seen: [...c.children].filter(x => { const t = x.getBoundingClientRect(); return t.left >= r.left - 1 && t.right <= r.right + 1; }).length, n: c.children.length, hidden: c.scrollWidth - c.clientWidth}; });
    ok('order ' + tabs.order, tabs.order === 'all,best,gifts,under,new'); ok('all tabs in view, ' + tabs.hidden, w < 1240 || tabs.hidden <= 1); ok('shortcuts in view ' + tabs.seen, tabs.seen >= (w < 360 ? 3 : 4));
    if (shots) await p.screenshot({path: `${shots}/s${w}${l}-all.png`});
    const open = async c => { await p.click(`#cats [data-c=${c}]`); await p.waitForTimeout(500); ok('marked ' + c, await p.getAttribute(`#cats [data-c=${c}]`, 'aria-pressed') === 'true'); if (shots) await p.screenshot({path: `${shots}/s${w}${l}-${c}.png`}); };
    await open('best'); ok('best', (await ids()).join() === 'sapphire-leather,balas-rose,special-musk,pomegranate-musk,powder-musk,blueberry-musk');
    await p.click('#list .add >> nth=0'); ok('add', await p.isVisible('#bar')); await p.click('#list .step [data-d="-1"]');
    await open('gifts'); ok('gifts', (await ids(':not(.set)')).length === 6 && (await ids('.set')).length === 5 && await p.locator('#list h2').count() === 2);
    await open('under'); ok('under', (await ids()).length === 19 && (await low()).every(x => x < 20));
    await p.click('#filter>summary'); ok('50 mL is over $20', await p.isDisabled('#filt [data-f=size][data-v="50"]')); await p.click('#filt [data-f=size][data-v="10"]'); await p.click('#apply'); ok('10 mL', (await ids()).length === 7);
    await p.click('#cats [data-c=gifts]'); ok('empty', await p.isVisible('#none')); await p.click('#none button'); ok('back', (await ids()).length === 11);
    for (const [v, n] of [['low', 1], ['high', -1]]) for (const c of ['best', 'under']) { await p.click(`#cats [data-c=${c}]`); await p.selectOption('#sort', v); const a = await low(); ok('sort ' + c + v, c === 'under' && v === 'high' || a.every((x, i) => !i || n * (x - a[i - 1]) >= 0)); }
    await p.selectOption('#sort', 'cat'); await p.click(`#lang [data-l=${l === 'en' ? 'ar' : 'en'}]`); ok('kept in the other language', (await ids()).length === 19);
    await p.evaluate(() => location.hash = 'gifts'); await p.waitForTimeout(200); ok('link', (await ids()).length === 11);
    await p.click('#cats [data-c=all]'); ok('all back', (await ids()).length === 50); ok('sideways', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); ok('undefined', !/undefined/.test(await p.innerText('body')));
    console.log(w, l, 'tabs seen', tabs.seen, 'of', tabs.n, bad.length ? 'FAIL ' + bad.join(', ') : 'ok'); await p.close();
  }));
  await b.close();
})();
