#!/bin/bash
# One-shot (2026-12-30): read-only. List the Influencers section of the LVR database (dashboard_infl_crec).
set +e
cat > /tmp/job.js <<'NODE'

const DB='https://lvr-data-a60c1-default-rtdb.firebaseio.com';
const TK=process.env.LVR_TOKEN?'?auth='+encodeURIComponent(process.env.LVR_TOKEN):'';
async function get(p){const r=await fetch(DB+p+'.json'+TK,{signal:AbortSignal.timeout(60000)});if(!r.ok)throw new Error('GET '+p+' HTTP '+r.status);return r.json();}
(async()=>{
 try{
  const inf=await get('/dashboard_infl_crec');
  const vals=Object.values(inf||{}).filter(x=>x&&typeof x==='object');
  console.log('INFL RECORDS '+vals.length);
  const keys=new Set();vals.forEach(v=>Object.keys(v).forEach(k=>keys.add(k)));console.log('FIELDS '+[...keys].join(','));
  vals.sort((a,b)=>(a.num||0)-(b.num||0)).forEach(v=>console.log('ROW '+[v.num,v.ig||v.instagram||'',v.name||'',v.cat||'',String(v.notes||'').replace(/\s+/g,' ').slice(0,70)].join(' | ')));
  const st=await get('/dashboard/status').catch(()=>null);
  if(st){const c={};vals.forEach(v=>{const s=st[v.num]||'none';c[s]=(c[s]||0)+1});console.log('STATUS '+JSON.stringify(c))}
 }catch(e){console.log('ERROR '+e.message)}
})();

NODE
node /tmp/job.js
