
 /* PLAY AND WIN: a free weekly spin of the wheel, a just-for-fun game, and a perks list the points can be redeemed for. Points are a thank-you: no cash value, not money. DEMO: the spin is drawn and kept in this browser; a live restaurant must draw and record every spin on the server so it cannot be changed. */
 (function(){
  var PL={{json:play}},WH={{json:d_wheel}},PK={{json:d_perks}},TZ={{json:timezone}},DN=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],opener=null,spinning=false,armed=null,view='main',rot=-(360/WH.length)/2;
  function pad(n){return (n<10?'0':'')+n}
  function nowTz(){var o={};new Intl.DateTimeFormat('en-US',{timeZone:TZ,weekday:'long',year:'numeric',month:'numeric',day:'numeric'}).formatToParts(new Date()).forEach(function(x){o[x.type]=x.value});var d=DN.indexOf(o.weekday),dt=new Date(Date.UTC(+o.year,+o.month-1,+o.day-((d+6)%7)));return{wk:dt.getUTCFullYear()+'-'+pad(dt.getUTCMonth()+1)+'-'+pad(dt.getUTCDate()),d:d}}
  function rnd(n){var c=window.crypto,a=new Uint32Array(1),lim=Math.floor(4294967296/n)*n;do{c.getRandomValues(a)}while(a[0]>=lim);return a[0]%n}
  function jp(){return S.jp||0}
  function add(n,why){if(!n)return;S.jp=jp()+n;S.jlog=S.jlog||[];S.jlog.push({t:why,p:n,at:Date.now()});S.jlog=S.jlog.slice(-10);save()}
  JPADD=function(n,why){if(S.on){S.spendAt=Date.now();if(n)add(n,why);else save()}};
  function nextAt(){return S.spin&&S.spin.at?S.spin.at+PL.cooldownHours*3600000:0}
  function unlocked(){return !S.spin||(S.spendAt||0)>S.spin.at}
  function st3(){if(Date.now()<nextAt())return 'wait';return unlocked()?'ready':'need'}
  function canSpin(){return st3()==='ready'}
  function parts(){var t=Math.max(0,Math.ceil((nextAt()-Date.now())/1000));return{d:Math.floor(t/86400),h:Math.floor(t%86400/3600),m:Math.floor(t%3600/60),s:t%60}}
  function cdShort(){var q=parts();return q.d+'d '+pad(q.h)+'h '+pad(q.m)+'m '+pad(q.s)+'s'}
  function cdWords(){var q=parts();function w(n,a){return n+' '+a+(n===1?'':'s')}return w(q.d,'day')+' '+w(q.h,'hour')+' '+w(q.m,'minute')+' '+w(q.s,'second')}
  function noteText(){var k=st3();if(k==='wait')return 'Your next free spin opens in '+cdWords()+'.'+(unlocked()?'':' To keep spinning, also send a receipt or place an order in the app before then.');if(k==='need')return 'Your countdown is over. To unlock your next spin, send a receipt or place an order in the app. Receipts also earn you rewards.';return ''}
  function goText(){var k=st3();return k==='wait'?'Next free spin in '+cdShort():(k==='need'?'Send a receipt to unlock your spin':'Spin the wheel')}
  /* soft wheel sounds, made in the browser (no files): a tick each time a slice passes the pointer, and a little chime when it stops */
  var AC=null,SND=true,lastK=null;try{SND=localStorage.getItem('kt_wheel_snd')!=='off'}catch(e){}
  function ac(){try{if(!AC){var C=window.AudioContext||window.webkitAudioContext;if(C)AC=new C()}if(AC&&AC.state==='suspended')AC.resume()}catch(e){}return AC}
  function tone(f,t0,dur,vol,type){var a=AC;if(!a)return;var o=a.createOscillator(),g=a.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,a.currentTime+t0);g.gain.setValueAtTime(0.0001,a.currentTime+t0);g.gain.exponentialRampToValueAtTime(vol,a.currentTime+t0+0.006);g.gain.exponentialRampToValueAtTime(0.0001,a.currentTime+t0+dur);o.connect(g);g.connect(a.destination);o.start(a.currentTime+t0);o.stop(a.currentTime+t0+dur+0.02)}
  function tickSnd(){if(!SND||!ac())return;tone(1250,0,0.05,0.05,'triangle');tone(620,0,0.07,0.03,'sine')}
  function chimeSnd(){if(!SND||!ac())return;[523.25,659.25,783.99,1046.5].forEach(function(f,i){tone(f,i*0.13,0.55,0.06,'sine')})}
  function sliceK(){return Math.floor(-rot/(360/WH.length))}
  var cdT=0;function cdTick(){clearInterval(cdT);cdT=setInterval(function(){if($('sp').classList.contains('hide')||phase!=='idle')return;var g=$('spGo'),n=$('spNx');if(!g)return;if(st3()==='ready'||(g.dataset.k&&g.dataset.k!==st3())){clearInterval(cdT);draw();return}if(st3()==='wait')g.textContent=goText();if(n)n.textContent=noteText()},1000)}
  function wheelSvg(){var N=WH.length,R=150,c=150,col=['#0f5d34','#e2f0e6','#1fb5a6','#8fbfa0'],s='<svg viewBox="0 0 300 300" aria-hidden="true"><circle cx="150" cy="150" r="149" fill="#0b3d1f"/>';
   for(var i=0;i<N;i++){var a0=(i*360/N-90)*Math.PI/180,a1=((i+1)*360/N-90)*Math.PI/180,x0=c+R*Math.cos(a0),y0=c+R*Math.sin(a0),x1=c+R*Math.cos(a1),y1=c+R*Math.sin(a1),fill=col[i%2===0?(i%4===0?0:2):(i%4===1?1:3)],mid=((i+.5)*360/N-90),dark=(fill==='#0f5d34'||fill==='#1fb5a6');
    s+='<path d="M150 150L'+x0.toFixed(1)+' '+y0.toFixed(1)+'A140 140 0 0 1 '+x1.toFixed(1)+' '+y1.toFixed(1)+'Z" transform="translate(0 0)" fill="'+fill+'" stroke="#0b3d1f" stroke-width="2"/>';
    s+='<text x="150" y="42" text-anchor="middle" font-family="Lato,system-ui,sans-serif" font-weight="900" font-size="'+(N>14?(WH[i]>=100?13:16):(WH[i]>=100?18:22))+'" fill="'+(dark?'#ffffff':'#0b3d1f')+'" transform="rotate('+(mid+90)+' 150 150)">'+WH[i]+'</text>'}
   return s+'<circle cx="150" cy="150" r="16" fill="#0b3d1f" stroke="#8fbfa0" stroke-width="3"/></svg>'}
  function ptr(){return '<svg class="wp" viewBox="0 0 28 34" aria-hidden="true"><path d="M14 34L2 8a14 14 0 0 1 24 0z" fill="#fbfdfb" stroke="#0b3d1f" stroke-width="3"/></svg>'}
  function open(){opener=document.activeElement;view='main';armed=null;$('sp').classList.remove('hide');document.body.style.overflow='hidden';draw();var t=$('spT');t.setAttribute('tabindex','-1');t.focus()}
  function close(){if(phase==='stopping')return;hideWin();if(phase==='free'){cancelAnimationFrame(raf);phase='idle';spinning=false}GAMESTOP();$('sp').classList.add('hide');document.body.style.overflow='';if(opener&&opener.focus){try{opener.focus()}catch(e){}}}
  function need(B,F,msg){var b=el('button','btn','Sign up or sign in to spin for real');b.type='button';b.addEventListener('click',function(){close();showJoin()});F.appendChild(b)}
  function oddsText(){var m={};WH.forEach(function(v){m[v]=(m[v]||0)+1});return Object.keys(m).map(Number).sort(function(a,b){return a-b}).map(function(v){return m[v]+' of '+WH.length+' slices pay '+v+' points (1 in '+(WH.length/m[v]).toFixed(m[v]*10%WH.length?1:0).replace(/\.0$/,'')+')'}).join('; ')}
  function draw(){var B=$('spB'),F=$('spF');B.textContent='';F.textContent='';
   if(view==='rules'){$('spT').textContent='How the wheel works';B.style.textAlign='left';var ul=el('ul');ul.style.cssText='margin:6px 0;padding-left:20px;font:700 16px/1.4 Lato,system-ui,sans-serif';PL.rules.concat(['Each of the '+WH.length+' slices has the same chance, 1 in '+WH.length+' per spin: '+oddsText()+'.']).forEach(function(t){var li=el('li',null,t);li.style.margin='0 0 8px';ul.appendChild(li)});B.appendChild(ul);var bk=el('button','btn','Back');bk.type='button';bk.addEventListener('click',function(){view='main';draw()});F.appendChild(bk);return}
   if(view==='game'){$('spT').textContent=PL.gameTitle;B.style.textAlign='center';gameUI(B,F);return}
   B.style.textAlign='center';$('spT').textContent='{{js:play.title}}';
   if(!S.on){B.appendChild(el('div','pn','Try the wheel as many times as you like. It is only a demo, so no points are won.'));B.appendChild(wheelBox(false));var gr=el('div','sres');gr.id='spRes';gr.setAttribute('role','status');gr.setAttribute('aria-live','polite');B.appendChild(gr);B.appendChild(demoBtn());B.appendChild(el('p','pnote','Members get a free spin {{js:play.every}}, and win real points.'));need(B,F,'Sign up or sign in to spin for real and keep your points.');return}
   var pn=el('div','pn');pn.appendChild(document.createTextNode('Your {{js:play.unit}}: '));pn.appendChild(el('b',null,String(jp())));pn.id='spPts';B.appendChild(pn);
   B.appendChild(wheelBox(true));var res=el('div','sres');res.id='spRes';res.setAttribute('role','status');res.setAttribute('aria-live','polite');B.appendChild(res);
   var kk=st3(),cs=kk==='ready',go=el('button','btn',phase==='free'?'Stop':goText());go.type='button';go.id='spGo';go.dataset.k=kk;go.disabled=kk==='wait'&&phase!=='free';go.addEventListener('click',function(){spin(false)});B.appendChild(go);
   if(!cs){res.textContent=S.spin&&S.spin.won?'Your last spin won '+S.spin.won+' {{js:play.unit}}.':'';var nx=el('p',null,noteText());nx.id='spNx';cdTick();nx.style.cssText='font:700 16px/1.35 Lato,system-ui,sans-serif;margin:8px 0';B.appendChild(nx)}
   B.appendChild(demoBtn());var rl=el('button','plink','How the wheel works, and the odds');rl.type='button';rl.addEventListener('click',function(){view='rules';draw()});B.appendChild(rl);var sb=el('button','plink',SND?'Wheel sound: on':'Wheel sound: off');sb.type='button';sb.id='spSnd';sb.addEventListener('click',function(){SND=!SND;try{localStorage.setItem('kt_wheel_snd',SND?'on':'off')}catch(e){}if(SND){ac();tickSnd()}sb.textContent=SND?'Wheel sound: on':'Wheel sound: off'});B.appendChild(sb);
   B.appendChild(el('div','rib','What you can get'));perks(B);
   B.appendChild(el('div','rib','Just for fun'));var g=el('div','pk');g.appendChild(el('b',null,PL.gameTitle));g.appendChild(el('p',null,PL.gameText));var gb=el('button','btn','Play');gb.type='button';gb.id='gmGo';gb.addEventListener('click',function(){view='game';draw()});g.appendChild(gb);B.appendChild(g);
   var cl=el('button','btn','Done');cl.type='button';cl.addEventListener('click',close);F.appendChild(cl)}
  /* the winner pop-up: shown when the wheel stops */
  function hideWin(){var w=$('spWin');if(w&&w.parentNode)w.parentNode.removeChild(w)}
  function showWin(won,demo){hideWin();var w=el('div','winov');w.id='spWin';w.setAttribute('role','alertdialog');w.setAttribute('aria-modal','true');w.setAttribute('aria-labelledby','spWinT');var c=el('div','wincard');if(demo)c.appendChild(el('small','wd','Demo spin'));var t=el('div','wt','WINNER!');t.id='spWinT';c.appendChild(t);c.appendChild(el('div','wn',String(won)));c.appendChild(el('div','wu','{{js:play.unit}}'));c.appendChild(el('p',null,demo?'It is only a trial, so no points were added. Sign in to spin for real.':'Added to your points. Save them up for food perks.'));var b=el('button','btn','Nice!');b.type='button';b.id='spWinOk';b.addEventListener('click',hideWin);c.appendChild(b);w.appendChild(c);$('sp').appendChild(w);try{b.focus()}catch(e){}}
  function demoBtn(){var d=el('button','btn alt',phase==='free'&&isDemo?'Stop':'Try a demo spin (just a trial)');d.type='button';d.id='spDemo';d.disabled=phase==='stopping'||(phase==='free'&&!isDemo);d.addEventListener('click',function(){spin(true)});return d}
  function wheelBox(live){var w=el('div','wh');w.innerHTML='<div class="wr" id="wr" style="transform:rotate('+rot+'deg)">'+wheelSvg()+'</div>'+ptr();return w}
  var isDemo=false,phase='idle',raf=0,speed=110,freeT=0;
  function setRot(){var wr=$('wr');if(wr)wr.style.transform='rotate('+rot+'deg)';var k=sliceK();if(lastK===null)lastK=k;if(k!==lastK){lastK=k;if(phase==='free'||phase==='stopping')tickSnd()}}
  function reduce(){try{return window.matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}}
  /* Press Spin: the wheel turns slowly. Press Stop: it slows down and settles. Where it lands is drawn by chance when you press Stop, not by your timing. */
  function spin(d){if(phase==='stopping')return;if(phase==='free'){stopIt();return}if(!d){if(!S.on)return;if(st3()==='need'){close();var rg=$('rcGo');if(rg)rg.click();return}if(!canSpin())return}isDemo=!!d;
   ac();if(reduce()){stopIt();return}
   lastK=sliceK();phase='free';spinning=true;var go=$(d?'spDemo':'spGo'),o0=$(d?'spGo':'spDemo');if(o0)o0.disabled=true;go.textContent='Stop';var res=$('spRes');if(res)res.textContent='';var last=performance.now();freeT=last;
   function tick(now){if(phase!=='free')return;var dt=Math.min(60,now-last)/1000;last=now;rot+=speed*dt;setRot();if(now-freeT>20000){stopIt();return}raf=requestAnimationFrame(tick)}
   raf=requestAnimationFrame(tick)}
  function stopIt(){if(phase==='stopping')return;cancelAnimationFrame(raf);var go=$('spGo'),gd=$('spDemo');if(go)go.disabled=true;if(gd)gd.disabled=true;var ab=isDemo?gd:go;if(ab)ab.textContent='Slowing down\u2026';phase='stopping';spinning=true;
   var i=rnd(WH.length),won=WH[i],N=WH.length,sl=360/N,jit=(rnd(61)-30)/100*sl,target=-(i+.5)*sl+jit,m=(((target-rot)%360)+360)%360,D=m<180?m+360:m,v0=reduce()?0:speed,T=v0?2*D/v0:0,cur=rot,t0=performance.now(),done=false;
   if(!isDemo){S.spin={wk:nowTz().wk,at:Date.now(),won:won,idx:i};add(won,'Wheel spin');var o=ostore();o.spins=o.spins||[];o.spins.push({name:S.name,wk:S.spin.wk,won:won,at:Date.now()});osave(o)}
   function fin(){if(done)return;done=true;rot=cur+D;setRot();phase='idle';spinning=false;var r=$('spRes');if(r){r.textContent=isDemo?'Demo spin: that would be '+won+' {{js:play.unit}}. It is only a trial, so no points were added.':'You won '+won+' {{js:play.unit}}!'}chimeSnd();var p=$('spPts');if(p)p.lastChild.textContent=String(jp());paint();if(view==='main')draw2();showWin(won,isDemo)}
   if(!T){fin();return}
   function step(now){if(done)return;var t=Math.min(T,(now-t0)/1000);rot=cur+v0*t-(v0/(2*T))*t*t;setRot();if(t>=T){fin();return}requestAnimationFrame(step)}
   requestAnimationFrame(step)}
  function draw2(){var B=$('spB');var r=$('spRes'),txt=r?r.textContent:'';draw();var r2=$('spRes');if(r2)r2.textContent=txt}
  function perks(B){var pts=jp();PK.slice().sort(function(a,b){return a.cost-b.cost}).forEach(function(k){var d=el('div','pk'+(k.star?' star':'')),can=pts>=k.cost;d.appendChild(el('b',null,k.title));d.appendChild(el('span','pc2',k.cost+' {{js:play.unit}}'));d.appendChild(el('p',null,k.text));var pb=el('div','pb'),i=el('i');i.style.width=Math.min(100,Math.round(pts/k.cost*100))+'%';pb.appendChild(i);d.appendChild(pb);d.appendChild(el('small',null,can?'You have enough!':(k.cost-pts)+' more to go'));
    var b=el('button','btn',armed===k.id?'Tap again to redeem':'Redeem '+k.cost);b.type='button';b.setAttribute('data-perk',k.id);b.disabled=!can;b.addEventListener('click',function(){cash(k)});d.appendChild(b);B.appendChild(d)})}
  function cash(k){if(jp()<k.cost)return;if(armed!==k.id){armed=k.id;draw();return}armed=null;var code=String(1000+rnd(9000));add(-k.cost,'Redeemed: '+k.title);S.perks=S.perks||[];S.perks.push({id:k.id,code:code,at:Date.now()});save();
   var o=ostore();o.perks=o.perks||[];o.perks.push({id:k.id,title:k.title,name:S.name+(S.ln?' '+S.ln:''),ph:S.ph||'',code:code,at:Date.now(),status:'open',meet:!!k.meet});osave(o);paint();
   var B=$('spB'),F=$('spF');B.textContent='';F.textContent='';$('spT').textContent='You did it!';var w=el('div','pcard');w.appendChild(el('div','sres',k.title));var c=el('div','pk star');c.appendChild(el('b',null,'Your code'));var cd=el('div','sres',code);cd.style.cssText='font-size:48px;letter-spacing:.12em;color:var(--green)';c.appendChild(cd);c.appendChild(el('p',null,k.meet?'Phone us with this code to pick a day and time for your meet and greet with Johnny. We will take your photo with Johnny and he will sign it for you.':'Show this screen to your server before you order. '+(k.how||'')));w.appendChild(c);B.appendChild(w);if(k.meet){var a=el('a','btn','Phone {{js:phone}}');a.href='tel:{{phone_tel}}';a.style.cssText='display:block;text-align:center;text-decoration:none;margin-top:10px';B.appendChild(a)}
   var dn=el('button','btn','Done');dn.type='button';dn.addEventListener('click',function(){view='main';draw()});F.appendChild(dn)}
  /* the game: catch falling wings for 20 seconds. Just for fun, no prize. */
  var GM=null;function GAMESTOP(){if(GM){GM.stop=true;GM=null}}
  function gameUI(B,F){B.appendChild(el('p',null,'Tap the wings as they fall. You have '+PL.gameSeconds+' seconds. No prize, just for fun.'));var cv=document.createElement('canvas');cv.className='pgm';cv.width=300;cv.height=400;cv.id='gmCv';cv.setAttribute('aria-label','Wing catching game');B.appendChild(cv);var sc=el('div','sres','Best: '+((S.gbest)||0));sc.id='gmScore';B.appendChild(sc);
   var st=el('button','btn','Start');st.type='button';st.id='gmStart';st.addEventListener('click',function(){run(cv,sc,st)});F.appendChild(st);var bk=el('button','mbtn','Back');bk.type='button';bk.style.color='var(--deep)';bk.addEventListener('click',function(){GAMESTOP();view='main';draw()});F.appendChild(bk);dr(cv,[],0,0)}
  function dr(cv,w,score,left){var g=cv.getContext('2d');g.fillStyle='#f4faf6';g.fillRect(0,0,300,400);w.forEach(function(x){g.save();g.translate(x.x,x.y);g.rotate(x.r);g.fillStyle='#c9772b';g.beginPath();g.ellipse(0,0,22,13,0,0,6.3);g.fill();g.fillStyle='#fbfdfb';g.fillRect(16,-3,14,6);g.restore()});g.fillStyle='#0b3d1f';g.font='900 22px Lato,sans-serif';g.fillText('Caught: '+score,10,28);if(left)g.fillText(left+'s',250,28)}
  function run(cv,sc,st){GAMESTOP();var w=[],score=0,t0=performance.now(),last=t0,spawn=0,me={stop:false};GM=me;st.disabled=true;
   cv.onpointerdown=function(e){var r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*300/r.width,y=(e.clientY-r.top)*400/r.height;for(var i=w.length-1;i>=0;i--){var d=Math.hypot(w[i].x-x,w[i].y-y);if(d<34){w.splice(i,1);score++;break}}};
   function tick(now){if(me.stop)return;var dt=Math.min(50,now-last)/1000;last=now;var el2=(now-t0)/1000;spawn-=dt;if(spawn<=0&&el2<PL.gameSeconds){w.push({x:24+rnd(252),y:-20,r:rnd(628)/100,v:90+rnd(90),s:(rnd(200)-100)/200});spawn=.45}
    w.forEach(function(x){x.y+=x.v*dt;x.r+=x.s*dt});w=w.filter(function(x){return x.y<430});dr(cv,w,score,Math.max(0,Math.ceil(PL.gameSeconds-el2)));
    if(el2>=PL.gameSeconds){GM=null;st.disabled=false;st.textContent='Play again';cv.onpointerdown=null;if(score>(S.gbest||0)){S.gbest=score;save()}sc.textContent='You caught '+score+'. Best: '+(S.gbest||0);return}requestAnimationFrame(tick)}
   requestAnimationFrame(tick)}
  $('spOpen').addEventListener('click',open);$('spX').addEventListener('click',close);if($('spOpen2'))$('spOpen2').addEventListener('click',open);document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!$('sp').classList.contains('hide')){if($('spWin'))hideWin();else close()}});SPOPEN=open;
  SPBOT=function(has){if(!has('spin','wheel','game','play','points','meet','johnny mac meet','autograph'))return null;return{t:'Members get one free spin of the wheel {{js:play.every}}, and you can cash points in for perks, including a meet and greet with Johnny. Open Play and win from the menu.',go:'play',btn:'Play and win'}};
 })();
