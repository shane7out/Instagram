// Audit of the Key Rewards page: performance, accessibility, SEO, best practice, mobile, house rules. Prints JSON. Usage: NODE_PATH=$(npm root -g) node audit_page.js <url> > out.json
const {chromium}=require('playwright');const url=process.argv[2]||'http://localhost:8796/lv-restaurant-rewards-demo/';
(async()=>{const b=await chromium.launch();const R={url,when:new Date().toISOString()};
const c=await b.newContext({viewport:{width:390,height:844},hasTouch:true,deviceScaleFactor:2});const p=await c.newPage();const reqs=[],errs=[],bad=[];
p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/google|Failed to load resource/.test(m.text()))errs.push(m.text().slice(0,140))});
p.on('response',async r=>{try{const u=r.url();if(/google\.com/.test(u))return;const h=r.headers();reqs.push({u:u.replace(/^https?:\/\/[^/]+/,''),s:r.status(),len:+(h['content-length']||0),t:h['content-type']||''});if(r.status()>=400)bad.push(r.status()+' '+u)}catch(e){}});
await p.route(/google\.com/,r=>r.abort());
const t0=Date.now();await p.goto(url,{waitUntil:'load'});R.loadMs=Date.now()-t0;await p.waitForTimeout(2500);
R.requests=reqs.length;R.bytes=reqs.reduce((a,x)=>a+x.len,0);R.big=reqs.sort((a,b)=>b.len-a.len).slice(0,5).map(x=>x.u+' '+Math.round(x.len/1024)+'KB');R.bad=bad;R.errs=errs;
R.perf=await p.evaluate(()=>{const n=performance.getEntriesByType('navigation')[0],f=performance.getEntriesByName('first-contentful-paint')[0];return{dcl:Math.round(n.domContentLoadedEventEnd),load:Math.round(n.loadEventEnd),fcp:f?Math.round(f.startTime):null,nodes:document.getElementsByTagName('*').length,htmlKB:Math.round(document.documentElement.outerHTML.length/1024)}});
R.fps=await p.evaluate(()=>new Promise(res=>{let n=0,t0=performance.now();function f(){n++;if(performance.now()-t0<3000)requestAnimationFrame(f);else res(Math.round(n/3))}requestAnimationFrame(f)}));
R.page=await p.evaluate(()=>{const q=s=>[...document.querySelectorAll(s)];const vis=e=>e.offsetParent!==null;const o={};
 o.lang=document.documentElement.lang;o.title=document.title;o.desc=(document.querySelector('meta[name=description]')||{}).content||'';o.robots=(document.querySelector('meta[name=robots]')||{}).content||'';o.viewport=(document.querySelector('meta[name=viewport]')||{}).content||'';o.canonical=!!document.querySelector('link[rel=canonical]');o.og=q('meta[property^="og:"]').length;o.ld=q('script[type="application/ld+json"]').length;o.csp=!!document.querySelector('meta[http-equiv="Content-Security-Policy"]');
 o.h1=q('h1').length;o.headings=q('h1,h2,h3').map(h=>h.tagName).join('');
 o.imgNoAlt=q('img').filter(i=>!i.hasAttribute('alt')).length;o.imgs=q('img').length;
 o.btnNoName=q('button,a[href]').filter(e=>vis(e)&&!(e.textContent.trim()||e.getAttribute('aria-label')||e.title||e.querySelector('img[alt]'))).map(e=>(e.id||e.className||e.tagName)+'').slice(0,6);
 o.inputNoLabel=q('input:not([type=hidden]),select,textarea').filter(e=>vis(e)&&!(e.labels&&e.labels.length)&&!e.getAttribute('aria-label')).map(e=>e.id||e.name||e.type).slice(0,8);
 o.blankNoRel=q('a[target=_blank]').filter(a=>!/noopener/.test(a.rel)).length;
 o.iframes=q('iframe').length;o.iframesLoaded=q('iframe').filter(f=>f.getAttribute('src')&&f.getAttribute('src')!=='about:blank').length;o.canvasNoLabel=q('canvas').filter(c=>c.getAttribute('aria-hidden')!=='true'&&!c.getAttribute('aria-label')&&!c.getAttribute('role')).length;
 o.reduceMotion=[...document.styleSheets].some(s=>{try{return[...s.cssRules].some(r=>r.media&&/prefers-reduced-motion/.test(r.media.mediaText))}catch(e){return false}});
 // contrast
 function rgb(s){const m=s.match(/rgba?\(([^)]+)\)/);if(!m)return null;const a=m[1].split(',').map(parseFloat);return{r:a[0],g:a[1],b:a[2],a:a.length>3?a[3]:1}}
 function lum(c){const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(c.r)+.7152*f(c.g)+.0722*f(c.b)}
 function bgsOf(e){let n=e;while(n){const cs=getComputedStyle(n);const bi=cs.backgroundImage;if(bi&&/gradient/.test(bi)){const cols=(bi.match(/rgba?\([^)]+\)/g)||[]).map(rgb).filter(c=>c&&c.a>.5);if(cols.length)return cols}const c=rgb(cs.backgroundColor);if(c&&c.a>.9)return[c];n=n.parentElement}return[{r:15,g:23,b:30,a:1}]}
 const low=[],hard=[];let tested=0;q('main p,main span,main li,main label,main h1,main h2,main h3,main a,main button,main b,main small').forEach(e=>{if(!vis(e)||e.children.length>0&&!e.matches('p,li,label,button,a'))return;const t=(e.childNodes.length&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim().length>1));if(!t)return;const cs=getComputedStyle(e),fg=rgb(cs.color);if(!fg)return;const bgs=bgsOf(e);tested++;const L1=lum(fg);let cr=99;bgs.forEach(bg=>{const L2=lum(bg),r=(Math.max(L1,L2)+.05)/(Math.min(L1,L2)+.05);if(r<cr)cr=r});const fs=parseFloat(cs.fontSize),need=(fs>=24||(fs>=18.66&&+cs.fontWeight>=700))?3:4.5;if(cr<need)low.push((e.className||e.tagName)+'|'+(e.closest('.gcard')?.className||'')+'|'+cs.color+'|'+cr.toFixed(2)+'|'+cs.fontSize+'|'+e.textContent.trim().slice(0,18));if(cr<need-.6)hard.push(e.textContent.trim().slice(0,28)+' '+cr.toFixed(1))});
 o.contrastHard=hard.slice(0,15);o.contrastHardN=hard.length;o.contrastTested=tested;o.lowContrast=low.slice(0,400);o.lowContrastN=low.length;
 // house rules
 const txt=document.body.innerText;o.banned=(txt.match(/\b(sell|sells|selling|sold|seller|problem|problems|frustration|claude|lottery|yelp|disney)\b/gi)||[]);o.email=/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[a-z]{2,}/.test(txt);
 o.caps=q('main *').filter(e=>vis(e)&&getComputedStyle(e).textTransform==='uppercase').length;
 o.pills=q('main *').filter(e=>e.tagName!=='IMG'&&vis(e)&&e.getBoundingClientRect().width>60&&parseFloat(getComputedStyle(e).borderTopLeftRadius)>=40&&!e.closest('.hub,.coinb,.mini,.clk,#wheel,#globe,#fly,.gstage,canvas')).length;
 // lonely last words
 let lonely=[];q('main p,main li,main h2,main h3,.flycap span,.ytx p').forEach(e=>{if(!vis(e))return;const w=e.textContent.trim().split(' ').filter(Boolean);if(w.length<4||e.children.length>3)return;const tn=[];const walk=n=>{n.childNodes.forEach(c=>{if(c.nodeType===3)tn.push(c);else walk(c)})};walk(e);const rects=[];tn.forEach(n=>{const r=document.createRange();let i=0;const parts=n.textContent.split(/([ \u00a0])/);parts.forEach(pp=>{if(pp.trim()){r.setStart(n,i);r.setEnd(n,i+pp.length);const rc=r.getClientRects()[0];if(rc)rects.push([Math.round(rc.top),pp])}i+=pp.length})});if(rects.length<4)return;const lastTop=rects[rects.length-1][0];const onLast=rects.filter(x=>Math.abs(x[0]-lastTop)<6).length;const lines=new Set(rects.map(x=>Math.round(x[0]/6))).size;if(lines>1&&onLast<=2)lonely.push(e.tagName+'.'+e.className+' in '+(e.parentElement.className||'')+' w'+Math.round(e.getBoundingClientRect().width)+' fs'+getComputedStyle(e).fontSize+': '+e.textContent.trim().slice(0,30))});
 o.lonelyN=lonely.length;o.lonely=lonely.slice(0,8);
 o.sw=document.documentElement.scrollWidth;o.cw=document.documentElement.clientWidth;
 o.small=q('main button,main a,main input,main select,main summary').filter(e=>{const r=e.getBoundingClientRect();return vis(e)&&r.width>0&&(r.height<40||r.width<40)&&!e.closest('canvas')&&!/checkbox/.test(e.type||'')}).map(e=>(e.id||e.className||e.tagName)+':'+Math.round(e.getBoundingClientRect().width)+'x'+Math.round(e.getBoundingClientRect().height)).slice(0,8);
 o.tiny=q('main *').filter(e=>vis(e)&&e.children.length===0&&e.textContent.trim().length>2&&parseFloat(getComputedStyle(e).fontSize)<12.5).length;
 o.storage=!!window.localStorage;o.forms=q('form').length;o.hosts=[...new Set(q('iframe[src],script[src],link[href],a[href^=http]').map(e=>{try{return new URL(e.src||e.href).host}catch(x){return null}}).filter(Boolean))];
 return o});
// widths
R.widths=[];for(const w of [320,360,390,430,768]){const p2=await c.newPage();await p2.setViewportSize({width:w,height:844});await p2.route(/google\.com/,r=>r.abort());await p2.goto(url);await p2.waitForTimeout(1200);R.widths.push({w,over:await p2.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)});await p2.close()}
R.wheelOK=await p.evaluate(()=>!!document.getElementById('wheel')&&!!document.getElementById('tkHost'));
console.log(JSON.stringify(R));await b.close()})();
