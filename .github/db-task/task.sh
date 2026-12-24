#!/bin/bash
# One-shot: add Fast Eddie's Burgers / @we.love.fasteddiesburgers and Stanton Social Italian / @stantonsocialitalian (Instagram screenshots from Shane, 2026-12-24; standing rule 10a). Dedup first, atomic num, add-only, no email copied.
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
    key: 'fasteddies', match: n => /fast\s*eddie'?s?\s*burgers/i.test(String(n).trim()), handle: 'we.love.fasteddiesburgers',
    record: {
      name: "Fast Eddie's Burgers", instagram: '@we.love.fasteddiesburgers', cuisine: 'Burger food truck and catering (old school griddle charred hamburgers)',
      address: 'Las Vegas area (food truck)', phone: '702-408-4966', email: '', owner: '', website: 'fasteddiesburgers.net',
      notes: "Added from Shane's Instagram screenshot 2026-12-24 (standing rule 10a). Upscale food truck catering. 1,781 posts / 3,071 followers / 3,515 following as of add date (Shane follows them). Bio: upscale food truck catering bringing the best old school griddle charred hamburgers to the Las Vegas area; website fasteddiesburgers.net. Phone 702-408-4966 is the number painted on the truck in their posts. An email address is shown in a post and was NOT copied here. The truck posts where it will be that week (for example Mountain View on Wednesday Dec 30)."
    }
  },
  {
    key: 'stantonsocial', match: n => /stanton\s*social/i.test(String(n).trim()), handle: 'stantonsocialitalian',
    record: {
      name: 'Stanton Social Italian', instagram: '@stantonsocialitalian', cuisine: 'Italian restaurant and lounge (TAO Group Hospitality, at Caesars Palace)',
      address: '3570 S Las Vegas Blvd, Las Vegas, NV', phone: '', email: '', owner: '', website: 'shor.by/StantonSocialItalian',
      notes: "Added from Shane's Instagram screenshot 2026-12-24 (standing rule 10a). Category: Restaurant, verified account. 281 posts / 19.3K followers / 83 following as of add date (Shane follows them). Bio: a @TaoGroupHospitality Italian restaurant and lounge by Chris Santos, from Food Network's Chopped, at Caesars Palace; address 3570 S Las Vegas Blvd, Las Vegas, Nevada; link in bio shor.by/StantonSocialItalian. Part of a hospitality group, so outreach may go through the group. No phone or email in the screenshot."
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
