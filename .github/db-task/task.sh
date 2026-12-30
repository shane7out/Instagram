#!/bin/bash
# READ-ONLY one-shot (2026-12-30, Shane: "pick a restaurant, pick a radius, DM the restaurants near it"):
# reads dashboard_crec (name, instagram, address), looks each street address up on OpenStreetMap (nominatim,
# 1 request a second, approved for Shane's nearby-businesses tool) and prints one "GEO {json}" line per place.
# Nothing is written to the database. Run is capped at 17 minutes; it prints how far it got.
set +e
cat > /tmp/geo.js <<'NODE'
const DB = 'https://lvr-data-a60c1-default-rtdb.firebaseio.com';
const TK = process.env.LVR_TOKEN ? '?auth=' + encodeURIComponent(process.env.LVR_TOKEN) : '';
const T0 = Date.now(), BUDGET = 17 * 60 * 1000;
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  let crec;
  try {
    const r = await fetch(DB + '/dashboard_crec.json' + TK, { signal: AbortSignal.timeout(60000) });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    crec = await r.json();
  } catch (e) { console.log('ABORT (could not read dashboard_crec, nothing written): ' + e.message); return; }
  const list = Array.isArray(crec) ? crec.map((v, i) => [i, v]) : Object.entries(crec || {});
  const rows = [];
  for (const [k, v] of list) {
    if (!v || typeof v !== 'object') continue;
    const name = String(v.name || '').trim(), ig = String(v.instagram || '').trim().replace(/^@/, '').toLowerCase();
    const addr = String(v.address || '').replace(/\s+/g, ' ').trim();
    if (!name) continue;
    rows.push({ k, name, ig, addr });
  }
  console.log('ROWS ' + rows.length + ' with name; with Instagram ' + rows.filter(r => r.ig).length + '; with a street number ' + rows.filter(r => /^\d/.test(r.addr)).length);
  const cache = {}; let done = 0, ok = 0, skipped = 0, stopped = false;
  const VB = '-115.45,36.45,-114.85,35.85'; // Las Vegas valley, a hint only
  for (const r of rows) {
    const m = r.addr.match(/\d{1,6}\s+[A-Za-z]/); if (m) { r.addr = r.addr.slice(m.index); r.addr = r.addr.replace(/\s*(,|\b)(ste|suite|unit|#)\s*[\w-]+/i, ''); }
    if (!r.ig || !m || /multiple|tbd|confirm/i.test(r.addr)) { skipped++; if (skipped <= 60) console.log('SKIP ' + JSON.stringify({ n: r.name, ig: !!r.ig, a: r.addr.slice(0, 70) })); continue; }
    if (Date.now() - T0 > BUDGET) { stopped = true; break; }
    let q = r.addr; if (!/\b(NV|Nevada)\b/i.test(q)) q += ', Las Vegas, NV';
    let g = cache[q];
    if (g === undefined) {
      try {
        await sleep(1100);
        const u = 'https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=us&viewbox=' + VB + '&q=' + encodeURIComponent(q);
        const x = await fetch(u, { headers: { 'User-Agent': 'KeyTechnologies-lvr-geocode/1.0 (one-time, read-only)' }, signal: AbortSignal.timeout(20000) });
        const j = x.ok ? await x.json() : [];
        g = j && j[0] ? [Math.round(j[0].lat * 1e5) / 1e5, Math.round(j[0].lon * 1e5) / 1e5] : null;
      } catch (e) { g = null; }
      cache[q] = g;
    }
    done++; if (g) ok++;
    console.log('GEO ' + JSON.stringify({ n: r.name, ig: r.ig, a: r.addr, ll: g }));
  }
  console.log('DONE looked up ' + done + ', found ' + ok + ', skipped (no handle or no street number) ' + skipped + (stopped ? ', STOPPED at the time limit' : ', finished'));
})();
NODE
node /tmp/geo.js
