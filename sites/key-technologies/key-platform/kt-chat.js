/* Small message icon (was "Message us" button) (Shane 2026-12-07: a small button at the bottom right so people can reach us right away; the message lands in the Inbox and an email alert goes to the owner's phone).
   A small soft rectangle (not a bar, not a pill), closable, never opens by itself. Sends through the same lead path as every other form (KTLead.send: lead list + email alert).
   Shown only on the website pages that have the standard header menu. No tracking, no outside files. */
(function () {
  'use strict';
  if (window.__ktchat) return;
  var path = location.pathname;
  if (window.top !== window.self || !document.querySelector('header #burgerBtn')) return;
  if (/\/(contact|test-level-1|checkout|review|talent)\.html$/.test(path) || document.body.getAttribute('data-ktchat') === 'off') return;
  window.__ktchat = 1;
  var base = '', DB = 'https://lvr-data-a60c1-default-rtdb.firebaseio.com/key_leads/leads.json', FS = 'https://formspree.io/f/mzeedbyb', TEL = '+17024302150', DISP = '(702) 430-2150';
  try { base = (document.currentScript && document.currentScript.src) ? document.currentScript.src.replace(/[^\/]*$/, '') : ''; } catch (e) {}
  if (!base) base = location.pathname.indexOf('/guides/') >= 0 ? '../key-platform/' : 'key-platform/';
  function el(tag, attrs, html) { var e = document.createElement(tag); for (var k in (attrs || {})) e.setAttribute(k, attrs[k]); if (html != null) e.innerHTML = html; return e; }
  var css = '#ktChat{position:fixed;right:max(14px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));z-index:45;font-family:Lato,-apple-system,Arial,sans-serif}' +
    '#ktChat .kcb{display:flex;align-items:center;gap:8px;justify-content:center;width:34px;height:34px;padding:0;border:0;border-radius:10px;background:#00a8e1;color:#04121f;cursor:pointer;opacity:.9;box-shadow:0 3px 12px rgba(0,168,225,.3)}' +
    '#ktChat .kcb svg{width:16px;height:16px;flex:none}' +
    '#ktChat .kcx{position:absolute;right:0;bottom:44px;width:min(340px,calc(100vw - 28px));box-sizing:border-box;background:#0a1824;color:#fff;border:1.5px solid #00a8e1;border-radius:14px;padding:16px;box-shadow:0 12px 40px rgba(0,0,0,.5);display:none}' +
    '#ktChat.on .kcx{display:block}' +
    '#ktChat .kcx h2{margin:0 28px 4px 0;font:900 18px/1.2 Lato,-apple-system,Arial,sans-serif;color:#fff}#ktChat .kcx p{margin:0 0 10px;font-size:13.5px;line-height:1.45;color:#cfe0ec}' +
    '#ktChat .kcx label{display:block;margin:8px 0 4px;font-size:12.5px;font-weight:700;color:#9fd6f2}' +
    '#ktChat .kcx input,#ktChat .kcx textarea{width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.07);color:#fff;font:16px/1.3 Lato,-apple-system,Arial,sans-serif}' +
    '#ktChat .kcx textarea{min-height:70px;resize:vertical}' +
    '#ktChat .kcx .kcs{display:block;width:100%;margin-top:12px;min-height:46px;border:0;border-radius:12px;background:#00a8e1;color:#04121f;font:900 16px Lato,-apple-system,Arial,sans-serif;cursor:pointer}' +
    '#ktChat .kcx .kcs[disabled]{opacity:.6}' +
    '#ktChat .kcx .kcm:empty{display:none}#ktChat .kcx .kcm{margin:8px 0 0;font-size:13.5px;color:#9fd6f2}' +
    '#ktChat .kcx .kcc{position:absolute;top:8px;right:8px;width:36px;height:36px;border:1.5px solid #4cc3f1;border-radius:10px;background:#0f2a3d;color:#fff;font-size:20px;line-height:1;cursor:pointer}' +
    '#ktChat .kch{position:absolute;left:-9999px;opacity:0}';
  var st = el('style', { id: 'ktChatCss' }); st.textContent = css; document.head.appendChild(st);
  var root = el('div', { id: 'ktChat' });
  root.innerHTML = '<div class="kcx" id="ktChatBox" role="dialog" aria-label="Message Key Technologies"><button type="button" class="kcc" aria-label="Close">&times;</button>' +
    '<h2>Message Key&nbsp;Technologies</h2><p>Leave your number and a few words about what you need. We reply as soon as we can.</p>' +
    '<form id="ktChatForm" novalidate><label for="kcn">Your name</label><input id="kcn" name="name" type="text" autocomplete="name" maxlength="80" required>' +
    '<label for="kcp">Phone number</label><input id="kcp" name="phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="30" required>' +
    '<label for="kcg">What is this about?</label><textarea id="kcg" name="message" maxlength="600" required placeholder="A few words so we know what to call you about"></textarea>' +
    '<div class="kch" aria-hidden="true"><label>Website<input name="website" type="text" tabindex="-1" autocomplete="off"></label></div>' +
    '<button type="submit" class="kcs">Send</button><p class="kcm" id="ktChatMsg" role="status"></p></form>' +
    '</div>' +
    '<button type="button" class="kcb" id="ktChatBtn" aria-label="Message us" title="Message us" aria-expanded="false" aria-controls="ktChatBox"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.5-4.6A8 8 0 1 1 21 12z"/></svg></button>';
  function mount() {
    if (!document.body || document.getElementById('ktChat')) return; document.body.appendChild(root);
    var btn = document.getElementById('ktChatBtn'), box = document.getElementById('ktChatBox'), f = document.getElementById('ktChatForm'), msg = document.getElementById('ktChatMsg'), sent = 0;
    function open(o) { root.classList.toggle('on', o); btn.setAttribute('aria-expanded', o ? 'true' : 'false'); }
    btn.addEventListener('click', function () { open(!root.classList.contains('on')); });
    /* Shane 2026-12-31: the menu's Contact us opens this message box (there is no second Fill Out the Form button). */
    window.KTChatOpen = function () { open(true); };
    document.addEventListener('click', function (e) { var a = e.target && e.target.closest ? e.target.closest('.mm-cta-row a.btn-primary, #ktbm a.cta') : null; if (!a) return; e.preventDefault();
      /* close the menu by hand (no programmatic tap on the burger), then show the box on the next frame without moving the keyboard or the colors */
      var mm = document.getElementById('mobileMenu'); if (mm) { mm.classList.remove('open'); var bb = document.getElementById('burgerBtn'); if (bb) bb.setAttribute('aria-expanded', 'false'); try { document.body.classList.remove('menu-open'); document.documentElement.classList.remove('menu-open'); } catch (x) {} }
      var km = document.getElementById('ktbm'); if (km) km.classList.remove('on');
      setTimeout(function () { root.classList.add('on'); btn.setAttribute('aria-expanded', 'true'); }, 60); }, true);
    box.querySelector('.kcc').addEventListener('click', function () { open(false); btn.focus(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && root.classList.contains('on')) { open(false); btn.focus(); } });
    function need(src, cb) { if (window.KTLead) return cb(); var s = document.createElement('script'); s.src = base + 'lead-send.js'; s.onload = cb; s.onerror = function () { cb(); }; document.head.appendChild(s); }
    f.addEventListener('submit', function (e) {
      e.preventDefault(); var v = function (n) { return f.elements[n] ? f.elements[n].value.trim() : ''; };
      if (v('website')) { msg.textContent = 'Thank you. We got your message.'; return; }
      if (sent && Date.now() - sent < 20000) { msg.textContent = 'Already sent. Thank you.'; return; }
      if (v('name').length < 2) { msg.textContent = 'Please enter your name.'; f.elements.name.focus(); return; }
      if (v('phone').replace(/\D/g, '').length < 10) { msg.textContent = 'Please enter a phone number with area code.'; f.elements.phone.focus(); return; }
      if (v('message').length < 5) { msg.textContent = 'Please tell us a few words about what this is for.'; f.elements.message.focus(); return; }
      var d = { source: 'chat-widget', createdAt: { '.sv': 'timestamp' }, landingPage: location.pathname, name: v('name').slice(0, 80), phone: v('phone').slice(0, 30), message: v('message').slice(0, 600) };
      var go = f.querySelector('.kcs'); go.disabled = true; msg.textContent = 'Sending…';
      need(null, function () {
        if (!window.KTLead) { go.disabled = false; msg.textContent = 'Sorry, that did not send. Please try again in a moment.'; return; }
        KTLead.send(DB, FS, d).then(function () { sent = Date.now(); msg.textContent = 'Thank you. We got your message and will reply as soon as we can.'; f.reset(); go.disabled = false; })
          .catch(function () { go.disabled = false; msg.textContent = 'Sorry, that did not send. Please try again in a moment.'; });
      });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
