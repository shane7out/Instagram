/* DMKT02 (Shane 2026-12-07): the "DM Key Technologies" button on the Golf, Models and Influencers cards (it was only on the other Ads cards).
   It copies the Key Technologies message (the same wording and First hello / Follow-up choice as the Ads tab), opens Instagram, and stamps "Key Tech DM'd <date>".
   The stamp is its own (it never touches the Las Vegas Restaurants DM stamp) and is kept on this device. Tap the stamp to undo. Owner view only. */
(function () {
  if (window.__ktdm2) return; window.__ktdm2 = 1;
  var KINDS = {
    golf:  { dm: /^golfDM\((\d+)\)/,  un: /^golfUnmarkDM\((\d+)\)/,  rec: function (n) { return typeof _golfFindRecord === 'function' ? _golfFindRecord(n) : null; },
             ig: function (n, c) { return (typeof golfIGOvrMap !== 'undefined' && golfIGOvrMap[n] !== undefined) ? golfIGOvrMap[n] : (c.instagram || ''); },
             name: function (n, c) { return (typeof golfNameOvrMap !== 'undefined' && golfNameOvrMap[n]) || c.name; }, bad: function (n) { return typeof golfBadIGMap !== 'undefined' && golfBadIGMap[n]; } },
    model: { dm: /^modelDM\((\d+)\)/, un: /^modelUnmarkDM\((\d+)\)/, rec: function (n) { return typeof _modelFind === 'function' ? _modelFind(n) : null; },
             ig: function (n, c) { return (typeof modelIGOvrMap !== 'undefined' && modelIGOvrMap[n]) || c.ig || ''; },
             name: function (n, c) { return (typeof modelNameOvrMap !== 'undefined' && modelNameOvrMap[n]) || c.name; }, bad: function (n) { return typeof modelBadIGMap !== 'undefined' && modelBadIGMap[n]; } },
    infl:  { dm: /^inflDM\((\d+)\)/,  un: /^inflUnmarkDM\((\d+)\)/,  rec: function (n) { return typeof _inflFind === 'function' ? _inflFind(n) : null; },
             ig: function (n, c) { return (typeof inflIGOvrMap !== 'undefined' && inflIGOvrMap[n]) || c.ig || ''; },
             name: function (n, c) { return (typeof inflNameOvrMap !== 'undefined' && inflNameOvrMap[n]) || c.name; }, bad: function (n) { return typeof inflBadIGMap !== 'undefined' && inflBadIGMap[n]; } }
  };
  function mapKey(k) { return 'kt_dm2_' + k; }
  function load(k) { try { return JSON.parse(localStorage.getItem(mapKey(k))) || {}; } catch (e) { return {}; } }
  function save(k, m) { try { localStorage.setItem(mapKey(k), JSON.stringify(m)); } catch (e) {} }
  function toast(t) { if (typeof showDMToast === 'function') showDMToast(t); else alert(t); }
  function ownerOnly() { return !((typeof isFriend !== 'undefined' && isFriend) || (typeof isDemo !== 'undefined' && isDemo) || (typeof _coEditor !== 'undefined' && _coEditor)); }
  function stamp(iso) { var d = new Date(iso); return (d.getMonth() + 1) + '/' + d.getDate() + '/' + String(d.getFullYear()).slice(2); }
  function send(k, n) {
    if (!ownerOnly()) { toast('View only'); return; }
    var K = KINDS[k], c = K.rec(n); if (!c) { toast('Could not find this record'); return; }
    var ig = String(K.ig(n, c) || '').replace(/^@/, '').trim();
    if (!ig) { toast('No Instagram handle on file'); return; }
    if (K.bad(n)) { toast('Bad IG flagged - fix the handle first'); return; }
    var nm = K.name(n, c) || 'there';
    var msg = typeof window._advDMTextFor === 'function' ? window._advDMTextFor('kt', nm) : '';
    if (!msg) { toast('The Key Technologies message is not loaded yet. Refresh and try again.'); return; }
    try { navigator.clipboard.writeText(msg); } catch (e) {}
    var m = load(k); if (!m[n]) { m[n] = new Date().toISOString(); save(k, m); }
    window.open('https://ig.me/m/' + encodeURIComponent(ig), '_blank');
    toast('Message copied. Key Technologies DM stamped (the Las Vegas Restaurants stamp is untouched).');
    place();
  }
  function unmark(k, n) { var m = load(k); delete m[n]; save(k, m); place(); }
  window.__ktdm2send = send; window.__ktdm2unmark = unmark;
  function place() {
    if (!ownerOnly()) return;
    var btns = document.querySelectorAll('button.btn-dm, button[onclick^="golfUnmarkDM"], button[onclick^="modelUnmarkDM"], button[onclick^="inflUnmarkDM"]');
    Array.prototype.forEach.call(btns, function (b) {
      var oc = b.getAttribute('onclick') || '', k = null, n = null, key;
      for (key in KINDS) { var m1 = oc.match(KINDS[key].dm) || oc.match(KINDS[key].un); if (m1) { k = key; n = m1[1]; break; } }
      if (!k) return;
      var nx = b.nextElementSibling;
      if (nx && nx.className && String(nx.className).indexOf('btn-ktdm2') >= 0) {
        var d0 = load(k)[n]; var want = d0 ? "Key Tech DM'd " + stamp(d0) : 'DM Key Technologies';
        if (nx.textContent !== want) nx.textContent = want;
        nx.setAttribute('onclick', d0 ? '__ktdm2unmark("' + k + '",' + n + ')' : '__ktdm2send("' + k + '",' + n + ')');
        return;
      }
      var d = load(k)[n], x = document.createElement('button');
      x.type = 'button'; x.className = 'btn btn-ktdm2' + (d ? ' marked' : ''); x.setAttribute('style', 'background:#0277BD;font-size:13px;padding:8px 13px;');
      x.textContent = d ? "Key Tech DM'd " + stamp(d) : 'DM Key Technologies';
      x.setAttribute('onclick', d ? '__ktdm2unmark("' + k + '",' + n + ')' : '__ktdm2send("' + k + '",' + n + ')');
      b.parentNode.insertBefore(x, b.nextSibling);
    });
  }
  var pend = 0;
  function soon() { if (pend) return; pend = 1; setTimeout(function () { pend = 0; try { place(); } catch (e) {} }, 60); }
  function boot() { try { new MutationObserver(soon).observe(document.body, { childList: true, subtree: true }); } catch (e) {} soon(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
