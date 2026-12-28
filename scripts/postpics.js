const {chromium}=require('playwright'),fs=require('fs');const [,,S,A,part,lang='ar']=process.argv;const strip=()=>{const bar=[...document.querySelector('x-dc>div').children].find(e=>e.style.bottom=='0px');
  const m=[...bar.querySelectorAll('div')].filter(e=>!e.querySelector('div')&&/^Message us\s+to order$/.test(e.innerText.trim()));if(m.length!=1)throw 'labels '+m.length;m[0].remove();
  if(bar.children.length==1){const k=bar.firstElementChild;k.style.width='100%';
   if(k.children.length==2){k.style.justifyContent='space-between';k.lastElementChild.style.alignItems='flex-end'}
   else if(k.children.length==3){k.style.justifyContent='space-evenly'}else throw 'kids '+k.children.length}};
const shrink=async()=>{const root=document.querySelector('x-dc>div'),bar=[...root.children].find(e=>e.style.bottom=='0px'),img=root.querySelector('img'),kids=[...root.children],col=kids.find(e=>e!=bar&&(/Top notes|Scent notes|In the box|مقدمة العطر|المكونات العطرية|في العلبة/).test(e.textContent)),head=kids.find(e=>e.querySelector('h1')),ar=document.querySelector('x-dc>div').dir=='rtl',F=ar?"Marcellus,'El Messiri'":'Marcellus,serif';
 const L=[...bar.querySelectorAll('div,span')].filter(e=>!e.querySelector('div,span[dir=none]')&&e.tagName=='DIV'&&e.innerText.trim()),t=L.map(e=>e.innerHTML.trim()),x=L.map(e=>e.innerText.trim()),n=v=>/^\$\d+$/.test(v);
 const num=(v,z,c='')=>`<span dir="ltr" style="font:${z}px/1 Marcellus;letter-spacing:-.03em;${c}">${v}</span>`;let h,j='space-between',kind;
 if(n(x[1])){kind='two';j='space-evenly';const one=(z,v)=>`<div style="display:flex;align-items:baseline;gap:18px"><span style="font-size:32px;font-weight:500">${z}</span>${num(v,48)}</div>`;if(x.length!=4||!n(x[3]))throw 'two '+x;h=one(t[0],t[1])+'<div style="width:2px;height:52px;background:currentColor;opacity:.35"></div>'+one(t[2],t[3])}
 else if(x.length==4&&n(x[2])){kind='save';const e=[...bar.querySelectorAll('div')].filter(e=>e.innerText.trim()==x[3]).map(e=>getComputedStyle(e)).find(c=>c.backgroundColor!='rgba(0, 0, 0, 0)');h=`<div style="display:flex;align-items:baseline;gap:26px">${num(t[0],52)}${num(t[2],35,'opacity:.8;text-decoration:line-through;text-decoration-thickness:3px')}</div><div style="padding:8px 20px;border-radius:12px;background:${e.backgroundColor};color:${e.color};font-size:30px;font-weight:700;line-height:1.3">${t[3]}</div>`}
 else if(x.length==3&&n(x[0])){kind='one';h=num(t[0],52)+`<div style="font:36px/1.2 ${F}">${t[2]}</div>`}else throw 'bar '+x.join('|');
 bar.innerHTML=h;bar.style.height='108px';bar.style.justifyContent=j;
 // the bottle's real edges, so white margins don't count
 await img.decode();const c=document.createElement('canvas'),W=c.width=Math.round(img.offsetWidth/2),H=c.height=Math.round(img.offsetHeight/2),g=c.getContext('2d'),r=Math.max(W/img.naturalWidth,H/img.naturalHeight);g.fillStyle='#fff';g.fillRect(0,0,W,H);g.drawImage(img,(W-img.naturalWidth*r)/2,(H-img.naturalHeight*r)/2,img.naturalWidth*r,img.naturalHeight*r);
 const d=g.getImageData(0,0,W,H).data;let a=W,b=0,u=H,v=0;for(let y=0;y<H;y++)for(let X=0;X<W;X++){const i=(y*W+X)*4;if(Math.min(d[i],d[i+1],d[i+2])<238){a=Math.min(a,X);b=Math.max(b,X);u=Math.min(u,y);v=Math.max(v,y)}}a*=2;b*=2;u*=2;v*=2;
 const cap=kids.find(e=>e!=bar&&e!=col&&e!=head&&e.tagName=='DIV'&&e.offsetTop>800),tag=kids.find(e=>e!=bar&&e!=col&&e!=head&&e!=cap&&e.tagName=='DIV');
 const floor=1222-(cap?cap.offsetHeight+16:0),top=Math.max(img.offsetTop+u,head.offsetTop+head.offsetHeight+(tag?70:14)),room=col.offsetLeft-22-34-(+img.dataset.gap||0);
 const k=Math.max(.98,Math.min(1.24,(floor-top)/(v-u),room/(b-a))),w0=img.offsetWidth,h0=img.offsetHeight,mid=img.offsetLeft+(a+b)/2,half=(b-a)*k/2;
 const m=Math.max(34+half,Math.min(mid,col.offsetLeft-22-half)),y=top+(floor-top-(v-u)*k)*.6;
 Object.assign(img.style,{width:w0*k+'px',height:h0*k+'px',left:m-half-a*k+'px',top:y-u*k+'px',mixBlendMode:'multiply'});root.style.isolation='isolate';
 if(cap)cap.style.top=y+(v-u)*k+12+'px';col.style.zIndex=1;
 const from=head.offsetTop+head.offsetHeight+20;col.style.top=Math.max(from,from+(1222-from-col.offsetHeight)/2)+'px';
 await Promise.all([document.fonts.load('98px Marcellus'),document.fonts.ready]);if(!document.fonts.check('98px Marcellus'))throw 'font';const B=col.getBoundingClientRect(),q=[...bar.children].map(e=>e.getBoundingClientRect()),bad=[];if(B.bottom>1230)bad.push('text low '+B.bottom);if(q.some(z=>z.left<50||z.right>1030||z.top<1243))bad.push('bar edge');if(m+half>col.offsetLeft-10)bad.push('touch');return {kind,k:+k.toFixed(2),bad}};
const items=JSON.parse(fs.readFileSync(S+'/ar/items.json')).filter(x=>!process.env.ONLY||RegExp(process.env.ONLY).test(x[0])).filter((x,i)=>i%3==part);
(async()=>{const b=await chromium.launch();const one=async([out,src,title,tag,desc,...notes])=>{
let s=fs.readFileSync(`${A}/project/${src}.dc.html`,'utf8').replace('<script src="./support.js"></script>','').replace(/\/_blob\/(\w+)/g,(m,i)=>'data:image/jpeg;base64,'+fs.readFileSync(`${A}/${i}.zip`).toString('base64')).replace(lang=='en'?/$^/:/family=Marcellus[^"]*/,'family=Marcellus&family=El+Messiri:wght@400;500;600&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap');
const h=`${S}/ar/r/post-${lang}-${out}.html`;fs.writeFileSync(h,s);
const p=await b.newPage({viewport:{width:1080,height:1350},deviceScaleFactor:1.25});await p.goto('file://'+h,{waitUntil:'networkidle'});
await p.evaluate(strip);if(lang=='en'){console.log(out,'en',JSON.stringify(await p.evaluate(shrink)));await p.screenshot({path:`${S}/ar/post/${out}.jpg`,type:'jpeg',quality:86,clip:{x:0,y:0,width:1080,height:1350}});await p.close();return}
const r=await p.evaluate(async({title,tag,desc,notes,out})=>{
 const D="'El Messiri'",B="'IBM Plex Sans Arabic'";const root=document.querySelector('x-dc>div');root.style.fontFamily=B;
 const ds=[...root.querySelectorAll('*')].filter(e=>!e.children.length||[...e.children].every(c=>c.tagName=='BR'));
 const disp=e=>/Marcellus/.test(e.style.fontFamily);const left=[];let ni=0;
 const M={'Original price':'السعر الأصلي','Original value':'السعر الأصلي','Bottle size':'حجم العطر','Message us to order':'راسلنا للطلب','Mini perfume':'حجم صغير','Mini bottle':'حجم صغير','Box set':'محتويات العلبة','3 bottles':'3 عطور','Mini set':'طقم صغير','10 mL + 6 mL':'10 مل و6 مل','10 mL perfume and 6 mL perfume oil':'عطر 10 مل وزيت عطري 6 مل','Perfume oil':'زيت عطري','New arrival':'جديدنا','IBRAQ Perfumes':'إبراق','In the box':'في العلبة','12 x 20 mL':'12 × 20 مل','Scent notes':'المكونات العطرية','Top notes':'مقدمة العطر','Heart notes':'قلب العطر','Base notes':'قاعدة العطر'};
 const bar=[...root.children].find(e=>e.style.bottom=='0px'),h1=root.querySelector('h1');
 const col=[...root.children].find(e=>e!=bar&&/Top notes|Scent notes|In the box/.test(e.textContent));
 for(const e of ds){ if(e.tagName=='IMG'||e.tagName=='BR')continue;const t=e.innerText.replace(/\s+/g,' ').trim();if(!t)continue;
  if(e==h1){e.textContent=title;}
  else if(M[t]&&!(e.tagName=='SPAN'&&e==e.parentNode.lastElementChild))e.textContent=M[t];
  else if(e.tagName=='SPAN')e.textContent=tag;
  else if(col.contains(e)){ if(disp(e))e.textContent=notes[ni++]; else {e.textContent=desc;} }
  else if(/^Élixir/.test(t))e.innerHTML='إليكسير دو برونز 85 مل و10 مل،<br>مع دور تريزور 10 مل';
  else if(/^Message us/.test(t))e.innerHTML='راسلنا<br>للطلب';
  else if(/^Save \$/.test(t))e.innerHTML='وفّر <span dir="ltr">'+t.slice(5)+'</span>';
  else if(/^\d+ mL$/.test(t))e.textContent=t.replace('mL','مل');
  else if(/^\$\d+$/.test(t)){e.style.direction='ltr';e.dataset.n=1;}
  else left.push(t);
  if(disp(e)&&!e.dataset.n)e.style.fontFamily=D; e.style.letterSpacing='0'; if(e.dataset.n)e.style.fontFamily='Marcellus,'+D;
 }
 root.setAttribute('dir','rtl');h1.style.fontFamily=D;h1.style.letterSpacing='0';h1.style.lineHeight='1.25';h1.parentNode.style.gap='0';h1.parentNode.style.top='38px';h1.style.marginTop='12px';
 await document.fonts.ready;await Promise.all([document.fonts.load("40px 'El Messiri'",'عطر'),document.fonts.load("600 40px 'IBM Plex Sans Arabic'",'عطر')]);
 let f=114;h1.style.fontSize=f+'px';h1.style.width='max-content';while(h1.offsetWidth>940&&f>60)h1.style.fontSize=(f-=2)+'px';
 for(const e of col.querySelectorAll('div'))if(/El Messiri/.test(e.style.fontFamily)){e.style.fontSize='37px';e.style.lineHeight='1.35'}
 col.style.top='256px';let k=1;const fit=()=>col.offsetTop+col.offsetHeight<1160;let n=0;const leafs=[...col.querySelectorAll('div')].filter(e=>!e.children.length);
 while(!fit()&&n++<12){for(const e of leafs)e.style.fontSize=parseFloat(e.style.fontSize)*.97+'px';col.style.gap=parseFloat(getComputedStyle(col).gap)*.93+'px'}
 if(col.offsetHeight<640)col.style.top=256+(640-col.offsetHeight)/2+'px';
 const ov=ds.filter(e=>e.isConnected&&!e.dataset.x).filter(e=>{const r=e.getBoundingClientRect();return e.tagName!='IMG'&&(r.left<50||r.right>1034)&&r.width}).map(e=>e.textContent.slice(0,20));
 const kids=[...bar.children].map(e=>e.getBoundingClientRect());const gap=kids[1]?Math.round(kids[0].left-kids[1].right):Math.round([...bar.firstElementChild.children].map(e=>e.getBoundingClientRect()).reduce((g,r,i,a)=>i?Math.min(g,a[i-1].left-r.right):g,999));
 return {out,f,n,ni,left,ov,gap,latin:root.innerText.match(/[A-Za-z]+/g),note:Math.round(parseFloat(leafs.at(-1).style.fontSize))}
},{title,tag,desc,notes,out});
console.log(out,'ar',JSON.stringify(await p.evaluate(shrink)),JSON.stringify([r.left,r.ov,r.latin]));await p.screenshot({path:`${S}/ar/post/ar/${out}.jpg`,type:'jpeg',quality:86,clip:{x:0,y:0,width:1080,height:1350}});await p.close()};
for(let i=0;i<items.length;i+=2)await Promise.all(items.slice(i,i+2).map(one));await b.close()})()
