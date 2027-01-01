const {chromium}=require('playwright');const S=process.argv[2];
(async()=>{const b=await chromium.launch();await Promise.all([[390,844],[720,900],[1280,900]].flatMap(v=>['en','ar'].map(l=>[...v,l])).map(async([w,h,l])=>{const p=await b.newPage({viewport:{width:w,height:h},reducedMotion:'reduce'});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto(`file://${S}/cat/index.html`);if (await p.isVisible(`#lang [data-l=${l}]`)) await p.click(`#lang [data-l=${l}]`);await p.waitForTimeout(500);
await p.click('#menu>summary');await p.waitForTimeout(200);const vis=await p.locator('#in a:visible').count(),cats=await p.locator('#in summary').allInnerTexts();await p.screenshot({path:`${S}/ar/k${w}${l}1.png`});
let bad=[],seen=0;const n=await p.locator('#in details').count();
for(let g=0;g<n;g++){if(!await p.evaluate(()=>document.getElementById('menu').open))await p.click('#menu>summary');
 const d=p.locator('#in>details').nth(g);if(!await d.evaluate(e=>e.open))await d.locator('summary').click();await p.waitForTimeout(40);
 if(await p.locator('#in>details[open]').count()!=1)bad.push('multi'+g);if(g==1)await p.screenshot({path:`${S}/ar/k${w}${l}2.png`});
 const ids=await d.locator('a').evaluateAll(a=>a.map(x=>x.hash.slice(1)));seen+=ids.length;
 for(const id of ids){if(!await p.evaluate(()=>document.getElementById('menu').open))await p.click('#menu>summary');await p.click(`#in a[href="#${id}"]`);await p.waitForTimeout(30);
 if(!await p.evaluate(i=>{const y=document.getElementById(i).getBoundingClientRect().top;return y>=document.querySelector('nav').getBoundingClientRect().bottom-1&&y<innerHeight-100},id))bad.push(id)}}
console.log(w,l,'shown first:',vis,'products:',seen,'bad:',bad.join()||'none','overflow',await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),cats.join(' / ').replace(/\n/g,' '));await p.close()}));await b.close()})()
