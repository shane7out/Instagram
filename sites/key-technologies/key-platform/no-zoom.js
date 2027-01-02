/* Shane 2027-01-01: nothing zooms or goes full screen on a double tap or pinch, on every page. Small, no outside host. */
(function(){
try{
 var m=document.querySelector('meta[name=viewport]');
 if(m&&!/user-scalable\s*=\s*no/.test(m.content))m.setAttribute('content',m.content.replace(/,?\s*(maximum-scale|minimum-scale|user-scalable)\s*=\s*[^,]*/g,'')+',maximum-scale=1,minimum-scale=1,user-scalable=no');
 var st=document.createElement('style');st.textContent='html,body{touch-action:manipulation}video::-webkit-media-controls-fullscreen-button{display:none!important}';
 (document.head||document.documentElement).appendChild(st);
 ['gesturestart','gesturechange','gestureend'].forEach(function(n){document.addEventListener(n,function(e){e.preventDefault()},{passive:false})});
 var last=0;
 document.addEventListener('touchend',function(e){var n=Date.now();if(n-last<320){var t=e.target;if(!(t&&t.closest&&t.closest('button,a,input,select,textarea,label,summary,[role=button],[tabindex]')))e.preventDefault()}last=n},{passive:false});
 function vids(){var a=document.querySelectorAll('video');for(var i=0;i<a.length;i++){var v=a[i];v.setAttribute('controlslist','nofullscreen noremoteplayback');v.setAttribute('playsinline','');v.setAttribute('webkit-playsinline','');v.setAttribute('disablepictureinpicture','');if(!v.__nz){v.__nz=1;v.addEventListener('dblclick',function(e){e.preventDefault()});v.addEventListener('webkitbeginfullscreen',function(){try{this.webkitExitFullscreen()}catch(x){}})}}}
 document.addEventListener('dblclick',function(e){if(e.target&&e.target.tagName==='VIDEO'){e.preventDefault();e.stopPropagation()}},true);
 vids();document.addEventListener('DOMContentLoaded',vids);window.addEventListener('load',vids);
 try{new MutationObserver(vids).observe(document.documentElement,{childList:true,subtree:true})}catch(x){}
}catch(e){}
})();
