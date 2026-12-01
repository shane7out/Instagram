// Starts a video by itself, quietly: muted (browsers do not allow sound to start on its own), only when it is on screen, and only once.
// A "Tap for sound" button turns the sound on. It does NOT autoplay for people who asked their device to reduce motion, who turned on
// data saver, or who are on a very slow connection. If the person pauses it, it stays paused. Videos opt in with the data-autoplay attribute.
(function () {
  var vs = document.querySelectorAll('video[data-autoplay]');
  if (!vs.length) return;
  var c = navigator.connection || {};
  var skip = (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) || c.saveData === true || /(^|-)2g$/.test(c.effectiveType || '');
  Array.prototype.forEach.call(vs, function (v) {
    v.muted = true; v.setAttribute('playsinline', '');
    var w = document.createElement('div'); w.style.cssText = 'position:relative'; v.parentNode.insertBefore(w, v); w.appendChild(v);
    var b = document.createElement('button'); b.type = 'button'; b.textContent = '🔊 Tap for sound'; b.hidden = true;
    b.style.cssText = 'position:absolute;left:12px;bottom:58px;z-index:3;min-height:44px;padding:0 16px;border-radius:999px;border:1px solid #00a8e1;background:rgba(15,23,30,.88);color:#fff;font:700 15px/1 -apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif;cursor:pointer';
    b.addEventListener('click', function () { v.muted = false; v.volume = 1; if (v.paused) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } b.hidden = true; });
    w.appendChild(b);
    v.addEventListener('play', function () { b.hidden = !v.muted; });
    v.addEventListener('pause', function () { b.hidden = true; });
    v.addEventListener('ended', function () { b.hidden = true; });
    v.addEventListener('volumechange', function () { if (!v.muted) b.hidden = true; });
    if (skip || !('IntersectionObserver' in window)) return;
    var started = false;
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting && !started) { started = true; var p = v.play(); if (p && p.catch) p.catch(function () { started = false; }); }
        else if (!e.isIntersecting && started && !v.paused && v.muted) v.pause();
      });
    }, { threshold: 0.6 }).observe(v);
  });
})();
