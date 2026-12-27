const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:844}});await c.addInitScript(()=>{try{sessionStorage.setItem('rrSess1',JSON.stringify({idToken:'test',refreshToken:'r',exp:Date.now()+864e5,email:'treasurer@kt-rr.invalid'}))}catch(e){}});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));let n=0,f=0;const ok=(x,m)=>{x?n++:(f++,console.log('FAIL',m))};
await p.goto('http://localhost:8796/street-traffic.html');await p.waitForTimeout(900);
ok(/Boulder/.test(await p.$eval('#rsel',e=>e.options[e.selectedIndex].textContent)),"Johnny Mac's Boulder Highway is already chosen");
await p.click('#radd summary');await p.fill('#rn','Test Diner');await p.fill('#ra1','123 Main St');await p.fill('#ra2','Las Vegas, NV 89101');await p.click('#rsave');await p.waitForTimeout(200);
ok(/Test Diner/.test(await p.$eval('#rsel',e=>e.options[e.selectedIndex].textContent)),'restaurant saved and selected');
await p.click('#cnt');await p.click('#cnt');await p.click('#cnt');await p.click('#undo');ok((await p.textContent('#nowN')).trim()==='2','count 2');
await p.fill('#cn','7KJL482');await p.click('#cf button[type=submit]');ok(/license\s+plate/i.test(await p.textContent('#cerr')),'plate refused');
await p.fill('#cn','Silver State Plumbing');await p.fill('#ce','office@example.com');await p.click('#cf button[type=submit]');await p.fill('#cn','silver state plumbing');await p.click('#cf button[type=submit]');await p.waitForTimeout(150);
ok((await p.$$('.co')).length===1&&/Seen\s+2\s+times/.test(await p.textContent('.co')),'one row seen 2 times');
await p.click('.co .btn:not(.alt)');await p.fill('#io','lunch for the crew');await p.check('#in');await p.waitForTimeout(150);const m=await p.textContent('#imsg');
ok(/Test Diner/.test(m)&&/123 Main St/.test(m)&&/unsubscribe/.test(m),'invite has name, address, unsubscribe');
await p.click('#isent');ok(/Invited/.test(await p.textContent('.co')),'invited');
await p.click('#radd summary');await p.fill('#rn','Second Place');await p.fill('#ra1','9 Oak Ave');await p.fill('#ra2','Las Vegas, NV 89102');await p.click('#rsave');await p.waitForTimeout(200);
ok((await p.$$('.co')).length===0&&(await p.textContent('#nowN')).trim()==='0','second restaurant starts clean');
ok(await p.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'no sideways scroll');
ok(!(await p.evaluate(()=>document.body.innerText)).match(/\b(sell|sold|problem|Claude)\b/i),'no banned words');
console.log(n+' passed',f+' failed',errs);await p.screenshot({path:'/tmp/st.png',fullPage:false});await b.close()})()
