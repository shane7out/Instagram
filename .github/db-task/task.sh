#!/bin/bash
# One-shot (2026-12-30): read-only. Addresses of the hot list restaurants, for the hot list map.
set +e
cat > /tmp/job.js <<'NODE'
const DB='https://lvr-data-a60c1-default-rtdb.firebaseio.com';
const TK=process.env.LVR_TOKEN?'?auth='+encodeURIComponent(process.env.LVR_TOKEN):'';
const H=['amysburgerslasvegas','honeylushlv','camachostacosyum','lalunateadessertbar','bronzecafe','marsiglianos','cafehollywoodus','1stclasslasvegas','8108lasvegas','letstaco_','el_barbas_hotdogs_lasvegas','horizonshinecoffee'];
const NM=['amy','honey lush','camacho','la luna','bronze','marsigliano','hollywood','1st class','hatoya','taco stand','el barba','horizon shine'];
const nh=s=>String(s||'').toLowerCase().replace(/^@/,'').replace(/[^a-z0-9._]/g,'');
(async()=>{
 try{
  for(const p of ['/dashboard_crec','/dashboard/customrecords','/dashboard_rest_stg_crec']){
   const r=await fetch(DB+p+'.json'+TK,{signal:AbortSignal.timeout(60000)});const o=await r.json();
   Object.values(o||{}).filter(x=>x&&typeof x==='object').forEach(v=>{const h=nh(v.instagram),n=String(v.name||'').toLowerCase();let hit=H.indexOf(h)>=0;if(!hit)NM.forEach((k,i)=>{if(n.includes(k))hit=true});if(hit)console.log('J '+p+' '+JSON.stringify({num:v.num,name:v.name,ig:v.instagram,addr:v.address}))});
  }
  console.log('J_DONE');
 }catch(e){console.log('ERROR '+e.message)}
})();
NODE
node /tmp/job.js
