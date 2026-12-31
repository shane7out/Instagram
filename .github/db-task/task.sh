#!/bin/bash
# One-shot (2026-12-31): read-only. Reads the report the hotels and law firms Mac step sent to /_debug/hotelslaw (no private data in it).
set +e
cat > /tmp/job.js <<'NODE'
const DB='https://lvr-data-a60c1-default-rtdb.firebaseio.com';
const TK=process.env.LVR_TOKEN?'?auth='+encodeURIComponent(process.env.LVR_TOKEN):'';
(async()=>{
 try{
  const r=await fetch(DB+'/_debug/hotelslaw.json'+TK,{signal:AbortSignal.timeout(60000)});
  console.log('STATUS '+r.status);
  const t=await r.text();
  console.log('REPORT_BEGIN');console.log(t.slice(0,4000).replace(/\\n/g,'\n'));console.log('REPORT_END');
 }catch(e){console.log('ERROR '+e.message)}
})();
NODE
node /tmp/job.js
