/* RESERVATIONS on the owner screen (demo: saved on this device with the guest's app). */
var RES={{json:reservations}},LOCN={{json:loc_names}},TZ={{json:timezone}},DN=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],MS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function p2(n){return (n<10?'0':'')+n}
function ymdTZ(){var o={};new Intl.DateTimeFormat('en-US',{timeZone:TZ,year:'numeric',month:'numeric',day:'numeric'}).formatToParts(new Date()).forEach(function(x){o[x.type]=x.value});return o.year+'-'+p2(+o.month)+'-'+p2(+o.day)}
function addD(s,n){var p=s.split('-'),t=new Date(Date.UTC(+p[0],+p[1]-1,+p[2]+n));return t.getUTCFullYear()+'-'+p2(t.getUTCMonth()+1)+'-'+p2(t.getUTCDate())}
function dowOf(s){var p=s.split('-');return new Date(Date.UTC(+p[0],+p[1]-1,+p[2])).getUTCDay()}
function t12(hm){var p=hm.split(':'),h=(+p[0])%24,m=+p[1];return (h%12||12)+':'+p2(m)+' '+(h<12?'AM':'PM')}
function dayName(s,t0){var d=DN[dowOf(s)]+', '+MS[+s.slice(5,7)-1]+' '+(+s.slice(8));return s===t0?'Today \u00b7 '+d:s===addD(t0,1)?'Tomorrow \u00b7 '+d:d}
function setRes(id,st){var o=ost();(o.reservations||[]).forEach(function(r){if(r.id===id){r.status=st;r.decidedAt=Date.now();r.by=st==='booked'?'':'owner'}});osv(o);draw()}
function drawTables(){var V=$('v5');V.textContent='';var o=ost(),all=(o.reservations||[]).slice(),t0=ymdTZ(),act=function(r){return r.status==='booked'||r.status==='seated'};
 var td=all.filter(function(r){return r.date===t0&&act(r)}),guests=td.reduce(function(a,r){return a+r.party},0);
 var nb=$('n5'),waiting=td.filter(function(r){return r.status==='booked'}).length;if(nb){nb.textContent=String(waiting);nb.classList.toggle('hide',!waiting)}
 var g=el('div','stats');[[td.length,'Tables today'],[guests,'Guests today'],[all.filter(function(r){return r.date>t0&&r.status==='booked'}).length,'Coming up']].forEach(function(x){var s=el('div','stat');s.appendChild(el('b',null,String(x[0])));s.appendChild(el('span',null,x[1]));g.appendChild(s)});V.appendChild(g);
 if(!all.length){V.appendChild(el('div','card empty','No tables booked yet. When a guest reserves in the app, it shows here.'));return}
 var up=all.filter(function(r){return r.date>=t0}).sort(function(a,b){return (a.date+a.time)<(b.date+b.time)?-1:1}),past=all.filter(function(r){return r.date<t0}).sort(function(a,b){return (a.date+a.time)<(b.date+b.time)?1:-1}).slice(0,10),last='';
 function card(r){var c=el('div','card res'+(act(r)?'':' off')),h=el('div','rh');h.appendChild(el('b',null,t12(r.time)));h.appendChild(el('span',null,r.party+(r.party===1?' person':' people')));c.appendChild(h);c.appendChild(el('div','rn',r.name));
  var dg=r.ph.replace(/\D/g,'').slice(-10),ph=el('a','rp',dg.length===10?'('+dg.slice(0,3)+') '+dg.slice(3,6)+'-'+dg.slice(6):r.ph);ph.href='tel:'+r.ph.replace(/[^\d+]/g,'');c.appendChild(ph);
  var bits=[];if(Object.keys(LOCN).length>1&&LOCN[r.loc])bits.push(LOCN[r.loc]);bits.push('code '+r.code);c.appendChild(el('div','muted',bits.join(' \u00b7 ')));if(r.note)c.appendChild(el('div','note2','\u201c'+r.note+'\u201d'));
  var lab={booked:'Booked',seated:'Seated',noshow:'No show',cancelled:'Cancelled'+(r.by==='guest'?' by the guest':'')}[r.status]||r.status;var st=el('div','pill',lab);st.style.color=r.status==='booked'||r.status==='seated'?'#0f5d34':'#44574b';c.appendChild(st);
  var row=el('div','row');function b(t,s){var x=el('button','btn alt',t);x.type='button';x.addEventListener('click',function(){setRes(r.id,s)});row.appendChild(x)}
  if(r.status==='booked'){b('Seated','seated');b('No show','noshow');b('Cancel','cancelled')}else{b('Put back to booked','booked')}c.appendChild(row);return c}
 up.forEach(function(r){if(r.date!==last){last=r.date;V.appendChild(el('div','dh',dayName(r.date,t0)))}V.appendChild(card(r))});
 if(past.length){V.appendChild(el('div','dh','Earlier'));past.forEach(function(r){V.appendChild(card(r))})}}
function seedTables(o,now){var t0=ymdTZ(),L=Object.keys(LOCN)[0]||'',base=[['Dana','5550100111',4,'18:30','Birthday'],['Chris','5550100122',2,'19:00',''],['Pat','5550100133',6,'20:00','High chair please'],['Sam','5550100144',3,'12:30','']];o.reservations=o.reservations||[];
 base.forEach(function(x,i){var id='sres'+i;if(o.reservations.some(function(r){return r.id===id}))return;o.reservations.push({id:id,code:String(2000+i*111),loc:L,date:i<3?(i===2?addD(t0,1):t0):addD(t0,2),time:x[3],party:x[2],name:x[0],ph:x[1],note:x[4],status:'booked',by:'guest',at:now-i*600000})})}
