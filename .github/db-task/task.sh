#!/bin/bash
# READ-ONLY one-shot (2026-12-30, Shane: remove restaurants outside Nevada): reads dashboard_crec and prints the records whose
# address names a state other than Nevada or a well-known place outside Nevada, plus counts. Nothing is written.
set +e
cat > /tmp/ns.js <<'NODE'
const DB = 'https://lvr-data-a60c1-default-rtdb.firebaseio.com';
const TK = process.env.LVR_TOKEN ? '?auth=' + encodeURIComponent(process.env.LVR_TOKEN) : '';
const STATES = 'AL AK AZ AR CA CO CT DE FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY DC'.split(' ');
const stRe = new RegExp('(,|\\s)(' + STATES.join('|') + ')\\b\\.?\\s*(\\d{5}|,|$|USA)', '');
const cityRe = /(los angeles|san diego|orange county|new york|brooklyn|miami|chicago|houston|dallas|phoenix|scottsdale|salt lake|seattle|portland|denver|atlanta|boston|honolulu|beverly hills|santa monica|long beach|irvine|anaheim|san francisco|oakland|san jose|sacramento|austin|nashville|new orleans|manhattan beach)/i;
(async () => {
  let crec;
  try { const r = await fetch(DB + '/dashboard_crec.json' + TK, { signal: AbortSignal.timeout(60000) }); if (!r.ok) throw new Error('HTTP ' + r.status); crec = await r.json(); }
  catch (e) { console.log('ABORT ' + e.message); return; }
  const list = Array.isArray(crec) ? crec.map((v, i) => [i, v]) : Object.entries(crec || {});
  let n = 0, withAddr = 0, nv = 0, out = 0;
  for (const [k, v] of list) {
    if (!v || typeof v !== 'object') continue;
    n++;
    const addr = String(v.address || '').replace(/\s+/g, ' ').trim(), name = String(v.name || '').trim();
    if (addr) withAddr++;
    const isNV = /\b(NV|Nevada)\b/i.test(addr) || /las vegas|henderson|north las vegas|summerlin|boulder city|mesquite|pahrump|laughlin|reno\b|sparks/i.test(addr);
    const other = stRe.test(addr) || cityRe.test(addr);
    if (addr && isNV && !other) { nv++; continue; }
    if (other && !/\b(NV|Nevada)\b/i.test(addr)) { out++; console.log('OUT ' + JSON.stringify({ n: name, ig: String(v.instagram || '').replace(/^@/, '').toLowerCase(), a: addr.slice(0, 90), c: String(v.cuisine || '').slice(0, 30) })); }
    else if (addr && !isNV) console.log('UNSURE ' + JSON.stringify({ n: name, ig: String(v.instagram || '').replace(/^@/, '').toLowerCase(), a: addr.slice(0, 90) }));
  }
  console.log('DONE records ' + n + ', with an address ' + withAddr + ', clearly Nevada ' + nv + ', outside Nevada ' + out);
})();
NODE
node /tmp/ns.js
