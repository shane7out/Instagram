/* Key Technologies visit replay viewer (owner screen only: loaded by key-pageviews.html, which signs the owner in; the data is readable only when signed in).
   Plays one recorded page view: loads the real page in a frame at the window size the visitor had, scrolls it where they scrolled, and shows a blue ring where they tapped
   with the name of the button or link. Long pauses are shortened. It is a replay of movements over the page, not a screen recording.
   window.KTReplay.open(visitIds, startIndex)   plays visitIds[startIndex], then carries on to the next page of the same visit.
   window.KTReplay.setIndex(map)                the visit ids that have a recording (shown as a Watch button). */
(function () {
  var DB = 'https://lvr-data-a60c1-default-rtdb.firebaseio.com/key_pageviews';
  var box, st = null, raf = 0;
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function mmss(ms) { var s = Math.max(0, Math.round(ms / 1000)); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }

  // a page address from the database is untrusted text: only a plain path on this site is ever opened
  function safePath(u) {
    u = String(u || '/');
    if (!/^\/[A-Za-z0-9_\-\/.]{0,150}$/.test(u) || /\.\./.test(u) || /\/\//.test(u)) return '/';
    return u;
  }

  function css() {
    if ($('rpCss')) return;
    var s = document.createElement('style'); s.id = 'rpCss';
    s.textContent =
      '#rpCard{position:fixed;inset:0;z-index:2147482800;display:none;align-items:center;justify-content:center;background:rgba(5,12,20,.86);padding:12px;box-sizing:border-box}#rpCard.on{display:flex}' +
      '#rpCard .rp-box{background:#0f2133;color:#eef4fb;border:1px solid #2a4560;border-radius:14px;width:100%;max-width:420px;max-height:100%;overflow:auto;padding:14px 14px 16px;box-sizing:border-box;position:relative}' +
      '#rpCard .rp-x{position:absolute;top:8px;right:10px;background:none;border:0;color:#eef4fb;font-size:26px;line-height:1;cursor:pointer;padding:4px 8px}' +
      '#rpCard h3{margin:0 34px 4px 0;font-size:16px}#rpCard .rp-sub{color:#9fb6cc;font-size:12.5px;margin:0 0 10px}' +
      '#rpCard .rp-stage{margin:0 auto;border:1px solid #2a4560;border-radius:10px;overflow:hidden;background:#fff;position:relative}' +
      '#rpCard .rp-stage iframe{border:0;display:block;transform-origin:0 0;background:#fff}' +
      '#rpCard .rp-cap{min-height:34px;margin:10px 0 6px;font-size:14px;color:#cfe3f5;line-height:1.35}' +
      '#rpCard .rp-bar{display:flex;align-items:center;gap:8px}' +
      '#rpCard .rp-bar button{background:#00a8e1;color:#04121f;border:0;border-radius:10px;padding:10px 14px;font-weight:800;font-size:14px;cursor:pointer;min-width:44px}' +
      '#rpCard .rp-bar button.g{background:#173249;color:#eef4fb;border:1px solid #2a4560}' +
      '#rpCard .rp-bar input[type=range]{flex:1;min-width:0;accent-color:#22c0f7}' +
      '#rpCard .rp-clock{font-size:12.5px;color:#9fb6cc;min-width:74px;text-align:right}' +
      '.rp-go{background:#173249;color:#9fe3ff;border:1px solid #2a4560;border-radius:10px;padding:6px 11px;font-size:12.5px;font-weight:800;cursor:pointer;margin-left:8px}';
    document.head.appendChild(s);
  }
  function build() {
    if (box) return;
    css();
    box = document.createElement('div'); box.id = 'rpCard'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Replay of one visit');
    box.innerHTML = '<div class="rp-box"><button type="button" class="rp-x" aria-label="Close">&times;</button><h3 id="rpTitle">Replay</h3><p class="rp-sub" id="rpSub"></p>' +
      '<div class="rp-stage" id="rpStage"><iframe id="rpFrame" title="The page as the visitor saw it" sandbox="allow-same-origin allow-scripts"></iframe></div>' +
      '<div class="rp-cap" id="rpCap" aria-live="polite"></div>' +
      '<div class="rp-bar"><button type="button" id="rpPlay" aria-label="Play or pause">Pause</button><input type="range" id="rpSeek" min="0" max="1000" value="0" aria-label="Position"><span class="rp-clock" id="rpClock">0:00</span><button type="button" class="g" id="rpSpd" aria-label="Speed">1x</button></div></div>';
    document.body.appendChild(box);
    box.addEventListener('click', function (e) { if (e.target === box || e.target.closest('.rp-x')) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    $('rpPlay').addEventListener('click', function () { if (!st) return; if (st.t >= st.D) { seek(0); st.playing = true; } else st.playing = !st.playing; st.last = performance.now(); paintBtn(); });
    $('rpSeek').addEventListener('input', function () { if (!st) return; seek(this.value / 1000 * st.D); });
    $('rpSpd').addEventListener('click', function () { if (!st) return; st.spd = st.spd === 1 ? 2 : st.spd === 2 ? 4 : 1; this.textContent = st.spd + 'x'; });
  }
  function paintBtn() { var b = $('rpPlay'); if (b && st) b.textContent = st.t >= st.D ? 'Replay' : (st.playing ? 'Pause' : 'Play'); }
  function close() { if (!box) return; box.classList.remove('on'); cancelAnimationFrame(raf); st = null; try { $('rpFrame').src = 'about:blank'; } catch (e) {} }

  // turn the stored pieces into one list of events and a timeline where long pauses are shortened
  function prepare(chunks) {
    var list = Object.keys(chunks || {}).map(function (k) { return chunks[k]; }).filter(function (c) { return c && typeof c.e === 'string'; });
    list.sort(function (a, b) { return (a.i || 0) - (b.i || 0) || (a.t || 0) - (b.t || 0); });
    if (!list.length) return null;
    var evs = [];
    list.forEach(function (c) { try { var a = JSON.parse(c.e); if (Array.isArray(a)) a.forEach(function (x) { if (Array.isArray(x) && typeof x[1] === 'number') evs.push(x); }); } catch (e) {} });
    if (!evs.length) return null;
    evs.sort(function (a, b) { return a[1] - b[1]; });
    var GAP = 2200, KEEP = 800, vt = 0, prev = 0;
    evs.forEach(function (e) { var d = e[1] - prev; prev = e[1]; vt += d > GAP ? KEEP : d; e.vt = vt; });
    var first = list[0];
    return { evs: evs, D: Math.max(1500, vt + 1200), w: Math.min(Math.max(+first.w || 390, 280), 1600), h: Math.min(Math.max(+first.h || 700, 300), 3000), u: safePath(first.u), t: first.t, dh: +first.dh || 0 };
  }

  function fit() {
    if (!st) return;
    var stage = $('rpStage'), avail = Math.min(box.querySelector('.rp-box').clientWidth - 30, 380), k = Math.min(1, avail / st.w);
    var maxH = Math.max(240, (window.innerHeight || 700) - 270);
    if (st.h * k > maxH) k = maxH / st.h;
    st.k = k;
    stage.style.width = Math.round(st.w * k) + 'px'; stage.style.height = Math.round(st.h * k) + 'px';
    var f = $('rpFrame'); f.style.width = st.w + 'px'; f.style.height = st.h + 'px'; f.style.transform = 'scale(' + k + ')';
  }

  function doc() { try { return $('rpFrame').contentDocument; } catch (e) { return null; } }
  function win() { try { return $('rpFrame').contentWindow; } catch (e) { return null; } }
  function ripple(x, y) {
    x = Number(x) || 0; y = Number(y) || 0; // never trust the stored values as text
    var d = doc(); if (!d || !d.body) return;
    var el = d.createElement('div');
    el.style.cssText = 'position:absolute;left:' + x + 'px;top:' + y + 'px;width:44px;height:44px;margin:-22px 0 0 -22px;border:3px solid #00a8e1;border-radius:50%;background:rgba(34,192,247,.35);pointer-events:none;z-index:2147483647;';
    d.documentElement.appendChild(el);
    try { var a = el.animate([{ transform: 'scale(.4)', opacity: 1 }, { transform: 'scale(1.5)', opacity: .15 }], { duration: 1100, fill: 'forwards' }); a.onfinish = function () { el.remove(); }; } catch (e) { setTimeout(function () { el.remove(); }, 1100); }
  }
  function pointer(x, y) {
    x = Number(x) || 0; y = Number(y) || 0;
    var d = doc(); if (!d || !d.body) return;
    var el = d.getElementById('rp-ptr');
    if (!el) { el = d.createElement('div'); el.id = 'rp-ptr'; el.style.cssText = 'position:absolute;width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:50%;background:#00a8e1;border:2px solid #fff;pointer-events:none;z-index:2147483646;transition:left .25s linear,top .25s linear;'; d.documentElement.appendChild(el); }
    el.style.left = x + 'px'; el.style.top = y + 'px';
  }
  function muteFrame() {
    var d = doc(); if (!d) return;
    try { [].forEach.call(d.querySelectorAll('video,audio'), function (v) { v.muted = true; v.pause(); }); d.addEventListener('play', function (e) { try { e.target.muted = true; } catch (x) {} }, true); } catch (e) {}
  }

  function scrollAt(vt) {
    var evs = st.evs, y = 0, a = null, b = null;
    for (var i = 0; i < evs.length; i++) {
      var e = evs[i]; if (e[0] !== 's') continue;
      if (e.vt <= vt) a = e; else { b = e; break; }
    }
    if (a) y = a[2];
    if (a && b && b.vt > a.vt) y = a[2] + (b[2] - a[2]) * ((vt - a.vt) / (b.vt - a.vt));
    else if (!a && b) y = b[2] * Math.min(1, vt / Math.max(1, b.vt));
    return Math.round(y);
  }
  function caption(e) {
    if (!e) return;
    if (e[0] === 't') $('rpCap').innerHTML = e[4] ? 'Tapped: <b>' + esc(e[4]) + '</b>' : 'Tapped the page';
    else if (e[0] === 'v') $('rpCap').textContent = e[2] ? 'Came back to the page' : 'Switched to another tab or app';
  }
  function applyTo(vt, fromIdx) {
    var w = win(), evs = st.evs;
    if (w) { try { w.scrollTo(0, scrollAt(vt)); } catch (e) {} }
    var i = fromIdx;
    while (i < evs.length && evs[i].vt <= vt) {
      var e = evs[i];
      if (e[0] === 't') { ripple(e[2], e[3]); caption(e); }
      else if (e[0] === 'm') pointer(e[2], e[3]);
      else if (e[0] === 'v') caption(e);
      i++;
    }
    return i;
  }
  function seek(vt) {
    st.t = Math.max(0, Math.min(st.D, vt));
    // jump: put the scroll and pointer where they were at that moment without replaying the taps before it
    st.i = 0; while (st.i < st.evs.length && st.evs[st.i].vt <= st.t) st.i++;
    var w = win(); if (w) { try { w.scrollTo(0, scrollAt(st.t)); } catch (e) {} }
    for (var j = st.i - 1; j >= 0; j--) { if (st.evs[j][0] === 'm') { pointer(st.evs[j][2], st.evs[j][3]); break; } }
    $('rpCap').textContent = '';
    paintClock(); paintBtn();
  }
  function paintClock() {
    if (!st) return;
    $('rpClock').textContent = mmss(st.t) + ' / ' + mmss(st.D);
    $('rpSeek').value = Math.round(st.t / st.D * 1000);
  }
  function tick(now) {
    if (!st) return;
    if (st.playing) {
      var dt = Math.min(100, now - st.last); st.last = now;
      var prev = st.t; st.t = Math.min(st.D, st.t + dt * st.spd);
      st.i = applyTo(st.t, st.i);
      if (st.t >= st.D) { st.playing = false; paintBtn(); next(); }
      paintClock(); void prev;
    } else st.last = now;
    raf = requestAnimationFrame(tick);
  }
  function next() {
    if (!st || st.idx + 1 >= st.ids.length) { $('rpCap').textContent = 'End of the recording.'; return; }
    var ids = st.ids, idx = st.idx + 1;
    $('rpCap').textContent = 'Next page of this visit\u2026';
    setTimeout(function () { if (box && box.classList.contains('on')) play(ids, idx); }, 1200);
  }

  function play(ids, idx) {
    build(); css();
    box.classList.add('on'); cancelAnimationFrame(raf); st = null;
    var vid = ids[idx];
    $('rpTitle').textContent = 'Replay'; $('rpSub').textContent = 'Loading the recording\u2026'; $('rpCap').textContent = '';
    fetch(DB + '/replay/' + encodeURIComponent(vid) + '.json').then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function (chunks) {
      var p = prepare(chunks);
      if (!p) { $('rpSub').textContent = 'This visit has no recorded movement (the visitor did not scroll or tap).'; return; }
      p.ids = ids; p.idx = idx; p.t = 0; p.i = 0; p.playing = false; p.spd = 1; p.last = performance.now();
      var when = new Date(chunks[Object.keys(chunks)[0]].t || Date.now());
      st = p;
      $('rpTitle').textContent = 'Page ' + (idx + 1) + ' of ' + ids.length + ': ' + p.u;
      $('rpSub').textContent = when.toLocaleDateString([], { month: 'short', day: 'numeric' }) + ' ' + when.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) + ' \u00b7 window ' + p.w + ' x ' + p.h + ' \u00b7 long pauses are shortened';
      $('rpSpd').textContent = '1x';
      fit();
      var f = $('rpFrame');
      f.onload = function () { muteFrame(); if (st) { var w = win(); if (w) { try { w.scrollTo(0, 0); } catch (e) {} } st.last = performance.now(); st.playing = true; paintBtn(); } };
      f.src = location.origin + p.u + (p.u.indexOf('?') < 0 ? '?kt_replay=1' : '&kt_replay=1');
      paintClock(); paintBtn();
      raf = requestAnimationFrame(tick);
    }).catch(function (err) {
      $('rpSub').textContent = /HTTP 40[13]/.test(String(err && err.message)) ? 'Sign in first to watch recordings.' : 'Could not load this recording. Try again.';
    });
  }
  window.addEventListener('resize', fit);
  window.KTReplay = {
    has: {},
    setIndex: function (m) { window.KTReplay.has = m || {}; },
    open: function (ids, idx) { if (ids && ids.length) play(ids, idx || 0); }
  };
})();
