// Idempotent, marker-fenced patch: adds an "HH" (Happy Holidays) button to the owner dashboard.
// Shane 2026-12-26: "Inside the LVR database I want an HH button, and then everybody gets a DM from me:
// happy holidays, happy new year."
// What it does: a queue of every record that has a good Instagram handle (not deleted, not flagged Bad IG,
// not marked Not interested). It shows ONE business at a time with the message; "Copy and open Instagram"
// copies the message and opens the thread (same ig.me link as the normal DM button); "I sent it" stamps that
// business and shows the next one. Nothing is sent by a program (Instagram does not allow that) and it does
// NOT touch the normal DM stamps (dmMap) or the follow-up feature.
// Progress is kept on the device (localStorage lv_outreach_hh2026_v1) and also written best-effort to
// hh2026/<num> next to the other outreach stamps.
// Usage: node patch-hh-holiday.js <path-to-dashboard-html>
'use strict';
const fs = require('fs');
const file = process.argv[2];
if (!file) { console.log('usage: node patch-hh-holiday.js <file>'); process.exit(1); }
let src = fs.readFileSync(file, 'utf8');

if (src.indexOf('hhOpen()') !== -1 && src.indexOf('lv_outreach_hh2026_v1') !== -1) {
  console.log('patch-hh-holiday: already applied (found hhOpen + lv_outreach_hh2026_v1) - skipping, no changes made');
  process.exit(0);
}

let editsApplied = 0;
function edit(name, anchor, build) {
  const count = src.split(anchor).length - 1;
  if (count !== 1) {
    console.log('FAIL [' + name + ']: anchor occurs ' + count + ' time(s), expected exactly 1');
    process.exit(1);
  }
  src = src.replace(anchor, function () { return build(anchor); });
  editsApplied++;
  console.log('ok   [' + name + ']');
}

// 1) the HH button, next to the other stat badges
edit('hh-button',
  "<div class=\"badge b-followup\" onclick=\"dashSetFilter('followup')\">Follow Up: <span id=\"s-followup\">0</span></div>",
  function (a) {
    return a + "\n    <!--HH-BUTTON-->" +
      "<div class=\"badge b-hh\" onclick=\"hhOpen()\" role=\"button\" tabindex=\"0\" aria-label=\"Happy holidays message queue\" style=\"background:#0B6B3A;color:#fff;cursor:pointer;\">HH: <span id=\"s-hh\">0</span> left</div>" +
      "<!--/HH-BUTTON-->";
  }
);

// 2) the queue itself (JS), placed right before openEmail() like the follow-up feature
const JS = String.raw`/* ===== HH: Happy Holidays queue (Shane 2026-12-26) ===== */
var LS_HH = 'lv_outreach_hh2026_v1';
function _hhLoad() { try { return JSON.parse(localStorage.getItem(LS_HH)) || {}; } catch (e) { return {}; } }
var hhMap = _hhLoad();      // { num: 'date time' } = the holiday message was sent to this business
var hhSkip = {};            // skipped in this session only
var hhLast = null;          // the last one marked sent (for Undo)
function _hhSave() { try { localStorage.setItem(LS_HH, JSON.stringify(hhMap)); } catch (e) {} }
function _buildHHMsg(name) {
  var n = name || 'there';
  return 'Happy holidays, ' + n + '! \uD83C\uDF84 Wishing you and your team a wonderful holiday season and a very happy new year.\n\n' +
    'With appreciation,\n' +
    'Shane Christensen\n' +
    'Creator of @lasvegas_restaurants';
}
function _hhOwnerOnly() {
  if ((typeof isDemo !== 'undefined' && isDemo) || (typeof isFriend !== 'undefined' && isFriend) || (typeof isCompany !== 'undefined' && isCompany)) {
    if (typeof showDMToast === 'function') showDMToast('HH is on the owner screen only');
    return false;
  }
  return true;
}
function _hhList() {
  var out = [];
  for (var i = 0; i < RESTAURANTS.length; i++) {
    var r = RESTAURANTS[i];
    if (!r || !r.igHandle) continue;
    var n = r.num;
    if (deletedMap[n] || badIGMap[n] || notInterestedMap[n]) continue;
    out.push(r);
  }
  return out;
}
function _hhRank(r) { return interestedMap[r.num] ? 0 : ((dmMap[r.num] && dmMap[r.num] !== 'pending') ? 1 : 2); }
function _hhPending() {
  var l = _hhList().filter(function (r) { return !hhMap[r.num] && !hhSkip[r.num]; });
  l.sort(function (a, b) { return _hhRank(a) - _hhRank(b); });
  return l;
}
function _hhSentToday() {
  var t = _localDate(new Date()), c = 0;
  for (var k in hhMap) { if (String(hhMap[k]).indexOf(t) === 0) c++; }
  return c;
}
function hhUpdateBadge() {
  var el = document.getElementById('s-hh');
  if (el) el.textContent = String(_hhPending().length);
}
function _hhCopy(msg) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(msg).catch(function () {});
  } else {
    var ta = document.createElement('textarea');
    ta.value = msg; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.focus(); ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
  }
}
function _hhEl() {
  var ov = document.getElementById('hh-ov');
  if (ov) return ov;
  ov = document.createElement('div');
  ov.id = 'hh-ov';
  ov.setAttribute('role', 'dialog');
  ov.setAttribute('aria-modal', 'true');
  ov.setAttribute('aria-label', 'Happy holidays message queue');
  ov.style.cssText = 'position:fixed;left:0;top:0;right:0;bottom:0;z-index:100000;background:rgba(0,0,0,.72);display:none;align-items:center;justify-content:center;padding:14px;box-sizing:border-box;overflow:auto;';
  document.body.appendChild(ov);
  return ov;
}
function hhClose() { var ov = document.getElementById('hh-ov'); if (ov) ov.style.display = 'none'; hhUpdateBadge(); }
function hhOpen() {
  if (!_hhOwnerOnly()) return;
  _hhEl().style.display = 'flex';
  hhRender();
}
function _hhBtn(label, fn, bg, fg) {
  var b = document.createElement('button');
  b.type = 'button'; b.textContent = label;
  b.style.cssText = 'display:block;width:100%;margin:8px 0 0;padding:14px 10px;border:0;border-radius:10px;font:700 16px system-ui,-apple-system,sans-serif;cursor:pointer;background:' + (bg || '#eee') + ';color:' + (fg || '#111') + ';';
  b.addEventListener('click', fn);
  return b;
}
function hhRender() {
  var ov = _hhEl();
  ov.textContent = '';
  var card = document.createElement('div');
  card.style.cssText = 'background:#fff;color:#111;width:100%;max-width:420px;border-radius:16px;padding:18px;box-sizing:border-box;font:16px/1.45 system-ui,-apple-system,sans-serif;';
  var all = _hhList(), pend = _hhPending(), done = 0;
  for (var i = 0; i < all.length; i++) { if (hhMap[all[i].num]) done++; }
  var h = document.createElement('div');
  h.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:10px;';
  var t = document.createElement('b'); t.style.fontSize = '19px'; t.textContent = 'Happy holidays queue';
  var x = document.createElement('button'); x.type = 'button'; x.textContent = '\u00D7'; x.setAttribute('aria-label', 'Close');
  x.style.cssText = 'border:0;background:#eee;border-radius:8px;width:36px;height:36px;font-size:22px;cursor:pointer;';
  x.addEventListener('click', hhClose);
  h.appendChild(t); h.appendChild(x); card.appendChild(h);
  var st = document.createElement('div');
  st.style.cssText = 'margin:8px 0 2px;color:#444;font-size:14px;';
  st.textContent = 'Sent today: ' + _hhSentToday() + '  \u00B7  Done: ' + done + ' of ' + all.length + '  \u00B7  Left: ' + pend.length;
  card.appendChild(st);
  var tip = document.createElement('div');
  tip.style.cssText = 'font-size:13px;color:#555;margin:2px 0 10px;';
  tip.textContent = 'Instagram can limit an account that sends too many messages too fast. About 50 to 80 a day, a minute or two apart, is a safer pace.';
  card.appendChild(tip);
  if (_hhSentToday() >= 80) {
    var w = document.createElement('div');
    w.style.cssText = 'background:#FFF4CC;border:1px solid #E5C100;border-radius:8px;padding:8px 10px;margin:0 0 10px;font-size:14px;';
    w.textContent = 'That is 80 today. Stopping here for today keeps the account safe.';
    card.appendChild(w);
  }
  if (!pend.length) {
    var d = document.createElement('div');
    d.style.cssText = 'padding:16px 0;font-size:17px;';
    d.textContent = 'Everyone on the list has been sent the holiday message. Happy new year!';
    card.appendChild(d);
  } else {
    var r = pend[0];
    var nm = document.createElement('div');
    nm.style.cssText = 'font:800 20px system-ui,-apple-system,sans-serif;margin-top:4px;overflow-wrap:anywhere;';
    nm.textContent = r.name;
    card.appendChild(nm);
    var hd = document.createElement('div');
    hd.style.cssText = 'color:#444;margin:2px 0 8px;overflow-wrap:anywhere;';
    hd.textContent = '@' + r.igHandle + (interestedMap[r.num] ? '  \u00B7  interested' : (dmMap[r.num] && dmMap[r.num] !== 'pending' ? '  \u00B7  DM\u2019d before' : ''));
    card.appendChild(hd);
    var mb = document.createElement('div');
    mb.style.cssText = 'white-space:pre-wrap;background:#F4F4F4;border:1px solid #DDD;border-radius:10px;padding:10px;font-size:15px;overflow-wrap:anywhere;';
    mb.textContent = _buildHHMsg(r.name);
    card.appendChild(mb);
    card.appendChild(_hhBtn('Copy and open Instagram', function () {
      _hhCopy(_buildHHMsg(r.name));
      if (typeof showDMToast === 'function') showDMToast('Message copied \u2014 opening @' + r.igHandle);
      window.open('https://ig.me/m/' + encodeURIComponent(r.igHandle), '_blank');
    }, '#0B6B3A', '#fff'));
    card.appendChild(_hhBtn('I sent it', function () {
      hhMap[r.num] = nowStr(); hhLast = r.num; _hhSave();
      try { _fbPatch('hh2026/' + r.num, hhMap[r.num]); fbSave(); } catch (e) {}
      hhRender();
    }, '#111', '#fff'));
    var row = document.createElement('div');
    row.style.cssText = 'display:flex;gap:8px;';
    var sk = _hhBtn('Not now', function () { hhSkip[r.num] = true; hhRender(); }, '#eee', '#111');
    var bd = _hhBtn('Bad handle', function () {
      if (typeof toggleBadIG === 'function') { try { toggleBadIG(r.num); } catch (e) {} }
      hhSkip[r.num] = true; hhRender();
    }, '#eee', '#111');
    sk.style.flex = '1'; bd.style.flex = '1';
    row.appendChild(sk); row.appendChild(bd);
    card.appendChild(row);
  }
  if (hhLast && hhMap[hhLast]) {
    var un = _hhBtn('Undo the last one', function () {
      delete hhMap[hhLast]; _hhSave();
      try { _fbPatch('hh2026/' + hhLast, null); fbSave(); } catch (e) {}
      hhLast = null; hhRender();
    }, 'transparent', '#444');
    un.style.fontWeight = '600'; un.style.textDecoration = 'underline'; un.style.padding = '8px';
    card.appendChild(un);
  }
  ov.appendChild(card);
  hhUpdateBadge();
}
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') hhClose(); });
setInterval(function () { try { hhUpdateBadge(); } catch (e) {} }, 2500);
/* ===== /HH ===== */
`;
edit('hh-js',
  "function openEmail(num) {",
  function (a) { return JS + "\n" + a; }
);

fs.writeFileSync(file, src);
console.log('patch-hh-holiday: done, ' + editsApplied + ' edits applied');
