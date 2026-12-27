// node setpics.js <S> <A>: draws the six set pictures in English and Arabic from the bottles in the posters.
const {chromium} = require('playwright'), fs = require('fs');
const [, , S, A] = process.argv;
const items = JSON.parse(fs.readFileSync(S + '/ar/items.json'));
const src = Object.fromEntries(items.map(x => [x[0], x[1]]));
const bottle = f => {
  const s = fs.readFileSync(`${A}/project/${src[f]}.dc.html`, 'utf8'), t = s.match(/<img[^>]*>/)[0];
  const id = t.match(/_blob\/(\w+)/)[1], n = k => +t.match(new RegExp(`[ ;"]${k}: ([\\d.]+)px`))[1];
  return {url: 'data:image/jpeg;base64,' + fs.readFileSync(`${A}/${id}.zip`).toString('base64'), r: n('width') / n('height'), fit: (t.match(/object-fit: (\w+)/) || [])[1] || 'fill', pos: (t.match(/object-position: ([^;"]+)/) || [])[1] || 'center'};
};
const T = {
  'nude-coral': ['Nude Coral', 'نود كورال'], 'purple-heart': ['Purple Heart', 'بيربل هارت'], 'emerald-soul': ['Emerald Soul', 'إيميرالد سول'], 'grey-pearl': ['Grey Pearl', 'جراي بيرل'],
  'white-regent': ['White Regent', 'وايت ريجينت'], 'black-carbon': ['Black Carbon', 'بلاك كاربون'], 'vintage-tobacco-10': ['Vintage Tobacco', 'فينتج توباكو'],
  'musk-al-qamar-perfume': ['Musk Al-Qamar', 'مسك القمر'], 'musk-al-shams-perfume': ['Musk Al-Shams', 'مسك الشمس'], 'musk-al-lail-perfume': ['Musk Al-Lail', 'مسك الليل'],
  'musk-al-qamar-oil': ['Al-Qamar oil', 'زيت القمر'], 'musk-al-shams-oil': ['Al-Shams oil', 'زيت الشمس'], 'musk-al-lail-oil': ['Al-Lail oil', 'زيت الليل'],
  'jamaican-tobacco-20': ['Jamaican', 'الجمايكي'], 'cuban-tobacco-20': ['Cuban', 'الكوبي'], 'greek-tobacco-20': ['Greek', 'اليوناني'], 'spanish-tobacco-20': ['Spanish', 'الإسباني'],
  'arabian-tobacco-20': ['Arabian', 'أريبيان'], 'french-tobacco-20': ['French', 'الفرنسي'], 'brazilian-tobacco-20': ['Brazilian', 'البرازيلي']};
const M = ['qamar', 'shams', 'lail'];
const sets = [
  ['her', 'For Her', 'طقم لها', 'Set of 3, 10 mL', 'طقم من 3، 10 مل', ['nude-coral', 'purple-heart', 'musk-al-qamar-perfume'], 29, 33, '#4a1029', '#9a2f55'],
  ['him', 'For Him', 'طقم له', 'Set of 3, 10 mL', 'طقم من 3، 10 مل', ['vintage-tobacco-10', 'black-carbon', 'white-regent'], 29, 33, '#3d2415', '#8a5426'],
  ['musk', 'Musk Trio', 'ثلاثية المسك', '3 perfumes or 3 oils', '3 عطور أو 3 زيوت', [...M.map(x => `musk-al-${x}-perfume`), ...M.map(x => `musk-al-${x}-oil`)], 24, 27, '#33324a', '#5d5b86'],
  ['tobacco3', 'Tobacco Trio', 'ثلاثية التوباكو', 'Set of 3, 20 mL', 'طقم من 3، 20 مل', ['cuban-tobacco-20', 'jamaican-tobacco-20', 'brazilian-tobacco-20'], 42, 48, '#5b2c0c', '#9a5418'],
  ['diamond3', 'Any 3 Diamonds', 'أي 3 من الدايموند', 'Mix and match, 10 mL', 'اختر ما تحب، 10 مل', ['emerald-soul', 'nude-coral', 'grey-pearl', 'white-regent', 'black-carbon', 'purple-heart'], 32, 36, '#2a2140', '#6a5798'],
  ['any-tobacco', 'Any 3 Tobacco', 'أي 3 من التوباكو', 'Mix and match, 20 mL', 'اختر ما تحب، 20 مل', ['jamaican-tobacco-20', 'cuban-tobacco-20', 'greek-tobacco-20', 'spanish-tobacco-20', 'arabian-tobacco-20', 'french-tobacco-20', 'brazilian-tobacco-20'], 42, 48, '#5b2c0c', '#9a5418']];
const page = ([, en, ar, ten, tar, list, price, was, dark, mid], l) => {
  const A = l === 'ar', two = list.length > 3, H = two ? 340 : 690, per = Math.ceil(list.length / (two ? 2 : 1));
  const disp = A ? "'El Messiri'" : 'Marcellus', body = A ? "'IBM Plex Sans Arabic'" : 'Figtree', maxW = 952 / per - 16;
  const one = f => { const b = bottle(f), h = Math.min(H, maxW / b.r); return `<div style="width:${maxW}px;text-align:center"><div style="height:${H}px;display:flex;align-items:flex-end;justify-content:center"><img src="${b.url}" style="height:${h}px;width:${h * b.r}px;object-fit:${b.fit};object-position:${b.pos}"></div><div class="n" style="font:${two ? 29 : 37}px/1.25 ${disp};margin-top:10px;white-space:nowrap">${T[f][A ? 1 : 0]}</div></div>`; };
  const rows = two ? [list.slice(0, per), list.slice(per)] : [list];
  return `<!doctype html><html lang="${l}" dir="${A ? 'rtl' : 'ltr'}"><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Marcellus&family=Figtree:wght@400;500;600;700&family=El+Messiri:wght@400;500;600&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap">
<style>body{margin:0}*{box-sizing:border-box}</style><div style="position:relative;width:1080px;height:1350px;overflow:hidden;background:#fff;color:${dark};font-family:${body}">
<div style="position:absolute;inset:${A ? 38 : 56}px 64px auto"><div style="display:flex;justify-content:space-between;font-size:28px;font-weight:600;color:${mid}"><span>${A ? 'إبراق' : 'IBRAQ Perfumes'}</span><span>${A ? tar : ten}</span></div>
<h1 style="margin:${A ? 12 : 8}px 0 0;font:400 ${A ? 104 : 116}px/${A ? 1.25 : 1.05} ${disp};letter-spacing:${A ? 0 : -2}px;white-space:nowrap;width:max-content">${A ? ar : en}</h1></div>
<div style="position:absolute;left:64px;right:64px;top:236px;height:930px;display:flex;flex-direction:column;justify-content:center;gap:30px">${rows.map(r => `<div style="display:flex;justify-content:center;gap:16px">${r.map(one).join('')}</div>`).join('')}</div>
<div style="position:absolute;inset:auto 0 0;height:150px;padding:0 64px;background:${dark};color:#fff;display:flex;align-items:center;justify-content:space-between"><div dir="ltr" style="font:72px/1 Marcellus">$${price}</div>
<div style="text-align:end"><div style="font-size:26px;font-weight:500">${A ? `بدلاً من <bdi dir="ltr" style="text-decoration:line-through">$${was}</bdi>` : `Instead of <s>$${was}</s>`}</div><div style="font:42px/1.2 ${A ? disp : 'Marcellus'}">${A ? `وفّر <bdi dir="ltr" style="font-family:Marcellus">$${was - price}</bdi>` : `Save $${was - price}`}</div></div></div></div>`;
};
(async () => {
  const b = await chromium.launch();
  const jobs = sets.flatMap(s => ['en', 'ar'].map(l => [s, l]));
  const go = async ([s, l]) => {
    const p = await b.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 1.25}), h = `${S}/ar/r/post-set-${l}-${s[0]}.html`;
    fs.writeFileSync(h, page(s, l)); await p.goto('file://' + h, {waitUntil: 'networkidle'}); await p.evaluate(() => document.fonts.ready);
    const bad = await p.evaluate(() => [...document.querySelectorAll('.n,h1')].filter(e => e.scrollWidth > (e.tagName === 'H1' ? 952 : e.clientWidth)).map(e => e.textContent));
    if (bad.length || !await p.evaluate(() => document.fonts.check('40px Marcellus') && [...document.images].every(i => i.naturalWidth))) console.log('BAD', s[0], l, bad);
    await p.evaluate(async () => { await Promise.all([...document.images].map(i => i.decode())); await document.fonts.ready; await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); });
    await p.screenshot({path: `${S}/ar/post/${l === 'ar' ? 'ar/' : ''}set-${s[0]}.jpg`, type:'jpeg',quality:86,clip:{x:0,y:0,width:1080,height:1350}}); await p.close();
  };
  for (let i = 0; i < jobs.length; i += 4) await Promise.all(jobs.slice(i, i + 4).map(go));
  await b.close(); console.log('pics', jobs.length);
})();
