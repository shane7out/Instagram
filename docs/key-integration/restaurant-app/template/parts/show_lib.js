/* ---- THE SHOW (demo). Videos from the restaurant (files in the show folder, listed in data/show.json) plus clips the team uploads. Team uploads are stored on this device only (IndexedDB) until the live setup step; a manager chooses which ones guests may see. */
var SHC={{json:show}},SHD={{json:d_show}};
var SHW=(function(){
 var K='{{storage.owner}}',DB='{{storage.owner}}_show',cur=null,io=null;
 function ld(){try{var o=JSON.parse(localStorage.getItem(K)||'null');if(o&&o.receipts)return o}catch(e){}return{members:{},receipts:[],settings:{auto:false}}}
 function sv(o){try{localStorage.setItem(K,JSON.stringify(o))}catch(e){}}
 function idb(cb){try{var r=indexedDB.open(DB,1);r.onupgradeneeded=function(){r.result.createObjectStore('v')};r.onsuccess=function(){cb(r.result)};r.onerror=function(){cb(null)}}catch(e){cb(null)}}
 function put(id,blob,cb){idb(function(d){if(!d){cb(false);return}var t=d.transaction('v','readwrite');t.objectStore('v').put(blob,id);t.oncomplete=function(){d.close();cb(true)};t.onerror=function(){d.close();cb(false)}})}
 function get(id,cb){idb(function(d){if(!d){cb(null);return}var q=d.transaction('v').objectStore('v').get(id);q.onsuccess=function(){d.close();cb(q.result||null)};q.onerror=function(){d.close();cb(null)}})}
 function del(id){idb(function(d){if(!d)return;var t=d.transaction('v','readwrite');t.objectStore('v').delete(id);t.oncomplete=function(){d.close()}})}
 function uploads(){return (ld().show||[]).slice()}
 function items(scope){var out=SHD.map(function(x){return{id:x.id,title:x.title,caption:x.caption||'',by:x.by||SHC.brandName,at:x.at||0,src:x.src,poster:x.poster||'',kind:'brand',status:'public'}});
  uploads().forEach(function(u){if(u.status==='removed')return;if(scope==='guest'&&u.status!=='public')return;out.push({id:u.id,title:u.title,caption:u.caption||'',by:u.by,empId:u.empId,at:u.at,poster:u.poster||'',kind:'team',status:u.status})});
  out.sort(function(a,b){return (b.at||0)-(a.at||0)});return out}
 function setStatus(id,st){var o=ld();(o.show||[]).forEach(function(u){if(u.id===id)u.status=st});sv(o);if(st==='removed')del(id)}
 function css(){if(document.getElementById('shCss'))return;var s=document.createElement('style');s.id='shCss';s.textContent='.shc{margin:0 0 16px;border:2px solid #8fbfa0;border-radius:14px;background:#fbfdfb;overflow:hidden;color:#1d1a12}.shc .vw{position:relative;background:#06240f;aspect-ratio:9/12;max-height:68vh;width:100%}.shc video,.shc .vw img{width:100%;height:100%;object-fit:contain;display:block;background:#06240f}.shc .pl{position:absolute;inset:0;margin:auto;width:68px;height:68px;border-radius:50%;border:0;background:#0f5d34;color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center}.shc .pl svg{width:30px;height:30px;fill:#fff}.shc .mu{position:absolute;right:10px;bottom:10px;min-height:40px;padding:0 12px;border:2px solid #8fbfa0;border-radius:10px;background:rgba(6,36,15,.85);color:#e2f0e6;font:900 14px Lato,system-ui,sans-serif;cursor:pointer}.shc .tx{padding:10px 12px 12px}.shc .tx b{display:block;font:900 19px/1.25 Lato,system-ui,sans-serif;color:#0b3d1f}.shc .tx p{margin:4px 0 0;font:700 16px/1.35 Lato,system-ui,sans-serif}.shc .tx small{display:block;margin-top:6px;font:700 14px/1.3 Lato,system-ui,sans-serif;color:#4f6a5a}.shc .tg{display:inline-block;margin:6px 6px 0 0;padding:3px 8px;border:2px solid #8fbfa0;border-radius:8px;background:#f4faf6;color:#0f5d34;font:800 13px Lato,system-ui,sans-serif}';document.head.appendChild(s)}
 function dlabel(ms){if(!ms)return '';var d=new Date(ms);return ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][d.getMonth()]+' '+d.getDate()+', '+d.getFullYear()}
 function stopOthers(v){if(cur&&cur!==v){try{cur.pause()}catch(e){}}cur=v}
 function card(it,extra){css();var c=document.createElement('article');c.className='shc';c.dataset.id=it.id;var vw=document.createElement('div');vw.className='vw';var v=document.createElement('video');v.setAttribute('playsinline','');v.setAttribute('webkit-playsinline','');v.preload='none';v.muted=true;v.loop=true;v.setAttribute('aria-label',it.title);if(it.poster)v.poster=it.poster;vw.appendChild(v);
  var pl=document.createElement('button');pl.type='button';pl.className='pl';pl.setAttribute('aria-label','Play '+it.title);pl.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';vw.appendChild(pl);
  var mu=document.createElement('button');mu.type='button';mu.className='mu hide';mu.style.display='none';mu.textContent='Sound on';vw.appendChild(mu);c.appendChild(vw);
  var tx=document.createElement('div');tx.className='tx';var b=document.createElement('b');b.textContent=it.title;tx.appendChild(b);if(it.caption){var p=document.createElement('p');p.textContent=it.caption;tx.appendChild(p)}var sm=document.createElement('small');sm.textContent=(it.by?'By '+it.by:'')+(it.at?' \u00b7 '+dlabel(it.at):'');tx.appendChild(sm);if(extra)extra(tx,it);c.appendChild(tx);
  var ready=false;function load(cb){if(ready){cb();return}if(it.kind==='brand'){v.src=it.src;ready=true;cb()}else get(it.id,function(bl){if(!bl){pl.style.display='none';return}v.src=URL.createObjectURL(bl);ready=true;cb()})}
  function play(){load(function(){stopOthers(v);var pr=v.play();if(pr&&pr.then)pr.then(function(){pl.style.display='none';mu.style.display=v.muted?'':'none'}).catch(function(){pl.style.display='flex'})})}
  pl.addEventListener('click',function(){v.muted=false;play()});
  mu.addEventListener('click',function(){v.muted=false;mu.style.display='none'});
  v.addEventListener('click',function(){if(v.paused){play()}else{v.pause();pl.style.display='flex'}});
  c._play=play;c._pause=function(){try{v.pause()}catch(e){}};return c}
 function feed(box,scope,extra,emptyMsg){css();box.textContent='';var its=items(scope);if(io){try{io.disconnect()}catch(e){}io=null}
  if(!its.length){var e=document.createElement('p');e.className='shempty';e.textContent=emptyMsg||'Videos are coming soon.';e.style.cssText='font:700 17px/1.4 Lato,system-ui,sans-serif;text-align:center;margin:20px 8px';box.appendChild(e);return}
  its.forEach(function(it){box.appendChild(card(it,extra))});
  var reduce=false;try{reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}
  if(!reduce&&'IntersectionObserver' in window){io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting&&en.intersectionRatio>=.6&&en.target._play)en.target._play()})},{threshold:[.6]});[].forEach.call(box.querySelectorAll('.shc'),function(c){io.observe(c)})}}
 function stop(){[].forEach.call(document.querySelectorAll('.shc'),function(c){if(c._pause)c._pause()});if(io){try{io.disconnect()}catch(e){}io=null}cur=null}
 /* upload: checks the file, makes a still picture, stores it on this device */
 function add(file,meta,cb){var max=(SHC.maxMB||80)*1048576;if(!file||!/^video\//.test(file.type||'')){cb({ok:false,msg:'Please choose a video file.'});return}if(file.size>max){cb({ok:false,msg:'That video is too big. The limit is '+SHC.maxMB+' MB. Try a shorter clip.'});return}
  var url=URL.createObjectURL(file),v=document.createElement('video');v.muted=true;v.preload='metadata';v.playsInline=true;var done=false;
  function fail(m){if(done)return;done=true;URL.revokeObjectURL(url);cb({ok:false,msg:m})}
  v.onerror=function(){fail('This phone could not read that video. Try another one.')};
  v.onloadedmetadata=function(){if(v.duration>SHC.maxSeconds+0.5){fail('Please keep clips to '+SHC.maxSeconds+' seconds or less.');return}try{v.currentTime=Math.min(1,(v.duration||1)/2)}catch(e){}};
  v.onseeked=function(){if(done)return;var poster='';try{var cv=document.createElement('canvas'),w=Math.min(360,v.videoWidth||360),h=Math.round(w*(v.videoHeight||480)/(v.videoWidth||360));cv.width=w;cv.height=h;cv.getContext('2d').drawImage(v,0,0,w,h);poster=cv.toDataURL('image/jpeg',.6)}catch(e){}
   var id='V'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);done=true;URL.revokeObjectURL(url);
   put(id,file,function(okp){if(!okp){cb({ok:false,msg:'This browser could not save the video.'});return}var o=ld();o.show=o.show||[];o.show.push({id:id,title:String(meta.title||'').slice(0,60),caption:String(meta.caption||'').slice(0,160),by:meta.by,empId:meta.empId,at:Date.now(),status:'team',poster:poster,dur:Math.round(v.duration||0)});sv(o);cb({ok:true,id:id})})};
  v.src=url}
 return{items:items,feed:feed,stop:stop,add:add,setStatus:setStatus,uploads:uploads,card:card}
})();
