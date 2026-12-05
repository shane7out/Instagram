/* Hamburger hint (Shane 2026-12-05). ONE time only (the first visit), a small arrow pops up at once, just left of the Home and menu buttons, pointing right at them,
   with a soft glow around the menu button. It goes away by itself after a few seconds. The first time someone taps the menu button (or the arrow) it is
   gone for good on that browser (localStorage kt_menu_hint_done). No words, no sound, no voice. */
(function () {
  if (window.__ktHint || window.top !== window.self) return; window.__ktHint = 1;
  var KEY = 'kt_menu_hint_done';
  try { if (localStorage.getItem(KEY)) return; } catch (e) {}
  var tries = 0, arrow = null, btn = null, timer = null;
  function done() { try { localStorage.setItem(KEY, '1'); } catch (e) {} stop(); }
  function stop() { clearTimeout(timer); if (btn) btn.classList.remove('kt-hint-on'); if (arrow) { var a = arrow; arrow = null; a.style.opacity = '0'; setTimeout(function () { if (a.parentNode) a.parentNode.removeChild(a); }, 400); } window.removeEventListener('resize', place); }
  function visible(b) { var r = b && b.getBoundingClientRect(); return r && r.width > 0 && r.height > 0; }
  function place() {
    if (!arrow || !btn) return; if (!visible(btn)) { arrow.style.display = 'none'; return; }
    var r = btn.getBoundingClientRect(), left = r.left, p = btn.previousElementSibling;
    while (p && !visible(p)) p = p.previousElementSibling;   // skip hidden neighbours (the Home button is gone on phones); the arrow sits left of the account icon, never on top of it
    if (p && visible(p)) { var q = p.getBoundingClientRect(); if (Math.abs(q.top - r.top) < 8 && r.left - q.right < 40) left = q.left; }
    var lg = document.querySelector('header .logo, #ktbb a.b'), lr = lg && lg.getBoundingClientRect();
    if (lr && r.left - lr.right < 34) { arrow.style.display = 'none'; return; }   // no room beside the name (very small phones): the glow around the button is the hint
    arrow.style.display = 'block'; arrow.style.left = Math.round(left - 30) + 'px'; arrow.style.top = Math.round(r.top + r.height / 2 - 10) + 'px';
  }
  function find() { return document.getElementById('burgerBtn') || document.getElementById('ktbBtn'); }
  function start() {
    btn = find();
    if (!btn) { if (++tries < 20) setTimeout(start, 100); return; }
    if (!visible(btn)) return;   // computer layout: the links are already on the screen
    var hb = document.querySelector('header .home-btn, #ktbb .r a[aria-label="Home"]'); if (hb && visible(hb)) return;   // Shane 2026-12-05: never show the arrow next to the Home button (it waits for the home page)
    var st = document.createElement('style');
    st.textContent = '#ktHint{position:fixed;z-index:2147482500;width:24px;height:20px;cursor:pointer;opacity:1;transition:opacity .4s;-webkit-tap-highlight-color:transparent;filter:drop-shadow(0 0 8px rgba(76,195,241,.85))}#ktHint svg{display:block}#ktHint .c1,#ktHint .c2,#ktHint .c3{opacity:0;animation:ktrt 1s ease-in-out 2}#ktHint .c2{animation-delay:.18s}#ktHint .c3{animation-delay:.36s}@keyframes ktrt{0%{opacity:0;transform:translateX(-8px)}35%{opacity:1}70%{opacity:1;transform:translateX(3px)}100%{opacity:0;transform:translateX(8px)}}.kt-hint-on{animation:ktring 1s ease-out 2}@keyframes ktring{0%{box-shadow:0 0 0 0 rgba(76,195,241,.7)}100%{box-shadow:0 0 0 12px rgba(76,195,241,0)}}@media (prefers-reduced-motion:reduce){#ktHint .c1,#ktHint .c2,#ktHint .c3{animation:none;opacity:.9}.kt-hint-on{animation:none}}';
    document.head.appendChild(st);
    arrow = document.createElement('div'); arrow.id = 'ktHint'; arrow.setAttribute('aria-hidden', 'true');
    arrow.innerHTML = '<svg viewBox="0 0 50 40" width="24" height="20" fill="none" stroke="#4cc3f1" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path class="c1" d="M6 7l11 13-11 13"/><path class="c2" d="M20 7l11 13-11 13"/><path class="c3" d="M34 7l11 13-11 13"/></svg>';
    arrow.addEventListener('click', function () { done(); btn.click(); });   // a tap on the arrow opens the menu and ends the hint for good
    document.body.appendChild(arrow); btn.classList.add('kt-hint-on'); place();
    try { localStorage.setItem(KEY, '1'); } catch (e) {}   // Shane 2026-12-05: a ONE-TIME hint: once it has been shown, never again on this browser
    window.addEventListener('resize', place);
    btn.addEventListener('click', done, true);
    timer = setTimeout(stop, 2600);   // it pops up, shows itself, and leaves; it is shown one time only
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
