#!/bin/bash
# One-shot: add 7 food creators from Shane's Instagram screenshot (@antonio_loves_wings story "Creators I'm watching", 2026-12-01)
# to the creator database (dashboard_infl_crec = Influencers), same record shape as @_beasley_02 (name, ig, num, cat, notes).
# Dedup-checks first (by Instagram handle, across dashboard_infl_crec and infl_approved); num computed from LIVE data and CLAIMED ATOMICALLY
# (if-match null_etag); aborts without writing if live data cannot be read. ADD ONLY: nothing is changed or deleted.
set +e
cat > /tmp/add-creators.js <<'NODE'
const DB = 'https://lvr-data-a60c1-default-rtdb.firebaseio.com';
const J = { 'Content-Type': 'application/json' };
async function get(p) {
  const r = await fetch(DB + p + '.json', { signal: AbortSignal.timeout(30000) });
  if (!r.ok) throw new Error('GET ' + p + ' -> HTTP ' + r.status);
  return r.json();
}
async function put(p, body, onlyIfEmpty) {
  const h = Object.assign({}, J); if (onlyIfEmpty) h['if-match'] = 'null_etag';
  const r = await fetch(DB + p + '.json', { method: 'PUT', headers: h, body: JSON.stringify(body), signal: AbortSignal.timeout(30000) });
  return r.status;
}
const SRC = 'Added from Shane\'s Instagram screenshot 2026-12-01: listed in @antonio_loves_wings\'s Instagram story "Creators I\'m watching - give them a follow" (Las Vegas food creators). Handle only; followers and real name not checked yet.';
const HANDLES = ['killahkineshrimp', 'ak.lv.foodie', 'azfoodboss', 'evreynoldss', 'big_lv_foodie', 'momlife.vegas', 'acvicious'];
const norm = s => String(s || '').toLowerCase().replace(/^@/, '').replace(/^https?:\/\/(www\.)?instagram\.com\//, '').replace(/[\/?].*$/, '').trim();

(async () => {
  let infl, appr;
  try { infl = await get('/dashboard_infl_crec'); appr = await get('/infl_approved'); }
  catch (e) { console.log('ABORT (could not read live data, nothing written): ' + e.message); process.exit(0); }
  if (!infl || typeof infl !== 'object') { console.log('ABORT (dashboard_infl_crec empty/unreadable, nothing written)'); process.exit(0); }
  const rows = obj => Object.values(obj || {}).filter(r => r && typeof r === 'object');
  const existing = rows(infl).concat(rows(appr));
  let max = 0;
  for (const [k, v] of Object.entries(infl)) {
    if (/^\d+$/.test(k) && Number(k) > max) max = Number(k);
    if (v && typeof v === 'object' && typeof v.num === 'number' && v.num > max) max = v.num;
  }
  console.log('influencer records scanned: ' + rows(infl).length + ' (+ ' + rows(appr).length + ' in infl_approved), highest num: ' + max);
  let next = max;
  for (const h of HANDLES) {
    const dup = existing.find(r => norm(r.ig) === h || norm(r.instagram) === h || norm(r.handle) === h);
    if (dup) { console.log('SKIP @' + h + ': already in the database -> ' + JSON.stringify({ num: dup.num, name: dup.name, ig: dup.ig || dup.instagram })); continue; }
    let num = 0, s = 0;
    for (let tries = 0; tries < 8; tries++) {
      next += 1;
      s = await put('/dashboard_infl_crec/' + next, { name: '@' + h, ig: h, num: next, cat: 'Food & Dining', notes: SRC }, true);
      if (s === 200) { num = next; break; }
      console.log('num ' + next + ' was taken (HTTP ' + s + '), trying the next one');
    }
    if (!num) { console.log('FAILED @' + h + ': could not claim a free num'); continue; }
    const back = await get('/dashboard_infl_crec/' + num);
    console.log((back && back.num === num && back.ig === h ? 'VERIFIED ' : 'VERIFY FAILED ') + '@' + h + ' num=' + num + ': ' + JSON.stringify(back));
  }
  const after = await get('/dashboard_infl_crec');
  console.log('influencer records after: ' + rows(after).length);
})().catch(e => console.log('ERROR: ' + e.message));
NODE
node /tmp/add-creators.js
