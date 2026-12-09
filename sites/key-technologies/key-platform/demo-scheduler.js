/* KEY Platform demo: Social Media Scheduler (Shane 2026-12-09: "schedule the content creation on all platforms... I mean all platforms").
   Fictional sample business. Nothing here is connected to a real account; no post is ever sent without your approval, the same rule as every other
   Key Technologies content tool. Picking more platforms than a business actually uses is still just a preview: we build the real version around the
   platforms you actually run. */
(function () {
  'use strict';
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function q(s, r) { return (r || document).querySelector(s); }
  var PLATFORMS = [
    { k: 'ig', n: 'Instagram', t: '4:45 PM' }, { k: 'fb', n: 'Facebook', t: '1:15 PM' }, { k: 'tt', n: 'TikTok', t: '7:30 PM' },
    { k: 'yt', n: 'YouTube', t: '12:00 PM' }, { k: 'x', n: 'X', t: '9:05 AM' }, { k: 'li', n: 'LinkedIn', t: '8:40 AM' },
    { k: 'gb', n: 'Google Business Profile', t: '10:00 AM' }
  ];
  var ON_DEFAULT = { ig: true, fb: true, tt: true };
  var POSTS = ['Beginner class this Saturday, all levels welcome.', 'Meet the instructor: a 20-second hello.', 'A question we get a lot, answered in one line.'];
  var WHEN = ['Today, 5:00 PM', 'Tomorrow, 9:00 AM', 'This Saturday, 11:00 AM'];
  function mount(root) {
    var on = {}; PLATFORMS.forEach(function (p) { on[p.k] = !!ON_DEFAULT[p.k]; });
    var postI = 0, whenI = 0, queue = null;
    root.innerHTML = '<style>' +
      '.sch-chips{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 14px}' +
      '.sch-chips button{border-radius:11px;border:1.5px solid var(--line,#304256);background:transparent;color:var(--ink,#fff);font:700 14px Lato,Arial,sans-serif;padding:9px 14px;cursor:pointer}' +
      '.sch-chips button.on{background:#00a8e1;border-color:#00a8e1;color:#04121f}' +
      '.sch-q{display:grid;gap:8px;margin-top:12px}' +
      '.sch-row{display:flex;align-items:center;justify-content:space-between;gap:10px;border:1px solid var(--line,#304256);border-radius:12px;padding:10px 12px}' +
      '.sch-row b{font-size:14.5px}.sch-row span.when{display:block;font-size:12.5px;color:var(--ink-dim)}' +
      '</style>' +
      '<div class="panel"><div class="panel-heading"><h3>Build a sample queue</h3><span class="tag outline">Fictional sample</span></div>' +
      '<p class="micro">Palm Street Pilates, owner Maya. Pick platforms, a sample post and a time, then auto-schedule.</p>' +
      '<p class="micro" style="font-weight:700;margin-top:12px">Platforms</p><div class="sch-chips" id="schChips"></div>' +
      '<p class="micro" style="font-weight:700">Post</p><div class="sch-chips" id="schPosts"></div>' +
      '<p class="micro" style="font-weight:700">When</p><div class="sch-chips" id="schWhen"></div>' +
      '<div class="action-row" style="margin-top:14px"><button class="primary" type="button" id="schGo">Auto-schedule across these platforms (demo)</button></div>' +
      '<div id="schOut"></div></div>';
    function chip(label, isOn, i) { return '<button type="button" class="' + (isOn ? 'on' : '') + '" data-i="' + i + '">' + esc(label) + '</button>'; }
    function drawPick() {
      q('#schChips', root).innerHTML = PLATFORMS.map(function (p) { return chip(p.n, on[p.k], p.k); }).join('');
      [].slice.call(root.querySelectorAll('#schChips [data-i]')).forEach(function (b) { b.onclick = function () { var k = this.getAttribute('data-i'); on[k] = !on[k]; drawPick(); }; });
      q('#schPosts', root).innerHTML = POSTS.map(function (p, i) { return chip(p.length > 28 ? p.slice(0, 26) + '…' : p, i === postI, i); }).join('');
      [].slice.call(root.querySelectorAll('#schPosts [data-i]')).forEach(function (b) { b.onclick = function () { postI = +this.getAttribute('data-i'); drawPick(); }; });
      q('#schWhen', root).innerHTML = WHEN.map(function (w, i) { return chip(w, i === whenI, i); }).join('');
      [].slice.call(root.querySelectorAll('#schWhen [data-i]')).forEach(function (b) { b.onclick = function () { whenI = +this.getAttribute('data-i'); drawPick(); }; });
    }
    function say(t) { if (window.toast) window.toast(t); }
    function buildQueue() {
      var chosen = PLATFORMS.filter(function (p) { return on[p.k]; });
      if (!chosen.length) { say('Pick at least one platform (demo)'); return; }
      queue = chosen.map(function (p) { return { k: p.k, n: p.n, t: p.t, approved: false }; });
      drawQueue();
    }
    function drawQueue() {
      var out = q('#schOut', root);
      out.innerHTML = '<p class="micro" style="font-weight:700;margin-top:16px">' + esc(POSTS[postI]) + '</p>' +
        '<p class="micro">Base time: ' + esc(WHEN[whenI]) + ' &middot; each platform gets its own best posting time</p>' +
        '<div class="sch-q">' + queue.map(function (r) {
          return '<div class="sch-row"><div><b>' + esc(r.n) + '</b><span class="when">Suggested: ' + esc(r.t) + '</span></div>' +
            (r.approved ? '<span class="tag">Scheduled (demo)</span>' : '<span class="tag outline">Needs your approval</span>') + '</div>';
        }).join('') + '</div>' +
        '<div class="action-row" style="margin-top:14px">' + (queue.every(function (r) { return r.approved; }) ?
          '<button class="outline" type="button" id="schAgain">Start over</button>' :
          '<button class="primary" type="button" id="schApprove">Approve all, schedule the queue (demo)</button>') + '</div>' +
        '<p class="micro" style="margin-top:10px">Nothing here is connected to a real account. A real version schedules only the posts you approve, in your own accounts.</p>';
      var ap = q('#schApprove', out); if (ap) ap.onclick = function () { queue.forEach(function (r) { r.approved = true; }); drawQueue(); say('Scheduled (demo, nothing was posted)'); };
      var ag = q('#schAgain', out); if (ag) ag.onclick = function () { queue = null; q('#schOut', root).innerHTML = ''; };
    }
    drawPick();
    q('#schGo', root).onclick = buildQueue;
  }
  if (window.KPD && KPD.reg) KPD.reg('scheduler', mount);
})();
