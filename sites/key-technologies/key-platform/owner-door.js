/* Owner shortcuts (Shane, 2026-11-26, changed 2026-12-01: "remember, 2 and 5"). On the home page, tap or click the KeyTechnologies.si logo at the top left:
     TWO quick taps   -> your Inbox (the email-style screen of form messages and sign-ups; it asks for the owner sign-in),
     THREE quick taps -> NOTHING (2026-12-05; it used to open your email) (Dynadot's webmail; it asks for the mailbox password there). Shane, 2026-12-02: "when I click 3 times, this is the only page I want to see, just bring me to the inbox" (the earlier PIN step is gone),
     FIVE quick taps  -> the owner stats (the visitor report),
     SIX quick taps   -> the owner DASHBOARD, the real CRM and database on lvr-data-a60c1.web.app (Shane, 2026-12-05: it opens on the PIN keypad with Face ID). The small Key Technologies prospect list is a pill inside it.
   Each tap has to come within a moment of the one before; a pause starts the count over. After two taps the page waits a moment in case a third tap is coming,
   so three or five taps never open the Inbox by mistake. One tap still just takes you to the top of the page. Nothing opens without the owner sign-in on those pages:
   this only saves typing the address. No tracking, no network calls. */
(function () {
  var count = 0, timer = null, WAIT = 520;
  function menuBtn() { var b = document.getElementById('burgerBtn') || document.querySelector('#ktbb .r button'); return b && b.offsetParent !== null && getComputedStyle(b).display !== 'none' ? b : null; }
  var onHome = /^\/?(index\.html)?$/.test(location.pathname.replace(/^\/+/, ''));   // on the home page the key just jumps to the top; on other pages one tap goes home, but after a short wait so a multi-tap can finish
  // Shane, 2026-12-03: the owner's own browser is never counted; every real owner tap-sequence (2 to 5 taps) renews the "do not count me" flag
  function mark() { try { localStorage.setItem('kt_owner', '1'); } catch (x) {} }
  var INBOX = 'https://lvr-data-a60c1.web.app/key-inbox.html', STATS = '/key-pageviews.html', MAIL = 'https://webmail.dynadot.com/mailbox/folder.html?to-list=1', DEMO = '/demo.html', CRM = 'https://lvr-data-a60c1.web.app/';   // the real owner dashboard (PIN keypad + Face ID), not the small prospect list kt-crm.html
  document.addEventListener('click', function (e) {
    var t = e.target, a = t && t.closest && t.closest('header a.logo, a.logo, #ktbb a.b'), mb = menuBtn(), bar = null;
    // Shane, 2026-12-05: where the menu button is showing, a tap ANYWHERE on the top bar (the key, the name, or the empty blue space) opens the menu; a tap on the home or menu buttons themselves does their own job
    if (mb && t && t.closest) { bar = t.closest('header, #ktbb'); if (bar && !a && t.closest('button, a, input, select, label')) bar = null; }
    if (!a && !bar) return;
    if (!a && !mb) return;
    // the empty part of the bar opens the menu at once; the key and the name are the way HOME (Shane, 2026-12-05: "if I'm not on the main page, I always want the option to get back")
    if (!a) { e.preventDefault(); e.stopPropagation(); mb.click(); return; }
    // Sales reps (Shane, 2026-12-04): on a phone that was set up as a rep's (flag kt_rep, set by the rep's own invite / sign-in), ONE tap on the key goes straight to the rep screen. Nobody else has the flag, so for everyone else one tap still just goes to the top.
    try { if (localStorage.getItem('kt_rep') === '1' && count === 0) { e.preventDefault(); location.href = '/sales-rep-demo.html#in'; return; } } catch (x) {}
    count += 1;
    var homeHref = a && a.href;
    if (!onHome) e.preventDefault();   // every tap waits for the count; a lone tap still goes home when the wait is over
    if (timer) { clearTimeout(timer); timer = null; }
    if (count >= 6) { count = 0; e.preventDefault(); mark(); location.href = CRM; return; }
    timer = setTimeout(function () {
      var n = count; count = 0; timer = null;
      if (n >= 2 && n <= 5) mark();
      if (n === 1 && !onHome && homeHref) location.href = homeHref;
      else if (n === 2) location.href = INBOX;
      // n === 3: nothing (Shane 2026-12-05: two taps already open the mailbox/Inbox, so three taps do nothing)
      else if (n === 5) location.href = STATS;
      else if (n === 4) location.href = DEMO;   // Shane, 2026-12-03: four quick taps open the Demo page (watch live changes). Two taps is still the Inbox.
    }, WAIT);
  }, true);
})();
