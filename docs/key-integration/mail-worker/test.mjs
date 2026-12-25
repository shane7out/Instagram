// Run:  node docs/key-integration/mail-worker/test.mjs   (Node 20+; no network: the key list and Resend are faked)
import worker from './worker.js';
import assert from 'node:assert';
const { publicKey, privateKey } = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
const jwk = { ...(await crypto.subtle.exportKey('jwk', publicKey)), kid: 'k1', alg: 'RS256', use: 'sig' };
const b64 = o => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');
async function token(over) { const h = b64({ alg: 'RS256', kid: 'k1', typ: 'JWT' }), now = Math.floor(Date.now() / 1000), p = b64({ aud: 'proj', iss: 'https://securetoken.google.com/proj', sub: 'uidA', iat: now, exp: now + 3600, ...over }); const sig = Buffer.from(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', privateKey, new TextEncoder().encode(h + '.' + p))).toString('base64url'); return h + '.' + p + '.' + sig }
const sent = []; globalThis.fetch = async (u, o) => { if (String(u).includes('googleapis.com/service_accounts')) return new Response(JSON.stringify({ keys: [jwk] })); if (String(u).includes('api.resend.com')) { sent.push(JSON.parse(o.body)); return new Response(JSON.stringify({ id: 'r1' })); } throw new Error('unexpected ' + u) };
const kv = new Map(); const KV = { get: async k => kv.get(k) || null, put: async (k, v) => { kv.set(k, v) } };
const env = { RESEND_KEY: 'x', FROM: "Johnny Mac's <hello@example.com>", REPLY_TO: 'hello@example.com', ALLOWED_UIDS: 'uidA', PROJECT_ID: 'proj', DAILY_CAP: '2', MAIL_KV: KV };
const call = async (tok, body, method) => { const r = await worker.fetch(new Request('https://w.example/', { method: method || 'POST', headers: { 'Content-Type': 'application/json', 'Origin': 'https://keytechnologies.si', ...(tok ? { Authorization: 'Bearer ' + tok } : {}) }, body: method === 'GET' ? undefined : JSON.stringify(body) }), env); return [r.status, await r.json()] };
const good = { to: 'a@b.com', subject: 'Hi', text: 'Hello' };
assert.deepStrictEqual((await call(null, good))[0], 401, 'no token');
assert.deepStrictEqual((await call(await token({ sub: 'other' }), good))[0], 401, 'wrong user');
assert.deepStrictEqual((await call(await token({ exp: 1 }), good))[0], 401, 'expired');
assert.deepStrictEqual((await call(await token({ aud: 'nope' }), good))[0], 401, 'wrong project');
assert.deepStrictEqual((await call(await token(), { ...good, to: 'bad' }))[0], 400, 'bad address');
assert.deepStrictEqual((await call(await token(), { ...good, subject: 'a\nb' }))[0], 400, 'header injection');
assert.deepStrictEqual((await call(await token(), good))[0], 200, 'sends');
assert.strictEqual(sent[0].to[0], 'a@b.com'); assert.ok(sent[0].headers['List-Unsubscribe'].includes('hello@example.com'));
assert.deepStrictEqual((await call(await token(), good))[0], 409, 'duplicate');
assert.deepStrictEqual((await call(await token(), { ...good, to: 'c@d.com' }))[0], 200, 'second');
assert.deepStrictEqual((await call(await token(), { ...good, to: 'e@f.com' }))[0], 429, 'cap');
assert.deepStrictEqual((await call(await token(), good, 'GET'))[0], 405, 'method');
console.log('mail worker: all checks passed');
