// Dashboard (the owner PIN page and everything behind it): put the Key Technologies brand bar on top, the same bar the website and the owner tools have
// (gold key + KEYTECHNOLOGIES.SI top-left, Home, a menu of the owner links). Shane 2026-12-05: "even when I am in my CRM I want to see Key Technologies on top".
//  KTBAR01: inserts a marker-fenced <script> before </head>. It adds the bar when the page has loaded and does nothing if a bar (#ktbb) is already there,
//           so it is safe next to the owner sign-in snippet, which carries the same bar. Pure display: no PIN, data, rule or link is changed.
// Marker-fenced and idempotent.
const fs = require('fs');
const file = process.argv[2], snipFile = process.argv[3];
if (!file || !snipFile) { console.error('usage: node patch-dashboard-topbar.js <index.html> <ktbar.snippet.html>'); process.exit(1); }
let s = fs.readFileSync(file, 'utf8');
const had = /<!--KTBAR-START-->/.test(s);
if (!had) fs.writeFileSync(file + '.bak-ktbar', s);
const snip = fs.readFileSync(snipFile, 'utf8').trim();
if (!/<!--KTBAR-START-->[\s\S]*<!--KTBAR-END-->/.test(snip)) { console.error('KTBAR01: snippet file has no markers'); process.exit(1); }
if (had) s = s.replace(/<!--KTBAR-START-->[\s\S]*?<!--KTBAR-END-->/, () => snip);
else { if (!/<\/head>/i.test(s)) { console.error('KTBAR01: no </head> found - nothing changed'); process.exit(1); } s = s.replace(/<\/head>/i, () => snip + '\n</head>'); }
fs.writeFileSync(file, s);
console.log('KTBAR01 ' + (had ? 'refreshed' : 'applied'));
