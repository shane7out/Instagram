/* The KEYTECHNOLOGIES.SI brand bar on EVERY page (Shane, 2026-12-04: "keep it up there on everything, no matter what").
   Pages built on the standard shell already have the full header; the app-style screens (Key Rewards phone screens, owner pages, account pages)
   get this self-contained bar: sticky at the top, solid navy, a 2 px blue rule, the gold key + wordmark, a Home button and a Menu button.
   A page that draws its own brand at the top (the sales rep screen, the invite page, other brands' demos, share-card pictures) opts out with <body data-ktbrand="own">. */
(function () {
  if (window.top !== window.self || document.querySelector('header #burgerBtn, header .nav-row, header .logo') || (document.body && document.body.getAttribute('data-ktbrand') === 'own')) return;
  var css = '#ktbb{position:sticky;top:0;z-index:2147482000;display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:56px;padding:8px 16px;background:#0a1824;border-bottom:2px solid #00a8e1;box-shadow:0 4px 22px rgba(0,168,225,.30);font-family:Lato,-apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif;box-sizing:border-box;width:100%;margin:0}' +
    '#ktbb a.b{display:flex;align-items:center;gap:10px;color:#fff;text-decoration:none;font-weight:900;font-size:16px;letter-spacing:.03em;white-space:nowrap}#ktbb a.b img{height:18px;width:auto;display:block}#ktbb a.b span{color:#22c0f7}' +
    '#ktbb .r{display:flex;gap:8px}#ktbb .r a,#ktbb .r button{width:42px;height:42px;display:flex;align-items:center;justify-content:center;border:1.5px solid #4cc3f1;border-radius:10px;background:#0f2a3d;color:#fff;cursor:pointer;padding:0;font:inherit}#ktbb svg{width:20px;height:20px;stroke:#fff;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}' +
    '#ktbm{position:fixed;inset:0;z-index:2147483000;background:#0a1824;padding:76px 20px 30px;overflow:auto;display:none;font-family:Lato,-apple-system,Arial,sans-serif}#ktbm.on{display:block}#ktbm a{display:block;color:#fff;text-decoration:none;font-weight:800;font-size:20px;padding:15px 4px;border-bottom:1px solid #2b3a48}#ktbm .x{position:absolute;top:8px;right:16px;width:42px;height:42px;border:1.5px solid #4cc3f1;border-radius:10px;background:#0f2a3d;color:#fff;font-size:22px;cursor:pointer}';
  // the Key Rewards screens used to draw only a gold key at the top (key-top.js, #ktop): the brand bar replaces it, so there is ONE bar and no gap
  var usesKtop = !!document.querySelector('script[src*="key-top.js"]');
  if (usesKtop) css += '#ktop{display:none!important}html body{padding-top:0!important}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var bar = document.createElement('div'); bar.id = 'ktbb'; bar.setAttribute('role', 'banner');
  bar.innerHTML = '<a class="b" href="/index.html" aria-label="KeyTechnologies.si, home"><img src="/brand/key-gold.svg" alt=""><div>KEYTECHNOLOGIES<span>.SI</span></div></a><div class="r"><a href="/index.html" aria-label="Home"><svg viewBox="0 0 24 24"><path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/></svg></a><button type="button" id="ktbBtn" aria-label="Open menu" aria-expanded="false"><svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button></div>';
  var menu = document.createElement('nav'); menu.id = 'ktbm'; menu.setAttribute('aria-label', 'Menu');
  menu.innerHTML = '<button type="button" class="x" aria-label="Close menu">&times;</button><a href="/index.html">Home</a><a href="/videos.html">Demo videos</a><a href="/education.html">Education</a><a href="/games.html">Games</a><a href="/news.html">News</a><a href="/index.html#everything">Everything we built</a><a href="/keys/">Key Rewards</a><a href="/book.html">Book a Call</a>';
  function put() { document.body.insertBefore(bar, document.body.firstChild); document.body.appendChild(menu);
    var b = document.getElementById('ktbBtn');
    function set(o) { menu.classList.toggle('on', o); b.setAttribute('aria-expanded', o ? 'true' : 'false'); }
    b.addEventListener('click', function () { set(true); }); menu.querySelector('.x').addEventListener('click', function () { set(false); });
    menu.addEventListener('click', function (e) { if (e.target.tagName === 'A') set(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', put); else put();
})();
