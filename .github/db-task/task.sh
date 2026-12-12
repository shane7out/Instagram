#!/bin/bash
# READ-ONLY (2026-12-12): Shane sent a "New to Vegas 2026 Food & Drink" list screenshot (53 names, no handles). Before adding any of them (standing rule 10a,
# add-only), find which names are ALREADY in the restaurant database (exact or similar), so nothing is added twice. Writes NOTHING.
set +e
cat > /tmp/check-names.js <<'NODE'
const DB = 'https://lvr-data-a60c1-default-rtdb.firebaseio.com';
const TK = process.env.LVR_TOKEN ? '?auth=' + encodeURIComponent(process.env.LVR_TOKEN) : '';
async function get(p) { const r = await fetch(DB + p + '.json' + TK, { signal: AbortSignal.timeout(30000) }); if (!r.ok) throw new Error('GET ' + p + ' -> HTTP ' + r.status); return r.json(); }
const NAMES = ["888 Sushi & Wagyu","Alex Prime","Alishan Tea","Amici","Ari Sushi & Sake","Bar Centifolia","Broken Coffee","CAVA","Category 10","Chatime","Chatos Tacos","China Mama","Cliff House Grill","Cobra Clutch","Dancing Dumplings","Diamond Spur","Doanburi","Dolce Notte","Don Rice Bar","Etho Wellness Club","Finney's Crafthouse","French Riviera Tropezienne","Giddy Up","Gigolo","Glass Box Vegas","Hello Kitty Cafe","Jet's Pizza","JP's Brasserie & Sports Den","Lilli","Los Amores","Maiz Mama","Mama's","Mama Tess Artisan Kitchen","Meril","Oak & Yolk","Pasta & Pomo","Pho Society","Royale Frites","Saintwood Cafe","Significant Other","Stay Tuned Burgers 2","Studs Coffee Shop","Super Kyuramen","Taco Boom","Tenshou Collection","The Corner Store","The Wise Ox","Villa's Tacos","Vinyl Room","Vito's Speakeasy","Wagyu Factory","WSKY Bar + Grill","Yu by Sijie"];
const norm = s => String(s || '').toLowerCase().replace(/&/g, 'and').replace(/^the\s+/, '').replace(/[^a-z0-9]/g, '');
(async () => {
  let crec, custom, stg;
  try { crec = await get('/dashboard_crec'); custom = await get('/dashboard/customrecords'); stg = await get('/dashboard_rest_stg_crec'); }
  catch (e) { console.log('ABORT: ' + e.message); return; }
  const recs = [crec, custom, stg].flatMap(o => Object.values(o || {})).filter(r => r && typeof r === 'object' && r.name);
  console.log('records scanned: ' + recs.length);
  const idx = recs.map(r => ({ n: norm(r.name), r }));
  for (const name of NAMES) {
    const k = norm(name);
    const exact = idx.filter(x => x.n === k);
    const sim = idx.filter(x => x.n !== k && k.length >= 5 && (x.n.includes(k) || (x.n.length >= 5 && k.includes(x.n))));
    const f = x => x.r.num + ':' + x.r.name + (x.r.instagram ? ' ' + x.r.instagram : '');
    if (exact.length) console.log('EXISTS  | ' + name + ' -> ' + exact.slice(0, 3).map(f).join(' ; '));
    else if (sim.length) console.log('SIMILAR | ' + name + ' -> ' + sim.slice(0, 3).map(f).join(' ; '));
    else console.log('NEW     | ' + name);
  }
})().catch(e => console.log('ERROR: ' + e.message));
NODE
node /tmp/check-names.js
