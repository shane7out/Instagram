#!/bin/bash
# One-shot (2026-12-30): compare Antonio batch 5 food accounts with the LVR database, read-only.
set +e
cat > /tmp/job.js <<'NODE'

const DB='https://lvr-data-a60c1-default-rtdb.firebaseio.com';
const J={'Content-Type':'application/json'};
const TK=process.env.LVR_TOKEN?'?auth='+encodeURIComponent(process.env.LVR_TOKEN):'';
const MODE='check';
const CAND=[{"h": "sweetspot.lv", "n": "Sweet Spot Las Vegas"}, {"h": "blondebeards", "n": "Blonde Beard's"}, {"h": "topsushi_oyster_sahara", "n": "Top Sushi & Oyster Sahara"}, {"h": "teaspoonhendersongv", "n": "Teaspoon Henderson Green Valley"}, {"h": "la.carboneria.del.pollo", "n": "La carboneria del pollo"}, {"h": "phillysteak.lv", "n": "Philly Steak Gyro"}, {"h": "mustangsallysdiner_", "n": "Mustang Sally's Diner"}, {"h": "basil_n_lime", "n": "Basil N Lime Thai Cuisine"}, {"h": "mood_truck702", "n": "MOODTRUCK"}, {"h": "tacos_el_rulas", "n": "TACOS EL RULAS"}, {"h": "thewinkydinkydog", "n": "Winky Dinky Dog"}, {"h": "house_of_gloor", "n": "House of Gloor"}, {"h": "el_mejor_tacos_", "n": "El Mejor Tacos"}, {"h": "sweetsbyshelly_lv", "n": "Sweets by Shelly"}, {"h": "chicken_george_jnr", "n": "Chicken George Jnr"}, {"h": "orangebuffalo", "n": "The Orange Buffalo"}, {"h": "grandmashandbuttercookiesllc", "n": "Grandmas Hand Butter Cookies LLC"}, {"h": "wedgiesbar", "n": "Wedgies Sports Bar"}, {"h": "good_ol__chicken", "n": "Good'ol Chicken"}, {"h": "the_wing_nation", "n": "The Wing Nation"}, {"h": "702hotdogs", "n": "702 Hot Dogs"}, {"h": "aliyahs_kitchen_nsweetzlv", "n": "Aliyah's Kitchen North Las Vegas Sushi & Sweets"}, {"h": "wendysdulcesenchilados", "n": "Wendy's Dulces Enchilados"}, {"h": "yannislasvegas", "n": "Yanni's Greek Grill"}, {"h": "its_da_trap", "n": "ITS ALL GOOD N DA TRAP"}, {"h": "lv.worldofwings", "n": "World of Wings"}, {"h": "anonymouswings", "n": "King Of Wings"}, {"h": "togoslasvegas", "n": "Togo's Las Vegas"}, {"h": "vinnyspizzawings", "n": "Vinny's Pizza & Wings"}, {"h": "junctionbbq", "n": "John Junction BBQ"}, {"h": "crazyamazingwings", "n": "Crazy Amazing Wings"}, {"h": "mariecoffeeco", "n": "Marie Coffee Co"}, {"h": "first_psalm_coffee", "n": "First Psalm Coffee"}, {"h": "alien_wingz", "n": "Alien Wingz Las Vegas"}, {"h": "birria", "n": "BIRRIA.COM"}, {"h": "tacoselhuache", "n": "Tacoselhuache"}, {"h": "milospizzakitchenlv", "n": "Milo's Pizza Kitchen"}, {"h": "kingsplatecooking", "n": "King's Plate BBQ & Hot Sauce"}, {"h": "thehotwingking", "n": "The Hot Wing King"}, {"h": "airwave_coffee_roasters", "n": "Airwave Coffee Roasters"}, {"h": "momokoreanhotdog", "n": "MOMO Chicken & Hotdog"}, {"h": "wingsofangelsc2g", "n": "Wings of Angels Chicken"}, {"h": "silverback_grillers_bbq", "n": "Silverback Grillers BBQ"}, {"h": "bringtheheatsweets", "n": "Bring the Heat Sweets & Mobile"}, {"h": "smokedsoulfoodexperience", "n": "Cookin Wit Bam"}, {"h": "sweetexchangelv", "n": "Sweet Exchange LV"}, {"h": "dotskrazykrispies", "n": "Dot's Krazy Krispies"}, {"h": "losmunchieslv", "n": "Los Munchies"}, {"h": "taquerialamoderna", "n": "La Moderna"}, {"h": "lb_fixins", "n": "LB Fixins"}, {"h": "bayouhotwings", "n": "Bayou Hot Wings"}, {"h": "hktreats_hktreats", "n": "HK TREATS"}, {"h": "burritotyme", "n": "Burrito Tyme"}, {"h": "ninis_bakery_stand", "n": "Nini's Bakery Stand"}, {"h": "vinoaromi", "n": "Vino Aromi"}, {"h": "strongflavorscatering", "n": "StrongFlavors Catering"}, {"h": "shoguntonkatsu", "n": "Shogun Tonkatsu"}, {"h": "spiralpotatolv", "n": "Spiral Potato Las Vegas"}, {"h": "super.mariospizza.lv", "n": "Super Mario's Pizza"}, {"h": "kuxtal.mxc", "n": "KUXTAL"}, {"h": "kangthaivegas", "n": "Kang Thai"}, {"h": "ey3ampizza", "n": "Ey3am Pizza"}, {"h": "vhlvcatering", "n": "VHLV Catering"}, {"h": "antojitos_la_abuela", "n": "Antojitos La Abuela"}, {"h": "paddycakesbakeshop", "n": "Paddycakes Bakeshop"}, {"h": "wingsandacoke", "n": "Wings and a Coke"}, {"h": "sisterdelightsbyaz", "n": "sisterdelightsbyaz"}, {"h": "taquizaslopezlv", "n": "taquizas LopezLV"}, {"h": "effineggaz", "n": "Mr. Effin Egg"}];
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
  if(!r&&n.length>=6){for(const[k,v]of exN){if(k.length>=6&&(k.includes(n)||n.includes(k))){r=v;how='name~';break;}}}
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
   notes:"Added 2026-12-30 from Antonio Loves Wings' following list, at Shane's request. Never contacted."};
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
