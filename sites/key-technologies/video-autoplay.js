// 2026-12-20 (Shane: "the only way a page should talk to me is if I click a video and start watching it"): a video may start by itself but is always SILENT; sound (and any spoken narration) begins only after a tap on the video. This replaces the older text below that says sound starts by itself.
// (older) Starts a video by itself, WITH SOUND where the browser allows it (Shane, 2026-12-02: "I want the sound to be automatically playing").
// Browsers decide this, not the site: Safari on iPhone and most browsers refuse to start sound until the visitor has touched the page. So:
//   1. when the video is well on screen (40% or more), it tries to start with sound;
//   2. if the browser says no (iPhone Safari always does), it plays anyway, muted (every phone allows that; the picture and the on-screen words tell the story) (no on-screen "Tap for sound" button; the speaker icon in the bar is enough),
//      and the first tap anywhere starts it over WITH sound. A video can opt in to waiting on its picture with one big "Tap to play with sound" button instead: add data-wait-tap;
//   3. the first tap, click or key press anywhere on the page turns the sound on by itself, no need to find the button, and restarts it (if it is
//      still early) so the sound plays from the very beginning.
// It does NOT autoplay for people who asked their device to reduce motion, who turned on data saver, or who are on a very slow connection.
// If the person pauses it, it stays paused. Videos opt in with the data-autoplay attribute.
(function () {
  var vs = document.querySelectorAll('video[data-autoplay],video[data-click-to-play]');   // data-click-to-play: no autoplay, a big play button in the middle, pause + back/forward 30 s in the bar (Shane, 2026-12-02)
  if (!vs.length) return;
  var c = navigator.connection || {};
  var skip = (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) || c.saveData === true || /(^|-)2g$/.test(c.effectiveType || '');
  // ---- Share (Shane, 2026-12-02): a forward-arrow button opens the phone's own share sheet (Messages, Mail, WhatsApp, AirDrop...). Where a browser has none, a small popup offers copy, email and text. ----
  var shareSrc = document.querySelector('video[data-share]');
  function shareData() {
    var c = document.querySelector('link[rel="canonical"]');
    var el = shareSrc;
    return { title: (el && el.getAttribute('data-share-title')) || document.title, text: (el && el.getAttribute('data-share-text')) || '', url: (el && el.getAttribute('data-share-url')) || (c && c.href) || (location.origin + location.pathname) };
  }
  function toast(msg) {
    var t = document.createElement('div'); t.setAttribute('role', 'status'); t.setAttribute('data-nogesture', '1'); t.textContent = msg;
    t.style.cssText = 'position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:2147483000;background:#0f171e;color:#fff;border:2px solid #00a8e1;border-radius:14px;padding:14px 22px;font:800 17px/1.2 -apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.5)';
    document.body.appendChild(t); setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 2600);
  }
  function sharePopup(d, opener) {
    var old = document.getElementById('vap-share'); if (old) old.parentNode.removeChild(old);
    var o = document.createElement('div'); o.id = 'vap-share'; o.setAttribute('data-nogesture', '1');
    o.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.6);display:flex;align-items:flex-end;justify-content:center;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif';
    var b = document.createElement('div'); b.setAttribute('role', 'dialog'); b.setAttribute('aria-modal', 'true'); b.setAttribute('aria-label', 'Share this video');
    b.style.cssText = 'width:100%;max-width:440px;background:#0f171e;color:#fff;border:2px solid #00a8e1;border-radius:24px 24px 0 0;padding:20px 20px 26px;box-shadow:0 -10px 40px rgba(0,0,0,.6)';
    var enc = encodeURIComponent, body = (d.text ? d.text + '\n\n' : '') + d.url;
    function btn(label, fn, href) { var x = document.createElement(href ? 'a' : 'button'); if (href) { x.href = href; } else { x.type = 'button'; } x.textContent = label;
      x.style.cssText = 'display:flex;align-items:center;justify-content:center;min-height:52px;margin:10px 0 0;border-radius:14px;border:2px solid #00a8e1;background:transparent;color:#fff;font:800 18px/1 inherit;text-decoration:none;cursor:pointer;width:100%';
      if (fn) x.addEventListener('click', fn); return x; }
    var h = document.createElement('div'); h.textContent = 'Share this video'; h.style.cssText = 'font-weight:900;font-size:22px;margin:0 0 4px'; b.appendChild(h);
    var u = document.createElement('div'); u.textContent = d.url.replace(/^https?:\/\//, ''); u.style.cssText = 'color:#9bb4c4;font-size:15px;word-break:break-all'; b.appendChild(u);
    b.appendChild(btn('Copy link', function () { var done = function () { close(); toast('Link copied'); }; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(d.url).then(done, function () { window.prompt('Copy this link', d.url); close(); }); else { window.prompt('Copy this link', d.url); close(); } }));
    b.appendChild(btn('Send by email', null, 'mailto:?subject=' + enc(d.title) + '&body=' + enc(body)));
    b.appendChild(btn('Send as a text message', null, 'sms:?&body=' + enc(body)));
    b.appendChild(btn('Close', function () { close(); }));
    function close() { document.removeEventListener('keydown', onKey, true); if (o.parentNode) o.parentNode.removeChild(o); if (opener && opener.focus) opener.focus(); }
    function onKey(e) { if (e.key === 'Escape') { e.stopPropagation(); close(); } }
    o.addEventListener('click', function (e) { if (e.target === o) close(); });
    document.addEventListener('keydown', onKey, true);
    o.appendChild(b); document.body.appendChild(o); var f = b.querySelector('button,a'); if (f) f.focus();
  }
  function doShare(opener) {
    var d = shareData();
    if (navigator.share) { navigator.share({ title: d.title, text: d.text, url: d.url }).catch(function () {}); return; }
    sharePopup(d, opener);
  }
  [].forEach.call(document.querySelectorAll('[data-share-btn]'), function (b) { b.setAttribute('data-nogesture', '1'); b.addEventListener('click', function () { doShare(b); }); });
  Array.prototype.forEach.call(vs, function (v) {
    v.setAttribute('playsinline', '');
    var cp = v.hasAttribute('data-click-to-play'), STEP = cp ? 30 : 10;
    var w = document.createElement('div'); w.style.cssText = 'position:relative'; v.parentNode.insertBefore(w, v); w.appendChild(v);
    /* Shane 2026-12-05: "the bottom part was chopped off ... make sure it is all blue around it". The control bar sits over the bottom edge of the video, so a border drawn on the <video> itself was hidden there.
       The border, rounded corners and size limits now belong to the WRAPPER, and the bar sits inside it: the blue line runs cleanly all the way round. */
    (function () {
      var cs = window.getComputedStyle(v), bw = parseFloat(cs.borderTopWidth) || 0;
      if (!bw) return;
      w.style.border = cs.borderTopWidth + ' ' + cs.borderTopStyle + ' ' + cs.borderTopColor; w.style.borderRadius = cs.borderTopLeftRadius; w.style.overflow = 'hidden'; w.style.boxSizing = 'border-box';
      w.style.background = cs.backgroundColor; w.style.maxWidth = cs.maxWidth === 'none' ? '' : cs.maxWidth; w.style.marginLeft = v.style.marginLeft || (v.style.margin ? v.style.margin.split(' ').pop() : ''); w.style.marginRight = v.style.marginRight || (v.style.margin ? v.style.margin.split(' ').pop() : '');
      w.style.marginTop = v.style.marginTop || ''; w.style.marginBottom = v.style.marginBottom || '';
      v.style.border = '0'; v.style.borderRadius = '0'; v.style.maxWidth = 'none'; v.style.margin = '0'; w.setAttribute('data-vframe', '1');
    })();
    var b = document.createElement('button'); b.type = 'button'; b.textContent = '🔊 Sound is off. Tap here.'; b.hidden = true;
    b.style.cssText = 'position:absolute;left:14px;top:14px;z-index:3;min-height:44px;padding:0 16px;border-radius:12px;border:1.5px solid #4cc3f1;background:rgba(10,24,36,.9);color:#fff;font:800 15px/1.2 -apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif;cursor:pointer;box-shadow:0 0 0 3px rgba(0,168,225,.22)';
    // Shane, 2026-12-08: "the audio has to be on every single video". A phone browser will not start SOUND by itself on a page the visitor has only just arrived at (a tap on a link does not count), so the picture starts muted
    // (every phone allows that) and this small label says so; one tap on it, or anywhere on the page, turns the sound on and starts the video over from the beginning. It disappears as soon as the sound is on.
    // (On an iPhone the owner can allow sound by itself for this site: Safari, the aA button, Website Settings, Auto-Play, Allow All Auto-Play.)
    var ov = document.createElement('button'); ov.type = 'button'; ov.hidden = true; ov.setAttribute('aria-label', 'Play the video with sound');
    ov.style.cssText = 'position:absolute;left:0;right:0;top:0;bottom:56px;z-index:2;display:none;flex-direction:column;align-items:center;justify-content:center;gap:14px;border:0;background:rgba(0,0,0,.28);color:#fff;cursor:pointer;font:800 17px/1.2 -apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif;border-radius:inherit';
    ov.innerHTML = '<span style="width:84px;height:84px;border-radius:50%;background:#00a8e1;color:#04121f;display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 8px rgba(0,168,225,.28)"><svg viewBox="0 0 24 24" width="40" height="40" fill="currentColor" aria-hidden="true" focusable="false"><path d="M8 5v14l11-7z"/></svg></span><span style="background:rgba(15,23,30,.9);padding:10px 16px;border-radius:14px;border:1px solid #00a8e1">Tap to play with sound</span>';
    if (cp) {
      ov.setAttribute('aria-label', 'Play the video');
      // Shane, 2026-12-02: bring back the big button with its label, "just a little more translucent" (the first half-size try was not wanted). The whole picture is the tap target.
      ov.innerHTML = '<span style="width:104px;height:104px;border-radius:50%;background:rgba(0,168,225,.62);color:#04121f;border:1.5px solid rgba(255,255,255,.35);display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 10px rgba(0,168,225,.14),0 0 40px rgba(0,168,225,.35)"><svg viewBox="0 0 24 24" width="52" height="52" fill="currentColor" aria-hidden="true" focusable="false" style="margin-left:3px"><path d="M8 5v14l11-7z"/></svg></span>';   // Shane, 2026-12-03: no "Play the walkthrough" label; only the button over the first picture
      ov.style.background = 'rgba(0,0,0,.10)'; ov.style.backgroundRepeat = 'no-repeat'; ov.style.backgroundSize = '100% auto'; ov.style.backgroundPosition = 'top center';
    }
    w.appendChild(ov); w.appendChild(b);
    var needTap = false, inView = false;
    function showOv(on) { if (on && v.getAttribute('data-ec-on') === '1') on = false; needTap = on; ov.hidden = !on; ov.style.display = on ? 'flex' : 'none';
      if (cp) ov.style.backgroundImage = (on && v.poster && (v.currentTime || 0) < 0.3 && !v.ended) ? 'url("' + v.poster + '")' : 'none'; }   // before the first play the poster (the first picture) is drawn by the page itself, so every browser shows it   // no big play button behind the end card
    function playWithSound() { v.muted = false; v.volume = 1; if (cp) { if (v.ended) { try { v.currentTime = 0; } catch (e) {} } } else if (!v.currentTime || v.currentTime < 25) { try { v.currentTime = 0; } catch (e) {} } userPaused = false; guardUntil = Date.now() + 600;
      var p = v.play(); if (p && p.then) p.then(function () { showOv(false); }, function () { showOv(true); }); else showOv(false); }
    ov.addEventListener('click', function (e) { e.stopPropagation(); playWithSound(); });
    var userPaused = false, autoMuted = false, guardUntil = 0, cpAutoOn = cp && v.hasAttribute('data-autoplay');
    // Our own small control bar instead of the phone's: play/pause, a slider and sound. No full-screen and no pop-out window (Shane, 2026-12-02).
    // (iPhone Safari cannot hide its full-screen button by any setting, so the built-in bar is taken away and replaced.)
    v.removeAttribute('controls'); v.controls = false;
    v.setAttribute('disablepictureinpicture', ''); v.disablePictureInPicture = true;
    v.setAttribute('disableremoteplayback', ''); v.setAttribute('controlslist', 'nodownload nofullscreen noremoteplayback');
    v.style.cursor = 'pointer';
    var bar = document.createElement('div'); bar.setAttribute('data-vbar', '1'); bar.style.cssText = 'position:absolute;left:0;right:0;bottom:0;z-index:2;display:flex;align-items:center;gap:8px;padding:6px 10px;background:linear-gradient(transparent,rgba(0,0,0,.78));font:700 13px/1 -apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif;color:#fff';
    var rd = (w.style.borderRadius || window.getComputedStyle(v).borderBottomLeftRadius || '0px'); if (w.getAttribute('data-vframe')) rd = '0px';   // the wrapper clips the corners now bar.style.borderRadius = '0 0 ' + rd + ' ' + rd; bar.style.overflow = 'hidden';
    if (!document.getElementById('vap-css')) { var st = document.createElement('style'); st.id = 'vap-css'; st.textContent = '.vap-b:focus-visible,.vap-r:focus-visible{outline:3px solid #7cc4ff;outline-offset:-3px}.vap-b:active{background:rgba(255,255,255,.16)!important}'; document.head.appendChild(st); }
    function mk(label) { var x = document.createElement('button'); x.type = 'button'; x.className = 'vap-b'; x.setAttribute('aria-label', label); x.style.cssText = 'flex:none;width:44px;height:44px;border:0;border-radius:50%;background:transparent;color:#fff;font-size:20px;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center'; return x; }
    var sh = mk('Share this video'), pp = mk('Play'), bk = mk('Back ' + STEP + ' seconds'), fw = mk('Forward ' + STEP + ' seconds'), mu = mk('Sound'), sk = document.createElement('div'), tm = document.createElement('span');
    // Shane, 2026-12-08: "when the video is finished that little white thing should be at the end ... a little clock ... people can scroll and fast forward". The phone's own range slider drew its thumb
    // in different places (and as a wide capsule on new iPhones), so the slider is drawn by us: a thin track, a blue fill and a round white knob that sits exactly at the end when the video has ended.
    sk.className = 'vap-r'; sk.setAttribute('role', 'slider'); sk.tabIndex = 0; sk.setAttribute('aria-label', 'Position in the video'); sk.setAttribute('aria-valuemin', '0'); sk.setAttribute('aria-valuemax', '1000'); sk.setAttribute('data-nogesture', '1');
    sk.style.cssText = 'flex:1;min-width:0;height:44px;margin:0;position:relative;cursor:pointer;touch-action:none;-webkit-tap-highlight-color:transparent';
    var skTrack = document.createElement('div'), skFill = document.createElement('div'), skKnob = document.createElement('div');
    skTrack.style.cssText = 'position:absolute;left:0;right:0;top:50%;height:6px;margin-top:-3px;border-radius:3px;background:rgba(255,255,255,.3)';
    skFill.style.cssText = 'position:absolute;left:0;top:50%;height:6px;margin-top:-3px;border-radius:3px;background:#00a8e1;width:9px';
    skKnob.style.cssText = 'position:absolute;top:50%;width:18px;height:18px;margin:-9px 0 0 -9px;border-radius:50%;background:#fff;box-shadow:0 0 0 3px rgba(0,168,225,.35),0 1px 4px rgba(0,0,0,.5);left:9px';
    sk.appendChild(skTrack); sk.appendChild(skFill); sk.appendChild(skKnob);
    sk._val = 0; sk._drag = false;
    sk.setVal = function (n) { n = Math.max(0, Math.min(1000, n)); sk._val = n; var pos = 'calc(9px + (100% - 18px) * ' + (n / 1000) + ')'; skFill.style.width = pos; skKnob.style.left = pos; sk.setAttribute('aria-valuenow', String(Math.round(n))); };
    tm.style.cssText = 'flex:none;text-align:right;white-space:nowrap;font-size:12px;font-variant-numeric:tabular-nums;color:#dfe9f0'; tm.setAttribute('aria-hidden', 'true');
    function sk10(fwd) { return '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" aria-hidden="true" focusable="false"><path d="' + (fwd ? 'M12 5V2l5 4-5 4V7a6 6 0 1 0 6 6' : 'M12 5V2L7 6l5 4V7a6 6 0 1 1-6 6') + '" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><text x="12" y="16.6" font-size="8.2" font-weight="800" text-anchor="middle" fill="currentColor" font-family="-apple-system,Arial,sans-serif">' + STEP + '</text></svg>'; }
    bk.innerHTML = sk10(false); fw.innerHTML = sk10(true);
    bar.appendChild(pp); if (cp) { bar.appendChild(bk); bar.appendChild(fw); } bar.appendChild(sk); bar.appendChild(tm);   // Shane, 2026-12-02: down at the bottom it is just the play button (and the slider and the share arrow)
    mu.setAttribute('data-nogesture', '1'); bar.appendChild(mu);   // Shane, 2026-12-04: a speaker symbol next to the share arrow on every video: tap it to turn the sound off (or back on)
    if (v.hasAttribute('data-share')) { sh.setAttribute('data-nogesture', '1'); sh.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true" focusable="false"><path d="M14 4.5l7.5 7.2-7.5 7.3v-4.2c-5.2 0-8.6 1.4-11 5.2.7-6.2 4.1-10.8 11-11.5z"/></svg>'; sh.addEventListener('click', function () { doShare(sh); }); bar.appendChild(sh); }
    w.appendChild(bar);
    // Tap the picture: big back-10 / play-pause / forward-10 buttons appear in the middle for a moment (Shane, 2026-12-02)
    var ctl = document.createElement('div'); ctl.setAttribute('data-vbar', '1'); ctl.setAttribute('role', 'group'); ctl.setAttribute('aria-label', 'Video controls');
    ctl.style.cssText = 'position:absolute;left:0;right:0;top:0;bottom:56px;z-index:2;display:flex;align-items:center;justify-content:center;gap:30px;background:rgba(0,0,0,.38);opacity:0;pointer-events:none;transition:opacity .2s;border-radius:inherit';
    var pp2 = mk('Play');
    if (!cp) { [bk, fw, pp2].forEach(function (x) { x.style.cssText += ';border:2px solid #00a8e1;background:rgba(15,23,30,.82);box-shadow:0 0 24px rgba(0,168,225,.45)'; });
    bk.style.width = bk.style.height = fw.style.width = fw.style.height = '70px'; pp2.style.width = pp2.style.height = '88px'; }
    if (!cp) { ctl.appendChild(bk); ctl.appendChild(pp2); ctl.appendChild(fw); w.appendChild(ctl); }
    var ctlT = 0;
    function hideCtl() { clearTimeout(ctlT); try { if (ctl.querySelector(':focus-visible')) return; } catch (e) {} ctl.style.opacity = '0'; ctl.style.pointerEvents = 'none'; }
    function showCtl() { ctl.style.opacity = '1'; ctl.style.pointerEvents = 'auto'; clearTimeout(ctlT); if (!v.paused) ctlT = setTimeout(hideCtl, 3000); }
    ctl.addEventListener('focusin', function () { ctl.style.opacity = '1'; ctl.style.pointerEvents = 'auto'; });
    ctl.addEventListener('focusout', function () { if (!v.paused) ctlT = setTimeout(hideCtl, 3000); });
    function fmt(t) { t = Math.max(0, Math.round(t || 0)); return Math.floor(t / 60) + ':' + ('0' + (t % 60)).slice(-2); }
    function ico(d, x) { return '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true" focusable="false"><path d="' + d + '"/>' + (x || '') + '</svg>'; }
    var SP = 'M3 9v6h4l5 4V5L7 9H3z', ST = ' stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"';
    function paint() { pp.innerHTML = v.paused ? ico('M8 5v14l11-7z') : ico('M6 5h4v14H6zM14 5h4v14h-4z'); pp.setAttribute('aria-label', v.paused ? 'Play' : 'Pause');
      pp2.innerHTML = (v.paused ? ico('M8 5v14l11-7z') : ico('M6 5h4v14H6zM14 5h4v14h-4z')).replace(/width="22" height="22"/, 'width="44" height="44"'); pp2.setAttribute('aria-label', v.paused ? 'Play' : 'Pause'); if (!v.paused && ctl.style.opacity === '1') { clearTimeout(ctlT); ctlT = setTimeout(hideCtl, 3000); }
      mu.innerHTML = v.muted ? ico(SP, '<path d="M16 9l5 6M21 9l-5 6"' + ST + '/>') : ico(SP, '<path d="M16 8.5a5 5 0 010 7"' + ST + '/>'); mu.setAttribute('aria-label', v.muted ? 'Turn sound on' : 'Turn sound off');
      mu.style.display = 'flex';   // Shane, 2026-12-02: no crossed-out speaker while the browser is holding the sound back; it appears once the sound is on (so it can be turned off)
      var dur = v.duration && isFinite(v.duration) ? v.duration : 0, atEnd = !!(dur && v._ktEnded && v.currentTime >= dur - 0.4), cur = atEnd ? dur : v.currentTime;
      if (!sk._drag) sk.setVal(dur ? (atEnd ? 1000 : Math.round(1000 * v.currentTime / dur)) : 0);
      tm.textContent = fmt(cur) + (dur ? ' / ' + fmt(dur) : '');   // Shane, 2026-12-08: a little clock with the length, on phones too
      var narrow = bar.clientWidth && bar.clientWidth < 420; [pp, mu, sh].forEach(function (x) { x.style.width = narrow ? '38px' : '44px'; }); if (cp) { bk.style.display = fw.style.display = narrow ? 'none' : 'flex'; }   // on a phone-width bar the clock needs the room (double-tap the picture: back or forward 10 s) sh.style.display = bar.clientWidth && bar.clientWidth < 300 ? 'none' : 'flex';
      sk.setAttribute('aria-valuetext', fmt(cur) + ' of ' + fmt(dur)); }
    ['play', 'pause', 'timeupdate', 'volumechange', 'loadedmetadata', 'ended', 'seeked'].forEach(function (n) { v.addEventListener(n, paint); }); paint();
    function toggle() { if (Date.now() < guardUntil) return; if (v.paused) { userPaused = false; var p = v.play(); if (p && p.catch) p.catch(function () {}); } else { userPaused = true; pausedByScroll = false; v.pause(); } }
    function skipBy(d) { if (Date.now() < guardUntil) return; v._ktEnded = false; var t = (v.currentTime || 0) + d; var end = v.duration || 0; if (t < 0) t = 0; if (end && t > end - 0.05) t = end - 0.05; try { v.currentTime = t; } catch (e) {} }
    var fl = document.createElement('div'); fl.setAttribute('aria-hidden', 'true'); fl.style.cssText = 'position:absolute;top:42%;z-index:3;padding:10px 16px;border-radius:14px;background:rgba(15,23,30,.88);border:1px solid #00a8e1;color:#fff;font:800 18px/1 -apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif;pointer-events:none;opacity:0;transition:opacity .25s'; w.appendChild(fl);
    var flT = 0; function flash(txt, left) { fl.textContent = txt; fl.style.left = left ? '10%' : ''; fl.style.right = left ? '' : '10%'; fl.style.opacity = '1'; clearTimeout(flT); flT = setTimeout(function () { fl.style.opacity = '0'; }, 550); }
    bk.addEventListener('click', function () { skipBy(-STEP); flash('\u2212' + STEP + ' s', true); if (!cp) showCtl(); }); fw.addEventListener('click', function () { skipBy(STEP); flash('+' + STEP + ' s', false); if (!cp) showCtl(); });
    pp.addEventListener('click', function () { toggle(); if (v.paused) showCtl(); }); pp2.addEventListener('click', function () { toggle(); showCtl(); });
    // tap the picture: show / hide the big controls; double-tap the left or right side: back or forward 10 seconds
    var lastTap = 0, tapTimer = 0;
    function pictureTap(e) { if (Date.now() < guardUntil) return;   // the very first tap only turns the sound on
      var r = v.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, now = Date.now();
      if (now - lastTap < 320 && (x < 0.38 || x > 0.62)) { clearTimeout(tapTimer); lastTap = 0; skipBy(x < 0.38 ? -STEP : STEP); flash(x < 0.38 ? '\u2212' + STEP + ' s' : '+' + STEP + ' s', x < 0.38); return; }
      lastTap = now; clearTimeout(tapTimer);
      tapTimer = setTimeout(function () { if (cp) toggle(); else if (ctl.style.opacity === '1' && !v.paused) hideCtl(); else showCtl(); }, 300); }
    v.addEventListener('click', pictureTap);
    ctl.addEventListener('click', function (e) { if (e.target === ctl) pictureTap(e); });
    mu.addEventListener('click', function () { if (Date.now() < guardUntil) return; autoMuted = false; v.muted = !v.muted; if (!v.muted) v.volume = 1; });
    function skSeek(e) { var r = sk.getBoundingClientRect(), pf = Math.max(0, Math.min(1, (e.clientX - r.left - 9) / Math.max(1, r.width - 18))); sk.setVal(pf * 1000); v._ktEnded = false; if (v.duration && isFinite(v.duration)) { try { v.currentTime = Math.min(v.duration - 0.05, v.duration * pf); } catch (x) {} } }
    sk.addEventListener('pointerdown', function (e) { e.stopPropagation(); sk._drag = true; try { sk.setPointerCapture(e.pointerId); } catch (x) {} skSeek(e); });
    sk.addEventListener('pointermove', function (e) { if (sk._drag) { e.preventDefault(); skSeek(e); } });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { sk.addEventListener(n, function () { sk._drag = false; paint(); }); });
    sk.addEventListener('keydown', function (e) { var d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 5 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -5 : 0;
      if (d) { e.preventDefault(); e.stopPropagation(); v._ktEnded = false; skipBy(d); } else if (e.key === 'Home') { e.preventDefault(); e.stopPropagation(); try { v.currentTime = 0; } catch (x) {} } else if (e.key === 'End') { e.preventDefault(); e.stopPropagation(); skipBy(1e6); } });
    function unmute(keep) { if (!keep) guardUntil = Date.now() + 600; var early = !keep && autoMuted && v.currentTime > 0 && v.currentTime < 25; v.muted = false; v.volume = 1; if (!v.muted) { b.hidden = true; autoMuted = false; } if (early && !v.muted) { try { v.currentTime = 0; } catch (e) {} }  // the first tap starts it over, so the sound is there from the beginning
      if (v.paused && !userPaused) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } }
    b.addEventListener('click', function () { userPaused = false; unmute(); });
    v.addEventListener('play', function () { b.hidden = !v.muted; showOv(false); });
    if (cp) { v.addEventListener('pause', function () { if (!(cpAutoOn && pausedByScroll)) showOv(true); }); v.addEventListener('ended', function () { showOv(true); }); }
    v.addEventListener('pause', function () { b.hidden = true; });
    v.addEventListener('ended', function () { b.hidden = true; v._ktEnded = true; paint(); });
    v.addEventListener('playing', function () { v._ktEnded = false; });
    // Shane, 2026-12-04: never a black screen. When a video ends, step back a hair so its last picture stays on screen (paused) instead of a black frame.
    v.addEventListener('ended', function () { userPaused = true; try { if (v.duration && isFinite(v.duration)) v.currentTime = Math.max(0, v.duration - 0.12); } catch (e) {} });   // userPaused: so the stall watchdog does not restart it (that looped 4 times at the end)
    v.addEventListener('volumechange', function () { if (!v.muted) b.hidden = true; });
    // first touch, click or key anywhere: sound on (only for a video the page started muted on its own)
    var tx = 0, ty = 0, moved = false;
    document.addEventListener('touchstart', function (e) { var t = e.touches && e.touches[0]; if (t) { tx = t.clientX; ty = t.clientY; moved = false; } }, { capture: true, passive: true });
    document.addEventListener('touchmove', function (e) { var t = e.touches && e.touches[0]; if (t && (Math.abs(t.clientX - tx) > 10 || Math.abs(t.clientY - ty) > 10)) moved = true; }, { capture: true, passive: true });
    function gesture(e) {
      if (e.target && e.target.closest && e.target.closest('[data-nogesture]')) return;   // share controls never restart the video
      if (e.type === 'touchend' && moved) {                                        // a scroll swipe is not a tap, but (Shane, 2026-12-03) try to start the first play with sound as the swipe ends:
        // some phones count the end of a swipe as the touch they need; where a phone does not, the play is refused and the big button simply stays. Never after the person has paused it.
        if (needTap && inView && !userPaused && (v.currentTime || 0) < 0.3 && !v.ended) {
          var r = v.getBoundingClientRect(), vis = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
          // (no sound on a swipe any more: a page never starts talking by itself)
        }
        return;
      }
      if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;     // Tab or arrow keys are not a tap
      var onVid = !!(e.target && ((e.target.closest && e.target.closest('[data-vbar]')) || (w.contains && w.contains(e.target))));   // only a tap ON the video (or its bar) turns the sound on, never a tap elsewhere on the page
      if (needTap && inView && onVid) playWithSound();
      if (autoMuted && v.muted && onVid) unmute(!!(e.target && e.target.closest && e.target.closest('[data-vbar]')));   // a tap on the bar's own buttons turns the sound on but does what the button says (no restart)
      if (!autoMuted && !needTap && started) ['touchend', 'click', 'keydown'].forEach(function (n) { document.removeEventListener(n, gesture, true); });   // only once the sound is really on
    }
    ['touchend', 'click', 'keydown'].forEach(function (n) { document.addEventListener(n, gesture, true); });
    // the page's own "Sound: on/off" button (kp-sound.js) calls this: start it with sound if it is not playing, turn the sound on (from the start if still early), or mute it
    // ---- Watch tracking (Shane, 2026-12-03: "are we able to keep track of how long people are watching?"). Uses the site's own counter (key-platform/pv.js, window.KTTrack): names only, no typing, nothing for people with Do Not Track,
    // and nothing for the owner's own browsers (pv.js stays off for them, so KTTrack is missing and this does nothing). Events: play, watched-Ns milestones of ACTUAL watch time, ended, form-click, left (with seconds watched).
    var tslug = (location.pathname.split('/').pop() || 'page').replace(/\.html$/, '').slice(0, 40), tName = function (x) { return 'video:' + tslug + ':' + x; };
    var watched = 0, lastT = null, mileDone = {}, playedOnce = false, leftSent = false, MILES = [5, 15, 30, 60, 90, 120, 180, 240, 300];
    function track(x, extra) { try { if (window.KTTrack && window.KTTrack.event) window.KTTrack.event(tName(x), extra); } catch (e) {} }
    v.addEventListener('playing', function () { if (!playedOnce) { playedOnce = true; track('play'); } lastT = v.currentTime; });
    v.addEventListener('pause', function () { lastT = null; });
    v.addEventListener('seeking', function () { lastT = null; });
    v.addEventListener('seeked', function () { lastT = v.paused ? null : v.currentTime; });
    v.addEventListener('timeupdate', function () {
      if (v.paused || v.seeking || lastT === null) return;
      var d = v.currentTime - lastT; lastT = v.currentTime; if (d > 0 && d < 2) watched += d;
      MILES.forEach(function (m) { if (watched >= m && !mileDone[m]) { mileDone[m] = 1; track('watched-' + m + 's'); } });
    });
    v.addEventListener('ended', function () { track('ended'); });
    function sendLeft() { if (leftSent || !playedOnce) return; leftSent = true; track('left', { dur: Math.min(86400, Math.round(watched)) }); }
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') { sendLeft(); } else { leftSent = false; } });
    window.addEventListener('pagehide', sendLeft);
    v._ktToggleSound = function () { if (v.paused || v.ended) { userPaused = false; playWithSound(); } else if (v.muted) { unmute(false); } else { autoMuted = false; v.muted = true; } };
    // transcript times (and any [data-seek] button): play from that second, with sound (a tap is the touch the phone wants)
    if (cp) document.addEventListener('click', function (e) {
      var sb = e.target && e.target.closest && e.target.closest('[data-seek]'); if (!sb) return;
      var at = parseFloat(sb.getAttribute('data-seek')) || 0;
      try { v.currentTime = at; } catch (x) {}
      userPaused = false; started = true; v.muted = false; v.volume = 1; autoMuted = false; guardUntil = Date.now() + 600; showOv(false);
      var pr = v.play(); if (pr && pr.catch) pr.catch(function () { showOv(true); });
      try { w.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (x) {}
    });
    function start() {
      // Shane, 2026-12-20: "the only way a page should talk to me is if I click a video and start watching it". A video may start by itself, but ALWAYS silent;
      // sound begins only when the person taps the video (or its bar).
      if (v.hasAttribute('data-wait-tap')) { showOv(true); return; }
      v.muted = true; autoMuted = true;
      var q2 = v.play(); if (q2 && q2.catch) q2.catch(function () { started = false; showOv(true); });
    }
    var started = false, pausedByScroll = false;
    // ---- Narration (Shane, 2026-12-02: "a narrator, a lady's voice"): the phone's OWN built-in voice reads the walkthrough script in step with the picture.
    // No outside service, no key. The voice is chosen by the device (a female English voice where one exists), so it sounds different on different phones. ----
    var nar = []; try { nar = JSON.parse(v.getAttribute('data-narration') || '[]'); } catch (e) {}
    var SS = window.speechSynthesis, narOn = false;
    try { narOn = !!(nar.length && SS && window.SpeechSynthesisUtterance && localStorage.getItem('kt-narration') !== 'off'); } catch (e) { narOn = !!(nar.length && SS && window.SpeechSynthesisUtterance); }
    var voice = null, narIdx = -2, unlocked = false;
    function pickVoice() {
      if (voice) return voice;
      var list = (SS.getVoices() || []).filter(function (x) { return /^en[-_]/i.test(x.lang); }); if (!list.length) return null;
      var best = null, bs = -1;
      list.forEach(function (x) { var n = x.name || '', sc = 0;
        if (/premium|enhanced|natural|neural/i.test(n)) sc += 3;
        if (/samantha|ava\b|allison|susan|zoe|karen|moira|tessa|serena|kate|victoria|fiona|nicky|joana|aria|jenny|michelle|zira|google us english|female/i.test(n)) sc += 2;
        if (/male\b/i.test(n) && !/female/i.test(n)) sc -= 3;
        if (/^en[-_]US/i.test(x.lang)) sc += 1; if (x.localService) sc += 0.5;
        if (sc > bs) { bs = sc; best = x; } });
      voice = best; return voice; }
    function unlock() { if (unlocked || !narOn) return; unlocked = true; try { var u = new SpeechSynthesisUtterance(' '); u.volume = 0; try { SS.resume(); } catch (e2) {} SS.speak(u); } catch (e) {} }   // iPhone wants the first speech to start from a tap
    function lineAt(t) { var k = -1; for (var i = 0; i < nar.length; i++) { if (nar[i][0] <= t) k = i; } return k; }
    var gen = 0;
    function stopTalking() { gen++; if (SS) { try { SS.cancel(); } catch (e) {} } }
    function say(i) {
      stopTalking(); var g = gen, txt = nar[i][1], next = nar[i + 1] ? nar[i + 1][0] : (v.duration || nar[i][0] + 12), avail = Math.max(3, next - nar[i][0] - 0.6);
      var words = txt.split(/\s+/).length, rate = Math.min(1.25, Math.max(0.95, words / (avail * 2.3)));
      // iPhone Safari silently drops speech that starts right after cancel(): wait a moment, then speak (and skip it if the viewer paused or jumped meanwhile)
      setTimeout(function () {
        if (g !== gen || v.paused || v.muted) return;
        var vo = pickVoice(); try { SS.resume(); } catch (e) {}
        (txt.match(/[^.!?]+[.!?]*/g) || [txt]).forEach(function (sent) { sent = sent.trim(); if (!sent) return; var u = new SpeechSynthesisUtterance(sent); u.lang = 'en-US'; if (vo) u.voice = vo; u.rate = rate; u.pitch = 1.04; SS.speak(u); });
      }, 140); }
    function narSync() { if (!narOn || v.paused || v.muted) return; var i = lineAt(v.currentTime); if (i < 0 || i === narIdx) return; narIdx = i; say(i); }
    if (narOn) {
      try { SS.getVoices(); if (SS.addEventListener) SS.addEventListener('voiceschanged', function () { voice = null; }); } catch (e) {}
      ['pointerdown', 'touchend', 'click'].forEach(function (n) { w.addEventListener(n, unlock, true); });
      v.addEventListener('play', function () { narIdx = -2; narSync(); });
      v.addEventListener('timeupdate', narSync);
      v.addEventListener('volumechange', function () { if (v.muted) { stopTalking(); narIdx = -2; } else { narIdx = -2; narSync(); } });
      v.addEventListener('pause', function () { stopTalking(); narIdx = -2; });
      v.addEventListener('seeking', function () { stopTalking(); narIdx = -2; });
      v.addEventListener('seeked', function () { narIdx = -2; narSync(); });
      v.addEventListener('ended', function () { stopTalking(); narIdx = -2; });
      window.addEventListener('pagehide', stopTalking);
    }
    // a small switch under the video (data-voice-toggle) turns the narration off and on, and remembers the choice
    [].forEach.call(document.querySelectorAll('[data-voice-toggle]'), function (t) {
      function paintT() { var on = narOn; t.setAttribute('aria-pressed', on ? 'true' : 'false'); t.textContent = on ? 'Narration: on' : 'Narration: off'; }
      if (!nar.length || !SS) { t.style.display = 'none'; return; }
      paintT(); t.addEventListener('click', function () { narOn = !narOn; try { localStorage.setItem('kt-narration', narOn ? 'on' : 'off'); } catch (e) {} if (!narOn) { stopTalking(); } else { unlocked = false; unlock(); narIdx = -2; narSync(); } paintT(); }); });
    // ---- Safety net (Shane, 2026-12-02: "the whole screen pauses, then I have to hit play", at the same spot twice on his iPhone, never in desktop tests): if a click-to-play video pauses on its own
    // (not the viewer, not scrolling away, not the end) it is restarted (at most 3 times in 30 s) and the facts are shown under the video so the cause can be found. ----
    if (cp) {
      var evs = [], resumes = [], noteEl = null;
      var evlog = function (n) { evs.push(n + '@' + (v.currentTime || 0).toFixed(1)); if (evs.length > 10) evs.shift(); };
      ['waiting', 'stalled', 'emptied', 'abort', 'error', 'suspend'].forEach(function (n) { v.addEventListener(n, function () { evlog(n); }); });
      var mmss = function (t) { t = Math.round(t || 0); return Math.floor(t / 60) + ':' + ('0' + (t % 60)).slice(-2); };
      v.addEventListener('play', function () { pausedByScroll = false; });
      v.addEventListener('pause', function () {
        evlog('pause');
        setTimeout(function () {
          if (!v.paused || v.ended || userPaused || pausedByScroll || document.hidden) return;
          var now = Date.now(); resumes = resumes.filter(function (x) { return now - x < 30000; }); if (resumes.length >= 3) return;
          resumes.push(now);
          var buf = 'none'; try { if (v.buffered.length) buf = mmss(v.buffered.end(v.buffered.length - 1)); } catch (e) {}
          if (!noteEl) { noteEl = document.createElement('p'); noteEl.className = 'micro'; noteEl.setAttribute('role', 'status'); noteEl.style.cssText = 'margin:8px 0 0;text-align:center'; (w.parentNode || w).appendChild(noteEl); }
          noteEl.style.display = 'none';   // Shane, 2026-12-04: no technical note under the video for visitors; the restart still happens and the facts go to the console
          noteEl.textContent = 'The video stopped by itself at ' + mmss(v.currentTime) + ' and was restarted. (Details: ready ' + v.readyState + ', network ' + v.networkState + ', loaded to ' + buf + ', events ' + evs.slice(-6).join(' ') + ')';
          var rp = v.play(); if (rp && rp.catch) rp.catch(function () { showOv(true); });
        }, 400);
      });
    }
    // (Shane, 2026-12-02: the round sound button in the top-right corner was removed, "only distracting". Click the picture to play, tap to pause, tap again to play; the bar and the page's Sound pill still switch the sound.)
    // ---- End card (Shane, 2026-12-02: "at the end of the video, like a commercial: if you would like this for your restaurant or business, contact us ... share in the bottom right corner"):
    // data-end-card='{"at":seconds,"title":"...","text":"...","label":"Contact us","href":"..."}' puts a card over the picture from `at` seconds on and keeps it after the end (no loop): a big Contact button and a Share button.
    var ec = null; try { ec = JSON.parse(v.getAttribute('data-end-card') || 'null'); } catch (e) {}
    if (cp && ec && ec.href) {
      var card = document.createElement('div'); card.setAttribute('role', 'region'); card.setAttribute('aria-label', ec.title || 'Contact us');
      card.style.cssText = 'position:absolute;left:0;right:0;top:0;bottom:56px;z-index:4;display:none;flex-direction:column;align-items:center;justify-content:flex-end;gap:0;padding:0;text-align:center;color:#fff;border-radius:inherit;opacity:0;transition:opacity .6s;pointer-events:none;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif';
      var mk = function (tag, css, txt) { var e = document.createElement(tag); if (css) e.style.cssText = css; if (txt != null) e.textContent = txt; return e; };
      var again = mk('button', 'position:absolute;top:12px;right:12px;min-height:40px;padding:0 14px;border-radius:14px;border:1px solid rgba(255,255,255,.4);background:rgba(15,23,30,.7);color:#fff;font-family:inherit;font-weight:700;font-size:14px;line-height:1;cursor:pointer;pointer-events:auto', '↻ Watch again'); again.type = 'button';
      var h = mk('p', 'margin:0;font-size:21px;line-height:1.2;font-weight:900;color:#fff', ec.title || 'Want this for your restaurant or business?');
      var tx = mk('p', 'margin:0 0 2px;font-size:14px;line-height:1.35;color:#c9d8e4', ec.text || '');
      var row = mk('div', 'display:flex;gap:10px;width:100%;align-items:stretch');
      var ct = mk('a', 'flex:1;min-height:52px;display:flex;align-items:center;justify-content:center;border-radius:14px;background:#00a8e1;color:#04121f;font-family:inherit;font-weight:800;font-size:18px;line-height:1.1;text-decoration:none', ec.label || 'Contact us'); ct.href = ec.href; ct.addEventListener('click', function () { track('form-click'); });
      var shc = mk('button', 'min-height:52px;padding:0 18px;border-radius:14px;border:2px solid rgba(255,255,255,.55);background:rgba(15,23,30,.75);color:#fff;font-family:inherit;font-weight:800;font-size:16px;line-height:1;cursor:pointer;display:flex;align-items:center;gap:8px'); shc.type = 'button';
      shc.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true" focusable="false"><path d="M14 4.5l7.5 7.2-7.5 7.3v-4.2c-5.2 0-8.6 1.4-11 5.2.7-6.2 4.1-10.8 11-11.5z"/></svg><span>Share</span>';
      row.appendChild(ct); row.appendChild(shc);
      var panel = mk('div', 'pointer-events:auto;width:100%;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;gap:6px;padding:28px 14px 12px;background:linear-gradient(to top,rgba(3,7,12,.97) 0,rgba(3,7,12,.95) calc(100% - 28px),rgba(3,7,12,0) 100%)');   // Shane, 2026-12-03: never a big black area; the closing picture stays visible above a panel that is only as tall as its words
      var parts = [again, panel], inner = [h, tx, row];
      if (ec.logo) { var lg = mk('img', 'position:absolute;top:16px;left:16px;height:22px;width:auto;opacity:.95'); lg.src = ec.logo; lg.alt = ''; card.appendChild(lg); }   // a small gold key, not a big one
      if (ec.site) { var st2 = mk('a', 'font-size:15px;font-weight:800;letter-spacing:.02em;color:#9fb4c4;text-decoration:none;margin-top:2px', ec.site); st2.href = ec.href; inner.push(st2); }
      inner.forEach(function (e) { panel.appendChild(e); }); parts.forEach(function (e) { card.appendChild(e); }); w.appendChild(card);
      var cardOn = false;
      var cardShow = function () { if (cardOn) return; cardOn = true; v.setAttribute('data-ec-on', '1'); showOv(false); card.style.display = 'flex'; requestAnimationFrame(function () { requestAnimationFrame(function () { card.style.opacity = '1'; }); }); };
      var cardHide = function () { if (!cardOn) return; cardOn = false; v.removeAttribute('data-ec-on'); card.style.opacity = '0'; card.style.display = 'none'; };
      v.addEventListener('timeupdate', function () { if (v.currentTime >= (ec.at || 1e9)) cardShow(); else cardHide(); });
      v.addEventListener('ended', cardShow);
      again.addEventListener('click', function (e) { e.stopPropagation(); cardHide(); try { v.currentTime = 0; } catch (x) {} v.muted = false; v.volume = 1; var p0 = v.play(); if (p0 && p0.catch) p0.catch(function () {}); });
      shc.addEventListener('click', function (e) { e.stopPropagation(); var sb = document.querySelector('[data-share-btn]'); if (sb) sb.click(); else if (navigator.share) { navigator.share({ title: document.title, url: location.href.split('#')[0] }).catch(function () {}); } });
      card.addEventListener('click', function (e) { e.stopPropagation(); });
    }
    // ---- Sound check (data-voice-test + data-voice-status): speaks one sentence when tapped and says what the phone did, so "no sound" can be told apart: no voice on this browser, phone on silent, or volume down ----
    [].forEach.call(document.querySelectorAll('[data-voice-test]'), function (tb) {
      var st = document.querySelector('[data-voice-status]');
      function say2(t) { if (st) st.textContent = t; }
      tb.addEventListener('click', function () {
        var ua = navigator.userAgent || '', inApp = /Instagram|FBAN|FBAV|FB_IAB|Line\/|MicroMessenger|TikTok|Snapchat/i.test(ua);
        if (!SS || !window.SpeechSynthesisUtterance) { say2('This browser has no built-in voice' + (inApp ? ' (you are inside another app). Open this page in Safari or Chrome.' : '. Try Safari or Chrome.')); return; }
        var n = 0; try { n = (SS.getVoices() || []).length; } catch (e) {}
        var vo = null; try { vo = pickVoice(); } catch (e) {}
        var started = false, done = false;
        try { SS.cancel(); SS.resume(); } catch (e) {}
        say2('Testing... voices on this phone: ' + n + (vo ? ', using ' + vo.name : '') + '.');
        setTimeout(function () {
          var u = new SpeechSynthesisUtterance('This is the Key Technologies narrator. If you can hear this, the sound is working.');
          u.lang = 'en-US'; if (vo) u.voice = vo; u.volume = 1; u.rate = 1;
          u.onstart = function () { started = true; say2('Speaking now. Can you hear it? If not: check the side switch (no orange showing) and the volume buttons.'); };
          u.onend = function () { done = true; say2('Finished. If you heard the voice, narration will work on the video. If you heard nothing, the phone is muted (side switch / volume) or blocks speech here.' + (inApp ? ' You are inside another app: open this page in Safari.' : '')); };
          u.onerror = function (ev) { say2('The phone refused to speak (' + ((ev && ev.error) || 'unknown') + '). ' + (inApp ? 'Open this page in Safari.' : 'Try Safari or Chrome.')); };
          SS.speak(u);
          setTimeout(function () { if (!started && !done) say2('Nothing started after 3 seconds. Voices found: ' + n + '. Check the side switch and volume, or open this page in Safari' + (inApp ? ' (you are inside another app).' : '.')); }, 3000);
        }, 160);
      });
    });
    var cpAuto = cp && v.hasAttribute('data-autoplay') && !skip && 'IntersectionObserver' in window;   // Shane, 2026-12-02: "start playing as soon as it pulls up, like scrolling Instagram"
    if (cp && !cpAuto) { showOv(true); /* Shane, 2026-12-04: scrolling away never pauses a video; it keeps playing and talking. Only a tap on the picture (or the pause button) pauses it. */ return; }
    if (skip || !('IntersectionObserver' in window)) return;
    var minR = cpAuto ? 0.5 : 0.15;   // the picture starts when about half of it is on screen
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        inView = e.isIntersecting;
        if (e.isIntersecting && !started && e.intersectionRatio >= minR) { started = true; start(); }
        else if (e.isIntersecting && e.intersectionRatio >= minR && started && v.paused && !userPaused && !v.ended && pausedByScroll) { pausedByScroll = false; var rp = v.play(); if (rp && rp.catch) rp.catch(function () {}); }
        /* (no pause when scrolled out of view: Shane, 2026-12-04) */
      });
    }, { threshold: [0.15, 0.4, 0.5] }).observe(v);
    if (!cp) v.addEventListener('pause', function () { if (pausedByScroll) return; if (!document.hidden && v.dataset.sys !== '1' && w.getBoundingClientRect().bottom > 0 && w.getBoundingClientRect().top < innerHeight && !v.ended) userPaused = true; });
  });
})();
