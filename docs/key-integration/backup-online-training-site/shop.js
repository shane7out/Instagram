/* Key Technologies shop: catalog, cart (kept in this browser only), formatting. No card numbers are ever typed on our pages:
   when payments open, the buyer is sent to Stripe's own secure checkout page. */
(function () {
  var CATALOG = [{ id: 'class-1', name: 'AI/SI Tools Basics: the first class', cents: 2995, blurb: 'Short video lessons, about 15 minutes a day. A test with free retakes. A certificate of completion with a code anyone can check, and your Level 1.', items: ['Video lessons you can watch at your pace', 'The test, with free retakes', 'Certificate of completion from KeyTechnologies.si, with its own code and QR', 'Learn and get certified in your own language: ask us for yours','Level 1, and your next class waiting'] }];
  var KEY = 'kt_cart';
  function get() { try { var c = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(c) ? c.filter(function (x) { return x && CATALOG.some(function (p) { return p.id === x.id; }) && x.qty > 0; }) : []; } catch (e) { return []; } }
  function set(c) { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {} }
  function prod(id) { for (var i = 0; i < CATALOG.length; i++) if (CATALOG[i].id === id) return CATALOG[i]; return null; }
  function add(id) { var c = get(), f = false; c.forEach(function (x) { if (x.id === id) { x.qty = Math.min(5, x.qty + 1); f = true; } }); if (!f) c.push({ id: id, qty: 1 }); set(c); return c; }
  function remove(id) { set(get().filter(function (x) { return x.id !== id; })); }
  function setQty(id, q) { var c = get(); c.forEach(function (x) { if (x.id === id) x.qty = Math.max(1, Math.min(5, q)); }); set(c); }
  function clear() { set([]); }
  function money(cents) { return '$' + (cents / 100).toFixed(2); }
  function total() { return get().reduce(function (s, x) { var p = prod(x.id); return s + (p ? p.cents * x.qty : 0); }, 0); }
  function count() { return get().reduce(function (s, x) { return s + x.qty; }, 0); }
  window.KTShop = { catalog: CATALOG, get: get, add: add, remove: remove, setQty: setQty, clear: clear, money: money, total: total, count: count, prod: prod };
})();
