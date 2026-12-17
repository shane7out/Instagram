 /* RESERVATIONS (demo). A table is booked here and shows on the owner screen on this device. A live restaurant needs the real database and a way to confirm by message (see README). Nothing is sent anywhere. */
 (function(){
  var C=RES,DN=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],MN=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],R=null,mineOpen=false;
  function pad(n){return (n<10?'0':'')+n}
  function nowIn(tz){var o={};new Intl.DateTimeFormat('en-US',{timeZone:tz,year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',hour12:false}).formatToParts(new Date()).forEach(function(x){o[x.type]=x.value});return{y:+o.year,m:+o.month,d:+o.day,h:(+o.hour)%24,mi:+o.minute}}
  function ymd(y,m,d){return y+'-'+pad(m)+'-'+pad(d)}
  function addDays(s,n){var p=s.split('-'),t=new Date(Date.UTC(+p[0],+p[1]-1,+p[2]+n));return ymd(t.getUTCFullYear(),t.getUTCMonth()+1,t.getUTCDate())}
  function dow(s){var p=s.split('-');return new Date(Date.UTC(+p[0],+p[1]-1,+p[2])).getUTCDay()}
  function today(L){var n=nowIn(L.tz);return ymd(n.y,n.m,n.d)}
  function nowMin(L){var n=nowIn(L.tz);return n.h*60+n.mi}
  function dlabel(s,t0){if(s===t0)return['Today',MN[+s.slice(5,7)-1]+' '+(+s.slice(8))];if(s===addDays(t0,1))return['Tomorrow',MN[+s.slice(5,7)-1]+' '+(+s.slice(8))];return[DN[dow(s)],MN[+s.slice(5,7)-1]+' '+(+s.slice(8))]}
  function t12(hm){var p=hm.split(':'),h=(+p[0])%24,m=+p[1];return (h%12||12)+':'+pad(m)+' '+(h<12?'AM':'PM')}
  function longDate(s){var p=s.split('-');return DN[dow(s)]+', '+MN[+p[1]-1]+' '+(+p[2])}
  function spots(){return LOCS.filter(function(L){return L.reserve!==false})}
  function slots(L,s){var h=L.h[dow(s)];if(!h)return[];var out=[],last=h[1]*60-C.lastSeatingMin;for(var t=h[0]*60;t<=last;t+=C.slotMinutes)out.push(pad(Math.floor(t/60)%24)+':'+pad(t%60));return out}
  function active(r){return r.status==='booked'||r.status==='seated'}
  function used(loc,date,time){var o=ostore();return (o.reservations||[]).reduce(function(a,r){return a+(r.loc===loc&&r.date===date&&r.time===time&&active(r)?r.party:0)},0)}
  function mineList(){var o=ostore(),ids=S.myRes||[];return (o.reservations||[]).filter(function(r){return ids.indexOf(r.id)>-1&&r.status==='booked'}).filter(function(r){var L=locById(r.loc);return r.date>today(L)||(r.date===today(L)&&r.time>=pad(Math.floor(nowMin(L)/60))+':'+pad(nowMin(L)%60))}).sort(function(a,b){return (a.date+a.time)<(b.date+b.time)?-1:1})}
  function paintMine(){var b=$('rsMine');if(!b)return;var l=mineList();b.classList.toggle('hide',!l.length);b.textContent='';if(!l.length)return;var r=l[0],L=locById(r.loc);b.appendChild(el('b',null,'Your table'));b.appendChild(document.createTextNode(longDate(r.date)+' \u00b7 '+t12(r.time)+' \u00b7 '+r.party+(r.party===1?' person':' people')+(spots().length>1?' \u00b7 '+L.n:'')))}
  var opener=null;
  function open(){var sp=spots();if(!sp.length)return;opener=document.activeElement;R={loc:sp.some(function(x){return x.id===S.loc})?S.loc:sp[0].id,date:null,party:null,time:null,name:S.name||'',ph:S.ph||'',note:'',done:null};$('rs').classList.remove('hide');document.body.style.overflow='hidden';draw();var t=$('rsT');t.setAttribute('tabindex','-1');t.focus()}
  function close(){$('rs').classList.add('hide');document.body.style.overflow='';R=null;paintMine();if(opener&&opener.focus){try{opener.focus()}catch(e){}}}
  function btn(label,sub,on,dis,fn){var b=el('button','rsb');b.type='button';b.setAttribute('aria-pressed',on?'true':'false');b.appendChild(document.createTextNode(label));if(sub){var s=document.createElement('small');s.textContent=sub;b.appendChild(s)}if(dis)b.disabled=true;else b.addEventListener('click',fn);return b}
  function draw(){var B=$('rsB'),F=$('rsF');B.textContent='';F.textContent='';
   if(R.done){return drawDone(B,F)}
   var L=locById(R.loc),t0=today(L),sp=spots();
   var my=mineList();if(my.length){var mm=el('div','rsmy');my.forEach(function(r){var LL=locById(r.loc),d=el('div');d.appendChild(el('b',null,longDate(r.date)+' \u00b7 '+t12(r.time)));d.appendChild(el('small',null,r.party+(r.party===1?' person':' people')+' \u00b7 '+LL.n+' \u00b7 code '+r.code));var cb=el('button',null,'Cancel this table');cb.type='button';cb.addEventListener('click',function(){if(cb.getAttribute('data-sure')!=='1'){cb.setAttribute('data-sure','1');cb.textContent='Tap again to cancel';return}cancel(r.id);draw()});d.appendChild(cb);mm.appendChild(d)});B.appendChild(el('div','rsh','Your tables'));B.appendChild(mm)}
   if(sp.length>1){B.appendChild(el('div','rsh','Where'));var pg=el('div','pkg');pg.setAttribute('role','radiogroup');pg.setAttribute('aria-label','Restaurant location');sp.forEach(function(x){var on=x.id===R.loc,b=el('button','pk');b.type='button';b.setAttribute('role','radio');b.setAttribute('aria-checked',on?'true':'false');var t=el('b');t.appendChild(document.createTextNode(x.n));t.appendChild(el('span','dot'));b.appendChild(t);b.appendChild(el('small',null,x.a1+', '+x.a2));b.addEventListener('click',function(){R.loc=x.id;R.date=null;R.time=null;draw()});pg.appendChild(b)});B.appendChild(pg)}
   B.appendChild(el('div','rsh','Which day'));var dg=el('div','rsg c3');for(var i=0;i<12;i++){(function(s){var h=L.h[dow(s)],lab=dlabel(s,t0);dg.appendChild(btn(lab[0],lab[1]+(h?'':' \u00b7 closed'),R.date===s,!h,function(){R.date=s;R.time=null;draw()}))})(addDays(t0,i))}B.appendChild(dg);
   var dl=el('label','rsl','Another day'),di=el('input');di.type='date';di.min=t0;di.max=addDays(t0,C.daysAhead);di.setAttribute('aria-label','Pick another day');if(R.date&&R.date>addDays(t0,11))di.value=R.date;di.addEventListener('change',function(){if(di.value&&di.value>=t0&&di.value<=addDays(t0,C.daysAhead)){R.date=di.value;R.time=null;draw()}});B.appendChild(dl);B.appendChild(di);
   B.appendChild(el('div','rsh','How many people'));var pgd=el('div','rsg c4');for(var n=C.minParty;n<=C.maxParty;n++){(function(n){pgd.appendChild(btn(String(n),'',R.party===n,false,function(){R.party=n;R.time=null;draw()}))})(n)}B.appendChild(pgd);
   var big=el('a','call','Larger group? Phone '+L.ph);big.href=tel(L.ph);big.style.display='block';big.style.textAlign='center';big.style.margin='0 0 6px';B.appendChild(big);
   B.appendChild(el('div','rsh','What time'));
   if(!R.date||!R.party){B.appendChild(el('p','rsl','Pick a day and how many people to see the times.'))}
   else{var ss=slots(L,R.date),now=nowMin(L),tg=el('div','rsg c3'),any=false;ss.forEach(function(t){var p=t.split(':'),m=(+p[0])*60+(+p[1]),past=R.date===t0&&m<now+C.leadMinutes,full=!past&&used(R.loc,R.date,t)+R.party>C.seatsPerSlot;if(!past&&!full)any=true;tg.appendChild(btn(t12(t),full?'Full':'',R.time===t,past||full,function(){R.time=t;draw()}))});B.appendChild(tg);if(!ss.length)B.appendChild(el('p','rsl','Closed that day. Please pick another day.'));else if(!any)B.appendChild(el('p','rsl','No tables left that day. Please pick another day, or phone us.'))}
   B.appendChild(el('div','rsh','Who is coming'));
   var l1=el('label','rsl','Name'),n1=el('input');n1.id='rsName';n1.maxLength=40;n1.value=R.name;n1.autocomplete='name';n1.addEventListener('input',function(){R.name=n1.value;foot()});l1.setAttribute('for','rsName');
   var l2=el('label','rsl','Mobile phone'),n2=el('input');n2.id='rsPh';n2.type='tel';n2.inputMode='tel';n2.maxLength=20;n2.value=R.ph;n2.autocomplete='tel';n2.addEventListener('input',function(){R.ph=n2.value;foot()});l2.setAttribute('for','rsPh');
   var l3=el('label','rsl','Anything we should know? (optional)'),n3=el('textarea');n3.id='rsNote';n3.maxLength=140;n3.value=R.note;n3.addEventListener('input',function(){R.note=n3.value});l3.setAttribute('for','rsNote');
   [l1,n1,l2,n2,l3,n3].forEach(function(x){B.appendChild(x)});
   B.appendChild(el('p','rsl','We keep your table for '+C.holdMinutes+' minutes after your time. We use your name and phone only for this table. We cannot promise a seating request.'));
   var msg=el('p','rsmsg');msg.id='rsMsg';msg.setAttribute('role','alert');B.appendChild(msg);
   var go=el('button','btn','Reserve this table');go.type='button';go.id='rsGo';go.addEventListener('click',submit);F.appendChild(go);
   var bk=el('button','mbtn','Back to the menu');bk.type='button';bk.style.color='#cfe3d3';bk.addEventListener('click',close);F.appendChild(bk);foot()}
  function foot(){var g=$('rsGo');if(!g||!R)return;var ok=R.loc&&R.date&&R.party&&R.time&&R.name.trim().length>0&&R.ph.replace(/\D/g,'').length>=10;g.disabled=!ok;g.textContent=ok?'Reserve '+t12(R.time)+' for '+R.party:'Reserve this table'}
  function submit(){var m=$('rsMsg'),o=ostore();o.reservations=o.reservations||[];var digits=R.ph.replace(/\D/g,'').slice(-10);
   var L=locById(R.loc),t0=today(L);if(R.date===t0&&(+R.time.slice(0,2))*60+(+R.time.slice(3))<nowMin(L)+C.leadMinutes){m.textContent='That time has passed. Please pick a later time.';return}
   if(used(R.loc,R.date,R.time)+R.party>C.seatsPerSlot){m.textContent='Sorry, that time just filled up. Please pick another.';draw();return}
   var mine=o.reservations.filter(function(r){return r.status==='booked'&&r.ph.replace(/\D/g,'').slice(-10)===digits});
   if(mine.some(function(r){return r.date===R.date&&r.time===R.time})){m.textContent='You already have a table at that time.';return}
   if(mine.length>=3){m.textContent='You have 3 tables booked. Please cancel one first, or phone us.';return}
   var id='R'+Date.now().toString(36),rec={id:id,code:String(1000+Math.floor(Math.random()*9000)),loc:R.loc,date:R.date,time:R.time,party:R.party,name:R.name.trim().slice(0,40),ph:R.ph.trim().slice(0,20),note:R.note.trim().slice(0,140),status:'booked',by:'guest',at:Date.now()};
   o.reservations.push(rec);osave(o);if(!S.myRes)S.myRes=[];S.myRes.push(id);save();R.done=rec;draw()}
  function cancel(id){var o=ostore();(o.reservations||[]).forEach(function(r){if(r.id===id&&r.status==='booked'){r.status='cancelled';r.by='guest';r.decidedAt=Date.now()}});osave(o)}
  function ics(r){var L=locById(r.loc),d=r.date.replace(/-/g,''),t=r.time.replace(':','')+'00',e=(function(){var h=(+r.time.slice(0,2))*60+(+r.time.slice(3))+90;return pad(Math.floor(h/60)%24)+pad(h%60)+'00'})();
   var lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//{{name_u}}//Reservations//EN','BEGIN:VEVENT','UID:'+r.id+'@reservation','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z','DTSTART:'+d+'T'+t,'DTEND:'+d+'T'+e,'SUMMARY:Table for '+r.party+' at {{name_u}}','LOCATION:'+L.a1+', '+L.a2,'DESCRIPTION:Reservation code '+r.code+'. We keep the table for '+C.holdMinutes+' minutes. Phone '+L.ph+'.','END:VEVENT','END:VCALENDAR'];return lines.join('\r\n')}
  function drawDone(B,F){var r=R.done,L=locById(r.loc);$('rsT').textContent='Table reserved';var ok=el('div','rsok');ok.appendChild(el('div','big',r.code));ok.appendChild(el('h3',null,'Table for '+r.party+(r.party===1?' person':' people')));ok.appendChild(el('p',null,longDate(r.date)+' at '+t12(r.time)));ok.appendChild(el('p',null,L.n+', '+L.a1+', '+L.a2));ok.appendChild(el('p',null,'Say your name or code '+r.code+' when you arrive. We keep your table for '+C.holdMinutes+' minutes.'));
   var cal=el('button','mbtn','Add to my calendar');cal.type='button';cal.style.color='var(--deep)';cal.addEventListener('click',function(){var bl=new Blob([ics(r)],{type:'text/calendar'}),a=document.createElement('a');a.href=URL.createObjectURL(bl);a.download='table-reservation.ics';document.body.appendChild(a);a.click();a.remove()});ok.appendChild(cal);
   var ph=el('a','call','Phone '+L.ph+' to change it');ph.href=tel(L.ph);ph.style.display='block';ph.style.margin='10px 0 0';ok.appendChild(ph);B.appendChild(ok);
   var dn=el('button','btn','Done');dn.type='button';dn.addEventListener('click',function(){$('rsT').textContent='Reserve a table';close()});F.appendChild(dn)}
  $('rsOpen').addEventListener('click',open);$('rsX').addEventListener('click',function(){$('rsT').textContent='Reserve a table';close()});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!$('rs').classList.contains('hide')){$('rsT').textContent='Reserve a table';close()}});
  RESOPEN=open;RESPAINT=paintMine;
  RESBOT=function(has){if(!has('reserv','book a table','a table','table for','reserve'))return null;var L=spots();var t=C.botLine;return{t:t,go:'res',btn:'Reserve a table'}};
  window.addEventListener('storage',function(e){if(e.key===OKEY){paintMine();if(R&&!R.done)draw()}});
  paintMine();
 })();
