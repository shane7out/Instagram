/* DMKT03 (Shane, 2026-12-11): 1) "Key Tech: need DM" and "Key Tech: DM'd" lists in the Ads tab, next to "Need DM" (which is the Las Vegas Restaurants list).
   They use the Key Technologies stamp (advKtDmMap) only, so DM'ing someone for Key Technologies never changes the Las Vegas Restaurants list, and the other way round.
   2) Smooth scrolling in the Ads tab: the list used a "window" of cards with spacers sized from a guessed card height. Cards are different heights, so each time the window moved
   (or the cloud sent an update) the spacers were wrong, the page jumped, and a rebuild sent you back to the top. Now the whole list is drawn once (up to 2500 cards, the browser skips
   drawing the ones off screen), it is NOT rebuilt when nothing changed, and when something does change your place in the list is put back.
   Nothing here touches data, PIN or rules. Owner view only for the Key Technologies buttons. */
(function () {
  if (window._ktListInit) return; window._ktListInit = true;
  var KF = '', BASE = [], MAXALL = 2500;
  function isOwner() { return !((typeof isFriend !== 'undefined' && isFriend) || (typeof _coEditor !== 'undefined' && _coEditor)) && typeof advKtDmMap !== 'undefined'; }
  function needKt(it) { var a = it && it.a; if (!a || it.noig || it.badig) return false; var d = advKtDmMap[a.num]; return !d || d === 'pending'; }
  function hasKt(it) { var a = it && it.a; if (!a) return false; var d = advKtDmMap[a.num]; return !!d && d !== 'pending'; }
  var st = document.createElement('style'); st.id = 'dmkt03-css';
  st.textContent = '#adv-list .card{content-visibility:auto;contain-intrinsic-size:auto 520px}#view-advertisers{-webkit-overflow-scrolling:touch}';
  (document.head || document.documentElement).appendChild(st);
  function counts() { var n = 0, h = 0; BASE.forEach(function (it) { if (needKt(it)) n++; else if (hasKt(it)) h++; }); return { need: n, has: h }; }
  function ensureButtons() {
    if (!isOwner() || document.getElementById('adv-filter-ktneed')) return;
    var b = document.getElementById('adv-filter-needdm'); if (!b) return;
    var css = 'color:#fff;border:none;border-radius:6px;padding:6px 12px;font-size:12px;font-weight:700;cursor:pointer;';
    b.insertAdjacentHTML('afterend',
      '<button type="button" onclick="advSetKtFilter(\'ktneed\')" id="adv-filter-ktneed" class="adv-fbtn" style="background:#0277BD;' + css + '">Key Tech: need DM <span id="adv-cnt-ktneed">0</span></button>' +
      '<button type="button" onclick="advSetKtFilter(\'kthas\')" id="adv-filter-kthas" class="adv-fbtn" style="background:#0277BD;' + css + '">Key Tech: DM\'d <span id="adv-cnt-kthas">0</span></button>');
  }
  function paint() {
    ensureButtons();
    var c = counts(), a = document.getElementById('adv-cnt-ktneed'), b = document.getElementById('adv-cnt-kthas');
    if (a) a.textContent = c.need; if (b) b.textContent = c.has;
    [['ktneed', 'adv-filter-ktneed'], ['kthas', 'adv-filter-kthas']].forEach(function (p) {
      var e = document.getElementById(p[1]); if (!e) return; var on = KF === p[0];
      e.style.background = on ? '#00BCD4' : '#0277BD'; e.style.color = on ? '#00212b' : '#fff';
    });
  }
  window.advSetKtFilter = function (k) {
    KF = (KF === k) ? '' : k; window._ktKeep = true;
    try { advSetFilter('all'); } finally { window._ktKeep = false; }
    paint();
  };
  var oSet = window.advSetFilter;
  if (typeof oSet === 'function') window.advSetFilter = function (f) { if (!(f === 'all' && window._ktKeep)) KF = ''; var r = oSet.apply(this, arguments); paint(); return r; };
  var oWin = window._advRenderWindow;
  if (typeof oWin === 'function') window._advRenderWindow = function () {
    var sc = document.getElementById('view-advertisers'), el = document.getElementById('adv-list');
    var base = (typeof _advVFiltered !== 'undefined' && _advVFiltered) || [];
    if (!sc || !el || (typeof advViewType !== 'undefined' && advViewType === 'staging')) return oWin.apply(this, arguments);
    BASE = base;
    var list = KF === 'ktneed' ? base.filter(needKt) : KF === 'kthas' ? base.filter(hasKt) : base;
    paint();
    if (list.length > MAXALL) return oWin.apply(this, arguments); // a huge list keeps the old windowing
    if (!list.length) { el._kth = ''; el.innerHTML = '<div style="text-align:center;color:#aaa;padding:40px 20px;font-size:14px;">' + (KF === 'ktneed' ? 'Everyone showing has had a Key Technologies DM.' : KF === 'kthas' ? 'No Key Technologies DMs sent yet.' : 'No advertisers match.') + '</div>'; return; }
    var h = ''; for (var i = 0; i < list.length; i++) h += _buildAdvCard(list[i].a, i + 1);
    if (el._kth === h) return; // nothing changed: leave the page exactly where it is
    var top = sc.scrollTop; el.innerHTML = h; el._kth = h; sc.scrollTop = top;
    if (typeof _advVRange !== 'undefined') _advVRange = [0, list.length - 1];
  };
  var oOpen = window.advOpenKtDM;
  if (typeof oOpen === 'function') window.advOpenKtDM = function () {
    var r = oOpen.apply(this, arguments);
    setTimeout(function () { paint(); var c = counts(); if (typeof showDMToast === 'function') showDMToast(c.need + ' left to DM for Key Technologies. Tap "Key Tech: need DM" to see them.'); }, 700);
    return r;
  };
  var oUn = window.advUnmarkKtDM;
  if (typeof oUn === 'function') window.advUnmarkKtDM = function () { var r = oUn.apply(this, arguments); setTimeout(paint, 100); return r; };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', paint); else paint();
  setTimeout(paint, 1500);
})();
