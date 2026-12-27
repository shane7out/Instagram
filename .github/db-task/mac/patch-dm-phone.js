// Idempotent, marker-fenced patch: the Instagram DM wording (_buildOutreachMsg, the text the DM button copies)
// must always end with Shane's phone number. Shane 2026-12-27: "put my phone number back in this".
// Wraps the existing function, so it works whatever wording the live dashboard has today; no wording is replaced.
// Usage: node patch-dm-phone.js <path-to-dashboard-html>
'use strict';
const fs = require('fs');
const file = process.argv[2];
if (!file) { console.log('usage: node patch-dm-phone.js <file>'); process.exit(1); }
let src = fs.readFileSync(file, 'utf8');
if (src.indexOf('/*DM-PHONE*/') !== -1) { console.log('patch-dm-phone: already applied - skipping'); process.exit(0); }
const anchor = 'function copyDM(num) {';
const count = src.split(anchor).length - 1;
if (count !== 1) { console.log('FAIL [anchor]: "' + anchor + '" occurs ' + count + ' time(s), expected exactly 1'); process.exit(1); }
if (src.indexOf('function _buildOutreachMsg(') === -1) { console.log('FAIL [function]: _buildOutreachMsg not found'); process.exit(1); }
const add = "/*DM-PHONE*/\n(function(){ var _orig = _buildOutreachMsg; _buildOutreachMsg = function(name){ var m = _orig(name); if (!/899-3059/.test(m)) m = String(m).replace(/\\s+$/, '') + '\\nCell: (949) 899-3059'; return m; }; })();\n/*END-DM-PHONE*/\n";
src = src.replace(anchor, () => add + anchor);
fs.writeFileSync(file, src);
console.log('ok   [dm-phone] patch-dm-phone: done');
