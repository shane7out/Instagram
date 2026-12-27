const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();
for(const w of [320,390,430]){const c=await b.newContext({viewport:{width:w,height:844},hasTouch:true});const p=await c.newPage();const errs=[],bad=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/google|Failed to load resource/.test(m.text()))errs.push('CONSOLE '+m.text().slice(0,120))});p.on('requestfailed',r=>{if(!/google/.test(r.url()))bad.push(r.url())});p.on('response',r=>{if(r.status()>=400&&!/google/.test(r.url()))bad.push(r.status()+' '+r.url())});
await p.route(/google\.com/,r=>r.abort());await p.goto('http://localhost:8796/lv-restaurant-rewards-demo/?look=brand');await p.waitForTimeout(3000);
const r=await p.evaluate(()=>{const out={};out.sw=document.documentElement.scrollWidth;out.cw=document.documentElement.clientWidth;
 out.small=[...document.querySelectorAll('main button,main a,main input,main select,main summary')].filter(e=>{const r=e.getBoundingClientRect();const cs=getComputedStyle(e);return e.offsetParent&&cs.visibility!=='hidden'&&r.width>0&&(r.height<38||r.width<38)&&!e.closest('canvas')}).map(e=>(e.id||e.className||e.tagName)+':'+Math.round(e.getBoundingClientRect().width)+'x'+Math.round(e.getBoundingClientRect().height)).slice(0,12);
 out.tiny=[...document.querySelectorAll('main p,main span,main li,main label,main small,main a,main button,main h2,main h3')].filter(e=>e.offsetParent&&e.children.length===0&&e.textContent.trim().length>2&&parseFloat(getComputedStyle(e).fontSize)<12.5).map(e=>e.textContent.trim().slice(0,30)+':'+getComputedStyle(e).fontSize).slice(0,12);
 out.imgs=[...document.images].filter(i=>i.complete&&i.naturalWidth===0).map(i=>i.src).slice(0,8);
 out.over=[...document.querySelectorAll('main *')].filter(e=>{const r=e.getBoundingClientRect();return e.offsetParent&&r.width>0&&(r.right>innerWidth+1||r.left<-1)&&!e.closest('canvas,.gstage,.gwrap,.ylist,.tkgrid,.bar,svg')}).map(e=>(e.id||e.className||e.tagName).toString().slice(0,30)).slice(0,10);
 out.lonely=[...document.querySelectorAll('main p,main h2,main h3')].filter(e=>e.offsetParent).length;
 return out});
console.log(w,JSON.stringify(r),'ERR',JSON.stringify(errs),'BAD',JSON.stringify(bad));await c.close()}
await b.close()})()
