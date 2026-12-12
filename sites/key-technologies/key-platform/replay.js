/* Key Technologies visit replay recorder (Shane, 2026-12-12: "a little video of what people are looking at ... each person's history").
   Loaded by pv.js ONLY when the visitor counter itself is allowed to run, so it stays off for Do Not Track / Global Privacy Control, robots, test browsers and the owner's own browsers.
   What it records, per page view, in this site's own database (key_pageviews/replay/<visit id>, only the signed-in owner can read it):
     - how far down the page was scrolled over time, where a tap or click landed (page position) and the NAME of the button or link that was pressed,
       on a computer a light trace of the pointer, and when the tab was hidden or shown;
     - the window size and the page address (no query, no hash).
   NEVER recorded: anything typed or chosen in a form field (a tap on a field is recorded as "a form field", with no text and no value), passwords, the page's contents, cookies or fingerprints.
   Limits: at most 5 minutes and 40 pieces per page view; if the database refuses the first piece (new rules not switched on yet) it stops and sends nothing more.
   The owner's replay screen loads the real page in a frame at the same window size and plays the scrolling and the taps over it (it is not a screen recording). */
(function () {
  var C = window.__ktReplayCfg;
  if (!C || window.__ktRep) return;
  window.__ktRep = true;
  var loc = location, DB = C.db + '/replay/' + C.vid + '.json';
  var t0 = Date.now(), ev = [], chunk = 0, stopped = false, MAXCH = 40, MAXMS = 300000, MAXEV = 300;
  var phone = (window.innerWidth || 0) < 700, mcount = 0;
  function rel() { return Date.now() - t0; }
  function dh() { var de = document.documentElement, b = document.body; return Math.max(de ? de.scrollHeight : 0, b ? b.scrollHeight : 0); }
  function add(a) {
    if (stopped) return;
    if (rel() > MAXMS) { flush(true); stopped = true; return; }
    ev.push(a);
    if (ev.length >= MAXEV) flush();
  }
  function post(events, keep) {
    var body = { t: t0, i: chunk++, u: loc.pathname.slice(0, 160), w: window.innerWidth || 0, h: window.innerHeight || 0, dh: dh(), e: JSON.stringify(events) };
    if (C.sid) body.s = C.sid;
    if (body.e.length > 6800) { // too big for one piece: split it in two
      var m = Math.floor(events.length / 2);
      chunk--; post(events.slice(0, m), keep); post(events.slice(m), keep); return;
    }
    if (chunk > MAXCH) { stopped = true; return; }
    try {
      fetch(DB, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), keepalive: !!keep }).then(function (r) {
        if (r && r.ok === false) stopped = true; // the database has not been given the replay rules yet: stop quietly, nothing was lost on the site
      }).catch(function () {});
    } catch (e) {}
  }
  function flush(keep) {
    if (stopped && !keep) return;
    if (!ev.length) return;
    var out = ev; ev = [];
    post(out, keep);
  }

  // ---------- scroll ----------
  var lastY = -1, lastT = 0, trail = 0;
  function scrollNow() {
    var y = Math.round(window.pageYOffset || (document.documentElement && document.documentElement.scrollTop) || 0);
    if (y === lastY) return;
    lastY = y; lastT = Date.now();
    add(['s', rel(), y]);
  }
  window.addEventListener('scroll', function () {
    var n = Date.now();
    if (n - lastT >= 140) scrollNow();
    clearTimeout(trail); trail = setTimeout(scrollNow, 170); // always catch the place where the scrolling stopped
  }, { passive: true });

  // ---------- taps and clicks: where, and the NAME of the button or link only ----------
  function isField(el) {
    if (!el || !el.closest) return false;
    return !!el.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]');
  }
  function labelOf(el) {
    try {
      if (isField(el)) return 'a form field';
      var a = el.closest ? el.closest('a, button, [role=button], summary, label') : null;
      if (!a) return '';
      var t = (a.getAttribute('aria-label') || a.textContent || a.getAttribute('title') || '').replace(/\s+/g, ' ').trim();
      if (!t && a.tagName === 'A') t = (a.getAttribute('href') || '').replace(/^https?:\/\/[^/]+/, '').slice(0, 40);
      return t.slice(0, 40);
    } catch (e) { return ''; }
  }
  document.addEventListener('click', function (e) {
    var x = Math.round(e.pageX || 0), y = Math.round(e.pageY || 0);
    if (!x && !y && e.clientX == null) return;
    add(['t', rel(), x, y, labelOf(e.target)]);
  }, true);

  // ---------- a light trace of the pointer on a computer ----------
  var lastM = 0;
  if (!phone) document.addEventListener('mousemove', function (e) {
    var n = Date.now(); if (n - lastM < 300 || mcount > 150) return;
    lastM = n; mcount++;
    add(['m', rel(), Math.round(e.pageX || 0), Math.round(e.pageY || 0)]);
  }, { passive: true });

  // ---------- tab hidden / shown, window resized ----------
  document.addEventListener('visibilitychange', function () {
    add(['v', rel(), document.visibilityState === 'hidden' ? 0 : 1]);
    if (document.visibilityState === 'hidden') flush(true);
  });
  window.addEventListener('pagehide', function () { flush(true); });

  setInterval(function () { flush(); }, 6000);
  setTimeout(function () { scrollNow(); }, 600);
})();
