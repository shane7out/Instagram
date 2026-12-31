#!/bin/bash
# One-shot (2026-12-30): read-only check whether the LVR2 database (ig_viewers) can be read: how many are marked sent, and one record.
set +e
cat > /tmp/job.js <<'NODE'
const DB='https://lvr-data-a60c1-default-rtdb.firebaseio.com';
const TK=process.env.LVR_TOKEN?'?auth='+encodeURIComponent(process.env.LVR_TOKEN):'';
(async()=>{
 try{
  const r=await fetch(DB+'/ig_viewers.json'+TK,{signal:AbortSignal.timeout(90000)});
  console.log('STATUS '+r.status);
  if(!r.ok){console.log('BODY '+(await r.text()).slice(0,200));return}
  const o=await r.json();const k=Object.keys(o||{});let sent=0,hny=0;const NY=Date.parse('2026-12-28T08:00:00Z');
  k.forEach(x=>{const v=o[x];if(v&&v.m){sent++;if(v.m>=NY)hny++}});
  console.log('RECORDS '+k.length+' sentAny '+sent+' sentNY '+hny);
  console.log('ROE '+JSON.stringify(o['asideofroe']||null));
 }catch(e){console.log('ERROR '+e.message)}
})();
NODE
node /tmp/job.js
