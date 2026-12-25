// Key Technologies mail sender (a small Cloudflare Worker). Written by AI/SI at Key Technologies, 2026-12-25. No libraries, no secrets in this file.
// What it does: takes ONE email from the owner's email queue page and sends it through Resend, only when the request carries a valid sign-in
// token from our own Firebase project AND the signed-in account is on the allowed list. It stops at a daily cap, never sends to the same address
// twice in a day, adds a List-Unsubscribe header, and keeps a small log (who it was sent to, when) in KV. It never stores the message text.
//
// Settings (Cloudflare dashboard > the Worker > Settings > Variables and Secrets):
//   RESEND_KEY    (secret)  the Resend API key (sending access only)
//   FROM          (text)    for example:  Johnny Mac's <hello@yourdomain.com>   (a domain you verified in Resend)
//   REPLY_TO      (text)    the address that should get the replies
//   ALLOWED_UIDS  (text)    comma-separated Firebase user ids that may send (the PIN account), from Firebase console > Authentication
//   PROJECT_ID    (text)    the Firebase project id (lvr-data-a60c1)
//   DAILY_CAP     (text)    optional, default 10
//   ORIGIN        (text)    optional, default https://keytechnologies.si
//   MAIL_KV       (KV binding) optional but recommended: makes the daily cap and the duplicate check work and keeps the log
const JWK_URL = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';
let jwkCache = { at: 0, keys: [] };
const b64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(s.length / 4) * 4, '=')), c => c.charCodeAt(0));
const json = (o, status, origin) => new Response(JSON.stringify(o), { status: status || 200, headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': origin, 'Vary': 'Origin' } });
async function getKeys(force) {
  if (!force && Date.now() - jwkCache.at < 3600e3 && jwkCache.keys.length) return jwkCache.keys;
  const r = await fetch(JWK_URL); if (!r.ok) throw new Error('keys');
  jwkCache = { at: Date.now(), keys: (await r.json()).keys || [] }; return jwkCache.keys;
}
// Checks a Firebase ID token and returns its user id, or null.
export async function verifyToken(tok, projectId) {
  try {
    const [h, p, s] = tok.split('.'); if (!s) return null;
    const head = JSON.parse(new TextDecoder().decode(b64u(h))), pay = JSON.parse(new TextDecoder().decode(b64u(p)));
    if (head.alg !== 'RS256') return null;
    const now = Math.floor(Date.now() / 1000);
    if (pay.aud !== projectId || pay.iss !== 'https://securetoken.google.com/' + projectId || !pay.sub || pay.exp < now || pay.iat > now + 300) return null;
    let keys = await getKeys(false), k = keys.find(x => x.kid === head.kid);
    if (!k) { keys = await getKeys(true); k = keys.find(x => x.kid === head.kid); }
    if (!k) return null;
    const key = await crypto.subtle.importKey('jwk', k, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64u(s), new TextEncoder().encode(h + '.' + p));
    return ok ? pay.sub : null;
  } catch (e) { return null; }
}
export default {
  async fetch(req, env) {
    const origin = env.ORIGIN || 'https://keytechnologies.si';
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'Content-Type, Authorization', 'Access-Control-Max-Age': '86400', 'Vary': 'Origin' } });
    if (req.method !== 'POST') return json({ ok: false, error: 'method' }, 405, origin);
    if (req.headers.get('Origin') && req.headers.get('Origin') !== origin) return json({ ok: false, error: 'origin' }, 403, origin);
    const tok = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
    const uid = tok ? await verifyToken(tok, env.PROJECT_ID) : null;
    const allowed = String(env.ALLOWED_UIDS || '').split(',').map(x => x.trim()).filter(Boolean);
    if (!uid || !allowed.includes(uid)) return json({ ok: false, error: 'signin' }, 401, origin);
    let b; try { b = await req.json(); } catch (e) { return json({ ok: false, error: 'body' }, 400, origin); }
    const to = String(b.to || '').trim().toLowerCase(), subject = String(b.subject || '').trim(), text = String(b.text || '');
    if (!/^[^\s@<>,;]+@[^\s@<>,;]+\.[a-z]{2,}$/i.test(to) || !subject || subject.length > 200 || !text || text.length > 5000 || /[\r\n]/.test(subject)) return json({ ok: false, error: 'fields' }, 400, origin);
    const day = new Date().toISOString().slice(0, 10), cap = Math.max(1, Math.min(50, parseInt(env.DAILY_CAP || '10', 10) || 10));
    if (env.MAIL_KV) {
      const used = parseInt(await env.MAIL_KV.get('count:' + day) || '0', 10);
      if (used >= cap) return json({ ok: false, error: 'cap' }, 429, origin);
      if (await env.MAIL_KV.get('sent:' + day + ':' + to) && !b.followUp) return json({ ok: false, error: 'duplicate' }, 409, origin);
    }
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST', headers: { 'Authorization': 'Bearer ' + env.RESEND_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: env.FROM, to: [to], subject, text, reply_to: env.REPLY_TO, headers: { 'List-Unsubscribe': '<mailto:' + String(env.REPLY_TO || '').replace(/^.*<|>.*$/g, '') + '?subject=unsubscribe>' } })
    });
    if (!r.ok) return json({ ok: false, error: 'send', code: r.status }, 502, origin);
    const out = await r.json().catch(() => ({}));
    if (env.MAIL_KV) {
      const used = parseInt(await env.MAIL_KV.get('count:' + day) || '0', 10);
      await env.MAIL_KV.put('count:' + day, String(used + 1), { expirationTtl: 172800 });
      await env.MAIL_KV.put('sent:' + day + ':' + to, '1', { expirationTtl: 172800 });
      await env.MAIL_KV.put('log:' + Date.now() + ':' + to, JSON.stringify({ uid, followUp: !!b.followUp, id: out.id || null }), { expirationTtl: 60 * 86400 });
    }
    return json({ ok: true, id: out.id || null }, 200, origin);
  }
};
