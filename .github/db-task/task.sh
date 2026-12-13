#!/bin/bash
# READ-ONLY (2026-12-13): shape of the folders a stranger can list. Prints each child key MASKED (letters -> a, digits -> 9) and, one level down, how many keys it has
# and the masked names of its fields; never a value. Writes NOTHING.
set +e
cat > /tmp/shape.js <<'NODE'
const DB = 'https://lvr-data-a60c1-default-rtdb.firebaseio.com';
const mask = s => String(s).replace(/[A-Za-z]/g, 'a').replace(/[0-9]/g, '9').slice(0, 40);
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function shallow(p) { for (let a = 0; a < 4; a++) { const r = await fetch(DB + p + '.json?shallow=true').catch(() => null); if (r && r.status === 429) { await sleep(6000); continue; } await sleep(900); if (!r || !r.ok) return { status: r ? r.status : 'ERR' }; const j = await r.json(); return { status: 200, j }; } return { status: 429 }; }
(async () => {
  for (const n of ['lvr_rewards', 'lvr_points', 'lvr_refcodes', 'lvr_instagram_index', 'dashboard']) {
    const r = await shallow('/' + n);
    if (r.status !== 200 || !r.j || typeof r.j !== 'object') { console.log(n + ': ' + r.status); continue; }
    const ks = Object.keys(r.j);
    console.log(n + ': ' + ks.length + ' keys: ' + ks.slice(0, 40).map(mask).join(' | '));
    for (const k of ks.slice(0, 6)) {
      const c = await shallow('/' + n + '/' + encodeURIComponent(k));
      if (c.status === 200 && c.j && typeof c.j === 'object') { const ck = Object.keys(c.j); console.log('   ' + mask(k) + ' -> ' + ck.length + ' children, e.g. ' + ck.slice(0, 12).map(mask).join(' | ')); }
      else console.log('   ' + mask(k) + ' -> ' + (c.status === 200 ? 'leaf value' : c.status));
    }
  }
})();
NODE
node /tmp/shape.js
