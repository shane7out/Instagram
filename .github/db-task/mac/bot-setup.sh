#!/bin/bash
# Run on the Mac (after owner-setup.sh):
#   curl -sL --retry 8 --retry-delay 1 --connect-timeout 15 --speed-limit 3000 --speed-time 6 --max-time 150 "https://raw.githubusercontent.com/shane7out/Instagram/claude/master-file-e6ofy0/.github/db-task/mac/bot-setup.sh?$(date +%s)" -o /tmp/bot-setup.sh && bash /tmp/bot-setup.sh
#
# AUTOMATION SIGN-IN (option A). Makes a SECOND, separate login used only by the screenshot-adding automation on GitHub, so that after the dashboard
# lock the "send Claude a screenshot and it goes into the system" flow keeps working. It is NOT your owner login and it does not touch your owner login.
# What it does:
#   1. creates the automation user (a made-up address that is not a real mailbox, and a long random password) with Google's admin service,
#   2. proves that user can sign in,
#   3. saves its id (a random code, not a password) on this Mac in ~/.lvr/bot-uid so the lock script can allow it,
#   4. walks you through pasting the two values into GitHub as secrets: it copies each one to your clipboard, you paste it into GitHub, and it clears the clipboard.
# The password is never printed, never written to a file, and never sent to Claude or to the repo. It changes NO database rules and NO data.
set +e
export PATH="/Users/mac/Downloads/google-cloud-sdk/bin:/Users/mac/.local/bin:$PATH"
cat > /tmp/bot-setup.js <<'NODE'
const { execSync } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path'), crypto = require('crypto');
const PROJECT = 'lvr-data-a60c1', DB = 'https://lvr-data-a60c1-default-rtdb.firebaseio.com';
const mask = s => String(s).replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[EMAIL]').replace(/AIza[0-9A-Za-z_-]{20,}/g, '[KEY]').replace(/ya29\.[0-9A-Za-z._-]+/g, '[TOKEN]');
const out = [], log = s => { const m = mask(s); out.push(m); console.log(m); };
function ask(q) { const fd = fs.openSync('/dev/tty', 'r'); process.stdout.write(q); let buf = '', b = Buffer.alloc(1); while (fs.readSync(fd, b, 0, 1) > 0) { const c = b.toString(); if (c === '\n') break; buf += c; } fs.closeSync(fd); return buf; }
const clip = s => { try { execSync('pbcopy', { input: s }); return true; } catch (e) { return false; } };
async function report() { try { await fetch(DB + '/_debug/botsetup.json', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(out.join('\n').slice(0, 3000)) }); console.log('\nSENT result - tell Claude it is done'); } catch (e) {} }
(async () => {
  let TOKEN = ''; try { TOKEN = execSync('gcloud auth print-access-token', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch (e) {}
  if (!TOKEN) { log('No gcloud login found - nothing changed.'); return report(); }
  const dir = path.join(os.homedir(), '.lvr'); const uidFile = path.join(dir, 'bot-uid');
  if (fs.existsSync(uidFile)) { log('An automation user was already made on this Mac (' + uidFile + '). Nothing changed. If the GitHub secrets are lost, tell Claude and we will reset the password.'); return report(); }
  const key = await (await fetch(DB + '/ownerAuth/apiKey.json')).json().catch(() => null);
  if (!key) { log('The web key is not stored yet. Run owner-setup.sh first - nothing changed.'); return report(); }
  const email = 'automation-' + crypto.randomBytes(5).toString('hex') + '@lvr-automation.example';
  const pw = crypto.randomBytes(24).toString('base64url');
  const H = { Authorization: 'Bearer ' + TOKEN, 'x-goog-user-project': PROJECT, 'Content-Type': 'application/json' };
  const cr = await fetch(`https://identitytoolkit.googleapis.com/v1/projects/${PROJECT}/accounts`, { method: 'POST', headers: H, body: JSON.stringify({ email, password: pw, emailVerified: true, displayName: 'LVR screenshot automation' }) });
  const cj = await cr.json().catch(() => ({}));
  log('Create the automation user -> HTTP ' + cr.status + (cr.ok ? '' : ' (' + mask((cj.error && cj.error.message) || '').slice(0, 140) + ')'));
  if (!cr.ok || !cj.localId) { log('Could not create it - nothing else changed.'); return report(); }
  const si = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${encodeURIComponent(key)}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password: pw, returnSecureToken: true }) });
  const sj = await si.json().catch(() => ({}));
  log('The automation user can sign in -> HTTP ' + si.status);
  if (!si.ok || sj.localId !== cj.localId) { log('Sign-in test failed - nothing saved. Tell Claude.'); return report(); }
  fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(uidFile, cj.localId + '\n', { mode: 0o600 });
  log('Saved the automation id on this Mac (' + uidFile + '). That id is not a password.');
  console.log('\n==== NOW PUT TWO VALUES INTO GITHUB (about 2 minutes) ====');
  console.log('1. Open https://github.com/shane7out/Instagram/settings/secrets/actions/new');
  console.log('2. Name:  LVR_BOT_EMAIL   (type exactly that name)');
  if (!clip(email)) { log('Could not use the clipboard. Stop here and tell Claude - nothing sensitive was shown.'); return report(); }
  ask('   The value is on your clipboard. Paste it into the big "Secret" box, click "Add secret", then press Return here: ');
  console.log('3. Open https://github.com/shane7out/Instagram/settings/secrets/actions/new again.');
  console.log('4. Name:  LVR_BOT_PASSWORD   (type exactly that name)');
  clip(pw);
  ask('   The password is on your clipboard. Paste it into the "Secret" box, click "Add secret", then press Return here: ');
  clip('cleared');
  log('Clipboard cleared. BOT SETUP DONE: tell Claude "secrets added" and Claude will run a read-only check from GitHub.');
  await report();
})();
NODE
node /tmp/bot-setup.js
