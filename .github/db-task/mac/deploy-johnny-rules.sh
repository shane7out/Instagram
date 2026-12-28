#!/bin/bash
# Run on the Mac (Shane, one time) AFTER owner-setup.sh has been run once (owner-login.sh does that), i.e. the same owner login as the other deploy scripts:
#   curl -sL --retry 8 --retry-delay 1 --connect-timeout 15 --speed-limit 3000 --speed-time 6 --max-time 150 "https://raw.githubusercontent.com/shane7out/Instagram/claude/master-file-e6ofy0/.github/db-task/mac/deploy-johnny-rules.sh?cb=$(date +%s)" -o /tmp/dj.sh && bash /tmp/dj.sh
#
# Makes the private places for Johnny Mac's guests: members and their consent record, rewards ledger, receipts and receipt photos, orders, reviews,
# reservations, waitlist and the owner's settings. A guest can only read and write their own; only you (owner login) can see everyone; the ledger
# (the balance) can only be written by you, apart from the one-time $2 welcome credit. ADD ONLY: it saves a copy of your current rules first, only
# adds the ten jm_ sections (nothing else changes), checks that a stranger is locked out and that you are in, and BACKS OUT AUTOMATICALLY if a check
# fails. To undo later by hand:  bash undo-johnny-rules.sh
set +e
export PATH="/Users/mac/Downloads/google-cloud-sdk/bin:/Users/mac/.local/bin:$PATH"
cat > /tmp/deploy-johnny-rules.js <<'NODE'
const { execSync } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');
const DB = 'https://lvr-data-a60c1-default-rtdb.firebaseio.com';
const FRAG = 'https://raw.githubusercontent.com/shane7out/Instagram/claude/master-file-e6ofy0/.github/db-task/rules/jm-rules.json?cb=' + Date.now() + Date.now();
const SECTIONS = ['jm_members', 'jm_ledger', 'jm_receipts', 'jm_receipt_photos', 'jm_orders', 'jm_reviews', 'jm_reservations', 'jm_waitlist', 'jm_settings', 'jm_mailqueue', 'jm_crm'];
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
async function report() { try { await fetch(DB + '/_debug/jmrules.json', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(out.join('\n').slice(0, 6000)) }); console.log('\nSENT result - tell Claude it is done'); } catch (e) {} }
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
  fs.writeFileSync(path.join(dir, `rules-before-jm-${stamp}.json`), liveText); fs.writeFileSync(path.join(dir, 'LATEST-BEFORE-JM.json'), liveText);
  log('Saved a copy of your current rules on this Mac (~/lvr-rules-backups/LATEST-BEFORE-JM.json).');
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
    ['members still readable (LVR program untouched)', await status(`${DB}/lvr_rewards.json?shallow=true`), 200],
    ['owner sign-in key still readable', await status(`${DB}/ownerAuth/apiKey.json`), 200],
    ['a stranger cannot list the Johnny Mac members', await status(`${DB}/jm_members.json?shallow=true`), 401],
    ['YOU can list the Johnny Mac members', await status(`${DB}/jm_members.json?shallow=true&auth=${A}`), 200],
    ['a stranger cannot read the orders', await status(`${DB}/jm_orders.json?shallow=true`), 401],
    ['YOU can read the orders', await status(`${DB}/jm_orders.json?shallow=true&auth=${A}`), 200],
    ['a stranger cannot read the receipts', await status(`${DB}/jm_receipts.json?shallow=true`), 401],
    ['YOU can read the receipts', await status(`${DB}/jm_receipts.json?shallow=true&auth=${A}`), 200],
    ['a stranger cannot read the ledger', await status(`${DB}/jm_ledger.json?shallow=true`), 401],
    ['YOU can read the ledger', await status(`${DB}/jm_ledger.json?shallow=true&auth=${A}`), 200],
    ['a stranger cannot read the reviews', await status(`${DB}/jm_reviews.json?shallow=true`), 401],
    ['a stranger cannot read the reservations', await status(`${DB}/jm_reservations.json?shallow=true`), 401],
    ['a stranger cannot read the waitlist', await status(`${DB}/jm_waitlist.json?shallow=true`), 401],
    ['a stranger cannot read the settings', await status(`${DB}/jm_settings.json?shallow=true`), 401],
    ['YOU can read the settings', await status(`${DB}/jm_settings.json?shallow=true&auth=${A}`), 200],
    ['a stranger cannot give themselves credit', await status(`${DB}/jm_ledger/zzprobe/e1.json`, { method: 'PUT', headers: J, body: JSON.stringify({ cents: 5000, t: 'x', at: 1 }) }), 401],
  ];
  // a guest who is not signed in can still place an order and leave a review (then you delete the tests), and cannot read or change them afterwards
  const orderBody = JSON.stringify({ no: 1, loc: 'probe', name: 'probe', ph: '0', items: '[]', totalCents: 0, status: 'new', at: 1 });
  const or1 = await fetch(`${DB}/jm_orders/zzprobe.json`, { method: 'PUT', headers: J, body: orderBody });
  probes.push(['a guest can place an order', or1.status, 200]);
  probes.push(['a guest cannot change an order afterwards', await status(`${DB}/jm_orders/zzprobe.json`, { method: 'PUT', headers: J, body: orderBody }), 401]);
  probes.push(['a guest cannot read an order', await status(`${DB}/jm_orders/zzprobe.json`), 401]);
  await status(`${DB}/jm_orders/zzprobe.json?auth=${A}`, { method: 'DELETE' });
  const rv1 = await fetch(`${DB}/jm_reviews/zzprobe.json`, { method: 'PUT', headers: J, body: JSON.stringify({ stars: 5, at: 1 }) });
  probes.push(['a guest can leave a review', rv1.status, 200]);
  await status(`${DB}/jm_reviews/zzprobe.json?auth=${A}`, { method: 'DELETE' });
  let ok = true;
  for (const [name, got, want] of probes) { const good = got === want || (want === 401 && got === 403); if (!good) ok = false; log((good ? 'OK   ' : 'FAIL ') + name + ' (HTTP ' + got + ')'); }
  if (!ok) { const rb = await put(liveText); log('A check failed - put your old rules back automatically -> HTTP ' + rb.status); return report(); }
  log('ALL CHECKS PASSED. The Johnny Mac database places exist and are private. The app still saves on each phone until the app switch is turned on (Claude does that after you say it worked). To undo: bash undo-johnny-rules.sh');
  await report();
})();
NODE
node /tmp/deploy-johnny-rules.js
