#!/bin/bash
# One-shot: add the restaurants from Shane's "New to Vegas 2026 Food & Drink" list screenshot (2026-12-12; standing rule 10a) that the read-only check found NOT yet in the
# restaurant database (17 of 53; the other 36 already exist). Names only (the list has no handles), status pending, num claimed atomically per record, dedup first
# (exact name), aborts without writing if the live data cannot be read. ADD ONLY.
set +e
cat > /tmp/add-restaurants.js <<'NODE'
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
const norm = x => String(x || '').toLowerCase().replace(/&/g, 'and').replace(/^the\s+/, '').replace(/[^a-z0-9]/g, '');
const NEW = [{"key": "alishantea", "name": "Alishan Tea", "cuisine": "Tea"}, {"key": "amici", "name": "Amici", "cuisine": ""}, {"key": "arisushisake", "name": "Ari Sushi & Sake", "cuisine": "Japanese, sushi"}, {"key": "barcentifolia", "name": "Bar Centifolia", "cuisine": ""}, {"key": "chatime", "name": "Chatime", "cuisine": "Bubble tea"}, {"key": "chinamama", "name": "China Mama", "cuisine": ""}, {"key": "diamondspur", "name": "Diamond Spur", "cuisine": ""}, {"key": "ethowellnessclub", "name": "Etho Wellness Club", "cuisine": ""}, {"key": "losamores", "name": "Los Amores", "cuisine": ""}, {"key": "oakyolk", "name": "Oak & Yolk", "cuisine": ""}, {"key": "staytunedburgers2", "name": "Stay Tuned Burgers 2", "cuisine": "Burgers"}, {"key": "studscoffeeshop", "name": "Studs Coffee Shop", "cuisine": "Coffee"}, {"key": "superkyuramen", "name": "Super Kyuramen", "cuisine": "Ramen"}, {"key": "tacoboom", "name": "Taco Boom", "cuisine": "Mexican, tacos"}, {"key": "tenshoucollection", "name": "Tenshou Collection", "cuisine": ""}, {"key": "villastacos", "name": "Villa's Tacos", "cuisine": "Mexican, tacos"}, {"key": "vitosspeakeasy", "name": "Vito's Speakeasy", "cuisine": ""}];
const NOTE = "From the \"New to Vegas 2026 Food & Drink\" list Shane sent on 2026-12-12 (names only). No Instagram handle, address, phone, email or owner yet: fill them in when known.";
for (const it of NEW) { it.match = n => norm(n) === norm(it.name); it.handle = null; it.record = { name: it.name, instagram: '', cuisine: it.cuisine, address: '', phone: '', email: '', owner: '', notes: NOTE }; }

(async () => {
  let crec, custom, stg, deleted;
  try {
    crec = await get('/dashboard_crec'); custom = await get('/dashboard/customrecords');
    stg = await get('/dashboard_rest_stg_crec'); deleted = await get('/dashboard/deleted');
  } catch (e) { console.log('ABORT (could not read live data, nothing written): ' + e.message); process.exit(0); }
  if (!crec || typeof crec !== 'object') { console.log('ABORT (dashboard_crec empty/unreadable, nothing written)'); process.exit(0); }
  let max = 59999;
  const scan = obj => {
    if (!obj || typeof obj !== 'object') return;
    for (const [k, v] of Object.entries(obj)) {
      if (/^\d+$/.test(k) && Number(k) > max) max = Number(k);
      if (v && typeof v === 'object' && typeof v.num === 'number' && v.num > max) max = v.num;
    }
  };
  [crec, custom, stg, deleted].forEach(scan);
  const existing = [crec, custom, stg].flatMap(o => Object.values(o || {})).filter(r => r && typeof r === 'object');
  console.log('live restaurant records scanned: ' + existing.length + ', highest num in use: ' + max);
  let next = max;
  for (const item of NEW) {
    const dup = existing.find(r => (item.handle && String(r.instagram || '').toLowerCase().replace('@', '') === item.handle) || item.match(String(r.name || '')));
    if (dup) { console.log('SKIP ' + item.key + ': already in the database -> ' + JSON.stringify({ num: dup.num, name: dup.name, instagram: dup.instagram })); continue; }
    let num = 0, s1 = 0;
    for (let tries = 0; tries < 8; tries++) {
      next += 1;
      s1 = await put('/dashboard_crec/' + next, Object.assign({ num: next }, item.record), true); // only if that num is still empty
      if (s1 === 200) { num = next; break; }
      console.log('num ' + next + ' was taken (HTTP ' + s1 + '), trying the next one');
    }
    if (!num) { console.log('FAILED ' + item.key + ': could not claim a free num, nothing else written'); continue; }
    const s2 = await put('/dashboard/status/' + num, 'pending');
    const s3 = await put('/dashboard/attempts/' + num, [{ email: '', status: 'pending', date: null, note: '' }]);
    console.log('WRITE ' + item.key + ' num=' + num + ' -> record HTTP ' + s1 + ', status HTTP ' + s2 + ', attempts HTTP ' + s3);
    const back = await get('/dashboard_crec/' + num), st = await get('/dashboard/status/' + num), at = await get('/dashboard/attempts/' + num);
    const ok = back && back.num === num && back.instagram === item.record.instagram && st === 'pending' && Array.isArray(at) && at.length === 1;
    console.log((ok ? 'VERIFIED ' : 'VERIFY FAILED ') + item.key + ': ' + JSON.stringify(back));
  }
})().catch(e => console.log('ERROR: ' + e.message));
NODE
node /tmp/add-restaurants.js
