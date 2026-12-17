// Full check of a built restaurant app. Run through run_tests.py (it builds, serves and calls this for every brand).
// node suite.js <baseUrl> <brandSlug>
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const [BASE,SLUG]=[process.argv[2],process.argv[3]];
const ROOT=path.resolve(__dirname,'..');const brand=JSON.parse(fs.readFileSync(`${ROOT}/brands/${SLUG}/brand.json`));
const data=n=>JSON.parse(fs.readFileSync(`${ROOT}/brands/${SLUG}/data/${n}.json`));
const URL=`${BASE}/${brand.outDir}/`;const fails=[],passes=[];
function ok(c,m){(c?passes:fails).push(m)}
const clock=h=>`(()=>{const R=Date;const fixed=new R('2026-12-16T${h}:00:00-08:00').getTime();const off=fixed-R.now();globalThis.Date=class extends R{constructor(...a){if(a.length)super(...a);else super(R.now()+off)}static now(){return R.now()+off}}})()`;
const fillJoin=async p=>{const L=data('locations')[0];await p.fill('#nm','Test');await p.fill('#em','t@example.com');await p.fill('#ph','(555) 010-0199');await p.fill('#by','1990');await p.fill('#a1','1 Test St');await p.fill('#a2','Town');await p.fill('#a3','NV');await p.fill('#a4','89101');await p.selectOption('#bm','6');await p.selectOption('#bdd','12');await p.check('#cagree');await p.click('#goBtn');await p.waitForTimeout(250);await p.click('#openLink');await p.waitForTimeout(400)};
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});
// ---------- guest browse
let ctx=await b.newContext({viewport:{width:390,height:844}});let p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(URL+'rewards.html');await p.waitForTimeout(500);
ok(await p.isVisible('#ov'),'pop-up shows first');ok(await p.inputValue('#nm')==='' && await p.inputValue('#em')==='','sign-up form starts empty');
await p.click('#ovx');await p.waitForTimeout(250);ok(!(await p.isVisible('#ov')),'X closes the pop-up');ok(await p.$$eval('.it',a=>a.length)>3,'guest sees the menu');ok(await p.isVisible('#vMenu .joinc'),'guest sees the join card');
ok(await p.isVisible('[id=phoneBtn]')&&await p.isVisible('#homeBtn')&&await p.isVisible('#menuBtn'),'phone, home and menu buttons in the bar');
const sz=await p.$$eval('#phoneBtn,#homeBtn,#menuBtn',a=>a.map(e=>Math.round(e.getBoundingClientRect().width)));ok(new Set(sz).size===1,'the three bar buttons are the same size '+sz);
await p.click('#menuBtn');ok(await p.isVisible('[data-go=join]')&&!(await p.isVisible('#out')),'drop-down: sign up shown, log out hidden');await p.click('#menuBtn');
await p.click('.add >> nth=0');await p.waitForTimeout(200);ok(await p.isVisible('#ov'),'Add as a guest asks to sign up');
// ---------- member order math
await fillJoin(p);ok(!(await p.evaluate(()=>document.body.classList.contains('guest'))),'signed in');
const menu=data('menu'),first=menu.flatMap(c=>c.i).find(i=>i[3]);const price=first[3];
await p.evaluate(id=>{[...document.querySelectorAll('.it')].find(e=>e.textContent.replace(/\u00a0/g,' ').includes(id)).querySelector('.add').click()},first[1]);await p.waitForTimeout(150);
await p.click('#cartBar');await p.waitForTimeout(250);const sheet=(await p.textContent('#osB')).replace(/\s+/g,' ');
const d1=Math.round(price*brand.rewards.firstBillPct/100),due=price-d1,earn=Math.ceil(due*brand.rewards.backPct/100);
ok(sheet.includes('$'+(due/100).toFixed(2)),`order total $${(due/100).toFixed(2)} (first-bill ${brand.rewards.firstBillPct}% off)`);
await p.click('#osF .btn');await p.waitForTimeout(250);ok((await p.textContent('#osB')).includes('+$'+(earn/100).toFixed(2)),`order earns $${(earn/100).toFixed(2)} (${brand.rewards.backPct}% back, rounded up)`);await p.click('#osF .btn');
await p.click('#tabRw');await p.waitForTimeout(200);ok((await p.textContent('#pts')).trim()==='$'+(earn/100).toFixed(2),'balance equals the earned rewards');
// ---------- receipts (generated pictures)
const png=async(blur)=>p.evaluate(async blur=>{const c=document.createElement('canvas');c.width=900;c.height=1200;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,900,1200);g.fillStyle='#111';g.font='bold 40px monospace';for(let i=0;i<24;i++)g.fillText('ITEM '+i+'  '+(Math.random()*30).toFixed(2)+' '+Math.random().toString(36).slice(2,9),30,60+i*46);if(blur){g.filter='blur(14px)';g.drawImage(c,0,0);}return c.toDataURL('image/png').split(',')[1]},blur);
await p.click('#rcGo').catch(()=>{});await p.waitForTimeout(200);
const sharp=Buffer.from(await png(false),'base64'),blurry=Buffer.from(await png(true),'base64');
await p.setInputFiles('#rcFile',{name:'blur.png',mimeType:'image/png',buffer:blurry});await p.fill('#rcTot','42.80');await p.click('#rcAdd');await p.waitForTimeout(700);ok(((await p.textContent('#rcMsg'))||'').length>5,'blurry receipt is not accepted');
await p.setInputFiles('#rcFile',{name:'sharp.png',mimeType:'image/png',buffer:sharp});await p.fill('#rcTot','42.80');await p.click('#rcAdd');await p.waitForTimeout(900);
const bal=(await p.textContent('#pts')).trim();ok(bal==='$'+((earn+Math.ceil(4280*brand.rewards.backPct/100))/100).toFixed(2),'clear receipt adds '+bal);
// ---------- helper
const askBot=async q=>{await p.click('#botBtn');const inp=await p.$('#botP input');await inp.fill(q);await inp.press('Enter');await p.waitForTimeout(450);const t=(await p.textContent('#botM')).replace(/\s+/g,' ');await p.click('#botX');return t};
ok((await askBot('what are your hours')).includes(data('locations')[0].ht[0][1].split(' ')[0]),'helper knows the hours');
ok((await askBot('can I just text you')).includes(brand.phone),'helper offers texting');
// ---------- reservations
if(brand.reservations){await p.click('#tabMenu');await p.click('#rsOpen');await p.waitForTimeout(250);const days=await p.$$('#rsB .rsg.c3 .rsb:not([disabled])');await days[2].click();const party=await p.$$('#rsB .rsg.c4 .rsb');await party[1].click();const tb=await p.$$('#rsB .rsg.c3 >> nth=1 >> .rsb:not([disabled])');await tb[Math.min(5,tb.length-1)].click();await p.fill('#rsName','Dana');await p.fill('#rsPh','(555) 010-0188');await p.click('#rsGo');await p.waitForTimeout(250);const rtxt=(await p.textContent('#rsB')).replace(/\s+/g,' ');ok(rtxt.includes('Table for 2'),'reservation confirmed '+(rtxt.includes('Table for 2')?'':rtxt.slice(-140)));await p.click('#rsF .btn');
 const o=await ctx.newPage();await o.goto(URL+'owner.html');await o.waitForTimeout(400);ok((await o.textContent('#v5')).includes('Dana'),'owner sees the reservation');await o.getByRole('button',{name:'Seated',exact:true}).first().click();ok((await o.textContent('#v5')).includes('Seated'),'owner can seat it');await o.close();
 await p.bringToFront();await p.click('#rsOpen');await p.waitForTimeout(200);const cb=await p.$('#rsB .rsmy button');if(cb){}await p.click('#rsX')}
await ctx.close();
// ---------- waitlist (clock set to 6 PM so the restaurant is open)
if(brand.waitlist){ctx=await b.newContext({viewport:{width:390,height:844}});await ctx.addInitScript(clock('18'));p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(URL+'rewards.html');await p.waitForTimeout(400);await p.click('#ovx');await p.click('#wlOpen');await p.waitForTimeout(250);
 const pt=await p.$$('#wlB .rsg.c4 .rsb');await pt[2].click();await p.fill('#wlName','Kim');await p.fill('#wlPh','(555) 010-0166');await p.click('#wlGo');await p.waitForTimeout(250);ok((await p.textContent('#wlB')).includes('#1'),'waitlist: guest is number 1');await p.click('#wlF .btn');
 const o=await ctx.newPage();await o.goto(URL+'owner.html');await o.waitForTimeout(400);await o.fill('input[aria-label="Walk-in name"]','Wes');await o.click('text=Add to the waitlist');await o.locator('.card.wl',{hasText:'Kim'}).getByRole('button',{name:'Table ready'}).click();
 await p.bringToFront();await p.click('#wlOpen');await p.waitForTimeout(250);const wtxt=(await p.textContent('#wlB')).replace(/\s+/g,' ');ok(wtxt.includes('Your table is ready'),'waitlist: guest sees table ready '+(wtxt.includes('Your table is ready')?'':wtxt.slice(0,160)));await ctx.close();
 ctx=await b.newContext({viewport:{width:390,height:844}});await ctx.addInitScript(clock('03'));p=await ctx.newPage();await p.goto(URL+'rewards.html');await p.waitForTimeout(400);await p.click('#ovx');await p.click('#wlOpen');await p.waitForTimeout(250);ok((await p.textContent('#wlB')).includes('opens'),'waitlist: closed message when closed');await ctx.close()}
// ---------- face sign-in (a virtual phone face check; the real check happens on the phone)
if(brand.faceLogin!==false){ctx=await b.newContext({viewport:{width:390,height:844}});p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));const cdp=await ctx.newCDPSession(p);await cdp.send('WebAuthn.enable');const {authenticatorId}=await cdp.send('WebAuthn.addVirtualAuthenticator',{options:{protocol:'ctap2',transport:'internal',hasResidentKey:true,hasUserVerification:true,isUserVerified:true,automaticPresenceSimulation:true}});
 await p.goto(URL+'rewards.html');await p.waitForTimeout(500);ok(!(await p.isVisible('#faceBtn')),'face button hidden before anyone turned it on');await fillJoin(p);ok(await p.isVisible('#faceNudge'),'new member is offered face sign-in');await p.click('#faceNudgeOn');await p.waitForTimeout(600);
 await p.click('#tabRw');ok((await p.textContent('#faceOn')).includes('Turn off'),'face sign-in turned on');await p.click('#menuBtn');await p.click('#out');await p.waitForTimeout(350);ok(await p.isVisible('#faceBtn'),'face button shows on the sign-in pop-up');
 await p.click('#faceBtn');await p.waitForTimeout(700);ok(!(await p.isVisible('#ov')),'the right face signs in');
 await p.click('#menuBtn');await p.click('#out');await p.waitForTimeout(300);await cdp.send('WebAuthn.setUserVerified',{authenticatorId,isUserVerified:false});await p.click('#faceBtn');await p.waitForTimeout(800);ok(await p.isVisible('#ov'),'the wrong face does not sign in');await ctx.close()}
// ---------- team app (employees)
if(brand.team){ctx=await b.newContext({viewport:{width:390,height:844}});p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
 const o=await ctx.newPage();await o.goto(URL+'owner.html');await o.waitForTimeout(300);await o.click('#t6');await o.click('#tmSample');await o.waitForTimeout(200);
 const codes=await o.$$eval('.tmcode',a=>a.map(e=>e.textContent.replace('Code: ','').trim()));ok(codes.length===3&&codes.every(c=>/^\d{6}$/.test(c)),'owner: sample team has three 6-digit codes');
 await p.goto(URL+'team.html');await p.waitForTimeout(300);ok(await p.isVisible('#codeIn'),'team page asks for a code first');
 await p.fill('#codeIn','000000');await p.click('#codeGo');ok((await p.textContent('#gmsg')).includes('not right'),'a wrong code is refused');
 await p.fill('#codeIn',codes[0]);await p.click('#codeGo');await p.waitForTimeout(200);ok((await p.textContent('#app')).includes('Team points are a thank-you'),'employer notice shown at sign-up');
 await p.fill('#pin1','2468');await p.fill('#pin2','2468');await p.click('#setGo');await p.waitForTimeout(200);ok((await p.textContent('#gmsg')).includes('tick'),'must tick the notice');
 await p.check('#ack');await p.click('#setGo');await p.waitForTimeout(500);ok(await p.isVisible('[data-tab=chat]'),'employee is in after setting a PIN');
 await p.click('[data-tab=chat]');await p.fill('#chatText','Hello team');await p.click('#chatSend');await p.waitForTimeout(200);ok((await p.textContent('#chatList')).includes('Hello team'),'chat message posted');
 await p.click('[data-tab=clock]');await p.click('#clockIn');await p.waitForTimeout(200);ok((await p.textContent('#view')).includes('Clocked in'),'clock in');
 await p.click('#brkStart');await p.waitForTimeout(150);ok((await p.textContent('#view')).includes('On break'),'break starts');await p.click('#brkEnd');await p.click('#clockOut');await p.waitForTimeout(200);ok((await p.textContent('#view')).includes('Clocked out'),'clock out');
 await p.click('[data-tab=ideas]');await p.fill('#ideaText','Add a lunch special');await p.click('#ideaGo');await p.waitForTimeout(200);ok((await p.textContent('#view')).includes('Add a lunch special'),'idea sent');
 await p.click('[data-tab=swaps]');await p.click('#coverGo');await p.waitForTimeout(200);ok((await p.textContent('#view')).includes('Waiting for someone to pick it up'),'cover request shown');
 await p.click('#lockBtn');await p.waitForTimeout(200);ok(await p.isVisible('#pinIn'),'lock returns to PIN screen');await p.fill('#pinIn','1111');await p.click('#pinGo');await p.waitForTimeout(400);ok((await p.textContent('#gmsg')).includes('not right'),'wrong PIN refused');
 await p.fill('#pinIn','2468');await p.click('#pinGo');await p.waitForTimeout(500);ok(await p.isVisible('[data-tab=chat]'),'right PIN signs in');
 await p.click('#lockBtn');await p.click('text=Not you?');await p.fill('#codeIn',codes[2]);await p.click('#codeGo');await p.fill('#pin1','1357');await p.fill('#pin2','1357');await p.check('#ack');await p.click('#setGo');await p.waitForTimeout(500);
 ok(await p.isVisible('[data-tab=mgr]'),'manager sees the Manage tab');await p.click('[data-tab=chat]');ok((await p.textContent('#chatList')).includes('Hello team'),'manager sees the chat');
 await p.click('[data-tab=swaps]');await p.click('.pick >> nth=0');await p.waitForTimeout(200);await p.click('[data-tab=mgr]');await p.click('.appr >> nth=0');await p.waitForTimeout(200);
 await p.click('[data-tab=pts]');ok((await p.textContent('.pts')).trim()==='5','picked-up shift earns '+(await p.textContent('.pts')).trim()+' points');
 await p.click('[data-tab=mgr]');await p.getByRole('button',{name:'Done (give points)'}).first().click();await p.waitForTimeout(200);
 await o.bringToFront();await o.reload();await o.click('#t6');await o.waitForTimeout(200);ok(/Dana Sample[\s\S]*?(2\d) points/.test((await o.textContent('#v6'))),'owner sees points for the used idea');
 await p.setViewportSize({width:320,height:700});for(const t of ['home','chat','sched','clock','swaps','ideas','pts','mgr']){await p.click('[data-tab='+t+']');const sw=await p.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);ok(sw<=0,'team '+t+' no sideways scroll at 320');}
 await ctx.close()}
// ---------- layout at three widths (no sideways scroll; sheets too)
for(const w of [320,390,768]){const c2=await b.newContext({viewport:{width:w,height:800}});await c2.addInitScript(clock('18'));const q=await c2.newPage();await q.goto(URL+'rewards.html');await q.waitForTimeout(350);let sw=await q.evaluate(()=>document.documentElement.scrollWidth);ok(sw<=w,`no sideways scroll at ${w} (pop-up)`);await q.click('#ovx');sw=await q.evaluate(()=>document.documentElement.scrollWidth);ok(sw<=w,`no sideways scroll at ${w} (browse)`);
 for(const [btn,sh] of [['#rsOpen','#rsB'],['#wlOpen','#wlB']]){if(await q.$(btn)){await q.click(btn);await q.waitForTimeout(150);const r=await q.evaluate(s=>{const e=document.querySelector(s);return e.scrollWidth<=e.clientWidth+1},sh);ok(r,`${btn} sheet fits at ${w}`);await q.keyboard.press('Escape');await q.waitForTimeout(100);if(await q.isVisible(sh)){await q.click(btn==='#rsOpen'?'#rsX':'#wlX')}}}
 await c2.close()}
const lp=await b.newPage();for(const f of ['terms','privacy','accessibility'].concat(brand.team?['team']:[])){const r=await lp.goto(URL+f+'.html');ok(r.status()===200,f+' page loads')}
ok(errs.length===0,'no script errors '+errs.slice(0,2));
await b.close();
console.log(`${SLUG}: ${passes.length} passed, ${fails.length} failed`);fails.forEach(f=>console.log('  FAIL',f));process.exit(fails.length?1:0)})();
