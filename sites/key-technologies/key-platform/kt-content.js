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
  var KICK = { ai: 'AI', security: 'Security', 'post-quantum': 'Post-Quantum', privacy: 'Privacy', outage: 'Outage', other: 'News' };
  function kicker(item) { return KICK[item.topic] || (item.type === 'ad' ? 'Ad' : 'News'); }
  function words(item) { var n = String(item.summary || '').split(/\s+/).length; blocks(item).forEach(function (b) { if (b && typeof b.p === 'string') n += b.p.split(/\s+/).length; else if (b && Array.isArray(b.li)) b.li.forEach(function (x) { n += String(x).split(/\s+/).length; }); else if (b && typeof b.note === 'string') n += b.note.split(/\s+/).length; }); return n; }
  function byline(item, opts) {
    var by = el('div', 'kc-by');
    by.appendChild(el('span', '', 'By AI/SI at Key Technologies'));
    var st = opts.draft ? 'Date and time are added when it is published' : (item.at ? stampText(item.at) : '');
    if (st) by.appendChild(el('span', '', st));
    by.appendChild(el('span', '', Math.max(1, Math.round(words(item) / 200)) + ' min read'));
    return by;
  }
  function render(item, box, opts) {
    opts = opts || {};
    box.textContent = '';
    var art = el('article', 'kc-item' + (opts.mode === 'teaser' ? ' kc-teaser' : ''));
    art.appendChild(el('p', 'kc-kicker', kicker(item)));
    if (opts.mode === 'teaser') {
      var h = el('h2', 'kc-title'); if (opts.href) { var a0 = el('a', '', item.title || ''); a0.href = opts.href; h.appendChild(a0); } else h.textContent = item.title || '';
      art.appendChild(h);
      if (item.summary) art.appendChild(el('p', 'kc-dek', item.summary));
      art.appendChild(byline(item, opts));
      if (opts.href) { var rd = el('p', 'kc-more'); var ra = el('a', '', 'Read the story →'); ra.href = opts.href; rd.appendChild(ra); art.appendChild(rd); }
      box.appendChild(art); return;
    }
    art.appendChild(el('h2', 'kc-title', item.title || ''));
    if (item.summary) art.appendChild(el('p', 'kc-dek', item.summary));
    art.appendChild(byline(item, opts));
    if (item.image && /^\/content\/img\/[a-z0-9._-]{1,80}$/.test(item.image)) { var img = el('img', 'kc-img'); img.src = item.image; img.alt = ''; img.loading = 'lazy'; art.appendChild(img); }
    var first = true;
    blocks(item).forEach(function (b) {
      if (!b || typeof b !== 'object') return;
      if (typeof b.h === 'string') art.appendChild(el('h3', 'kc-h', b.h));
      else if (typeof b.p === 'string') { art.appendChild(el('p', 'kc-p' + (first ? ' kc-first' : ''), b.p)); first = false; }
      else if (Array.isArray(b.li)) { var ul = el('ul', 'kc-ul'); b.li.slice(0, 30).forEach(function (x) { ul.appendChild(el('li', '', String(x))); }); art.appendChild(ul); }
      else if (typeof b.note === 'string') art.appendChild(el('p', 'kc-note', b.note));
    });
    var link = safeHttps(item.link);
    if (link) { var p = el('p', 'kc-more'); var a = el('a', '', 'Read more →'); a.href = link; a.rel = 'noopener'; p.appendChild(a); art.appendChild(p); }
    if (typeof item.sources === 'string' && item.sources.trim()) {
      var s = el('p', 'kc-src', 'SOURCES  ');
      item.sources.split('\n').slice(0, 10).forEach(function (line, i) {
        var parts = line.split('|'), label = parts[0].trim(), url = safeHttps((parts[1] || '').trim());
        if (!label) return;
        if (i) s.appendChild(document.createTextNode(' · '));
        if (url) { var l = el('a', '', label); l.href = url; l.rel = 'noopener'; s.appendChild(l); } else s.appendChild(document.createTextNode(label));
      });
      art.appendChild(s);
    }
    var LABEL_AUTO = 'Written by AI/SI at Key Technologies. Published automatically and checked by Shane afterwards.';
    art.appendChild(el('p', 'kc-label', opts.draft ? 'DRAFT. Not approved yet. When you approve it, this line is added: "' + LABEL + '"' : (item.auto ? LABEL_AUTO : LABEL)));
    box.appendChild(art);
  }
  var css = '.kc-item{background:none;border:0;border-radius:0;padding:22px 0 26px;margin:0;border-top:1px solid #2b3a48}' +
   '.kc-kicker{font:800 12px/1 Lato,Arial,sans-serif;letter-spacing:.24em;text-transform:uppercase;color:#4cc3f1;margin:0 0 12px}' +
   '.kc-title{font-family:-apple-system,BlinkMacSystemFont,"Inter","Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;font-size:clamp(30px,8.6vw,44px);line-height:1.08;font-weight:800;letter-spacing:-.025em;margin:0 0 12px;color:#fff;text-wrap:balance}.kc-title a{color:inherit;text-decoration:none}.kc-title a:hover{color:#4cc3f1}' +
   '.kc-dek{font-family:-apple-system,BlinkMacSystemFont,"Inter","Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;font-size:19px;line-height:1.45;color:#c9d6e3;margin:0 0 14px}' +
   '.kc-by{display:flex;flex-wrap:wrap;gap:4px 14px;font:700 12px/1.5 Lato,Arial,sans-serif;letter-spacing:.07em;text-transform:uppercase;color:#9fb4c4;padding:10px 0;border-top:1px solid #2b3a48;border-bottom:1px solid #2b3a48;margin:0 0 18px}' +
   '.kc-teaser{padding:18px 0 20px}.kc-teaser .kc-title{font-size:clamp(24px,6.6vw,30px)}.kc-teaser .kc-dek{font-size:17px}.kc-teaser .kc-by{border:0;padding:0;margin:0 0 10px}' +
   '.kc-p{font-family:-apple-system,BlinkMacSystemFont,"Inter","Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;font-size:18px;line-height:1.65;color:#dbe6f0;margin:0 0 16px}' +
   '.kc-p.kc-first::first-letter{float:left;font-size:3.7em;line-height:.82;padding:7px 10px 0 0;color:#4cc3f1;font-weight:700}' +
   '@media(max-width:480px){.kc-p.kc-first::first-letter{font-size:2.3em;line-height:.86;padding:3px 7px 0 0}}' +
   '.kc-h{font:800 12px/1 Lato,Arial,sans-serif;letter-spacing:.22em;text-transform:uppercase;color:#4cc3f1;margin:26px 0 8px;padding-top:14px;border-top:1px solid #2b3a48}' +
   '.kc-ul{list-style:none;padding:0;margin:0 0 14px}.kc-ul li{position:relative;font-family:-apple-system,BlinkMacSystemFont,"Inter","Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;font-size:17.5px;line-height:1.55;color:#dbe6f0;padding:10px 0 10px 20px;margin:0 0 2px}.kc-ul li:before{content:"";position:absolute;left:1px;top:19px;width:7px;height:7px;background:#4cc3f1;transform:rotate(45deg)}' +
   '.kc-note{font-family:-apple-system,BlinkMacSystemFont,"Inter","Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;font-size:15.5px;line-height:1.5;color:#a9bacb;border-left:3px solid #4cc3f1;padding:4px 0 4px 14px;margin:20px 0}' +
   '.kc-img{display:block;width:100%;max-width:560px;height:auto;margin:0 0 16px}' +
   '.kc-more{margin:6px 0 0;font:800 14px Lato,Arial,sans-serif;letter-spacing:.04em}.kc-more a{color:#4cc3f1;text-decoration:none}' +
   '.kc-src{font:700 12px/1.6 Lato,Arial,sans-serif;letter-spacing:.04em;color:#9fb4c4;margin:18px 0 0}.kc-src a{color:#4cc3f1}' +
   '.kc-label{font:700 12px/1.5 Lato,Arial,sans-serif;letter-spacing:.03em;color:#8fa6b6;margin:16px 0 0;padding-top:10px;border-top:1px solid #2b3a48}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  window.KTContent = { render: render, label: LABEL, safeHttps: safeHttps };
})();
