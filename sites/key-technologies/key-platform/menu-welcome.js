/* A short spoken welcome when the menu is opened (Shane, 2026-12-04).
   It plays ONCE on this device, then stays quiet; "Hear it again" plays it on request. Closing the menu stops it.
   The voice file is our own (video/menu-welcome.m4a, same voice as the videos). No outside host. */
(function(){
'use strict';
var m=document.getElementById('mobileMenu'),b=document.getElementById('burgerBtn');
if(!m||!b||m.querySelector('.mm-welcome'))return;
var KEY='ktMenuWelcomeHeard',audio=null;
function heard(){try{return localStorage.getItem(KEY)==='1'}catch(e){return false}}
function mark(){try{localStorage.setItem(KEY,'1')}catch(e){}}
var st=document.createElement('style');
st.textContent='.mm-welcome{margin:0 0 16px;padding:14px 16px;border-left:3px solid var(--key-blue,#00a8e1);background:rgba(0,168,225,.08);border-radius:0 12px 12px 0}'+
'.mm-welcome p{margin:0 0 10px;font-size:15px;line-height:1.5;color:var(--ink,#f6f8fb)}'+
'.mm-welcome p b{display:block;font-size:17px;margin-bottom:4px}'+
'.mm-welcome button{font:inherit;font-size:14px;font-weight:700;color:var(--ink,#f6f8fb);background:transparent;border:1px solid var(--key-blue,#00a8e1);border-radius:10px;min-height:40px;padding:0 14px;cursor:pointer}'+
'.mm-welcome a{display:inline-flex;align-items:center;margin-left:6px;font-size:14px;font-weight:700;color:var(--key-light,#4cc3f1);min-height:40px;padding:0 10px;text-decoration:underline}.mm-welcome button:focus-visible{outline:3px solid #7cc4ff;outline-offset:2px}';
document.head.appendChild(st);
var box=document.createElement('div');box.className='mm-welcome';
box.innerHTML='<p><b>Welcome.</b>Here are all our services. We are always updating them. Have fun, explore, look around. If you think there is something we should create, let us know. We would love to create it. We love ideas.</p>'+
'<button type="button" data-nosound="" aria-label="Hear the welcome again">&#9654; Hear it again</button> <a href="/index.html?from=menu-idea#lead-short">Share an idea</a>';
m.insertBefore(box,m.firstChild);
var btn=box.querySelector('button');
function el(){if(!audio){audio=new Audio('/video/menu-welcome.m4a');audio.preload='none';audio.addEventListener('ended',function(){btn.innerHTML='&#9654; Hear it again'});}return audio}
function play(){var a=el();try{a.currentTime=0}catch(e){}var p=a.play();btn.innerHTML='&#9632; Stop';if(p&&p.then){p.then(mark,function(){btn.innerHTML='&#9654; Hear it again'})}else mark()}
function stop(){if(audio){audio.pause();btn.innerHTML='&#9654; Hear it again'}}
btn.addEventListener('click',function(e){e.stopPropagation();if(audio&&!audio.paused)stop();else play()});
b.addEventListener('click',function(){   // the page's own handler runs first and has already opened or closed the menu
 if(m.classList.contains('open')){if(!heard())play()}else stop();
});
document.addEventListener('keydown',function(e){if(e.key==='Escape')stop()});
})();
