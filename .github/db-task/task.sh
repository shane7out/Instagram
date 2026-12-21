#!/bin/bash
# One-shot: add Kim's Kreative Sweets, Smashed Bean, Output Wings LV, Horror Vibes Coffee and Vinyl Room Las Vegas (Instagram screenshots from Shane, 2026-12-21; standing rule 10a). Dedup first, num claimed atomically, status pending, attempts. ADD ONLY.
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
    key: 'kimskreative', match: n => /kim'?s\\s*kreative\\s*sweets/i.test(String(n).trim()), handle: 'kimskreativesweets',
    record: {
      name: "Kim's Kreative Sweets", instagram: '@kimskreativesweets', cuisine: 'Hand-made chocolate bars (viral Dubai chocolate), pre-orders',
      address: 'Las Vegas, NV', phone: '', email: '', owner: 'Kim (first name on the public profile)', website: '',
      notes: "Added from Shane's Instagram screenshot 2026-12-21 (standing rule 10a). 54 posts / 1,963 followers / 143 following as of add date. Bio: female veteran owned, only the finest chocolates, Las Vegas based, viral Dubai chocolate bars; orders by a form link in the bio (not copied here). Posts show drops, a pre-order pause notice and a local-feature video. No street address, phone or email in the screenshot."
    }
  },
  {
    key: 'smashedbean', match: n => /smashed\\s*bean/i.test(String(n).trim()), handle: 'smashed.bean',
    record: {
      name: 'Smashed Bean', instagram: '@smashed.bean', cuisine: 'Coffee trailer (organic coffee, canned coffee pickup and delivery, events)',
      address: 'Henderson, NV', phone: '', email: '', owner: '', website: 'www.smashedbeancoffee.com',
      notes: "Added from Shane's Instagram screenshot 2026-12-21 (standing rule 10a). Category: Food Truck. 192 posts / 1,239 followers / 358 following as of add date. Bio: Henderson coffee trailer, contact for events, viral canned coffee pickup/delivery, organic. Menu and a new winter menu in the posts; pop-up schedule in the highlights. An Email button is on the profile (address not copied). No street address or phone in the screenshot."
    }
  },
  {
    key: 'outputwings', match: n => /output\\s*wings/i.test(String(n).trim()), handle: 'outputwingslv',
    record: {
      name: 'Output Wings LV', instagram: '@outputwingslv', cuisine: 'Chicago-style wings (food truck, catering, pop-ups)',
      address: 'Las Vegas, NV', phone: '', email: '', owner: '', website: 'www.outputwingsvegas.com',
      notes: "Added from Shane's Instagram screenshot 2026-12-21 (standing rule 10a). Profile name: Output Wings LV | Catering & Wings. 176 posts / 1,337 followers / 281 following as of add date. Bio: est. 2024, Chicago-style wings in Las Vegas, food truck, catering, pop-ups, events; DM for bookings and catering orders. An Email button is on the profile (address not copied). No street address or phone in the screenshot."
    }
  },
  {
    key: 'horrorvibes', match: n => /horror\\s*vibes/i.test(String(n).trim()), handle: 'horrorvibescoffee',
    record: {
      name: 'Horror Vibes Coffee', instagram: '@horrorvibescoffee', cuisine: 'Horror-themed coffee shop (franchising in select states)',
      address: 'Las Vegas, NV (also North Hollywood)', phone: '', email: '', owner: '', website: 'www.horrorvibes.com/links',
      notes: "Added from Shane's Instagram screenshot 2026-12-21 (standing rule 10a). Verified account. 934 posts / 95.9K followers / 493 following as of add date. Bio: your favorite horror-themed coffee shop, North Hollywood and Las Vegas; a media inquiry email is in the bio (not copied here) and a media account @horrorvibesmedia. Highlights: hours, vend with us, franchise, merch, collabs. Posts show a franchising announcement, holiday hours, a winter menu and a holiday gift card deal. No Las Vegas street address in the screenshot."
    }
  },
  {
    key: 'vinylroom', match: n => /vinyl\\s*room/i.test(String(n).trim()), handle: 'vinylroomlasvegas',
    record: {
      name: 'Vinyl Room Las Vegas', instagram: '@vinylroomlasvegas', cuisine: 'Lounge with music and cocktails (top floor of Mandalay Bay)',
      address: 'Mandalay Bay (top floor), Las Vegas, NV', phone: '', email: '', owner: '', website: '',
      notes: "Added from Shane's Instagram screenshot 2026-12-21 (standing rule 10a). 56 posts / 11.4K followers / 27 following as of add date. Bio: where sound finds its soul, on the top floor of Mandalay Bay, 3pm to close daily; a ticket-link page in the bio. Posts show cocktails, DJ nights, a rooftop lounge and NYE party and an after-concert party. No phone or email in the screenshot."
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
