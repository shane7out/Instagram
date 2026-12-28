/* THANK-YOU POP-UP (Shane 2026-12-05: "as soon as they hit send they are waiting for a pop-up; I need one on every form"). Shown by KTLead.send() as soon as a form went through,
   and callable by any other form: KTThanks.show({kind:'message'|'application'|'idea'|'sign-up'}). Gold key, Key Technologies, thank you, a Close button; Esc, the X and a tap outside also close it. */
(function () {
  var base = ''; try { base = (document.currentScript && document.currentScript.src) || ''; } catch (e) {}
  var KEY = base ? base.replace(/key-platform\/[^\/]*$/, '') + 'brand/key-gold.svg' : '/brand/key-gold.svg';
  var shown = 0;
  function kindOf(src) { src = String(src || ''); if (/hiring/.test(src)) return 'application'; if (/idea/.test(src)) return 'idea'; if (/waitlist|signup|sign-up/.test(src)) return 'sign-up'; return 'message'; }
  function show(o) {
    o = o || {}; var kind = o.kind || kindOf(o.source), last = document.activeElement;
    if (document.getElementById('ktThanks')) return;
    var st = document.getElementById('ktThanksCss');
    if (!st) { st = document.createElement('style'); st.id = 'ktThanksCss';
      st.textContent = '#ktThanks{position:fixed;inset:0;z-index:2147483200;background:rgba(3,9,15,.82);display:flex;align-items:center;justify-content:center;padding:18px;font-family:Lato,-apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif;animation:ktthin .25s ease-out}' +
        '@keyframes ktthin{from{opacity:0}to{opacity:1}}@keyframes ktthup{from{transform:translateY(14px) scale(.97);opacity:0}to{transform:none;opacity:1}}' +
        '#ktThanks .ktt{position:relative;width:100%;max-width:440px;background:#0a1824;border:1.5px solid #00a8e1;border-radius:18px;box-shadow:0 0 60px rgba(0,168,225,.35);padding:26px 24px 24px;text-align:center;color:#fff;animation:ktthup .3s ease-out}' +
        '#ktThanks .ktt img{display:block;width:54px;height:auto;margin:0 auto 8px;filter:drop-shadow(0 0 8px rgba(249,215,92,.45))}' +
        '#ktThanks .ktb{font-weight:800;letter-spacing:.04em;font-size:15px;color:#fff;margin:0 0 14px}#ktThanks .ktb span{color:#22c0f7}' +
        '#ktThanks h2{margin:0 0 10px;font-size:28px;line-height:1.12;font-weight:900;color:#fff}' +
        '#ktThanks p{margin:0 0 10px;font-size:18px;line-height:1.45;color:#cfe0ec}#ktThanks p.kta{color:#4cc3f1;font-weight:700}' +
        '#ktThanks .ktc{display:block;width:100%;margin-top:18px;min-height:52px;border:0;border-radius:12px;background:#00a8e1;color:#04121f;font:900 18px Lato,Arial,sans-serif;cursor:pointer}#ktThanks .ktc:focus-visible,#ktThanks .ktx:focus-visible{outline:3px solid #7cc4ff;outline-offset:2px}' +
        '#ktThanks .ktx{position:absolute;top:10px;right:10px;width:40px;height:40px;border:1.5px solid #4cc3f1;border-radius:10px;background:#0f2a3d;color:#fff;font-size:22px;line-height:1;cursor:pointer}';
      document.head.appendChild(st); }
    var what = kind === 'application' ? 'your application' : kind === 'idea' ? 'your idea' : 'your message';
    var line = kind === 'application' ? 'We read every application, and if we see a fit we will reach out to you.' : 'We will reach back out to you as soon as possible.';
    var d = document.createElement('div'); d.id = 'ktThanks'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'ktThanksH');
    d.innerHTML = '<div class="ktt"><button type="button" class="ktx" aria-label="Close">&times;</button><img src="' + KEY + '" alt=""><div class="ktb"><span style="color:#22c0f7">Key</span>Technologies<span>.si</span></div><h2 id="ktThanksH">Thank you so much</h2><p>' + (kind === 'sign-up' ? 'You are on our list.' : 'We got ' + what + '.') + '</p><p>' + line + '</p><p class="kta">Have a beautiful day.</p><button type="button" class="ktc">Close</button></div>';
    function close() { document.removeEventListener('keydown', key, true); if (d.parentNode) d.parentNode.removeChild(d); try { last && last.focus && last.focus(); } catch (e) {} }
    function key(e) { if (e.key === 'Escape') close(); else if (e.key === 'Tab') { e.preventDefault(); d.querySelector('.ktc').focus(); } }
    d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('.ktc') || e.target.closest('.ktx')) close(); });
    document.addEventListener('keydown', key, true);
    document.body.appendChild(d); shown++;
    try { d.querySelector('.ktc').focus(); } catch (e) {}
  }
  window.KTThanks = { show: show };
})();

/* Sends a lead two ways at once: saved to the lead database, and an email alert through Formspree.
   The visitor sees success if EITHER worked (the lead is not lost), and an error only if BOTH failed.
   The email alert never shows the database-only server-timestamp placeholder; it gets a readable submittedAt instead.
   Usage: KTLead.send(databaseUrl, formspreeUrl, data[, extraFieldsForTheEmail]).then(ok).catch(failed)
   No tracking, no other network calls. */
(function () {
  function post(url, body, accept) {
    var h = { 'Content-Type': 'application/json' };
    if (accept) h.Accept = 'application/json';
    return fetch(url, { method: 'POST', headers: h, body: JSON.stringify(body) }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return true;
    });
  }
  function emailCopy(data, extra) {
    var m = {}, k;
    for (k in data) {
      var v = data[k];
      // drop Firebase server-timestamp placeholders, e.g. {".sv":"timestamp"}
      if (v && typeof v === 'object' && !Array.isArray(v) && v['.sv']) continue;
      // a resume photo is kept in the private lead list only; the alert email just says it came with one
      if (k === 'resumeImage' || k === 'receiptImage') { m.resumeAttached = 'yes, open the lead in the lead list to see it'; continue; }
      m[k] = v;
    }
    if (extra) for (k in extra) m[k] = extra[k];
    m.submittedAt = new Date().toISOString();
    // Shane, 2026-12-04: so "Reply" in the alert email goes straight to the person who filled in the form
    if (data.email && !m._replyto) m._replyto = String(data.email).slice(0, 120);
    // a readable email subject so alerts are easy to tell apart in the inbox
    if (!m._subject) {
      var who = String(data.name || data.restaurant || data.email || 'someone').slice(0, 60);
      var what = String(data.source || 'website').replace(/[-_]+/g, ' ');
      m._subject = 'New lead: ' + who + ' (' + what + ')';
    }
    return m;
  }
  // The three qualifier answers (what the business does, what they want done, when to start) come from the form that was just submitted,
  // so every page's own send code saves and emails them without being edited.
  var lastForm = null;
  document.addEventListener('submit', function (e) { if (e.target && e.target.elements && e.target.elements.businessDoes) lastForm = e.target; }, true);
  function addQualifiers(data) {
    if (!lastForm) return;
    [['businessDoes', 160], ['wantDone', 600], ['startWhen', 60]].forEach(function (p) {
      var el = lastForm.elements[p[0]];
      if (el && !data[p[0]]) data[p[0]] = String(el.value || '').trim().slice(0, p[1]);
    });
    // optional social media handle (and which one it is): saved only when a handle was typed
    var sh = lastForm.elements.socialHandle, sp = lastForm.elements.socialPlatform;
    if (sh && String(sh.value || '').trim()) { data.socialHandle = String(sh.value).trim().slice(0, 60); if (sp) data.socialPlatform = String(sp.value || '').trim().slice(0, 30); }
  }
  function send(dbUrl, fsUrl, data, extra) {
    addQualifiers(data);
    // forms ask for first and last name; keep one combined "name" too so the lead list and email alerts keep working
    try { if (window.KTTrack && window.KTTrack.pid && window.KTTrack.pid()) data.pid = window.KTTrack.pid(); } catch (e) {}   // lets the owner see which visits this person made
    if (!data.name && (data.firstName || data.lastName)) data.name = (String(data.firstName || '') + ' ' + String(data.lastName || '')).trim().slice(0, 80);
    var db = dbUrl ? post(dbUrl, data, false) : Promise.reject(new Error('no database'));
    var al = fsUrl ? post(fsUrl, emailCopy(data, extra), true) : Promise.reject(new Error('no alert'));
    return Promise.all([
      db.then(function () { return true; }, function () { return false; }),
      al.then(function () { return true; }, function () { return false; })
    ]).then(function (res) {
      if (!res[0] && !res[1]) throw new Error('could not send');
      // visitor counter: record only THAT a form was sent and which one (its name), never what was typed
      try { if (window.KTTrack) window.KTTrack.lead(String(data.source || 'form')); } catch (e) {}
      try { if (window.KTThanks) window.KTThanks.show({ source: data.source }); } catch (e) {}
      return { saved: res[0], alerted: res[1] };
    });
  }

  // Shared rules for every lead form that has First name / Last name fields: first name, last name, business name (where the form has the field), email and
  // phone are all required. Runs before the form's own handler and stops the send, saying which field to fix.
  function phoneOk(v) { var d = String(v || '').replace(/\D/g, ''); return d.length >= 7 && d.length <= 15; }
  function emailOk(v) { return /^\S+@\S+\.\S+$/.test(String(v || '').trim()); }
  function fieldIssue(f) {
    var chk = [['firstName', function (v) { return !!v.trim(); }, 'Please enter your first name.'],
               ['lastName', function (v) { return !!v.trim(); }, 'Please enter your last name.'],
               ['business', function (v) { return !!v.trim(); }, 'Please enter your business name.'],
               ['businessDoes', function (v) { return v.trim().length >= 3; }, 'Please tell us what your business does.'],
               ['wantDone', function (v) { return v.trim().length >= 5; }, 'Please tell us what you want done.'],
               ['startWhen', function (v) { return !!v.trim(); }, 'Please choose when you want to start.'],
               ['email', emailOk, 'Please enter a valid email.'],
               ['phone', phoneOk, 'Please enter a phone number we can reach you on (with area code).']];
    for (var i = 0; i < chk.length; i++) {
      var el = f.elements[chk[i][0]];
      // the three qualifier questions are only enforced where the form itself marks them required (a field labelled optional must never block the send)
      if (el && /^(businessDoes|wantDone|startWhen)$/.test(chk[i][0]) && !el.required) continue;
      if (el && !chk[i][1](el.value || '')) return { el: el, msg: chk[i][2] };
    }
    return null;
  }
  document.addEventListener('submit', function (e) {
    var f = e.target;
    if (!f || !f.elements || !f.elements.firstName) return;
    var honey = f.elements.website;
    if (honey && honey.value) return; // robots fill the hidden field: let the form's own handler deal with it
    var bad = fieldIssue(f);
    if (!bad) return;
    e.preventDefault(); e.stopImmediatePropagation();
    var st = f.querySelector('.form-status') || f.querySelector('[role="status"]');
    if (st) { st.textContent = bad.msg; st.className = 'form-status err'; }
    try { bad.el.focus(); } catch (er) {}
  }, true);
  window.KTLead = { send: send };
})();
