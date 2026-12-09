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
  /* Shane 2026-12-08: "I want to send the link and it has the name of the game" - a URL fragment (games.html#rush) can
     switch tabs once the page is open, but a link-preview crawler never sees it, so every game shared the one generic
     preview. Each game now has its own small page (games-<slug>.html, built by build_game_share_pages.py) with its own
     title; the Share button below shares that page's link instead of the games.html#id one. Keep this map in sync with
     that script's GAMES list. */
  var GAME_PAGES = {
    catch: { slug: 'key-catch', name: 'Key Catch', note: 'Tap the gold keys before they fall. Do not tap the dark bolts. 30 seconds. A game of skill, no chance and no money.' },
    match: { slug: 'key-match', name: 'Key Match', note: 'Flip two cards at a time and find all 8 pairs. Fewer moves earn more play credits. A game of memory, no chance and no money.' },
    lock: { slug: 'lock-pick', name: 'Lock Pick', note: 'Tap Pick when the needle is inside the lit zone. Each lock is faster and the zone is smaller. A game of timing, no chance and no money.' },
    code: { slug: 'code-cracker', name: 'Code Cracker', note: 'Crack the secret 4-number code in 8 tries. A game of logic, no chance and no money.' },
    echo: { slug: 'key-echo', name: 'Key Echo', note: 'Watch the keys light up, then tap them in the same order. A game of memory, no chance and no money.' },
    stack: { slug: 'key-stack', name: 'Key Stack', note: 'A block slides left and right. Tap to drop it on the tower. A game of timing, no chance and no money.' },
    rush: { slug: 'number-rush', name: 'Number Rush', note: 'Tap the numbers 1 to 25 in order as fast as you can. A game of speed and focus, no chance and no money.' },
    order: { slug: 'order-up', name: 'Order Up', note: 'Serve each ticket: tap the food in the order shown. Every ticket is longer than the last. A game of speed and focus, no chance and no money.' }
  };
  var tabs = document.querySelectorAll('.gm-tab'), panels = document.querySelectorAll('.gm-panel'), shareBtn = $('gmShare');
  function setShare(id) {
    var g = GAME_PAGES[id];
    if (shareBtn && g) { shareBtn.textContent = 'Share ' + g.name; shareBtn.setAttribute('data-url', 'https://keytechnologies.si/games-' + g.slug + '.html'); shareBtn.setAttribute('data-title', 'Play ' + g.name + ' | KeyTechnologies.si'); shareBtn.setAttribute('data-text', g.note); }
  }
  function show(id) {
    [].forEach.call(panels, function (p) { p.hidden = p.id !== id; });
    [].forEach.call(tabs, function (t) { t.setAttribute('aria-pressed', t.getAttribute('data-g') === id ? 'true' : 'false'); });
    try { history.replaceState(null, '', '#' + id); } catch (e) {}
    setShare(id);
  }
  [].forEach.call(tabs, function (t) { t.addEventListener('click', function () { show(t.getAttribute('data-g')); }); });
  var h = (location.hash || '').replace('#', ''); if (h && $(h) && $(h).classList.contains('gm-panel')) show(h); else setShare('catch');
  if (shareBtn) shareBtn.addEventListener('click', function () {
    var url = shareBtn.getAttribute('data-url'), title = shareBtn.getAttribute('data-title'), text = shareBtn.getAttribute('data-text');
    if (navigator.share) { navigator.share({ title: title, text: text, url: url }).catch(function () {}); return; }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(function () { shareBtn.textContent = 'Link copied!'; setTimeout(function () { show((location.hash || '#catch').replace('#', '')); }, 1800); });
    else window.prompt('Copy this link', url);
  });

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

  /* ---------- KEY STACK: drop the sliding block on the tower; what hangs over is cut off (Shane, 2026-12-08) ---------- */
  var skCv = $('skCanvas');
  if (skCv) {
    var skx = skCv.getContext('2d'), SW = skCv.width, SH = skCv.height, BH = 26, tower, mover, dir, spd, skRun = false, skLast = 0, skRaf = 0, floors = 0, perfect = 0, camY = 0;
    var skF = $('skFloors'), skB = $('skBest'), skM = $('skMsg'), skG = $('skGo');
    skB.textContent = ls('kg_sk_best') || '0';
    function skDraw() {
      skx.clearRect(0, 0, SW, SH); var g = skx.createLinearGradient(0, 0, 0, SH); g.addColorStop(0, '#0d2233'); g.addColorStop(1, '#08111a'); skx.fillStyle = g; skx.fillRect(0, 0, SW, SH);
      var baseY = SH - 60 + camY;
      tower.forEach(function (b, i) { var y = baseY - i * BH; skx.fillStyle = 'hsl(' + (198 + (i % 12) * 2) + ',90%,' + (38 + (i % 5) * 3) + '%)'; skx.fillRect(b.x, y, b.w, BH - 2); skx.fillStyle = 'rgba(255,255,255,.18)'; skx.fillRect(b.x, y, b.w, 3); });
      if (mover) { var my = baseY - tower.length * BH; skx.fillStyle = '#9fe3ff'; skx.fillRect(mover.x, my, mover.w, BH - 2); skx.fillStyle = 'rgba(255,255,255,.4)'; skx.fillRect(mover.x, my, mover.w, 3); }
      if (!skRun) { skx.fillStyle = 'rgba(8,17,26,.5)'; skx.fillRect(0, 0, SW, SH); skx.fillStyle = '#e8f1f8'; skx.textAlign = 'center'; skx.font = '700 22px Lato,Arial,sans-serif'; skx.fillText(floors ? floors + ' floors' : 'Ready?', SW / 2, SH / 2); }
    }
    function skReset() { tower = [{ x: (SW - 200) / 2, w: 200 }]; floors = 0; perfect = 0; camY = 0; dir = 1; spd = 130; mover = { x: 0, w: 200 }; skF.textContent = '0'; }
    function skFrame(t) {
      if (!skRun) return; var dt = Math.min(.05, (t - skLast) / 1000); skLast = t;
      mover.x += dir * spd * dt; if (mover.x + mover.w > SW) { mover.x = SW - mover.w; dir = -1; } if (mover.x < 0) { mover.x = 0; dir = 1; }
      var topY = SH - 60 - tower.length * BH, want = Math.max(0, 200 - topY); camY += (want - camY) * Math.min(1, dt * 6);
      skDraw(); skRaf = requestAnimationFrame(skFrame);
    }
    function skDrop() {
      if (!skRun) return; var top = tower[tower.length - 1], l = Math.max(mover.x, top.x), r = Math.min(mover.x + mover.w, top.x + top.w), ol = r - l;
      if (ol <= 0) { skEnd(); return; }
      var isP = Math.abs(mover.x - top.x) < 5; if (isP) { perfect++; l = top.x; ol = top.w; }
      tower.push({ x: l, w: ol }); floors++; skF.textContent = String(floors);
      spd = Math.min(380, 130 + floors * 7); mover = { x: dir > 0 ? 0 : SW - ol, w: ol }; skM.textContent = isP ? 'Perfect!' : '';
    }
    function skEnd() {
      skRun = false; cancelAnimationFrame(skRaf); mover = null; var earn = Math.ceil(floors / 4); addCredits(earn); lb('stack', floors);
      var b = ls('kg_sk_best'); if (floors > b) { ls('kg_sk_best', floors); skB.textContent = floors; skM.textContent = 'New best: ' + floors + ' floors! +' + earn + ' play credits.'; } else skM.textContent = floors + ' floors. +' + earn + ' play credits.';
      skG.disabled = false; skG.textContent = 'Play again'; skDraw();
    }
    skG.addEventListener('click', function () { skReset(); skRun = true; skM.textContent = ''; skG.disabled = true; skG.textContent = 'Playing…'; skLast = performance.now(); skRaf = requestAnimationFrame(skFrame); });
    skCv.addEventListener('pointerdown', function (e) { if (!skRun) return; e.preventDefault(); skDrop(); });
    document.addEventListener('keydown', function (e) { if (skRun && e.code === 'Space') { e.preventDefault(); skDrop(); } });
    skReset(); mover = null; skDraw();
  }

  /* ---------- NUMBER RUSH: tap 1 to 25 in order, as fast as you can; a wrong tap adds a second (Shane, 2026-12-08) ---------- */
  var nrGrid = $('nrGrid');
  if (nrGrid) {
    var nrNext = $('nrNext'), nrTime = $('nrTime'), nrBest = $('nrBest'), nrMsg = $('nrMsg'), nrGo = $('nrGo'), nrBtn = [], need = 1, nrRun = false, nrT0 = 0, pen = 0, nrTick = 0;
    nrBest.textContent = ls('kg_nr_best') ? (ls('kg_nr_best') / 10).toFixed(1) + ' s' : '-';
    function nrTimeNow() { return (performance.now() - nrT0) / 1000 + pen; }
    function nrUpdateTime() { if (nrTime) nrTime.textContent = nrTimeNow().toFixed(1); if (nrRun) nrTick = setTimeout(nrUpdateTime, 100); }
    function nrDeal() {
      var n = []; for (var i = 1; i <= 25; i++) n.push(i); for (var k = n.length - 1; k > 0; k--) { var j = Math.floor(Math.random() * (k + 1)), x = n[k]; n[k] = n[j]; n[j] = x; }
      nrGrid.innerHTML = ''; nrBtn = [];
      n.forEach(function (v) { var b = el('button', 'nrb', String(v)); b.type = 'button'; b.addEventListener('click', function () { nrPress(v, b); }); nrGrid.appendChild(b); nrBtn.push(b); });
    }
    function nrPress(v, b) {
      if (!nrRun) return;
      if (v === need) { b.disabled = true; need++; nrNext.textContent = need <= 25 ? String(need) : '-'; if (need > 25) nrDone(); }
      else { pen++; b.classList.add('bad'); setTimeout(function () { b.classList.remove('bad'); }, 220); }
    }
    function nrDone() {
      nrRun = false; clearTimeout(nrTick); var secs = nrTimeNow(), shown = Math.round(secs * 10) / 10, pts = Math.max(0, Math.min(100, Math.round(100 - (secs - 12) * 4))), earn = Math.ceil(pts / 20); addCredits(earn); lb('rush', secs);
      if (nrTime) nrTime.textContent = shown.toFixed(1);
      var b = ls('kg_nr_best'), tenth = Math.round(secs * 10);
      if (!b || tenth < b) { ls('kg_nr_best', tenth); nrBest.textContent = shown.toFixed(1) + ' s'; nrMsg.textContent = 'New best: ' + shown.toFixed(1) + ' seconds! +' + earn + ' play credits.'; }
      else nrMsg.textContent = shown.toFixed(1) + ' seconds' + (pen ? ' (with ' + pen + ' wrong tap' + (pen === 1 ? '' : 's') + ')' : '') + '. +' + earn + ' play credits.';
      nrGo.disabled = false; nrGo.textContent = 'Play again'; nrGrid.classList.add('wait');
    }
    nrGo.addEventListener('click', function () { nrDeal(); need = 1; pen = 0; nrNext.textContent = '1'; if (nrTime) nrTime.textContent = '0.0'; nrMsg.textContent = ''; nrRun = true; nrGo.disabled = true; nrGo.textContent = 'Go!'; nrGrid.classList.remove('wait'); nrT0 = performance.now(); clearTimeout(nrTick); nrUpdateTime(); });
    nrDeal(); nrBtn.forEach(function (b) { b.disabled = true; }); nrGrid.classList.add('wait'); nrMsg.textContent = 'Press Play, then find 1 to 25.';
  }

  /* ---------- ORDER UP: serve each ticket by tapping the food in the order shown; 3 misses and the shift is over (Shane 2026-12-09: "a game around restaurants") ---------- */
  var ouGrid = $('ouGrid');
  if (ouGrid) {
    var FOOD = [
      { n: 'Burger', svg: '<rect x="4" y="7" width="16" height="3" rx="1.5"/><rect x="4" y="11.3" width="16" height="2.6" rx="1"/><rect x="4" y="15" width="16" height="3" rx="1.5"/>' },
      { n: 'Pizza', svg: '<path d="M12 4 20 19H4Z"/><circle cx="10.5" cy="13.5" r="1"/><circle cx="14" cy="15.2" r="1"/><circle cx="12" cy="10.3" r="1"/>' },
      { n: 'Taco', svg: '<path d="M3 13a9 9 0 0 1 18 0Z"/><path d="M5.5 13q6.5 4 13 0"/>' },
      { n: 'Soda', svg: '<path d="M6.3 8h12l-1.4 11.3a1.2 1.2 0 0 1-1.2 1H8.9a1.2 1.2 0 0 1-1.2-1Z"/><path d="M6 8 5 5h14l-1 3"/>' },
      { n: 'Fries', svg: '<path d="M4.5 20h15M6.5 20V9M10 20V6.5M14 20V6.5M17.5 20V9"/>' },
      { n: 'Donut', svg: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>' },
      { n: 'Coffee', svg: '<path d="M5 9h12v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4Z"/><path d="M17 11h1.5a2 2 0 0 1 0 4H17"/><path d="M8.3 4.8q1 1.6 0 2.6M12 4.8q1 1.6 0 2.6"/>' },
      { n: 'Ice cream', svg: '<path d="M8 11 12 21 16 11Z"/><circle cx="12" cy="7.8" r="4.2"/>' }
    ];
    var ouTicket = $('ouTicket'), ouTime = $('ouTime'), ouBest = $('ouBest'), ouMsg = $('ouMsg'), ouGo = $('ouGo'), ouRow = $('ouTicketRow');
    var ouBtn = [], seq = [], pos = 0, lives = 3, ticketNo = 0, served = 0, ouRun = false, ouT0 = 0, ouTick = 0;
    ouBest.textContent = ls('kg_ou_best') || '-';
    FOOD.forEach(function (f, i) {
      var b = el('button', 'oub'); b.type = 'button'; b.setAttribute('aria-label', f.n);
      b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + f.svg + '</svg>';
      b.addEventListener('click', function () { ouPress(i); });
      ouGrid.appendChild(b); ouBtn.push(b);
    });
    function ouSlotIcon(i) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + FOOD[i].svg + '</svg>'; }
    function ouNewTicket() {
      ticketNo++; ouTicket.textContent = String(ticketNo); pos = 0;
      var len = Math.min(10, 2 + ticketNo); seq = []; for (var i = 0; i < len; i++) seq.push(Math.floor(Math.random() * FOOD.length));
      ouRow.innerHTML = seq.map(function (f, i) { return '<span class="outs' + (i === 0 ? ' now' : '') + '">' + ouSlotIcon(f) + '</span>'; }).join('');
    }
    function ouUpdateRow() {
      var slots = ouRow.querySelectorAll('.outs');
      slots.forEach(function (s, i) { s.classList.toggle('done', i < pos); s.classList.toggle('now', i === pos); });
    }
    function ouTimeNow() { return (performance.now() - ouT0) / 1000; }
    function ouUpdateTime() { if (ouTime) ouTime.textContent = ouTimeNow().toFixed(1); if (ouRun) ouTick = setTimeout(ouUpdateTime, 100); }
    function ouPress(i) {
      if (!ouRun) return;
      if (seq[pos] === i) {
        pos++; ouUpdateRow();
        if (pos === seq.length) { served++; ouMsg.textContent = 'Served! Ticket ' + ticketNo + ' done.'; ouNewTicket(); }
      } else {
        lives--; ouBtn[i].classList.add('bad'); setTimeout(function () { ouBtn[i].classList.remove('bad'); }, 220);
        ouMsg.textContent = lives > 0 ? (lives === 1 ? 'Wrong item! Last one, careful.' : 'Wrong item, ' + lives + ' left.') : '';
        if (lives <= 0) ouEnd();
      }
    }
    function ouEnd() {
      ouRun = false; clearTimeout(ouTick); ouGrid.classList.add('wait');
      var earn = Math.min(8, served); addCredits(earn); lb('order', served);
      var b = ls('kg_ou_best');
      if (served > b) { ls('kg_ou_best', served); ouBest.textContent = served; ouMsg.textContent = 'New best: ' + served + ' ticket' + (served === 1 ? '' : 's') + ' served! +' + earn + ' play credits.'; }
      else ouMsg.textContent = served + ' ticket' + (served === 1 ? '' : 's') + ' served. +' + earn + ' play credits.';
      ouGo.disabled = false; ouGo.textContent = 'Play again';
    }
    ouGo.addEventListener('click', function () {
      lives = 3; ticketNo = 0; served = 0; ouMsg.textContent = ''; if (ouTime) ouTime.textContent = '0.0';
      ouRun = true; ouGo.disabled = true; ouGo.textContent = 'Serving…'; ouGrid.classList.remove('wait');
      ouT0 = performance.now(); clearTimeout(ouTick); ouUpdateTime(); ouNewTicket();
    });
    ouGrid.classList.add('wait'); ouMsg.textContent = 'Press Play, then tap the food in order.';
  }
})();
