/* Emulator test for the key_lb rules (games leaderboard). Run by run-lb-rules-test.sh */
const NS = 'demo-lvr-default-rtdb', BASE = 'http://127.0.0.1:9000';
const b64u = o => Buffer.from(JSON.stringify(o)).toString('base64url');
const jwt = uid => b64u({ alg: 'none', typ: 'JWT' }) + '.' + b64u({ uid, user_id: uid, sub: uid, iat: Math.floor(Date.now() / 1000) }) + '.';
const U1 = 'uid1uid1uid1uid1uid1uid1uid1', U2 = 'uid2uid2uid2uid2uid2uid2uid2';
const TOK = { owner: jwt('TESTOWNER'), treasurer: jwt('TESTTREASURER'), u1: jwt(U1), u2: jwt(U2) };
async function call(who, method, p, body) {
  const auth = TOK[who] ? '&auth=' + TOK[who] : '';
  const r = await fetch(`${BASE}${p}.json?ns=${NS}${auth}`, { method, headers: { 'Content-Type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) });
  return { s: r.status, t: await r.text() };
}
let pass = 0, fail = 0;
const t = async (name, who, method, p, body, allow) => { const r = await call(who, method, p, body), ok = (r.s === 200) === allow; ok ? pass++ : fail++; console.log((ok ? 'PASS' : 'FAIL') + '  [' + who + '] ' + name + (ok ? '' : '  (HTTP ' + r.s + ' ' + r.t.replace(/\s+/g, ' ').slice(0, 160) + ')')); };
const L = '/key_lb';
(async () => {
  await t('a stranger cannot claim a name', 'anon', 'PUT', L + '/names/ann', U1, false);
  await t('a name with a capital letter in the key is refused', 'u1', 'PUT', L + '/names/Ann', U1, false);
  await t('a name that is too short is refused', 'u1', 'PUT', L + '/names/an', U1, false);
  await t('a name claimed for somebody else is refused', 'u1', 'PUT', L + '/names/ann', U2, false);
  await t('a player claims a name for themselves', 'u1', 'PUT', L + '/names/ann', U1, true);
  await t('the same name cannot be taken by another player', 'u2', 'PUT', L + '/names/ann', U2, false);
  await t('the owner of a name cannot overwrite it either', 'u1', 'PUT', L + '/names/ann', U1, false);
  await t('anyone can check one name', 'anon', 'GET', L + '/names/ann', undefined, true);
  await t('nobody but the owner can list the names', 'anon', 'GET', L + '/names', undefined, false);
  await t('a player cannot make a profile before the name is theirs', 'u2', 'PUT', L + '/players/' + U2, { name: 'Ann', at: 1 }, false);
  await t('a player makes their profile', 'u1', 'PUT', L + '/players/' + U1, { name: 'Ann', at: 1 }, true);
  await t('a profile with a made-up field is refused', 'u1', 'PUT', L + '/players/' + U1, { name: 'Ann', at: 1, vip: true }, false);
  await t('a stranger cannot read a profile', 'anon', 'GET', L + '/players/' + U1, undefined, false);
  await t('the player can read their own profile', 'u1', 'GET', L + '/players/' + U1, undefined, true);
  await t('another player cannot write to this profile', 'u2', 'PATCH', L + '/players/' + U1, { 'g/catch': 5 }, false);
  await t('a first score is saved', 'u1', 'PATCH', L + '/players/' + U1, { 'g/catch': 40, 'mg/2026-12/catch': 40 }, true);
  await t('a score above the cap for the game is refused', 'u1', 'PATCH', L + '/players/' + U1, { 'g/catch': 151 }, false);
  await t('a negative score is refused', 'u1', 'PATCH', L + '/players/' + U1, { 'g/match': -1 }, false);
  await t('a fractional score is refused', 'u1', 'PATCH', L + '/players/' + U1, { 'g/match': 10.5 }, false);
  await t('an unknown game is refused', 'u1', 'PATCH', L + '/players/' + U1, { 'g/poker': 10 }, false);
  await t('a lower score cannot replace a higher one', 'u1', 'PATCH', L + '/players/' + U1, { 'g/catch': 10 }, false);
  await t('a higher score replaces it', 'u1', 'PATCH', L + '/players/' + U1, { 'g/catch': 55, 'mg/2026-12/catch': 55 }, true);
  await t('a bad month key is refused', 'u1', 'PATCH', L + '/players/' + U1, { 'mg/2026-13/catch': 5 }, false);
  await t('the name in a profile cannot be changed', 'u1', 'PUT', L + '/players/' + U1 + '/name', 'Annie', false);
  // board
  await t('the board entry must match the saved scores', 'u1', 'PUT', L + '/board/all/' + U1, { n: 'Ann', t: 999 }, false);
  await t('the board entry with the right total is saved', 'u1', 'PUT', L + '/board/all/' + U1, { n: 'Ann', t: 55 }, true);
  await t('the board entry cannot carry another name', 'u1', 'PUT', L + '/board/all/' + U1, { n: 'Bob', t: 55 }, false);
  await t('the monthly entry with the right total is saved', 'u1', 'PUT', L + '/board/m/2026-12/' + U1, { n: 'Ann', t: 55 }, true);
  await t('a monthly entry for a month with no scores is refused', 'u1', 'PUT', L + '/board/m/2026-11/' + U1, { n: 'Ann', t: 10 }, false);
  await t('nobody else can write to my board entry', 'u2', 'PUT', L + '/board/all/' + U1, { n: 'Ann', t: 55 }, false);
  await t('a stranger cannot write a board entry', 'anon', 'PUT', L + '/board/all/' + U2, { n: 'Zed', t: 5 }, false);
  await t('anyone can read the board', 'anon', 'GET', L + '/board/all', undefined, true);
  await t('anyone can read the monthly board', 'anon', 'GET', L + '/board/m/2026-12', undefined, true);
  await t('a stranger cannot read the whole leaderboard folder', 'anon', 'GET', L, undefined, false);
  await t('the owner can read everything', 'owner', 'GET', L, undefined, true);
  await t('the owner can remove a player from the board', 'owner', 'DELETE', L + '/board/all/' + U1, undefined, true);
  await t('a new game (stack) score is saved', 'u1', 'PATCH', L + '/players/' + U1, { 'g/stack': 60 }, true);
  await t('the stack cap is 150', 'u1', 'PATCH', L + '/players/' + U1, { 'g/stack': 151 }, false);
  await t('the rush cap is 100', 'u1', 'PATCH', L + '/players/' + U1, { 'g/rush': 101 }, false);
  await t('a rush score is saved', 'u1', 'PATCH', L + '/players/' + U1, { 'g/rush': 80 }, true);
  // moderation: the PIN account (treasurer) can remove and block a player
  await t('a player cannot ban anyone', 'u1', 'PUT', L + '/banned/' + U2, true, false);
  await t('the PIN account can read the whole leaderboard folder', 'treasurer', 'GET', L, undefined, true);
  await t('the PIN account can block a player', 'treasurer', 'PUT', L + '/banned/' + U1, true, true);
  await t('a blocked player cannot save a score', 'u1', 'PATCH', L + '/players/' + U1, { 'g/catch': 70 }, false);
  await t('a blocked player cannot write a board entry', 'u1', 'PUT', L + '/board/all/' + U1, { n: 'Ann', t: 55 }, false);
  await t('the PIN account can remove a player profile', 'treasurer', 'DELETE', L + '/players/' + U1, undefined, true);
  await t('the PIN account can unblock', 'treasurer', 'DELETE', L + '/banned/' + U1, undefined, true);
  console.log(`${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})();
