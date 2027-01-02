/* 2026-12-24: if a page is opened over plain http, switch to https (the PIN pad needs a secure page) */
try{if(location.protocol==='http:'&&/(^|\.)keytechnologies\.si$/.test(location.hostname))location.replace('https://'+location.host+location.pathname+location.search+location.hash)}catch(e){}
/* KEY Platform: a soft "tap" when you press a demo (the on/off switch was removed 2026-12-04).
   Sound is made in the browser (no audio files). It only plays after a tap or click. */
(function(){
'use strict';
if(window.__kpSound)return;window.__kpSound=1;
var on=true;
try{localStorage.removeItem('kpSound')}catch(e){}   // the old on/off switch is gone; a leftover "off" on a phone must never silence the taps (2026-12-05)
var ctx=null;
var lastT=0;
function ac(){try{var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;ctx=ctx||new AC();return ctx}catch(e){return null}}
function play(c){
 try{
  var t=c.currentTime,o=c.createOscillator(),g=c.createGain();
  o.type='sine';o.frequency.setValueAtTime(1250,t);o.frequency.exponentialRampToValueAtTime(760,t+.06);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.05,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+.09);
  o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+.1);
 }catch(e){}
}
function tick(){
 if(!on)return;
 var nw=Date.now();if(nw-lastT<70)return;lastT=nw;   // one soft tick per tap, never a stutter
 var c=ac();if(!c)return;
 if(c.state==='running')play(c);
 else{try{var r=c.resume();if(r&&r.then)r.then(function(){play(c)}).catch(function(){});else play(c)}catch(e){play(c)}}   // a phone may keep the sound asleep until a tap wakes it
}
/* Menu open: one smooth, quiet rising sweep with a soft chime on top (Shane 2026-12-31: "a cool sound, something really smooth"). Only after the person taps the menu button; about a third of a second. */
function whooshPlay(c){
 try{
  var t=c.currentTime+.03,m=c.createGain();m.gain.value=1;m.connect(c.destination);
  var o=c.createOscillator(),g=c.createGain(),f=c.createBiquadFilter();
  o.type='sine';o.frequency.setValueAtTime(330,t);o.frequency.exponentialRampToValueAtTime(990,t+.3);
  f.type='lowpass';f.frequency.setValueAtTime(900,t);f.frequency.exponentialRampToValueAtTime(3200,t+.3);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.05,t+.08);g.gain.exponentialRampToValueAtTime(.0001,t+.34);
  o.connect(f);f.connect(g);g.connect(m);o.start(t);o.stop(t+.36);
  var o2=c.createOscillator(),g2=c.createGain();
  o2.type='sine';o2.frequency.setValueAtTime(1480,t+.1);
  g2.gain.setValueAtTime(.0001,t+.1);g2.gain.exponentialRampToValueAtTime(.022,t+.15);g2.gain.exponentialRampToValueAtTime(.0001,t+.42);
  o2.connect(g2);g2.connect(m);o2.start(t+.1);o2.stop(t+.45);
 }catch(e){}
}
window.__kpMenuSound=function(){
 var c=ac();if(!c)return;
 if(c.state==='running')whooshPlay(c);
 else{try{var r=c.resume();if(r&&r.then)r.then(function(){whooshPlay(c)}).catch(function(){});else whooshPlay(c)}catch(e){whooshPlay(c)}}
};
/* wake the sound on the very first touch or click of the visit, so the first real tap is already heard (iPhone keeps web sound locked until then) */
function unlock(){var c=ac();if(!c)return;try{c.resume();var b=c.createBuffer(1,1,22050),s=c.createBufferSource();s.buffer=b;s.connect(c.destination);s.start(0)}catch(e){}}
document.addEventListener('touchstart',unlock,{once:true,passive:true,capture:true});
document.addEventListener('pointerdown',unlock,{once:true,passive:true,capture:true});
document.addEventListener('click',unlock,{once:true,passive:true,capture:true});
var SEL_HOME='a.demo-link,.demo-strip a,a.sw-card,a[data-tap],#mobileMenu a[href*="key-platform"]';
var SEL_ALL='button,a.btn,.btn,summary,[role="button"],a.industry-card,a.watch-card,a.demo-tile,a.sw-card,a.svc-demo,a.svc-name,.kp-chip,.kp-switch a,.service-card a,.home-btn,#mobileMenu a,.mobile-menu a,.foot-links a,input[type=submit],a.back';
/* Shane 2027-01-01: tapping the KeyTechnologies name and key (top bar, every page) must make the same soft tap. Capture phase so the owner-shortcut tap counter cannot swallow it. */
document.addEventListener('click',function(e){var t=e.target&&e.target.closest&&e.target.closest('.logo,#ktbb a.ktbl');if(!t||(t.closest&&t.closest('[data-nosound]')))return;tick()},true);
var SEL='a.demo-tile,.demo-link,a.btn,button.primary,button.outline,button.btn,.kp-tabs .nav,.kp-chip,.kp-switch a,.service-card a';
document.addEventListener('click',function(e){
 var t=e.target.closest&&e.target.closest(SEL_ALL);if(!t||t.disabled)return;
 if(t.closest&&t.closest('[data-nosound]'))return;   // Shane 2026-12-05: EVERY click and touch makes the soft sound now, video play and pause bars and game boards included
 tick();   // Shane, 2026-12-04: a soft click on EVERY button, on every page
 var old=false;try{old=t.matches(document.querySelector('.kp-main')?SEL:SEL_HOME)}catch(x){}
 if(!old)return;   // only the demo links wait a moment so the tap is heard before the next page opens
 // let the tap be heard before another page opens
 if(t.tagName==='A'&&t.href&&e.button===0&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey&&!t.target&&t.href.split('#')[0]!==location.href.split('#')[0]){
  e.preventDefault();var href=t.href;document.body.classList.add('kp-leaving');setTimeout(function(){location.href=href},170);
 }
},true);
function addToggle(){
 var row=document.querySelector('.kp-switch');if(!row||document.getElementById('kpSound'))return;
 var b=document.createElement('button');b.type='button';b.id='kpSound';b.className='kp-soundbtn';
 // Shane, 2026-12-02: on a page with a video, this button is the VIDEO's sound switch (it used to only control a tiny tap click, so pressing it looked like nothing happened)
 var vid=document.querySelector('video[data-click-to-play]');
 if(vid){
  b.setAttribute('data-nogesture','');
  var paintV=function(){var snd=!vid.paused&&!vid.muted&&!vid.ended;b.textContent=snd?'Sound: on':'Sound: off';b.setAttribute('aria-label',snd?'Video sound is on. Press to turn it off':'Video sound is off. Press to turn it on')};
  ['volumechange','play','pause','playing','ended','loadedmetadata'].forEach(function(n){vid.addEventListener(n,paintV)});
  b.addEventListener('click',function(e){e.stopPropagation();if(vid._ktToggleSound)vid._ktToggleSound();setTimeout(paintV,60)});
  paintV();row.appendChild(b);return;
 }
 function paint(){b.textContent=on?'Sound: on':'Sound: off';b.setAttribute('aria-label',on?'Sound: on. Press to turn the tap sound off':'Sound: off. Press to turn the tap sound on')}
 b.addEventListener('click',function(e){e.stopPropagation();on=!on;try{localStorage.setItem('kpSound',on?'on':'off')}catch(x){}paint();if(on)tick()});
 paint();row.appendChild(b);
}
/* Shane, 2026-12-04: no on/off button on the pages ("we don't need that"). Videos have their own player controls; the soft tap sound stays on. */
var _kpOld=function(){var b=document.getElementById('kpSound');if(b&&b.parentNode)b.parentNode.removeChild(b)};_kpOld();

/* Shane 2026-12-05: "Anytime they make a click I want a sound. Anywhere and everywhere. Every touch needs a click. Play and pause need a click." */
var tapAt=0,sx=0,sy=0,st=0,touched=0;
document.addEventListener('touchstart',function(e){if(e.touches.length!==1)return;sx=e.touches[0].clientX;sy=e.touches[0].clientY;st=Date.now();touched=1},{passive:true,capture:true});
document.addEventListener('touchend',function(e){
 if(!touched)return;touched=0;var t=e.changedTouches&&e.changedTouches[0];if(!t)return;
 if(Math.abs(t.clientX-sx)>12||Math.abs(t.clientY-sy)>12||Date.now()-st>600)return;   // a scroll or a long press is not a tap
 if(e.target&&e.target.closest&&e.target.closest('[data-nosound]'))return;
 tapAt=Date.now();tick();
},{passive:true,capture:true});
document.addEventListener('click',function(e){
 if(Date.now()-tapAt<500)return;   // this tap already made its sound
 if(e.target&&e.target.closest&&e.target.closest('[data-nosound]'))return;
 tick();
},{passive:true,capture:true});

/* every ordinary link waits a heartbeat so its click is heard before the next page opens (the sound would be cut off otherwise) */
document.addEventListener('click',function(e){
 if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 var a=e.target&&e.target.closest&&e.target.closest('a[href]');
 if(!a||a.target||a.hasAttribute('download')||(a.matches&&a.matches('.logo,#ktbb a.ktbl,[data-nogesture],[data-nosound]')))return;
 var h=a.href;if(!/^https?:/.test(h)||h.split('#')[0]===location.href.split('#')[0])return;
 e.preventDefault();setTimeout(function(){location.href=h},130);
},false);

/* Shane 2026-12-05: "I don't want to see a white background ever, even when I scroll past the top or the bottom." The page behind the page (the area you see when it bounces) always takes the dark color of the page itself. */
function darkCanvas(){
 try{
  var de=document.documentElement,b=document.body;if(!de||!b)return;
  var bg=function(e){return getComputedStyle(e).backgroundColor};
  var clear=function(c){return !c||c==='transparent'||/rgba\(0, 0, 0, 0\)/.test(c)||c==='rgb(255, 255, 255)'};
  var col=clear(bg(b))?'#0f171e':bg(b);
  if(clear(bg(de))||bg(de)==='rgb(255, 255, 255)'){de.style.backgroundColor=col}
  if(clear(bg(b))){b.style.backgroundColor=col}
  de.style.colorScheme='dark';de.style.overscrollBehaviorY='none';b.style.overscrollBehaviorY='none';
 }catch(e){}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',darkCanvas);else darkCanvas();
window.addEventListener('load',darkCanvas);
})();

/* No lonely last word (Shane, 2026-12-05: "try not to ever have one sentence end with just one word; at least 3 words"). In every paragraph, list item, heading and caption
   the last three words are joined with non-breaking spaces, so the last line always holds at least three words. Runs on load and once more a moment later
   (for lists the page draws itself). Skips code, buttons, forms and anything with very long words. If joining would make a narrow screen scroll sideways, the
   joins that widened it are undone. Also asks the browser for balanced headings and pretty paragraphs. */
(function(){
var SEL='p,li,h2,h3,h4,dd,figcaption,blockquote,summary,.svc-desc,.lead';   // not h1: big headlines are only balanced, never joined
var SKIP='script,style,pre,code,textarea,button,select,option,input,label,svg,[data-no-orphan]';
try{var st=document.createElement('style');st.textContent='h1,h2,h3{text-wrap:balance}p,li,.svc-desc,.lead{text-wrap:pretty}';document.head.appendChild(st)}catch(e){}
/* Shane 2027-01-01: the menu fits on one screen on a phone: two columns, compact rows; if a screen is too short the last row is cut off so people know to scroll */
try{var sm=document.createElement('style');sm.textContent='@media (max-width:760px){.mobile-menu.open{display:flex!important;flex-direction:column;overflow:hidden!important;padding:6px 12px 8px!important;position:fixed!important;top:64px!important;left:8px!important;right:8px!important;bottom:auto!important;width:auto!important;max-width:460px;height:calc(100vh - 72px)!important;height:calc(100dvh - 72px)!important;max-height:none!important;border-radius:0 0 14px 14px}.mobile-menu .mm-cta-row{margin:4px 0!important;flex:0 0 auto}.mobile-menu a.mm-account{margin:0 0 4px!important;padding:6px 14px!important;flex:0 0 auto}.mobile-menu .btn{padding-top:8px!important;padding-bottom:8px!important;font-size:clamp(12px,2.4dvh,16px)!important}.mobile-menu .mm-group-label{margin:2px 0!important;font-size:clamp(10px,1.9dvh,12px)!important;flex:0 0 auto}.mobile-menu ul{display:grid!important;grid-template-columns:1fr 1fr;column-gap:14px;grid-auto-rows:minmax(0,1fr);margin:0!important;min-height:0}.mobile-menu ul:first-of-type{flex:9 1 0}.mobile-menu ul:last-of-type{flex:2 1 0}.mobile-menu li{min-width:0;display:flex}.mobile-menu ul a{display:flex!important;align-items:center;width:100%;padding:0 2px!important;font-size:clamp(11px,2.5dvh,16px)!important;line-height:1.1!important}}';document.head.appendChild(sm)}catch(e){}
function lastText(el){var w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,null),n,last=null;while((n=w.nextNode())){if(n.nodeValue.trim())last=n}return last}
var DONE=[];
function inColumns(el){   // on a narrow screen, text inside a box that sits in a multi-column grid is left alone (joining there widens the columns)
  if(document.documentElement.clientWidth>=480)return false;
  for(var a=el.parentElement,k=0;a&&k<8;a=a.parentElement,k++){var c=getComputedStyle(a);if(c.display==='grid'&&String(c.gridTemplateColumns).trim().split(/\s+/).length>=2)return true}
  return false;
}
function heal(){   // joining made something too wide for the screen: undo the joins that sit past the edge or overflow their box
  var de=document.documentElement,W=de.clientWidth,i,d,r;
  for(var pass=0;pass<4&&de.scrollWidth>W+1;pass++){
    var undone=0;
    for(i=0;i<DONE.length;i++){d=DONE[i];if(d[0].__orph!==1)continue;r=d[0].getBoundingClientRect();
      var box=d[0].closest('li,a,div'),br=box&&box.getBoundingClientRect();
      if(d[0].scrollWidth>d[0].clientWidth+1||r.right>W+1||(br&&br.right>W+1)){d[1].nodeValue=d[2];d[0].__orph=-1;undone++}}
    if(!undone)break;
  }
}
function run(){
  try{
    var a=document.querySelectorAll(SEL),i;
    for(i=0;i<a.length;i++){
      var el=a[i];if(el.__orph||el.closest(SKIP)||inColumns(el))continue;
      if(parseFloat(getComputedStyle(el).fontSize)>26)continue;   // large type is left to the browser's balancing
      var n=lastText(el);if(!n||(n.parentNode&&n.parentNode.closest&&n.parentNode.closest(SKIP)))continue;
      var t=n.nodeValue,m=t.match(/(\S+)[ ]+(\S+)[ ]+(\S+)(\s*)$/);
      if(!m||(m[1]+m[2]+m[3]).length>30)continue;
      var k=t.length-m[0].length;
      n.nodeValue=t.slice(0,k)+m[1]+'\u00A0'+m[2]+'\u00A0'+m[3]+m[4];
      el.__orph=1;DONE.push([el,n,t]);
    }
    heal();
  }catch(e){}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
window.addEventListener('load',function(){run();setTimeout(run,1200);setTimeout(heal,2500)});window.addEventListener('resize',function(){try{heal()}catch(e){}});
})();

/* "Message us" button loader (Shane 2026-12-07): loads kt-chat.js on the website pages (it decides itself whether the page qualifies). */
(function () {
  try {
    var me = document.currentScript, src = me && me.src ? me.src : '';
    if (!src || window.__ktchat || document.getElementById('ktChatLoader')) return;
    var s = document.createElement('script'); s.id = 'ktChatLoader'; s.src = src.replace(/kp-sound\.js[^\/]*$/, 'kt-chat.js?v=20261207a'); s.defer = true; document.head.appendChild(s);
  } catch (e) {}
})();

/* Shane 2026-12-29: the drop-down menu must not take over the whole screen: a narrow panel on the right, the page stays visible beside it. A tap outside closes it. */
(function(){
 try{
  var st=document.createElement('style');
  st.textContent='.mobile-menu{left:auto!important;right:0!important;bottom:auto!important;width:clamp(265px,64vw,368px)!important;max-height:calc(100vh - 56px - 24px);max-height:calc(100dvh - 80px);border-left:1px solid var(--line);border-bottom:1px solid var(--line);border-radius:0 0 0 14px;box-shadow:-8px 12px 30px rgba(0,0,0,.45);padding:12px 16px 18px!important}'
   +'.mobile-menu a{font-size:17.5px!important;padding:13px 6px!important;letter-spacing:.012em}'
   +'.mobile-menu .mm-group-label{margin-top:6px}'
   +'.mobile-menu .mm-cta-row{flex-direction:column;margin-bottom:18px}'
   +'.mobile-menu a.mm-account{padding:12px 16px!important;gap:4px 12px}'
   +'.mobile-menu .mm-account{flex-wrap:wrap;margin-bottom:12px}'
   +'.mobile-menu{padding-bottom:4px!important}.mobile-menu>*:last-child{margin-bottom:0!important}.mobile-menu>*:last-child li:last-child a,.mobile-menu>a:last-child{border-bottom:0!important}'
   +'#ktbm{padding-bottom:4px!important}#ktbm>a:last-child{border-bottom:0!important}';
  (document.head||document.documentElement).appendChild(st);
  document.addEventListener('click',function(e){
   var m=document.querySelector('.mobile-menu.open');if(!m)return;
   var t=e.target;if(m.contains(t)||(t.closest&&t.closest('.burger,#hamb,.menu-btn,header button')))return;
   var b=document.querySelector('.burger[aria-expanded="true"]');if(b)b.click();
  },true);
 }catch(e){}
})();

/* Menu panels end halfway through an item so people know to keep scrolling (Shane 2026-12-31).
   Works for the site menu (.mobile-menu.open) and the brand bar menu (#ktbm.on). It sets the panel height so the bottom edge cuts an item in half,
   fades the last stretch, and takes the fade away once the person has scrolled to the very end. Right after it opens, it scrolls down a little and
   back once (skipped if the person touches it first, or has reduced motion on). Opening the menu also plays one smooth sound. */
(function(){
 try{
  function fit(m){
   if(!m)return;
   m.style.removeProperty('height');m.style.removeProperty('max-height');m.style.removeProperty('-webkit-mask-image');m.style.removeProperty('mask-image');
   var r=m.getBoundingClientRect();if(r.height<5)return;
   var avail=(window.innerHeight||document.documentElement.clientHeight)-r.top-14;
   if(!m.__touched)m.scrollTop=0;
   if(m.scrollHeight<=avail+2)return;
   var items=[].slice.call(m.children).filter(function(e){var b=e.getBoundingClientRect();return b.height>8&&!/\bx\b/.test(e.className)&&getComputedStyle(e).display!=='none'});
   var top0=r.top-m.scrollTop,best=0;
   items.forEach(function(e){var b=e.getBoundingClientRect(),mid=(b.top+m.scrollTop-r.top)+b.height*0.5;if(mid<=avail&&mid>best)best=mid});
   if(best<120)return;
   m.style.setProperty('max-height',best+'px','important');m.style.setProperty('height',best+'px','important');
   var fade='linear-gradient(to bottom,#000 calc(100% - 58px),rgba(0,0,0,.08))';
   function upd(){var end=m.scrollTop+m.clientHeight>=m.scrollHeight-3;
    m.style.setProperty('-webkit-mask-image',end?'none':fade);m.style.setProperty('mask-image',end?'none':fade)}
   upd();if(!m.__khalf){m.__khalf=1;m.addEventListener('scroll',upd,{passive:true});m.addEventListener('touchstart',function(){m.__touched=1},{passive:true})}
  }
  var wasOpen=false;
  function cur(){return document.querySelector('.mobile-menu.open')||document.querySelector('#ktbm.on')}
  function nudge(){
   var m=cur();if(!m||m.__touched||m.scrollTop>4)return;
   try{if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return}catch(e){}
   if(m.scrollHeight<=m.clientHeight+4)return;
   m.scrollTo({top:74,behavior:'smooth'});
   setTimeout(function(){if(!m.__touched)m.scrollTo({top:0,behavior:'smooth'})},700);
  }
  function run(){
   var m=cur();
   if(m){fit(m);if(!wasOpen){wasOpen=true;m.__touched=0;setTimeout(nudge,650)}}
   else{wasOpen=false;[].slice.call(document.querySelectorAll('.mobile-menu,#ktbm')).forEach(function(x){x.__touched=0})}
  }
  document.addEventListener('click',function(e){
   try{var t=e.target;if(t&&t.closest&&t.closest('#burgerBtn,#ktbBtn,.burger')&&!cur()&&window.__kpMenuSound)window.__kpMenuSound()}catch(x){}
   setTimeout(run,60);setTimeout(run,320)
  },true);
  window.addEventListener('resize',function(){var m=cur();if(m)fit(m)});
 }catch(e){}
})();
