/* A quiet first-visit hint (Shane 2026-12-05): a small arrow under the hamburger button, no words, so people know that is where everything is.
   It disappears the first time the button is pressed and never comes back on that device. No sound, no voice. */
(function () {
  if (window.__ktHint || window.top !== window.self) return; window.__ktHint = 1;
  var KEY = 'kt_menu_hint_done';
  try { if (localStorage.getItem(KEY)) return; } catch (e) {}
  var tries = 0, arrow = null, btn = null;
  function done() { try { localStorage.setItem(KEY, '1'); } catch (e) {} if (arrow && arrow.parentNode) arrow.parentNode.removeChild(arrow); arrow = null; window.removeEventListener('resize', place); }
  function visible(b) { var r = b && b.getBoundingClientRect(); return r && r.width > 0 && r.height > 0; }
  function place() { if (!arrow || !btn) return; if (!visible(btn)) { arrow.style.display = 'none'; return; } var hd = document.querySelector('header') || document.getElementById('ktbb'), r = btn.getBoundingClientRect(), hb = hd ? hd.getBoundingClientRect().bottom : r.bottom + 8;
    arrow.style.display = 'block'; arrow.style.left = Math.round(r.left + r.width / 2 - 22) + 'px'; arrow.style.top = Math.round(Math.max(hb, r.bottom) + 14) + 'px'; }   /* clear of the header line, never touching it */
  function find() { return document.getElementById('burgerBtn') || document.getElementById('ktbBtn'); }
  function start() {
    btn = find();
    if (!btn) { if (++tries < 20) setTimeout(start, 250); return; }
    if (!visible(btn)) return;   // computer layout: the links are already on the screen
    var st = document.createElement('style');
    st.textContent = '#ktHint{position:fixed;z-index:2147482500;width:44px;height:52px;cursor:pointer;-webkit-tap-highlight-color:transparent;filter:drop-shadow(0 0 8px rgba(76,195,241,.85))}#ktHint svg{display:block;margin:0 auto}#ktHint .c1,#ktHint .c2,#ktHint .c3{opacity:0;animation:ktup 1.5s ease-in-out infinite}#ktHint .c2{animation-delay:.22s}#ktHint .c1{animation-delay:.44s}@keyframes ktup{0%{opacity:0;transform:translateY(8px)}35%{opacity:1}70%{opacity:1;transform:translateY(-3px)}100%{opacity:0;transform:translateY(-8px)}}@media (prefers-reduced-motion:reduce){#ktHint .c1,#ktHint .c2,#ktHint .c3{animation:none;opacity:.9}}';
    document.head.appendChild(st);
    arrow = document.createElement('div'); arrow.id = 'ktHint'; arrow.setAttribute('aria-hidden', 'true');
    arrow.innerHTML = '<svg viewBox="0 0 44 52" width="44" height="52" fill="none" stroke="#4cc3f1" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"><path class="c3" d="M10 44l12-11 12 11"/><path class="c2" d="M10 31l12-11 12 11"/><path class="c1" d="M10 18l12-11 12 11"/></svg>';
    arrow.addEventListener('click', function () { done(); btn.click(); });   /* a tap on the arrow opens the menu and ends the hint for good */
    document.body.appendChild(arrow); place();
    window.addEventListener('resize', place); window.addEventListener('scroll', place, { passive: true });
    btn.addEventListener('click', done, true);
    setTimeout(function () { if (arrow) place(); }, 800);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
