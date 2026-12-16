const {chromium}=require('playwright');
const SEL={menu:'#vMenu > *',rw:'#vRw > *'};
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});
for(const w of [320,390,768]){const p=await b.newPage({viewport:{width:w,height:900}});await p.goto('http://localhost:8231/johnny-macs-demo/rewards.html');await p.waitForTimeout(400);await p.click('#goBtn');await p.click('#openLink');await p.waitForTimeout(500);
for(const v of ['menu','rw']){if(v==='rw'){await p.click('#tabRw');await p.waitForTimeout(400)}
 const r=await p.evaluate(({v})=>{const root=document.getElementById(v==='menu'?'vMenu':'vRw');const kids=[...root.children].filter(e=>e.offsetParent&&e.getBoundingClientRect().height>2);const out=kids.map(e=>{const r=e.getBoundingClientRect();return {id:e.id||e.className.split(' ')[0]||e.tagName,l:Math.round(r.left),r:Math.round(r.right),t:Math.round(r.top+scrollY),b:Math.round(r.bottom+scrollY)}});return out},{v});
 const mode=r.map(x=>x.r-x.l).sort((a,b)=>a-b);const cnt={};r.forEach(x=>{const k=(x.r-x.l);cnt[k]=(cnt[k]||0)+1});const main=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0][0];
 const odd=r.filter(x=>Math.abs((x.r-x.l)-main)>2).map(x=>x.id+':'+x.l+'-'+x.r);
 const gaps=[];for(let i=1;i<r.length;i++){const g=r[i].t-r[i-1].b;gaps.push(r[i-1].id+'>'+r[i].id+'='+g)}
 console.log(w,v,'main width',main,'| odd widths:',JSON.stringify(odd));console.log('   gaps',gaps.join('  '))}
await p.close()}
await b.close()})();
