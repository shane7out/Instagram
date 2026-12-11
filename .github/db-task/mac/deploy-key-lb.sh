#!/bin/bash
# Run on the Mac (Shane 2026-12-07): switches on the GAMES LEADERBOARD in the database. It ADDS one section (key_lb) to your live rules, keeps every other section as it is,
# saves a copy of your current rules first, checks that players can sign up, claim a name, save a score and reach the board while strangers cannot cheat or read private parts,
# deletes its own test player afterwards, and puts your old rules back automatically if any safety check fails. Needs your owner email and password in Terminal once (not saved).
#   curl -sL --retry 8 --retry-delay 1 --connect-timeout 15 --speed-limit 3000 --speed-time 6 --max-time 150 "https://raw.githubusercontent.com/shane7out/Instagram/claude/master-file-e6ofy0/.github/db-task/mac/deploy-key-lb.sh?cb=$(date +%s)" | bash
set +e
export PATH="/Users/mac/Downloads/google-cloud-sdk/bin:/Users/mac/.local/bin:$PATH"
cat > /tmp/deploy-key-rules.js <<'NODE'
const { execSync } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');
const DB = 'https://lvr-data-a60c1-default-rtdb.firebaseio.com';
const FRAG = 'https://raw.githubusercontent.com/shane7out/Instagram/claude/master-file-e6ofy0/.github/db-task/rules/key-rules-owner.json?cb=' + Date.now();
const SECTIONS = ['key_lb'];
const mask = s => String(s).replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[EMAIL]').replace(/AIza[0-9A-Za-z_-]{20,}/g, '[KEY]').replace(/ya29\.[0-9A-Za-z._-]+/g, '[TOKEN]');
const out = [], log = s => { const m = mask(s); out.push(m); console.log(m); };
function ask(q, hidden) {
  const fd = fs.openSync('/dev/tty', 'r'); process.stdout.write(q);
  if (hidden) { try { execSync('stty -echo < /dev/tty'); } catch (e) {} }
  let buf = '', b = Buffer.alloc(1);
  while (fs.readSync(fd, b, 0, 1) > 0) { const c = b.toString(); if (c === '\n') break; buf += c; }
  if (hidden) { try { execSync('stty echo < /dev/tty'); } catch (e) {} process.stdout.write('\n'); }
  fs.closeSync(fd); return buf.replace(/\r/g, '');
}
async function report() { try { await fetch(DB + '/_debug/keylb.json', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(out.join('\n').slice(0, 6000)) }); console.log('\nSENT result - tell Claude it is done'); } catch (e) {} }
const status = async (url, opts) => { try { return (await fetch(url, opts)).status; } catch (e) { return 'err'; } };
(async () => {
  let TOKEN = ''; try { TOKEN = execSync('gcloud auth print-access-token', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch (e) {}
  if (!TOKEN) { log('No gcloud login found - nothing changed.'); return report(); }
  const uidFile = path.join(os.homedir(), '.lvr', 'owner-uid');
  if (!fs.existsSync(uidFile)) { log('No owner id found. Run owner-setup.sh first - nothing changed.'); return report(); }
  const UID = fs.readFileSync(uidFile, 'utf8').trim();
  if (!/^[A-Za-z0-9]{20,40}$/.test(UID)) { log('The saved owner id looks wrong - nothing changed.'); return report(); }
  const apiKey = await (await fetch(DB + '/ownerAuth/apiKey.json')).json();
  if (!apiKey) { log('The admin sign-in key is not stored yet. Run owner-setup.sh first - nothing changed.'); return report(); }
  // prove the owner login works BEFORE anything is uploaded
  let sj = {}, signedOK = false;
  for (let tryN = 1; tryN <= 3 && !signedOK; tryN++) {
    let email = '';
    while (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      email = ask('Owner email (type it on the keyboard, it is the email you sign in with as owner): ', false).trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) console.log('That is not an email address (it looks like something else was pasted). Please type the owner email.');
    }
    const pw = ask('Owner password (hidden): ', true);
    const si = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${encodeURIComponent(apiKey)}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password: pw, returnSecureToken: true }) });
    sj = await si.json().catch(() => ({}));
    if (si.ok && sj.idToken) { signedOK = true; break; }
    log('Owner sign-in failed (HTTP ' + si.status + ')' + (tryN < 3 ? ' - try again (' + (3 - tryN) + ' left).' : ' - nothing changed.'));
  }
  if (!signedOK) return report();
  if (sj.localId !== UID) { log('Signed in, but the owner id does not match the saved one - nothing changed.'); return report(); }
  const ID = sj.idToken; log('Owner sign-in works.');
  const rulesUrl = `${DB}/.settings/rules.json?access_token=${encodeURIComponent(TOKEN)}`;
  const put = body => fetch(rulesUrl, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body });
  const liveText = await (await fetch(rulesUrl)).text();
  let live; try { live = JSON.parse(liveText); } catch (e) { log('Could not read current rules - nothing changed.'); return report(); }
  const dir = path.join(os.homedir(), 'lvr-rules-backups'); fs.mkdirSync(dir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.writeFileSync(path.join(dir, `rules-before-key-${stamp}.json`), liveText); fs.writeFileSync(path.join(dir, 'LATEST-BEFORE-KEY.json'), liveText);
  log('Saved a copy of your current rules on this Mac (~/lvr-rules-backups/LATEST-BEFORE-KEY.json).');
  let fragText = await (await fetch(FRAG)).text();
  if (fragText.indexOf('__OWNER_UID__') < 0) { log('The owner rules file has no owner placeholder - nothing changed.'); return report(); }
  fragText = fragText.split('__OWNER_UID__').join(UID);
  // the read-only report-PIN account (made by viewer-pin-setup.sh); without it the placeholder becomes a value no real account can have
  let VUID = 'NOVIEWER'; try { const vf = path.join(os.homedir(), '.lvr', 'viewer-uid'); if (fs.existsSync(vf)) { const v = fs.readFileSync(vf, 'utf8').trim(); if (/^[A-Za-z0-9]{20,40}$/.test(v)) VUID = v; } } catch (e) {}
  fragText = fragText.split('__VIEWER_UID__').join(VUID); log(VUID === 'NOVIEWER' ? 'No report PIN account yet (owner-only read of the page views).' : 'Report PIN account found: it may read the page views.');
  // the Treasury PIN account (made by rr-pin-setup.sh); without it the placeholder becomes a value no real account can have
  let TUID = 'NOTREASURER'; try { const tf = path.join(os.homedir(), '.lvr', 'treasurer-uid'); if (fs.existsSync(tf)) { const v = fs.readFileSync(tf, 'utf8').trim(); if (/^[A-Za-z0-9]{20,40}$/.test(v)) TUID = v; } } catch (e) {}
  fragText = fragText.split('__TREASURER_UID__').join(TUID); log(TUID === 'NOTREASURER' ? 'No Treasury PIN account yet (only you, signed in, can use the Key Rewards ledger).' : 'Treasury PIN account found: it may keep the Key Rewards ledger.');
  let frag; try { frag = JSON.parse(fragText); } catch (e) { log('Could not read the owner rules file - nothing changed.'); return report(); }
  for (const k of SECTIONS) if (!frag[k]) { log('Owner rules file is missing section ' + k + ' - nothing changed.'); return report(); }
  const merged = JSON.parse(liveText); for (const k of SECTIONS) merged.rules[k] = frag[k];
  const o1 = Object.keys(live.rules).filter(k => !SECTIONS.includes(k)).sort().join(','), o2 = Object.keys(merged.rules).filter(k => !SECTIONS.includes(k)).sort().join(',');
  if (o1 !== o2) { log('Safety check failed (other sections changed) - nothing changed.'); return report(); }
  const pr = await put(JSON.stringify(merged)); log('Upload of owner rules -> HTTP ' + pr.status + (pr.status === 200 ? '' : ' ' + mask(await pr.text()).slice(0, 300)));
  if (pr.status !== 200) { log('Rejected by Firebase; your old rules are still in place.'); return report(); }
  // verify: a stranger is locked out, you are in, and the website forms / page counter still work
  const J = { 'Content-Type': 'application/json' }, A = encodeURIComponent(ID);
  const probes = [
    ['members still readable', await status(`${DB}/lvr_rewards.json?shallow=true`), 200],
    ['owner sign-in key still readable', await status(`${DB}/ownerAuth/apiKey.json`), 200],
    ['a stranger cannot read the leads', await status(`${DB}/key_leads/leads.json?shallow=true`), 401],
    ['a visitor can read the leaderboard', await status(`${DB}/key_lb/board/all.json?orderBy=%22t%22&limitToLast=1`), 200],
    ['a visitor cannot list the player names', await status(`${DB}/key_lb/names.json`), 401],
    ['a visitor cannot read the player profiles', await status(`${DB}/key_lb/players.json`), 401],
    ['a visitor cannot write to the board', await status(`${DB}/key_lb/board/all/zzprobe.json`, { method: 'PUT', headers: J, body: JSON.stringify({ n: 'zzprobe', t: 5 }) }), 401],
    ['YOU can read the whole leaderboard folder', await status(`${DB}/key_lb.json?shallow=true&auth=${A}`), 200],
  ];
  // the player path: sign up, claim a name, save a score, reach the board; then everything made here is deleted again (not part of the safety rollback)
  const soft = [], rnd = Math.random().toString(36).slice(2, 8), pn = 'zzprobe' + rnd;
  try {
    const su = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${encodeURIComponent(apiKey)}`, { method: 'POST', headers: J, body: JSON.stringify({ email: `lb-${pn}@kt-lb.invalid`, password: 'probe-' + rnd + '-xx', returnSecureToken: true }) });
    const sj2 = await su.json().catch(() => ({}));
    if (!su.ok) log('sign-up probe said: ' + (sj2 && sj2.error && sj2.error.message || ('HTTP ' + su.status)) + (sj2 && sj2.error && sj2.error.message === 'OPERATION_NOT_ALLOWED' ? ' -> Email/Password sign-in is OFF in Firebase Console > Authentication > Sign-in method; turn it on there, nothing to run here for that.' : ''));
    soft.push(['a new player can sign up (email sign-up is open)', su.status, 200]);
    if (su.ok && sj2.idToken) {
      const T = encodeURIComponent(sj2.idToken), U = sj2.localId, jb = o => ({ method: 'PUT', headers: J, body: JSON.stringify(o) });
      soft.push(['the player can claim a name', await status(`${DB}/key_lb/names/${pn}.json?auth=${T}`, jb(U)), 200]);
      soft.push(['the player can make a profile', await status(`${DB}/key_lb/players/${U}.json?auth=${T}`, jb({ name: pn, at: Date.now() })), 200]);
      soft.push(['the player can save a score', await status(`${DB}/key_lb/players/${U}.json?auth=${T}`, { method: 'PATCH', headers: J, body: JSON.stringify({ 'g/catch': 10 }) }), 200]);
      soft.push(['a score above the limit is refused', await status(`${DB}/key_lb/players/${U}.json?auth=${T}`, { method: 'PATCH', headers: J, body: JSON.stringify({ 'g/catch': 999 }) }), 401]);
      soft.push(['a wrong board total is refused', await status(`${DB}/key_lb/board/all/${U}.json?auth=${T}`, jb({ n: pn, t: 99 })), 401]);
      soft.push(['the player reaches the board', await status(`${DB}/key_lb/board/all/${U}.json?auth=${T}`, jb({ n: pn, t: 10 })), 200]);
      for (const pth of ['key_lb/board/all/' + U, 'key_lb/players/' + U, 'key_lb/names/' + pn]) await status(`${DB}/${pth}.json?auth=${A}`, { method: 'DELETE' });
      await status(`https://identitytoolkit.googleapis.com/v1/accounts:delete?key=${encodeURIComponent(apiKey)}`, { method: 'POST', headers: J, body: JSON.stringify({ idToken: sj2.idToken }) });
      log('Test player removed again.');
    }
  } catch (e) { soft.push(['the player test ran', 'err', 200]); }
  let ok = true;
  for (const [name, got, want] of probes) { const good = got === want || (want === 401 && got === 403); if (!good) ok = false; log((good ? 'OK   ' : 'FAIL ') + name + ' (HTTP ' + got + ')'); }
  if (!ok) { const rb = await put(liveText); log('A check failed - put your old rules back automatically -> HTTP ' + rb.status); return report(); }
  let softOk = true;
  for (const [name, got, want] of soft) { const good = got === want || (want === 401 && got === 403); if (!good) softOk = false; log((good ? 'OK   ' : 'NOTE ') + name + ' (HTTP ' + got + ')'); }
  log('ALL SAFETY CHECKS PASSED. The leaderboard rules are live.' + (softOk ? ' Players can sign up, claim a name and reach the board.' : ' One player step did not work (see NOTE above): tell Claude the NOTE lines. If it says sign-up is closed, email sign-up is switched off in the Firebase console (Authentication, Sign-in method).'));
  log('To undo: put back ~/lvr-rules-backups/LATEST-BEFORE-KEY.json in the Firebase console, or ask Claude.');
  await report();
})();
NODE
node /tmp/deploy-key-rules.js
