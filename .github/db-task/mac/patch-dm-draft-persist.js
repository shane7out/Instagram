// Idempotent, marker-fenced patch: the DM click time must always show on the restaurant card.
// Before: the click time (_dmDraft) lived in sessionStorage only, so Instagram's in-app browser
// (new webview / reload after the ig.me window opens) lost it and the card showed no time.
// After: it is kept in localStorage (survives reloads and a new webview) and the card shows a
// visible line "DM clicked <time>" under the buttons the moment DM is tapped.
// Usage: node patch-dm-draft-persist.js <path-to-dashboard-html>
'use strict';
const fs = require('fs');
const file = process.argv[2];
if (!file) { console.log('usage: node patch-dm-draft-persist.js <file>'); process.exit(1); }
let src = fs.readFileSync(file, 'utf8');
if (src.indexOf('/*DMDRAFT-PERSIST*/') !== -1) { console.log('patch-dm-draft-persist: already applied - skipping'); process.exit(0); }

function edit(name, anchor, build) {
  const count = src.split(anchor).length - 1;
  if (count !== 1) { console.log('FAIL [' + name + ']: anchor occurs ' + count + ' time(s), expected exactly 1'); process.exit(1); }
  src = src.replace(anchor, () => build(anchor));
  console.log('ok   [' + name + ']');
}

// 1) draft store: localStorage (with a one-time pickup of any old sessionStorage draft)
edit('draft-load',
  "var _dmDraft = (function(){ try { return JSON.parse(sessionStorage.getItem('lv_dm_draft')||'{}'); } catch(e) { return {}; } })();\nfunction _dmDraftSave(){ try { sessionStorage.setItem('lv_dm_draft', JSON.stringify(_dmDraft)); } catch(e) {} }",
  () => "/*DMDRAFT-PERSIST*/\n" +
    "var _dmDraft = (function(){ var d = {}; try { d = JSON.parse(localStorage.getItem('lv_dm_draft')||'{}') || {}; } catch(e) {} " +
    "try { var o = JSON.parse(sessionStorage.getItem('lv_dm_draft')||'{}') || {}; for (var k in o) { if (!d[k]) d[k] = o[k]; } } catch(e) {} return d; })();\n" +
    "function _dmDraftSave(){ try { localStorage.setItem('lv_dm_draft', JSON.stringify(_dmDraft)); } catch(e) {} try { sessionStorage.setItem('lv_dm_draft', JSON.stringify(_dmDraft)); } catch(e) {} }\n" +
    "/*END-DMDRAFT-PERSIST*/");

// 2) a visible stamp line on the card, right under the DM / Flag / Bad IG buttons
edit('card-stamp-line',
  "+(_hideCoEd?'':'<div style=\"display:flex;gap:6px;margin-top:4px;margin-bottom:6px;\">'",
  (a) => "+((!isCompany&&!(dmDate&&dmDate!=='pending')&&_dmDraft[r.num]&&_dmDraft[r.num]!==1)?'<div class=\"dm-clicked\" style=\"font-size:13px;color:#90CAF9;margin:2px 0 8px;\">\\uD83D\\uDCE4 DM clicked '+_esc(_dmDraft[r.num])+' \\u2014 tap \\u2713 Flag DM\\'d to file it</div>':'')\n    " + a);

fs.writeFileSync(file, src);
console.log('patch-dm-draft-persist: done');
