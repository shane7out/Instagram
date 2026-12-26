// Las Vegas Restaurant Rewards platform demo: join, wallet, use credit, directory, phone widths.
// Run with the site served: node tests/lvrr.js http://127.0.0.1:8796/lv-restaurant-rewards-demo/
const { chromium } = require('playwright');
const base = process.argv[2] || 'http://127.0.0.1:8796/lv-restaurant-rewards-demo/';
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };
const joinFill = async (p, first) => { await p.fill('#nm', first); await p.fill('#ln', 'Tester'); await p.fill('#em', 't@example.com'); await p.fill('#ph', '(555) 010-0199'); await p.fill('#a1', '1 Test St'); await p.fill('#a2', 'Las Vegas'); await p.fill('#a3', 'NV'); await p.fill('#a4', '89101'); await p.selectOption('#bm', '6'); await p.selectOption('#bdd', '12'); await p.fill('#by', '1990'); };
(async () => {
  const br = await chromium.launch();
  for (const w of [320, 360, 390, 430]) {
    const ctx = await br.newContext({ viewport: { width: w, height: 800 }, deviceScaleFactor: 1 });
    const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.goto(base); await p.waitForSelector('h1');
    ok(await p.$eval('#join', e => !e.hidden), w + ' join form shown first');
    ok(await p.$eval('#wallet', e => e.hidden), w + ' wallet hidden before join');
    ok((await p.$$('#list .card')).length === 10, w + ' ten businesses listed (two open, eight invited)');
    ok(await p.$eval('#list', e => /Johnny Mac/.test(e.textContent) && /Vanilla Rice/.test(e.textContent) && /Gift card only/.test(e.textContent) && /Panevino/.test(e.textContent) && /Invited/.test(e.textContent)), w + ' names and example label');
    ok(await p.$eval('#sponsor a', a => /#contact/.test(a.getAttribute('href'))) && /sponsor/i.test(await p.textContent('#sponsor')), w + ' the page asks sponsors to contact us');
    // validation
    await p.click('#jf .btn'); ok(/first name/.test(await p.textContent('#je')), w + ' asks for the first name');
    await joinFill(p, 'Lisa'); await p.fill('#by', '2015'); await p.click('#jf .btn'); ok(/18 or older/.test(await p.textContent('#je')), w + ' refuses under 18');
    await p.fill('#by', '1990'); await p.click('#jf .btn'); ok(/tick the box/.test(await p.textContent('#je')), w + ' asks for the agreement');
    ok(!(await p.$('#jc2')) && !/Key Technologies marketing|news and offers/.test(await p.textContent('#join')), w + ' no marketing sign-up on the join form');
    await p.check('#cagree'); await p.click('#jf .btn');
    ok(await p.$eval('#wallet', e => !e.hidden), w + ' wallet shown after join');
    ok((await p.textContent('#tot')) === '$10.00', w + ' starts with $10.00 ($5 gift card at each of two businesses): ' + await p.textContent('#tot'));
    ok((await p.$$('#credits .gflip')).length === 10, w + ' ten gift cards: two open, eight not open yet');
    // use credit
    await p.fill('#ub', '1.25'); await p.click('#ugo');
    ok((await p.textContent('#tot')) === '$8.75', w + ' total after using $1.25: ' + await p.textContent('#tot'));
    await p.fill('#ub', '10'); await p.click('#ugo');
    ok((await p.textContent('#tot')) === '$5.00', w + ' Johnny Mac card used up, Vanilla Rice card left');
    await p.fill('#ub', '5'); await p.click('#ugo'); ok(/no credit left/.test(await p.textContent('#ue')), w + ' says when credit is gone');
    ok((await p.$$('#act li')).length === 3, w + ' activity list');
    // reload keeps it
    await p.reload(); await p.waitForSelector('#wallet:not([hidden])'); ok((await p.textContent('#uname')) === 'Your name here', w + ' remembers the guest');
    // restaurant credit read from the restaurant app's own storage
    await p.evaluate(() => localStorage.setItem('jm_rewards_demo_v8', JSON.stringify({ on: true, pts: 450 })));
    await p.reload(); await p.waitForSelector('#wallet:not([hidden])');
    ok((await p.textContent('#tot')) === '$9.50', w + ' adds restaurant credit: ' + await p.textContent('#tot'));
    // universal card, gift card redeem, expiry, search
    await p.evaluate(() => { localStorage.removeItem('jm_rewards_demo_v8'); localStorage.removeItem('lvrr_demo_v1'); });
    await p.reload(); await joinFill(p, 'Lisa'); await p.check('#cagree'); await p.click('#jf .btn');
    ok(/Your name here/.test(await p.textContent('#ucard')) && /member since/i.test(await p.textContent('#ucard')), w + ' universal card says Your name here until the guest types a name');
    ok(/Expires\s*(January|February|March|April|May|June|July|August|September|October|November|December) \d{4}/.test(await p.textContent('.gcard')), w + ' gift card shows the expiry month and year');
    ok((await p.$$eval('.gflip .front', a => a.every(n => /Expires\s*[A-Z][a-z]+ \d{4}/.test(n.textContent)))), w + ' every card shows its expiry month and year');
    ok(!!(await p.$('.gflip .front .gnm')) && /Your name here/.test(await p.textContent('.gflip .front .gnm')), w + ' every card has the Your name here line');
    ok(!(await p.$$eval('.gflip .front', a => a.some(n => /soon/i.test(n.textContent)))), w + ' no soon label on the front of the cards');
    const ids0 = async () => p.$$eval('#credits .gwrap', a => a.map(n => n.getAttribute('data-r')));
    const expMap = await p.evaluate(() => JSON.parse(localStorage.getItem('lvrr_demo_v1')).exp);
    const byExp = Object.keys(expMap).sort((a, b) => expMap[a] - expMap[b]);
    ok(JSON.stringify(await ids0()) === JSON.stringify(byExp), w + ' cards start with the soonest to expire on top');
    await p.click('#uname'); await p.fill('.unin', 'Sam Test'); await p.keyboard.press('Enter'); await p.waitForTimeout(300);
    ok((await p.$$eval('.gflip .front .gnm', a => a.every(n => n.textContent === 'Sam Test'))) && (await p.textContent('#uname')) === 'Sam Test', w + ' typing the name once puts it on every card');
    await p.click('.gflip .front .gnm'); await p.fill('.gnmin', 'Pat'); await p.keyboard.press('Enter'); await p.waitForTimeout(300);
    ok((await p.$$eval('.gflip .front .gnm', a => a.every(n => n.textContent === 'Pat'))) && !(await p.$eval('.gflip', e => e.classList.contains('flipped'))), w + ' the name can be changed on any card without flipping it');
    await p.selectOption('#sortSel', 'name'); await p.waitForTimeout(600);
    ok((await ids0())[0] === 'aspire-coffee', w + ' choosing name puts A first');
    await p.selectOption('#sortSel', 'soon'); await p.waitForTimeout(600);
    const o1 = await ids0();
    await p.click('#credits .gwrap:nth-of-type(2) [data-move=up]'); await p.waitForTimeout(700);
    const o2 = await ids0(); ok(o2[0] === o1[1] && o2[1] === o1[0] && (await p.$eval('#sortSel', e => e.value)) === 'mine', w + ' Move up slides a card up and keeps it');
    await p.reload(); await p.waitForSelector('#wallet:not([hidden])'); await p.waitForTimeout(400);
    ok(JSON.stringify(await ids0()) === JSON.stringify(o2), w + ' the order you chose stays after you come back');
    await p.selectOption('#sortSel', 'soon'); await p.waitForTimeout(500);
    const exps = await p.evaluate(() => Object.values(JSON.parse(localStorage.getItem('lvrr_demo_v1')).exp).sort((a, b) => a - b));
    let gap = 1e18; for (let k = 1; k < exps.length; k++) gap = Math.min(gap, exps[k] - exps[k - 1]);
    ok(exps.length >= 10 && gap >= 864e5 - 5, w + ' every business expires on a different day, at least a day apart (' + exps.length + ' cards, smallest gap ' + Math.round(gap / 36e5) + ' hours)');
    await p.click('.gflip[data-r=johnnymacs] .ga'); await p.waitForTimeout(700);
    ok(await p.$eval('.gflip[data-r=johnnymacs]', e => e.classList.contains('flipped')) && !!(await p.$('.gwrap[data-r=johnnymacs] canvas')), w + ' tapping the card turns it over to a scratch panel');
    ok((await p.textContent('#tot')) === '$10.00', w + ' nothing is used until the card is scratched');
    ok(!(await p.$('[data-redeem]')), w + ' there is no Redeem button');
    const cb = await (await p.$('.gwrap[data-r=johnnymacs] canvas')).boundingBox();
    await p.mouse.move(cb.x + 5, cb.y + 10); await p.mouse.down();
    for (let k = 0; k < 4; k++) { await p.mouse.move(cb.x + cb.width - 5, cb.y + 8 + k * 12, { steps: 14 }); await p.mouse.move(cb.x + 5, cb.y + 14 + k * 12, { steps: 14 }); }
    await p.mouse.up(); await p.waitForTimeout(800);
    ok(/^\d{6}$/.test((await p.textContent('.gwrap[data-r=johnnymacs] .scode')).trim()), w + ' scratching reveals a 6 digit code');
    ok(!(await p.$('.gwrap[data-r=johnnymacs] canvas')) && (await p.textContent('#tot')) === '$5.50', w + ' a scratched card cannot be opened again; the total drops by the card and gains 10% on the Wild Key');
    ok(/Wild Key \$0\.50/.test(await p.textContent('#ucard')) && /Wild Key/.test(await p.textContent('#credits')), w + ' opening a card earns $0.50 on the Wild Key (a master key card appears)');
    await p.reload(); await p.waitForSelector('#wallet:not([hidden])'); ok(!(await p.$('.gwrap[data-r=johnnymacs] canvas')) && /^\d{6}$/.test((await p.textContent('.gwrap[data-r=johnnymacs] .scode')).trim()), w + ' an opened card stays opened after a reload');
    await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('lvrr_demo_v1')); s.done = {}; s.credits.johnnymacs = 200; s.exp.johnnymacs = Date.now() - 1000; localStorage.setItem('lvrr_demo_v1', JSON.stringify(s)); });
    await p.reload(); await p.waitForSelector('#wallet:not([hidden])');
    ok(/Expired/.test(await p.textContent('.gcard')) && !(await p.$('.gwrap[data-r=johnnymacs] canvas')) && (await p.textContent('#tot')) === '$5.50', w + ' an expired card cannot be used');
    await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('lvrr_demo_v1')); s.credits.johnnymacs = 500; s.exp.johnnymacs = Date.now() + 100 * 864e5; s.done = {}; localStorage.setItem('lvrr_demo_v1', JSON.stringify(s)); });
    await p.reload(); await p.waitForSelector('#wallet:not([hidden])');
    ok(/\$5\.00/.test(await p.textContent('.gflip[data-r=johnnymacs] .front')), w + ' the Johnny Mac card is worth $5.00');
    ok(!(await p.$eval('.gflip[data-r=johnnymacs]', e => e.classList.contains('flipped'))), w + ' cards start face up');
    await p.click('.gflip[data-r=johnnymacs] .ga'); await p.waitForTimeout(700);
    ok(await p.$eval('.gflip[data-r=johnnymacs]', e => e.classList.contains('flipped')), w + ' tapping a card flips it');
    const back = await p.textContent('.gflip[data-r=johnnymacs] .back');
    ok(/842 S Boulder Hwy/.test(back) && /No cash value/.test(back) && /expires/i.test(back), w + ' the back shows the address, rules and expiry');
    ok(await p.$eval('.gflip[data-r=johnnymacs] .back a', a => /johnnymacswings\.com/.test(a.href)), w + ' the back links to the website');
    await p.click('.gflip[data-r=johnnymacs] [data-unflip]'); await p.waitForTimeout(700);
    ok(!(await p.$eval('.gflip[data-r=johnnymacs]', e => e.classList.contains('flipped'))), w + ' Back to the card flips it again');
        ok(/842 S Boulder Hwy/.test(await p.textContent('#list')) && !!(await p.$('#list a[href*="johnnymacswings"]')) && !!(await p.$('#list .yth img')), w + ' the directory shows the picture, address and website');
    await p.click('#list [data-map=johnnymacs]'); ok(await p.$eval('#list .ymapw iframe', f => /google\.com\/maps\?q=842/.test(f.src)), w + ' See on the map opens a zoomable map of the address');
    await p.fill('#fq', 'poke'); ok(/on Yelp/.test(await p.textContent('#list')) && !!(await p.$('#list .ylog')) && !!(await p.$('#list a[href*="yelp"]')) && /4\.7/.test(await p.textContent('#list .ystars').then(()=>p.$eval('#list .ystars', e => e.getAttribute('aria-label')))), w + ' the Yelp rating is clearly labelled as coming from Yelp, with a link');
    ok(await p.$eval('#list .yini', e => !/(243|201|75)/.test(getComputedStyle(e).backgroundImage.replace(/\s/g,'')) && !/f3c94b|fff3ae/i.test(getComputedStyle(e).backgroundImage)), w + ' no gold on the restaurant rows, gold stays on the cards');
    await p.fill('#fq', 'vito'); ok((await p.$$('#list .card')).length === 1 && /Vito/.test(await p.textContent('#list')), w + ' search by name');
    await p.fill('#fq', '89015'); ok((await p.$$('#list .card')).length === 1 && /Johnny/.test(await p.textContent('#list')), w + ' search by zip code');
    await p.fill('#fq', 'zzzz'); ok(/No restaurants match/.test(await p.textContent('#list')), w + ' search with no match says so');
    await p.fill('#fq', ''); ok((await p.$$('#list .card')).length === 10, w + ' clearing the search brings every business back');
    await p.context().grantPermissions(['geolocation']); await p.context().setGeolocation({ latitude: 36.0267, longitude: -114.9649 }); await p.fill('#fq', ''); await p.selectOption('#fr', '5'); await p.click('#fwhere'); await p.waitForTimeout(600);
    ok(/About 0(\.\d)? miles/.test(await p.textContent('#list')) && /Johnny/.test(await p.textContent('#list')), w + ' standing at Johnny Mac\'s shows it about 0 miles away');
    ok(!/Aspire/.test(await p.textContent('#list')) && !/Panevino/.test(await p.textContent('#list')), w + ' the 5 mile filter hides places that are far away');
    await p.selectOption('#fr', '0'); await p.waitForTimeout(200);
    await p.context().grantPermissions(['geolocation']); await p.context().setGeolocation({ latitude: 36.1, longitude: -115.1 });
    await p.click('#fwhere'); await p.waitForTimeout(500); ok(/Using (where|your location)/.test(await p.textContent('#fmsg')), w + ' use where I am works');
    ok(!(await p.$eval('body', e => e.classList.contains('lbrand'))), w + ' cards start in the gold look');
    await p.click('#look'); ok(await p.$eval('body', e => e.classList.contains('lbrand')) && !!(await p.$('.gcard.brandc')), w + ' the look switches to each business brand');
    await p.click('#look'); ok(!(await p.$eval('body', e => e.classList.contains('lbrand'))), w + ' and back to gold');
    // layout
    const m = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth,
      small: [...document.querySelectorAll('main button,main a.btn,main input,main select')].filter(e => e.offsetParent && (e.getBoundingClientRect().height < 40) && e.type !== 'checkbox').map(e => e.id || e.className),
      caps: [...document.querySelectorAll('main *')].filter(e => getComputedStyle(e).textTransform === 'uppercase').length,
      pill: [...document.querySelectorAll('main *')].filter(e => e.tagName !== 'IMG' && !e.classList.contains('ic') && parseFloat(getComputedStyle(e).borderTopLeftRadius) >= 40 && e.getBoundingClientRect().width > 60).length,
      bad: /\b(sell|sold|problem|frustration|free|claude)\b/i.test(document.body.innerText) }));
    ok(m.sw <= m.cw, w + ' no sideways scroll ' + m.sw + '/' + m.cw);
    ok(!m.small.length, w + ' tap targets: ' + m.small.join(','));
    ok(m.caps === 0, w + ' no uppercase text'); ok(m.pill === 0, w + ' no pill shapes'); ok(!m.bad, w + ' banned words');
    // one or two words alone on a line in paragraphs
    const lone = await p.evaluate(() => { const out = []; document.querySelectorAll('p.sub,p.fine,p.dek,.rest p,.here,.row .w').forEach(n => {
      const t = n.firstChild && n.firstChild.nodeType === 3 ? n.firstChild : null; if (!t || !n.getClientRects().length) return;
      const r = document.createRange(); r.selectNodeContents(n); const rs = [...r.getClientRects()]; if (rs.length < 2) return;
      const ys = [...new Set(rs.map(x => Math.round(x.top)))].sort((a, b) => a - b); const last = rs.filter(x => Math.round(x.top) === ys[ys.length - 1]);
      const lw = last.reduce((a, x) => a + x.width, 0); if (lw < n.getBoundingClientRect().width * 0.14) out.push(n.textContent.slice(-40)); }); return out; });
    ok(!lone.length, w + ' short last lines: ' + lone.join(' | '));
    ok(!errs.length, w + ' no script errors ' + errs.join(';'));
    if (w === 390) await p.screenshot({ path: process.env.SHOT || '/tmp/lvrr_390.png', fullPage: true });
    await ctx.close();
  }
  await br.close();
  console.log('lvrr: ' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
})();
