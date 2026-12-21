/* Emulator test for the Johnny Mac's database rules (jm-rules.json). Run by run-jm-rules-test.sh */
const NS = 'demo-lvr-default-rtdb', BASE = 'http://127.0.0.1:9000';
const b64u = o => Buffer.from(JSON.stringify(o)).toString('base64url');
const jwt = uid => b64u({ alg: 'none', typ: 'JWT' }) + '.' + b64u({ uid, user_id: uid, sub: uid, iat: Math.floor(Date.now() / 1000) }) + '.';
const TOK = { owner: jwt('TESTOWNER'), maria: jwt('MARIA'), pat: jwt('PAT') };
async function call(who, method, p, body) {
  const auth = TOK[who] ? '&auth=' + TOK[who] : '';
  const r = await fetch(`${BASE}${p}.json?ns=${NS}${auth}`, { method, headers: { 'Content-Type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) });
  return { s: r.status, t: await r.text() };
}
let pass = 0, fail = 0;
const t = async (name, who, method, p, body, allow) => {
  const r = await call(who, method, p, body), ok = (r.s === 200) === allow;
  ok ? pass++ : fail++; console.log((ok ? 'PASS' : 'FAIL') + '  [' + who + '] ' + name + (ok ? '' : '  (HTTP ' + r.s + ' ' + r.t.replace(/\s+/g, ' ').slice(0, 200) + ')'));
};
const mem = x => Object.assign({ name: 'Maria', ln: 'Lopez', em: 'maria@example.com', ph: '(555) 010-0199', joinedAt: 1766000000000, consent: { email: true, text: false, other: false, terms: '2026-12-18', at: 1766000000000 } }, x || {});
const order = x => Object.assign({ no: 1041, loc: 'Boulder Highway', name: 'Dana', ph: '(555) 010-0199', items: '[{"id":"wings","n":1}]', totalCents: 3300, status: 'new', at: 1766000000000 }, x || {});
const review = x => Object.assign({ stars: 5, text: 'Great wings', name: 'Lee', loc: 'Boulder Highway', at: 1766000000000 }, x || {});
const receipt = x => Object.assign({ uid: 'MARIA', claimedCents: 4280, status: 'pending', at: 1766000000000 }, x || {});
(async () => {
  // ---- members
  await t('a signed-in guest creates their own profile', 'maria', 'PUT', '/jm_members/MARIA', mem(), true);
  await t('a guest cannot create a profile for someone else', 'maria', 'PUT', '/jm_members/PAT', mem(), false);
  await t('a stranger cannot create a profile', 'anon', 'PUT', '/jm_members/ZED', mem(), false);
  await t('a guest reads their own profile', 'maria', 'GET', '/jm_members/MARIA', undefined, true);
  await t('another guest cannot read it', 'pat', 'GET', '/jm_members/MARIA', undefined, false);
  await t('a stranger cannot read it', 'anon', 'GET', '/jm_members/MARIA', undefined, false);
  await t('nobody can list all members but the owner', 'maria', 'GET', '/jm_members', undefined, false);
  await t('the owner lists all members', 'owner', 'GET', '/jm_members', undefined, true);
  await t('the owner reads every ledger', 'owner', 'GET', '/jm_ledger', undefined, true);
  await t('a profile with a made-up field (a balance) is refused', 'pat', 'PUT', '/jm_members/PAT', mem({ balance: 99999 }), false);
  await t('a profile without the consent record is refused', 'pat', 'PUT', '/jm_members/PAT', (() => { const x = mem(); delete x.consent; return x; })(), false);
  await t('a profile with a bad email is refused', 'pat', 'PUT', '/jm_members/PAT', mem({ em: 'not-an-email' }), false);
  await t('a second guest creates a profile', 'pat', 'PUT', '/jm_members/PAT', mem({ name: 'Pat', em: 'pat@example.com' }), true);
  // ---- ledger (balance): only the owner writes, except the one-time welcome credit
  await t('a guest cannot give themselves credit', 'maria', 'PUT', '/jm_ledger/MARIA/e1', { cents: 5000, t: 'free money', at: 1766000000000 }, false);
  await t('a guest takes the $2 welcome credit once', 'maria', 'PUT', '/jm_ledger/MARIA/welcome', { cents: 200, t: 'Welcome credit', at: 1766000000000 }, true);
  await t('the welcome credit cannot be taken twice', 'maria', 'PUT', '/jm_ledger/MARIA/welcome', { cents: 200, t: 'Welcome credit', at: 1766000000001 }, false);
  await t('the welcome credit cannot be more than $2', 'pat', 'PUT', '/jm_ledger/PAT/welcome', { cents: 5000, t: 'Welcome credit', at: 1766000000000 }, false);
  await t('a stranger cannot take a welcome credit', 'anon', 'PUT', '/jm_ledger/ZED/welcome', { cents: 200, t: 'Welcome credit', at: 1766000000000 }, false);
  await t('a guest cannot take a welcome credit for someone else', 'maria', 'PUT', '/jm_ledger/PAT/welcome', { cents: 200, t: 'Welcome credit', at: 1766000000000 }, false);
  await t('the owner adds earned rewards', 'owner', 'PUT', '/jm_ledger/MARIA/r1', { cents: 428, t: 'Receipt', ref: 'rec1', at: 1766000000000 }, true);
  await t('a guest reads their own ledger', 'maria', 'GET', '/jm_ledger/MARIA', undefined, true);
  await t('another guest cannot read it', 'pat', 'GET', '/jm_ledger/MARIA', undefined, false);
  await t('a guest cannot change an entry', 'maria', 'PUT', '/jm_ledger/MARIA/r1', { cents: 99999, t: 'Receipt', at: 1766000000000 }, false);
  await t('a guest cannot delete an entry', 'maria', 'DELETE', '/jm_ledger/MARIA/r1', undefined, false);
  await t('an entry with an extra field is refused', 'owner', 'PUT', '/jm_ledger/MARIA/r2', { cents: 1, t: 'x', at: 1, hack: 1 }, false);
  // ---- receipts
  await t('a guest sends a pending receipt', 'maria', 'PUT', '/jm_receipts/rec1', receipt(), true);
  await t('a guest cannot send an approved receipt', 'maria', 'PUT', '/jm_receipts/rec2', receipt({ status: 'approved', approvedCents: 4280 }), false);
  await t('a guest cannot send a receipt as someone else', 'maria', 'PUT', '/jm_receipts/rec3', receipt({ uid: 'PAT' }), false);
  await t('a stranger cannot send a receipt', 'anon', 'PUT', '/jm_receipts/rec4', receipt({ uid: 'ZED' }), false);
  await t('a receipt for more than $500 is refused', 'maria', 'PUT', '/jm_receipts/rec5', receipt({ claimedCents: 60000 }), false);
  await t('a guest cannot change their receipt afterwards', 'maria', 'PUT', '/jm_receipts/rec1', receipt({ claimedCents: 40000 }), false);
  await t('a guest cannot approve their own receipt', 'maria', 'PATCH', '/jm_receipts/rec1', { status: 'approved', approvedCents: 4280 }, false);
  await t('the owner approves a receipt', 'owner', 'PUT', '/jm_receipts/rec1', receipt({ status: 'approved', approvedCents: 4280 }), true);
  await t('a guest reads their own receipt', 'maria', 'GET', '/jm_receipts/rec1', undefined, true);
  await t('another guest cannot read it', 'pat', 'GET', '/jm_receipts/rec1', undefined, false);
  await t('nobody can list receipts but the owner', 'maria', 'GET', '/jm_receipts', undefined, false);
  await t('a guest sends the photo of their receipt', 'maria', 'PUT', '/jm_receipt_photos/rec1', 'data:image/jpeg;base64,AAAA', true);
  await t('a guest cannot attach a photo to someone else\'s receipt', 'pat', 'PUT', '/jm_receipt_photos/rec1', 'data:image/jpeg;base64,BBBB', false);
  await t('a guest cannot read receipt photos', 'maria', 'GET', '/jm_receipt_photos/rec1', undefined, false);
  await t('the owner reads a receipt photo', 'owner', 'GET', '/jm_receipt_photos/rec1', undefined, true);
  // ---- orders (guests do not have to sign in)
  await t('a guest who is not signed in places an order', 'anon', 'PUT', '/jm_orders/o1', order(), true);
  await t('a stranger cannot read the orders', 'anon', 'GET', '/jm_orders', undefined, false);
  await t('a stranger cannot read one order', 'anon', 'GET', '/jm_orders/o1', undefined, false);
  await t('the owner reads the orders', 'owner', 'GET', '/jm_orders', undefined, true);
  await t('a stranger cannot change an order', 'anon', 'PUT', '/jm_orders/o1', order({ totalCents: 1 }), false);
  await t('a stranger cannot delete an order', 'anon', 'DELETE', '/jm_orders/o1', undefined, false);
  await t('the owner marks an order ready', 'owner', 'PUT', '/jm_orders/o1', order({ status: 'ready' }), true);
  await t('an order with no phone is refused', 'anon', 'PUT', '/jm_orders/o2', (() => { const x = order(); delete x.ph; return x; })(), false);
  await t('an order over $5,000 is refused', 'anon', 'PUT', '/jm_orders/o3', order({ totalCents: 600000 }), false);
  await t('an order with a made-up status is refused', 'anon', 'PUT', '/jm_orders/o4', order({ status: 'paid' }), false);
  await t('an order with an extra field is refused', 'anon', 'PUT', '/jm_orders/o5', order({ hack: 'x' }), false);
  // ---- reviews
  await t('anyone leaves a review', 'anon', 'PUT', '/jm_reviews/v1', review(), true);
  await t('a review with 6 stars is refused', 'anon', 'PUT', '/jm_reviews/v2', review({ stars: 6 }), false);
  await t('a review with a bad email is refused', 'anon', 'PUT', '/jm_reviews/v3', review({ em: 'nope' }), false);
  await t('a stranger cannot read reviews', 'anon', 'GET', '/jm_reviews', undefined, false);
  await t('a stranger cannot change a review', 'anon', 'PUT', '/jm_reviews/v1', review({ stars: 1 }), false);
  await t('the owner replies to a review', 'owner', 'PUT', '/jm_reviews/v1', review({ reply: 'Thank you!' }), true);
  // ---- reservations and waitlist
  const resv = { name: 'Sam', ph: '(555) 010-0100', loc: 'Water Street', party: 4, when: 1767000000000, at: 1766000000000 };
  await t('anyone reserves a table', 'anon', 'PUT', '/jm_reservations/t1', resv, true);
  await t('a party of 100 is refused', 'anon', 'PUT', '/jm_reservations/t2', Object.assign({}, resv, { party: 100 }), false);
  await t('a stranger cannot read reservations', 'anon', 'GET', '/jm_reservations', undefined, false);
  await t('the owner reads reservations', 'owner', 'GET', '/jm_reservations', undefined, true);
  const wl = { name: 'Sam', ph: '(555) 010-0100', loc: 'Water Street', party: 2, at: 1766000000000, textOk: true };
  await t('anyone joins the waitlist', 'anon', 'PUT', '/jm_waitlist/w1', wl, true);
  await t('a waitlist entry without the text-consent flag is refused', 'anon', 'PUT', '/jm_waitlist/w2', (() => { const x = Object.assign({}, wl); delete x.textOk; return x; })(), false);
  await t('a stranger cannot read the waitlist', 'anon', 'GET', '/jm_waitlist', undefined, false);
  // ---- settings
  await t('the owner saves the alert address setting', 'owner', 'PUT', '/jm_settings/notifyEm', 'owner@example.com', true);
  await t('a stranger cannot read the settings', 'anon', 'GET', '/jm_settings', undefined, false);
  await t('a guest cannot change the settings', 'maria', 'PUT', '/jm_settings/notifyEm', 'evil@example.com', false);
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
