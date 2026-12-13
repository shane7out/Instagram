#!/bin/bash
# READ-ONLY SECURITY PROBE (2026-12-13, Shane: "find any security holes"). Asks the live database, WITHOUT any sign-in (as a stranger would), whether each top-level
# folder can be read (shallow listing only: keys, never values) and whether the whole database root can be listed. Prints status codes and key COUNTS only, no data.
# Writes NOTHING. Folder names come from every rules file in the repo plus a fixed list.
set +e
cat > /tmp/probe.js <<'NODE'
const fs = require('fs'), path = require('path');
const DB = 'https://lvr-data-a60c1-default-rtdb.firebaseio.com';
const names = new Set(['ownerAuth','key_leads','key_pageviews','kt_crm','rr_ledger','key_giveaways','key_dine','key_visits','key_waitlist','key_ideas','key_settings','key_quest','key_content','key_lb','key_talent','key_audit','lvr_rewards','lvr_coupons','lvr_points','dashboard','dashboard_crec','dashboard_adv_crec','dashboard_deleted','dashboard_adv_deleted','dashboard_rest_stg_crec','dashboard_advertisers','dashboard_advertisers_shared','settings','round1','members','private','pets','pet_game','coupons','coupon_pages','outreach','kt_outreach','lvr_data','users','admin','backup','leads','test','zz_probe']);
const dir = '.github/db-task/rules';
for (const f of fs.readdirSync(dir).filter(x => x.endsWith('.json'))) {
  try { const j = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8').split('__OWNER_UID__').join('X').split('__VIEWER_UID__').join('X').split('__TREASURER_UID__').join('X')); const r = j.rules || j; Object.keys(r).forEach(k => { if (!k.startsWith('.') && !k.startsWith('$')) names.add(k); }); } catch (e) {}
}
async function probe(p, q) {
  for (let a = 0; a < 4; a++) { const r0 = await fetch(DB + p + '.json?shallow=true' + (q || ''), { signal: AbortSignal.timeout(20000) }).catch(() => null); if (r0 && r0.status !== 429) break; await new Promise(z => setTimeout(z, 6000)); }
  await new Promise(z => setTimeout(z, 1200));
  try { const r = await fetch(DB + p + '.json?shallow=true' + (q || ''), { signal: AbortSignal.timeout(20000) }); let n = ''; if (r.ok) { const j = await r.json(); n = j && typeof j === 'object' ? ' keys=' + Object.keys(j).length : ' value=' + (j === null ? 'null(empty)' : typeof j); } return r.status + n; }
  catch (e) { return 'ERR ' + e.message; }
}
(async () => {
  console.log('ROOT listing as a stranger: ' + await probe(''));
  const out = [];
  for (const n of [...names].sort()) { const s = await probe('/' + n); out.push(n + ' -> ' + s); }
  console.log('stranger GET (shallow):'); out.forEach(l => console.log('  ' + l));
  const open = out.filter(l => /-> 200 keys=|-> 200 value=(?!null)/.test(l));
  console.log('PUBLICLY LISTABLE (200 with data): ' + open.length); open.forEach(l => console.log('  OPEN ' + l));
})();
NODE
node /tmp/probe.js
