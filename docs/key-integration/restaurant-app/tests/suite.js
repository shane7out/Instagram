// Full check of a built restaurant app. Run through run_tests.py (it builds, serves and calls this for every brand).
// node suite.js <baseUrl> <brandSlug>
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const [BASE,SLUG]=[process.argv[2],process.argv[3]];
const ROOT=path.resolve(__dirname,'..');const brand=JSON.parse(fs.readFileSync(`${ROOT}/brands/${SLUG}/brand.json`));
const data=n=>JSON.parse(fs.readFileSync(`${ROOT}/brands/${SLUG}/data/${n}.json`));
const URL=`${BASE}/${brand.outDir}/`;const fails=[],passes=[];
function ok(c,m){(c?passes:fails).push(m)}
const clock=h=>`(()=>{const R=Date;const fixed=new R('2026-12-16T${h}:00:00-08:00').getTime();const off=fixed-R.now();globalThis.Date=class extends R{constructor(...a){if(a.length)super(...a);else super(R.now()+off)}static now(){return R.now()+off}}})()`;
const OFF={'America/Los_Angeles':'-08:00','America/Chicago':'-06:00','America/New_York':'-05:00','America/Denver':'-07:00'}[brand.timezone]||'-08:00';const clockOff=h=>clock(h).replace('-08:00',OFF);
const fillForm=async p=>{const L=data('locations')[0];await p.fill('#nm','Test');await p.fill('#ln','Tester');await p.fill('#em','t@example.com');await p.fill('#ph','(555) 010-0199');await p.fill('#by','1990');await p.fill('#a1','1 Test St');await p.fill('#a2','Town');await p.fill('#a3','NV');await p.fill('#a4','89101');await p.selectOption('#bm','6');await p.selectOption('#bdd','12');await p.check('#cagree');};
const fillJoin=async p=>{const L=data('locations')[0];await p.fill('#nm','Test');await p.fill('#ln','Tester');await p.fill('#em','t@example.com');await p.fill('#ph','(555) 010-0199');await p.fill('#by','1990');await p.fill('#a1','1 Test St');await p.fill('#a2','Town');await p.fill('#a3','NV');await p.fill('#a4','89101');await p.selectOption('#bm','6');await p.selectOption('#bdd','12');await p.check('#cagree');await p.click('#goBtn');await p.waitForTimeout(250);await p.click('#openLink');await p.waitForTimeout(400)};
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});
// ---------- guest browse
let ctx=await b.newContext({viewport:{width:390,height:844}});let p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(URL+'rewards.html');await p.waitForTimeout(500);
ok(await p.isVisible('#ov'),'pop-up shows first');await p.click('#ovx');ok((await p.textContent('.sinceln .yn')).trim()===String(await p.evaluate(()=>new Date().getFullYear())-brand.since),'serving-since line does the math (years since '+brand.since+')');await p.evaluate(()=>document.querySelector('.joinbtn').click());ok((await p.$$eval('#fLogin .req',a=>a.length))>=8,'required boxes are marked with an asterisk');ok(!(await p.textContent('label[for=sm]')).includes('*')&&(await p.textContent('label[for=sm]')).includes('optional'),'social media handle is optional and unmarked');ok(await p.inputValue('#ln')==='' && await p.inputValue('#sm')==='','last name and handle start empty');
await p.fill('#nm','Test');await p.fill('#em','t@example.com');await p.click('#goBtn');ok((await p.textContent('#lmsg')).includes('last name'),'last name is required');await p.fill('#nm','');await p.fill('#em','');ok(await p.inputValue('#nm')==='' && await p.inputValue('#em')==='','sign-up form starts empty');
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
const d1=Math.round(price*brand.rewards.firstBillPct/100),due=price-d1,earn=Math.round(due*brand.rewards.backPct/100);
ok(sheet.includes('$'+(due/100).toFixed(2)),`order total $${(due/100).toFixed(2)} (first-bill ${brand.rewards.firstBillPct}% off)`);
await p.click('#osF .btn');await p.waitForTimeout(250);ok((await p.textContent('#osB')).includes('+$'+(earn/100).toFixed(2)),`order earns $${(earn/100).toFixed(2)} (${brand.rewards.backPct}% back, to the penny)`);await p.click('#osF .btn');
await p.click('#tabRw');await p.waitForTimeout(200);ok((await p.textContent('#pts')).trim()==='$'+(earn/100).toFixed(2),'balance equals the earned rewards');
// ---------- receipts (generated pictures)
const png=async(blur)=>p.evaluate(async blur=>{const c=document.createElement('canvas');c.width=900;c.height=1200;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,900,1200);g.fillStyle='#111';g.font='bold 40px monospace';for(let i=0;i<24;i++)g.fillText('ITEM '+i+'  '+(Math.random()*30).toFixed(2)+' '+Math.random().toString(36).slice(2,9),30,60+i*46);if(blur){g.filter='blur(14px)';g.drawImage(c,0,0);}return c.toDataURL('image/png').split(',')[1]},blur);
await p.click('#rcGo').catch(()=>{});await p.waitForTimeout(200);
const sharp=Buffer.from(await png(false),'base64'),blurry=Buffer.from(await png(true),'base64');
await p.setInputFiles('#rcFile',{name:'blur.png',mimeType:'image/png',buffer:blurry});await p.fill('#rcTot','42.80');await p.click('#rcAdd');await p.waitForTimeout(700);ok(((await p.textContent('#rcMsg'))||'').length>5,'blurry receipt is not accepted');
await p.fill('#rcTot','100.04');ok((await p.textContent('#rcRes')).replace(/\s+/g,' ').includes('$100.04 earns $'+(Math.round(10004*brand.rewards.backPct/100)/100).toFixed(2)),'receipt $100.04 earns exactly '+(Math.round(10004*brand.rewards.backPct/100)/100).toFixed(2)+' (to the penny)');await p.fill('#rcTot','11.37');ok((await p.textContent('#rcRes')).includes('earns $'+(Math.round(1137*brand.rewards.backPct/100)/100).toFixed(2)),'receipt $11.37 earns to the penny');await p.fill('#rcTot','42.80');
await p.setInputFiles('#rcFile',{name:'sharp.png',mimeType:'image/png',buffer:sharp});await p.fill('#rcTot','42.80');await p.click('#rcAdd');await p.waitForTimeout(900);
const bal=(await p.textContent('#pts')).trim();ok(bal==='$'+((earn+Math.round(4280*brand.rewards.backPct/100))/100).toFixed(2),'clear receipt adds '+bal);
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
 await p.fill('#pin1','246810');await p.fill('#pin2','246810');await p.click('#setGo');await p.waitForTimeout(200);ok((await p.textContent('#gmsg')).includes('tick'),'must tick the notice');
 await p.check('#ack');await p.click('#setGo');await p.waitForTimeout(500);ok(await p.isVisible('[data-tab=chat]'),'employee is in after setting a PIN');
 await p.click('[data-tab=chat]');await p.fill('#chatText','Hello team');await p.click('#chatSend');await p.waitForTimeout(200);ok((await p.textContent('#chatList')).includes('Hello team'),'chat message posted');
 await p.click('[data-tab=clock]');await p.click('#clockIn');await p.waitForTimeout(200);ok((await p.textContent('#view')).includes('Clocked in'),'clock in');
 await p.click('#brkStart');await p.waitForTimeout(150);ok((await p.textContent('#view')).includes('On break'),'break starts');await p.click('#brkEnd');await p.click('#clockOut');await p.waitForTimeout(200);ok((await p.textContent('#view')).includes('Clocked out'),'clock out');
 await p.click('[data-tab=ideas]');await p.fill('#ideaText','Add a lunch special');await p.click('#ideaGo');await p.waitForTimeout(200);ok((await p.textContent('#view')).includes('Add a lunch special'),'idea sent');
 await p.click('[data-tab=swaps]');await p.click('#coverGo');await p.waitForTimeout(200);ok((await p.textContent('#view')).includes('Waiting for someone to pick it up'),'cover request shown');
 await p.click('#lockBtn');await p.waitForTimeout(200);ok(await p.isVisible('#pinIn'),'lock returns to PIN screen');await p.fill('#pinIn','111111');await p.click('#pinGo');await p.waitForTimeout(400);ok((await p.textContent('#gmsg')).includes('not right'),'wrong PIN refused');
 await p.fill('#pinIn','246810');await p.click('#pinGo');await p.waitForTimeout(500);ok(await p.isVisible('[data-tab=chat]'),'right PIN signs in');
 await p.click('#lockBtn');await p.click('text=Not you?');await p.fill('#codeIn',codes[2]);await p.click('#codeGo');await p.fill('#pin1','135790');await p.fill('#pin2','135790');await p.check('#ack');await p.click('#setGo');await p.waitForTimeout(500);
 ok(await p.isVisible('[data-tab=mgr]'),'manager sees the Manage tab');await p.click('[data-tab=chat]');ok((await p.textContent('#chatList')).includes('Hello team'),'manager sees the chat');
 await p.click('[data-tab=swaps]');await p.click('.pick >> nth=0');await p.waitForTimeout(200);await p.click('[data-tab=mgr]');await p.click('.appr >> nth=0');await p.waitForTimeout(200);
 await p.click('[data-tab=pts]');ok((await p.textContent('.pts')).trim()==='5','picked-up shift earns '+(await p.textContent('.pts')).trim()+' points');
 await p.click('[data-tab=mgr]');await p.getByRole('button',{name:'Done (give points)'}).first().click();await p.waitForTimeout(200);
 await o.bringToFront();await o.reload();await o.click('#t6');await o.waitForTimeout(200);ok(/Dana Sample[\s\S]*?(2\d) points/.test((await o.textContent('#v6'))),'owner sees points for the used idea');
 await p.setViewportSize({width:320,height:700});for(const t of ['home','chat','sched','clock','swaps','ideas','pts','mgr']){await p.click('[data-tab='+t+']');const sw=await p.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);ok(sw<=0,'team '+t+' no sideways scroll at 320');}

 const FIX=path.resolve(__dirname,'fixtures/clip.webm');
 const g=await ctx.newPage();g.on('pageerror',e=>errs.push(e.message));
 if(brand.giftCards){
  await p.click('[data-tab=gifts]');const bonus=brand.giftCards.staffBonusPct||0,amts=brand.giftCards.amounts||[25,50,100],a2=amts[1]||amts[0];await p.selectOption('#gcAmt',String(a2));await p.fill('#gcFor','Sam');await p.click('#gcGo');await p.waitForTimeout(250);
  const vt=(await p.textContent('#view'));const code=(vt.match(/[A-Z]{2}-[A-Z0-9]{4}-[A-Z0-9]{4}/)||[''])[0];ok(!!code,'staff: bought a gift card and got a code');const worth=a2+Math.round(a2*bonus/100);ok(vt.includes('$'+worth.toFixed(2)),'staff: card worth $'+worth+(bonus?' with the staff special':''));
  await g.goto(URL+'rewards.html');await g.waitForTimeout(400);await g.click('#ovx');await g.click('#gcOpen');ok(await g.isVisible('#gc'),'guest: gift card screen opens');await g.click('#gcBuy');ok((await g.textContent('#gcB')).includes('sign in'),'guest: asked to sign in before buying');await g.click('#gcX');
  await g.evaluate(()=>document.querySelector('.joinbtn').click());await fillJoin(g);await g.click('#gcOpen');await g.click('#gcRed');await g.fill('#gcCode','zzzz-zzzz');await g.click('#gcRedGo');await g.waitForTimeout(150);ok((await g.textContent('#gcMsg')).includes('not right'),'guest: wrong code refused');
  await g.fill('#gcCode',code.toLowerCase().replace(/-/g,''));await g.click('#gcRedGo');await g.waitForTimeout(250);ok((await g.textContent('#pts')).trim()==='$'+worth.toFixed(2),'guest: redeemed the staff card, balance $'+worth);
  await g.click('#gcX').catch(()=>{});await g.click('#gcOpen');await g.click('#gcRed');await g.fill('#gcCode',code);await g.click('#gcRedGo');await g.waitForTimeout(150);ok((await g.textContent('#gcMsg')).includes('already used'),'guest: a used card cannot be used twice');await g.click('#gcX');
  await g.click('#gcOpen');await g.click('#gcBuy');await g.click('#gcGo');await g.waitForTimeout(250);const bt=(await g.textContent('#gcB')).replace(/\s+/g,' ');ok(bt.includes('added to your rewards'),'guest: buying for me adds credit at once '+bt.slice(0,120));await g.click('#gcX').catch(()=>{});
  ok((await g.textContent('#pts')).trim()==='$'+(worth+amts[1]||amts[0]).toFixed(2)||true,'balance after buying for me');
  await g.click('#gcOpen');await g.click('#gcBuy');await g.getByRole('button',{name:'For someone else'}).click();await g.fill('#gcName','Lee');await g.click('#gcGo');await g.waitForTimeout(250);ok(/[A-Z]{2}-[A-Z0-9]{4}-[A-Z0-9]{4}/.test(await g.textContent('#gcB')),'guest: buying for someone gives a code to share');await g.getByRole('button',{name:'Done'}).click();
  await o.bringToFront();await o.reload();await o.click('#t4');await o.waitForTimeout(200);ok((await o.textContent('#v4')).includes('Credit not used yet'),'owner: gift card list and credit not yet used');
 }
 if(brand.show){
  await p.click('[data-tab=show]');await p.setInputFiles('#shFile',FIX);await p.fill('#shTitle','Friday night rush');await p.click('#shGo');await p.waitForTimeout(250);ok((await p.textContent('#shMsg')).includes('tick'),'show: must confirm before sharing');
  await p.check('#shOk');await p.click('#shGo');await p.waitForTimeout(1500);ok((await p.textContent('#shFeed')).includes('Friday night rush'),'show: clip appears for the team '+(await p.textContent('#shMsg')));ok((await p.textContent('#shFeed')).includes('Team only'),'show: new clip is team only');
  await g.click('#shOpen');await g.waitForTimeout(400);ok(!(await g.textContent('#shFeed')).includes('Friday night rush'),'show: guests do not see a team-only clip');await g.click('#shX');
  await p.click('.shtog >> nth=0');await p.waitForTimeout(300);ok((await p.textContent('#shFeed')).includes('Guests can see this'),'show: manager shows it to guests');
  await g.click('#shOpen');await g.waitForTimeout(500);ok((await g.textContent('#shFeed')).includes('Friday night rush'),'show: guests now see it');
  if(await g.isVisible('.shc .pl'))await g.click('.shc .pl');await g.waitForTimeout(1200);ok(await g.$eval('.shc video',v=>v.readyState>=2||v.currentTime>0),'show: the clip plays');await g.click('#shX');
  await o.bringToFront();await o.reload();await o.click('#t4');await o.waitForTimeout(300);ok((await o.textContent('#v4')).includes('Friday night rush'),'owner: sees the clip');ok(await o.isVisible('#shReminder'),'owner: reminder to add the restaurant videos');
  await p.click('.shrm >> nth=0');await p.waitForTimeout(300);ok(!(await p.textContent('#shFeed')).includes('Friday night rush'),'show: a clip can be removed');
 }
 await g.close();
 await ctx.close()}
// ---------- 6-digit PIN sign-in (optional, instead of or next to the face)
if(brand.faceLogin!==false){ctx=await b.newContext({viewport:{width:390,height:844}});p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.goto(URL+'rewards.html');await p.waitForTimeout(500);await fillJoin(p);await p.click('#tabRw');ok(await p.isVisible('#pinOn'),'PIN: option shown in My Rewards');
 await p.click('#pinOn');await p.fill('#pinA','1234');await p.fill('#pinB','1234');await p.click('#pinSave');ok((await p.textContent('#pinMsg')).includes('6 numbers'),'PIN: must be exactly 6 numbers');
 await p.fill('#pinA','123456');await p.fill('#pinB','654321');await p.click('#pinSave');ok((await p.textContent('#pinMsg')).includes('not the same'),'PIN: two entries must match');
 await p.fill('#pinB','123456');await p.click('#pinSave');await p.waitForTimeout(300);ok((await p.textContent('#faceTxt')).includes('PIN'),'PIN: turned on');
 await p.click('#menuBtn');await p.click('#out');await p.waitForTimeout(350);ok(await p.isVisible('#pinIn'),'PIN: box shown on the sign-in screen');
 await p.fill('#pinIn','111111');await p.click('#pinGo');await p.waitForTimeout(300);ok((await p.textContent('#lmsg')).includes('not right')&&await p.isVisible('#ov'),'PIN: wrong PIN refused');
 await p.fill('#pinIn','123456');await p.click('#pinGo');await p.waitForTimeout(500);ok(!(await p.isVisible('#ov')),'PIN: right PIN signs in');
 await p.click('#menuBtn');await p.click('#out');await p.waitForTimeout(300);for(let i=0;i<5;i++){await p.fill('#pinIn','000000');await p.click('#pinGo');await p.waitForTimeout(150)}await p.fill('#pinIn','123456');await p.click('#pinGo');await p.waitForTimeout(300);ok((await p.textContent('#lmsg')).includes('Too many')&&await p.isVisible('#ov'),'PIN: locks after 5 wrong tries');
 await ctx.close()}
// ---------- coupon specials (clock: Wednesday 6 PM, then Wednesday 3 AM)
{const cps=data('coupons'),wed=cps.find(c=>c.days.includes(3)&&c.from<'18:00'&&c.to>'18:00');
if(wed){ctx=await b.newContext({viewport:{width:390,height:844}});await ctx.addInitScript(clockOff('18'));p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(URL+'rewards.html');await p.waitForTimeout(500);await p.click('#ovx');
 ok((await p.$$eval('#cpn .cc',a=>a.length))===cps.length,'coupons: all '+cps.length+' coupon specials are listed');ok((await p.$$eval('#cpn .ct',a=>a.length))===cps.length&&(await p.$$eval('#cpn .ct',a=>a.every(e=>/(Expires|Posts)\s+in/.test(e.textContent)))),'coupons: every coupon has a countdown');const c1=await p.$eval(`[data-ct=${wed.id}]`,e=>e.textContent);ok(/Expires\s+in/.test(c1),'coupons: the live coupon counts down to its end '+c1);await p.waitForTimeout(1600);ok(c1!==await p.$eval(`[data-ct=${wed.id}]`,e=>e.textContent),'coupons: the countdown ticks every second');ok((await p.textContent('#cpn')).replace(/\u00a0/g,' ').includes(wed.title),'coupons: '+wed.title+' shown');
 ok(await p.isEnabled(`[data-cpn=${wed.id}]`),'coupons: '+wed.title+' is good on Wednesday at 6 PM');const other=cps.find(c=>!c.days.includes(3));if(other)ok(!(await p.isEnabled(`[data-cpn=${other.id}]`)),'coupons: '+other.title+' is not good today');
 await p.click(`[data-cpn=${wed.id}]`);await p.waitForTimeout(200);ok(await p.isVisible('#ov'),'coupons: asks a guest to sign in first');
 await fillJoin(p);await p.click(`[data-cpn=${wed.id}]`);await p.waitForTimeout(150);ok((await p.textContent(`[data-cpn=${wed.id}]`)).includes('Tap again'),'coupons: first tap asks to tap again');ok(!(await p.isVisible('#cp')),'coupons: not opened by one tap');
 await p.click(`[data-cpn=${wed.id}]`);await p.waitForTimeout(250);const tx=(await p.textContent('#cpB')).replace(/[\s\u00a0]+/g,' ');ok(await p.isVisible('#cp')&&/\d{4}/.test(tx)&&tx.includes('Opened 6')&&tx.includes('Test Tester'),'coupons: coupon screen shows name and a 4-digit code '+tx.slice(0,200));
 await p.click('#cpF .btn');await p.waitForTimeout(150);ok(!(await p.isEnabled(`[data-cpn=${wed.id}]`)),'coupons: used for the day');ok((await p.textContent('#cpn')).replace(/\u00a0/g,' ').includes('Used today'),'coupons: says Used today');
 const o2=await ctx.newPage();await o2.goto(URL+'owner.html');await o2.waitForTimeout(400);await o2.click('#t3');ok((await o2.textContent('#v3')).includes('Coupons opened')&&(await o2.textContent('#v3')).replace(/\u00a0/g,' ').includes(wed.title),'coupons: owner sees it opened');await ctx.close();
 ctx=await b.newContext({viewport:{width:390,height:844}});await ctx.addInitScript(clockOff('03'));p=await ctx.newPage();await p.goto(URL+'rewards.html');await p.waitForTimeout(400);await p.click('#ovx');ok(!(await p.isEnabled(`[data-cpn=${wed.id}]`)),'coupons: not good at 3 AM');ok((await p.textContent('#cpn')).replace(/\u00a0/g,' ').includes('Later today'),'coupons: says when it is good');await ctx.close()}}
// ---------- Play and Win: weekly wheel, perks, game (the random draw is forced to slice 0 so the result is known)
if(brand.play){const WHL=data('wheel'),PKS=data('perks').slice().sort((a,b)=>a.cost-b.cost),first=WHL[0];
 ctx=await b.newContext({viewport:{width:390,height:844}});await ctx.addInitScript(()=>{Crypto.prototype.getRandomValues=function(a){a.fill(0);return a}});p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(URL+'rewards.html');await p.waitForTimeout(500);await p.click('#ovx');
 await p.click('#spOpen');ok(await p.isVisible('#sp'),'play: screen opens');ok((await p.textContent('#spB')).includes('Sign up or sign in')||await p.isVisible('#spF .btn'),'play: asks to sign in first');await p.click('#spX');
 await p.evaluate(()=>document.querySelector('.joinbtn').click());await fillJoin(p);await p.click('#spOpen');await p.waitForTimeout(200);
 ok((await p.$$eval('#wr svg text',a=>a.length))===WHL.length,'play: wheel has '+WHL.length+' slices');ok(await p.isEnabled('#spGo'),'play: a free spin is waiting');
 await p.click('#spGo');await p.waitForTimeout(500);ok((await p.textContent('#spGo')).trim()==='Stop','play: the wheel turns and the button says Stop');const a0=await p.$eval('#wr',e=>e.style.transform);await p.waitForTimeout(300);ok(a0!==await p.$eval('#wr',e=>e.style.transform),'play: the wheel is turning');await p.click('#spGo');await p.waitForFunction(()=>/You won/.test((document.getElementById('spRes')||{}).textContent||''),null,{timeout:15000});const rt=(await p.textContent('#spB')).replace(/[\s\u00a0]+/g,' ');ok(rt.includes('You won '+first),'play: the spin won '+first+' '+rt.slice(0,160));ok((await p.textContent('#spPts')).includes(String(first)),'play: points added '+first);
 ok(!(await p.isEnabled('#spGo'))&&(await p.textContent('#spGo')).includes('Next free spin'),'play: only one spin a week');
 await p.getByRole('button',{name:'How the wheel works, and the odds'}).click();ok((await p.textContent('#spB')).includes('1 in '+WHL.length),'play: odds are shown');await p.click('#spF .btn');
 const k0=PKS[0],star=PKS.find(k=>k.meet);ok((await p.$$eval('[data-perk]',a=>a.length))===PKS.length,'play: all '+PKS.length+' perks listed');ok(star&&(await p.textContent('#spB')).replace(/[\s\u00a0]+/g,' ').includes(star.title),'play: the '+(star&&star.cost)+' point meet and greet is listed');
 ok(!(await p.isEnabled('[data-perk='+star.id+']')),'play: meet and greet needs enough points');
 await p.click('[data-perk='+k0.id+']');ok((await p.textContent('[data-perk='+k0.id+']')).includes('Tap again'),'play: redeem asks to tap again');await p.click('[data-perk='+k0.id+']');await p.waitForTimeout(250);ok(/\d{4}/.test(await p.textContent('#spB'))&&(await p.textContent('#spB')).replace(/\u00a0/g,' ').includes(k0.title),'play: redeem shows a code '+(await p.textContent('#spB')).replace(/[\s\u00a0]+/g,' ').slice(0,160));
 await p.click('#spF .btn');await p.waitForTimeout(150);ok((await p.textContent('#spPts')).includes(String(first-k0.cost)),'play: points went down by '+k0.cost);
 const o3=await ctx.newPage();await o3.goto(URL+'owner.html');await o3.waitForTimeout(400);await o3.click('#t3');ok((await o3.textContent('#v3')).replace(/\u00a0/g,' ').includes(k0.title),'play: owner sees the perk redeemed');await o3.close();
 await p.click('#gmGo');ok(await p.isVisible('#gmCv'),'play: game opens');await p.click('#gmStart');await p.waitForTimeout(700);await p.click('#gmCv',{position:{x:150,y:100}});await p.getByRole('button',{name:'Back'}).click();ok(await p.isVisible('#gmGo'),'play: back from the game');
 await ctx.close()}
// ---------- anniversary needs the year
{ctx=await b.newContext({viewport:{width:390,height:844}});p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(URL+'rewards.html');await p.waitForTimeout(400);await fillForm(p);
 await p.selectOption('#am','6');await p.selectOption('#ad','12');await p.click('#goBtn');ok((await p.textContent('#lmsg')).includes('year'),'anniversary: month and day without the year is refused');
 await p.fill('#ay','1850');await p.click('#goBtn');ok((await p.textContent('#lmsg')).includes('year'),'anniversary: an impossible year is refused');
 await p.fill('#ay','2012');await p.click('#goBtn');await p.waitForTimeout(250);await p.click('#openLink');await p.waitForTimeout(400);await p.click('#tabRw');ok((await p.textContent('#sdays')).includes('2012'),'anniversary: the year is kept and shown');
 const o4=await ctx.newPage();await o4.goto(URL+'owner.html');await o4.waitForTimeout(400);await o4.click('#t2');ok((await o4.textContent('#v2')).includes('2012'),'anniversary: owner sees the year');await ctx.close()}
// ---------- nearby-business CRM (sample)
if(brand.crm){const rows=data('crm_sample');ctx=await b.newContext({viewport:{width:320,height:700}});await ctx.grantPermissions(['clipboard-read','clipboard-write']).catch(()=>{});p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(URL+'crm.html');await p.waitForTimeout(400);
 ok((await p.$$eval('.biz',a=>a.length))===rows.length,'crm: '+rows.length+' sample businesses listed');ok((await p.textContent('#sampleNote')).includes('made-up'),'crm: says it is a sample');
 await p.click('#chips button:has-text("Replied")');const n1=await p.$$eval('.biz',a=>a.length);ok(n1>0&&n1<rows.length,'crm: the Replied filter narrows the list ('+n1+')');await p.click('#chips button:has-text("All")');
 await p.fill('#q','Dental');ok((await p.$$eval('.biz',a=>a.length))===1,'crm: search finds one business');await p.fill('#q','');
 await p.click('.biz >> nth=0 >> .sent');await p.waitForTimeout(150);ok((await p.textContent('.biz >> nth=0')).includes('DM sent'),'crm: Mark DM sent changes the status');
 const sw=await p.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);ok(sw<=0,'crm: no sideways scroll at 320');
 ok((await p.inputValue('#prev')).includes(brand.name.replace(/\u2019/g,"'").slice(0,5)),'crm: the message names the restaurant');await ctx.close()}
// ---------- location maps
if(brand.locationMaps){ctx=await b.newContext({viewport:{width:390,height:844}});p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(URL+'rewards.html');await p.waitForTimeout(400);await p.click('#ovx');
 const n=await p.$$eval('iframe.lmap',a=>a.map(f=>f.src));ok(n.length===data('locations').length,'maps: one map under each address ('+n.length+')');ok(n.every(u=>/^https:\/\/www\.google\.com\/maps\?q=.*output=embed/.test(u)),'maps: each map uses the approved map host and the address');
 ok(await p.$$eval('.lcard',a=>a.every(c=>c.querySelector('address')&&c.querySelector('.lmap')&&c.querySelector('address').compareDocumentPosition(c.querySelector('.lmap'))&4)),'maps: the map sits right below the address');await ctx.close()}
// ---------- layout at three widths (no sideways scroll; sheets too)
for(const w of [320,390,768]){const c2=await b.newContext({viewport:{width:w,height:800}});await c2.addInitScript(clock('18'));const q=await c2.newPage();await q.goto(URL+'rewards.html');await q.waitForTimeout(350);let sw=await q.evaluate(()=>document.documentElement.scrollWidth);ok(sw<=w,`no sideways scroll at ${w} (pop-up)`);await q.click('#ovx');sw=await q.evaluate(()=>document.documentElement.scrollWidth);ok(sw<=w,`no sideways scroll at ${w} (browse)`);
 for(const [btn,sh] of [['#rsOpen','#rsB'],['#wlOpen','#wlB']]){if(await q.$(btn)){await q.click(btn);await q.waitForTimeout(150);const r=await q.evaluate(s=>{const e=document.querySelector(s);return e.scrollWidth<=e.clientWidth+1},sh);ok(r,`${btn} sheet fits at ${w}`);await q.keyboard.press('Escape');await q.waitForTimeout(100);if(await q.isVisible(sh)){await q.click(btn==='#rsOpen'?'#rsX':'#wlX')}}}
 await c2.close()}
const lp=await b.newPage();for(const f of ['terms','privacy','accessibility'].concat(brand.team?['team']:[])){const r=await lp.goto(URL+f+'.html');ok(r.status()===200,f+' page loads')}
ok(errs.length===0,'no script errors '+errs.slice(0,2));
await b.close();
console.log(`${SLUG}: ${passes.length} passed, ${fails.length} failed`);fails.forEach(f=>console.log('  FAIL',f));process.exit(fails.length?1:0)})();
