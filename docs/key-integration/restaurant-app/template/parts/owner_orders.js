/* ORDERS, TABLE QR CODES and OFFERS on the owner screen (demo: saved on this device with the guest's app). Nothing is sent anywhere. */
var ORD_SITE='{{site_base}}',ORD_LOCS={{json:order_locs}};
function fmtP(p){var dg=String(p||'').replace(/\D/g,'').slice(-10);return dg.length===10?'('+dg.slice(0,3)+') '+dg.slice(3,6)+'-'+dg.slice(6):(p||'')}
function ordSet(id,st){var o=ost();(o.orders||[]).forEach(function(r){if(r.id===id){r.status=st;r.at2=Date.now();r['t_'+st]=Date.now()}});osv(o);draw()}
function ordCard(r){var c=el('div','card ocard'),h=el('div','oh'),n=el('span','on','#'+r.no),s=el('span','os2 '+r.status,r.status==='new'?'New':r.status==='making'?'Being made':r.status==='ready'?'Ready':r.status==='cancelled'?'Cancelled':'Picked up');h.appendChild(n);h.appendChild(s);c.appendChild(h);
 var w=el('div','ow',r.name+(r.ph?' \u00b7 '+fmtP(r.ph):'')+' \u00b7 '+(ORD_LOCN[r.loc]||'')+' \u00b7 '+(r.table?'Table '+r.table:'Pickup')+' \u00b7 '+ago(r.at));c.appendChild(w);
 var ul=el('ul','oi');(r.items||[]).forEach(function(i){ul.appendChild(el('li',null,i.q+' \u00d7 '+i.n))});c.appendChild(ul);
 if(r.note)c.appendChild(el('div','ow','Note: '+r.note));if(r.ready)c.appendChild(el('div','ow','Scheduled for '+new Date(r.ready).toLocaleString('en-US',{weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})+' (paid ahead orders are final)'));
 c.appendChild(el('div','ow','Total '+usd(r.total)+(r.pay?' \u00b7 Pays: '+r.pay.map(function(l){return (l.t==='cash'?'Cash ':'Card ')+usd(l.c)}).join(' + '):'')+(r.textOk?' \u00b7 OK to text when ready':'')));
 var b=el('div','row');function bt(l,st,alt){var x=el('button','btn'+(alt?' alt':''),l);x.type='button';x.addEventListener('click',function(){ordSet(r.id,st)});b.appendChild(x)}
 if(r.status==='new'){bt('Start making','making');bt('Cancel','cancelled',true)}else if(r.status==='making'){bt(r.table?'Ready to bring out':'Ready for pickup','ready');bt('Cancel','cancelled',true)}else if(r.status==='ready'){bt(r.table?'Delivered to the table':'Picked up','done')}
 if(b.children.length)c.appendChild(b);return c}
var ORD_LOCN={{json:loc_names}};
function drawOrders(){var V=$('v7');if(!V)return;V.textContent='';var o=ost(),all=(o.orders||[]).slice().sort(function(a,b){return a.at-b.at});
 var act=all.filter(function(r){return r.status==='new'||r.status==='making'||r.status==='ready'}),dn=all.filter(function(r){return r.status==='done'||r.status==='cancelled'}).slice(-5).reverse();
 var t=el('div','otab');t.appendChild(el('h3',null,'Orders now'));
 if(!act.length){var e=el('div','card empty','No open orders. New ones from the app show here.');t.appendChild(e)}else act.forEach(function(r){t.appendChild(ordCard(r))});
 if(dn.length){var h2=el('h3',null,'Finished');h2.style.marginTop='8px';t.appendChild(h2);dn.forEach(function(r){t.appendChild(ordCard(r))})}
 V.appendChild(t);
 /* table QR codes */
 var qc=el('div','card');qc.id='qrCard';qc.appendChild(el('h3',null,'Table QR codes'));qc.appendChild(el('p','muted','Print one for each table. A guest scans it, orders, and we bring it to that table. Tape or stand it on the table.'));
 var row=el('div','row'),sel=document.createElement('select');sel.id='qrLoc';sel.setAttribute('aria-label','Location');ORD_LOCS.forEach(function(l){var op=document.createElement('option');op.value=l.id;op.textContent=l.n;sel.appendChild(op)});
 var num=document.createElement('input');num.type='number';num.id='qrNum';num.min='1';num.max='60';num.value=String(((o.settings||{}).qrTables)||10);num.setAttribute('aria-label','How many tables');
 var mk=el('button','btn','Make the QR sheet');mk.type='button';mk.id='qrMake';row.appendChild(sel);row.appendChild(num);row.appendChild(mk);qc.appendChild(row);
 var sheet=el('div');sheet.id='printSheet';sheet.style.marginTop='10px';qc.appendChild(sheet);
 var pr=el('button','btn alt','Print the sheet');pr.type='button';pr.id='qrPrint';pr.classList.add('hide');pr.style.marginTop='10px';pr.addEventListener('click',function(){window.print()});qc.appendChild(pr);
 mk.addEventListener('click',function(){var n=Math.max(1,Math.min(60,parseInt(num.value,10)||10)),loc=sel.value,L=ORD_LOCS.filter(function(x){return x.id===loc})[0]||ORD_LOCS[0];sheet.textContent='';var g=el('div','oqr');
  for(var i=1;i<=n;i++){var url=ORD_SITE+'?table='+i+'&loc='+encodeURIComponent(L.id),cd=el('div','oqc'),svg='';try{var q=qrcode(0,'M');q.addData(url);q.make();svg=q.createSvgTag({cellSize:4,margin:2,scalable:true})}catch(e){svg=''}
   cd.appendChild(el('b',null,'Table '+i));var w=el('div');w.innerHTML=svg;cd.appendChild(w);cd.appendChild(el('small',null,'Scan to order'));cd.appendChild(el('small',null,L.n));g.appendChild(cd)}
  sheet.appendChild(g);pr.classList.remove('hide');var o2=ost();o2.settings=o2.settings||{};o2.settings.qrTables=n;osv(o2)});
 V.appendChild(qc);
 /* offers */
 var oc=el('div','card ooff');oc.id='offCard';oc.appendChild(el('h3',null,'Offers: birthdays and "we miss you"'));
 oc.appendChild(el('p','muted','Only guests who said yes to messages are listed as reachable. Nothing is sent from this screen yet: sending email and texts needs the email and text service. This list is ready for it.'));
 var ms=Object.keys(o.members||{}).map(function(k){return o.members[k]}),now=new Date(),last={};(o.orders||[]).forEach(function(r){last[r.who||'me']=Math.max(last[r.who||'me']||0,r.at)});
 function bdSoon(m){if(!m.bd)return false;var y=now.getFullYear();for(var d=0;d<7;d++){var t=new Date(now.getFullYear(),now.getMonth(),now.getDate()+d);if(t.getMonth()+1===m.bd.m&&t.getDate()===m.bd.d)return true}return false}
 function quiet(m){var lv=Math.max(last[m.id]||0,m.joined||0);return lv&&(Date.now()-lv)>30*86400000}
 var segs=[['bd','Birthday this week',ms.filter(bdSoon),'Happy birthday from {{js:name}}! Come celebrate with us this week. Open the app to see your rewards: '+ORD_SITE],['miss','We miss you (no order in 30 days)',ms.filter(quiet),'We miss you at {{js:name}}. Your rewards are waiting. Order ahead anytime: '+ORD_SITE]];
 segs.forEach(function(sg){var box=el('div');box.style.marginTop='10px';var hh=el('b',null,sg[1]+': '+sg[2].length);box.appendChild(hh);
  sg[2].forEach(function(m){var ch=[];if(m.c&&m.c.e)ch.push('email');if(m.c&&m.c.t)ch.push('text');box.appendChild(el('div','ow',m.name+' \u00b7 '+(ch.length?'OK to '+ch.join(' and '):'no permission to message, do not send')))});
  var ta=document.createElement('textarea');ta.value=sg[3];ta.setAttribute('aria-label','Message: '+sg[1]);ta.id='off_'+sg[0];box.appendChild(ta);
  var cp=el('button','btn alt','Copy the message');cp.type='button';cp.style.marginTop='6px';cp.addEventListener('click',function(){try{navigator.clipboard.writeText(ta.value);cp.textContent='Copied'}catch(e){ta.select()}});box.appendChild(cp);oc.appendChild(box)});
 oc.appendChild(el('p','muted','Texts need the guest\u2019s recorded yes and must say how to stop (reply STOP). Emails need an unsubscribe link and our mailing address. No offer is promised here beyond what the app already shows.'));
 V.appendChild(oc);
 var rq=el('div','card');rq.id='reqCard';rq.appendChild(el('h3',null,'Requests from the website'));var inq=(o.inquiries||[]).slice().sort(function(a,b){return b.at-a.at}).slice(0,20);
 if(!inq.length)rq.appendChild(el('p','muted','Catering, jobs and merch notes from the website show here.'));
 inq.forEach(function(q){var f=q.f||{},bx=el('div');bx.style.cssText='padding:8px 0;border-top:1px solid #cfe0d5';var kl=q.kind==='catering'?'Catering':q.kind==='job'?'Job interest':q.kind==='merch'?'Merch interest':q.kind;bx.appendChild(el('b',null,kl+': '+(f.name||'')));
  var bits=[];if(f.phone)bits.push(fmtP(f.phone));if(f.loc)bits.push(f.loc);if(f.date)bits.push(f.date);if(f.guests)bits.push(f.guests+' people');if(f.work)bits.push(f.work);if(f.want)bits.push(f.want);bits.push(ago(q.at));if(f.consent)bits.push('OK to call or text');
  bx.appendChild(el('div','ow',bits.join(' \u00b7 ')));var tx=f.details||f.about;if(tx)bx.appendChild(el('div','ow',tx));rq.appendChild(bx)});
 V.appendChild(rq);
 var cnt=act.filter(function(r){return r.status==='new'}).length,nb=$('n7');if(nb){nb.textContent=String(cnt);nb.classList.toggle('hide',!cnt)}}
