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
csp = re.search(r'<meta http-equiv="Content-Security-Policy"[^>]*>', pv).group(0)
head_common = '<meta charset="utf-8"><!--KTSEC1-->' + csp + '\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<meta name="robots" content="noindex, nofollow">\n'
inbox_src = (R / '.github/db-task/mac/key-inbox.html').read_text()
if 'Content-Security-Policy' not in inbox_src:
    inbox = re.sub(r'(<meta charset="utf-8">)?', '', inbox_src, count=0) if False else inbox_src
    # put the policy right after the sign-in block (same place as on key-pageviews.html)
    inbox = inbox_src.replace('<!--OWNER-AUTH-END-->', '<!--OWNER-AUTH-END-->\n' + csp + '\n<meta name="robots" content="noindex, nofollow">', 1)
else:
    inbox = inbox_src
shell = '''<!doctype html>
<html lang="en">
<head>
''' + auth + '''
''' + head_common + '''<title>Owner screen | KeyTechnologies.si</title>
<style>
:root{color-scheme:dark}
*{box-sizing:border-box}
html,body{margin:0;background:#0f171e;color:#fff;font-family:Lato,-apple-system,system-ui,Arial,sans-serif}
.wrap{max-width:1100px;margin:0 auto;padding:12px 12px 40px}
.sec{margin:14px 0 22px}
.sec h2{margin:0 0 8px;font:900 13px/1 Lato,-apple-system,Arial,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#4cc3f1}
iframe{display:block;width:100%;border:1.5px solid rgba(76,195,241,.35);border-radius:12px;background:#0f171e}
#fInbox{height:78vh;min-height:480px}
#fStats{height:900px}
.gate{margin:40px auto;max-width:420px;text-align:center}
.gate p{color:#cfe0ec;line-height:1.5}
.btn{display:inline-block;min-height:48px;padding:0 22px;border:0;border-radius:12px;background:#00a8e1;color:#04121f;font:900 16px Lato,-apple-system,Arial,sans-serif;cursor:pointer;text-decoration:none;line-height:48px}
.taps{margin:18px 0 0;padding:12px 14px;border:1.5px solid rgba(76,195,241,.35);border-radius:12px;color:#cfe0ec;font-size:14px;line-height:1.7}
.taps b{color:#fff}
.taps summary{cursor:pointer;font-weight:900;color:#fff}
.hide{display:none}
.opts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.opts a{display:flex;align-items:center;justify-content:center;text-align:center;min-height:52px;padding:8px 10px;border:1.5px solid #4cc3f1;border-radius:12px;background:#0f2a3d;color:#fff;font:800 15px/1.2 Lato,-apple-system,Arial,sans-serif;text-decoration:none}
.hint{margin:10px 0 0;color:#9fb3c4;font-size:13px}
@media(min-width:700px){.opts{grid-template-columns:repeat(4,minmax(0,1fr))}}
</style>
</head>
<body>
<main class="wrap">
  <div id="gate" class="gate"><h1 style="font:900 24px/1.2 Lato,-apple-system,Arial,sans-serif;margin:0 0 8px">Owner screen</h1><p>Email on top, your visitor stats right below. One sign-in.</p><button type="button" class="btn" id="gateBtn">Sign in with PIN</button></div>
  <div id="screen" class="hide">
    <section class="sec"><h2>Your options</h2><nav class="opts" aria-label="Owner options">
      <a href="#boxInbox">Email &amp; messages</a><a href="#boxStats">Visitors, live</a>
      <a href="key-pageviews.html">Visitor stats, full screen</a><a href="https://lvr-data-a60c1.web.app/">CRM dashboard</a>
      <a href="https://lvr-data-a60c1.web.app/kt-crm.html">Prospect CRM</a><a href="https://lvr-data-a60c1.web.app/key-leads.html">Leads</a>
      <a href="https://lvr-data-a60c1.web.app/key-advertisers.html">Advertisers</a><a href="outreach.html">Outreach</a>
      <a href="https://lvr-data-a60c1.web.app/key-room.html">DM room</a><a href="key-content-studio.html">Content studio</a>
      <a href="talent.html">Talent board</a><a href="restaurant-rewards-treasury.html">Key Rewards treasury</a>
      <a href="key-rewards-dashboard.html">Key Rewards dashboard</a><a href="demo.html">Demo page</a>
      <a href="https://webmail.dynadot.com/mailbox/folder.html?to-list=1">Webmail</a><a href="index.html">Website home</a>
    </nav><p class="hint">The ones on lvr-data-a60c1.web.app are a different address, so they may ask for the PIN once more.</p></section>
    <section class="sec"><h2>Email &amp; messages</h2><div id="boxInbox"></div></section>
    <section class="sec"><h2>Visitors</h2><div id="boxStats"></div></section>
    <details class="taps"><summary>What the key taps do</summary>
      <div><b>1 tap</b> on the key: Home (on the home page, back to the top)<br><b>3, 4 or 5 taps</b>: this screen (PIN pad, then your options)<br><b>2 taps, or 6 or more</b>: nothing<br>Tap fast: each tap within half a second of the last.</div>
      
    </details>
  </div>
</main>
<script>
(function () {
  var gate = document.getElementById('gate'), screen = document.getElementById('screen'), built = false;
  function frame(id, src, box) { var f = document.createElement('iframe'); f.id = id; f.src = src; f.title = id === 'fInbox' ? 'Email and messages' : 'Visitor stats'; f.setAttribute('loading', 'eager'); f.setAttribute('allow', 'autoplay'); document.getElementById(box).appendChild(f); return f; }
  function fit() {
    var f = document.getElementById('fStats'); if (!f) return;
    try { var d = f.contentDocument, h = Math.max(d.documentElement.scrollHeight, d.body ? d.body.scrollHeight : 0); if (h > 300) f.style.height = (h + 8) + 'px'; } catch (e) {}
  }
  function state() {
    var on = !!(window.OWNER_AUTH && window.OWNER_AUTH.signedIn());
    if (on && !built) {
      built = true; gate.classList.add('hide'); screen.classList.remove('hide');
      frame('fInbox', 'key-inbox.html', 'boxInbox');
      var s = frame('fStats', 'key-pageviews.html', 'boxStats');
      s.addEventListener('load', function () { fit(); setInterval(fit, 1500); });
    } else if (!on && built) { location.reload(); }
  }
  document.getElementById('gateBtn').addEventListener('click', function () { if (window.OWNER_AUTH) window.OWNER_AUTH.dialog(); });
  function boot() { if (!window.OWNER_AUTH) return; window.OWNER_AUTH.onChange(state); state(); if (!window.OWNER_AUTH.signedIn()) window.OWNER_AUTH.dialog(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
</script>
<script src="/key-platform/brandbar.js"></script>
</body>
</html>
'''
out = {SITE / 'key-owner.html': shell, SITE / 'key-inbox.html': inbox}
if '--check' in sys.argv:
    bad = [str(p) for p, t in out.items() if not p.exists() or p.read_text() != t]
    if bad: print('OUT OF DATE (run build_owner_screen.py):', bad); sys.exit(1)
    print('owner screen files up to date'); sys.exit(0)
for p, t in out.items(): p.write_text(t); print('wrote', p.relative_to(R), len(t))
