#!/usr/bin/env python3
"""Builds the owner's ONE screen (Shane 2026-12-07: email on top, the stats right below, one PIN sign-in):
   sites/key-technologies/key-owner.html (the shell) and sites/key-technologies/key-inbox.html (a copy of the Inbox from
   .github/db-task/mac/key-inbox.html with the site's security policy). Both frames sit on the same address as key-pageviews.html,
   so the one PIN pad on the shell signs in all of them. Both pages are noindex, behind the owner sign-in (the database rules do the real locking).
   Run again whenever the Inbox source changes. `--check` fails if the copy is out of date."""
import re, sys, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
SITE = R / 'sites/key-technologies'
pv = (SITE / 'key-pageviews.html').read_text()
auth = pv[pv.index('<!--OWNER-AUTH-START-->'):pv.index('<!--OWNER-AUTH-END-->') + len('<!--OWNER-AUTH-END-->')]
csp = re.search(r'<meta http-equiv="Content-Security-Policy"[^>]*>', pv).group(0).replace(' https://nominatim.openstreetmap.org', '')   # the map lookup host is only for the stats page itself
head_common = '<meta charset="utf-8"><!--KTSEC1-->' + csp + '\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<meta name="robots" content="noindex, nofollow">\n'
inbox_src = (R / '.github/db-task/mac/key-inbox.html').read_text()
if 'Content-Security-Policy' not in inbox_src:
    inbox = re.sub(r'(<meta charset="utf-8">)?', '', inbox_src, count=0) if False else inbox_src
    # put the policy right after the sign-in block (same place as on key-pageviews.html)
    inbox = inbox_src.replace('<!--OWNER-AUTH-END-->', '<!--OWNER-AUTH-END-->\n' + csp + '\n<meta name="robots" content="noindex, nofollow">', 1)
else:
    inbox = inbox_src
inbox = inbox.replace("btn.addEventListener('click', function () { if (st) { signOut(); } pinPad(); });", "btn.addEventListener('click', function () { if (st) { signOut(); } if (window.top !== window.self) { try { window.top.location.reload(); } catch (e) {} return; } pinPad(); });").replace("window.OWNER_AUTH.dialog();", "(window.top !== window.self ? window.top.location.reload() : window.OWNER_AUTH.dialog());")
shell = '''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><!--KTSEC1-->''' + csp + '''
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Owner screen | KeyTechnologies.si</title>
<style>
:root{color-scheme:dark}
*{box-sizing:border-box}
html,body{margin:0;background:#0f171e;color:#fff;font-family:Lato,-apple-system,system-ui,Arial,sans-serif}
.wrap{max-width:1100px;margin:0 auto;padding:12px 12px 40px}
.sec{margin:14px 0 22px}
.sec h2{margin:0 0 8px;font:800 15px/1.2 Lato,-apple-system,Arial,sans-serif;letter-spacing:0;text-transform:none;color:#4cc3f1}
iframe{display:block;width:100%;border:1.5px solid rgba(76,195,241,.35);border-radius:12px;background:#0f171e}
#fInbox{height:78vh;min-height:480px}
#fStats{height:900px}
#fGate{position:fixed;left:0;right:0;bottom:0;top:72px;width:100%;height:calc(100% - 72px);border:0;border-radius:0;z-index:50;background:#06101c}
.hide{display:none}
.opts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.opts a{display:flex;align-items:center;justify-content:center;text-align:center;min-height:52px;padding:8px 10px;border:1.5px solid #4cc3f1;border-radius:12px;background:#0f2a3d;color:#fff;font:800 15px/1.2 Lato,-apple-system,Arial,sans-serif;text-decoration:none}
.opts a.crm{grid-column:1/-1;min-height:60px;font-size:18px;background:#00a8e1;color:#04121f}
.hint{margin:10px 0 0;color:#9fb3c4;font-size:13px}
@media(min-width:700px){.opts{grid-template-columns:repeat(4,minmax(0,1fr))}}
/* Shane 2027-01-01: the options screen 15 percent smaller */
main.wrap{zoom:.85}
</style>
<script src="/key-platform/no-zoom.js" defer></script>
</head>
<body>
<main class="wrap">
  <div id="screen" class="hide">
    <section class="sec"><h2>Your options</h2><nav class="opts" aria-label="Owner options">
      <a class="crm" href="story-viewers.html">Open the CRM</a>
      <a class="crm" href="johnny-macs-demo/">Johnny Mac&rsquo;s Rewards</a>
      <a href="johnny-macs-demo/owner.html">Johnny Mac&rsquo;s owner screen</a><a href="suite/database.html">Business search</a><a href="suite/mailqueue.html">Email queue</a><a href="street-traffic.html">Street traffic</a><a href="https://lvr-data-a60c1.web.app/">LVR1</a><a href="maddie.html">Maddie's game</a>
      <a href="websites-built.html">Websites we built</a><a href="launcher.html">All my sites</a>
      <a href="key-pageviews.html">Visitor stats, full screen</a>
      <a href="https://lvr-data-a60c1.web.app/kt-crm.html">Prospect CRM</a><a href="https://lvr-data-a60c1.web.app/key-leads.html">Leads</a>
      <a href="https://lvr-data-a60c1.web.app/key-advertisers.html">Advertisers</a><a href="outreach.html">Outreach</a>
      <a href="https://lvr-data-a60c1.web.app/key-room.html">DM room</a><a href="key-content-studio.html">Content studio</a>
      <a href="key-lb-admin.html">Leaderboard</a><a href="talent.html">Talent board</a>
      <a href="restaurant-rewards-treasury.html">Key Rewards treasury</a><a href="key-rewards-dashboard.html">Key Rewards dashboard</a>
      <a href="demo.html">Demo page</a><a href="index.html">Website home</a>
    </nav><p class="hint">The ones on lvr-data-a60c1.web.app are a different address, so they may ask for the PIN once more.</p></section>
    <section class="sec"><h2>Email &amp; messages</h2><div id="boxInbox"></div></section>
    <section class="sec"><h2>Visitors</h2><div id="boxStats"></div></section>
  </div>
</main>
<script>
(function () {
  // ONE PIN pad (Shane 2026-12-08): the pad with the Face ID key is the one on the visitor report page. It opens here, full screen, in a frame; as soon as it has signed you in
  // (same address, so the sign-in is shared) this page swaps it for your options, the email and the stats.
  var screen = document.getElementById('screen'), built = false, gate = null;
  function signed() { try { var o = JSON.parse(sessionStorage.getItem('lvrOwnerAuth') || localStorage.getItem('lvrOwnerAuthKeep') || 'null'); return !!(o && o.refreshToken); } catch (e) { return false; } }
  function frame(id, src, box) { var f = document.createElement('iframe'); f.id = id; f.src = src; f.title = id === 'fInbox' ? 'Email and messages' : id === 'fGate' ? 'PIN' : 'Visitor stats'; f.setAttribute('allow', 'autoplay; publickey-credentials-get; publickey-credentials-create'); (box ? document.getElementById(box) : document.body).appendChild(f); return f; }
  function fit() { var f = document.getElementById('fStats'); if (!f) return; try { var d = f.contentDocument, bb = d.body ? d.body.getBoundingClientRect() : null, cs = d.body ? f.contentWindow.getComputedStyle(d.body) : null, h = bb ? Math.ceil(bb.height + (parseFloat(cs.marginTop) || 0) + (parseFloat(cs.marginBottom) || 0)) : 0;   /* the body's own height: scrollHeight can never shrink below the frame's own height, so the frame stayed tall (a big empty space) after a shorter tab was chosen */ if (h > 300 && Math.abs(h + 8 - f.offsetHeight) > 3) f.style.height = (h + 8) + 'px'; } catch (e) {} }
  function tick() {
    var on = signed();
    if (on && !built) {
      built = true; if (gate) { gate.remove(); gate = null; } screen.classList.remove('hide');
      frame('fInbox', 'key-inbox.html', 'boxInbox');
      var s = frame('fStats', 'key-pageviews.html', 'boxStats'); s.addEventListener('load', function () { fit(); setInterval(fit, 1500); });
    } else if (!on && built) { location.reload(); }
    else if (!on && !gate) { gate = frame('fGate', 'key-pageviews.html'); }
  }
  tick(); setInterval(tick, 300);
})();
</script>
<script src="/key-platform/brandbar.js"></script>
</body>
</html>
'''
admin = '''<!doctype html>
<html lang="en">
<head>
''' + auth + '''
''' + head_common + '''<title>Leaderboard | KeyTechnologies.si</title>
<style>
:root{color-scheme:dark}*{box-sizing:border-box}
html,body{margin:0;background:#0f171e;color:#fff;font-family:Lato,-apple-system,system-ui,Arial,sans-serif}
.wrap{max-width:760px;margin:0 auto;padding:12px 12px 40px}
h1{font:900 24px/1.2 Lato,-apple-system,Arial,sans-serif;margin:14px 0 6px}
h2{margin:22px 0 8px;font:800 15px/1.2 Lato,-apple-system,Arial,sans-serif;letter-spacing:0;text-transform:none;color:#4cc3f1}
p{color:#cfe0ec;line-height:1.5}.hide{display:none}
.btn{display:inline-block;min-height:46px;padding:0 20px;border:0;border-radius:12px;background:#00a8e1;color:#04121f;font:900 16px Lato,-apple-system,Arial,sans-serif;cursor:pointer}
.row{display:grid;grid-template-columns:34px minmax(0,1fr) auto auto;gap:8px;align-items:center;padding:10px 0;border-top:1px solid rgba(255,255,255,.1)}
.row b{overflow-wrap:anywhere}.row .r{color:#9fb3c4;font-weight:800}.row .t{font-weight:800}
.row button{min-height:38px;padding:0 12px;border:1.5px solid #4cc3f1;border-radius:10px;background:#0f2a3d;color:#fff;font:800 13px Lato,-apple-system,Arial,sans-serif;cursor:pointer}
.box{border:1.5px solid rgba(76,195,241,.35);border-radius:12px;padding:6px 14px 10px}
.win{margin:10px 0;padding:12px 14px;border:1.5px solid #4cc3f1;border-radius:12px;background:#0f2a3d}
#msg{margin:10px 0;color:#9fd6f2;min-height:20px}
#ownerAuthBtn{display:none!important}
</style>
<script src="/key-platform/no-zoom.js" defer></script>
</head>
<body>
<main class="wrap">
  <div id="gate"><h1>Leaderboard</h1><p>Opening the PIN screen…</p></div>
  <div id="screen" class="hide">
    <h1>Leaderboard</h1><p>Remove and block takes a player off every board and stops them from saving scores. Their name stays taken.</p><div id="msg" role="status"></div>
    <h2 id="hLast"></h2><div id="winners"></div><div class="box" id="lLast"></div>
    <h2 id="hCur"></h2><div class="box" id="lCur"></div>
    <h2>All time</h2><div class="box" id="lAll"></div>
  </div>
</main>
<script>
(function () {
  var DB = 'https://lvr-data-a60c1-default-rtdb.firebaseio.com', $ = function (i) { return document.getElementById(i); }, built = false;
  function mk(off) { try { var d = new Date(); var p = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', year: 'numeric', month: '2-digit' }).formatToParts(d), y = +p.filter(function (x) { return x.type === 'year'; })[0].value, m = +p.filter(function (x) { return x.type === 'month'; })[0].value + off; while (m < 1) { m += 12; y--; } while (m > 12) { m -= 12; y++; } return y + '-' + (m < 10 ? '0' : '') + m; } catch (e) { return ''; } }
  var NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function label(k) { var a = k.split('-'); return NAMES[+a[1] - 1] + ' ' + a[0]; }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function load(path) { return fetch(DB + path + '.json?orderBy=%22t%22&limitToLast=50').then(function (r) { return r.ok ? r.json() : null; }).then(function (o) { var a = []; Object.keys(o || {}).forEach(function (u) { var e = o[u]; if (e && typeof e.t === 'number') a.push({ u: u, n: String(e.n), t: e.t }); }); a.sort(function (x, y) { return y.t - x.t; }); return a; }); }
  function draw(box, list) {
    box.replaceChildren(); if (!list.length) { box.appendChild(el('p', null, 'No scores yet.')); return; }
    list.forEach(function (e, i) {
      var r = el('div', 'row'); r.appendChild(el('span', 'r', String(i + 1))); r.appendChild(el('b', null, e.n)); r.appendChild(el('span', 't', String(e.t)));
      var b = el('button', null, 'Remove and block'); b.type = 'button'; b.addEventListener('click', function () { remove(e); }); r.appendChild(b); box.appendChild(r);
    });
  }
  function remove(e) {
    if (!confirm('Remove ' + e.n + ' from every board and block them from saving scores?')) return;
    var cur = mk(0), prev = mk(-1), W = function (m, p, v) { return fetch(DB + p + '.json', { method: m, headers: { 'Content-Type': 'application/json' }, body: v === undefined ? undefined : JSON.stringify(v) }); };
    W('PUT', '/key_lb/banned/' + e.u, true).then(function (r) { if (!r.ok) throw 0; return Promise.all([W('DELETE', '/key_lb/board/all/' + e.u), W('DELETE', '/key_lb/board/m/' + cur + '/' + e.u), W('DELETE', '/key_lb/board/m/' + prev + '/' + e.u), W('DELETE', '/key_lb/players/' + e.u)]); })
      .then(function () { $('msg').textContent = e.n + ' was removed and blocked.'; show(); }).catch(function () { $('msg').textContent = 'Could not remove. Is the leaderboard switched on yet (Mac command)?'; });
  }
  function show() {
    var cur = mk(0), prev = mk(-1);
    $('hLast').textContent = label(prev) + ' (last month)'; $('hCur').textContent = label(cur) + ' (this month)';
    load('/key_lb/board/m/' + prev).then(function (l) {
      draw($('lLast'), l); var w = $('winners'); w.replaceChildren();
      if (l.length) { var d = el('div', 'win'); d.appendChild(el('b', null, 'Top 3 for ' + label(prev) + ': ')); d.appendChild(document.createTextNode(l.slice(0, 3).map(function (e, i) { return (i + 1) + '. ' + e.n + ' (' + e.t + ')'; }).join('   '))); w.appendChild(d); }
    });
    load('/key_lb/board/m/' + cur).then(function (l) { draw($('lCur'), l); });
    load('/key_lb/board/all').then(function (l) { draw($('lAll'), l); });
  }
  function state() { var on = !!(window.OWNER_AUTH && window.OWNER_AUTH.signedIn()); if (on && !built) { built = true; $('gate').classList.add('hide'); $('screen').classList.remove('hide'); show(); } else if (!on && built) location.reload(); }
  function boot() { if (!window.OWNER_AUTH) return; window.OWNER_AUTH.onChange(state); state(); if (!window.OWNER_AUTH.signedIn()) location.replace('key-owner.html'); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
</script>
<script src="/key-platform/brandbar.js"></script>
</body>
</html>
'''
out = {SITE / 'key-owner.html': shell, SITE / 'key-inbox.html': inbox, SITE / 'key-lb-admin.html': admin}
if '--check' in sys.argv:
    bad = [str(p) for p, t in out.items() if not p.exists() or p.read_text() != t]
    if bad: print('OUT OF DATE (run build_owner_screen.py):', bad); sys.exit(1)
    print('owner screen files up to date'); sys.exit(0)
for p, t in out.items(): p.write_text(t); print('wrote', p.relative_to(R), len(t))
