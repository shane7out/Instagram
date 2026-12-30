#!/bin/bash
# One-shot (2026-12-30): read-only. Are Patisserie Manon and Amy's Burgers in the LVR database?
set +e
cat > /tmp/job.js <<'NODE'
const DB='https://lvr-data-a60c1-default-rtdb.firebaseio.com';
const TK=process.env.LVR_TOKEN?'?auth='+encodeURIComponent(process.env.LVR_TOKEN):'';
(async()=>{
 try{
  for(const p of ['/dashboard_crec','/dashboard/customrecords','/dashboard_rest_stg_crec']){
   const r=await fetch(DB+p+'.json'+TK,{signal:AbortSignal.timeout(60000)});const o=await r.json();
   Object.values(o||{}).filter(x=>x&&typeof x==='object').forEach(v=>{const s=JSON.stringify([v.name,v.instagram]).toLowerCase();if(/manon|amys.?burger|amy.s burger/.test(s))console.log('J '+p+' '+JSON.stringify({num:v.num,name:v.name,ig:v.instagram,addr:v.address}))});
  }
  console.log('J_DONE');
 }catch(e){console.log('ERROR '+e.message)}
})();
NODE
node /tmp/job.js
