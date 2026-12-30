#!/bin/bash
# One-shot (2026-12-30): add the batch 4 food accounts missing from the LVR database. Add-only, no email or phone.
set +e
cat > /tmp/job.js <<'NODE'

const DB='https://lvr-data-a60c1-default-rtdb.firebaseio.com';
const J={'Content-Type':'application/json'};
const TK=process.env.LVR_TOKEN?'?auth='+encodeURIComponent(process.env.LVR_TOKEN):'';
const MODE='add';
const CAND=[{"h": "mobdawgs_lv", "n": "Mob Dawgs LV"}, {"h": "dosprimoswings", "n": "Dos Primos Wings"}, {"h": "nobl_vegas", "n": "Nobl Las Vegas"}, {"h": "greensnproteins", "n": "Greens and Proteins"}, {"h": "bytepizzaandchicken", "n": "Byte Pizza & Chicken"}, {"h": "328grill", "n": "328 Grill"}, {"h": "thehendersoncheeseco", "n": "The Henderson Cheese Co."}, {"h": "papascafecitos", "n": "Papa's Cafecito LV"}, {"h": "hiroba.sushi", "n": "Hiroba Sushi"}, {"h": "andres_candough", "n": "Doughvine Bread"}, {"h": "luxe.cheesecakes", "n": "luxe cheesecakes & desserts"}, {"h": "tacoseltutulv", "n": "Tacos El Tutu"}, {"h": "smokeandfirelv", "n": "Smoke & Fire"}, {"h": "smacknchamoypickles", "n": "Smack N Chamoy Pickles"}, {"h": "jerkgawd", "n": "JerkGawd Las Vegas Jerk Chicken"}, {"h": "lettysraspados_", "n": "Lettys Snack cart"}, {"h": "bakedwithlovelv", "n": "Baked With Love LV"}, {"h": "verasxpizza", "n": "Vera's Pizza"}, {"h": "saucinwings", "n": "Saucin Wings"}, {"h": "bigrickstacos", "n": "Big Rick's Tacos"}, {"h": "chickychickybangbanglv", "n": "Chicky Chicky Bang Bang LV"}, {"h": "martinositaliankitchen", "n": "Martino's Italian Kitchen"}, {"h": "fabos_tacos", "n": "Fabos Tacos"}, {"h": "frostedfrenzy", "n": "Frosted Frenzy Cupcakes"}, {"h": "luckymarysbakingcompany", "n": "Lucky Mary's Baking Company"}, {"h": "hotwings2go", "n": "Wings 2 Go"}, {"h": "babasburgersandbirds", "n": "Baba's Burgers & Birds"}, {"h": "virgilsrealbbq", "n": "Virgil's Real BBQ"}, {"h": "smosh_town", "n": "Smosh Town"}, {"h": "danaskitchenllc", "n": "DANA'S KITCHEN"}, {"h": "lapaleta_lasvegas", "n": "La Paleta LV"}, {"h": "hotline_wings", "n": "Hotline Wings"}, {"h": "rainbow_ice_nv", "n": "Rainbow Ice"}, {"h": "nikosgreekkitchen", "n": "Nikos Greek Kitchen"}, {"h": "charlieschamangos", "n": "Charlies Chamangos"}, {"h": "tapandburger", "n": "Tap & Burger"}, {"h": "frozenparadiselv", "n": "Frozen Paradise"}, {"h": "crossstreetcnb", "n": "Cross Street Chicken & Beer"}, {"h": "bakedbird", "n": "Baked Bird"}, {"h": "yomamastruck", "n": "Yo Mama"}, {"h": "geishamix_lv", "n": "Geisha Mix"}, {"h": "lorellschickenshack", "n": "LoRell's Chicken Shack"}, {"h": "camachostacosyum", "n": "Camacho's Tacos"}, {"h": "fit4lifedesserts", "n": "Fit 4 Life Las Vegas Bakery"}];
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
  const rec={name:c.n,instagram:'@'+c.h,cuisine:'',address:'',phone:'',email:'',owner:'',website:'',
   notes:"Added 2026-12-30 from Antonio Loves Wings' following list, at Shane's request. Never contacted. Address to confirm (profile from the following list)."};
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
