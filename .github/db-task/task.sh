#!/bin/bash
# READ-ONLY security probe (Shane 2026-12-08: "check the security ... is there anything making it so people can take advantage of me?").
# Asks the database the way a stranger would (NO sign-in token) and prints only the HTTP status and the size of the answer for each important place. It prints no data, writes nothing, changes nothing.
set +e
cat > /tmp/probe.js <<'NODE'
const DB = 'https://lvr-data-a60c1-default-rtdb.firebaseio.com';
const paths = ['/', '/dashboard', '/dashboard_crec', '/dashboard_adv_crec', '/customrecords', '/dashboard/status', '/dashboard/deleted', '/kt_crm', '/key_leads', '/key_pageviews', '/key_pageviews/hits', '/key_pageviews/events',
  '/key_content', '/key_lb', '/lvr_points', '/lvr_rewards', '/lvr_coupons', '/lvr_member_private', '/lvr_refcodes', '/lvr_member_idx', '/ownerAuth', '/ownerAuth/apiKey', '/_debug', '/key_rewards', '/key_visits', '/key_inbox', '/dating', '/staging_approved', '/records', '/company_dashboard'];
(async () => {
  for (const p of paths) {
    try {
      const url = DB + (p === '/' ? '/.json?shallow=true' : p + '.json?shallow=true');
      const r = await fetch(url, { signal: AbortSignal.timeout(20000) });
      const t = await r.text();
      let kind = 'empty'; if (t && t !== 'null') { try { const j = JSON.parse(t); kind = Array.isArray(j) ? 'array' : (j && typeof j === 'object') ? 'object with ' + Object.keys(j).length + ' keys' : typeof j; } catch (e) { kind = 'text'; } }
      console.log(String(r.status).padEnd(4) + p.padEnd(26) + (r.status === 200 ? 'READABLE by a stranger: ' + kind + ', ' + t.length + ' bytes' : (r.status === 401 ? 'locked' : 'other')));
    } catch (e) { console.log('ERR ' + p + ' ' + e.message); }
  }
})();
NODE
node /tmp/probe.js
