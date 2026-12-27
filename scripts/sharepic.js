// node sharepic.js <repo folder>: makes cat/img/share.jpg, the picture shown when the link is shared.
const {chromium} = require('playwright'), fs = require('fs'), S = process.argv[2];
(async () => {
  const b = await chromium.launch(), p = await b.newPage({viewport: {width: 1200, height: 630}});
  const pic = 'data:image/jpeg;base64,' + fs.readFileSync(S + '/cat/img/hero.jpg').toString('base64');
  await p.setContent(`<!DOCTYPE html><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Marcellus&family=Pinyon+Script&family=Gulzar&family=Figtree:wght@500&family=IBM+Plex+Sans+Arabic:wght@500&display=block">
<style>*{box-sizing:border-box}body{margin:0;width:1200px;height:630px;background:#f8f2e8;color:#2a2140;overflow:hidden}
header{height:214px;background:#2a2140;color:#fff;text-align:center;padding-top:34px}h1{margin:0;font:400 92px/1 Marcellus}
header p{margin:20px 0 0;display:flex;justify-content:center;gap:28px;align-items:center;color:#e8bd6d;font:500 31px/1.3 Figtree,'IBM Plex Sans Arabic'}
main{height:416px;display:flex;align-items:center;justify-content:center;gap:56px}main div{text-align:center;white-space:nowrap}
#e{font:400 90px/.98 'Pinyon Script'}#a{font:400 66px/1.7 Gulzar;word-spacing:.18em;margin-top:36px}img{height:376px;mix-blend-mode:multiply}</style>
<header><h1>IBRAQ By Nourhan</h1><p><span>All perfumes are original</span><span dir="rtl">جميع العطور أصلية</span></p></header>
<main><div><div id="e">A scent that<br>lives in memory</div><div id="a" dir="rtl">عطرٌ يسكن الذاكرة</div></div><img src="${pic}"></main>`, {waitUntil: 'networkidle'});
  await p.evaluate(() => Promise.all([document.fonts.ready, document.querySelector('img').decode()]));
  const bad = await p.evaluate(() => ['30px Marcellus', '30px "Pinyon Script"', '30px Gulzar', '500 30px Figtree'].filter(f => ![...document.fonts].some(x => x.status === 'loaded' && f.includes(x.family.replace(/"/g, '')))));
  if (bad.length) throw Error('fonts missing: ' + bad);
  await p.screenshot({path: S + '/cat/img/share.jpg', type: 'jpeg', quality: 90});
  await b.close();
})();
