(function(){
var W=340,F1=214,F2=425;
function $(i){return document.getElementById(i)}
function fit(){var row=$('row'),two=row.classList.contains('two');['1','2'].forEach(function(n){var slot=$('s'+n),box=$('f'+n),sc=$('sc'+n);if(slot.style.display==='none')return;var w=slot.clientWidth,k=Math.min(1,w/W);sc.style.transform='scale('+k+')';box.style.height=Math.round((n==='1'?F1:F2)*k)+'px';box.style.width=Math.round(W*k)+'px';box.style.margin='0 auto'})}
function view(v){var row=$('row');$('s1').style.display=v==='poster'?'none':'';$('s2').style.display=v==='card'?'none':'';row.className='row '+(v==='two'?'two':'one');document.querySelectorAll('.ctl button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.v===v?'true':'false')});fit()}
document.querySelectorAll('.ctl button').forEach(function(b){b.addEventListener('click',function(){view(b.dataset.v)})});
var card=$('card');function turn(){card.classList.toggle('on')}card.addEventListener('click',function(e){if(e.target.id==='scr'&&card.classList.contains('on'))return;turn()});card.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();turn()}});
function setCode(v){v=(v||'').toUpperCase().replace(/[^A-Z0-9]/g,'');var t=v||'CODE';$('cb').textContent=t;$('tix').textContent=t;paint()}
$('code').addEventListener('input',function(){setCode(this.value)});
/* scratch */
var cv=$('scr'),ctx=cv.getContext('2d'),down=false;
function paint(){var r=cv.parentNode.getBoundingClientRect(),k=Math.min(1,$('s1').clientWidth/W)||1;cv.width=Math.round(r.width/k*2);cv.height=Math.round(r.height/k*2);ctx.globalCompositeOperation='source-over';var g=ctx.createLinearGradient(0,0,cv.width,cv.height);g.addColorStop(0,'#aab3bb');g.addColorStop(.5,'#cfd6dc');g.addColorStop(1,'#9aa4ad');ctx.fillStyle=g;ctx.fillRect(0,0,cv.width,cv.height);ctx.fillStyle='#5b6670';ctx.font='700 '+Math.round(cv.height*.26)+'px -apple-system,system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('Scratch here',cv.width/2,cv.height/2)}
function pos(e){var r=cv.getBoundingClientRect();return[(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height]}
function sc(e){if(!down)return;var p=pos(e);ctx.globalCompositeOperation='destination-out';ctx.beginPath();ctx.arc(p[0],p[1],cv.height*.2,0,6.3);ctx.fill()}
cv.addEventListener('pointerdown',function(e){down=true;try{cv.setPointerCapture(e.pointerId)}catch(x){}sc(e)});cv.addEventListener('pointermove',sc);cv.addEventListener('pointerup',function(){down=false});cv.addEventListener('pointercancel',function(){down=false});
window.addEventListener('resize',function(){fit();paint()});
view('two');setCode('');
})();
