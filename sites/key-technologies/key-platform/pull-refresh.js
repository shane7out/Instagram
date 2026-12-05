/* Pull down to refresh, with a soft sound (Shane 2026-12-05: "whenever I pull a page down I want it to refresh, and I need to hear the sound of it refreshing").
   At the very top of a page, pull down: a blue round arrow follows your finger, a tiny tick tells you it is far enough, let go and you hear a soft rising chime
   while the page reloads. The sound is made in the browser (no files). It does nothing while you are typing in a form (nothing typed is ever lost), inside a menu,
   pop-up, video, game board or map, or when the page is inside a frame. */
(function () {
  'use strict';
  if (window.__ktPtr || window.top !== window.self) return; window.__ktPtr = 1;
  if (!('ontouchstart' in window)) return;   // phones and tablets only; a computer has its own refresh button
  var ARM = 95, MAX = 150, ctx = null, start = null, el = null, pulled = 0, armed = false, busy = false;
  function ac() { try { var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; ctx = ctx || new AC(); if (ctx.state === 'suspended') ctx.resume(); return ctx; } catch (e) { return null; } }
  function tone(c, f1, f2, t0, dur, vol) { var o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f1, t0); o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + .02); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur + .05); o.connect(g); g.connect(c.destination); o.start(t0); o.stop(t0 + dur + .08); }
  function go(c, fn) { if (c.state === 'running') { try { fn(c); } catch (e) {} return; } try { var r = c.resume(); if (r && r.then) r.then(function () { try { fn(c); } catch (e) {} }).catch(function () {}); else fn(c); } catch (e) { try { fn(c); } catch (x) {} } }   // wakes a sleeping sound first, then plays
  /* Shane 2026-12-05: ALL sounds are the same soft tap (same pitch, same volume as every button) */
  function tick() { var c = ac(); if (!c) return; go(c, function (c) { var t = c.currentTime, o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(1250, t); o.frequency.exponentialRampToValueAtTime(760, t + .06); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.05, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + .09); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + .1); }); }
  function chime() { tick(); }
  function typed() { var f = document.querySelectorAll('input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=range]):not([type=button]):not([type=submit]),textarea'), i; for (i = 0; i < f.length; i++) { if (f[i].readOnly || f[i].disabled) continue; if (String(f[i].value || '').trim()) return true; } return false; }
  function blocked(t) {
    if (!t || !t.closest) return true;
    if (t.closest('input,textarea,select,video,canvas,iframe,svg[data-map],[contenteditable],[data-no-ptr],dialog[open],#ktThanks,#ktbm.on,.mobile-menu.open,.lp.on,#worldMap,.gm-card,.kp-switch')) return true;
    for (var n = t; n && n !== document.body; n = n.parentElement) { var s = getComputedStyle(n); if (/(auto|scroll)/.test(s.overflowY) && n.scrollHeight > n.clientHeight && n.scrollTop > 0) return true; }
    return typed();
  }
  function atTop() { return (window.pageYOffset || document.documentElement.scrollTop || 0) <= 0; }
  function build() {
    if (el) return; var st = document.createElement('style');
    st.textContent = '#ktPtr{position:fixed;left:50%;top:0;z-index:2147482400;width:46px;height:46px;margin-left:-23px;border-radius:50%;background:#0a1824;border:2px solid #4cc3f1;box-shadow:0 0 18px rgba(76,195,241,.55);display:flex;align-items:center;justify-content:center;pointer-events:none;opacity:0;will-change:transform}#ktPtr svg{width:24px;height:24px;stroke:#4cc3f1;fill:none;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}#ktPtr.on svg{animation:ktptrs .7s linear infinite}@keyframes ktptrs{to{transform:rotate(360deg)}}#ktPtr.ok{background:#00a8e1}#ktPtr.ok svg{stroke:#04121f}';
    document.head.appendChild(st); el = document.createElement('div'); el.id = 'ktPtr'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 4v5h-5"/></svg>'; document.body.appendChild(el);
  }
  function headerBottom() { var h = document.querySelector('header') || document.getElementById('ktbb'); return h ? Math.max(0, h.getBoundingClientRect().bottom) : 0; }
  function draw(p) { build(); var y = headerBottom() + p - 56; el.style.opacity = Math.min(1, p / 40); el.style.transform = 'translateY(' + Math.max(-60, y) + 'px) rotate(' + Math.round(p * 3) + 'deg)'; el.classList.toggle('ok', armed); }
  function reset() { if (!el) return; el.style.transition = 'transform .25s,opacity .25s'; el.style.opacity = 0; el.style.transform = 'translateY(-60px)'; setTimeout(function () { if (el) el.style.transition = ''; }, 280); }
  document.addEventListener('touchstart', function (e) {
    ac();   // wakes the sound on this very touch, so it may play when you let go
    start = null; pulled = 0; armed = false; if (busy || e.touches.length !== 1 || !atTop() || blocked(e.target)) return;
    start = { x: e.touches[0].clientX, y: e.touches[0].clientY, on: false };
  }, { passive: true });
  document.addEventListener('touchmove', function (e) {
    if (!start || busy) return; var t = e.touches[0], dy = t.clientY - start.y, dx = t.clientX - start.x;
    if (!start.on) { if (dy < 12 || Math.abs(dx) > dy || !atTop()) { if (dy < -6 || Math.abs(dx) > 16) start = null; return; } start.on = true; }
    if (e.cancelable) e.preventDefault();   // keeps the browser's own bounce and refresh out of the way
    pulled = Math.min(MAX, (dy - 12) * .62); var a = pulled >= ARM * .62; if (a && !armed) tick(); armed = a; draw(pulled);
  }, { passive: false });
  function end() {
    if (!start) return; var was = start.on; start = null; if (!was) return;
    if (armed && !busy) { busy = true; build(); el.classList.add('on', 'ok'); el.style.transition = 'transform .2s'; el.style.opacity = 1; el.style.transform = 'translateY(' + (headerBottom() + 20) + 'px)'; chime(); setTimeout(function () { location.reload(); }, 650); }
    else reset();
    pulled = 0; armed = false;
  }
  document.addEventListener('touchend', end, { passive: true }); document.addEventListener('touchcancel', function () { if (start && start.on) reset(); start = null; armed = false; }, { passive: true });
})();
