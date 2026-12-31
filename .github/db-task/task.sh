#!/bin/bash
# One-shot (2026-12-31): Shane asked to fill the address and website of the existing LVR record #50278 (Teriyaki Madness). Only fills fields that are empty; never overwrites.
set +e
cat > /tmp/job.js <<'NODE'
const DB='https://lvr-data-a60c1-default-rtdb.firebaseio.com';
const TK=process.env.LVR_TOKEN?'?auth='+encodeURIComponent(process.env.LVR_TOKEN):'';
const J={'Content-Type':'application/json'};
(async()=>{
 try{
  let path=null,rec=null;
  for(const base of ['/dashboard_crec','/dashboard/customrecords']){
   const r=await fetch(DB+base+'.json'+TK,{signal:AbortSignal.timeout(90000)});
   if(!r.ok){console.log('GET '+base+' '+r.status);continue}
   const o=await r.json();
   for(const [k,v] of Object.entries(o||{})){if(v&&typeof v==='object'&&(v.num===50278||k==='50278')){path=base+'/'+k;rec=v;break}}
   if(rec)break;
  }
  if(!rec){console.log('NOT FOUND');return}
  console.log('FOUND '+path+' BEFORE '+JSON.stringify(rec));
  const patch={};
  if(!String(rec.address||'').trim())patch.address='725 W Craig Rd, North Las Vegas, NV 89032';
  if(!String(rec.website||'').trim())patch.website='teriyakimadness.com';
  if(!Object.keys(patch).length){console.log('NOTHING TO FILL');return}
  const s=await fetch(DB+path+'.json'+TK,{method:'PATCH',headers:J,body:JSON.stringify(patch),signal:AbortSignal.timeout(30000)});
  console.log('PATCH '+s.status);
  const a=await (await fetch(DB+path+'.json'+TK)).json();
  console.log('AFTER '+JSON.stringify(a));
 }catch(e){console.log('ERROR '+e.message)}
})();
NODE
node /tmp/job.js
