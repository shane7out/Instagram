/* Four more small games for games.html (Shane, 2026-12-05: "games. Make them creative and fun."): Key Match, Lock Pick, Code Cracker, Key Echo.
   Skill only, no chance, no money. Play credits are shared with Key Catch (kept on this device only, no cash value). No outside host, no tracking. */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); };
  function ls(k, v) { try { if (v === undefined) return Number(localStorage.getItem(k)) || 0; localStorage.setItem(k, String(v)); } catch (e) { return 0; } }
  function addCredits(n) { if (n <= 0) return; var c = ls('kg_cred') + n; ls('kg_cred', c); var el = $('gmCred'); if (el) el.textContent = c; }
  function lb(g, v) { try { if (window.KTLB) window.KTLB.report(g, v); } catch (e) {} }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }

  /* ---------- tabs ---------- */
  var tabs = document.querySelectorAll('.gm-tab'), panels = document.querySelectorAll('.gm-panel');
  function show(id) {
    [].forEach.call(panels, function (p) { p.hidden = p.id !== id; });
    [].forEach.call(tabs, function (t) { t.setAttribute('aria-pressed', t.getAttribute('data-g') === id ? 'true' : 'false'); });
    try { history.replaceState(null, '', '#' + id); } catch (e) {}
  }
  [].forEach.call(tabs, function (t) { t.addEventListener('click', function () { show(t.getAttribute('data-g')); }); });
  var h = (location.hash || '').replace('#', ''); if (h && $(h) && $(h).classList.contains('gm-panel')) show(h);

  /* ---------- KEY MATCH: flip two cards, find the pairs ---------- */
  var ICONS = [
    '<path d="M14 9a4 4 0 1 0-1.4 3L21 20.5V23h-3v-2h-2v-2h-2.2L11 15.5"/><circle cx="7" cy="9" r="1.2"/>',
    '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5L16 9.5"/>',
    '<path d="M4 5h16v11H9l-5 4z"/>',
    '<rect x="3" y="7" width="18" height="13" rx="2"/><circle cx="12" cy="13.5" r="3.5"/><path d="M8 7l1.5-3h5L16 7"/>',
    '<path d="M6 17V11a6 6 0 0 1 12 0v6l2 2H4z"/><path d="M10 21h4"/>',
    '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>'
  ];
  function svg(i) { return '<svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[i] + '</svg>'; }
  var mGrid = $('mGrid'), mMoves = $('mMoves'), mBest = $('mBest'), mMsg = $('mMsg'), mGo = $('mGo');
  if (mGrid) {
    mBest.textContent = ls('kg_m_best') || '-';
    var open = [], matched = 0, moves = 0, lock = false;
    function mDeal() {
      var deck = []; for (var i = 0; i < 8; i++) { deck.push(i, i); }
      for (var j = deck.length - 1; j > 0; j--) { var k = Math.floor(Math.random() * (j + 1)), t = deck[j]; deck[j] = deck[k]; deck[k] = t; }
      mGrid.innerHTML = ''; open = []; matched = 0; moves = 0; lock = false; mMoves.textContent = '0'; mMsg.textContent = '';
      deck.forEach(function (v) {
        var b = el('button', 'mc'); b.type = 'button'; b.setAttribute('data-v', v); b.setAttribute('aria-label', 'Hidden card');
        b.innerHTML = '<span class="back">?</span><span class="face">' + svg(v) + '</span>';
        b.addEventListener('click', function () { flip(b); });
        mGrid.appendChild(b);
      });
      mGo.textContent = 'New game';
    }
    function flip(b) {
      if (lock || b.classList.contains('up') || b.classList.contains('done')) return;
      b.classList.add('up'); b.setAttribute('aria-label', 'Card ' + (Number(b.getAttribute('data-v')) + 1)); open.push(b);
      if (open.length === 2) {
        moves++; mMoves.textContent = moves; lock = true;
        var a = open[0], c = open[1];
        if (a.getAttribute('data-v') === c.getAttribute('data-v')) {
          setTimeout(function () { a.classList.add('done'); c.classList.add('done'); open = []; lock = false; matched++; if (matched === 8) mWin(); }, 350);
        } else {
          setTimeout(function () { a.classList.remove('up'); c.classList.remove('up'); a.setAttribute('aria-label', 'Hidden card'); c.setAttribute('aria-label', 'Hidden card'); open = []; lock = false; }, 800);
        }
      }
    }
    function mWin() {
      var earn = moves <= 12 ? 3 : moves <= 18 ? 2 : 1; addCredits(earn); lb('match', moves);
      var best = ls('kg_m_best'); if (!best || moves < best) { ls('kg_m_best', moves); mBest.textContent = moves; mMsg.textContent = 'New best: ' + moves + ' moves! +' + earn + ' play credits.'; } else mMsg.textContent = 'All pairs in ' + moves + ' moves. +' + earn + ' play credits.';
    }
    mGo.addEventListener('click', mDeal); mDeal(); mGo.textContent = 'Shuffle';
  }

  /* ---------- LOCK PICK: tap when the needle is in the lit zone ---------- */
  var lp = $('lpDial');
  if (lp) {
    var lpLvl = $('lpLvl'), lpLives = $('lpLives'), lpBest = $('lpBest'), lpMsg = $('lpMsg'), lpGo = $('lpGo'), lpPick = $('lpPick');
    var needle = $('lpNeedle'), zone = $('lpZone');
    lpBest.textContent = ls('kg_lp_best');
    var run = false, ang = 0, dir = 1, speed = 150, level = 1, lives = 3, zStart = 0, zSize = 60, last = 0, raf = 0;
    function arc(cx, cy, r, a0, a1) {
      function p(a) { var rad = (a - 90) * Math.PI / 180; return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)]; }
      var s = p(a0), e = p(a1), large = (a1 - a0) > 180 ? 1 : 0;
      return 'M' + s[0].toFixed(1) + ' ' + s[1].toFixed(1) + ' A' + r + ' ' + r + ' 0 ' + large + ' 1 ' + e[0].toFixed(1) + ' ' + e[1].toFixed(1);
    }
    function setZone() { zSize = Math.max(16, 62 - (level - 1) * 8); zStart = Math.random() * (360 - zSize); zone.setAttribute('d', arc(100, 100, 78, zStart, zStart + zSize)); speed = 130 + (level - 1) * 28; ang = (zStart + 180) % 360; }
    function lpDraw() { needle.setAttribute('transform', 'rotate(' + ang.toFixed(1) + ' 100 100)'); }
    function lpStats() { lpLvl.textContent = level; lpLives.textContent = lives; }
    function tick(t) { if (!run) return; var dt = Math.min(.05, (t - last) / 1000); last = t; ang = (ang + dir * speed * dt + 360) % 360; lpDraw(); raf = requestAnimationFrame(tick); }
    function lpEnd() { run = false; cancelAnimationFrame(raf); var done = level - 1; addCredits(done); lb('lock', done); var b = ls('kg_lp_best'); if (done > b) { ls('kg_lp_best', done); lpBest.textContent = done; lpMsg.textContent = 'New best: ' + done + ' locks opened! +' + done + ' play credits.'; } else lpMsg.textContent = done + ' locks opened. +' + done + ' play credits.'; lpGo.disabled = false; lpGo.textContent = 'Play again'; lpPick.disabled = true; }
    function pick() {
      if (!run) return;
      var a = ang, d = ((a - zStart) % 360 + 360) % 360, hit = d <= zSize;
      if (hit) { level++; if (level > 8) { level = 9; lpMsg.textContent = 'You cracked every lock!'; lpStats(); lpEnd(); return; } lpMsg.textContent = 'Click! Next lock.'; dir = Math.random() < .5 ? 1 : -1; setZone(); lpStats(); lp.classList.remove('bad'); lp.classList.add('ok'); setTimeout(function () { lp.classList.remove('ok'); }, 250); }
      else { lives--; lpStats(); lp.classList.add('bad'); setTimeout(function () { lp.classList.remove('bad'); }, 300); lpMsg.textContent = 'Missed.'; if (lives <= 0) lpEnd(); }
    }
    lpGo.addEventListener('click', function () { level = 1; lives = 3; dir = 1; setZone(); lpStats(); lpMsg.textContent = 'Tap Pick when the needle is in the lit zone.'; run = true; lpGo.disabled = true; lpGo.textContent = 'Picking…'; lpPick.disabled = false; last = performance.now(); raf = requestAnimationFrame(tick); });
    lpPick.addEventListener('click', pick); lp.addEventListener('pointerdown', function (e) { if (run) { e.preventDefault(); pick(); } });
    lpPick.disabled = true; setZone(); lpDraw(); lpStats();
  }

  /* ---------- CODE CRACKER: find the secret 4 digits (1 to 6) in 8 guesses ---------- */
  var ccBoard = $('ccBoard');
  if (ccBoard) {
    var ccMsg = $('ccMsg'), ccGo = $('ccGo'), ccKeys = $('ccKeys'), ccLeft = $('ccLeft'), ccBest = $('ccBest');
    ccBest.textContent = ls('kg_cc_best') || '-';
    var secret = [], cur = [], tries = 0, over = true, MAXT = 8;
    function ccRow(guess, fb) {
      var r = el('div', 'ccr'), g = el('div', 'ccg');
      guess.forEach(function (d) { g.appendChild(el('span', null, String(d))); });
      var f = el('div', 'ccf'); f.setAttribute('aria-label', fb.exact + ' in the right place, ' + fb.near + ' right number in the wrong place');
      for (var i = 0; i < fb.exact; i++) f.appendChild(el('i', 'ex')); for (var j = 0; j < fb.near; j++) f.appendChild(el('i', 'nr'));
      r.appendChild(g); r.appendChild(f); return r;
    }
    function score(guess) {
      var exact = 0, sc = {}, gc = {}, near = 0;
      guess.forEach(function (d, i) { if (d === secret[i]) exact++; else { sc[secret[i]] = (sc[secret[i]] || 0) + 1; gc[d] = (gc[d] || 0) + 1; } });
      Object.keys(gc).forEach(function (k) { near += Math.min(gc[k], sc[k] || 0); });
      return { exact: exact, near: near };
    }
    function ccDraw() { var row = $('ccCur'); row.innerHTML = ''; for (var i = 0; i < 4; i++) row.appendChild(el('span', cur[i] ? 'on' : '', cur[i] ? String(cur[i]) : '')); ccLeft.textContent = MAXT - tries; }
    function ccStart() { secret = []; for (var i = 0; i < 4; i++) secret.push(1 + Math.floor(Math.random() * 6)); cur = []; tries = 0; over = false; ccBoard.innerHTML = ''; ccMsg.textContent = 'Find the secret 4-number code. Each number is 1 to 6, and numbers can repeat.'; ccGo.textContent = 'New code'; ccDraw(); }
    function ccSubmit() {
      if (over || cur.length < 4) return;
      var fb = score(cur); ccBoard.appendChild(ccRow(cur.slice(), fb)); tries++;
      if (fb.exact === 4) { over = true; var earn = Math.max(1, MAXT - tries + 1); addCredits(earn); lb('code', tries); var b = ls('kg_cc_best'); if (!b || tries < b) { ls('kg_cc_best', tries); ccBest.textContent = tries; } ccMsg.textContent = 'Cracked in ' + tries + '! +' + earn + ' play credits.'; }
      else if (tries >= MAXT) { over = true; ccMsg.textContent = 'Out of tries. The code was ' + secret.join(' ') + '.'; }
      else ccMsg.textContent = 'Blue = right number, right place. Outlined = right number, wrong place.';
      cur = []; ccDraw();
    }
    for (var n = 1; n <= 6; n++) (function (d) { var b = el('button', null, String(d)); b.type = 'button'; b.setAttribute('aria-label', 'Number ' + d); b.addEventListener('click', function () { if (over || cur.length >= 4) return; cur.push(d); ccDraw(); if (cur.length === 4) ccSubmit(); }); ccKeys.appendChild(b); })(n);
    var back = el('button', 'wide', 'Delete'); back.type = 'button'; back.addEventListener('click', function () { if (!over) { cur.pop(); ccDraw(); } }); ccKeys.appendChild(back);
    ccGo.addEventListener('click', ccStart); ccStart(); ccMsg.textContent = 'Press New code to start, or just tap numbers.';
  }

  /* ---------- KEY ECHO: watch the keys light up, tap them back in the same order (Shane, 2026-12-07) ---------- */
  var eGrid = $('eGrid'), eRound = $('eRound'), eBest = $('eBest'), eMsg = $('eMsg'), eGo = $('eGo');
  if (eGrid) {
    var EI = [0, 1, 3, 2], EN = ['Key', 'Star', 'Shield', 'Lock'], eBtn = [], seq = [], pos = 0, eRun = false, eShow = false, eTimers = [];
    eBest.textContent = ls('kg_e_best') || '0';
    EI.forEach(function (ic, i) {
      var b = el('button', 'eb'); b.type = 'button'; b.setAttribute('aria-label', EN[i]);
      b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[ic] + '</svg>';
      b.addEventListener('click', function () { ePress(i); });
      eGrid.appendChild(b); eBtn.push(b);
    });
    function eLater(fn, ms) { var t = setTimeout(fn, ms); eTimers.push(t); }
    function eFlash(i, ms) { eBtn[i].classList.add('lit'); eLater(function () { eBtn[i].classList.remove('lit'); }, ms); }
    function eNext() {
      seq.push(Math.floor(Math.random() * 4)); pos = 0; eRound.textContent = String(seq.length);
      eShow = true; eGrid.classList.add('wait'); eMsg.textContent = 'Watch...';
      var gap = Math.max(260, 560 - seq.length * 18), on = Math.max(170, gap - 140);
      seq.forEach(function (v, k) { eLater(function () { eFlash(v, on); }, 700 + k * gap); });
      eLater(function () { eShow = false; eGrid.classList.remove('wait'); eMsg.textContent = 'Your turn.'; }, 700 + seq.length * gap);
    }
    function eEnd() {
      eRun = false; eShow = false; eGrid.classList.add('wait');
      var done = seq.length - 1, earn = Math.ceil(done / 2); addCredits(earn); lb('echo', done);
      var b = ls('kg_e_best'); if (done > b) { ls('kg_e_best', done); eBest.textContent = done; eMsg.textContent = 'New best: ' + done + ' rounds' + (earn ? '! +' + earn + ' play credits.' : '.'); }
      else eMsg.textContent = done + ' round' + (done === 1 ? '' : 's') + (earn ? '. +' + earn + ' play credits.' : '.') + ' Press Play to try again.';
    }
    function ePress(i) {
      if (!eRun || eShow) return;
      eFlash(i, 160);
      if (seq[pos] !== i) { eEnd(); return; }
      pos++;
      if (pos === seq.length) { eShow = true; eGrid.classList.add('wait'); eMsg.textContent = 'Nice.'; eLater(eNext, 700); }
    }
    function eStart() { eTimers.forEach(clearTimeout); eTimers = []; seq = []; eRun = true; eRound.textContent = '0'; eNext(); }
    eGo.addEventListener('click', eStart); eGrid.classList.add('wait'); eMsg.textContent = 'Press Play to start.';
  }
})();
