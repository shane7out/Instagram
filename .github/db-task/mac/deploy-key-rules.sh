#!/bin/bash
# Run on the Mac AFTER owner-setup.sh (owner-login.sh does that) and after the Key Technologies owner tools have been
# re-deployed with the sign-in button (keytech-lockdown.sh does both in the right order):
#   curl -sL --retry 8 --retry-delay 1 --connect-timeout 15 --speed-limit 3000 --speed-time 6 --max-time 150 "https://raw.githubusercontent.com/shane7out/Instagram/claude/master-file-e6ofy0/.github/db-task/mac/deploy-key-rules.sh?$(date +%s)" -o /tmp/deploy-key-rules.sh && bash /tmp/deploy-key-rules.sh
#
# Locks YOUR Key Technologies data to YOUR login: the lead list (names, emails, phones), the page-view log and the CRM can then
# be READ only by you, signed in. Website visitors can still SEND a lead and still be counted, but can no longer read, change
# or delete anything. Also stops anyone replacing the stored sign-in key. Same safety as deploy-owner-rules.sh: it saves a copy
# of your current rules first, only ADDS these nine sections (the Key Rewards ledger is the fifth, the giveaway claim links the sixth, the dine-and-earn receipts the seventh, the page-visit log the eighth, the standing waiting list the ninth), reads the result back, runs live checks, and PUTS YOUR OLD RULES
# BACK AUTOMATICALLY if any check fails. To undo later by hand:  bash undo-key-rules.sh
set +e
export PATH="/Users/mac/Downloads/google-cloud-sdk/bin:/Users/mac/.local/bin:$PATH"
cat > /tmp/deploy-key-rules.js <<'NODE'
const { execSync } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');
const DB = 'https://lvr-data-a60c1-default-rtdb.firebaseio.com';
const FRAG = 'https://raw.githubusercontent.com/shane7out/Instagram/claude/master-file-e6ofy0/.github/db-task/rules/key-rules-owner.json?cb=' + Date.now();
const SECTIONS = ['ownerAuth', 'key_leads', 'key_pageviews', 'kt_crm', 'rr_ledger', 'key_giveaways', 'key_dine', 'key_visits', 'key_waitlist', 'key_ideas', 'key_settings', 'key_quest', 'key_content'];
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
async function report() { try { await fetch(DB + '/_debug/keyrules.json', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(out.join('\n').slice(0, 6000)) }); console.log('\nSENT result - tell Claude it is done'); } catch (e) {} }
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
    ['a stranger cannot read the quest folder', await status(`${DB}/key_quest.json`), 401],
    ['a stranger cannot list the quest players', await status(`${DB}/key_quest/players.json?shallow=true`), 401],
    ['YOU can read the leads', await status(`${DB}/key_leads/leads.json?shallow=true&auth=${A}`), 200],
    ['a stranger cannot read the page views', await status(`${DB}/key_pageviews/hits.json?shallow=true`), 401],
    ['YOU can read the page views', await status(`${DB}/key_pageviews/hits.json?shallow=true&auth=${A}`), 200],
    ['a stranger cannot read the CRM', await status(`${DB}/kt_crm/prospects.json?shallow=true`), 401],
    ['YOU can read the CRM', await status(`${DB}/kt_crm/prospects.json?shallow=true&auth=${A}`), 200],
    ['a stranger cannot read the Key Rewards ledger', await status(`${DB}/rr_ledger.json?shallow=true`), 401],
    ['YOU can read the Key Rewards ledger', await status(`${DB}/rr_ledger.json?shallow=true&auth=${A}`), 200],
    ['a stranger cannot read the giveaway list', await status(`${DB}/key_giveaways.json?shallow=true`), 401],
    ['YOU can read the giveaway list', await status(`${DB}/key_giveaways.json?shallow=true&auth=${A}`), 200],
    ['a stranger cannot read the receipts', await status(`${DB}/key_dine.json?shallow=true`), 401],
    ['YOU can read the receipts', await status(`${DB}/key_dine.json?shallow=true&auth=${A}`), 200],
    ['a stranger cannot make a dine-and-earn offer', await status(`${DB}/key_dine/zzprobe.json`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ rest: 'x', keys: 1, createdAt: 1 }) }), 401],
    ['a stranger cannot read who looked at the pages', await status(`${DB}/key_visits.json?shallow=true`), 401],
    ['YOU can read who looked at the pages', await status(`${DB}/key_visits.json?shallow=true&auth=${A}`), 200],
    ['a stranger cannot read the waiting list', await status(`${DB}/key_waitlist.json?shallow=true`), 401],
    ['YOU can read the waiting list', await status(`${DB}/key_waitlist.json?shallow=true&auth=${A}`), 200],
    ['a visitor can read the sign-up pause switch', await status(`${DB}/key_settings/signupsPaused.json`), 200],
    ['a stranger cannot read the settings folder', await status(`${DB}/key_settings.json`), 401],
    ['a stranger cannot flip the sign-up pause switch', await status(`${DB}/key_settings/signupsPaused.json`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: 'false' }), 401],
    ['a stranger cannot make a giveaway', await status(`${DB}/key_giveaways/zzprobe.json`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ label: 'x', keys: 1, createdAt: 1 }) }), 401],
    ['a stranger cannot write to the Key Rewards ledger', await status(`${DB}/rr_ledger/wallets/zzprobe.json`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'x', type: 'Other', t: 1 }) }), 401],
  ];
  // a visitor can still send a lead (then you delete the test lead), and cannot change it afterwards
  const lr = await fetch(`${DB}/key_leads/leads.json`, { method: 'POST', headers: J, body: JSON.stringify({ source: 'zz_probe' }) });
  probes.push(['a visitor can still send a lead', lr.status, 200]);
  let leadId = ''; try { leadId = (await lr.json()).name || ''; } catch (e) {}
  if (leadId) probes.push(['a visitor cannot change a lead afterwards', await status(`${DB}/key_leads/leads/${leadId}.json`, { method: 'PUT', headers: J, body: JSON.stringify({ source: 'zz_probe', email: 'x@y.zz' }) }), 401]);
  if (leadId) await status(`${DB}/key_leads/leads/${leadId}.json?auth=${A}`, { method: 'DELETE' });
  // the page counter still works (then you delete the test hit)
  const pr2 = await fetch(`${DB}/key_pageviews/hits/zz_probe.json`, { method: 'POST', headers: J, body: JSON.stringify({ t: Date.now() }) });
  probes.push(['the page counter still works', pr2.status, 200]);
  await status(`${DB}/key_pageviews/hits/zz_probe.json?auth=${A}`, { method: 'DELETE' });
  // visit replays (2026-12-12): the website can still add a replay chunk, a stranger cannot read it, and you can (then you delete the test chunk)
  const rp = await fetch(`${DB}/key_pageviews/replay/zzprobe01.json`, { method: 'POST', headers: J, body: JSON.stringify({ t: Date.now(), e: '[]', i: 0, w: 390 }) });
  probes.push(['a visit replay chunk can still be added', rp.status, 200]);
  probes.push(['a stranger cannot read the replays', await status(`${DB}/key_pageviews/replay.json?shallow=true`), 401]);
  probes.push(['YOU can read the replays', await status(`${DB}/key_pageviews/replay.json?shallow=true&auth=${A}`), 200]);
  await status(`${DB}/key_pageviews/replay/zzprobe01.json?auth=${A}`, { method: 'DELETE' });
  // approved ads and articles (key_content): anyone may read the approved list, only you may approve, and your approve works
  probes.push(['a visitor can read the approved news list', await status(`${DB}/key_content/approved.json?shallow=true`), 200]);
  probes.push(['a stranger cannot read the review notes', await status(`${DB}/key_content/notes.json?shallow=true`), 401]);
  const NEWS = JSON.stringify({ type: 'ad', title: 'Probe item', body: '[]', at: { '.sv': 'timestamp' } });
  probes.push(['a stranger cannot approve a news item', await status(`${DB}/key_content/approved/zz-probe.json`, { method: 'PUT', headers: J, body: NEWS }), 401]);
  probes.push(['YOU can approve a news item', await status(`${DB}/key_content/approved/zz-probe.json?auth=${A}`, { method: 'PUT', headers: J, body: NEWS }), 200]);
  await status(`${DB}/key_content/approved/zz-probe.json?auth=${A}`, { method: 'DELETE' });
  let ok = true;
  for (const [name, got, want] of probes) { const good = got === want || (want === 401 && got === 403); if (!good) ok = false; log((good ? 'OK   ' : 'FAIL ') + name + ' (HTTP ' + got + ')'); }
  if (!ok) { const rb = await put(liveText); log('A check failed - put your old rules back automatically -> HTTP ' + rb.status); return report(); }
  // mark the new rules as live for the sign-up page: the sign-up switch is set to open (only if it has never been set)
  try { const cur = (await (await fetch(`${DB}/key_settings/signupsPaused.json?auth=${A}`)).text()).trim(); if (cur === 'null') { const sp = await status(`${DB}/key_settings/signupsPaused.json?auth=${A}`, { method: 'PUT', headers: J, body: 'false' }); log('Sign-up switch set to open (HTTP ' + sp + ').'); } else log('Sign-up switch already set (' + cur + ').'); } catch (e) { log('Could not set the sign-up switch: ' + e.message); }
  log('ALL CHECKS PASSED. Your leads, page views and CRM are now readable only by you, signed in. To undo: bash undo-key-rules.sh');
  await report();
})();
NODE
node /tmp/deploy-key-rules.js
