// Small database client for db-task scripts. Adds the automation's sign-in token (LVR_TOKEN) to every request when there is one.
// Use:  const { get, put, patch, del } = require('/path/to/.github/db-task/lib/dbclient.js');   put(path, body, onlyIfEmpty) returns the HTTP status.
const DB = 'https://lvr-data-a60c1-default-rtdb.firebaseio.com', T = process.env.LVR_TOKEN || '';
const url = p => DB + p + '.json' + (T ? '?auth=' + encodeURIComponent(T) : '');
const H = onlyIfEmpty => Object.assign({ 'Content-Type': 'application/json' }, onlyIfEmpty ? { 'if-match': 'null_etag' } : {});
async function get(p) { const r = await fetch(url(p), { signal: AbortSignal.timeout(30000) }); if (!r.ok) throw new Error('GET ' + p + ' -> HTTP ' + r.status); return r.json(); }
const send = (m, p, body, onlyIfEmpty) => fetch(url(p), { method: m, headers: H(onlyIfEmpty), body: body === undefined ? undefined : JSON.stringify(body), signal: AbortSignal.timeout(30000) }).then(r => r.status);
module.exports = { get, put: (p, b, o) => send('PUT', p, b, o), patch: (p, b) => send('PATCH', p, b), del: p => send('DELETE', p), signedIn: !!T };
