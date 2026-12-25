 /* ORDER STATUS, ORDER AGAIN and TABLE ORDERING (demo). Orders are saved on this device and shown on the owner screen in the same browser; the live restaurant needs the real database. Nothing is sent anywhere. Pickup alerts show in the app (no sound). */
 (function(){
  var HK='{{storage.app}}_orders',SEQ=['new','making','ready','done'];
  function hl(){try{var h=JSON.parse(localStorage.getItem(HK)||'null');if(h&&h.hist)return h}catch(e){}return{hist:[],my:null,seen:'',table:null}}
  function hs(h){try{localStorage.setItem(HK,JSON.stringify(h))}catch(e){}}
  /* table QR: ?table=12&loc=boulder */
  (function(){try{var q=new URLSearchParams(location.search),t=parseInt(q.get('table'),10),lc=q.get('loc'),h=hl();
   if(t>=1&&t<=99){var L=null;for(var i=0;i<LOCS.length;i++)if(LOCS[i].id===lc)L=LOCS[i];if(L&&L.order!==false){h.table={n:t,loc:L.id,at:Date.now()};hs(h)}}
   if(h.table&&Date.now()-h.table.at<4*3600000){TBL=h.table;S.loc=TBL.loc}else if(h.table){h.table=null;hs(h)}}catch(e){}})();
  function stepIdx(s){return Math.max(0,SEQ.indexOf(s))}
  function myOrder(){var h=hl();if(!h.my)return null;var o=ostore(),r=(o.orders||[]).filter(function(x){return x.id===h.my})[0];return r||null}
  ORDADD=function(last,its,textOk){var o=ostore();o.orders=o.orders||[];var id='O'+Date.now().toString(36),rec={id:id,no:last.no,loc:last.loc,name:last.name,ph:S.on?(S.ph||''):(S.gp||''),who:S.on?'me':'guest',items:its,total:last.total,pay:last.pay||null,note:last.note||'',ready:last.ready||0,table:TBL?TBL.n:0,status:'new',at:Date.now(),textOk:!!textOk};o.orders.push(rec);if(o.orders.length>200)o.orders=o.orders.slice(-200);osave(o);
   var h=hl();h.my=id;h.seen='new';h.hist.unshift({no:last.no,at:Date.now(),loc:last.loc,total:last.total,items:its.filter(function(i){return !i.free}).map(function(i){return{id:i.id,n:i.n,q:i.q}})});h.hist=h.hist.slice(0,5);hs(h);paint()};
  function stepper(r){var d=el('div','ordsteps');d.setAttribute('role','list');[['new','Received'],['making','Being made'],['ready',r.table?'On its way':'Ready'],['done',r.table?'Delivered':'Picked up']].forEach(function(s,i){var x=el('span','ordst'+(i<=stepIdx(r.status)?' on':'')+(i===stepIdx(r.status)?' now':''),s[1]);x.setAttribute('role','listitem');d.appendChild(x)});return d}
  function paintMine(){var b=$('ordMine');if(!b)return;var r=myOrder();if(!r||r.status==='cancelled'&&Date.now()-(r.at2||0)>3600000||r.status==='done'&&Date.now()-(r.at2||r.at)>2700000){b.classList.add('hide');b.textContent='';return}
   b.classList.remove('hide');b.textContent='';b.appendChild(el('b',null,'Order #'+r.no));
   var msg=r.status==='cancelled'?'This order was cancelled. Please call us if you did not expect that.':r.status==='new'?'We got your order.':r.status==='making'?'We are making it now.':r.status==='ready'?(r.table?'Ready. We are bringing it to Table '+r.table+'.':'Your order is ready. Come to the counter.'):'Thank you! Enjoy.';
   b.appendChild(el('span','ordmsg',msg));if(r.status!=='cancelled')b.appendChild(stepper(r));
   var h=hl();if(r.status==='ready'&&h.seen!=='ready'){h.seen='ready';hs(h);toast('Your order is ready');try{document.title='Ready! '+document.title.replace(/^Ready! /,'')}catch(e){}}
   else if(h.seen!==r.status){h.seen=r.status;hs(h)}
   if(r.status!=='ready'){try{document.title=document.title.replace(/^Ready! /,'')}catch(e){}}}
  function paintTable(){var b=$('tblBar');if(!b)return;b.textContent='';if(!TBL){b.classList.add('hide');return}b.classList.remove('hide');var L=locById(TBL.loc);b.appendChild(el('b',null,'You are at Table '+TBL.n));b.appendChild(el('span',null,L.n+'. Order here and we will bring it to you.'));var x=el('button','tblx','Not at a table? Order for pickup');x.type='button';x.addEventListener('click',function(){var h=hl();h.table=null;hs(h);TBL=null;paintTable();if(!$('os').classList.contains('hide'))sheet()});b.appendChild(x)}
  function paintAgain(){var b=$('again');if(!b)return;var h=hl(),list=h.hist.filter(function(o){return o.items.some(function(i){return PRICE[i.id]!=null})}).slice(0,3);b.textContent='';if(!list.length){b.classList.add('hide');return}b.classList.remove('hide');b.appendChild(el('b',null,'Order again'));
   list.forEach(function(o){var its=o.items.filter(function(i){return PRICE[i.id]!=null}),row=el('div','agrow'),tx=el('div','agtx'),nm=its.slice(0,2).map(function(i){return i.q+' \u00d7 '+i.n}).join(', ')+(its.length>2?' and '+(its.length-2)+' more':'');tx.appendChild(el('span',null,nm));var tot=its.reduce(function(a,i){return a+PRICE[i.id]*i.q},0);tx.appendChild(el('small',null,usd(tot)));row.appendChild(tx);
    var go=el('button','sbtn','Add it');go.type='button';go.setAttribute('aria-label','Add this order again: '+nm);go.addEventListener('click',function(){its.forEach(function(i){S.cart[i.id]=(S.cart[i.id]||0)+i.q});save();renderMenu();renderPop();updateCart();toast('Added to your order');openSheet('review')});row.appendChild(go);b.appendChild(row)})}
  function paint(){try{paintMine();paintTable();paintAgain()}catch(e){}}
  ORDPAINT=paint;paint();
  setInterval(function(){if(document.hidden)return;paintMine()},3000);window.addEventListener('storage',function(){paintMine()});
 })();
