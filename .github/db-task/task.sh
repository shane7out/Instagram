#!/bin/bash
# One-shot (2026-12-30): add the food accounts from Antonio Loves Wings' following list that are missing from the LVR database. Add-only, no email or phone.
set +e
cat > /tmp/job.js <<'NODE'

const DB='https://lvr-data-a60c1-default-rtdb.firebaseio.com';
const J={'Content-Type':'application/json'};
const TK=process.env.LVR_TOKEN?'?auth='+encodeURIComponent(process.env.LVR_TOKEN):'';
const MODE='add';
const CAND=[{"h": "sincity.wiseguys", "n": "Wise Guys Italian Favorites"}, {"h": "losgorditoslv_", "n": "Los Gorditos Mexican Food"}, {"h": "not_yo_tacos", "n": "Not Yo Tacos"}, {"h": "vegascph", "n": "Curry Pizza House Las Vegas"}, {"h": "themeatgeekslv", "n": "Las Vegas Meat Geeks LLC"}, {"h": "thesandwichkingslv", "n": "The Sandwich Kings"}, {"h": "ponchostacoslv", "n": "PonchosTacosLV"}, {"h": "bitesofeuropelv", "n": "Bites of Europe Restaurant"}, {"h": "barcodeburgers", "n": "Bar Code Burgers"}, {"h": "greekgyrogrill", "n": "The Greek Gyro"}, {"h": "cheatersfoodtruck", "n": "Cheaters Food Truck"}, {"h": "pastapomolv", "n": "Pasta&Pomo"}, {"h": "wicked_donuts", "n": "Wicked Donuts"}, {"h": "ondemandsushi", "n": "On Demand Sushi Las Vegas"}, {"h": "sammyspastrami", "n": "Sammys Pastrami and Burgers"}, {"h": "808cafelv", "n": "808CAFE"}, {"h": "npizzeria", "n": "Napoli Pizza & Restaurant"}, {"h": "notyotacosfoodtruck", "n": "NOTYOTACOSFOODTRUCK"}, {"h": "winnieandethelslv", "n": "Winnie & Ethel's Downtown Diner"}, {"h": "evelpie", "n": "Evel Pie"}, {"h": "jeremiahsbbq", "n": "Jeremiah's BBQ"}, {"h": "cafecalaveralv", "n": "Cafe Calavera Mexican Coffee"}, {"h": "puffytaco", "n": "Puffy Taco"}, {"h": "chinosburgers_", "n": "Chinos Kitchen"}, {"h": "alvapor_streettacos", "n": "Al Vapor Street Tacos"}, {"h": "slappingoutthebowlfriedrice", "n": "Slapping Out The Bowl Fried Rice"}, {"h": "farsidepizza", "n": "Far Side Pizza"}, {"h": "dutchmandonuts", "n": "Dutchman Donuts"}, {"h": "marrakechlv", "n": "Marrakech Restaurant"}, {"h": "dailysparkcoffee", "n": "Daily Spark Vegas Coffee Roasters"}, {"h": "beachcafelv1", "n": "BeachCafeLV1"}, {"h": "themintlv", "n": "The MINT Tavern Las Vegas"}, {"h": "louisianasmokedsausage", "n": "Louisiana Smoked Sausage"}, {"h": "yukonpizza", "n": "Yukon Pizza"}, {"h": "brotherspizzalv", "n": "Brothers Pizza"}, {"h": "pinches_tacos", "n": "Pinches Tacos"}, {"h": "andpitalasvegas", "n": "And Pita"}, {"h": "the_wilds_taphouse", "n": "The Wilds Taphouse & BBQ"}, {"h": "maxsrestaurantvegas", "n": "Max's Restaurant Las Vegas"}, {"h": "capital.farms", "n": "Capital Farms Meats & Provisions"}, {"h": "rebelkitchenlv", "n": "Rebel KITCHEN LV"}, {"h": "nuked_pizza.png", "n": "GRVFFITI PIZZV"}, {"h": "prowlvegas", "n": "Prowl Cocktail Hideaway"}, {"h": "krungthepthai_cuisine", "n": "KrungThepThai Cuisine"}, {"h": "manilabbqseafood", "n": "Manila BBQ & Seafood Grill"}, {"h": "laokitchenlv", "n": "LAO KITCHEN LAS VEGAS"}, {"h": "cevicheriaeldiamante", "n": "Cevicheria El Diamante"}, {"h": "mibarriolv", "n": "Mi Barrio Kitchen & Cocktails"}, {"h": "munchboxlv", "n": "Munch Box"}, {"h": "blindrhinobar", "n": "The Blind Rhino"}, {"h": "bk_noodle", "n": "Bon Korean Noodle Las Vegas"}, {"h": "tamaleselmandi", "n": "Tamales El Mandi"}, {"h": "nativegrillwings", "n": "Native Grill & Wings"}, {"h": "gurtwings", "n": "Gurt Wings"}, {"h": "dragontigernoodle", "n": "Dragon Tiger Noodle Co"}, {"h": "saffronloungelv", "n": "Saffron Lounge"}, {"h": "cookiesandco.luxe", "n": "Cookies&Co"}, {"h": "tacoslosneri1", "n": "Tacos Los Neri by chef Neri"}, {"h": "buldogis", "n": "Buldogis Las Vegas"}, {"h": "sugarandswirlbakehouse", "n": "Sugar and Swirl Bakehouse"}, {"h": "donutnvlasvegas", "n": "DonutNV Las Vegas"}, {"h": "huevohouse", "n": "Huevo House Cafe"}, {"h": "crazygringobbq", "n": "Crazy Gringo BBQ"}, {"h": "pelicanachickenlv", "n": "Pelicana Las Vegas"}, {"h": "bookiesbrunchnmunch", "n": "Bookies Brunch-N-Munch"}, {"h": "cookiesamorela", "n": "Cookies A'More"}, {"h": "red_rock_pizza", "n": "RED ROCK PIZZA"}, {"h": "beerzombies", "n": "Beer Zombies Las Vegas Brewery"}, {"h": "screamtrucklv", "n": "Scream Truck Las Vegas"}, {"h": "mrniceiceshavedice", "n": "Mr Nice Ice Hawaiian Shave Ice"}, {"h": "cheftaka_teruzushi", "n": "Chef Taka TERUZUSHI"}, {"h": "tonys_gyros702", "n": "Tony's Gyros Greek Cuisine"}, {"h": "windfallcoffeeroasters", "n": "WINDFALL COFFEE ROASTERS"}, {"h": "crazymikes", "n": "crazymikeswings"}, {"h": "mrfriesman_lv", "n": "Mr. Fries Man Las Vegas"}, {"h": "bomdiacoffeee", "n": "bom dia coffee"}, {"h": "juicyburgerss", "n": "JUICY BURGERS"}, {"h": "offthehookbbq", "n": "OFF THE HOOK BBQ"}, {"h": "kudugrills", "n": "KUDU The Open Fire Company"}, {"h": "eat_the_streets_lv", "n": "Eat The Streets LV"}, {"h": "babboitalianeatery", "n": "Babbo Italian Eatery"}, {"h": "suespeggy", "n": "Peggy Sue's 50's Diner"}, {"h": "blue42bar", "n": "Blue42 Restaurant & Bar"}, {"h": "sweetieslv", "n": "SWEETIES LV"}, {"h": "small.town.grill", "n": "Small.Town.Grill"}, {"h": "shepswingsntings", "n": "Shep's Wings N Tings"}, {"h": "happylemonnv", "n": "Las Vegas Boba Happy Lemon"}, {"h": "rtownpizza", "n": "R Town Pizza"}, {"h": "_dogoselviejonlv", "n": "Dogos El Viejon"}, {"h": "hottcakez_oflasvegas", "n": "Hottcakez of Las Vegas"}, {"h": "taptrucklasvegas", "n": "Tap Truck Las Vegas"}, {"h": "bestcateringinlasvegas", "n": "Renaissance Chef"}, {"h": "weinthekitchenfoodtruck", "n": "Chef Moore"}, {"h": "sourqueenbakery", "n": "SourQueen Bakery"}, {"h": "lisciosbakery", "n": "Liscio's Bakery"}, {"h": "rolledoutbakeryus", "n": "Rolled Out Bakery"}, {"h": "dreamssbakery__", "n": "DreamssBakery"}, {"h": "hudlbrewing", "n": "HUDL Brewing"}, {"h": "thecrepecornerlv", "n": "Crepe Corner LV"}];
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
