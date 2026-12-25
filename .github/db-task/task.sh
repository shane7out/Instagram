#!/bin/bash
# One-shot: add Charm Thai Kitchen & Coffee / @charmthaikitchen.lv and Pepe's Tacos (Fremont St) / @pepestacoslv (Instagram screenshots from Shane, 2026-12-25; standing rule 10a). Dedup first, atomic num, add-only, no email copied.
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
const NEW = [
  {
    key: 'charmthai', match: n => /charm\s*thai/i.test(String(n).trim()), handle: 'charmthaikitchen.lv',
    record: {
      name: 'Charm Thai Kitchen & Coffee', instagram: '@charmthaikitchen.lv', cuisine: 'Thai kitchen and coffee',
      address: '1770 Horizon Ridge Pkwy Suite 100, Henderson, NV 89012', phone: '(702) 478-9839', email: '', owner: '', website: 'charmthaikitchenandcoffee.com',
      notes: "Added from Shane's Instagram screenshot 2026-12-25 (standing rule 10a). 106 posts / 1,637 followers / 71 following as of add date (Shane follows them). Bio: address 1770 Horizon Ridge Pkwy suite100 Henderson, NV 89012; phone (702)478-9839; website charmthaikitchenandcoffee.com. Posts Thai dishes and matcha drinks; one post says they closed July 1-7 and reopened July 8."
    }
  },
  {
    key: 'pepestacosfremont', match: n => /^pepe'?s\s*tacos\s*[-(]?\s*fremont/i.test(String(n).trim()), handle: 'pepestacoslv',
    record: {
      name: "Pepe's Tacos (Fremont St)", instagram: '@pepestacoslv', cuisine: 'Mexican, tacos, open 24 hours',
      address: '2490 Fremont St, Las Vegas, NV 89104', phone: '', email: '', owner: '', website: 'www.pepestacoslasvegas.com',
      notes: "Added from Shane's Instagram screenshot 2026-12-25 (standing rule 10a). 151 posts / 4,030 followers / 338 following as of add date (they follow Shane, he can follow back). Bio: 2490 Fremont St, Las Vegas, NV 89104; open 24/7; this location is independently owned and operated since 1/1/13 (Pepe's Tacos has other locations, so this record is the Fremont St one); tag @PepestacosLv #Pepestacos; website www.pepestacoslasvegas.com. Also on Threads as pepestacoslv. Taco Tuesday special posted. No phone or email in the screenshot."
    }
  }
];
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
    const dup = existing.find(r => String(r.instagram || '').toLowerCase().replace('@', '') === item.handle || item.match(String(r.name || '')));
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
