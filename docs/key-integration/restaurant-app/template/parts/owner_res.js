/* RESERVATIONS on the owner screen (demo: saved on this device with the guest's app). */
var RES={{json:reservations}},WL={{json:waitlist}},LOCN={{json:loc_names}},TZ={{json:timezone}},DN=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],MS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function p2(n){return (n<10?'0':'')+n}
function ymdTZ(){var o={};new Intl.DateTimeFormat('en-US',{timeZone:TZ,year:'numeric',month:'numeric',day:'numeric'}).formatToParts(new Date()).forEach(function(x){o[x.type]=x.value});return o.year+'-'+p2(+o.month)+'-'+p2(+o.day)}
function addD(s,n){var p=s.split('-'),t=new Date(Date.UTC(+p[0],+p[1]-1,+p[2]+n));return t.getUTCFullYear()+'-'+p2(t.getUTCMonth()+1)+'-'+p2(t.getUTCDate())}
function dowOf(s){var p=s.split('-');return new Date(Date.UTC(+p[0],+p[1]-1,+p[2])).getUTCDay()}
function t12(hm){var p=hm.split(':'),h=(+p[0])%24,m=+p[1];return (h%12||12)+':'+p2(m)+' '+(h<12?'AM':'PM')}
function dayName(s,t0){var d=DN[dowOf(s)]+', '+MS[+s.slice(5,7)-1]+' '+(+s.slice(8));return s===t0?'Today \u00b7 '+d:s===addD(t0,1)?'Tomorrow \u00b7 '+d:d}
function setRes(id,st){var o=ost();(o.reservations||[]).forEach(function(r){if(r.id===id){r.status=st;r.decidedAt=Date.now();if(st==='arrived')r.arrivedAt=Date.now();if(st==='seated')r.seatedAt=Date.now();r.by=st==='booked'?'':'owner'}});osv(o);draw()}
function fmtPh(p){var dg=String(p||'').replace(/\D/g,'').slice(-10);return dg.length===10?'('+dg.slice(0,3)+') '+dg.slice(3,6)+'-'+dg.slice(6):(p||'')}
function setWait(id,st){var o=ost();(o.waitlist||[]).forEach(function(w){if(w.id===id){w.status=st;w.decidedAt=Date.now();if(st==='ready')w.readyAt=Date.now();w.by2=st==='waiting'?'':'owner'}});osv(o);draw()}
function estW(ahead){var e=WL.baseMinutes+ahead*WL.minutesPerParty,lo=Math.max(5,Math.round((e-5)/5)*5),hi=Math.max(lo+5,Math.round((e+5)/5)*5);return lo+' to '+hi+' minutes'}
function drawWait(V){var o=ost(),w=(o.waitlist||[]).filter(function(x){return x.status==='waiting'||x.status==='ready'}).sort(function(a,b){return a.at-b.at});
 V.appendChild(el('div','dh','Waitlist now'));
 var f=el('div','card'),r1=el('div','row');var nm=el('input');nm.placeholder='Name';nm.maxLength=40;nm.setAttribute('aria-label','Walk-in name');nm.style.width='100%';var ps=el('select');ps.setAttribute('aria-label','Party size');for(var n=1;n<=WL.maxParty;n++){var op=el('option',null,n+(n===1?' person':' people'));op.value=String(n);if(n===2)op.selected=true;ps.appendChild(op)}
 var ph=el('input');ph.placeholder='Phone (optional)';ph.type='tel';ph.maxLength=20;ph.setAttribute('aria-label','Phone, optional');ph.style.width='100%';
 var ls=null,ids=Object.keys(LOCN);if(ids.length>1){ls=el('select');ls.setAttribute('aria-label','Location');ids.forEach(function(k){var op=el('option',null,LOCN[k]);op.value=k;ls.appendChild(op)})}
 f.appendChild(el('h3',null,'Add a walk-in'));var g=el('div','wi');g.appendChild(nm);g.appendChild(ph);g.appendChild(ps);if(ls)g.appendChild(ls);f.appendChild(g);
 var add=el('button','btn','Add to the waitlist');add.type='button';add.addEventListener('click',function(){var name=nm.value.trim();if(!name){nm.focus();return}var oo=ost();oo.waitlist=oo.waitlist||[];var loc=ls?ls.value:ids[0]||'';var ahead=oo.waitlist.filter(function(x){return x.status==='waiting'&&x.loc===loc}).length;oo.waitlist.push({id:'W'+Date.now().toString(36),loc:loc,name:name.slice(0,40),ph:ph.value.trim().slice(0,20),party:+ps.value,textOk:false,status:'waiting',by:'owner',at:Date.now(),quoted:estW(ahead)});osv(oo);draw()});f.appendChild(add);V.appendChild(f);
 if(!w.length){V.appendChild(el('div','card empty','No one is waiting. Guests who join in the app, and walk-ins you add here, show in order.'))}
 var posBy={};
 w.forEach(function(x){var c=el('div','card res wl'+(x.status==='ready'?' rdy':'')),h=el('div','rh');var k=x.loc;posBy[k]=(x.status==='waiting'?(posBy[k]||0)+1:posBy[k]||0);h.appendChild(el('b',null,x.status==='ready'?'Ready':'#'+posBy[k]));h.appendChild(el('span',null,x.party+(x.party===1?' person':' people')));c.appendChild(h);c.appendChild(el('div','rn',x.name));
  if(x.ph){var a=el('a','rp',fmtPh(x.ph));a.href='tel:'+x.ph.replace(/[^\d+]/g,'');c.appendChild(a)}
  var bits=['waiting '+ago(x.at).replace(' ago','')];if(Object.keys(LOCN).length>1&&LOCN[x.loc])bits.push(LOCN[x.loc]);if(x.quoted)bits.push('quoted '+x.quoted);bits.push(x.by==='owner'?'added by staff':'joined in the app');c.appendChild(el('div','muted',bits.join(' \u00b7 ')));
  if(x.textOk)c.appendChild(el('div','note2','Asked for a text when the table is ready. (Texting is not switched on in this demo.)'));
  if(x.status==='ready')c.appendChild(el('div','pill','Table is ready. Held '+WL.holdMinutes+' minutes.'));
  var row=el('div','row');function b(t,s){var y=el('button','btn alt',t);y.type='button';y.addEventListener('click',function(){setWait(x.id,s)});row.appendChild(y)}
  if(x.status==='waiting'){b('Table ready','ready');b('Seated','seated');b('No show','noshow');b('Remove','removed')}else{b('Seated','seated');b('No show','noshow');b('Back to waiting','waiting')}c.appendChild(row);V.appendChild(c)})}
var HFQ='',HFOLD=false;
function drawFind(V,t0){var o=ost(),c=el('div','card');c.appendChild(el('h3',null,'Check a guest in'));c.appendChild(el('p','muted','Type a name, phone number or booking code. Tap Arrived when they reach the host stand.'));var i=el('input');i.type='search';i.id='hostFind';i.placeholder='Name, phone or code';i.maxLength=30;i.setAttribute('aria-label','Find a guest');i.style.width='100%';i.value=HFQ;c.appendChild(i);var out=el('div');out.id='hostOut';c.appendChild(out);V.appendChild(c);
 function list(){out.textContent='';var q=HFQ.trim().toLowerCase(),dq=q.replace(/\D/g,'');if(q.length<2)return;var hit=(o.reservations||[]).filter(function(r){return r.date===t0&&(r.status==='booked'||r.status==='arrived')&&(r.name.toLowerCase().indexOf(q)>-1||(dq.length>=3&&String(r.ph||'').replace(/\D/g,'').indexOf(dq)>-1)||String(r.code)===q)}).slice(0,5);
  if(!hit.length){out.appendChild(el('p','muted','No booking today matches that.'));return}
  hit.forEach(function(r){var row=el('div','hrow'),t=el('div');t.appendChild(el('b',null,r.name));t.appendChild(el('div','muted',t12(r.time)+' \u00b7 '+r.party+(r.party===1?' person':' people')+(r.status==='arrived'?' \u00b7 arrived':'')));row.appendChild(t);var b=el('button','btn',r.status==='arrived'?'Seat them':'Arrived');b.type='button';b.addEventListener('click',function(){HFQ='';setRes(r.id,r.status==='arrived'?'seated':'arrived')});row.appendChild(b);out.appendChild(row)})}
 i.addEventListener('input',function(){HFQ=i.value;list()});list();if(HFOLD){try{i.focus();i.setSelectionRange(i.value.length,i.value.length)}catch(e){}}i.addEventListener('focus',function(){HFOLD=true});i.addEventListener('blur',function(){HFOLD=false})}
function drawTables(){var V=$('v5');V.textContent='';var o=ost(),all=(o.reservations||[]).slice(),t0=ymdTZ(),act=function(r){return r.status==='booked'||r.status==='arrived'||r.status==='seated'};
 var td=all.filter(function(r){return r.date===t0&&act(r)}),guests=td.reduce(function(a,r){return a+r.party},0),wl=(o.waitlist||[]).filter(function(x){return x.status==='waiting'||x.status==='ready'});
 var nb=$('n5'),waiting=td.filter(function(r){return r.status==='booked'||r.status==='arrived'}).length+wl.length;if(nb){nb.textContent=String(waiting);nb.classList.toggle('hide',!waiting)}
 var st=[];if(RES){st.push([td.length,'Tables today']);st.push([guests,'Guests today']);st.push([all.filter(function(r){return r.date>t0&&r.status==='booked'}).length,'Coming up'])}if(WL){st.push([wl.length,'Waiting now'])}
 var g=el('div','stats');st.forEach(function(x){var s=el('div','stat');s.appendChild(el('b',null,String(x[0])));s.appendChild(el('span',null,x[1]));g.appendChild(s)});V.appendChild(g);
 if(RES)drawFind(V,t0);
 if(WL)drawWait(V);
 if(!RES)return;
 if(!all.length){V.appendChild(el('div','dh','Reservations'));V.appendChild(el('div','card empty','No tables booked yet. When a guest reserves in the app, it shows here.'));return}
 V.appendChild(el('div','dh','Reservations'));
 var up=all.filter(function(r){return r.date>=t0}).sort(function(a,b){return (a.date+a.time)<(b.date+b.time)?-1:1}),past=all.filter(function(r){return r.date<t0}).sort(function(a,b){return (a.date+a.time)<(b.date+b.time)?1:-1}).slice(0,10),last='';
 function card(r){var c=el('div','card res'+(act(r)?'':' off')),h=el('div','rh');h.appendChild(el('b',null,t12(r.time)));h.appendChild(el('span',null,r.party+(r.party===1?' person':' people')));c.appendChild(h);c.appendChild(el('div','rn',r.name));
  var ph=el('a','rp',fmtPh(r.ph));ph.href='tel:'+r.ph.replace(/[^\d+]/g,'');c.appendChild(ph);
  var bits=[];if(Object.keys(LOCN).length>1&&LOCN[r.loc])bits.push(LOCN[r.loc]);bits.push('code '+r.code);c.appendChild(el('div','muted',bits.join(' \u00b7 ')));if(r.note)c.appendChild(el('div','note2','\u201c'+r.note+'\u201d'));
  var lab={booked:'Booked',arrived:'Arrived',seated:'Seated',noshow:'No show',cancelled:'Cancelled'+(r.by==='guest'?' by the guest':'')}[r.status]||r.status;var st=el('div','pill',lab);st.style.color=r.status==='booked'||r.status==='arrived'||r.status==='seated'?'#0f5d34':'#44574b';c.appendChild(st);
  var row=el('div','row');function b(t,s){var x=el('button','btn alt',t);x.type='button';x.addEventListener('click',function(){setRes(r.id,s)});row.appendChild(x)}
  if(r.status==='booked'){b('Arrived','arrived');b('Seated','seated');b('No show','noshow');b('Cancel','cancelled')}else if(r.status==='arrived'){b('Seated','seated');b('No show','noshow');b('Back to booked','booked')}else{b('Put back to booked','booked')}c.appendChild(row);return c}
 up.forEach(function(r){if(r.date!==last){last=r.date;V.appendChild(el('div','dh',dayName(r.date,t0)))}V.appendChild(card(r))});
 if(past.length){V.appendChild(el('div','dh','Earlier'));past.forEach(function(r){V.appendChild(card(r))})}}
function seedWait(o,now){o.waitlist=o.waitlist||[];var L=Object.keys(LOCN)[0]||'';[['Jo','5550100201',2,true],['Max','5550100202',5,false],['Ana','',3,false]].forEach(function(x,i){var id='swl'+i;if(o.waitlist.some(function(w){return w.id===id}))return;o.waitlist.push({id:id,loc:L,name:x[0],ph:x[1],party:x[2],textOk:x[3],status:'waiting',by:i===2?'owner':'guest',at:now-(25-i*8)*60000,quoted:estW(i)})})}
function seedTables(o,now){if(WL)seedWait(o,now);if(!RES)return;var t0=ymdTZ(),L=Object.keys(LOCN)[0]||'',base=[['Dana','5550100111',4,'18:30','Birthday'],['Chris','5550100122',2,'19:00',''],['Pat','5550100133',6,'20:00','High chair please'],['Sam','5550100144',3,'12:30','']];o.reservations=o.reservations||[];
 base.forEach(function(x,i){var id='sres'+i;if(o.reservations.some(function(r){return r.id===id}))return;o.reservations.push({id:id,code:String(2000+i*111),loc:L,date:i<3?(i===2?addD(t0,1):t0):addD(t0,2),time:x[3],party:x[2],name:x[0],ph:x[1],note:x[4],status:'booked',by:'guest',at:now-i*600000})})}
