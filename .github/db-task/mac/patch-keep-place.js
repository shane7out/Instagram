// Idempotent, marker-fenced patch: the dashboard keeps its place. Shane (2026-12-27): "I click DM, Instagram opens,
// I close it, and the screen is gone. I want these things to always stay."
// Before: opening Instagram (ig.me) from a card makes the phone reload the dashboard when you come back,
// so the search words, the filter you were on and your place in the list were lost.
// After: the search words, the filter and the scroll position are saved on this phone (localStorage) as you
// use the list and the moment you tap anything (so before Instagram opens), and put back when the dashboard
// loads again (only if it was within the last 6 hours, and only if you have not touched anything yet).
// Putting the filter back does NOT file the DMs you just clicked (it skips the "flush" step), so the
// "DM clicked <time>" stamps and "Flag DM'd" stay exactly as they were.
// Usage: node patch-keep-place.js <path-to-dashboard-html>
'use strict';
const fs = require('fs');
const file = process.argv[2];
if (!file) { console.log('usage: node patch-keep-place.js <file>'); process.exit(1); }
let src = fs.readFileSync(file, 'utf8');
if (src.indexOf('/*KEEPPLACE*/') !== -1) { console.log('patch-keep-place: already applied - skipping'); process.exit(0); }

const BLOCK = `/*KEEPPLACE*/
(function(){
  var KEY='kt_lvr_place', T=0, touched=false;
  function si(){ return document.getElementById('dash-search'); }
  function snap(){ try{
    if(typeof _dashViewEl==='undefined'||!_dashViewEl||typeof dashFilter==='undefined') return;
    var s=si(); localStorage.setItem(KEY, JSON.stringify({f:dashFilter,q:(s&&s.value)||'',top:_dashViewEl.scrollTop||0,at:Date.now()}));
  }catch(e){} }
  function later(){ clearTimeout(T); T=setTimeout(snap,300); }
  try{ _dashViewEl.addEventListener('scroll',later,{passive:true}); }catch(e){}
  try{ var s0=si(); if(s0) s0.addEventListener('input',later); }catch(e){}
  // any tap: remember the place right now (before Instagram opens), and again once the tap has been handled
  document.addEventListener('click',function(){ touched=true; snap(); later(); },true);
  document.addEventListener('touchstart',function(){ touched=true; },{passive:true,capture:true});
  document.addEventListener('visibilitychange',function(){ if(document.hidden) snap(); });
  window.addEventListener('pagehide',snap);
  function restore(){
    var o; try{ o=JSON.parse(localStorage.getItem(KEY)||'null'); }catch(e){ return; }
    if(!o || Date.now()-(o.at||0) > 6*3600*1000) return;
    var tries=0, iv=setInterval(function(){
      tries++; if(tries>75 || touched){ clearInterval(iv); return; }
      if(typeof _dashFiltered==='undefined'||!_dashFiltered||!_dashFiltered.length) return;
      clearInterval(iv);
      try{
        if(o.q){ var s=si(); if(s) s.value=o.q; dashSearch=''; _doSearch(String(o.q).toLowerCase().trim()); }
        else if(o.f && o.f!=='all'){
          var fl=window._flushDmDrafts; window._flushDmDrafts=function(){};
          try{ dashSetFilter(o.f); } finally { window._flushDmDrafts=fl; }
        }
        [0,250,700,1500].forEach(function(ms){ setTimeout(function(){ if(touched) return;
          try{ _dashViewEl.scrollTop=o.top||0; _dashRenderedRange=[-1,-1]; dashRender(); }catch(e){} },ms); });
      }catch(e){}
    },400);
  }
  restore();
})();
/*END-KEEPPLACE*/
`;

const anchors = ['function dashUpdateSlider(){', 'function dashSearchGo(){'];
let done = false;
for (const a of anchors) {
  const n = src.split(a).length - 1;
  if (n === 1) { src = src.replace(a, () => BLOCK + a); console.log('ok   [insert before ' + a + ']'); done = true; break; }
  console.log('note [' + a + '] occurs ' + n + ' time(s)');
}
if (!done) { console.log('FAIL: no unique anchor found'); process.exit(1); }
fs.writeFileSync(file, src);
console.log('patch-keep-place: done');
