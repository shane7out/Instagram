/* Hamburger hint (Shane 2026-12-05, final): a small arrow just left of the menu button, pointing right at it, slowly vibrating, with a soft glow around the button.
   It stays there until the FIRST time the menu button (or the arrow) is tapped; after that it is gone for good on that browser (localStorage kt_menu_hint_v2).
   It never shows next to a visible Home button (that is every page but the home page), and not on computer layouts where the links are already showing.
   No words, no sound, no voice. */
(function () {
  if (window.__ktHint || window.top !== window.self) return; window.__ktHint = 1;
  var KEY = 'kt_menu_hint_v2';
  try { if (localStorage.getItem(KEY)) return; } catch (e) {}
  var tries = 0, arrow = null, btn = null;
  function shown(el) { if (!el) return false; var r = el.getBoundingClientRect(), c = getComputedStyle(el); return r.width > 0 && r.height > 0 && c.visibility !== 'hidden' && c.display !== 'none' && parseFloat(c.opacity) > 0.05; }
  function stop() { if (btn) btn.classList.remove('kt-hint-on'); if (arrow) { var a = arrow; arrow = null; a.style.opacity = '0'; setTimeout(function () { if (a.parentNode) a.parentNode.removeChild(a); }, 400); } window.removeEventListener('resize', place); }
  function done() { try { localStorage.setItem(KEY, '1'); } catch (e) {} stop(); }
  function place() {
    if (!arrow || !btn) return;
    var hb = document.querySelector('header .home-btn, #ktbb .r a[aria-label="Home"]');
    if (!shown(btn) || shown(hb)) { arrow.style.display = 'none'; return; }
    var r = btn.getBoundingClientRect(), p = btn.previousElementSibling;
    while (p && !shown(p)) p = p.previousElementSibling;   // another visible button next to the menu (the account icon): sit left of it
    var left = r.left;
    if (p) { var q = p.getBoundingClientRect(); if (Math.abs(q.top - r.top) < 8 && r.left - q.right < 40) left = q.left; }
    var lg = document.querySelector('header .logo, #ktbb a.b'), lr = lg && lg.getBoundingClientRect();
    if (lr && left - lr.right < 34) { arrow.style.display = 'none'; return; }   // no room beside the name (very small phones): the glow around the button is the hint
    arrow.style.display = 'block'; arrow.style.left = Math.round(left - 28) + 'px'; arrow.style.top = Math.round(r.top + r.height / 2 - 10) + 'px';
  }
  function start() {
    btn = document.getElementById('burgerBtn') || document.getElementById('ktbBtn');
    if (!btn) { if (++tries < 20) setTimeout(start, 100); return; }
    if (!shown(btn)) return;   // computer layout: the links are already on the screen
    var st = document.createElement('style');
    st.textContent = '#ktHint{position:fixed;z-index:2147482500;width:22px;height:20px;cursor:pointer;opacity:1;transition:opacity .4s;-webkit-tap-highlight-color:transparent;filter:drop-shadow(0 0 7px rgba(76,195,241,.8));animation:ktvib 1.8s ease-in-out infinite}#ktHint svg{display:block}@keyframes ktvib{0%,100%{transform:translateX(0)}50%{transform:translateX(5px)}}.kt-hint-on{animation:ktring 2.2s ease-out infinite}@keyframes ktring{0%{box-shadow:0 0 0 0 rgba(76,195,241,.55)}70%,100%{box-shadow:0 0 0 11px rgba(76,195,241,0)}}@media (prefers-reduced-motion:reduce){#ktHint,.kt-hint-on{animation:none}}';
    document.head.appendChild(st);
    arrow = document.createElement('div'); arrow.id = 'ktHint'; arrow.setAttribute('aria-hidden', 'true');
    arrow.innerHTML = '<svg viewBox="0 0 24 20" width="22" height="20" fill="none" stroke="#4cc3f1" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3l10 7-10 7"/></svg>';
    arrow.addEventListener('click', function () { done(); btn.click(); });   // a tap on the arrow opens the menu and ends the hint for good
    document.body.appendChild(arrow); btn.classList.add('kt-hint-on'); place();
    window.addEventListener('resize', place); window.addEventListener('scroll', function () { place(); setTimeout(place, 120); setTimeout(place, 320); }, { passive: true });   // the Home button fades in while scrolling: re-check after it has settled
    btn.addEventListener('click', done, true);   // the first tap on the menu button: gone for good
    setTimeout(place, 600);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
