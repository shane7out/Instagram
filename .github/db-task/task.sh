#!/bin/bash
# One-shot: add the Foodie Challenge restaurants that were missing from the LVR database (Shane 2026-12-30: add them). Read-first check done separately. Dedup, atomic num, add-only, status pending (never contacted).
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
  { key: 'smashslice', match: n => /smash\\s*(&|and)\\s*slice/i.test(String(n).trim()), handle: 'smashandsliceco',
    record: { name: "Smash & Slice", instagram: '@smashandsliceco', cuisine: '', address: '', phone: '', email: '', owner: '', website: '', notes: "Added 2026-12-30 from Shane's Las Vegas Foodie Challenge list (posted by @antonio_loves_wings), at his request. Never contacted." } },
  { key: '303cut', match: n => /303\\s*in\\s*the\\s*cut/i.test(String(n).trim()), handle: '303inthecut',
    record: { name: "303 in the Cut", instagram: '@303inthecut', cuisine: '', address: '', phone: '', email: '', owner: '', website: '', notes: "Added 2026-12-30 from Shane's Las Vegas Foodie Challenge list (posted by @antonio_loves_wings), at his request. Never contacted." } },
  { key: 'chinos', match: n => /chino'?s\\s*mexican/i.test(String(n).trim()), handle: null,
    record: { name: "Chino's Mexican Kitchen", instagram: '', cuisine: '', address: '', phone: '', email: '', owner: '', website: '', notes: "Added 2026-12-30 from Shane's Las Vegas Foodie Challenge list (posted by @antonio_loves_wings), at his request. Never contacted. Instagram handle still needed (Shane to send the profile)." } },
  { key: 'nevadabrew', match: n => /nevada\\s*brew\\s*works/i.test(String(n).trim()), handle: null,
    record: { name: "Nevada Brew Works", instagram: '', cuisine: '', address: '', phone: '', email: '', owner: '', website: '', notes: "Added 2026-12-30 from Shane's Las Vegas Foodie Challenge list (posted by @antonio_loves_wings), at his request. Never contacted. Instagram handle still needed (Shane to send the profile)." } },
  { key: 'crazyd', match: n => /crazy\\s*d'?s/i.test(String(n).trim()), handle: null,
    record: { name: "Crazy D's Hot Chicken", instagram: '', cuisine: '', address: '', phone: '', email: '', owner: '', website: '', notes: "Added 2026-12-30 from Shane's Las Vegas Foodie Challenge list (posted by @antonio_loves_wings), at his request. Never contacted. Instagram handle still needed (Shane to send the profile)." } },
  { key: 'raiderclaw', match: n => /raider\\s*claw/i.test(String(n).trim()), handle: 'theraiderclaw',
    record: { name: "The Raider Claw", instagram: '@theraiderclaw', cuisine: '', address: '', phone: '', email: '', owner: '', website: '', notes: "Added 2026-12-30 from Shane's Las Vegas Foodie Challenge list (posted by @antonio_loves_wings), at his request. Never contacted." } },
  { key: 'cookieshoppe', match: n => /bake\\s*the\\s*cookie/i.test(String(n).trim()), handle: 'bakethecookieshoppe',
    record: { name: "Bake the Cookie Shoppe", instagram: '@bakethecookieshoppe', cuisine: '', address: '', phone: '', email: '', owner: '', website: '', notes: "Added 2026-12-30 from Shane's Las Vegas Foodie Challenge list (posted by @antonio_loves_wings), at his request. Never contacted." } },
  { key: 'carmines', match: n => /^carmine'?s/i.test(String(n).trim()), handle: null,
    record: { name: "Carmine's", instagram: '', cuisine: '', address: '', phone: '', email: '', owner: '', website: '', notes: "Added 2026-12-30 from Shane's Las Vegas Foodie Challenge list (posted by @antonio_loves_wings), at his request. Never contacted. Instagram handle still needed (Shane to send the profile)." } },
  { key: 'jesserae', match: n => /jess(e|ie)\\s*rae/i.test(String(n).trim()), handle: 'jessieraesbbq',
    record: { name: "Jesse Rae's BBQ", instagram: '@jessieraesbbq', cuisine: '', address: '', phone: '', email: '', owner: '', website: '', notes: "Added 2026-12-30 from Shane's Las Vegas Foodie Challenge list (posted by @antonio_loves_wings), at his request. Never contacted." } },
  { key: 'carolinas', match: n => /^carolina'?s/i.test(String(n).trim()), handle: null,
    record: { name: "Carolina's", instagram: '', cuisine: '', address: '', phone: '', email: '', owner: '', website: '', notes: "Added 2026-12-30 from Shane's Las Vegas Foodie Challenge list (posted by @antonio_loves_wings), at his request. Never contacted. Instagram handle still needed (Shane to send the profile)." } },
  { key: 'nicos', match: n => /nico'?s\\s*eats/i.test(String(n).trim()), handle: 'nicoseatsstreetfood',
    record: { name: "Nico's Eats Street Food", instagram: '@nicoseatsstreetfood', cuisine: '', address: '', phone: '', email: '', owner: '', website: '', notes: "Added 2026-12-30 from Shane's Las Vegas Foodie Challenge list (posted by @antonio_loves_wings), at his request. Never contacted." } },
  { key: 'chocchip', match: n => /chocolate\\s*chip\\s*company/i.test(String(n).trim()), handle: null,
    record: { name: "Chocolate Chip Company", instagram: '', cuisine: '', address: '', phone: '', email: '', owner: '', website: '', notes: "Added 2026-12-30 from Shane's Las Vegas Foodie Challenge list (posted by @antonio_loves_wings), at his request. Never contacted. Instagram handle still needed (Shane to send the profile)." } },
  { key: 'smokedstupid', match: n => /smoked\\s*stupid/i.test(String(n).trim()), handle: null,
    record: { name: "Smoked Stupid", instagram: '', cuisine: '', address: '', phone: '', email: '', owner: '', website: '', notes: "Added 2026-12-30 from Shane's Las Vegas Foodie Challenge list (posted by @antonio_loves_wings), at his request. Never contacted. Instagram handle still needed (Shane to send the profile)." } },
  { key: 'puffcorn', match: n => /puff\\s*corn/i.test(String(n).trim()), handle: null,
    record: { name: "Puff Corn LV", instagram: '', cuisine: '', address: '', phone: '', email: '', owner: '', website: '', notes: "Added 2026-12-30 from Shane's Las Vegas Foodie Challenge list (posted by @antonio_loves_wings), at his request. Never contacted. Instagram handle still needed (Shane to send the profile)." } },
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
