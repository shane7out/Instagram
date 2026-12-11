// DMKT01 (Shane, 2026-12-05): TWO separate DM buttons on every Ads-tab card, each with its OWN record.
//   "DM Las Vegas Restaurants"  = the button that was always there (advDmMap, the sponsorship message). It always uses the Las Vegas Restaurants wording now.
//   "DM Key Technologies"       = new, blue (advKtDmMap, saved in the same Ads record as the new field "ktdm"). It copies the Key Technologies hello,
//                                 opens Instagram, and stamps "Key Tech DM'd <date>". Tap the stamp to undo.
// Sending one never marks, unmarks or hides the other, and the "Need to DM" lists and counts still follow the Las Vegas Restaurants stamp only.
// Owner view only (friends and the co-editor see no Key Technologies button and never write ktdm). Marker-fenced and idempotent. Changes no PIN, no rule, no existing data:
// the new field "ktdm" starts empty. Run AFTER patch-dashboard-ads.js. usage: node patch-dashboard-dmkt.js index.html
const fs = require('fs');
const file = process.argv[2];
if (!file) { console.error('usage: node patch-dashboard-dmkt.js index.html'); process.exit(1); }
let s = fs.readFileSync(file, 'utf8');
if (/DMKT01/.test(s)) { console.log('DMKT01 already present, skipping'); process.exit(0); }
function once(label, from, to) {
  const i = s.indexOf(from);
  if (i < 0) { console.error('DMKT01: could not find the place for "' + label + '" - nothing changed'); process.exit(1); }
  s = s.slice(0, i) + to + s.slice(i + from.length);
}
// 1) the new map
once('map', 'var advDmMap = {};', 'var advDmMap = {}; var advKtDmMap = {}, _advKtPending = {}; /* DMKT01 */');
// 2) saved with the Ads record (owner only: the co-editor never writes it)
once('payload', "    dm: advDmMap,\n    badig: advBadIGMap,", "    dm: advDmMap,\n    ktdm: advKtDmMap,\n    badig: advBadIGMap,");
once('co-editor', '    delete payload.dm;', '    delete payload.dm; delete payload.ktdm;');
// 3) loaded with it (a just-stamped one is kept for a minute so a slow cloud answer cannot erase it)
once('load', "{advDmMap=rec.dm||{}; if(typeof _advDmPending", "{advKtDmMap=rec.ktdm||{}; for(var _kpn in _advKtPending){var _kpe=_advKtPending[_kpn];if(!_kpe||Date.now()-_kpe.t>60000||advKtDmMap[_kpn]){delete _advKtPending[_kpn];}else{advKtDmMap[_kpn]=_kpe.v;}} advDmMap=rec.dm||{}; if(typeof _advDmPending");
// 4) the Las Vegas Restaurants button always speaks Las Vegas Restaurants, whatever the Ads-tab toggle says (the toggle now only picks the email wording)
const a = s.indexOf('function advOpenDM(num){');
if (a < 0) { console.error('DMKT01: advOpenDM not found - nothing changed'); process.exit(1); }
const b = s.indexOf('\nfunction ', a + 10);
let fn = s.slice(a, b);
fn = fn.replace(/_advDMText\(([^)]*)\)/g, "(window._advDMTextFor?_advDMTextFor('lvr',$1):_advDMText($1))");
s = s.slice(0, a) + fn + s.slice(b);
// 5) the new button and its two functions
once('functions', 'function advOpenDM(num){', `/* DMKT01: Key Technologies DM, its own stamp */
function _advKtStamp(iso){var _d=new Date(iso);return (_d.getMonth()+1)+'/'+_d.getDate()+'/'+_d.getFullYear().toString().slice(2)+' '+_d.toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit',timeZone:'America/Los_Angeles'});}
function _advKtBtn(num){
  if((typeof isFriend!=='undefined'&&isFriend)||(typeof _coEditor!=='undefined'&&_coEditor))return '';
  var d=advKtDmMap[num];
  if(d&&d!=='pending')return '<button class="btn btn-dm marked btn-ktdm" style="background:#0277BD;font-size:13px;padding:8px 13px;" onclick="advUnmarkKtDM('+num+')" title="Tap to undo">Key Tech DM\\'d '+_advKtStamp(d)+'</button>';
  return '<button class="btn btn-ktdm" style="background:#0277BD;font-size:13px;padding:8px 13px;" onclick="advOpenKtDM('+num+')">DM Key Technologies</button>';
}
function advOpenKtDM(num){
  if((typeof isFriend!=='undefined'&&isFriend)||(typeof _coEditor!=='undefined'&&_coEditor))return;
  var a=_advGetA(num);if(!a)return;
  var ig=advIGOverrideMap[num]!==undefined?advIGOverrideMap[num]:(a.ig||'');
  if(!ig){ if(confirm('No Instagram handle on file. Add one now?'))advOpenEditIG(num); return; }
  if(advBadIGMap[num]){alert('Bad IG flagged - fix the handle first');return;}
  var handle=ig.replace(/^@/,'').trim();
  var name=advNameOverrideMap[num]||a.name;
  var msg=(window._advDMTextFor?window._advDMTextFor('kt',name):('Hello '+name+',\\n\\nI am reaching out from KeyTechnologies.si, a Las Vegas company that builds custom software for businesses.\\n\\nImagine less of your week going to routine tasks and more of it going to growth. We use AI/SI tools and LLMs to design software around the way your business already works. These are tools, and a person always reviews what matters.\\n\\nWhat we build:\\n• AI assistants that answer customer questions\\n• Custom CRMs and lead tracking to keep every inquiry organized\\n• Websites and apps shaped around your business\\n• Booking, email and review automation\\n• Dashboards that show you what is working\\n\\nNot sure where to begin? Tell me the one task that takes the most time in your week, and we will start there. One small tool or a full system, we would be glad to hear what you have in mind.\\n\\nI am looking forward to talking with you.\\n\\nSincerely,\\nShane Christensen\\nKeyTechnologies.si\\n(702) 430-2150'));
  try{ navigator.clipboard.writeText(msg); }catch(e){}
  if(!advKtDmMap[num]||advKtDmMap[num]==='pending'){
    advKtDmMap[num]=new Date().toISOString();
    _advKtPending[num]={v:advKtDmMap[num],t:Date.now()};
    if(typeof advFbSave==='function')advFbSave();
  }
  if(typeof _advRefreshCard==='function')_advRefreshCard(num);
  window.open('https://ig.me/m/'+encodeURIComponent(handle),'_blank');
  if(typeof showDMToast==='function')showDMToast("Key Technologies DM stamped (the Las Vegas Restaurants stamp is untouched)");
}
function advUnmarkKtDM(num){
  delete advKtDmMap[num]; delete _advKtPending[num];
  if(typeof advFbSave==='function')advFbSave();
  if(typeof _advRefreshCard==='function')_advRefreshCard(num);
}
function advOpenDM(num){`);
// 6) the buttons on the owner card: clearer names, and the new one right after
once('lvr-marked', "btns+='<button class=\"btn btn-dm marked\" style=\"font-size:13px;padding:8px 13px;\" onclick=\"advUnmarkDM('+a.num+')\">DM\\'d '+_ds+'</button>';}", "btns+='<button class=\"btn btn-dm marked\" style=\"font-size:13px;padding:8px 13px;\" onclick=\"advUnmarkDM('+a.num+')\">LV Restaurants DM\\'d '+_ds+'</button>';}");
once('lvr-open', "onclick=\"advOpenDM('+a.num+')\">DM</button>';}\n", "onclick=\"advOpenDM('+a.num+')\">DM Las Vegas Restaurants</button>';}\n  btns+=_advKtBtn(a.num); /* DMKT01 */\n");
// 7) the refresh of the Las Vegas Restaurants button after DM'ing keeps its new name
s = s.replace("btn.textContent=\"DM'd \"+_ds;", "btn.textContent=\"LV Restaurants DM'd \"+_ds;");
fs.writeFileSync(file, s);
console.log('DMKT01 applied (two separate DM buttons: Las Vegas Restaurants and Key Technologies, each with its own stamp)');
