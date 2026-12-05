/* A quiet first-visit hint (Shane 2026-12-05): a small arrow under the hamburger button, no words, so people know that is where everything is.
   It disappears the first time the button is pressed and never comes back on that device. No sound, no voice. */
(function () {
  if (window.__ktHint || window.top !== window.self) return; window.__ktHint = 1;
  var KEY = 'kt_menu_hint_done';
  try { if (localStorage.getItem(KEY)) return; } catch (e) {}
  var tries = 0, arrow = null, btn = null;
  function done() { try { localStorage.setItem(KEY, '1'); } catch (e) {} if (arrow && arrow.parentNode) arrow.parentNode.removeChild(arrow); arrow = null; window.removeEventListener('resize', place); }
  function visible(b) { var r = b && b.getBoundingClientRect(); return r && r.width > 0 && r.height > 0; }
  function place() { if (!arrow || !btn) return; if (!visible(btn)) { arrow.style.display = 'none'; return; } var r = btn.getBoundingClientRect(); arrow.style.display = 'block'; arrow.style.left = Math.round(r.left + r.width / 2 - 14) + 'px'; arrow.style.top = Math.round(r.bottom + 4) + 'px'; }
  function find() { return document.getElementById('burgerBtn') || document.getElementById('ktbBtn'); }
  function start() {
    btn = find();
    if (!btn) { if (++tries < 20) setTimeout(start, 250); return; }
    if (!visible(btn)) return;   // computer layout: the links are already on the screen
    var st = document.createElement('style');
    st.textContent = '#ktHint{position:fixed;z-index:2147482500;width:28px;height:34px;pointer-events:none;animation:kthb 1.1s ease-in-out infinite;filter:drop-shadow(0 0 8px rgba(76,195,241,.9))}@keyframes kthb{0%,100%{transform:translateY(0)}50%{transform:translateY(7px)}}@media (prefers-reduced-motion:reduce){#ktHint{animation:none}}';
    document.head.appendChild(st);
    arrow = document.createElement('div'); arrow.id = 'ktHint'; arrow.setAttribute('aria-hidden', 'true');
    arrow.innerHTML = '<svg viewBox="0 0 28 34" width="28" height="34" fill="none" stroke="#4cc3f1" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 31V5M5 14L14 5l9 9"/></svg>';
    document.body.appendChild(arrow); place();
    window.addEventListener('resize', place); window.addEventListener('scroll', place, { passive: true });
    btn.addEventListener('click', done, true);
    setTimeout(function () { if (arrow) place(); }, 800);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
