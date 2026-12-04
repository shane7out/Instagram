/* KEY Platform: a soft "tap" when you press a demo (the on/off switch was removed 2026-12-04).
   Sound is made in the browser (no audio files). It only plays after a tap or click. */
(function(){
'use strict';
/* the menu's spoken welcome (plays once, then "Hear it again") lives in its own file, loaded from here so every page gets it */
try{var cs=document.currentScript;if(cs&&cs.src){var mw=document.createElement('script');mw.src=cs.src.replace('kp-sound.js','menu-welcome.js');mw.defer=true;document.head.appendChild(mw)}}catch(e){}
var on=true;
try{on=localStorage.getItem('kpSound')!=='off'}catch(e){}
var ctx=null;
function tick(){
 if(!on)return;
 try{
  var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  ctx=ctx||new AC();if(ctx.state==='suspended')ctx.resume();
  var t=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain();
  o.type='sine';o.frequency.setValueAtTime(1250,t);o.frequency.exponentialRampToValueAtTime(760,t+.06);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.05,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+.09);
  o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+.1);
 }catch(e){}
}
var SEL_HOME='a.demo-link,.demo-strip a,a.sw-card,a[data-tap],#mobileMenu a[href*="key-platform"]';
var SEL_ALL='button,a.btn,.btn,summary,[role="button"],a.industry-card,a.watch-card,a.demo-tile,a.sw-card,a.svc-demo,a.svc-name,.kp-chip,.kp-switch a,.service-card a,.home-btn,#mobileMenu a,.mobile-menu a,.foot-links a,input[type=submit],a.back';
var SEL='a.demo-tile,.demo-link,a.btn,button.primary,button.outline,button.btn,.kp-tabs .nav,.kp-chip,.kp-switch a,.service-card a';
document.addEventListener('click',function(e){
 var t=e.target.closest&&e.target.closest(SEL_ALL);if(!t||t.disabled)return;
 if(t.closest&&t.closest('[data-vbar],[data-nosound],.vap-b,canvas'))return;   // the video bars have their own controls; no sound there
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
})();
