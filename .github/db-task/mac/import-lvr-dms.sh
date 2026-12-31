#!/bin/bash
# NOT RUN YET (2026-12-29). Brings the DM history of the OLD LVR dashboard into LVR2 (ig_viewers), so a restaurant you already DM'd
# there never comes up again in LVR2. It only READS the LVR dashboard (dashboard/dm, dashboard/badig, the restaurant records) and
# only ADDS to ig_viewers (sets the "sent" time m, or the Bad IG flag x). It never changes the LVR dashboard and never lowers
# or removes anything in LVR2. It saves a backup of ig_viewers on this Mac first, shows the counts, and asks you to type YES.
set +e
export PATH="/Users/mac/Downloads/google-cloud-sdk/bin:/Users/mac/.local/bin:$PATH"
cat > /tmp/import-lvr-dms.js <<'NODE'
const fs = require('fs'), os = require('os'), path = require('path');
const { execSync } = require('child_process');
const DB = 'https://lvr-data-a60c1-default-rtdb.firebaseio.com';
const TEST = !!process.env.IMPORT_TEST;
const mask = s => String(s).replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[EMAIL]');
const log = s => console.log(mask(s));
function ask(q, hidden) {
  if (TEST) return process.env['ANS_' + q.replace(/\W/g, '').slice(0, 12)] || '';
  const fd = fs.openSync('/dev/tty', 'r'); process.stdout.write(q);
  if (hidden) { try { execSync('stty -echo < /dev/tty'); } catch (e) {} }
  let buf = '', b = Buffer.alloc(1);
  while (fs.readSync(fd, b, 0, 1) > 0) { const c = b.toString(); if (c === '\n') break; buf += c; }
  if (hidden) { try { execSync('stty echo < /dev/tty'); } catch (e) {} process.stdout.write('\n'); }
  fs.closeSync(fd); return buf.replace(/\r/g, '');
}
const clean = h => { h = String(h || '').trim().toLowerCase().replace(/^https?:\/\/(www\.)?instagram\.com\//, '').replace(/^_u\//, '').replace(/[\/?#].*$/, '').replace(/^@+/, ''); return /^[a-z0-9._]{1,30}$/.test(h) ? h : ''; };
const fk = h => h.replace(/\./g, ',');
function parseWhen(v) {
  if (typeof v === 'number' && v > 1e11) return v;
  const s = String(v || '');
  let m = /(\d{4})-(\d\d)-(\d\d)\s+(\d{1,2}):(\d\d)\s*(AM|PM)/i.exec(s);
  if (m) { let h = (+m[4]) % 12; if (/PM/i.test(m[6])) h += 12; return Date.parse(`${m[1]}-${m[2]}-${m[3]}T${String(h).padStart(2, '0')}:${m[5]}:00-08:00`); }
  m = /(\d{4})-(\d\d)-(\d\d)/.exec(s); if (m) return Date.parse(`${m[1]}-${m[2]}-${m[3]}T12:00:00-08:00`);
  const t = Date.parse(s); return isNaN(t) ? 0 : t;
}
async function get(p, ID) { const r = await fetch(`${DB}/${p}.json?auth=${encodeURIComponent(ID)}`); if (r.status !== 200) return { status: r.status }; return { status: 200, json: await r.json() }; }
(async () => {
  log('LVR DM import, version E (restaurants only: every LVR restaurant is brought over; the LVR marketing sent marks stay in LVR and are NOT copied)');
  const apiKey = await (await fetch(DB + '/ownerAuth/apiKey.json')).json();
  if (!apiKey) { log('The admin sign-in key is not stored yet - nothing changed.'); return; }
  const email = ask('Owner email: ', false).trim().toLowerCase(), pw = ask('Owner password (hidden): ', true);
  const si = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${encodeURIComponent(apiKey)}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password: pw, returnSecureToken: true }) });
  const sj = await si.json().catch(() => ({}));
  if (!si.ok || !sj.idToken) { log('Owner sign-in failed (HTTP ' + si.status + ') - nothing changed.'); return; }
  const ID = sj.idToken; log('Owner sign-in works.');
  const names = ['dashboard_crec', 'dashboard/customrecords', 'dashboard/dm', 'dashboard/badig', 'dashboard/igovr', 'dashboard/deleted', 'ig_viewers'];
  const R = {};
  for (const n of names) { R[n] = await get(n, ID); log('Read ' + n + ' -> HTTP ' + R[n].status); }
  for (const n of ['dashboard/dm', 'ig_viewers']) if (R[n].status !== 200) { log('Could not read ' + n + ' - nothing changed. Tell Claude this line.'); return; }
  // number -> handle and name
  const recs = {}; const addRec = (r) => { if (r && r.num != null) recs[String(r.num)] = r; };
  const c1 = R['dashboard_crec'].json || {}; (Array.isArray(c1) ? c1 : Object.values(c1)).forEach(addRec);
  const c2 = R['dashboard/customrecords'].json || {}; (Array.isArray(c2) ? c2 : Object.values(c2)).forEach(addRec);
  const igovr = R['dashboard/igovr'].json || {};
  const handleOf = num => { const r = recs[num] || {}; return clean(igovr[num] || r.igHandle || r.instagram || ''); };
  const nameOf = num => String((recs[num] || {}).name || '').replace(/\s*\|\s*/g, ' ').slice(0, 120);
  const dm = R['dashboard/dm'].json || {}, bad = (R['dashboard/badig'].json || {});
  const have = R['ig_viewers'].json || {};
  const writes = {}; let nDm = 0, nNew = 0, nSet = 0, nAlready = 0, nNoHandle = 0, nBad = 0, nBadSet = 0, nUnknownTime = 0;
  const FALLBACK = Date.parse('2026-09-01T12:00:00-07:00');
  // The old LVR dashboard's "sent" was the PROMOTION DM, not Happy New Year. LVR2 counts a message as Happy New Year only on or after Dec 28, so every promotion time is capped to Dec 27 (it then shows as an earlier message and the restaurant stays in the New Year line).
  const CAP = Date.parse('2026-12-27T23:00:00-08:00'); let nCapped = 0;
  // Shane 2026-12-31: the LVR sent marks are MARKETING and stay separate from the New Year DMs. Only the restaurants come over. Set to true to copy the sent marks too (capped before Dec 28).
  const COPY_MARKETING = false;
  for (const num of COPY_MARKETING ? Object.keys(dm) : []) {
    const val = dm[num]; if (!val || val === 'pending') continue;
    const h = handleOf(num); if (!h) { nNoHandle++; continue; }
    nDm++; let t = parseWhen(val); if (!t) { t = FALLBACK; nUnknownTime++; } if (t > CAP) { t = CAP; nCapped++; }
    const cur = have[fk(h)];
    if (cur) { if (cur.m) { nAlready++; continue; } writes[fk(h)] = { m: t }; nSet++; }
    else { writes[fk(h)] = { k: 'lvr', d: t, n: nameOf(num), m: t, f: 0, t: 'r' }; nNew++; }
  }
  for (const num of COPY_MARKETING ? Object.keys(bad) : []) {
    if (!bad[num]) continue; const h = handleOf(num); if (!h) continue; nBad++;
    const key = fk(h), cur = have[key], w = writes[key];
    if ((cur && (cur.m || cur.x)) || (w && w.m)) continue;
    if (cur) { writes[key] = { x: Date.now() }; nBadSet++; }
    else { writes[key] = { k: 'lvr', d: FALLBACK, n: nameOf(num), m: 0, f: 0, t: 'r', x: Date.now() }; nBadSet++; }
  }
  // pull in EVERY LVR restaurant that has a handle and is not in LVR2 yet (not contacted, nothing marked)
  const delSet = R['dashboard/deleted'].json || {}; let nAllNew = 0;
  for (const num of Object.keys(recs)) {
    if (delSet[num]) continue;
    const h = handleOf(num); if (!h) continue;
    const key = fk(h); if (have[key] || writes[key]) continue;
    writes[key] = { k: 'lvr', d: FALLBACK, n: nameOf(num), m: 0, f: 0, t: 'r' }; nAllNew++;
  }
  log('');
  log('LVR marketing sent marks are NOT copied (they stay in LVR, separate from the New Year DMs).');
  if (COPY_MARKETING) log('LVR dashboard says DM\'d: ' + nDm + ' restaurants with a handle (' + nNoHandle + ' had no handle).');
  if (COPY_MARKETING) log('  already marked sent in LVR2: ' + nAlready);
  if (COPY_MARKETING) log('  will be marked sent in LVR2: ' + nSet + ' that are already in LVR2, plus ' + nNew + ' new records added to the LVR restaurants list');
  if (COPY_MARKETING && nCapped) log('  (' + nCapped + ' promotion DMs were dated Dec 28 or later; their time is set to Dec 27 so they never count as Happy New Year)');
  log('Every other LVR restaurant with a handle that was not in LVR2 yet, added as not contacted: ' + nAllNew);
  if (nUnknownTime) log('  (' + nUnknownTime + ' had no readable time; they get a September date so they do not count as sent today)');
  if (COPY_MARKETING) log('LVR dashboard Bad IG: ' + nBad + ' handles; will be flagged Bad IG in LVR2: ' + nBadSet);
  const total = Object.keys(writes).length;
  if (!total) { log('Nothing to add. Nothing changed.'); return; }
  const dir = path.join(os.homedir(), 'lvr-rules-backups'); fs.mkdirSync(dir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.writeFileSync(path.join(dir, 'ig_viewers-before-lvrdm-' + stamp + '.json'), JSON.stringify(have));
  log('Saved a backup copy of LVR2 on this Mac (~/lvr-rules-backups/).');
  const yes = ask('Type YES to add these ' + total + ' changes to LVR2 (anything else cancels): ', false).trim();
  if (yes.toUpperCase() !== 'YES') { log('Cancelled. Nothing changed.'); return; }
  const keys = Object.keys(writes); let okUpd = 0, okNew = 0, nRej = 0; const fails = [];
  const one = async (k) => {
    const isNew = !have[k];
    const r = await fetch(`${DB}/ig_viewers/${encodeURIComponent(k)}.json?auth=${encodeURIComponent(ID)}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(writes[k]) });
    if (r.status === 200) { if (isNew) okNew++; else okUpd++; }
    else { nRej++; if (fails.length < 4) fails.push('  ' + (isNew ? 'NEW ' : 'UPDATE ') + k + ' -> HTTP ' + r.status + ' ' + JSON.stringify(writes[k]).slice(0, 220)); }
  };
  for (let i = 0; i < keys.length; i += 8) await Promise.all(keys.slice(i, i + 8).map(one));
  log('Done. Updated ' + okUpd + ' existing records and added ' + okNew + ' new ones' + (nRej ? '; ' + nRej + ' were rejected (tell Claude, with these lines):' : '.') + ' Reload LVR2 on your phone once.');
  fails.forEach(log);
})();
NODE
node /tmp/import-lvr-dms.js
