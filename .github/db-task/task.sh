#!/bin/bash
# One-shot (2026-12-30): read-only. List the influencers Shane deleted (delete marks in ig_viewers).
set +e
cat > /tmp/job.js <<'NODE'

const DB='https://lvr-data-a60c1-default-rtdb.firebaseio.com';
const TK=process.env.LVR_TOKEN?'?auth='+encodeURIComponent(process.env.LVR_TOKEN):'';
const WL=new Set(["702contentcollabs", "adventures_in_lasvegas", "ak.lv.foodie", "allaboutvegas_", "alwayssunnyinvegas", "amandaontap", "andythenguyen", "annewright.official", "antonio_loves_wings", "baileyzeats", "bambastic", "bestoflasvegas702", "big_lv_foodie", "bigbitesvegas", "bitesinvegas", "bobbyg.eats", "bookmarklasvegas", "brandonfromvegas", "cecilsreview", "ceefoodvegas", "danajusttries", "ddoesvegas", "dear_bob_cx", "demetriaobilor", "detdetdaily", "dinnertimelasvegas", "dongkyuverymuch", "doseofvegas", "eat702lv", "eatplaylovevegas", "eatsensei", "eatwithvaughn", "edeatsvegas", "everyday_lasvegas", "explorevegas1", "fantazticfood", "foodiedhillon", "foodiemomey", "foodieonthestrip", "foodievegas", "fun.sizer", "giselliii93", "happytummyvegas", "hellenapadilla", "hendersonfoodie", "herpassionmedia", "heybigheadshow", "holagato", "hookedlv", "howlocalsvegas", "iamsierrared", "ifindfood", "immarcomurillo", "its.veliaa", "itsdaniel.leo", "jayteetakesabite", "jaytheruler", "jbpublicrelations", "jesteeicedtea", "joking_with_chris", "julzkimmm", "keytomyheartofficial", "las.vegas.lifestyle", "las_vegastravel", "lasbucketlist", "lasvegasblogger", "lasvegascontentcreator", "lasvegascreators", "lasvegasfill", "lasvegasfillpodcast", "lasvegasfood", "lasvegasfooddiary", "lasvegasfoodiemama", "lasvegasfoodievibes", "lasvegasfoodporn", "lasvegashungry", "lasvegaslaandi", "lasvegaslifestyle", "lasvegaslocally", "lasvegasmoms", "lasvegasreview", "lasvegasriggs", "latelywithmarie", "lipsmackingfoodie", "lisafoodiebff", "local.livin", "loveriess1", "lveats", "lvfooddude", "lvfoodgoddess", "lvfoodiegang", "lvfoodyfamily", "lvmarketing_mami", "lydia.in.vegas", "mckay.approved", "melissa_rittenhouse", "miriyumm.eats", "misohungry_vegas", "missycoco", "nadiainvegas", "nauman_eatz", "ninser_the_foodie", "nothingtodolv", "nothingtodolveats", "ohsnapsfood", "onthestrip_lv", "ourvegasfam", "raisedinvegas", "realvegaslocals", "richiezbites", "richoff_food", "romarealica", "ronijhone", "ryanpineda", "ryusauce", "sauceyscreatorclub", "sauceytv_", "sauceyvegas", "searedvegas", "seema.eats", "shalyssaseatz", "sin_city_secrets", "sincityfoodies", "sincitytv702", "snackin_with_chris", "socialsami", "sophiafoodphan", "ssandraj85", "swetta24", "takeoutwithtuck", "talkandchewpodcast", "tallzz_", "taniaeats__702", "taysfoodtour", "thatc0mpt0nf00die", "thatssovegas", "thehungrylilmonkey", "thelasvegasfoodie", "thinblue702", "travelcindy_1", "uygooeylife", "vegas", "vegas.revealed", "vegas_eats_702", "vegas_foodie", "vegas_foodie_girl", "vegasadventuresandbeyond", "vegasbrunchboys", "vegasbyhelena", "vegasbythebite", "vegascirclepodcast", "vegascontentcollabs", "vegasdining", "vegaseatthis", "vegasfamilyguide", "vegasfoodandwine", "vegasfoodblog", "vegasfoodie", "vegasfoodiebooziemom", "vegasfoodislife", "vegasfoodqueen", "vegashypemedia", "vegasloveee", "vegasmunch", "vegasmusttry", "vegasnavigator", "vegasstarfish", "vegastravelgirl", "vegasvoicespodcast", "vgslocal", "wetastevegas_", "whatsunique", "wherevegaseats", "wickedpr", "yourdailydoseofdawn", "yourvegastravelgirl", "zoiesfoodjournal"]);
(async()=>{
 try{
  const r=await fetch(DB+'/ig_viewers.json'+TK,{signal:AbortSignal.timeout(60000)});
  console.log('READ ig_viewers HTTP '+r.status);
  if(!r.ok)return;
  const j=await r.json()||{};
  const keys=Object.keys(j);const del=keys.filter(k=>j[k]&&j[k].t==='d');
  console.log('records '+keys.length+', delete marks '+del.length);
  const hs=del.map(k=>k.replace(/,/g,'.').toLowerCase());
  const infl=hs.filter(h=>WL.has(h));
  console.log('DELETED INFLUENCERS ('+infl.length+'): '+infl.join(' '));
 }catch(e){console.log('ERROR '+e.message)}
})();

NODE
node /tmp/job.js
