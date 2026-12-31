#!/bin/bash
# One-shot (2026-12-30): read-only. Which restaurants are in the LVR database, with Instagram handle and any follower field, to compare with LVR2.
set +e
cat > /tmp/job.js <<'NODE'
const DB='https://lvr-data-a60c1-default-rtdb.firebaseio.com';
const TK=process.env.LVR_TOKEN?'?auth='+encodeURIComponent(process.env.LVR_TOKEN):'';
(async()=>{
 try{
  const seen={};const fields={};let tot=0;
  for(const p of ['/dashboard_crec','/dashboard/customrecords','/dashboard_rest_stg_crec']){
   const r=await fetch(DB+p+'.json'+TK,{signal:AbortSignal.timeout(90000)});const o=await r.json();
   const vals=Object.values(o||{}).filter(x=>x&&typeof x==='object');
   console.log('SRC '+p+' '+vals.length);
   vals.forEach(v=>{Object.keys(v).forEach(k=>{fields[k]=(fields[k]||0)+1});const key=(v.num||'')+'|'+String(v.instagram||'').toLowerCase()+'|'+String(v.name||'').toLowerCase();if(seen[key])return;seen[key]=1;tot++;
    console.log('R '+JSON.stringify([v.num,v.name,v.instagram||'',v.followers||v.ig_followers||v.fo||'',v.city||'',v.status||'']))});
  }
  console.log('FIELDS '+JSON.stringify(fields));
  console.log('R_DONE '+tot);
 }catch(e){console.log('ERROR '+e.message)}
})();
NODE
node /tmp/job.js
