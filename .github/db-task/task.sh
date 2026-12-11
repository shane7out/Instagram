#!/bin/bash
# One-shot, READ-ONLY plus one throwaway probe account: find out exactly why the leaderboard sign-up probe got HTTP 400
# (deploy-key-lb.sh run on the Mac, 2026-12-11). Reads the public Web API key already stored at ownerAuth/apiKey, tries
# one real sign-up with a disposable probe email/password, and prints Firebase's own error reason. Writes nothing to the
# leaderboard or any real data; the probe account this creates (if sign-up is actually open) is deleted again at the end.
set +e
cat > /tmp/probe-signup.js <<'NODE'
const DB = 'https://lvr-data-a60c1-default-rtdb.firebaseio.com';
(async () => {
  const kr = await fetch(DB + '/ownerAuth/apiKey.json', { signal: AbortSignal.timeout(20000) });
  if (!kr.ok) { console.log('Could not read the API key (HTTP ' + kr.status + ')'); return; }
  const apiKey = await kr.json();
  if (!apiKey) { console.log('API key field is empty'); return; }
  const rnd = Math.random().toString(36).slice(2, 8);
  const su = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=' + encodeURIComponent(apiKey), {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'lb-probe-' + rnd + '@kt-lb.invalid', password: 'probe-' + rnd + '-xx', returnSecureToken: true }),
    signal: AbortSignal.timeout(20000)
  });
  const body = await su.json().catch(() => ({}));
  console.log('sign-up probe: HTTP ' + su.status);
  console.log('body: ' + JSON.stringify(body));
  if (body && body.error && body.error.message === 'OPERATION_NOT_ALLOWED') {
    console.log('CONFIRMED: Email/Password sign-in is switched OFF for this project (Firebase Console > Authentication > Sign-in method). That is the one thing to turn on; nothing else is wrong.');
  } else if (su.ok && body.idToken) {
    console.log('Sign-up actually worked here. Deleting the throwaway probe account...');
    const del = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:delete?key=' + encodeURIComponent(apiKey), {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken: body.idToken }), signal: AbortSignal.timeout(20000)
    });
    console.log('cleanup delete -> HTTP ' + del.status + '. Sign-up is open; the earlier 400 may have been a one-off network/timing issue on the Mac, not a setting.');
  } else {
    console.log('Some other reason (see body above), not the common "disabled" case.');
  }
})().catch(e => console.log('ERROR: ' + e.message));
NODE
node /tmp/probe-signup.js
