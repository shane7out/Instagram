 /* WAITLIST for walk-ins (demo). Parties are added here or on the owner screen and shown in order on this device. A live restaurant needs the real database, and the "table ready" message needs a texting service (see README). Nothing is sent anywhere. */
 (function(){
  var W=WL,Q=null,timer=null,sel=null;
  function pad(n){return (n<10?'0':'')+n}
  function t12(m){var h=Math.floor(m/60)%24,mi=m%60;return (h%12||12)+':'+pad(mi)+' '+(h<12?'AM':'PM')}
  function spots(){return LOCS.filter(function(L){return L.waitlist!==false&&L.order!==false})}
  function stat(L){try{var o={};new Intl.DateTimeFormat('en-US',{timeZone:L.tz,weekday:'short',hour:'numeric',minute:'numeric',hour12:false}).formatToParts(new Date()).forEach(function(x){o[x.type]=x.value});var d=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(o.weekday),m=((+o.hour)%24)*60+(+o.minute),h=L.h[d];
   if(!h)return{open:false,msg:'We are closed today.'};var op=h[0]*60,cl=h[1]*60;if(m<op)return{open:false,msg:'The waitlist opens when we open, at '+t12(op)+'.'};if(m>=cl-W.closeCutoffMin)return{open:false,msg:'The waitlist is closed for tonight. We open again tomorrow, please phone us if you have a question.'};return{open:true}}catch(e){return{open:true}}}
  function list(loc){var o=ostore();return (o.waitlist||[]).filter(function(w){return w.loc===loc&&w.status==='waiting'}).sort(function(a,b){return a.at-b.at})}
  function mine(){var id=S.myWait;if(!id)return null;var o=ostore(),r=(o.waitlist||[]).filter(function(w){return w.id===id})[0];return r&&(r.status==='waiting'||r.status==='ready')?r:null}
  function estimate(loc,ahead){var e=W.baseMinutes+ahead*W.minutesPerParty,lo=Math.max(5,Math.round((e-5)/5)*5),hi=Math.max(lo+5,Math.round((e+5)/5)*5);return lo+' to '+hi+' minutes'}
  function posOf(r){var l=list(r.loc);for(var i=0;i<l.length;i++)if(l[i].id===r.id)return i+1;return 0}
  function paintMine(){var b=$('wlMine');if(!b)return;var r=mine();b.classList.toggle('hide',!r);b.textContent='';if(!r)return;b.appendChild(el('b',null,'Waitlist'));b.appendChild(document.createTextNode(r.status==='ready'?'Your table is ready. Please see the host.':'You are number '+posOf(r)+' on the list, about '+estimate(r.loc,posOf(r)-1)+'.'))}
  var opener=null;
  function open(){var sp=spots();if(!sp.length)return;opener=document.activeElement;Q={loc:sp.some(function(x){return x.id===S.loc})?S.loc:sp[0].id,party:null,name:S.name||'',ph:S.ph||'',text:false};$('wl').classList.remove('hide');document.body.style.overflow='hidden';draw();var t=$('wlT');t.setAttribute('tabindex','-1');t.focus();clearInterval(timer);timer=setInterval(function(){if(Q&&document.activeElement&&/INPUT/.test(document.activeElement.tagName))return;draw()},4000)}
  function close(){clearInterval(timer);$('wl').classList.add('hide');document.body.style.overflow='';Q=null;paintMine();if(opener&&opener.focus){try{opener.focus()}catch(e){}}}
  function btn(label,on,fn){var b=el('button','rsb');b.type='button';b.setAttribute('aria-pressed',on?'true':'false');b.appendChild(document.createTextNode(label));b.addEventListener('click',fn);return b}
  function draw(){if(!Q)return;var B=$('wlB'),F=$('wlF'),sc=B.scrollTop;B.textContent='';F.textContent='';var r=mine();
   if(r){drawMine(B,F,r);B.scrollTop=sc;return}
   $('wlT').textContent='Join the waitlist';var sp=spots();
   if(sp.length>1){B.appendChild(el('div','rsh','Where'));var pg=el('div','pkg');pg.setAttribute('role','radiogroup');pg.setAttribute('aria-label','Restaurant location');sp.forEach(function(x){var on=x.id===Q.loc,b=el('button','pk'),st=stat(x);b.type='button';b.setAttribute('role','radio');b.setAttribute('aria-checked',on?'true':'false');var t=el('b');t.appendChild(document.createTextNode(x.n));t.appendChild(el('span','dot'));b.appendChild(t);b.appendChild(el('small',null,st.open?list(x.id).length+' parties waiting now':'Closed'));b.addEventListener('click',function(){Q.loc=x.id;draw()});pg.appendChild(b)});B.appendChild(pg)}
   var L=locById(Q.loc),st=stat(L),ln=list(Q.loc);
   if(!st.open){B.appendChild(el('div','wlnow',st.msg));var bk0=el('button','mbtn','Back to the menu');bk0.type='button';bk0.style.color='#cfe3d3';bk0.addEventListener('click',close);F.appendChild(bk0);return}
   B.appendChild(el('div','wlnow',ln.length?'Right now: '+ln.length+(ln.length===1?' party is':' parties are')+' waiting. About '+estimate(Q.loc,ln.length)+'.':'Right now: no one is waiting. About '+estimate(Q.loc,0)+'.'));
   B.appendChild(el('div','rsh','How many people'));var pgd=el('div','rsg c4');for(var n=1;n<=W.maxParty;n++){(function(n){pgd.appendChild(btn(String(n),Q.party===n,function(){Q.party=n;draw()}))})(n)}B.appendChild(pgd);
   var big=el('a','call','Larger group? Phone '+L.ph);big.href=tel(L.ph);big.style.display='block';big.style.textAlign='center';big.style.margin='0 0 6px';B.appendChild(big);
   B.appendChild(el('div','rsh','Who is waiting'));
   var l1=el('label','rsl','Name'),n1=el('input');n1.id='wlName';n1.maxLength=40;n1.value=Q.name;n1.autocomplete='name';n1.addEventListener('input',function(){Q.name=n1.value;foot()});l1.setAttribute('for','wlName');
   var l2=el('label','rsl','Mobile phone'),n2=el('input');n2.id='wlPh';n2.type='tel';n2.inputMode='tel';n2.maxLength=20;n2.value=Q.ph;n2.autocomplete='tel';n2.addEventListener('input',function(){Q.ph=n2.value;foot()});l2.setAttribute('for','wlPh');
   [l1,n1,l2,n2].forEach(function(x){B.appendChild(x)});
   var ck=el('label','wlck'),ci=document.createElement('input');ci.type='checkbox';ci.id='wlText';ci.checked=Q.text;ci.addEventListener('change',function(){Q.text=ci.checked});ck.appendChild(ci);var sp2=document.createElement('span');sp2.textContent='Yes, text me once when my table is ready, at the mobile number above. This is only about this wait, not marketing. Not required. Msg and data rates may apply. Reply STOP to cancel.';ck.appendChild(sp2);B.appendChild(ck);
   B.appendChild(el('p','rsl','No charge. The time is our best guess, not a promise. Please stay close. When your table is ready we hold it for '+W.holdMinutes+' minutes.'));
   var msg=el('p','rsmsg');msg.id='wlMsg';msg.setAttribute('role','alert');B.appendChild(msg);
   var go=el('button','btn','Add us to the list');go.type='button';go.id='wlGo';go.addEventListener('click',submit);F.appendChild(go);var bk=el('button','mbtn','Back to the menu');bk.type='button';bk.style.color='#cfe3d3';bk.addEventListener('click',close);F.appendChild(bk);foot();B.scrollTop=sc}
  function foot(){var g=$('wlGo');if(!g||!Q)return;var ok=Q.party&&Q.name.trim().length>0&&Q.ph.replace(/\D/g,'').length>=10;g.disabled=!ok;g.textContent=ok?'Add us to the list: '+Q.party+(Q.party===1?' person':' people'):'Add us to the list'}
  function submit(){var m=$('wlMsg'),o=ostore();o.waitlist=o.waitlist||[];var L=locById(Q.loc),st=stat(L);if(!st.open){m.textContent=st.msg;return}
   var digits=Q.ph.replace(/\D/g,'').slice(-10);if(o.waitlist.some(function(w){return w.status==='waiting'&&w.ph.replace(/\D/g,'').slice(-10)===digits})){m.textContent='This phone number is already on the list. Phone us if you need to change it.';return}
   if(list(Q.loc).length>=W.maxWaiting){m.textContent='The list is full right now. Please phone us.';return}
   var ahead=list(Q.loc).length,id='W'+Date.now().toString(36),rec={id:id,loc:Q.loc,name:Q.name.trim().slice(0,40),ph:Q.ph.trim().slice(0,20),party:Q.party,textOk:!!Q.text,status:'waiting',by:'guest',at:Date.now(),quoted:estimate(Q.loc,ahead)};
   o.waitlist.push(rec);osave(o);S.myWait=id;save();draw();paintMine()}
  function leave(r){var o=ostore();(o.waitlist||[]).forEach(function(w){if(w.id===r.id&&(w.status==='waiting'||w.status==='ready')){w.status='left';w.by='guest';w.decidedAt=Date.now()}});osave(o);S.myWait=null;save();paintMine()}
  function drawMine(B,F,r){var L=locById(r.loc),ready=r.status==='ready';$('wlT').textContent=ready?'Table ready':'On the waitlist';var c=el('div','wlpos'+(ready?' ready':''));
   if(ready){c.appendChild(el('div','big','Ready'));c.appendChild(el('b',null,'Your table is ready, '+r.name));c.appendChild(el('p',null,'Please see the host now. We hold your table for '+W.holdMinutes+' minutes.'))}
   else{var pos=posOf(r);c.appendChild(el('div','big','#'+pos));c.appendChild(el('b',null,pos===1?'You are next':(pos-1)+(pos===2?' party':' parties')+' ahead of you'));c.appendChild(el('p',null,'About '+estimate(r.loc,pos-1)+'. This is a guess, not a promise.'));c.appendChild(el('p',null,r.textOk?'We will text you when your table is ready.':'Please stay close, and watch this screen.'))}
   B.appendChild(c);B.appendChild(el('p','rsl','Party of '+r.party+' \u00b7 '+L.n+(spots().length>1?'':'')));
   var ph=el('a','call','Phone '+L.ph);ph.href=tel(L.ph);ph.style.display='block';ph.style.textAlign='center';ph.style.margin='8px 0';B.appendChild(ph);
   var lv=el('button','mbtn',ready?'I am not coming':'Leave the waitlist');lv.type='button';lv.style.color='var(--deep)';lv.addEventListener('click',function(){if(lv.getAttribute('data-sure')!=='1'){lv.setAttribute('data-sure','1');lv.textContent='Tap again to leave the list';return}leave(r);draw()});B.appendChild(lv);
   var dn=el('button','btn','Done');dn.type='button';dn.addEventListener('click',close);F.appendChild(dn)}
  $('wlOpen').addEventListener('click',open);$('wlX').addEventListener('click',close);
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!$('wl').classList.contains('hide'))close()});
  WLOPEN=open;WLPAINT=paintMine;
  WLBOT=function(has){if(!has('waitlist','wait list','how long is the wait','walk in','walk-in','name on the list','put my name down','wait for a table'))return null;var sp=spots(),L=locById(S.loc&&sp.some(function(x){return x.id===S.loc})?S.loc:(sp[0]||LOCS[0])),st=stat(L);if(!st.open)return{t:st.msg+' For anything else please phone us.',call:BOT_PH};var n=list(L.id).length;return{t:(n?n+(n===1?' party is':' parties are')+' waiting right now at '+L.n+', about '+estimate(L.id,n)+'.':'No one is waiting right now at '+L.n+', about '+estimate(L.id,0)+'.')+' The time is a guess, not a promise. You can put your name on the list here.',go:'wl',btn:'Join the waitlist'}};
  window.addEventListener('storage',function(e){if(e.key===OKEY){paintMine();if(Q&&mine())draw()}});
  paintMine();
 })();
