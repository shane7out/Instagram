#!/bin/bash
# One-shot (2026-12-30): read-only. Influencers section of the LVR database with follower counts.
set +e
cat > /tmp/job.js <<'NODE'

const DB='https://lvr-data-a60c1-default-rtdb.firebaseio.com';
const TK=process.env.LVR_TOKEN?'?auth='+encodeURIComponent(process.env.LVR_TOKEN):'';
(async()=>{
 try{
  const r=await fetch(DB+'/dashboard_infl_crec.json'+TK,{signal:AbortSignal.timeout(60000)});
  const inf=await r.json();
  const vals=Object.values(inf||{}).filter(x=>x&&typeof x==='object').sort((a,b)=>(a.num||0)-(b.num||0));
  vals.forEach(v=>console.log('J '+JSON.stringify({n:v.num,ig:v.ig,name:v.name,f:v.followers,c:v.cat})));
  console.log('J_DONE '+vals.length);
 }catch(e){console.log('ERROR '+e.message)}
})();

NODE
node /tmp/job.js
