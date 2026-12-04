/* Shows one ad or article (text only, built with textContent so nothing from the database can inject code).
   An item: {type, title, summary, body (a JSON text of blocks), image, link, sources, at}.
   Blocks: {"h":"Heading"}  {"p":"Paragraph"}  {"li":["one","two"]}  {"note":"Small print"}.
   Used by news.html (public, approved items only) and review.html (Shane's private preview). */
(function () {
  'use strict';
  var LABEL = 'Written by AI/SI at Key Technologies and approved by Shane.';
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function blocks(item) { try { var b = typeof item.body === 'string' ? JSON.parse(item.body) : item.body; return Array.isArray(b) ? b : []; } catch (e) { return []; } }
  function safeHttps(u) { return typeof u === 'string' && /^https:\/\/[A-Za-z0-9._~:\/?#@!&=+%-]+$/.test(u) ? u : ''; }
  // Shane, 2026-12-04: every post shows its date AND time, in Las Vegas time, right under the type label
  function stampText(at) { try { var d = new Date(at); var dt = d.toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric', timeZone: 'America/Los_Angeles' }); var tm = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Los_Angeles' }); return dt + ' \u00b7 ' + tm + ' Las Vegas'; } catch (e) { return ''; } }
  function dateText(at) { try { return new Date(at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }); } catch (e) { return ''; } }
  function render(item, box, opts) {
    opts = opts || {};
    box.textContent = '';
    var art = el('article', 'kc-item');
    art.appendChild(el('p', 'kc-type', item.type === 'ad' ? 'Ad' : (item.type === 'post' ? 'Post' : 'Article')));
    art.appendChild(el('p', 'kc-stamp', opts.draft ? 'Date and time are added when it is published' : (item.at ? stampText(item.at) : '')));
    art.appendChild(el('h2', 'kc-title', item.title || ''));
    if (item.image && /^\/content\/img\/[a-z0-9._-]{1,80}$/.test(item.image)) { var img = el('img', 'kc-img'); img.src = item.image; img.alt = ''; img.loading = 'lazy'; art.appendChild(img); }
    blocks(item).forEach(function (b) {
      if (!b || typeof b !== 'object') return;
      if (typeof b.h === 'string') art.appendChild(el('h3', 'kc-h', b.h));
      else if (typeof b.p === 'string') art.appendChild(el('p', 'kc-p', b.p));
      else if (Array.isArray(b.li)) { var ul = el('ul', 'kc-ul'); b.li.slice(0, 30).forEach(function (x) { ul.appendChild(el('li', '', String(x))); }); art.appendChild(ul); }
      else if (typeof b.note === 'string') art.appendChild(el('p', 'kc-note', b.note));
    });
    var link = safeHttps(item.link);
    if (link) { var p = el('p', 'kc-p'); var a = el('a', '', 'Read more'); a.href = link; a.rel = 'noopener'; p.appendChild(a); art.appendChild(p); }
    if (typeof item.sources === 'string' && item.sources.trim()) {
      var s = el('p', 'kc-note', 'Sources: ');
      item.sources.split('\n').slice(0, 10).forEach(function (line, i) {
        var parts = line.split('|'), label = parts[0].trim(), url = safeHttps((parts[1] || '').trim());
        if (!label) return;
        if (i) s.appendChild(document.createTextNode(' · '));
        if (url) { var l = el('a', '', label); l.href = url; l.rel = 'noopener'; s.appendChild(l); } else s.appendChild(document.createTextNode(label));
      });
      art.appendChild(s);
    }
    var LABEL_AUTO = 'Written by AI/SI at Key Technologies. Published automatically and checked by Shane afterwards.';   // Shane, 2026-12-04: posts go up automatically; this line never says "approved" unless he really approved it
    var foot = el('p', 'kc-label', opts.draft ? 'DRAFT. Not approved yet. When you approve it, this line is added: "' + LABEL + '"' : (item.auto ? LABEL_AUTO : LABEL));
    art.appendChild(foot);
    box.appendChild(art);
  }
  var css = '.kc-item{background:#232f3e;border:1px solid #37475a;border-radius:14px;padding:20px 22px;margin:0 0 18px}.kc-type{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#00a8e1;font-weight:800;margin:0 0 4px}.kc-stamp{font-size:13.5px;font-weight:700;color:#9fb4c4;margin:0 0 12px;letter-spacing:.01em}.kc-stamp:empty{display:none}.kc-title{font-size:24px;line-height:1.2;margin:0 0 12px;color:#f6f8fb}.kc-h{font-size:18px;margin:16px 0 6px;color:#f6f8fb}.kc-p,.kc-ul li{color:#c9d6e3}.kc-p{margin:0 0 12px}.kc-ul{margin:0 0 12px;padding-left:20px}.kc-img{display:block;width:100%;max-width:520px;height:auto;border-radius:12px;margin:0 0 14px}.kc-note{font-size:13.5px;color:#aab9ca;margin:10px 0 0}.kc-label{font-size:13px;color:#aab9ca;border-top:1px solid #37475a;margin:16px 0 0;padding-top:10px}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  window.KTContent = { render: render, label: LABEL, safeHttps: safeHttps };
})();
