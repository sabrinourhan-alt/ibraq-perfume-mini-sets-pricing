// node tiles.js <repo folder> [part 0-2]: the small phone pictures, cat/img/tile/<item>.jpg: each bottle alone, centred on white.
const {chromium} = require('playwright'), fs = require('fs'), [, , S, part] = process.argv, A = S + '/posters';
const items = JSON.parse(fs.readFileSync(S + '/ar/items.json')).filter(x => !process.env.ONLY || RegExp(process.env.ONLY).test(x[0])).filter((x, i) => part === undefined || i % 3 == part);
(async () => {
  fs.mkdirSync(S + '/cat/img/tile', {recursive: true});
  const b = await chromium.launch(), p = await b.newPage();
  for (const [out, src] of items) {
    const s = fs.readFileSync(`${A}/project/${src}.dc.html`, 'utf8'), id = [...s.matchAll(/\/_blob\/(\w+)/g)].map(m => m[1]), box = s.match(/<img[^>]*>/)[0];
    if (id.length !== 1) throw out + ' pictures ' + id.length;
    await p.setContent(`<div style="position:relative;width:1080px;height:1350px">${box.replace(/src="[^"]*"/, `src="data:image/jpeg;base64,${fs.readFileSync(`${A}/${id[0]}.zip`).toString('base64')}"`)}</div>`);
    const r = await p.evaluate(async () => {
      // The part of the photo that the poster shows, at the photo's own size.
      const i = document.querySelector('img'); await i.decode();
      const w = i.offsetWidth, h = i.offsetHeight, fit = getComputedStyle(i).objectFit, k = (fit === 'contain' ? Math.min : Math.max)(w / i.naturalWidth, h / i.naturalHeight), c = document.createElement('canvas'), W = c.width = Math.round(Math.min(w / k, i.naturalWidth)), H = c.height = Math.round(Math.min(h / k, i.naturalHeight)), g = c.getContext('2d');
      g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.drawImage(i, (W - i.naturalWidth) / 2, (H - i.naturalHeight) / 2);
      const d = g.getImageData(0, 0, W, H).data; let a = W, e = 0, u = H, v = 0;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const n = (y * W + x) * 4; if (Math.min(d[n], d[n + 1], d[n + 2]) < 244) { a = Math.min(a, x); e = Math.max(e, x); u = Math.min(u, y); v = Math.max(v, y); } }
      const t = document.createElement('canvas'), q = t.getContext('2d'), m = e - a + 1, n = v - u + 1; t.width = 480; t.height = 528; const z = Math.min(480 * .9 / m, 528 * .91 / n);
      q.fillStyle = '#fff'; q.fillRect(0, 0, 480, 528); q.imageSmoothingQuality = 'high'; q.drawImage(c, a, u, m, n, (480 - m * z) / 2, (528 - n * z) / 2, m * z, n * z);
      return {fit, pos: getComputedStyle(i).objectPosition, zoom: +z.toFixed(2), jpg: t.toDataURL('image/jpeg', .86)};
    });
    fs.writeFileSync(`${S}/cat/img/tile/${out}.jpg`, Buffer.from(r.jpg.split(',')[1], 'base64')); console.log(out, r.fit, r.pos, r.zoom);
  }
  await b.close();
})();
