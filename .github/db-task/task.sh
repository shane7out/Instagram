#!/bin/bash
# One-shot: write the Instagram handles found in Shane's screen recording onto two records added today (2026-12-30): Smoked Stupid and Nevada Brew Works. Only fills an EMPTY instagram field; nothing else changes.
set +e
cat > /tmp/ig.js <<'NODE'
const DB = 'https://lvr-data-a60c1-default-rtdb.firebaseio.com';
const TK = process.env.LVR_TOKEN ? '?auth=' + encodeURIComponent(process.env.LVR_TOKEN) : '';
const FIX = [[60154, 'Smoked Stupid', '@smokedstupidlv'], [60145, 'Nevada Brew Works', '@nevadabrewworks']];
(async () => {
  for (const [num, name, ig] of FIX) {
    const r = await (await fetch(DB + '/dashboard_crec/' + num + '.json' + TK)).json();
    if (!r || r.name !== name) { console.log('SKIP ' + num + ': not the record expected ' + JSON.stringify(r && r.name)); continue; }
    if (r.instagram) { console.log('SKIP ' + num + ': already has ' + r.instagram); continue; }
    const p = await fetch(DB + '/dashboard_crec/' + num + '/instagram.json' + TK, { method: 'PUT', headers: { 'Content-Type': 'application/json', 'if-match': 'x' }, body: JSON.stringify(ig) });
    const p2 = p.status === 412 || p.status === 400 ? await fetch(DB + '/dashboard_crec/' + num + '/instagram.json' + TK, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(ig) }) : p;
    const back = await (await fetch(DB + '/dashboard_crec/' + num + '.json' + TK)).json();
    console.log((back && back.instagram === ig ? 'VERIFIED ' : 'VERIFY FAILED ') + num + ' ' + name + ' -> ' + (back && back.instagram) + ' (HTTP ' + p2.status + ')');
  }
})().catch(e => console.log('ERROR ' + e.message));
NODE
node /tmp/ig.js
