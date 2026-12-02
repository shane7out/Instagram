/* Owner shortcuts (Shane, 2026-11-26, changed 2026-12-01: "remember, 2 and 5"). On the home page, tap or click the Key Technologies.si logo at the top left:
     TWO quick taps   -> your Inbox (the email-style screen of form messages and sign-ups; it asks for the owner sign-in),
     THREE quick taps -> your email: the PIN pad first (key-mail.html), then Dynadot's webmail (Shane, 2026-12-02: "3 taps, then the PIN, then my inbox"),
     FIVE quick taps  -> the owner stats (the visitor report).
   Each tap has to come within a moment of the one before; a pause starts the count over. After two taps the page waits a moment in case a third tap is coming,
   so three or five taps never open the Inbox by mistake. One tap still just takes you to the top of the page. Nothing opens without the owner sign-in on those pages:
   this only saves typing the address. No tracking, no network calls. */
(function () {
  var count = 0, timer = null, WAIT = 650;
  var INBOX = 'https://lvr-data-a60c1.web.app/key-inbox.html', STATS = '/key-pageviews.html', MAIL = '/key-mail.html';
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('header a.logo, a.logo');
    if (!a) return;
    count += 1;
    if (timer) { clearTimeout(timer); timer = null; }
    if (count >= 5) { count = 0; e.preventDefault(); location.href = STATS; return; }
    timer = setTimeout(function () {
      var n = count; count = 0; timer = null;
      if (n === 2) location.href = INBOX;
      else if (n === 3) location.href = MAIL;
    }, WAIT);
  }, true);
})();
