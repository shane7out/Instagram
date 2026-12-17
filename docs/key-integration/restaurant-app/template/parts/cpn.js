
 /* COUPON SPECIALS. Each coupon is good on certain days and hours (in the restaurant's time zone). The guest opens it and shows the screen to the server. It counts as used for the day once opened. Demo: uses are logged in the owner screen on this device; a live restaurant needs the server to log and check them. */
 (function(){
  var CPN_LIST={{json:d_coupons}},CPN_CFG={{json:coupons}};
  var CP=CPN_LIST,CF=CPN_CFG,TZ={{json:timezone}},DN=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],armed=null,opener=null;
  function pad(n){return (n<10?'0':'')+n}
  function t12(hm){var p=hm.split(':'),h=(+p[0])%24;return (h%12||12)+(+p[1]?':'+pad(+p[1]):'')+' '+(h<12?'AM':'PM')}
  function now(){var o={};new Intl.DateTimeFormat('en-US',{timeZone:TZ,weekday:'long',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',second:'numeric',hour12:false}).formatToParts(new Date()).forEach(function(x){o[x.type]=x.value});return{d:DN.indexOf(o.weekday),m:((+o.hour)%24)*60+(+o.minute),s:+o.second,key:o.year+'-'+pad(+o.month)+'-'+pad(+o.day)}}
  function mins(hm){var p=hm.split(':');return (+p[0])*60+(+p[1])}
  function dayText(c){var ds=c.days.map(function(d){return DN[d]+'s'});return (ds.length>1?ds.slice(0,-1).join(', ')+' and '+ds[ds.length-1]:ds[0])+', '+t12(c.from)+' to '+t12(c.to)}
  function same(c){return ((c.big||'')+' '+(c.sub||'')).toLowerCase().trim()===c.title.toLowerCase().trim()}
  function remain(c){var n=now(),sn=n.m*60+n.s;for(var k=0;k<=7;k++){var d=(n.d+k)%7;if(c.days.indexOf(d)>-1){var end=k*86400+mins(c.to)*60-sn;if(end>0)return end}}return 0}
  function hrs(c){return (c.hours||CF.hours||72)}
  function fmt(t){t=Math.max(0,Math.floor(t));var d=Math.floor(t/86400),h=Math.floor(t%86400/3600),m=Math.floor(t%3600/60),s=t%60;return (d?d+'d ':'')+(d||h?h+'h ':'')+pad(m)+'m '+pad(s)+'s'}
  function cd(c){var r=remain(c),H=hrs(c)*3600;if(r<=H)return{open:true,lbl:'Expires in',t:fmt(r)};return{open:false,lbl:'Posts in',t:fmt(r-H)}}
  function status(c){var n=now(),used=(S.cpn||{})[c.id]===n.key;if(c.days.indexOf(n.d)>-1&&n.m>=mins(c.from)&&n.m<mins(c.to)&&cd(c).open)return used?{k:'used',t:'Used today'}:{k:'on',t:'Good right now, until '+t12(c.to)};
   if(c.days.indexOf(n.d)>-1&&n.m<mins(c.from))return{k:'soon',t:'Later today, from '+t12(c.from)};
   for(var k=1;k<=7;k++){var d=(n.d+k)%7;if(c.days.indexOf(d)>-1)return{k:'next',t:'Next: '+(k===1?'tomorrow':DN[d])+' from '+t12(c.from)}}return{k:'next',t:''}}
  function paint(){var box=$('cpn');if(!box)return;box.textContent='';box.classList.toggle('hide',!CP.length);if(!CP.length)return;box.appendChild(el('div','rib','Coupon specials'));
   CP.forEach(function(c){var st=status(c),d=el('div','cc'+(st.k==='on'?' on':'')),h=el('div','ch');h.appendChild(el('span',null,'Coupon'));h.appendChild(el('span',null,dayText(c)));d.appendChild(h);
    var m=el('div','cm');m.appendChild(el('div','cbg',c.big||'SAVE'));if(c.sub)m.appendChild(el('div','csub',c.sub));if(!same(c))m.appendChild(el('b',null,c.title));m.appendChild(el('p',null,c.text));d.appendChild(m);d.appendChild(el('div','cperf'));
    var f=el('div','cf');f.appendChild(el('span','cs',st.t));var b=el('button','btn',armed===c.id?'Tap again to open it. It counts as used today.':'Use this coupon');b.type='button';b.setAttribute('data-cpn',c.id);if(st.k!=='on')b.disabled=true;b.addEventListener('click',function(){use(c)});f.appendChild(b);d.appendChild(f);
    var q=cd(c),ct=el('div','ct'+(q.open?'':' soon'));ct.setAttribute('role','timer');ct.setAttribute('data-ct',c.id);ct.dataset.open=q.open?'1':'0';ct.dataset.st=st.k;var l=el('span','tl',q.lbl+' ');l.className='tl';var nn=document.createElement('b');nn.className='tn';nn.textContent=q.t;ct.appendChild(l);ct.appendChild(nn);d.appendChild(ct);box.appendChild(d)});box.appendChild(el('small','cfine',CF.fine))}
  function use(c){if(!S.on){showJoin();return}var st=status(c);if(st.k!=='on')return;if(armed!==c.id){armed=c.id;paint();return}armed=null;var n=now(),code=String(1000+Math.floor(Math.random()*9000)),at=Date.now();S.cpn=S.cpn||{};S.cpn[c.id]=n.key;save();
   var o=ostore();o.coupons=o.coupons||[];o.coupons.push({id:c.id,title:c.title,name:S.name+(S.ln?' '+S.ln:''),code:code,at:at,day:n.key});osave(o);
   opener=document.activeElement;var B=$('cpB'),F=$('cpF');B.textContent='';F.textContent='';$('cpT').textContent='Show your server';var w=el('div','cpt'),cb=el('div','cb'),hh=el('div','ch');hh.appendChild(el('span',null,'Coupon'));cb.appendChild(hh);cb.appendChild(el('div','cbg',c.big||'SAVE'));if(c.sub)cb.appendChild(el('div','csub',c.sub));if(!same(c))cb.appendChild(el('b',null,c.title));cb.appendChild(el('p',null,c.text));cb.appendChild(el('div','cd',code));cb.appendChild(el('p',null,'For '+S.name+(S.ln?' '+S.ln:'')));w.appendChild(cb);
   var tm=now();w.appendChild(el('p',null,'Opened '+t12(pad(Math.floor(tm.m/60))+':'+pad(tm.m%60))+'. Good until '+t12(c.to)+' today. '+CF.fine));B.appendChild(w);
   var dn=el('button','btn','Done');dn.type='button';dn.addEventListener('click',close);F.appendChild(dn);$('cp').classList.remove('hide');document.body.style.overflow='hidden';paint()}
  function close(){$('cp').classList.add('hide');document.body.style.overflow='';if(opener&&opener.focus){try{opener.focus()}catch(e){}}}
  $('cpX').addEventListener('click',close);document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!$('cp').classList.contains('hide'))close()});
  CPPAINT=function(){armed=null;paint()};CPBOT=function(has){if(!CP.length||!has('coupon','happy hour','deal','discount','free appetizer','cheesecake','special offer'))return null;return{t:'Coupon specials: '+CP.map(function(c){return c.title+' ('+dayText(c)+')'}).join('; ')+'. Open the Menu tab, find Coupon specials and tap Use this coupon when it is good, then show the screen to your server.',go:'menu',btn:'See the coupons'}};
  function tick(){CP.forEach(function(c){var ct=document.querySelector('[data-ct="'+c.id+'"]');if(!ct)return;var q=cd(c),stt=status(c).k;if((q.open?'1':'0')!==ct.dataset.open||stt!==ct.dataset.st){if($('cp').classList.contains('hide'))paint();return}var tl=ct.querySelector('.tl'),tn=ct.querySelector('.tn');if(tn&&tn.textContent!==q.t)tn.textContent=q.t})}
  setInterval(tick,1000);paint();
 })();
