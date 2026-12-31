#!/bin/bash
# One-shot (2026-12-30): add Rebellion Market to the LVR database if it is missing (Shane asked). Add-only, nothing is changed or deleted.
set +e
cat > /tmp/job.js <<'NODE'

const DB='https://lvr-data-a60c1-default-rtdb.firebaseio.com';
const J={'Content-Type':'application/json'};
const TK=process.env.LVR_TOKEN?'?auth='+encodeURIComponent(process.env.LVR_TOKEN):'';
const MODE='add';
const CAND=[{"h":"rebellionmarketlv","n":"Rebellion Market | Sandwich Shop + Deli"}];
async function get(p){const r=await fetch(DB+p+'.json'+TK,{signal:AbortSignal.timeout(60000)});if(!r.ok)throw new Error('GET '+p+' HTTP '+r.status);return r.json();}
async function put(p,b,once){const h=Object.assign({},J);if(once)h['if-match']='null_etag';const r=await fetch(DB+p+'.json'+TK,{method:'PUT',headers:h,body:JSON.stringify(b),signal:AbortSignal.timeout(30000)});return r.status;}
const norm=s=>String(s||'').toLowerCase().replace(/&/g,'and').replace(/['\u2019`]/g,'').replace(/\b(las vegas|vegas|lv|llc|the|restaurant|restaurants|eatery|company|co|and)\b/g,' ').replace(/[^a-z0-9]+/g,'');
const nh=s=>String(s||'').toLowerCase().replace(/^@/,'').replace(/[^a-z0-9._]/g,'').replace(/\/$/,'');
(async()=>{
 let crec,custom,stg,deleted;
 try{crec=await get('/dashboard_crec');custom=await get('/dashboard/customrecords');stg=await get('/dashboard_rest_stg_crec');deleted=await get('/dashboard/deleted');}
 catch(e){console.log('ABORT '+e.message);return;}
 if(!crec||typeof crec!=='object'){console.log('ABORT empty');return;}
 let max=59999;
 const scan=o=>{if(!o||typeof o!=='object')return;for(const[k,v]of Object.entries(o)){if(/^\d+$/.test(k)&&Number(k)>max)max=Number(k);if(v&&typeof v==='object'&&typeof v.num==='number'&&v.num>max)max=v.num;}};
 [crec,custom,stg,deleted].forEach(scan);
 const ex=[crec,custom,stg].flatMap(o=>Object.values(o||{})).filter(r=>r&&typeof r==='object');
 const exH=new Map(),exN=new Map();
 for(const r of ex){const h=nh(r.instagram);if(h)exH.set(h,r);const n=norm(r.name);if(n.length>=4)exN.set(n,r);}
 console.log('records scanned '+ex.length+', max num '+max+', candidates '+CAND.length);
 const found=[],missing=[];
 for(const c of CAND){
  const h=nh(c.h),n=norm(c.n);
  let r=exH.get(h),how='handle';
  if(!r&&n.length>=4){r=exN.get(n);how='name';}
  if(!r&&n.length>=6&&false){for(const[k,v]of exN){if(k.length>=6&&(k.includes(n)||n.includes(k))){r=v;how='name~';break;}}}
  if(r)found.push({h:c.h,n:c.n,how,num:r.num,dbname:r.name,dbig:r.instagram});else missing.push(c);
 }
 console.log('ALREADY IN DB ('+found.length+'):');
 found.forEach(f=>console.log('  '+f.h+' | '+f.n+' -> '+f.how+' #'+f.num+' '+f.dbname+' '+(f.dbig||'')));
 console.log('MISSING ('+missing.length+'):');
 missing.forEach(m=>console.log('  '+m.h+' | '+m.n));
 if(MODE!=='add')return;
 let next=max,added=0;
 for(const c of missing){
  const rec={name:c.n,instagram:'@'+c.h,cuisine:'Sandwich shop and deli (cinnamon rolls, fresh baked bread)',address:'Anthem, Henderson, NV (next to Rebellion Pizza; street address to confirm)',phone:'',email:'',owner:'',website:'rebellionpizzalv.com/market',
   notes:"Added 2026-12-30 at Shane's request from the Instagram profile. Sister business of Rebellion Pizza (@rebellionpizzalv). Open Tuesday to Saturday 10am to 7pm. Not contacted yet."};
  let num=0,s1=0;
  for(let t=0;t<8;t++){next+=1;s1=await put('/dashboard_crec/'+next,Object.assign({num:next},rec),true);if(s1===200){num=next;break;}}
  if(!num){console.log('FAILED '+c.h);continue;}
  const s2=await put('/dashboard/status/'+num,'pending');
  const s3=await put('/dashboard/attempts/'+num,[{email:'',status:'pending',date:null,note:''}]);
  const b=await get('/dashboard_crec/'+num),st=await get('/dashboard/status/'+num),at=await get('/dashboard/attempts/'+num);
  const ok=b&&b.num===num&&b.instagram===rec.instagram&&st==='pending'&&Array.isArray(at)&&at.length===1;
  console.log((ok?'ADDED ':'VERIFY FAILED ')+num+' '+c.h+' | '+c.n+' ('+s1+','+s2+','+s3+')');
  if(ok)added++;
 }
 console.log('TOTAL ADDED '+added+' of '+missing.length);
})().catch(e=>console.log('ERROR '+e.message));

NODE
node /tmp/job.js
