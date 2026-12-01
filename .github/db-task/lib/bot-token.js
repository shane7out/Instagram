// Signs the db-task automation in to Firebase (its OWN user, not the owner) and hands the short-lived token to the task script as LVR_TOKEN.
// Needs two GitHub secrets: LVR_BOT_EMAIL and LVR_BOT_PASSWORD (Shane adds them in GitHub, never in chat). With no secrets it does nothing and
// never fails the job (the lists are still open until the owner lock is deployed). The token is masked in the log and lasts about an hour.
const fs = require('fs');
const DB = 'https://lvr-data-a60c1-default-rtdb.firebaseio.com';
(async () => {
  const email = process.env.LVR_BOT_EMAIL || '', pw = process.env.LVR_BOT_PASSWORD || '';
  if (!email || !pw) { console.log('automation sign-in: no secrets set, continuing without it (fine until the owner lock is on)'); return; }
  try {
    const key = await (await fetch(DB + '/ownerAuth/apiKey.json', { signal: AbortSignal.timeout(30000) })).json();
    if (!key) { console.log('automation sign-in: web key not stored, continuing without it'); return; }
    const r = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=' + encodeURIComponent(key), {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password: pw, returnSecureToken: true }), signal: AbortSignal.timeout(30000) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.idToken) { console.log('automation sign-in FAILED (HTTP ' + r.status + '): ' + String((j.error && j.error.message) || '').replace(/[^A-Z_ ]/g, '')); return; }
    console.log('::add-mask::' + j.idToken);
    fs.appendFileSync(process.env.GITHUB_ENV, 'LVR_TOKEN=' + j.idToken + '\nLVR_BOT_UID=' + j.localId + '\n');
    console.log('automation sign-in OK');
  } catch (e) { console.log('automation sign-in error: ' + e.message); }
})();
