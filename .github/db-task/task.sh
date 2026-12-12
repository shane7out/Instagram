#!/bin/bash
# One-shot: add Findlay Automotive Group / @findlay_auto_group (Instagram profile screenshot from Shane, 2026-12-12: "put this under the dealerships") to the ADVERTISERS list
# as a Dealership, the way the dashboard's approved advertiser records are stored (dashboard_adv_crec/<num>, same fields as the other dealerships: num, name, cat, phone, ig,
# email, website). A non-colliding num (70000 and up, above every seeded advertiser number) is computed from the LIVE data and CLAIMED ATOMICALLY. Dedup-checks first (live
# records and the dealerships already in the dashboard's built-in list); aborts without writing if the live data cannot be read. ADD ONLY: nothing is changed or deleted.
set +e
cat > /tmp/add-adv.js <<'NODE'
const DB = 'https://lvr-data-a60c1-default-rtdb.firebaseio.com';
const J = { 'Content-Type': 'application/json' };
const TK = process.env.LVR_TOKEN ? '?auth=' + encodeURIComponent(process.env.LVR_TOKEN) : '';
async function get(p) {
  const r = await fetch(DB + p + '.json' + TK, { signal: AbortSignal.timeout(30000) });
  if (!r.ok) throw new Error('GET ' + p + ' -> HTTP ' + r.status);
  return r.json();
}
async function put(p, body, onlyIfEmpty) {
  const h = Object.assign({}, J); if (onlyIfEmpty) h['if-match'] = 'null_etag';
  const r = await fetch(DB + p + '.json' + TK, { method: 'PUT', headers: h, body: JSON.stringify(body), signal: AbortSignal.timeout(30000) });
  return r.status;
}
const ITEM = {
  key: 'findlayautogroup', handle: 'findlay_auto_group', match: n => /findlay\s*auto(motive)?\s*group/i.test(n),
  record: {
    name: 'Findlay Automotive Group', cat: 'Dealership', phone: '', ig: 'findlay_auto_group', email: '', website: 'findlayauto.com',
    notes: 'Added from Shane\'s Instagram screenshot 2026-12-12. The group behind the Findlay dealerships already in the list. 716 followers / 823 posts / 54 following as of add date. Bio: "Servicing our communities automotive needs in Nevada, Utah, Arizona, and Idaho." Website findlayauto.com. Posts show local charity donations (a Spinzone wheel segment on local TV) and a board chair announcement. Followed by antonio_loves_wings and lauriperdue. Phone and email are not shown on the profile.'
  }
};
// the dealerships that already ship inside the dashboard (from the repo's seed list): none is the group page itself
const SEEDED_IG = ['findlaytoyota', 'findlaychevy', 'findlayhonda_centennialhills', 'findlayhondahenderson'];

(async () => {
  let crec, del;
  try { crec = await get('/dashboard_adv_crec'); del = await get('/dashboard_adv_deleted'); }
  catch (e) { console.log('ABORT (could not read live data, nothing written): ' + e.message); process.exit(0); }
  const existing = Object.values(crec || {}).filter(r => r && typeof r === 'object');
  console.log('live advertiser records scanned: ' + existing.length);
  const dup = existing.find(r => String(r.ig || '').toLowerCase().replace('@', '') === ITEM.handle || ITEM.match(String(r.name || '')));
  if (dup) { console.log('SKIP ' + ITEM.key + ': already in the database -> ' + JSON.stringify({ num: dup.num, name: dup.name, ig: dup.ig })); return; }
  if (SEEDED_IG.indexOf(ITEM.handle) >= 0) { console.log('SKIP ' + ITEM.key + ': already in the built-in list'); return; }
  let max = 69999;
  [crec, del].forEach(obj => { if (!obj || typeof obj !== 'object') return; for (const [k, v] of Object.entries(obj)) { if (/^\d+$/.test(k) && Number(k) > max) max = Number(k); if (v && typeof v === 'object' && typeof v.num === 'number' && v.num > max) max = v.num; } });
  console.log('highest advertiser num in use at 70000 and up: ' + max);
  let next = max, num = 0, s1 = 0;
  for (let tries = 0; tries < 8; tries++) {
    next += 1;
    s1 = await put('/dashboard_adv_crec/' + next, Object.assign({ num: next }, ITEM.record), true);
    if (s1 === 200) { num = next; break; }
    console.log('num ' + next + ' was taken (HTTP ' + s1 + '), trying the next one');
  }
  if (!num) { console.log('FAILED ' + ITEM.key + ': could not claim a free num, nothing written'); return; }
  console.log('WRITE ' + ITEM.key + ' num=' + num + ' -> record HTTP ' + s1);
  const back = await get('/dashboard_adv_crec/' + num);
  const ok = back && back.num === num && back.ig === ITEM.record.ig && back.cat === 'Dealership';
  console.log((ok ? 'VERIFIED ' : 'VERIFY FAILED ') + ITEM.key + ': ' + JSON.stringify(back));
})().catch(e => console.log('ERROR: ' + e.message));
NODE
node /tmp/add-adv.js
