 /* REVIEWS, guest side. Everyone can leave a review. A review with the top rating is offered to share on Google (and Yelp if its link is set). Anything lower goes to the manager first and the guest can still post it publicly. We never pay or reward anyone for a review. DEMO: reviews are kept on this phone; the live version sends the manager an alert. */
 (function(){
  var RV={{json:reviews}},opener=null,st={loc:0,stars:0,text:'',name:'',contact:''},step='form',RID=null;
  function links(i){var L=LOCS[i]||LOCS[0],k=(RV.links&&(RV.links[L.id]||RV.links['default']))||{},q=encodeURIComponent('{{js:name}} '+L.a1+' '+L.a2);return{google:k.google||('https://www.google.com/maps/search/?api=1&query='+q),yelp:k.yelp||''}}
  function open(){opener=document.activeElement;step='form';RID=null;st={loc:0,stars:0,text:'',name:S.name||'',contact:S.em||S.ph||''};$('rv').classList.remove('hide');document.body.style.overflow='hidden';draw();var t=$('rvT');t.setAttribute('tabindex','-1');t.focus()}
  function close(){$('rv').classList.add('hide');document.body.style.overflow='';if(opener&&opener.focus){try{opener.focus()}catch(e){}}}
  function stars(n){var s='';for(var i=1;i<=5;i++)s+=i<=n?'\u2605':'\u2606';return s}
  function draw(){var B=$('rvB'),F=$('rvF');B.textContent='';F.textContent='';
   if(step==='form'){$('rvT').textContent='Leave a review';var f=el('div','rvf');
    if(LOCS.length>1){f.appendChild(el('label',null,'Which location?')).setAttribute('for','rvLoc');var sel=document.createElement('select');sel.id='rvLoc';LOCS.forEach(function(L,i){var o=document.createElement('option');o.value=i;o.textContent=L.n;if(i===st.loc)o.selected=true;sel.appendChild(o)});sel.addEventListener('change',function(){st.loc=+sel.value});f.appendChild(sel)}
    f.appendChild(el('label',null,'How was your visit?'));var row=el('div','rvst');row.setAttribute('role','radiogroup');row.setAttribute('aria-label','Rating');
    for(var i=1;i<=5;i++)(function(n){var b=el('button',n<=st.stars?'on':'','\u2605');b.type='button';b.setAttribute('data-star',n);b.setAttribute('role','radio');b.setAttribute('aria-checked',n===st.stars?'true':'false');b.setAttribute('aria-label',n+(n===1?' star':' stars'));b.addEventListener('click',function(){st.stars=n;var m=$('rvMsg');if(m)m.textContent='';[].forEach.call(row.children,function(c,k){c.className=k<n?'on':'';c.setAttribute('aria-checked',k+1===n?'true':'false')})});row.appendChild(b)})(i);f.appendChild(row);
    f.appendChild(el('label',null,'Tell us about it (optional)')).setAttribute('for','rvTx');var ta=document.createElement('textarea');ta.id='rvTx';ta.maxLength=600;ta.value=st.text;ta.placeholder='What went well? What could be better?';ta.addEventListener('input',function(){st.text=ta.value});f.appendChild(ta);
    f.appendChild(el('label',null,'Your name (optional)')).setAttribute('for','rvNm');var nm=document.createElement('input');nm.id='rvNm';nm.maxLength=40;nm.value=st.name;nm.autocomplete='given-name';nm.addEventListener('input',function(){st.name=nm.value});f.appendChild(nm);
    f.appendChild(el('label',null,'Phone or email, only if you want us to get back to you (optional)')).setAttribute('for','rvCt');var ct=document.createElement('input');ct.id='rvCt';ct.maxLength=80;ct.value=st.contact;ct.addEventListener('input',function(){st.contact=ct.value});f.appendChild(ct);
    f.appendChild(el('p','rvfine','Your review goes to the manager. If you give '+RV.publicMin+' stars, we also offer to help you share it on Google. If you give fewer, a manager reads it first and may reach out, and you can still post it on Google yourself. We never pay or reward anyone for a review. See the Privacy Policy for how we keep what you send.'));
    B.appendChild(f);var m=el('p','rvfine','');m.id='rvMsg';m.setAttribute('role','alert');m.style.color='#ffd75e';m.style.fontWeight='800';B.appendChild(m);
    var go=el('button','btn','Send my review');go.type='button';go.id='rvGo';go.addEventListener('click',submit);F.appendChild(go);return}
   var pub=step==='pub',L=LOCS[st.loc]||LOCS[0],lk=links(st.loc);B.className='body rvdone';
   if(pub){$('rvT').textContent='Thank you!';B.appendChild(el('div','big','\u2605\u2605\u2605\u2605\u2605 Thank you!'));B.appendChild(el('p',null,'We are so glad you had a great visit. Would you share it on Google too? It helps other people find us, and it only takes a minute.'));
    var g=el('button','btn','Copy my words and open Google');g.type='button';g.id='rvGoogle';g.addEventListener('click',function(){copy(st.text);window.open(lk.google,'_blank','noopener');toast('Your words are copied. Paste them on Google.')});B.appendChild(g);
    if(lk.yelp){var y=el('button','btn alt','Open Yelp');y.type='button';y.id='rvYelp';y.addEventListener('click',function(){copy(st.text);window.open(lk.yelp,'_blank','noopener')});B.appendChild(y)}
    B.appendChild(el('p','rvfine','Google asks you to sign in with your own account, and we cannot post for you. It is your choice and your words.'))}
   else{$('rvT').textContent='Thank you';B.appendChild(el('div','big','Thank you for telling us.'));B.appendChild(el('p',null,'A manager will read this personally. We are sorry your visit was not a '+RV.publicMin+'. '+(st.contact?'We may get in touch.':'If you would like us to get back to you, call us.')));
    var c=el('a','btn','Call '+L.ph);c.href='tel:'+L.ph.replace(/\D/g,'');c.style.textDecoration='none';B.appendChild(c);var a=el('a','small','You can also share your review publicly on Google');a.href=lk.google;a.target='_blank';a.rel='noopener noreferrer';a.id='rvPub';B.appendChild(a)}
   var dn=el('button','btn',pub?'Done':'Close');dn.type='button';dn.addEventListener('click',close);F.appendChild(dn)}
  function copy(t){try{if(t&&navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).catch(function(){})}catch(e){}}
  function submit(){if(!st.stars){var m=$('rvMsg');m.textContent='Please tap the stars to rate your visit.';return}
   var L=LOCS[st.loc]||LOCS[0],r={id:'rv'+Date.now(),stars:st.stars,text:(st.text||'').trim().slice(0,600),name:(st.name||'').trim().slice(0,40),contact:(st.contact||'').trim().slice(0,80),loc:L.short||L.n,at:Date.now(),status:'new',pub:st.stars>=RV.publicMin};
   var o=ostore();o.reviews=o.reviews||[];o.reviews.push(r);osave(o);RID=r.id;step=r.pub?'pub':'low';B0();draw()}
  function B0(){$('rvB').className='body'}
  $('rvX').addEventListener('click',close);document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!$('rv').classList.contains('hide'))close()});
  [].forEach.call(document.querySelectorAll('[data-rvopen]'),function(b){b.addEventListener('click',open)});RVOPEN=open;
 })();
