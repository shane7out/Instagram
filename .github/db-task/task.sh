#!/bin/bash
# READ-ONLY (2026-12-30, Shane: check these 30 Las Vegas Foodie Challenge restaurants against the LVR database). Prints, for each name, the closest records. Writes nothing.
set +e
cat > /tmp/chk.js <<'NODE'
const DB = 'https://lvr-data-a60c1-default-rtdb.firebaseio.com';
const TK = process.env.LVR_TOKEN ? '?auth=' + encodeURIComponent(process.env.LVR_TOKEN) : '';
const NAMES = ["Johnny Mac's","Smash & Slice","Humo BBQ","La Famosa","Lucino's","Black Label Burger Co.","303 in the Cut","CJ's Custard","Above the Crust","Chino's Mexican Kitchen","Proper Sandwich","Burger Was the Case","Nevada Brew Works","Crazy D's Hot Chicken","The Raider Claw","Fast Eddie's","Bake the Cookie Shoppe","Black Mountain Griddle","Carmine's","Stay Tuned","Jesse Rae's BBQ","Biggie's","Carolina's","Nico's Eats Street Food","Chocolate Chip Company","Smoked Stupid","Rebellion Pizza","Volcano Grille","Handel's","Puff Corn LV"];
const norm = t => String(t || '').toLowerCase().replace(/&/g, 'and').replace(/['’`]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const STOP = new Set(['the', 'and', 'of', 'co', 'company', 'las', 'vegas', 'lv', 'restaurant', 'grill', 'grille', 'bbq', 'cafe', 'pizza', 'burger', 'kitchen']);
const toks = t => norm(t).split(' ').filter(w => w && !STOP.has(w));
async function get(p) { const r = await fetch(DB + p + '.json' + TK, { signal: AbortSignal.timeout(60000) }); if (!r.ok) throw new Error('GET ' + p + ' HTTP ' + r.status); return r.json(); }
(async () => {
  let crec, custom, stg;
  try { crec = await get('/dashboard_crec'); custom = await get('/dashboard/customrecords'); stg = await get('/dashboard_rest_stg_crec'); } catch (e) { console.log('ABORT ' + e.message); return; }
  const recs = [crec, custom, stg].flatMap(o => Object.values(o || {})).filter(r => r && typeof r === 'object' && r.name);
  console.log('RECORDS ' + recs.length);
  for (const n of NAMES) {
    const a = toks(n), k = norm(n).replace(/ /g, '');
    const hits = [];
    for (const r of recs) {
      const b = toks(r.name), kn = norm(r.name).replace(/ /g, '');
      let score = 0;
      if (kn === k) score = 100;
      else if (k.length > 4 && (kn.includes(k) || k.includes(kn) && kn.length > 5)) score = 80;
      else if (a.length && b.length) { const common = a.filter(w => b.includes(w)).length; if (common === a.length || (common >= 2 && common >= Math.max(a.length, b.length) - 1)) score = 60; else if (common >= 1 && a.length === 1 && b.includes(a[0])) score = 50; }
      if (score) hits.push({ s: score, num: r.num, name: r.name, ig: String(r.instagram || '') });
    }
    hits.sort((x, y) => y.s - x.s);
    console.log('CHK ' + JSON.stringify({ n, hits: hits.slice(0, 3) }));
  }
})();
NODE
node /tmp/chk.js
