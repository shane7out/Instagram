// Starts a video by itself, WITH SOUND where the browser allows it (Shane, 2026-12-02: "I want the sound to be automatically playing").
// Browsers decide this, not the site: Safari on iPhone and most browsers refuse to start sound until the visitor has touched the page. So:
//   1. when the video is well on screen (40% or more), it tries to start with sound;
//   2. if the browser says no, it starts muted instead (the picture and on-screen words still tell the story) and shows a big "Tap for sound" button;
//   3. the first tap, click or key press anywhere on the page turns the sound on by itself, no need to find the button, and restarts it (if it is
//      still early) so the sound plays from the very beginning.
// It does NOT autoplay for people who asked their device to reduce motion, who turned on data saver, or who are on a very slow connection.
// If the person pauses it, it stays paused. Videos opt in with the data-autoplay attribute.
(function () {
  var vs = document.querySelectorAll('video[data-autoplay]');
  if (!vs.length) return;
  var c = navigator.connection || {};
  var skip = (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) || c.saveData === true || /(^|-)2g$/.test(c.effectiveType || '');
  Array.prototype.forEach.call(vs, function (v) {
    v.setAttribute('playsinline', '');
    var w = document.createElement('div'); w.style.cssText = 'position:relative'; v.parentNode.insertBefore(w, v); w.appendChild(v);
    var b = document.createElement('button'); b.type = 'button'; b.textContent = '🔊 Tap for sound'; b.hidden = true;
    b.style.cssText = 'position:absolute;left:12px;bottom:58px;z-index:3;min-height:48px;padding:0 20px;border-radius:999px;border:2px solid #00a8e1;background:rgba(15,23,30,.92);color:#fff;font:800 16px/1 -apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif;cursor:pointer;box-shadow:0 0 0 4px rgba(0,168,225,.25)';
    w.appendChild(b);
    var userPaused = false, autoMuted = false, guardUntil = 0;
    // Our own small control bar instead of the phone's: play/pause, a slider and sound. No full-screen and no pop-out window (Shane, 2026-12-02).
    // (iPhone Safari cannot hide its full-screen button by any setting, so the built-in bar is taken away and replaced.)
    v.removeAttribute('controls'); v.controls = false;
    v.setAttribute('disablepictureinpicture', ''); v.disablePictureInPicture = true;
    v.setAttribute('disableremoteplayback', ''); v.setAttribute('controlslist', 'nodownload nofullscreen noremoteplayback');
    v.style.cursor = 'pointer';
    var bar = document.createElement('div'); bar.style.cssText = 'position:absolute;left:0;right:0;bottom:0;z-index:2;display:flex;align-items:center;gap:8px;padding:6px 10px;background:linear-gradient(transparent,rgba(0,0,0,.78));border-radius:0 0 inherit inherit;font:700 13px/1 -apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif;color:#fff';
    function mk(label) { var x = document.createElement('button'); x.type = 'button'; x.setAttribute('aria-label', label); x.style.cssText = 'flex:none;width:44px;height:44px;border:0;border-radius:50%;background:transparent;color:#fff;font-size:20px;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center'; return x; }
    var pp = mk('Play'), mu = mk('Sound'), sk = document.createElement('input'), tm = document.createElement('span');
    sk.type = 'range'; sk.min = 0; sk.max = 1000; sk.value = 0; sk.setAttribute('aria-label', 'Position in the video'); sk.style.cssText = 'flex:1;min-width:0;height:44px;margin:0;accent-color:#00a8e1;cursor:pointer;background:transparent';
    tm.style.cssText = 'flex:none;min-width:34px;text-align:right;font-variant-numeric:tabular-nums;color:#dfe9f0'; tm.setAttribute('aria-hidden', 'true');
    bar.appendChild(pp); bar.appendChild(sk); bar.appendChild(tm); bar.appendChild(mu); w.appendChild(bar);
    function fmt(t) { t = Math.max(0, Math.round(t || 0)); return Math.floor(t / 60) + ':' + ('0' + (t % 60)).slice(-2); }
    function paint() { pp.textContent = v.paused ? '▶' : '❚❚'; pp.setAttribute('aria-label', v.paused ? 'Play' : 'Pause'); mu.textContent = v.muted ? '🔇' : '🔊'; mu.setAttribute('aria-label', v.muted ? 'Turn sound on' : 'Turn sound off');
      if (!sk._drag) { sk.value = v.duration ? Math.round(1000 * v.currentTime / v.duration) : 0; } tm.textContent = fmt(v.currentTime); }
    ['play', 'pause', 'timeupdate', 'volumechange', 'loadedmetadata', 'ended', 'seeked'].forEach(function (n) { v.addEventListener(n, paint); }); paint();
    function toggle() { if (Date.now() < guardUntil) return; if (v.paused) { userPaused = false; var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause(); }
    pp.addEventListener('click', toggle); v.addEventListener('click', toggle);
    mu.addEventListener('click', function () { if (Date.now() < guardUntil) return; autoMuted = false; v.muted = !v.muted; if (!v.muted) v.volume = 1; });
    sk.addEventListener('input', function () { sk._drag = true; if (v.duration) { try { v.currentTime = v.duration * sk.value / 1000; } catch (e) {} } });
    sk.addEventListener('change', function () { sk._drag = false; });
    sk.addEventListener('pointerup', function () { sk._drag = false; });
    function unmute() { guardUntil = Date.now() + 600; var early = autoMuted && v.currentTime > 0 && v.currentTime < 25; v.muted = false; v.volume = 1; b.hidden = true; autoMuted = false; if (early) { try { v.currentTime = 0; } catch (e) {} }  // the first tap starts it over, so the sound is there from the beginning
      if (v.paused && !userPaused) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } }
    b.addEventListener('click', function () { userPaused = false; unmute(); });
    v.addEventListener('play', function () { b.hidden = !v.muted; });
    v.addEventListener('pause', function () { b.hidden = true; });
    v.addEventListener('ended', function () { b.hidden = true; });
    v.addEventListener('volumechange', function () { if (!v.muted) b.hidden = true; });
    // first touch, click or key anywhere: sound on (only for a video the page started muted on its own)
    function gesture() { if (autoMuted && v.muted) unmute(); document.removeEventListener('pointerdown', gesture, true); document.removeEventListener('keydown', gesture, true); document.removeEventListener('touchend', gesture, true); }
    document.addEventListener('pointerdown', gesture, true); document.addEventListener('keydown', gesture, true); document.addEventListener('touchend', gesture, true);
    function start() {
      v.muted = false; v.volume = 1;
      var p = v.play();
      if (p && p.catch) p.catch(function () {            // the browser refused sound: start muted instead
        v.muted = true; autoMuted = true;
        var q2 = v.play(); if (q2 && q2.catch) q2.catch(function () { started = false; });
      });
    }
    var started = false;
    if (skip || !('IntersectionObserver' in window)) return;
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting && !started) { started = true; start(); }
        else if (!e.isIntersecting && started && !v.paused) v.pause();
      });
    }, { threshold: 0.4 }).observe(v);
    v.addEventListener('pause', function () { if (!document.hidden && v.dataset.sys !== '1' && w.getBoundingClientRect().bottom > 0 && w.getBoundingClientRect().top < innerHeight && !v.ended) userPaused = true; });
  });
})();
