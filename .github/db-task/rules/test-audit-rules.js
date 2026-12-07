/* Emulator test for the key_audit rules (owner action log: add-only). Run by run-audit-rules-test.sh */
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
const e = x => Object.assign({ actor: 'owner', action: 'approve-post', target: 'post-ai-security', at: { '.sv': 'timestamp' } }, x || {});
const A = '/key_audit/';
(async () => {
  await t('a stranger cannot read the log', 'anon', 'GET', '/key_audit', undefined, false);
  await t('a signed-in stranger cannot read the log', 'other', 'GET', '/key_audit', undefined, false);
  await t('a stranger cannot add an entry', 'anon', 'PUT', A + 'e1', e(), false);
  await t('a signed-in stranger cannot add an entry', 'other', 'PUT', A + 'e1', e(), false);
  await t('the owner adds an entry', 'owner', 'PUT', A + 'e1', e(), true);
  await t('the owner adds an entry with detail', 'owner', 'PUT', A + 'e2', e({ detail: 'Taken down after review' }), true);
  await t('the owner reads the log', 'owner', 'GET', '/key_audit', undefined, true);
  await t('an entry cannot be changed', 'owner', 'PUT', A + 'e1', e({ action: 'something-else' }), false);
  await t('an entry cannot be patched', 'owner', 'PATCH', A + 'e1', { actor: 'x' }, false);
  await t('an entry cannot be deleted', 'owner', 'DELETE', A + 'e1', undefined, false);
  await t('a made-up time is refused', 'owner', 'PUT', A + 'e3', e({ at: 5 }), false);
  await t('an entry with no action is refused', 'owner', 'PUT', A + 'e4', (() => { const x = e(); delete x.action; return x; })(), false);
  await t('an extra field is refused', 'owner', 'PUT', A + 'e5', e({ hack: 1 }), false);
  await t('an oversize detail is refused', 'owner', 'PUT', A + 'e6', e({ detail: 'x'.repeat(501) }), false);
  await t('a number instead of text is refused', 'owner', 'PUT', A + 'e7', e({ actor: 7 }), false);
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
