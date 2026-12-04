/* A short spoken welcome when the menu is opened (Shane, 2026-12-04).
   It plays ONCE on this device, then stays quiet; "Hear it again" plays it on request. Closing the menu stops it.
   The voice file is our own (video/menu-welcome.m4a, same voice as the videos). No outside host. */
(function(){
'use strict';
var m=document.getElementById('mobileMenu'),b=document.getElementById('burgerBtn');
if(!m||!b)return;
var KEY='ktMenuWelcomeHeard',audio=null;
function heard(){try{return localStorage.getItem(KEY)==='1'}catch(e){return false}}
function mark(){try{localStorage.setItem(KEY,'1')}catch(e){}}
var btn={set innerHTML(v){}};   /* no visible card (Shane, 2026-12-04): the welcome is only spoken, once */

function el(){if(!audio){audio=new Audio('/video/menu-welcome.m4a');audio.preload='none';audio.addEventListener('ended',function(){btn.innerHTML='&#9654; Hear it again'});}return audio}
function play(){var a=el();try{a.currentTime=0}catch(e){}var p=a.play();btn.innerHTML='&#9632; Stop';if(p&&p.then){p.then(mark,function(){btn.innerHTML='&#9654; Hear it again'})}else mark()}
function stop(){if(audio){audio.pause();btn.innerHTML='&#9654; Hear it again'}}
b.addEventListener('click',function(){   // the page's own handler runs first and has already opened or closed the menu
 if(m.classList.contains('open')){if(!heard())play()}else stop();
});
document.addEventListener('keydown',function(e){if(e.key==='Escape')stop()});
})();
