#!/bin/bash
# One-shot: remove Paladino's Italian Eatery (@paladinositalian, num 60078) from the restaurant list. Shane said so himself on 2026-12-08 ("remove this one from the list").
# Soft-delete only: its number is written to dashboard/deleted (how the app itself removes a record; every list skips it; reversible by deleting that one key).
# Nothing else is touched. Checks the record really is Paladino's before writing.
set +e
cat > /tmp/remove-one.js <<'NODE'
const DB = 'https://lvr-data-a60c1-default-rtdb.firebaseio.com';
const TK = process.env.LVR_TOKEN ? '?auth=' + encodeURIComponent(process.env.LVR_TOKEN) : '';
const get = async p => { const r = await fetch(DB + p + '.json' + TK, { signal: AbortSignal.timeout(30000) }); if (!r.ok) throw new Error('GET ' + p + ' -> HTTP ' + r.status); return r.json(); };
(async () => {
  const NUM = 60078;
  const rec = await get('/dashboard_crec/' + NUM);
  console.log('record ' + NUM + ': ' + JSON.stringify(rec && { num: rec.num, name: rec.name, instagram: rec.instagram }));
  if (!rec || !/paladino/i.test(String(rec.name || '')) || !/paladinositalian/i.test(String(rec.instagram || ''))) { console.log('ABORT: that number is not Paladino\'s, nothing written'); return; }
  const before = await get('/dashboard/deleted/' + NUM); console.log('already in deleted: ' + JSON.stringify(before));
  const r = await fetch(DB + '/dashboard/deleted/' + NUM + '.json' + TK, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: '1', signal: AbortSignal.timeout(30000) });
  console.log('WRITE dashboard/deleted/' + NUM + ' -> HTTP ' + r.status);
  const after = await get('/dashboard/deleted/' + NUM); const still = await get('/dashboard_crec/' + NUM);
  console.log((after === 1 ? 'VERIFIED removed (tombstoned)' : 'VERIFY FAILED: ' + JSON.stringify(after)) + '; record itself kept for undo: ' + !!still);
})().catch(e => console.log('ERROR: ' + e.message));
NODE
node /tmp/remove-one.js
