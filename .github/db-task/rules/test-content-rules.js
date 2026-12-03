/* Emulator test for the key_content rules (ads and articles that Shane approves). Run by run-content-rules-test.sh */
const NS = 'demo-lvr-default-rtdb', BASE = 'http://127.0.0.1:9000';
const b64u = o => Buffer.from(JSON.stringify(o)).toString('base64url');
const jwt = uid => b64u({ alg: 'none', typ: 'JWT' }) + '.' + b64u({ uid, user_id: uid, sub: uid, iat: Math.floor(Date.now() / 1000) }) + '.';
const TOK = { owner: jwt('TESTOWNER'), treasurer: jwt('TESTTREASURER'), other: jwt('SOMEONE-ELSE') };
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
const item = x => Object.assign({ type: 'ad', title: 'Data stolen today can be unlocked later', body: '[{"p":"Hello"}]', at: { '.sv': 'timestamp' } }, x || {});
const A = '/key_content/approved/', N = '/key_content/notes/';
(async () => {
  await t('anyone can read the approved list', 'anon', 'GET', '/key_content/approved', undefined, true);
  await t('a stranger cannot read the folder above it', 'anon', 'GET', '/key_content', undefined, false);
  await t('a stranger cannot read the notes', 'anon', 'GET', '/key_content/notes', undefined, false);
  await t('a stranger cannot approve', 'anon', 'PUT', A + 'ad-one', item(), false);
  await t('a signed-in stranger cannot approve', 'other', 'PUT', A + 'ad-one', item(), false);
  await t('the Treasury account cannot approve', 'treasurer', 'PUT', A + 'ad-one', item(), false);
  await t('the owner approves an ad', 'owner', 'PUT', A + 'ad-one', item(), true);
  await t('the owner approves an article with a link, sources and image', 'owner', 'PUT', A + 'art-two', item({ type: 'article', summary: 'Short.', sources: 'NIST', link: 'https://keytechnologies.si/guides/x.html', image: '/content/img/a.png' }), true);
  await t('anyone can read one approved item', 'anon', 'GET', A + 'ad-one', undefined, true);
  await t('a stranger cannot change an approved item', 'anon', 'PATCH', A + 'ad-one', { title: 'Hacked title' }, false);
  await t('a stranger cannot delete an approved item', 'anon', 'DELETE', A + 'ad-one', undefined, false);
  await t('an unknown type is refused', 'owner', 'PUT', A + 'bad-a', item({ type: 'script' }), false);
  await t('a made-up time is refused', 'owner', 'PUT', A + 'bad-b', item({ at: 5 }), false);
  await t('an item with no body is refused', 'owner', 'PUT', A + 'bad-c', (() => { const x = item(); delete x.body; return x; })(), false);
  await t('an oversize body is refused', 'owner', 'PUT', A + 'bad-d', item({ body: 'x'.repeat(30001) }), false);
  await t('an extra field is refused', 'owner', 'PUT', A + 'bad-e', item({ hack: 1 }), false);
  await t('an image outside /content/img is refused', 'owner', 'PUT', A + 'bad-f', item({ image: 'https://evil.example/x.png' }), false);
  await t('a javascript: link is refused', 'owner', 'PUT', A + 'bad-g', item({ link: 'javascript:alert(1)' }), false);
  await t('an http (not https) link is refused', 'owner', 'PUT', A + 'bad-h', item({ link: 'http://example.com' }), false);
  await t('a bad id (capital letters) is refused', 'owner', 'PUT', A + 'BadId', item(), false);
  await t('a too-short id is refused', 'owner', 'PUT', A + 'ab', item(), false);
  await t('the owner takes an item down', 'owner', 'DELETE', A + 'art-two', undefined, true);
  await t('a stranger cannot write a note', 'anon', 'PUT', N + 'ad-one', { decision: 'approved', at: { '.sv': 'timestamp' } }, false);
  await t('the owner writes a not-approved note with a reason', 'owner', 'PUT', N + 'ad-one', { decision: 'not-approved', reason: 'Make it shorter', at: { '.sv': 'timestamp' } }, true);
  await t('the owner reads the notes', 'owner', 'GET', N + 'ad-one', undefined, true);
  await t('a stranger cannot read a note', 'anon', 'GET', N + 'ad-one', undefined, false);
  await t('a note with an unknown decision is refused', 'owner', 'PUT', N + 'ad-two', { decision: 'maybe', at: { '.sv': 'timestamp' } }, false);
  await t('an over-long reason is refused', 'owner', 'PUT', N + 'ad-two', { decision: 'not-approved', reason: 'x'.repeat(1001), at: { '.sv': 'timestamp' } }, false);
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
