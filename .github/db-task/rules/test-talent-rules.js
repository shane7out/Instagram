/* Emulator test for the key_talent rules (public board of certified people; only the owner can list or remove). Run by run-talent-rules-test.sh */
const NS = 'demo-lvr-default-rtdb', BASE = 'http://127.0.0.1:9000';
const b64u = o => Buffer.from(JSON.stringify(o)).toString('base64url');
const jwt = uid => b64u({ alg: 'none', typ: 'JWT' }) + '.' + b64u({ uid, user_id: uid, sub: uid, iat: Math.floor(Date.now() / 1000) }) + '.';
const TOK = { owner: jwt('TESTOWNER'), other: jwt('SOMEONE-ELSE') };
async function call(who, method, p, body) {
  const auth = TOK[who] ? '&auth=' + TOK[who] : '';
  const r = await fetch(`${BASE}${p}.json?ns=${NS}${auth}`, { method, headers: { 'Content-Type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) });
  return { s: r.status, t: await r.text() };
}
let pass = 0, fail = 0;
const t = async (name, who, method, p, body, allow) => {
  const r = await call(who, method, p, body), ok = (r.s === 200) === allow;
  ok ? pass++ : fail++; console.log((ok ? 'PASS' : 'FAIL') + '  [' + who + '] ' + name + (ok ? '' : '  (HTTP ' + r.s + ' ' + r.t.replace(/\s+/g, ' ').slice(0, 200) + ')'));
};
const p = x => Object.assign({ name: 'Dana S.', level: 1, classes: 1, line: 'Can set up and use AI/SI tools for small tasks', code: 'KT-AB12-CD34', at: 1760000000000 }, x || {});
const A = '/key_talent/profiles/';
(async () => {
  await t('anyone can read the board', 'anon', 'GET', '/key_talent/profiles', undefined, true);
  await t('a stranger cannot read the folder above it', 'anon', 'GET', '/key_talent', undefined, false);
  await t('a stranger cannot list someone', 'anon', 'PUT', A + 'kt-ab12-cd34', p(), false);
  await t('a signed-in stranger cannot list someone', 'other', 'PUT', A + 'kt-ab12-cd34', p(), false);
  await t('the owner lists a person', 'owner', 'PUT', A + 'kt-ab12-cd34', p(), true);
  await t('anyone can read one profile', 'anon', 'GET', A + 'kt-ab12-cd34', undefined, true);
  await t('a stranger cannot change a profile', 'anon', 'PATCH', A + 'kt-ab12-cd34', { level: 99 }, false);
  await t('a stranger cannot remove a profile', 'anon', 'DELETE', A + 'kt-ab12-cd34', undefined, false);
  await t('the owner changes a level', 'owner', 'PUT', A + 'kt-ab12-cd34', p({ level: 2, classes: 2 }), true);
  await t('a profile with no code is refused', 'owner', 'PUT', A + 'kt-no-code1', (() => { const x = p(); delete x.code; return x; })(), false);
  await t('a bad code is refused', 'owner', 'PUT', A + 'kt-bad-code1', p({ code: 'hello' }), false);
  await t('level 0 is refused', 'owner', 'PUT', A + 'kt-lv0-aaaa', p({ level: 0 }), false);
  await t('text as a level is refused', 'owner', 'PUT', A + 'kt-lvx-aaaa', p({ level: 'high' }), false);
  await t('an email field is refused (no contact details on the board)', 'owner', 'PUT', A + 'kt-eml-aaaa', p({ email: 'a@b.com' }), false);
  await t('a phone field is refused', 'owner', 'PUT', A + 'kt-phn-aaaa', p({ phone: '7025550100' }), false);
  await t('an over-long line is refused', 'owner', 'PUT', A + 'kt-lng-aaaa', p({ line: 'x'.repeat(161) }), false);
  await t('an id with capitals is refused', 'owner', 'PUT', A + 'KT-CAP-AAAA', p(), false);
  await t('the owner removes a profile', 'owner', 'DELETE', A + 'kt-ab12-cd34', undefined, true);
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
