/* Key Technologies certificate of completion: draws one certificate into an element.
   KTCert.render(el, {name, course, date, code, sample}) ; KTCert.code() makes a new code.
   It is a certificate of COMPLETION from Key Technologies. It is not a degree, not accredited, not a license.
   Uses key-platform/qrcode.js (already on the site) for the QR code; no outside host, no tracking. */
(function () {
  var CSS = '.kc-wrap{container-type:inline-size;width:100%;max-width:880px;margin:0 auto}' +
  '.kc{position:relative;aspect-ratio:11/8.5;width:100%;color:#10202c;font-family:Georgia,"Times New Roman",serif;background:radial-gradient(120% 90% at 50% 0%,#ffffff 0%,#fbfaf4 55%,#f1efe4 100%);border-radius:1.2cqw;box-shadow:0 1.4cqw 4cqw rgba(0,0,0,.35);overflow:hidden}' +
  '.kc *{box-sizing:border-box}' +
  '.kc-f1{position:absolute;inset:1.8cqw;border:.5cqw solid #0b3a55}' +
  '.kc-f2{position:absolute;inset:2.7cqw;border:.16cqw solid #1aa0d6}' +
  '.kc-f3{position:absolute;inset:3.3cqw;border:.1cqw solid #b79a4a}' +
  '.kc-in{position:absolute;inset:4.6cqw 6.5cqw 4.2cqw;display:flex;flex-direction:column;align-items:center;justify-content:space-between}' +
  '.kc-brand{display:flex;align-items:center;justify-content:center;gap:1.4cqw;font:900 3.8cqw/1 Lato,Arial,sans-serif;letter-spacing:.05em;color:#0b3a55}.kc-brand img{height:4.6cqw}.kc-brand span{color:#1aa0d6}' +
  '.kc-edu{font:800 1.3cqw/1 Lato,Arial,sans-serif;letter-spacing:.38em;color:#46657a;margin-top:1cqw;text-align:center}' +
  '.kc-title{font-size:3.6cqw;line-height:1.05;font-weight:700;color:#0b3a55;margin:0;letter-spacing:.06em;text-transform:uppercase;text-align:center}' +
  '.kc-rule{width:30cqw;height:.16cqw;background:linear-gradient(90deg,transparent,#b79a4a,transparent);margin:1cqw auto}' +
  '.kc-sm{font:italic 1.8cqw/1.3 Georgia,serif;color:#46657a;text-align:center}' +
  '.kc-name{font-size:6.2cqw;line-height:1.1;font-style:italic;font-weight:700;color:#10202c;padding:0 3cqw .5cqw;border-bottom:.15cqw solid #46657a;min-width:46cqw;max-width:74cqw;overflow-wrap:anywhere;text-align:center;margin-top:.8cqw}' +
  '.kc-course{font:900 2.7cqw/1.2 Lato,Arial,sans-serif;color:#0b3a55;letter-spacing:.02em;text-align:center;margin-top:.9cqw}' +
  '.kc-def{font:italic 1.45cqw/1.3 Georgia,serif;color:#46657a;text-align:center;margin-top:.5cqw}' +
  '.kc-lv{display:inline-block;margin-left:1.2cqw;padding:.35cqw 1.2cqw;background:#0b3a55;color:#fff;font:900 1.9cqw/1.2 Lato,Arial,sans-serif;letter-spacing:.14em;border-radius:.5cqw;vertical-align:middle}' +
  '.kc-mid{display:flex;flex-direction:column;align-items:center}' +
  '.kc-row{display:flex;align-items:flex-end;justify-content:space-between;width:100%;gap:2cqw}' +
  '.kc-col{flex:1;font:700 1.3cqw/1.35 Lato,Arial,sans-serif;color:#46657a;text-align:center}.kc-col b{display:block;font:700 2cqw/1.2 Georgia,serif;color:#10202c;border-top:.12cqw solid #46657a;padding-top:.5cqw;margin-top:.4cqw}' +
  '.kc-col b.sig{font:italic 700 2.8cqw/1.1 "Brush Script MT","Lucida Handwriting",Georgia,cursive;color:#0b3a55;border-top:none;padding:0;margin:0 0 .3cqw;height:3.6cqw;display:flex;align-items:flex-end;justify-content:center}' +
  '.kc-col .ln{border-top:.12cqw solid #46657a;padding-top:.5cqw}' +
  '.kc-seal{flex:none;width:13cqw;height:13cqw;position:relative}' +
  '.kc-foot{font:700 1.15cqw/1.5 Lato,Arial,sans-serif;color:#46657a;letter-spacing:.03em;text-align:center}.kc-foot i{display:block;font-style:normal;font-weight:600;color:#7a8b97}' +
  '.kc-bot{display:flex;align-items:center;justify-content:space-between;width:100%;gap:2cqw}' +
  '.kc-code{font:700 1.4cqw/1.4 Lato,Arial,sans-serif;color:#46657a;text-align:left}.kc-code b{display:block;font:700 2cqw/1.2 Georgia,serif;color:#10202c;letter-spacing:.04em}' +
  '.kc-qr{flex:none;width:8cqw;height:8cqw;background:#fff;padding:.5cqw;border:.12cqw solid #46657a}.kc-qr svg,.kc-qr img{width:100%;height:100%;display:block}' +
  '.kc-ex{position:absolute;right:6.2cqw;top:6.2cqw;font:900 1.5cqw/1 Lato,Arial,sans-serif;letter-spacing:.18em;color:#0b3a55;background:#e9f6fc;border:.14cqw solid #1aa0d6;border-radius:.6cqw;padding:.7cqw 1.2cqw}' +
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
    el.innerHTML = '<div class="kc-wrap"><div class="kc" role="img" aria-label="Certificate of Completion for ' + esc(o.name || '') + '"><div class="kc-f1"></div><div class="kc-f2"></div><div class="kc-f3"></div>' +
      '<div class="kc-in">' +
      '<div><div class="kc-brand"><img src="/brand/key-gold.svg" alt=""><div><span style="color:#22c0f7">Key</span>Technologies<span>.si</span></div></div><div class="kc-edu">KEY TECHNOLOGIES EDUCATION</div></div>' +
      '<div class="kc-mid"><div class="kc-title">Certificate of Completion</div><div class="kc-rule"></div><div class="kc-sm">This certifies that</div>' +
      '<div class="kc-name">' + esc(o.name || 'Your Name') + '</div>' +
      '<div class="kc-sm" style="margin-top:1.2cqw">has completed the course and passed the assessment</div>' +
      '<div class="kc-course">' + esc(o.course || '') + (o.level ? '<span class="kc-lv">LEVEL ' + esc(o.level) + '</span>' : '') + '</div>' + (/AI\/SI/.test(o.course || '') ? '<div class="kc-def">AI/SI is one technology: Artificial Intelligence, renamed Superintelligence</div>' : '') + '</div>' +
      '<div class="kc-row"><div class="kc-col"><b class="sig">' + esc(o.signer || 'Shane Christensen') + '</b><div class="ln">' + esc(o.signerRole || 'Founder, Key Technologies') + '</div></div>' +
      '<div class="kc-seal">' + seal() + '</div>' +
      '<div class="kc-col"><b class="sig" style="font:700 2.1cqw/1.2 Georgia,serif;font-style:normal">' + esc(o.date || '') + '</b><div class="ln">Date issued</div></div></div>' +
      '<div class="kc-bot"><div class="kc-code">Certificate code<b>' + esc(o.code || '') + '</b></div>' +
      '<div class="kc-foot">Check this certificate at keytechnologies.si/verify<i>A certificate of completion. Not a degree, and not accredited.</i></div>' +
      '<div class="kc-qr" aria-hidden="true">' + qr(url) + '</div></div></div>' +
      (o.sample ? '<div class="kc-ex">' + esc(o.sampleLabel || 'EXAMPLE') + '</div>' : '') + '</div></div>';
  }
  window.KTCert = { render: render, code: code };
})();
