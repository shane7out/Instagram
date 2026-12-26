// Las Vegas Restaurant Rewards platform demo: join, wallet, use credit, directory, phone widths.
// Run with the site served: node tests/lvrr.js http://127.0.0.1:8796/lv-restaurant-rewards-demo/
const { chromium } = require('playwright');
const base = process.argv[2] || 'http://127.0.0.1:8796/lv-restaurant-rewards-demo/';
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };
(async () => {
  const br = await chromium.launch();
  for (const w of [320, 360, 390, 430]) {
    const ctx = await br.newContext({ viewport: { width: w, height: 800 }, deviceScaleFactor: 1 });
    const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.goto(base); await p.waitForSelector('h1');
    ok(await p.$eval('#join', e => !e.hidden), w + ' join form shown first');
    ok(await p.$eval('#wallet', e => e.hidden), w + ' wallet hidden before join');
    ok((await p.$$('#list .card')).length === 2, w + ' two restaurants listed (one joining soon)');
    ok(await p.$eval('#list', e => /Johnny Mac/.test(e.textContent) && /Vanilla Rice/.test(e.textContent) && /Joining soon/.test(e.textContent)), w + ' names and example label');
    // validation
    await p.click('#jf .btn'); ok(/first name/.test(await p.textContent('#je')), w + ' asks for the name');
    await p.fill('#jn', 'Lisa'); await p.click('#jf .btn'); ok(/18/.test(await p.textContent('#je')), w + ' asks for 18+');
    await p.check('#j18'); await p.click('#jf .btn'); ok(/tick/.test(await p.textContent('#je')), w + ' asks for join consent');
    ok(!(await p.$eval('#jc2', e => e.checked)), w + ' marketing box starts unticked');
    await p.check('#jc1'); await p.click('#jf .btn');
    ok(await p.$eval('#wallet', e => !e.hidden), w + ' wallet shown after join');
    ok((await p.textContent('#tot')) === '$2.00', w + ' starts with $2.00');
    ok((await p.$$('#credits .row')).length === 2, w + ' shared row plus Johnny Mac row');
    // use credit
    await p.fill('#ub', '1.25'); await p.click('#ugo');
    ok((await p.textContent('#tot')) === '$0.75', w + ' total after using $1.25: ' + await p.textContent('#tot'));
    await p.fill('#ub', '10'); await p.click('#ugo');
    ok((await p.textContent('#tot')) === '$0.00', w + ' credit never goes below zero');
    await p.fill('#ub', '5'); await p.click('#ugo'); ok(/no shared credit/.test(await p.textContent('#ue')), w + ' says when credit is gone');
    ok((await p.$$('#act li')).length === 3, w + ' activity list');
    // reload keeps it
    await p.reload(); await p.waitForSelector('#wallet:not([hidden])'); ok((await p.textContent('#hi')) === 'Hi, Lisa', w + ' remembers the guest');
    // restaurant credit read from the restaurant app's own storage
    await p.evaluate(() => localStorage.setItem('jm_rewards_demo_v8', JSON.stringify({ on: true, pts: 450 })));
    await p.reload(); await p.waitForSelector('#wallet:not([hidden])');
    ok((await p.textContent('#tot')) === '$4.50', w + ' adds restaurant credit: ' + await p.textContent('#tot'));
    // layout
    const m = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth,
      small: [...document.querySelectorAll('main button,main a.btn,main input,main select')].filter(e => e.offsetParent && (e.getBoundingClientRect().height < 40) && e.type !== 'checkbox').map(e => e.id || e.className),
      caps: [...document.querySelectorAll('main *')].filter(e => getComputedStyle(e).textTransform === 'uppercase').length,
      pill: [...document.querySelectorAll('main *')].filter(e => parseFloat(getComputedStyle(e).borderTopLeftRadius) >= 40 && e.getBoundingClientRect().width > 60).length,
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
