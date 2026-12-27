/* Emulator tests for the LOCKED-DOWN per-restaurant sign-in rules (lvr-rules-restaurant-locked.json). STAGED, NOT DEPLOYED.
   Identities: anon | owner | vrest (signed in as the Vanilla Rice restaurant account) | prest (signed in as another restaurant)
   | other (signed in, e.g. a stranger who signed up through the public Auth API, NOT mapped to any restaurant). */
const NS = 'demo-lvr-default-rtdb', BASE = 'http://127.0.0.1:9000';
const b64u = o => Buffer.from(JSON.stringify(o)).toString('base64url');
const jwt = uid => b64u({ alg: 'none', typ: 'JWT' }) + '.' + b64u({ uid: uid, user_id: uid, sub: uid, iat: Math.floor(Date.now() / 1000) }) + '.';
const TOK = { owner: jwt('TESTOWNER'), vrest: jwt('VANREST'), prest: jwt('PHOREST'), other: jwt('SOMEONE-ELSE') };
async function call(who, method, p, body, query) {
  const auth = TOK[who] ? '&auth=' + TOK[who] : '';
  const r = await fetch(`${BASE}${p}.json?ns=${NS}${query ? '&' + query : ''}${auth}`, { method, headers: Object.assign({ 'Content-Type': 'application/json' }, who === 'admin' ? { Authorization: 'Bearer owner' } : {}), body: body === undefined ? undefined : JSON.stringify(body) });
  return { s: r.status, t: await r.text() };
}
let pass = 0, fail = 0;
const t = async (name, who, method, p, body, allow, query) => { const res = await call(who, method, p, body, query); const ok = (res.s === 200) === allow; ok ? pass++ : fail++; console.log((ok ? 'PASS' : 'FAIL') + '  [' + who + '] ' + name + '  [' + (res.s === 200 ? 'allowed' : 'denied') + (ok ? '' : ', expected ' + (allow ? 'allowed' : 'denied') + ' HTTP ' + res.s + ' ' + res.t.slice(0, 90)) + ']'); };
const L = '/lvr_points/', LONGTOK = 'tok1abcdefabcdefabcdef', MK = 'MEMBERKEY1234567890';
const rec = (id, slug) => ({ slug, memberKey: MK, token: LONGTOK, receiptNo: 'N' + id, amount: 20, status: 'pending', submittedAt: Date.now(), postUrl: 'https://example.com/' + id });
(async () => {
  // seed (emulator bypass)
  await call('admin', 'PUT', L + 'restaurant_auth/VANREST', 'van');
  await call('admin', 'PUT', L + 'restaurant_auth/PHOREST', 'pho');
  await call('admin', 'PUT', L + 'restaurants/van', { bizName: 'Vanilla Rice', pin: '1234', commissionPct: 10 });
  await call('admin', 'PUT', L + 'restaurants/pho', { bizName: 'Pho Place', pin: '5678', commissionPct: 10 });
  await call('admin', 'PUT', L + 'receipts/r1', rec('r1', 'van'));
  await call('admin', 'PUT', L + 'receipts/r2', Object.assign(rec('r2', 'pho'), { token: 'tok2abcdefabcdefabcdef', memberKey: 'MEMBERKEY2222222222' }));
  await call('admin', 'PUT', L + 'receipt_photos/r1', { wide: 'data:image/jpeg;base64,AAA' });
  await call('admin', 'PUT', L + 'redemptions/van/red1', { token: LONGTOK, itemId: 'bowl', pointCost: 20, code: '123456' });
  await call('admin', 'PUT', L + 'redemptions/pho/red2', { token: 'tok2abcdefabcdefabcdef', itemId: 'soup', pointCost: 20, code: '654321' });
  await call('admin', 'PUT', L + 'fundings/van/f1', { amount: 500 });
  await call('admin', 'PUT', L + 'fundings/pho/f2', { amount: 300 });
  await call('admin', 'PUT', L + 'catalog/van/bowl', { itemName: 'Bowl', pointCost: 20, active: true });
  await call('admin', 'PUT', L + 'directory/van', { bizName: 'Vanilla Rice', creditRemaining: 400 });
  await call('admin', 'PUT', L + 'settings/welcome', { enabled: true, amount: 5, when: 'signup' });

  // the sign-in map
  await t('map: a stranger cannot read the whole map', 'anon', 'GET', L + 'restaurant_auth', undefined, false);
  await t('map: a restaurant can read its own entry', 'vrest', 'GET', L + 'restaurant_auth/VANREST', undefined, true);
  await t('map: a restaurant cannot read another restaurant\'s entry', 'vrest', 'GET', L + 'restaurant_auth/PHOREST', undefined, false);
  await t('map: a restaurant cannot change its own entry', 'vrest', 'PUT', L + 'restaurant_auth/VANREST', 'pho', false);
  await t('map: a signed-in stranger cannot add themselves', 'other', 'PUT', L + 'restaurant_auth/SOMEONE-ELSE', 'van', false);
  await t('map: the owner reads the whole map', 'owner', 'GET', L + 'restaurant_auth', undefined, true);

  // restaurants (PINs)
  await t('restaurants: the list is closed to strangers', 'anon', 'GET', L + 'restaurants', undefined, false);
  await t('restaurants: one entry is closed to strangers', 'anon', 'GET', L + 'restaurants/van', undefined, false);
  await t('restaurants: a signed-in stranger cannot read one', 'other', 'GET', L + 'restaurants/van', undefined, false);
  await t('restaurants: a restaurant reads its own', 'vrest', 'GET', L + 'restaurants/van', undefined, true);
  await t('restaurants: a restaurant cannot read another one', 'vrest', 'GET', L + 'restaurants/pho', undefined, false);
  await t('restaurants: a restaurant cannot read the list', 'vrest', 'GET', L + 'restaurants', undefined, false);
  await t('restaurants: the owner reads the list', 'owner', 'GET', L + 'restaurants', undefined, true);
  await t('restaurants: a restaurant cannot change its own PIN or commission', 'vrest', 'PATCH', L + 'restaurants/van', { commissionPct: 0 }, false);

  // the whole points node
  await t('points: the whole node is closed to strangers', 'anon', 'GET', '/lvr_points', undefined, false);
  await t('points: the whole node is closed to a restaurant', 'vrest', 'GET', '/lvr_points', undefined, false);
  await t('points: the owner can read the whole node', 'owner', 'GET', '/lvr_points', undefined, true);

  // receipts
  await t('receipts: listing everything is refused (no query)', 'anon', 'GET', L + 'receipts', undefined, false);
  await t('receipts: a member lists their own by their long link token', 'anon', 'GET', L + 'receipts', undefined, true, 'orderBy="token"&equalTo="' + LONGTOK + '"');
  await t('receipts: a short token query is refused', 'anon', 'GET', L + 'receipts', undefined, false, 'orderBy="token"&equalTo="abc"');
  await t('receipts: a member lists by their member key', 'anon', 'GET', L + 'receipts', undefined, true, 'orderBy="memberKey"&equalTo="' + MK + '"');
  await t('receipts: the duplicate-link check works', 'anon', 'GET', L + 'receipts', undefined, true, 'orderBy="postUrl"&equalTo="https://example.com/r1"');
  await t('receipts: a stranger cannot list by restaurant', 'anon', 'GET', L + 'receipts', undefined, false, 'orderBy="slug"&equalTo="van"');
  await t('receipts: a signed-in stranger cannot list by restaurant', 'other', 'GET', L + 'receipts', undefined, false, 'orderBy="slug"&equalTo="van"');
  await t('receipts: a restaurant lists its own by restaurant', 'vrest', 'GET', L + 'receipts', undefined, true, 'orderBy="slug"&equalTo="van"');
  await t('receipts: a restaurant cannot list another restaurant\'s', 'vrest', 'GET', L + 'receipts', undefined, false, 'orderBy="slug"&equalTo="pho"');
  await t('receipts: the owner lists everything', 'owner', 'GET', L + 'receipts', undefined, true);
  await t('receipts: one receipt by its exact id', 'anon', 'GET', L + 'receipts/r1', undefined, true);
  await t('receipts: a new receipt can still be submitted', 'anon', 'PUT', L + 'receipts/r3', rec('r3', 'van'), true);
  await t('receipt flag: a stranger cannot flag', 'anon', 'PATCH', L + 'receipts/r1/restFlag', { note: 'x' }, false);
  await t('receipt flag: a signed-in stranger cannot flag', 'other', 'PATCH', L + 'receipts/r1/restFlag', { note: 'x' }, false);
  await t('receipt flag: a restaurant flags its own receipt', 'vrest', 'PATCH', L + 'receipts/r1/restFlag', { note: 'wrong total' }, true);
  await t('receipt flag: a restaurant cannot flag another restaurant\'s receipt', 'vrest', 'PATCH', L + 'receipts/r2/restFlag', { note: 'x' }, false);
  await t('receipt flag: the owner can flag', 'owner', 'PATCH', L + 'receipts/r2/restFlag', { note: 'x' }, true);

  // photos
  await t('photos: listing is refused', 'anon', 'GET', L + 'receipt_photos', undefined, false);
  await t('photos: one photo by its exact id', 'anon', 'GET', L + 'receipt_photos/r1', undefined, true);
  await t('photos: a new photo can still be saved', 'anon', 'PUT', L + 'receipt_photos/r9', { wide: 'data:image/jpeg;base64,BBB' }, true);
  await t('photos: an existing photo cannot be replaced', 'anon', 'PUT', L + 'receipt_photos/r1', { wide: 'data:image/jpeg;base64,CCC' }, false);

  // redemptions
  await t('redemptions: listing a restaurant\'s is closed to strangers', 'anon', 'GET', L + 'redemptions/van', undefined, false);
  await t('redemptions: a restaurant lists its own', 'vrest', 'GET', L + 'redemptions/van', undefined, true);
  await t('redemptions: a restaurant cannot list another restaurant\'s', 'vrest', 'GET', L + 'redemptions/pho', undefined, false);
  await t('redemptions: the owner lists them', 'owner', 'GET', L + 'redemptions/van', undefined, true);
  await t('redemptions: a member reads their own by exact id', 'anon', 'GET', L + 'redemptions/van/red1', undefined, true);
  await t('redemptions: a member can still create one', 'anon', 'PUT', L + 'redemptions/van/red3', { token: LONGTOK, itemId: 'bowl', pointCost: 20, code: '111111' }, true);
  await t('redemptions: a stranger cannot mark one used', 'anon', 'PATCH', L + 'redemptions/van/red1', { usedAt: Date.now() }, false);
  await t('redemptions: a signed-in stranger cannot mark one used', 'other', 'PATCH', L + 'redemptions/van/red1', { usedAt: Date.now() }, false);
  await t('redemptions: another restaurant cannot mark one used', 'prest', 'PATCH', L + 'redemptions/van/red1', { usedAt: Date.now() }, false);
  await t('redemptions: the restaurant marks its own used', 'vrest', 'PATCH', L + 'redemptions/van/red1', { usedAt: Date.now() }, true);
  await t('redemptions: a used one cannot be changed to another time', 'vrest', 'PATCH', L + 'redemptions/van/red1', { usedAt: 5 }, false);

  // fundings
  await t('fundings: closed to strangers', 'anon', 'GET', L + 'fundings/van', undefined, false);
  await t('fundings: a restaurant reads its own', 'vrest', 'GET', L + 'fundings/van', undefined, true);
  await t('fundings: a restaurant cannot read another\'s', 'vrest', 'GET', L + 'fundings/pho', undefined, false);

  // what stays readable for the apps
  await t('catalog stays readable', 'anon', 'GET', L + 'catalog', undefined, true);
  await t('directory stays readable', 'anon', 'GET', L + 'directory', undefined, true);
  await t('settings stay readable', 'anon', 'GET', L + 'settings', undefined, true);
  await t('a restaurant can read its credit field (the portal needs it)', 'vrest', 'GET', L + 'directory/van/creditRemaining', undefined, true);
  await t('the earlier tighter rules still hold: a stranger cannot change the directory', 'anon', 'PATCH', L + 'directory/van', { earnRate: 9 }, false);
  await t('the earlier tighter rules still hold: a stranger cannot raise the credit', 'anon', 'PUT', L + 'directory/van/creditRemaining', 99999, false);
  await t('the earlier tighter rules still hold: a stranger cannot add an offer', 'anon', 'PUT', L + 'catalog/van/hack', { itemName: 'x', pointCost: 20 }, false);
  console.log(pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})();
