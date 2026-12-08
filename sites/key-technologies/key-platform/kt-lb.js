/* Games leaderboard (Shane 2026-12-07: "let people log in, any game they play adds points, get on the leaderboard, and the leaderboard gets prizes").
   - A player picks a name and a password. The browser turns that into a sign-in account that has NO real email (lb-<name>@kt-lb.invalid), so we collect no email or phone for this.
     We cannot reset a forgotten password: the page says so.
   - Every game turns its result into points (caps per game). Scores are saved under the player's own sign-in; the database rules only accept a higher score than the saved one,
     within the game's cap, and a board entry must equal the saved scores. Scores are still sent by the browser, so we check the board and can remove an entry that looks wrong.
   - Nothing is shown as live until the database rules are switched on (Mac command deploy-key-lb.sh): until then the box says "opens soon" and scores are kept on this device.
   - Names and points are drawn with textContent only. No tracking, no outside host except the project's own database and sign-in. */
(function () {
  'use strict';
  if (window.KTLB) return;
  var DB = 'https://lvr-data-a60c1-default-rtdb.firebaseio.com', IDT = 'https://identitytoolkit.googleapis.com/v1', STS = 'https://securetoken.googleapis.com/v1/token';
  var GAMES = ['catch', 'match', 'lock', 'code', 'echo', 'stack', 'rush'], CAP = { catch: 150, match: 100, lock: 150, code: 80, echo: 150, stack: 150, rush: 100 };
  var NAMES = { catch: 'Key Catch', match: 'Key Match', lock: 'Lock Pick', code: 'Code Cracker', echo: 'Key Echo', stack: 'Key Stack', rush: 'Number Rush' };
  var apiKey = null, live = null, sess = null, tok = null, tokExp = 0, board = { m: null, all: null }, scope = 'm', busy = false, again = false, root = null, msg = '';

  function lsGet(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function month() { try { var p = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', year: 'numeric', month: '2-digit' }).formatToParts(new Date()), y = '', m = ''; p.forEach(function (x) { if (x.type === 'year') y = x.value; if (x.type === 'month') m = x.value; }); return y + '-' + m; } catch (e) { return new Date().toISOString().slice(0, 7); } }
  function monthLabel(mk) { var a = mk.split('-'); var n = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']; return (n[Number(a[1]) - 1] || mk) + ' ' + a[0]; }
  sess = lsGet('kt_lb_sess', null);

  /* ---- points: every game becomes whole points, higher is better ---- */
  function points(game, raw) {
    raw = Number(raw) || 0; var v = 0;
    if (game === 'catch') v = raw;
    else if (game === 'match') v = 100 - (raw - 8) * 5;
    else if (game === 'lock') v = raw * 3;
    else if (game === 'code') v = (9 - raw) * 10;
    else if (game === 'echo') v = raw * 3;
    else if (game === 'stack') v = raw * 2;
    else if (game === 'rush') v = Math.round(100 - (raw - 12) * 4);
    v = Math.floor(v); return Math.max(0, Math.min(CAP[game] || 0, v));
  }

  /* ---- network ---- */
  function j(url, opts) { return fetch(url, opts).then(function (r) { return r.text().then(function (t) { var o = null; try { o = t ? JSON.parse(t) : null; } catch (e) {} return { ok: r.ok, s: r.status, d: o }; }); }); }
  function key() { if (apiKey) return Promise.resolve(apiKey); return j(DB + '/ownerAuth/apiKey.json').then(function (r) { apiKey = (r.ok && typeof r.d === 'string') ? r.d : null; return apiKey; }).catch(function () { return null; }); }
  function emailOf(name) { return 'lb-' + String(name).toLowerCase() + '@kt-lb.invalid'; }
  function token() {
    if (tok && Date.now() < tokExp) return Promise.resolve(tok);
    if (!sess || !sess.refresh) return Promise.resolve(null);
    return key().then(function (k) {
      if (!k) return null;
      return j(STS + '?key=' + encodeURIComponent(k), { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(sess.refresh) }).then(function (r) {
        if (!r.ok || !r.d) return null; tok = r.d.id_token; tokExp = Date.now() + (Number(r.d.expires_in) || 3600) * 1000 - 60000; if (r.d.refresh_token) { sess.refresh = r.d.refresh_token; lsSet('kt_lb_sess', sess); } return tok;
      });
    }).catch(function () { return null; });
  }
  function dbq(path, opts, needAuth) { return (needAuth ? token() : Promise.resolve(null)).then(function (t) { if (needAuth && !t) return { ok: false, s: 401, d: null }; return j(DB + path + '.json' + (t ? '?auth=' + encodeURIComponent(t) : ''), opts); }); }
  function put(path, v) { return dbq(path, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(v) }, true); }
  function patch(path, v) { return dbq(path, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(v) }, true); }

  function loadBoard(sc) {
    var path = sc === 'all' ? '/key_lb/board/all' : '/key_lb/board/m/' + month();
    return j(DB + path + '.json?orderBy=%22t%22&limitToLast=20').then(function (r) {
      if (!r.ok) { if (sc === 'all') live = false; return null; }
      live = true; var out = []; var o = r.d || {};
      Object.keys(o).forEach(function (u) { var e = o[u]; if (e && typeof e.n === 'string' && typeof e.t === 'number') out.push({ u: u, n: e.n, t: e.t }); });
      out.sort(function (a, b) { return b.t - a.t; }); return out;
    }).catch(function () { return null; });
  }

  /* ---- local bests (kept on this device even before login) ---- */
  function localBests() { return lsGet('kt_lb_local', { all: {}, m: {} }); }
  function sync() {
    if (!sess) return Promise.resolve();
    if (busy) { again = true; return Promise.resolve(); }
    busy = true; var mk = month(), lb = localBests();
    return dbq('/key_lb/players/' + sess.uid, null, true).then(function (r) {
      if (!r.ok || !r.d) return;
      var g = r.d.g || {}, mg = (r.d.mg || {})[mk] || {}, p = {}, any = false;
      GAMES.forEach(function (x) {
        var a = lb.all[x] || 0, m = (lb.m[mk] || {})[x] || 0;
        if (a > (g[x] || 0)) { p['g/' + x] = a; g[x] = a; any = true; }
        if (m > (mg[x] || 0)) { p['mg/' + mk + '/' + x] = m; mg[x] = m; any = true; }
      });
      var sum = function (o) { var t = 0; GAMES.forEach(function (x) { t += o[x] || 0; }); return t; }, tAll = sum(g), tM = sum(mg);
      var steps = Promise.resolve({ ok: true });
      if (any) steps = patch('/key_lb/players/' + sess.uid, p);
      return steps.then(function (pr) {
        if (!pr.ok) return;
        var w = [];
        if (tAll > 0) w.push(put('/key_lb/board/all/' + sess.uid, { n: sess.name, t: tAll }));
        if (tM > 0) w.push(put('/key_lb/board/m/' + mk + '/' + sess.uid, { n: sess.name, t: tM }));
        return Promise.all(w).then(function () { board = { m: null, all: null }; return refresh(); });
      });
    }).catch(function () {}).then(function () { busy = false; if (again) { again = false; sync(); } });
  }
  function report(game, raw) {
    if (GAMES.indexOf(game) < 0) return;
    var pts = points(game, raw), mk = month(), lb = localBests();
    if (pts > (lb.all[game] || 0)) lb.all[game] = pts;
    lb.m[mk] = lb.m[mk] || {}; if (pts > (lb.m[mk][game] || 0)) lb.m[mk][game] = pts;
    lsSet('kt_lb_local', lb);
    if (root) draw();
    if (sess && live) sync();
  }

  /* ---- sign up / in / out ---- */
  function nameOk(n) { return /^[A-Za-z0-9_]{3,16}$/.test(n); }
  function signUp(name, pw) {
    if (!nameOk(name)) return Promise.reject('Use 3 to 16 letters, numbers or underscores for the name.');
    if (String(pw).length < 6) return Promise.reject('The password needs at least 6 characters.');
    var ln = name.toLowerCase();
    return key().then(function (k) {
      if (!k) throw 'Sign-up is not open yet.';
      return j(DB + '/key_lb/names/' + ln + '.json').then(function (n) {
        if (n.ok && n.d) throw 'That name is taken. Try another.';
        return j(IDT + '/accounts:signUp?key=' + encodeURIComponent(k), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: emailOf(name), password: pw, returnSecureToken: true }) });
      });
    }).then(function (r) {
      if (!r.ok) { var m = r.d && r.d.error && r.d.error.message || ''; throw /EMAIL_EXISTS/.test(m) ? 'That name is taken. Try another.' : /WEAK/.test(m) ? 'Please use a stronger password.' : /OPERATION_NOT_ALLOWED/.test(m) ? 'Sign-up is not open yet.' : 'Could not sign up. Try again in a moment.'; }
      sess = { uid: r.d.localId, refresh: r.d.refreshToken, name: name }; tok = r.d.idToken; tokExp = Date.now() + 3300000; lsSet('kt_lb_sess', sess);
      return put('/key_lb/names/' + ln, sess.uid);
    }).then(function (r) {
      if (!r.ok) { sess = null; lsSet('kt_lb_sess', null); throw 'That name is taken. Try another.'; }
      return put('/key_lb/players/' + sess.uid, { name: name, at: Date.now() });
    }).then(function (r) { if (!r.ok) { sess = null; lsSet('kt_lb_sess', null); throw 'Could not save your player. Try again.'; } return sync(); });
  }
  function signIn(name, pw) {
    if (!nameOk(name)) return Promise.reject('That name does not look right.');
    return key().then(function (k) {
      if (!k) throw 'Sign-in is not open yet.';
      return j(IDT + '/accounts:signInWithPassword?key=' + encodeURIComponent(k), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: emailOf(name), password: pw, returnSecureToken: true }) });
    }).then(function (r) {
      if (!r.ok) throw 'The name or password is not right.';
      sess = { uid: r.d.localId, refresh: r.d.refreshToken, name: name }; tok = r.d.idToken; tokExp = Date.now() + 3300000; lsSet('kt_lb_sess', sess);
      return dbq('/key_lb/players/' + sess.uid + '/name', null, true).then(function (n) { if (n.ok && typeof n.d === 'string') { sess.name = n.d; lsSet('kt_lb_sess', sess); } return sync(); });
    });
  }
  function signOut() { sess = null; tok = null; lsSet('kt_lb_sess', null); draw(); }

  /* ---- the box on the games page ---- */
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  var css = '#lbBox .lb-t{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0}#lbBox .lb-t button{min-height:42px;border:1.5px solid #4cc3f1;border-radius:10px;background:#0f2a3d;color:#fff;font:800 14px Lato,-apple-system,Arial,sans-serif;cursor:pointer}#lbBox .lb-t button[aria-pressed=true]{background:#00a8e1;color:#04121f}' +
    '#lbBox ol{list-style:none;margin:0;padding:0}#lbBox li{display:grid;grid-template-columns:34px minmax(0,1fr) auto;gap:8px;align-items:center;padding:8px 0;border-top:1px solid rgba(255,255,255,.1);font-size:15px}#lbBox li b{overflow-wrap:anywhere}#lbBox li.me{color:#7cd4ff}#lbBox li .r{color:#9fb3c4;font-weight:800}#lbBox li .p{font-weight:800}' +
    '#lbBox label{display:block;margin:8px 0 3px;font-size:13px;font-weight:700;color:#9fd6f2}#lbBox input{width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.07);color:#fff;font:16px Lato,-apple-system,Arial,sans-serif}' +
    '#lbBox .lb-go{display:block;width:100%;margin-top:10px;min-height:46px;border:0;border-radius:12px;background:#00a8e1;color:#04121f;font:900 16px Lato,-apple-system,Arial,sans-serif;cursor:pointer}#lbBox .lb-go[disabled]{opacity:.6}#lbBox .lb-s{margin:8px 0 0;font-size:13.5px;color:#9fd6f2}#lbBox .lb-link{background:none;border:0;color:#7cd4ff;text-decoration:underline;font:inherit;cursor:pointer;padding:0}' +
    '#lbBox .lb-pz{margin-top:12px;padding:12px;border:1px solid rgba(76,195,241,.4);border-radius:12px}#lbBox .lb-pz b{display:block;margin-bottom:4px}';
  function draw() {
    if (!root) return; root.replaceChildren();
    root.appendChild(el('b', null, 'Leaderboard'));
    var lb = localBests(), mk = month();
    if (live === false) {
      root.appendChild(el('p', 'small', 'The leaderboard opens soon. Your best scores are saved on this phone and will count when it opens.'));
      var tot = 0; GAMES.forEach(function (x) { tot += lb.all[x] || 0; }); if (tot) root.appendChild(el('p', 'small', 'Your points so far: ' + tot));
      root.appendChild(prizes()); return;
    }
    var tabs = el('div', 'lb-t'); [['m', monthLabel(mk)], ['all', 'All time']].forEach(function (x) { var b = el('button', null, x[1]); b.type = 'button'; b.setAttribute('aria-pressed', scope === x[0] ? 'true' : 'false'); b.addEventListener('click', function () { scope = x[0]; draw(); loadShow(); }); tabs.appendChild(b); });
    root.appendChild(tabs);
    var list = board[scope];
    if (list === null || list === undefined) root.appendChild(el('p', 'small', 'Loading…'));
    else if (!list.length) root.appendChild(el('p', 'small', 'No scores yet. Be the first.'));
    else { var ol = el('ol'); list.slice(0, 10).forEach(function (e, i) { var li = el('li', sess && e.u === sess.uid ? 'me' : ''); li.appendChild(el('span', 'r', String(i + 1))); li.appendChild(el('b', null, e.n)); li.appendChild(el('span', 'p', String(e.t))); ol.appendChild(li); }); root.appendChild(ol); }
    if (sess) {
      var tot2 = 0; GAMES.forEach(function (x) { tot2 += lb.all[x] || 0; });
      root.appendChild(el('p', 'lb-s', 'You are ' + sess.name + '. Every game you play adds your best score here.'));
      var out = el('button', 'lb-link', 'Log out'); out.type = 'button'; out.addEventListener('click', signOut); root.appendChild(out);
    } else { root.appendChild(form()); }
    root.appendChild(prizes());
  }
  function form() {
    var f = el('form'), mode = 'in'; f.noValidate = true;
    var hint = el('p', 'lb-s', 'Pick a name and a password to put your scores on the board. We do not ask for an email or phone number. We cannot reset a forgotten password, so keep it somewhere safe.');
    var ln = el('label', null, 'Player name'); ln.setAttribute('for', 'lbName'); var ni = el('input'); ni.id = 'lbName'; ni.maxLength = 16; ni.autocomplete = 'username'; ni.setAttribute('autocapitalize', 'off');
    var lp = el('label', null, 'Password'); lp.setAttribute('for', 'lbPw'); var pi = el('input'); pi.id = 'lbPw'; pi.type = 'password'; pi.maxLength = 60; pi.autocomplete = 'current-password';
    var go = el('button', 'lb-go', 'Log in'); go.type = 'submit'; var st = el('p', 'lb-s'); st.setAttribute('role', 'status');
    var sw = el('button', 'lb-link', 'New here? Make a player'); sw.type = 'button';
    sw.addEventListener('click', function () { mode = mode === 'in' ? 'up' : 'in'; go.textContent = mode === 'in' ? 'Log in' : 'Make my player'; sw.textContent = mode === 'in' ? 'New here? Make a player' : 'Already have a player? Log in'; pi.autocomplete = mode === 'in' ? 'current-password' : 'new-password'; st.textContent = ''; });
    f.addEventListener('submit', function (e) {
      e.preventDefault(); go.disabled = true; st.textContent = '…';
      var run = mode === 'in' ? signIn(ni.value.trim(), pi.value) : signUp(ni.value.trim(), pi.value);
      run.then(function () { pi.value = ''; scope = 'm'; board = { m: null, all: null }; draw(); loadShow(); }).catch(function (m) { st.textContent = typeof m === 'string' ? m : 'Something went wrong. Try again.'; go.disabled = false; });
    });
    [hint, ln, ni, lp, pi, go, st, sw].forEach(function (x) { f.appendChild(x); }); return f;
  }
  function prizes() {
    var d = el('div', 'lb-pz'); d.appendChild(el('b', null, 'Prizes'));
    d.appendChild(el('p', 'small', 'The top players each month may receive a prize from Key Technologies. The prizes and the official rules will be posted here before any prize is offered. Skill only, nothing to buy and nothing to pay. We check scores and may remove one that looks wrong.'));
    return d;
  }
  function refresh() { return loadBoard(scope).then(function (l) { board[scope] = l; if (root) draw(); }); }
  function loadShow() { if (live === false) return; loadBoard(scope).then(function (l) { if (l !== null) board[scope] = l; else if (live === false) board[scope] = []; draw(); }); }
  function mount(node) {
    root = node; var s = document.createElement('style'); s.textContent = css; document.head.appendChild(s); draw();
    loadBoard('all').then(function (l) { if (l !== null) board.all = l; draw(); if (live) { loadShow(); if (sess) sync(); } });
  }
  window.KTLB = { report: report, mount: mount, points: points, state: function () { return { live: live, name: sess && sess.name }; } };
  function boot() { var n = document.getElementById('lbBox'); if (n) mount(n); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
