#!/bin/bash
# READ-ONLY security probe 2 (Shane 2026-12-08: "is there anything making it so people can take advantage of me?").
# (a) the rest of the places a stranger could look at (slowly, the database rate-limits fast questions): prints only status and size, never data;
# (b) one sign-in test per PIN account with every 6-digit number that already sits in this PUBLIC repository next to the word PIN: it prints only HOW MANY were tried and whether any was accepted, never the numbers or any token.
set +e
cat > /tmp/probe2.js <<'NODE'
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const DB = 'https://lvr-data-a60c1-default-rtdb.firebaseio.com';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const paths = ['/lvr_points', '/lvr_rewards', '/lvr_coupons', '/lvr_member_private', '/lvr_refcodes', '/lvr_member_idx', '/key_visits', '/key_inbox', '/dating', '/staging_approved', '/records', '/company_dashboard', '/dashboard_friend', '/dashboard_cc', '/key_rewards_members', '/talent', '/giveaway'];
(async () => {
  for (const p of paths) {
    try {
      const r = await fetch(DB + p + '.json?shallow=true', { signal: AbortSignal.timeout(20000) }); const t = await r.text();
      let kind = 'empty'; if (t && t !== 'null') { try { const j = JSON.parse(t); kind = Array.isArray(j) ? 'array' : (j && typeof j === 'object') ? 'object with ' + Object.keys(j).length + ' keys' : typeof j; } catch (e) { kind = 'text'; } }
      console.log(String(r.status).padEnd(4) + p.padEnd(26) + (r.status === 200 ? 'READABLE by a stranger: ' + kind + ', ' + t.length + ' bytes' : (r.status === 401 ? 'locked' : 'other (' + r.status + ')')));
    } catch (e) { console.log('ERR ' + p + ' ' + e.message); }
    await sleep(2500);
  }
  // (b) PIN numbers that are already public in this repository
  const cands = new Set();
  const walk = d => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { if (f.name === '.git' || f.name === 'node_modules' || f.name === 'video' || f.name === 'fonts') continue; const q = path.join(d, f.name); if (f.isDirectory()) walk(q); else if (/\.(html|js|sh|md|json|py)$/.test(f.name) && fs.statSync(q).size < 3e6) { const t = fs.readFileSync(q, 'utf8'); const re = /PIN[^\n\d]{0,40}(\d{6})(?!\d)/gi; let m; while ((m = re.exec(t))) cands.add(m[1]); } } };
  walk('.');
  console.log('six-digit numbers found next to the word PIN in the public repository: ' + cands.size);
  let key = null; try { const r = await fetch(DB + '/ownerAuth/apiKey.json'); key = await r.json(); } catch (e) {}
  if (typeof key !== 'string') { console.log('could not read the sign-in key; sign-in test skipped'); return; }
  const accts = [['treasury PIN account', 'treasurer@kt-rr.invalid', 'kt-rr-treasurer-v1'], ['report PIN account', 'report-viewer@kt-report.invalid', 'kt-report-viewer-v1']];
  for (const [label, email, salt] of accts) {
    let tried = 0, accepted = 0, stopped = '';
    for (const pin of cands) {
      const pw = crypto.pbkdf2Sync(pin, salt, 150000, 32, 'sha256').toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      const r = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=' + encodeURIComponent(key), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password: pw, returnSecureToken: false }) });
      const j = await r.json().catch(() => ({})); tried++;
      if (r.ok) { accepted++; } else if (j.error && /TOO_MANY/.test(j.error.message || '')) { stopped = 'the sign-in service asked us to slow down'; break; }
      await sleep(2000);
    }
    console.log(label + ': tried ' + tried + ' public numbers, accepted: ' + accepted + (stopped ? ' (' + stopped + ')' : ''));
  }
})().catch(e => console.log('ERROR ' + e.message));
NODE
node /tmp/probe2.js
