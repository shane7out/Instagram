#!/bin/bash
# One-shot (2026-12-30): read-only. LVR restaurants with address and the second handle field, to find who is near Johnny Mac's on Boulder Highway and who is missing from LVR2.
set +e
cat > /tmp/job.js <<'NODE'
const DB='https://lvr-data-a60c1-default-rtdb.firebaseio.com';
const TK=process.env.LVR_TOKEN?'?auth='+encodeURIComponent(process.env.LVR_TOKEN):'';
(async()=>{
 try{
  const seen={};let tot=0;
  for(const p of ['/dashboard_crec','/dashboard/customrecords']){
   const r=await fetch(DB+p+'.json'+TK,{signal:AbortSignal.timeout(90000)});const o=await r.json();
   Object.values(o||{}).filter(x=>x&&typeof x==='object').forEach(v=>{const key=(v.num||'')+'|'+String(v.instagram||'').toLowerCase()+'|'+String(v.name||'').toLowerCase();if(seen[key])return;seen[key]=1;tot++;
    console.log('Q '+JSON.stringify([v.num,v.name,v.instagram||'',v.igHandle||'',v.address||'',v.cuisine||'']))});
  }
  console.log('Q_DONE '+tot);
 }catch(e){console.log('ERROR '+e.message)}
})();
NODE
node /tmp/job.js
