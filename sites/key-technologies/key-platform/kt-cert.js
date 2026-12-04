/* Key Technologies certificate of completion: draws one certificate into an element.
   KTCert.render(el, {name, course, date, code, sample}) ; KTCert.code() makes a new code.
   It is a certificate of COMPLETION from Key Technologies. It is not a degree, not accredited, not a license.
   Uses key-platform/qrcode.js (already on the site) for the QR code; no outside host, no tracking. */
(function () {
  var CSS = '.kc-wrap{container-type:inline-size;width:100%;max-width:880px;margin:0 auto}' +
  '.kc{position:relative;aspect-ratio:11/8.5;width:100%;color:#10202c;font-family:Georgia,"Times New Roman",serif;background:radial-gradient(120% 90% at 50% 0%,#ffffff 0%,#fbfaf4 55%,#f1efe4 100%);border-radius:1.2cqw;box-shadow:0 1.4cqw 4cqw rgba(0,0,0,.45);overflow:hidden;text-align:center}' +
  '.kc *{box-sizing:border-box}' +
  '.kc-f1{position:absolute;inset:2.2cqw;border:.45cqw solid #0b3a55}' +
  '.kc-f2{position:absolute;inset:3.1cqw;border:.18cqw solid #1aa0d6}' +
  '.kc-c{position:absolute;width:3.2cqw;height:3.2cqw;background:#0b3a55;transform:rotate(45deg)}.kc-c i{position:absolute;inset:.7cqw;background:#fbfaf4}' +
  '.kc-c.a{left:.9cqw;top:.9cqw}.kc-c.b{right:.9cqw;top:.9cqw}.kc-c.c{left:.9cqw;bottom:.9cqw}.kc-c.d{right:.9cqw;bottom:.9cqw}' +
  '.kc-in{position:absolute;inset:5.2cqw 7cqw 4.6cqw;display:flex;flex-direction:column;align-items:center;justify-content:space-between}' +
  '.kc-brand{display:flex;align-items:center;gap:1cqw;font:900 1.9cqw/1 Lato,Arial,sans-serif;letter-spacing:.06em;color:#0b3a55}.kc-brand img{height:2.6cqw}.kc-brand span{color:#1aa0d6}' +
  '.kc-edu{font:800 1.25cqw/1 Lato,Arial,sans-serif;letter-spacing:.34em;color:#46657a;margin-top:.8cqw}' +
  '.kc-title{font-size:5.4cqw;line-height:1.05;font-weight:700;color:#0b3a55;margin:1.2cqw 0 0;letter-spacing:.01em}' +
  '.kc-rule{width:34cqw;height:.18cqw;background:linear-gradient(90deg,transparent,#1aa0d6,transparent);margin:1.1cqw auto}' +
  '.kc-sm{font:italic 1.9cqw/1.3 Georgia,serif;color:#46657a}' +
  '.kc-name{font-size:6cqw;line-height:1.1;font-style:italic;font-weight:700;color:#10202c;padding:0 3cqw .6cqw;border-bottom:.15cqw solid #46657a;min-width:46cqw;max-width:74cqw;overflow-wrap:anywhere}' +
  '.kc-course{font:900 2.7cqw/1.2 Lato,Arial,sans-serif;color:#0b3a55;letter-spacing:.02em}' +
  '.kc-row{display:flex;align-items:flex-end;justify-content:space-between;width:100%;gap:2cqw}' +
  '.kc-col{flex:1;font:700 1.35cqw/1.35 Lato,Arial,sans-serif;color:#46657a}.kc-col b{display:block;font:700 2cqw/1.2 Georgia,serif;color:#10202c;border-top:.12cqw solid #46657a;padding-top:.5cqw;margin-top:.4cqw}' +
  '.kc-col.l{text-align:center}.kc-col.r{text-align:center}' +
  '.kc-seal{flex:none;width:12cqw;height:12cqw;position:relative}' +
  '.kc-foot{font:700 1.2cqw/1.4 Lato,Arial,sans-serif;color:#46657a;letter-spacing:.03em}' +
  '.kc-qr{flex:none;width:8.6cqw;height:8.6cqw;background:#fff;padding:.5cqw;border:.12cqw solid #46657a}.kc-qr svg,.kc-qr img{width:100%;height:100%;display:block}.kc-sp{flex:none;width:8.6cqw}' +
  '.kc-ex{position:absolute;left:5.2cqw;top:5.2cqw;font:900 1.2cqw/1 Lato,Arial,sans-serif;letter-spacing:.18em;color:#7a8b97;border:.14cqw solid #9fb0bb;border-radius:.6cqw;padding:.6cqw .9cqw}' +
  '@media print{@page{size:landscape;margin:8mm}.kc{box-shadow:none;border-radius:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}}';
  var A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  function pick(n) { var s = '', a = new Uint32Array(n); (window.crypto || {}).getRandomValues ? crypto.getRandomValues(a) : a.forEach(function (_, i) { a[i] = Math.random() * 4e9; }); for (var i = 0; i < n; i++) s += A[a[i] % A.length]; return s; }
  function code() { return 'KT-' + pick(4) + '-' + pick(4); }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function qr(url) { try { var q = qrcode(0, 'M'); q.addData(url); q.make(); return q.createSvgTag({ cellSize: 3, margin: 0, scalable: true }); } catch (e) { return ''; } }
  function seal() {
    var pts = [], i, n = 36; for (i = 0; i < n * 2; i++) { var r = i % 2 ? 46 : 50, a = Math.PI * i / n; pts.push((50 + r * Math.cos(a)).toFixed(1) + ',' + (50 + r * Math.sin(a)).toFixed(1)); }
    return '<svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true"><polygon points="' + pts.join(' ') + '" fill="#0b3a55"/><circle cx="50" cy="50" r="40" fill="none" stroke="#fbfaf4" stroke-width="1.6"/><circle cx="50" cy="50" r="35" fill="#1aa0d6"/><circle cx="50" cy="50" r="33" fill="none" stroke="#fff" stroke-width=".8" stroke-dasharray="1.4 1.8"/>' +
      '<g fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="39" cy="46" r="7"/><path d="M46 46h20M60 46v7M66 46v6"/></g><text x="50" y="69" text-anchor="middle" font-family="Lato,Arial,sans-serif" font-weight="900" font-size="7.2" letter-spacing=".9" fill="#fff">VERIFIED</text></svg>';
  }
  function render(el, o) {
    if (!document.getElementById('kc-css')) { var st = document.createElement('style'); st.id = 'kc-css'; st.textContent = CSS; document.head.appendChild(st); }
    var url = 'https://keytechnologies.si/verify.html?c=' + encodeURIComponent(o.code || '');
    el.innerHTML = '<div class="kc-wrap"><div class="kc" role="img" aria-label="Certificate of Completion for ' + esc(o.name || '') + '"><div class="kc-f1"></div><div class="kc-f2"></div>' +
      '<div class="kc-c a"><i></i></div><div class="kc-c b"><i></i></div><div class="kc-c c"><i></i></div><div class="kc-c d"><i></i></div>' +
      '<div class="kc-in"><div><div class="kc-brand"><img src="/brand/key-gold.svg" alt=""><div>KEYTECHNOLOGIES<span>.SI</span></div></div><div class="kc-edu">KEY TECHNOLOGIES EDUCATION</div></div>' +
      '<div><div class="kc-title">Certificate of Completion</div><div class="kc-rule"></div><div class="kc-sm">This certifies that</div></div>' +
      '<div class="kc-name">' + esc(o.name || 'Your Name') + '</div>' +
      '<div><div class="kc-sm">has completed the course and passed the assessment</div><div class="kc-course" style="margin-top:.8cqw">' + esc(o.course || '') + (o.level ? ' &middot; LEVEL ' + esc(o.level) : '') + '</div></div>' +
      '<div class="kc-row"><div class="kc-sp"></div><div class="kc-col l">Date<b>' + esc(o.date || '') + '</b></div><div class="kc-seal">' + seal() + '</div><div class="kc-col r">Certificate code<b>' + esc(o.code || '') + '</b></div><div class="kc-qr" aria-hidden="true">' + qr(url) + '</div></div>' +
      '<div class="kc-foot">Check this certificate at keytechnologies.si/verify with the code or the QR code</div></div>' +
      (o.sample ? '<div class="kc-ex">EXAMPLE</div>' : '') + '</div></div>';
  }
  window.KTCert = { render: render, code: code };
})();
