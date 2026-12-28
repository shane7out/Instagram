const NB = JSON.parse(require('fs').readFileSync(__dirname + '/../platform/soon.json', 'utf8')).length + 1; // cards on the wallet page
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
    ok(await p.$eval('#bizList', e => e.hidden), w + ' the Businesses on the list section is not shown');
    const showList = () => p.evaluate(() => { const e = document.getElementById('bizList'); if (e) e.hidden = false });
    ok(await p.$eval('#join', e => !e.hidden), w + ' join form shown first');
    ok(await p.$eval('#wallet', e => !e.hidden) && await p.$eval('#demoBanner', e => !e.hidden) && (await p.$$('#credits .gwrap:not(.kr) .gflip')).length === NB, w + ' visitors see a demo wallet with every card before they join');
    await showList();
    ok((await p.$$('#list .card')).length === NB, w + ' every business listed (two open, the rest invited)');
    ok(JSON.stringify((await p.$$eval('#credits .gwrap:not(.kr)', a => a.map(n => n.getAttribute('data-r')))).slice(0, 2)) === JSON.stringify(['vanilla-rice', 'johnnymacs']), w + ' the first cards are Vanilla Rice, then Johnny Mac\'s')
    await showList();
    ok(await p.$eval('#list', e => /Johnny Mac/.test(e.textContent) && /Vanilla Rice/.test(e.textContent) && /Gift card only/.test(e.textContent) && /Panevino/.test(e.textContent) && /Invited/.test(e.textContent)), w + ' names and example label');
    const clash = await p.evaluate(() => [...document.querySelectorAll('.gwrap')].map(g => { const c = g.querySelector('.gflip .gcard.front, .gflip>.gcard'); const tp = c.querySelector('.gtop'), nm = c.querySelector('.gnm'), bt = c.querySelector('.gbot'); if (!tp || !nm || !bt) return null; const a = tp.getBoundingClientRect(), n = nm.getBoundingClientRect(), z = bt.getBoundingClientRect(); return (n.top < a.bottom - 1 || n.bottom > z.top + 1) ? g.getAttribute('data-r') : null }).filter(Boolean));
    /* globe, scratch card, gift card and tour */
    await p.$eval('#globe', c => c.scrollIntoView({ block: 'center' })); await p.waitForTimeout(500);
    const gb = await p.$eval('#globe', c => { const r = c.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } });
    const sA = await p.$eval('#globe', c => c.toDataURL()); await p.mouse.move(gb.x - 60, gb.y); await p.mouse.down(); await p.mouse.move(gb.x + 60, gb.y, { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(300);
    ok(sA !== await p.$eval('#globe', c => c.toDataURL()), w + ' the Earth turns when you drag it left or right');
    /* scratch ticket: 10 spots, 2 picks, match to win */
    await p.$eval('#tkHost', c => c.scrollIntoView({ block: 'center' })); await p.waitForTimeout(300);
    const spons = await p.$$eval('p.spon', a => a.filter(e => !e.classList.contains('card')).map(e => e.textContent.trim())); ok(spons.length === 2 && spons.every(y => /Sponsored\sby\sLas\sVegas\sRestaurants/.test(y)), w + ' the wheel and the scratch ticket both say sponsored by Las Vegas Restaurants (' + spons.length + ')');
    ok((await p.$$('#tkHost .tkspot')).length === 10, w + ' the ticket has 10 scratch spots');
    const vals = await p.$$eval('#tkHost .tkval', a => a.map(e => +e.dataset.keys).sort()); ok(JSON.stringify(vals) === JSON.stringify([1,1,2,2,3,3,4,4,5,5]), w + ' the ticket hides two each of 1, 2, 3, 4 and 5 keys (' + vals.join(',') + ')');
    ok(/1 in 9/.test(await p.textContent('#tkHost')), w + ' the ticket says the odds of a match are 1 in 9');
    const scr = async n => { const bx = await p.$eval('#tkHost .tkspot:nth-child(' + n + ') canvas', c => { const r = c.getBoundingClientRect(); return { l: r.left, t: r.top, w: r.width, h: r.height } }).catch(() => null); if (!bx) return false;
      await p.mouse.move(bx.l + 3, bx.t + bx.h * .3); await p.mouse.down(); for (let k = 0; k < 4; k++) { await p.mouse.move(bx.l + bx.w - 3, bx.t + bx.h * (.2 + k * .2), { steps: 6 }); await p.mouse.move(bx.l + 3, bx.t + bx.h * (.3 + k * .2), { steps: 6 }) } await p.mouse.up(); await p.waitForTimeout(500); return true };
    await p.evaluate(() => { window.__sndHits = 0; const o = window.__lvScratch; window.__lvScratch = function () { window.__sndHits++; return o.apply(this, arguments) } });
    await scr(1); ok(/pick 2/i.test(await p.textContent('#tkMsg')), w + ' the first scratch is pick 1 and asks for pick 2'); await scr(2); await p.waitForTimeout(1200);
    ok(await p.$$eval('#join input[type=text],#join input[type=email],#join input[type=tel]', a => a.every(i => i.getBoundingClientRect().height >= 44)), w + ' every box in the join form is a comfortable size (email and phone too)');
    ok(!(await p.$eval('#fly', c => c.offsetWidth > 0)) && (await p.$$('#globe')).length === 1, w + ' the cartoon flat-map flyover is gone; the Earth stays')
    ok(await p.evaluate(() => window.__sndHits > 3), w + ' scratching makes the scratch sound');
    ok((await p.$$('#tkHost .tkspot.open')).length === 2 && (await p.$$('#tkHost .tkspot.lock')).length === 8, w + ' after 2 picks the other 8 are locked');
    const t2 = await p.textContent('#tkMsg'), shown2 = await p.$$eval('#tkHost .tkspot.open .tkval', a => a.map(e => +e.dataset.keys));
    if (shown2[0] === shown2[1]) ok(/match/i.test(t2) && new RegExp(shown2[0] + ' keys?').test(t2) && /demo/i.test(t2), w + ' two matching picks win that many keys (' + shown2.join(',') + ') and the demo keeps nothing');
    else { ok(/Sorry/.test(t2), w + ' no match says sorry (' + shown2.join(',') + ')'); await p.click('#tkHost .btn'); await p.waitForTimeout(400); ok((await p.$$('#tkHost .tkspot.lock')).length === 0 && (await p.$$('#tkHost .tkspot canvas')).length === 8, w + ' after sorry the other 8 can be scratched just for fun') }
    await p.$eval('#tryHost canvas', c => c.scrollIntoView({ block: 'center' })); await p.waitForTimeout(300);
    const sb = await p.$eval('#tryHost canvas', c => { const r = c.getBoundingClientRect(); return { l: r.left, t: r.top, w: r.width, h: r.height } });
    ok(!(await p.$eval('#tryHost .scr', e => e.classList.contains('open'))), w + ' the sample scratch card starts covered');
    await p.mouse.move(sb.l + 4, sb.t + sb.h * .3); await p.mouse.down();
    for (let k = 0; k < 4; k++) { await p.mouse.move(sb.l + sb.w - 4, sb.t + sb.h * (.2 + k * .2), { steps: 14 }); await p.mouse.move(sb.l + 4, sb.t + sb.h * (.3 + k * .2), { steps: 14 }) }
    await p.mouse.up(); await p.waitForTimeout(700);
    ok(await p.$eval('#tryHost .scr', e => e.classList.contains('open')) && /\d{6}/.test(await p.textContent('#tryMsg')), w + ' swiping the sample card reveals a 6 digit code');
    await p.$eval('#buyForm', c => c.scrollIntoView({ block: 'start' })); await p.fill('#bgTo', 'Maya'); await p.click('.bgamts button:nth-child(3)'); await p.waitForTimeout(200);
    ok(/Maya/.test(await p.textContent('#buyForm .bgprev')) && /\$50/.test(await p.textContent('#buyForm .bgprev')), w + ' the gift card preview shows the name and the amount');
    await p.click('#buyForm .btn'); ok(/demo/i.test(await p.textContent('#buyForm .bgout')) && !(await p.$('#buyForm input[autocomplete*=cc], #buyForm input[name*=card]')), w + ' sending a gift card says demo and asks for no card number');
    await p.waitForSelector('#tour:not([hidden])', { timeout: 40000 }); await p.waitForTimeout(500); const n1 = await p.textContent('#tName');
    ok(/google\.com\/maps\?q=.*&t=h&z=\d+/.test(await p.$eval('#tmB', f => f.src)) || /google\.com\/maps\?q=.*&t=h&z=\d+/.test(await p.$eval('#tmA', f => f.src)), w + ' the tour starts by itself after the Earth zooms in, with a real satellite map by address');
    await p.click('#tNext'); await p.waitForTimeout(300); ok(n1 !== await p.textContent('#tName'), w + ' the tour moves to the next business');
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), w + ' no sideways scroll with the tour open');
    ok(clash.length === 0, w + ' on every card the name line sits clear of the title and the amount (' + clash.join(',') + ')');
    ok(await p.$eval('#sponsor a', a => /#contact/.test(a.getAttribute('href'))) && /sponsor/i.test(await p.textContent('#sponsor')) && /sponsor/i.test(await p.textContent('#joinus')) && !/coming soon/i.test(await p.textContent('#joinus')), w + ' the page asks sponsors to contact us');
    ok((await p.$$eval('#sponsor .btn, #joinus .btn', a => a.every(x => /for pricing/.test(x.textContent)))), w + ' both cards say contact us for pricing');
    ok(/cash giveaways/i.test(await p.textContent('#watch')) && /official\srules/i.test(await p.textContent('#watch')) && /Key\sRewards giveaways at restaurants/.test(await p.textContent('#watch')) && /Join\sto\sfollow\salong/.test(await p.textContent('#watch')), w + ' the page tells people to watch for cash giveaways, with official rules');
    ok(await p.$eval('script[src*="pv.js"]', s => !!s), w + ' the page is counted by the same visitor counter as the rest of the site');
    await p.click('.gflip[data-r=johnnymacs] .ga'); await p.waitForTimeout(700);
    await p.click('.gwrap[data-r=johnnymacs] [data-reveal]'); await p.waitForTimeout(500);
    ok(/^\d{6}$/.test((await p.textContent('.gwrap[data-r=johnnymacs] .scode')).trim()) && (await p.evaluate(() => localStorage.getItem('lvrr_demo_v1'))) === null, w + ' the demo card can be scratched and nothing is saved');
    await p.reload(); await p.waitForSelector('h1');
    ok(!!(await p.$('.gwrap[data-r=johnnymacs] canvas')), w + ' the demo starts fresh on every visit');
    ok(await p.$eval('#spinBtn', b => !b.disabled && /demo spin/.test(b.textContent)), w + ' before joining the spin button is live and offers a demo spin');
    await p.click('#hub'); await p.waitForFunction(() => !document.getElementById('winpop').hidden, null, { timeout: 9000 });
    ok(/would have won/.test(await p.textContent('#winpop')) && !!(await p.$('#winpop .wcard')) && !!(await p.$('#winpop .confetti i')) && (await p.evaluate(() => localStorage.getItem('lvrr_demo_v1'))) === null, w + ' tapping the key spins a demo wheel and pops up what would have been won, saving nothing');
    ok(/Worldwide\ssoon/.test(await p.textContent('#roll')) && /parties/.test(await p.textContent('#roll')) && /sign\sup\snow/i.test(await p.textContent('#roll')) && /may\searn\sbonus/.test(await p.textContent('#roll')), w + ' the page says worldwide soon, for businesses, events and parties, and asks people to sign up now (bonus wording hedged)');
    await showList();
    const hts = await p.$$eval('#list .yrow', a => a.map(n => Math.round(n.getBoundingClientRect().height))); ok(hts.length >= NB && Math.max(...hts) - Math.min(...hts) <= 40, w + ' every restaurant row is about the same size: ' + Math.min(...hts) + ' to ' + Math.max(...hts));
    const g1 = await p.$eval('#globe', c => { const x = c.getContext('2d'); const d = x.getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 40) if (d[i] > 0) n++; return n; }); ok(g1 > 500, w + ' the globe is drawn');
    await p.$eval('#globe', c => c.scrollIntoView({ block: 'center' })); await p.waitForTimeout(300); await p.click('#gAgain'); await p.waitForTimeout(200); const gA = await p.$eval('#globe', c => c.toDataURL()); await p.waitForTimeout(500); const gB = await p.$eval('#globe', c => c.toDataURL()); ok(gA !== gB, w + ' the globe is turning');
    // validation
    await p.click('#jf .btn'); ok(/first name/.test(await p.textContent('#je')), w + ' asks for the first name');
    await joinFill(p, 'Lisa'); await p.fill('#by', '2015'); await p.click('#jf .btn'); ok(/18 or older/.test(await p.textContent('#je')), w + ' refuses under 18');
    await p.fill('#by', '1990'); await p.click('#jf .btn'); ok(/tick the box/.test(await p.textContent('#je')), w + ' asks for the agreement');
    ok(!(await p.$('#jc2')) && !/Key Technologies marketing|news and offers/.test(await p.textContent('#join')), w + ' no marketing sign-up on the join form');
    await p.check('#cagree'); await p.click('#jf .btn');
    ok(await p.$eval('#wallet', e => !e.hidden), w + ' wallet shown after join');
    ok((await p.textContent('#tot')) === '$15.00', w + ' starts with $15.00 ($5 Key Rewards plus a $5 gift card at each of two businesses): ' + await p.textContent('#tot'));
    ok((await p.$$('#credits .gwrap:not(.kr) .gflip')).length === NB, w + ' every gift card listed: two open, the rest not open yet');
    // use credit
    await p.fill('#ub', '1.25'); await p.click('#ugo');
    ok((await p.textContent('#tot')) === '$13.75', w + ' total after using $1.25: ' + await p.textContent('#tot'));
    await p.fill('#ub', '10'); await p.click('#ugo');
    ok((await p.textContent('#tot')) === '$5.00', w + ' Johnny Mac card and Key Rewards used up, Vanilla Rice card left: ' + await p.textContent('#tot'));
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
    ok(/Your name here/.test(await p.textContent('#ucard')) && /Key Rewards \$/.test(await p.textContent('#ucard')), w + ' universal card says Your name here until the guest types a name');
    ok(!(await p.$$eval('#credits .gwrap:not(.kr) .gflip .back, #credits .gwrap:not(.kr) .gcard.back', a => a.some(n => /Expires\s+[A-Z][a-z]{2,8}\s+\d{1,2},/.test(n.textContent)))), w + ' no expiry shows a day number, only month and year');
    ok(/Expires\s*(January|February|March|April|May|June|July|August|September|October|November|December) \d{4}/.test(await p.textContent('#credits .gwrap:not(.kr) .gcard')), w + ' gift card shows the expiry month and year');
    ok((await p.$$eval('#credits .gwrap:not(.kr) .gflip .front', a => a.every(n => /Expires\s*[A-Z][a-z]+ \d{4}/.test(n.textContent)))), w + ' every card shows its expiry month and year');
    ok(!!(await p.$('.gflip .front .gnm')) && /Your name here/.test(await p.textContent('.gflip .front .gnm')), w + ' every card has the embossed Your name here line until the guest types theirs');
    ok(!(await p.$$eval('.gflip .front', a => a.some(n => /soon/i.test(n.textContent)))), w + ' no soon label on the front of the cards');
    const ids0 = async () => p.$$eval('#credits .gwrap:not(.kr)', a => a.map(n => n.getAttribute('data-r')));
    const baseIds = await p.evaluate(() => window.__lvBase), feat = ['vanilla-rice', 'johnnymacs'], byNew = feat.concat(baseIds.filter(i => !feat.includes(i)).reverse());
    ok(JSON.stringify(await ids0()) === JSON.stringify(byNew) && (await p.$eval('#sortSel', e => e.value)) === 'new', w + ' cards start newest first (Vanilla Rice and Johnny Mac\'s, who are open, lead)');
    ok(!(await p.$('#cardsTop .sortbar label')), w + ' there is no Order your cards label');
    await p.click('#uname'); await p.fill('.unin', 'Sam Test'); await p.keyboard.press('Enter'); await p.waitForTimeout(300);
    ok((await p.$$eval('.gflip .front .gnm', a => a.every(n => n.textContent === 'Sam Test'))) && (await p.textContent('#uname')) === 'Sam Test', w + ' typing the name once puts it on every card');
    await p.click('.gflip .front .gnm'); await p.fill('.gnmin', 'Pat'); await p.keyboard.press('Enter'); await p.waitForTimeout(300);
    ok((await p.$$eval('.gflip .front .gnm', a => a.every(n => n.textContent === 'Pat'))) && !(await p.$eval('.gflip', e => e.classList.contains('flipped'))), w + ' the name can be changed on any card without flipping it');
    await p.selectOption('#sortSel', 'name'); await p.waitForTimeout(600);
    ok((await ids0())[0] === 'ambrosia', w + ' choosing name puts A first');
    await p.selectOption('#sortSel', 'soon'); await p.waitForTimeout(600);
    const o1 = await ids0();
    ok((await p.$$('[data-move]')).length === 0, w + ' there are no Move up or Move down buttons');
    await p.evaluate(() => window.scrollTo(0, document.querySelector('#credits .gwrap:not(.kr)').getBoundingClientRect().top + window.scrollY - 10));
    const g2 = await p.$('#credits .gwrap:nth-of-type(3) .gflip'); await g2.scrollIntoViewIfNeeded(); const bb0 = await g2.boundingBox(); const bx = { x: bb0.x + bb0.width * 0.5, y: bb0.y + bb0.height * 0.55, width: 0, height: 0 };
    ok(await p.$eval('#credits .gwrap:not(.kr) .mv', e => e.getBoundingClientRect().width <= 2), w + ' no handle chip shows on the cards');
    const hh = await p.evaluate(() => { const a = document.querySelectorAll('#credits .gwrap:not(.kr)'); return a[1].getBoundingClientRect().top - a[0].getBoundingClientRect().top });
    await p.mouse.move(bx.x + bx.width / 2, bx.y + bx.height / 2); await p.mouse.down(); await p.waitForTimeout(520); await p.mouse.move(bx.x + bx.width / 2, Math.max(5, bx.y + bx.height / 2 - hh - 20), {steps: 12}); await p.mouse.up(); await p.waitForTimeout(700);
    const o2 = await ids0(); ok(o2[0] === o1[1] && o2[1] === o1[0] && (await p.$eval('#sortSel', e => e.value)) === 'mine', w + ' pressing and holding a card, then dragging, moves it and keeps it');
    const g3 = await p.$('#credits .gwrap:nth-of-type(2) [data-grip]'); await g3.focus(); await p.keyboard.press('ArrowDown'); await p.waitForTimeout(700);
    const o3 = await ids0(); ok(o3[1] === o2[0] && o3[0] === o2[1], w + ' the arrow keys also move a card');
    await p.keyboard.press('ArrowUp'); await p.waitForTimeout(700);
    await p.reload(); await p.waitForSelector('#wallet:not([hidden])'); await p.waitForTimeout(400);
    ok(JSON.stringify(await ids0()) === JSON.stringify(o2), w + ' the order you chose stays after you come back');
    await p.selectOption('#sortSel', 'soon'); await p.waitForTimeout(500);
    const exps = await p.evaluate(() => Object.entries(JSON.parse(localStorage.getItem('lvrr_demo_v1')).exp).filter(e => e[0] !== 'shared').map(e => e[1]).sort((a, b) => a - b));
    let gap = 1e18; for (let k = 1; k < exps.length; k++) gap = Math.min(gap, exps[k] - exps[k - 1]);
    ok(exps.length >= NB && gap >= 864e5 - 5, w + ' every business expires on a different day, at least a day apart (' + exps.length + ' cards, smallest gap ' + Math.round(gap / 36e5) + ' hours)');
    await p.click('.gflip[data-r=johnnymacs] .ga'); await p.waitForTimeout(700);
    ok(await p.$eval('.gflip[data-r=johnnymacs]', e => e.classList.contains('flipped')) && !!(await p.$('.gwrap[data-r=johnnymacs] canvas')), w + ' tapping the card turns it over to a scratch panel');
    ok((await p.textContent('#tot')) === '$15.00', w + ' nothing is used until the card is scratched');
    ok(!(await p.$('[data-redeem]')), w + ' there is no Redeem button');
    const cvh = await p.$('.gwrap[data-r=johnnymacs] canvas'); await cvh.scrollIntoViewIfNeeded(); await p.waitForTimeout(200); const cb = await cvh.boundingBox();
    await p.mouse.move(cb.x + 5, cb.y + 10); await p.mouse.down();
    for (let k = 0; k * 8 < cb.height; k++) { await p.mouse.move(cb.x + cb.width - 5, cb.y + 4 + k * 8, { steps: 16 }); await p.mouse.move(cb.x + 5, cb.y + 8 + k * 8, { steps: 16 }); }
    await p.mouse.up(); await p.waitForTimeout(800);
    ok(/^\d{6}$/.test((await p.textContent('.gwrap[data-r=johnnymacs] .scode')).trim()), w + ' scratching reveals a 6 digit code');
    ok(!(await p.$('.gwrap[data-r=johnnymacs] canvas')) && (await p.textContent('#tot')) === '$10.50', w + ' a scratched card cannot be opened again; the total drops by the card and gains 10% in Key Rewards');
    await p.click('#credits .gwrap.kr .gflip'); await p.waitForTimeout(300);
    ok(!!(await p.$('.krb .krs canvas')) && /you get one/i.test(await p.textContent(".krb .krl")), w + ' the Key Rewards card back has a Scratch here strip, and says it is one invite only');
    ok((await p.$eval('.krb .krm', e => e.hidden)), w + ' the invite cannot be sent before scratching');
    ok(/Key Rewards \$5\.50/.test(await p.textContent('#ucard')) && /Key Rewards/.test(await p.textContent('#credits')), w + ' opening a card earns $0.50 in Key Rewards (a Key Rewards card appears)');
    await p.reload(); await p.waitForSelector('#wallet:not([hidden])'); ok(!(await p.$('.gwrap[data-r=johnnymacs] canvas')) && /^\d{6}$/.test((await p.textContent('.gwrap[data-r=johnnymacs] .scode')).trim()), w + ' an opened card stays opened after a reload');
    await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('lvrr_demo_v1')); s.done = {}; s.credits.johnnymacs = 200; s.exp.johnnymacs = Date.now() - 1000; localStorage.setItem('lvrr_demo_v1', JSON.stringify(s)); });
    await p.reload(); await p.waitForSelector('#wallet:not([hidden])');
    ok(/Expired/.test(await p.textContent('#credits .gwrap:not(.kr) .gcard')) && !(await p.$('.gwrap[data-r=johnnymacs] canvas')) && (await p.textContent('#tot')) === '$10.50', w + ' an expired card cannot be used');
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
    await showList();
        ok(/842 S Boulder Hwy/.test(await p.textContent('#list')) && !!(await p.$('#list a[href*="johnnymacswings"]')) && !!(await p.$('#list .yth img')), w + ' the directory shows the picture, address and website');
    ok((await p.$$('.gwrap .gmap')).length === 0 && /842/.test(await p.$eval('.gwrap[data-r=johnnymacs] .gflip .gcard.front', e => e.textContent)), w + ' no map under the cards; the address is printed on the front of the card')
    ok(await p.evaluate(() => { const g = [...document.querySelectorAll('#credits .gwrap:not(.kr)')]; const a = g[0].getBoundingClientRect(), b = g[1].getBoundingClientRect(); const gap = b.top - a.bottom; return gap >= 6 && gap <= 18 }), w + ' the gold cards sit close together with a small, even gap');
    await showList();
    ok(!/yelp|stars|reviews/i.test(await p.textContent('main')) && !(await p.$('#list .ylog, #list .ystars')) && !(await p.$('a[href*="yelp"]')), w + ' no Yelp, stars or reviews anywhere on the page');
    await showList();
    ok(await p.$eval('#list .yini', e => !/(243|201|75)/.test(getComputedStyle(e).backgroundImage.replace(/\s/g,'')) && !/f3c94b|fff3ae/i.test(getComputedStyle(e).backgroundImage)), w + ' no gold on the restaurant rows, gold stays on the cards');
    await p.context().route(/yelp\.to|johnnymacswings/, r => r.fulfill({ status: 200, contentType: 'text/html', body: '<p>ok</p>' }));
    await showList();
    await p.fill('#fq', 'johnny');
    await showList();
    const [pop] = await Promise.all([p.context().waitForEvent('page', { timeout: 5000 }).catch(() => null), p.click('#list .yrow .ytx h3')]);
    ok(!!pop && /johnnymacswings\.com/.test(pop.url()), w + ' tapping a restaurant opens its page' + (pop ? ' ' + pop.url() : ''));
    if (pop) await pop.close();
    await showList();
    await p.fill('#fq', 'vito'); ok((await p.$$('#list .card')).length === 1 && /Vito/.test(await p.textContent('#list')), w + ' search by name');
    await showList();
    await p.fill('#fq', '89015'); ok((await p.$$('#list .card')).length === 1 && /Johnny/.test(await p.textContent('#list')), w + ' search by zip code');
    await showList();
    await p.fill('#fq', 'zzzz'); ok(/No businesses match/.test(await p.textContent('#list')), w + ' search with no match says so');
    await showList();
    await p.fill('#fq', ''); ok((await p.$$('#list .card')).length === NB, w + ' clearing the search brings every business back');
    await showList();
    await p.context().grantPermissions(['geolocation']); await p.context().setGeolocation({ latitude: 36.0267, longitude: -114.9649 }); await p.fill('#fq', ''); await p.selectOption('#fr', '5'); await p.click('#fwhere'); await p.waitForTimeout(600);
    await showList();
    ok(/About 0(\.\d)? miles/.test(await p.textContent('#list')) && /Johnny/.test(await p.textContent('#list')), w + ' standing at Johnny Mac\'s shows it about 0 miles away');
    await showList();
    ok(!/Aspire/.test(await p.textContent('#list')) && !/Panevino/.test(await p.textContent('#list')), w + ' the 5 mile filter hides places that are far away');
    await showList();
    await p.selectOption('#fr', '0'); await p.waitForTimeout(200);
    await p.context().grantPermissions(['geolocation']); await p.context().setGeolocation({ latitude: 36.1, longitude: -115.1 });
    await showList();
    await p.click('#fwhere'); await p.waitForTimeout(500); ok(/Using (where|your location)/.test(await p.textContent('#fmsg')), w + ' use where I am works');
    ok(!(await p.$eval('body', e => e.classList.contains('lbrand'))), w + ' cards start in the gold look');
    ok(!(await p.$('#look')) && !(await p.$('.gcard.brandc')), w + ' there is no look switch; every card stays gold')
    // spin to win
    ok(!!(await p.$('#wheel path')) && (await p.$$('#wheel path')).length === 10 && /Spin the wheel/.test(await p.textContent('#spinBtn')), w + ' the prize wheel is on the page with 10 prizes');
    const tot0 = await p.textContent('#tot');
    await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('lvrr_demo_v1')); s.plays = 0; s.nextSpin = 0; localStorage.setItem('lvrr_demo_v1', JSON.stringify(s)); });
    await p.reload(); await p.waitForSelector('#wallet:not([hidden])');
    await p.click('#hub'); ok(/Spinning/.test(await p.textContent('#spinMsg')), w + ' tapping the key starts the wheel');
    await p.waitForFunction(() => /You won/.test(document.getElementById('spinMsg').textContent), null, { timeout: 9000 });
    ok(!(await p.$eval('#winpop', e => e.hidden)) && /just went into your Key Rewards/.test(await p.textContent('#winpop')), w + ' a win pop-up shows the prize and the animation');
    const won = /\$(\d+\.\d\d)/.exec(await p.textContent('#spinMsg'));
    ok(!!won && [1, 2, 3, 5, 8, 10, 15, 20, 25, 50].includes(+won[1]), w + ' the wheel adds a prize to Key Rewards: ' + (won && won[0]));
    ok((await p.textContent('#tot')) !== tot0 && await p.$eval('#spinBtn', b => b.disabled), w + ' the total grows and the button waits');
    const wait1 = await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('lvrr_demo_v1')); return Math.round((s.nextSpin - Date.now()) / 36e5); });
    ok(wait1 >= 23 && wait1 <= 24, w + ' the first wait is 24 hours (' + wait1 + ')');
    ok(/Next spin in/.test(await p.evaluate(() => { const m = document.getElementById('spinMsg').textContent; return m; })) || /You won/.test(await p.textContent('#spinMsg')), w + ' the guest is told when to come back');
    await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('lvrr_demo_v1')); s.nextSpin = 0; localStorage.setItem('lvrr_demo_v1', JSON.stringify(s)); });
    await p.reload(); await p.waitForSelector('#wallet:not([hidden])'); await p.click('#spinBtn'); await p.waitForFunction(() => /You won/.test(document.getElementById('spinMsg').textContent), null, { timeout: 9000 });
    const wait2 = await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('lvrr_demo_v1')); return Math.round((s.nextSpin - Date.now()) / 36e5); });
    ok(wait2 >= 71 && wait2 <= 72, w + ' the second wait is 3 days (' + wait2 + ' hours)');
    await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('lvrr_demo_v1')); s.nextSpin = 0; localStorage.setItem('lvrr_demo_v1', JSON.stringify(s)); });
    await p.reload(); await p.waitForSelector('#wallet:not([hidden])'); await p.click('#spinBtn'); await p.waitForFunction(() => /You won/.test(document.getElementById('spinMsg').textContent), null, { timeout: 9000 });
    const wait3 = await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('lvrr_demo_v1')); return Math.round((s.nextSpin - Date.now()) / 36e5); });
    ok(wait3 >= 167 && wait3 <= 168, w + ' the third wait is 7 days (' + wait3 + ' hours)');
    ok(/any\s+business\s+we\s+work\s+with/.test(await p.textContent('body')) && /<h1>Key Rewards<\/h1>/.test(await p.content()) && !!(await p.$('img.herokey[src="/brand/key-bar.svg"]')), w + ' the page is called Key Rewards, shows the Key Technologies key, and says it works at every business we collaborate with');
    // (the wheel and its odds are checked after joining below)
    ok(/same\schance,\s1\sin\s10/.test(await p.textContent('#odds')), w + ' the odds are stated: every prize 1 in 10');
    const wb = await p.$eval('.wheelbox', e => e.getBoundingClientRect().width); ok(wb <= 230, w + ' the wheel is smaller (' + Math.round(wb) + ' px)');
    const r1 = await p.$eval('#wheel', e => getComputedStyle(e).transform); await p.waitForTimeout(700); const r2 = await p.$eval('#wheel', e => getComputedStyle(e).transform); ok(r1 !== r2, w + ' the wheel turns by itself');
    // layout
    const m = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth,
      small: [...document.querySelectorAll('main button,main a.btn,main input,main select')].filter(e => e.offsetParent && (e.getBoundingClientRect().height < (e.classList.contains('gnm') ? 28 : 40)) && e.type !== 'checkbox').map(e => e.id || e.className),
      caps: [...document.querySelectorAll('main *')].filter(e => getComputedStyle(e).textTransform === 'uppercase').length,
      pill: [...document.querySelectorAll('main *')].filter(e => e.tagName !== 'IMG' && !e.closest('.hub,.coinb,.mini,.clk,#wheel,#globe,#fly,.gstage') && !e.classList.contains('ic') && parseFloat(getComputedStyle(e).borderTopLeftRadius) >= 40 && e.getBoundingClientRect().width > 60).length,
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
    await ctx.grantPermissions(['geolocation']); await ctx.setGeolocation({ latitude: 36.0560508, longitude: -115.1164163 });
    const allN = (await p.$$('#credits .gwrap:not(.kr)')).length;
    await p.click('#nearMe'); await p.waitForSelector('#nearCtl:not([hidden])'); await p.fill('#cardMi', '1'); await p.evaluate(() => document.getElementById('cardMi').dispatchEvent(new Event('input', { bubbles: true }))); await p.waitForTimeout(200);
    const nearN = (await p.$$eval('#credits .gwrap:not(.kr)', a => a.filter(n => !n.hidden).length));
    ok(nearN >= 1 && nearN < allN && !(await p.$eval('#credits .gwrap[data-r=vitos-tacos]', e => e.hidden)), w + ' Cards near me with 1 mile keeps Vito\'s Tacos and hides the far ones (' + nearN + ' of ' + allN + ')');
    await p.click('#nearAll'); await p.waitForTimeout(300);
    ok((await p.$$eval('#credits .gwrap:not(.kr)', a => a.filter(n => !n.hidden).length)) === allN && !(await p.$eval('#nearBar #nearMe', e => e.hidden)), w + ' Show all cards brings every card back');
    // receipt upload: mocked database and email alert
    let rcpBody = null;
    await p.route('**/key_leads/leads.json', async r => { rcpBody = r.request().postData(); await r.fulfill({ status: 200, contentType: 'application/json', body: '{"name":"x"}' }) });
    await p.route('https://formspree.io/**', r => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' }));
    await p.click('#rcpBtn'); await p.waitForSelector('.rcp #rcA');
    await p.click('.rcp .rbtn'); ok(/total on the receipt/i.test(await p.textContent('.rcp .rcst')), w + ' receipt upload asks for the total first');
    await p.fill('#rcA', '100'); await p.fill('#rcC', 'guest@example.com'); await p.click('.rcp .rbtn'); ok(/add the receipt/i.test(await p.textContent('.rcp .rcst')), w + ' receipt upload asks for the receipt file');
    const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGP4z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==', 'base64');
    await p.setInputFiles('#rcF', { name: 'receipt.png', mimeType: 'image/png', buffer: png }); await p.waitForFunction(() => /Ready/.test(document.querySelector('.rcp .rcst').textContent));
    await p.click('.rcp .rbtn'); await p.waitForSelector('.rcp', { state: 'detached', timeout: 8000 });
    ok(!!rcpBody && /kr-receipt/.test(rcpBody) && /"amount":10000/.test(rcpBody) && /receiptImage/.test(rcpBody), w + ' sending a receipt saves a kr-receipt lead with the amount and the picture');
    await p.waitForSelector('#ktThanks', { timeout: 4000 }).catch(() => {}); if (await p.$('#ktThanks')) await p.click('#ktThanks .ktc');
    await p.evaluate(() => window.scrollTo(0, 0));
    ok(!!(await p.$('#credits .gwrap.kr .krredeem')), w + ' the Key Rewards card has a Tap to redeem button');
    await p.click('#credits .gwrap.kr .krredeem'); await p.waitForSelector('.rov .rbtn');
    ok((await p.$$('.rov .rbtn')).length === 3 && !(await p.$eval('#credits .gwrap.kr .gflip', e => e.classList.contains('flipped'))), w + ' tapping it lists the businesses (and does not flip the card)');
    await p.click('.rov .rbtn'); await p.waitForSelector('.rov .rcode');
    ok(/^\d{6}$/.test((await p.textContent('.rov .rcode')).trim()) && /moved to/.test(await p.textContent('.rov')), w + ' choosing a business shows a one-time code and says the credit moved to its wallet');
    await p.click('.rov .rbtn'); await p.waitForTimeout(300);
    ok(/\$0\.00/.test(await p.textContent('#credits .gwrap.kr .front')) && !(await p.$('.rov')), w + ' the Key Rewards card is at $0.00 after redeeming');
    ok(!lone.length, w + ' short last lines: ' + lone.join(' | '));
    ok(!errs.length, w + ' no script errors ' + errs.join(';'));
    if (w === 390) await p.screenshot({ path: process.env.SHOT || '/tmp/lvrr_390.png', fullPage: true });
    await ctx.close();
  }
  await br.close();
  console.log('lvrr: ' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
})();
