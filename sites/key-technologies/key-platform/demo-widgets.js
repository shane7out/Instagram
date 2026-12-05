/* KEY Platform interactive demos. Everything here is fictional sample data that runs in the visitor's browser.
   Nothing is sent, booked, posted, charged or stored on a server. */
(function(){
'use strict';
var T={};
function esc(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function q(s,r){return (r||document).querySelector(s)}
function qa(s,r){return [].slice.call((r||document).querySelectorAll(s))}
function on(r,sel,ev,fn){qa(sel,r).forEach(function(e){e.addEventListener(ev,fn)})}
function tag(t,c){return '<span class="tag '+(c||'')+'">'+esc(t)+'</span>'}
/* three moving dots, shown while a demo "thinks" (Key Technologies blue, pure CSS, no outside files, still when the visitor prefers reduced motion) */
function dotsCss(){if(document.getElementById('ktdcss'))return;var s=document.createElement('style');s.id='ktdcss';s.textContent='.ktd{display:inline-flex;align-items:center;gap:6px;padding:4px 2px;vertical-align:middle}.ktd i{display:block;width:9px;height:9px;border-radius:50%;background:#00a8e1;animation:ktdb 1.2s ease-in-out infinite}.ktd i:nth-child(2){animation-delay:.18s}.ktd i:nth-child(3){animation-delay:.36s}@keyframes ktdb{0%,70%,100%{transform:translateY(0);opacity:.45}35%{transform:translateY(-6px);opacity:1}}@media (prefers-reduced-motion:reduce){.ktd i{animation:ktdf 1.4s ease-in-out infinite;transform:none}@keyframes ktdf{0%,100%{opacity:.35}50%{opacity:1}}}';document.head.appendChild(s)}
function kDots(label){dotsCss();return '<span class="ktd" role="status" aria-label="'+esc(label||'Working')+'"><i></i><i></i><i></i></span>'}
function say(t){if(window.toast)window.toast(t)}
window.KPD={reg:function(n,f){T[n]=f},mount:function(n,root,cfg){if(!T[n]){root.textContent='Demo not found.';return}T[n](root,cfg||{})},esc:esc};

/* ---------- the gold rewards card (standing rule, Shane 2026-11-26 and 2026-11-28: whenever Key Rewards points are shown they are on this ONE gold card: real credit-card proportions, the number in the bottom RIGHT, "Rewards points balance" on the LEFT) ---------- */
var KG_GOLD_KEY="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNjAgMTIwIiByb2xlPSJpbWciIGFyaWEtbGFiZWw9IkdvbGQga2V5Ij4KPGRlZnM+CjxsaW5lYXJHcmFkaWVudCBpZD0ia2IiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiB4MT0iOCIgeTE9IjE0IiB4Mj0iMjM2IiB5Mj0iMTA2Ij48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiNGRkYzQUUiLz48c3RvcCBvZmZzZXQ9Ii4xMyIgc3RvcC1jb2xvcj0iI0Y5RDc1QyIvPjxzdG9wIG9mZnNldD0iLjI4IiBzdG9wLWNvbG9yPSIjRThCMDJDIi8+PHN0b3Agb2Zmc2V0PSIuNDIiIHN0b3AtY29sb3I9IiNCRTgyMTgiLz48c3RvcCBvZmZzZXQ9Ii41MyIgc3RvcC1jb2xvcj0iI0VGQzQ0MyIvPjxzdG9wIG9mZnNldD0iLjY4IiBzdG9wLWNvbG9yPSIjRkJENjZDIi8+PHN0b3Agb2Zmc2V0PSIuODIiIHN0b3AtY29sb3I9IiNERkE1MjMiLz48c3RvcCBvZmZzZXQ9Ii45MyIgc3RvcC1jb2xvcj0iI0JGODIwRiIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iI0EwNjYwOCIvPjwvbGluZWFyR3JhZGllbnQ+CjxsaW5lYXJHcmFkaWVudCBpZD0ia3MiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiB4MT0iMCIgeTE9IjE4IiB4Mj0iMCIgeTI9IjEwMiI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZmZmIiBzdG9wLW9wYWNpdHk9Ii4zIi8+PHN0b3Agb2Zmc2V0PSIuMzUiIHN0b3AtY29sb3I9IiNmZmYiIHN0b3Atb3BhY2l0eT0iMCIvPjxzdG9wIG9mZnNldD0iLjY1IiBzdG9wLWNvbG9yPSIjNGEyYTAwIiBzdG9wLW9wYWNpdHk9IjAiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMzZjIzMDAiIHN0b3Atb3BhY2l0eT0iLjQiLz48L2xpbmVhckdyYWRpZW50Pgo8bGluZWFyR3JhZGllbnQgaWQ9Imt2IiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgeDE9IjgiIHkxPSIxNCIgeDI9IjIzNiIgeTI9IjEwNiI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjRkZGQkUwIiBzdG9wLW9wYWNpdHk9Ii44Ii8+PHN0b3Agb2Zmc2V0PSIuNCIgc3RvcC1jb2xvcj0iI0ZGRkJFMCIgc3RvcC1vcGFjaXR5PSIwIi8+PHN0b3Agb2Zmc2V0PSIuNjIiIHN0b3AtY29sb3I9IiM1YTMzMDAiIHN0b3Atb3BhY2l0eT0iMCIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzVhMzMwMCIgc3RvcC1vcGFjaXR5PSIuMzgiLz48L2xpbmVhckdyYWRpZW50Pgo8bGluZWFyR3JhZGllbnQgaWQ9ImtlIiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgeDE9IjAiIHkxPSIxOCIgeDI9IjAiIHkyPSIxMDIiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI0ZGRkJENiIvPjxzdG9wIG9mZnNldD0iLjUiIHN0b3AtY29sb3I9IiNEREE0MkEiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiM2QjQwMDUiLz48L2xpbmVhckdyYWRpZW50Pgo8bGluZWFyR3JhZGllbnQgaWQ9ImtoIiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgeDE9IjAiIHkxPSI0MCIgeDI9IjAiIHkyPSI4MiI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjNWYzODAzIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjRkZFOUEwIi8+PC9saW5lYXJHcmFkaWVudD4KPGNsaXBQYXRoIGlkPSJrYyI+PHBhdGggZD0iTTMwIDIwSDcwQTIyIDIyIDAgMCAxIDkyIDQyVjQ2QzkyIDUwIDk4IDUyIDEwOCA1MkgyMjhBOCA4IDAgMCAxIDIzNiA2MEE4IDggMCAwIDEgMjI4IDY4SDIxNlY4OEE2IDYgMCAwIDEgMjEwIDk0SDIwMkE2IDYgMCAwIDEgMTk2IDg4VjY4SDE4NFY4MkE2IDYgMCAwIDEgMTc4IDg4SDE3MEE2IDYgMCAwIDEgMTY0IDgyVjY4SDEwOEM5OCA2OCA5MiA3MCA5MiA3NFY3OEEyMiAyMiAwIDAgMSA3MCAxMDBIMzBBMjIgMjIgMCAwIDEgOCA3OFY0MkEyMiAyMiAwIDAgMSAzMCAyMFoiLz48L2NsaXBQYXRoPgo8ZmlsdGVyIGlkPSJrYmwiIHg9Ii01JSIgeT0iLTMwJSIgd2lkdGg9IjExMCUiIGhlaWdodD0iMTYwJSI+PGZlR2F1c3NpYW5CbHVyIHN0ZERldmlhdGlvbj0iLjYiLz48L2ZpbHRlcj4KPC9kZWZzPgo8cGF0aCBmaWxsPSJ1cmwoI2tiKSIgZmlsbC1ydWxlPSJldmVub2RkIiBkPSJNMzAgMjBINzBBMjIgMjIgMCAwIDEgOTIgNDJWNDZDOTIgNTAgOTggNTIgMTA4IDUySDIyOEE4IDggMCAwIDEgMjM2IDYwQTggOCAwIDAgMSAyMjggNjhIMjE2Vjg4QTYgNiAwIDAgMSAyMTAgOTRIMjAyQTYgNiAwIDAgMSAxOTYgODhWNjhIMTg0VjgyQTYgNiAwIDAgMSAxNzggODhIMTcwQTYgNiAwIDAgMSAxNjQgODJWNjhIMTA4Qzk4IDY4IDkyIDcwIDkyIDc0Vjc4QTIyIDIyIDAgMCAxIDcwIDEwMEgzMEEyMiAyMiAwIDAgMSA4IDc4VjQyQTIyIDIyIDAgMCAxIDMwIDIwWiBNNDAgNDZhOCA4IDAgMCAwLTggOHYxMmE4IDggMCAwIDAgOCA4aDIwYTggOCAwIDAgMCA4LThWNTRhOCA4IDAgMCAwLTgtOFoiLz4KPHBhdGggZmlsbD0idXJsKCNrcykiIGZpbGwtcnVsZT0iZXZlbm9kZCIgZD0iTTMwIDIwSDcwQTIyIDIyIDAgMCAxIDkyIDQyVjQ2QzkyIDUwIDk4IDUyIDEwOCA1MkgyMjhBOCA4IDAgMCAxIDIzNiA2MEE4IDggMCAwIDEgMjI4IDY4SDIxNlY4OEE2IDYgMCAwIDEgMjEwIDk0SDIwMkE2IDYgMCAwIDEgMTk2IDg4VjY4SDE4NFY4MkE2IDYgMCAwIDEgMTc4IDg4SDE3MEE2IDYgMCAwIDEgMTY0IDgyVjY4SDEwOEM5OCA2OCA5MiA3MCA5MiA3NFY3OEEyMiAyMiAwIDAgMSA3MCAxMDBIMzBBMjIgMjIgMCAwIDEgOCA3OFY0MkEyMiAyMiAwIDAgMSAzMCAyMFogTTQwIDQ2YTggOCAwIDAgMC04IDh2MTJhOCA4IDAgMCAwIDggOGgyMGE4IDggMCAwIDAgOC04VjU0YTggOCAwIDAgMC04LThaIi8+CjxnIGNsaXAtcGF0aD0idXJsKCNrYykiPjxwYXRoIGQ9Ik0zMCAyMEg3MEEyMiAyMiAwIDAgMSA5MiA0MlY0NkM5MiA1MCA5OCA1MiAxMDggNTJIMjI4QTggOCAwIDAgMSAyMzYgNjBBOCA4IDAgMCAxIDIyOCA2OEgyMTZWODhBNiA2IDAgMCAxIDIxMCA5NEgyMDJBNiA2IDAgMCAxIDE5NiA4OFY2OEgxODRWODJBNiA2IDAgMCAxIDE3OCA4OEgxNzBBNiA2IDAgMCAxIDE2NCA4MlY2OEgxMDhDOTggNjggOTIgNzAgOTIgNzRWNzhBMjIgMjIgMCAwIDEgNzAgMTAwSDMwQTIyIDIyIDAgMCAxIDggNzhWNDJBMjIgMjIgMCAwIDEgMzAgMjBaIiBmaWxsPSJub25lIiBzdHJva2U9InVybCgja3YpIiBzdHJva2Utd2lkdGg9IjQuNiIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIvPgo8cGF0aCBkPSJNMTggMjlDMTggMjUgMjEgMjQgMzAgMjRINjZNMTE0IDU3SDIyNiIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utb3BhY2l0eT0iLjUiIHN0cm9rZS13aWR0aD0iMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBmaWx0ZXI9InVybCgja2JsKSIvPjwvZz4KPHBhdGggZmlsbD0ibm9uZSIgc3Ryb2tlPSJ1cmwoI2tlKSIgc3Ryb2tlLXdpZHRoPSIxLjQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiIGQ9Ik0zMCAyMEg3MEEyMiAyMiAwIDAgMSA5MiA0MlY0NkM5MiA1MCA5OCA1MiAxMDggNTJIMjI4QTggOCAwIDAgMSAyMzYgNjBBOCA4IDAgMCAxIDIyOCA2OEgyMTZWODhBNiA2IDAgMCAxIDIxMCA5NEgyMDJBNiA2IDAgMCAxIDE5NiA4OFY2OEgxODRWODJBNiA2IDAgMCAxIDE3OCA4OEgxNzBBNiA2IDAgMCAxIDE2NCA4MlY2OEgxMDhDOTggNjggOTIgNzAgOTIgNzRWNzhBMjIgMjIgMCAwIDEgNzAgMTAwSDMwQTIyIDIyIDAgMCAxIDggNzhWNDJBMjIgMjIgMCAwIDEgMzAgMjBaIi8+CjxwYXRoIGZpbGw9Im5vbmUiIHN0cm9rZT0idXJsKCNraCkiIHN0cm9rZS13aWR0aD0iMS44IiBkPSJNNDAgNDZhOCA4IDAgMCAwLTggOHYxMmE4IDggMCAwIDAgOCA4aDIwYTggOCAwIDAgMCA4LThWNTRhOCA4IDAgMCAwLTgtOFoiLz4KPC9zdmc+",KG_DARK_KEY="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgNCAxMTYgNTAiIHJvbGU9ImltZyIgYXJpYS1sYWJlbD0iS2V5Ij48ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9ImciIHgxPSIwIiB5MT0iNSIgeDI9IjAiIHkyPSI1MyIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzZiNGExMiIvPjxzdG9wIG9mZnNldD0iLjQ1IiBzdG9wLWNvbG9yPSIjMmUxZjA2Ii8+PHN0b3Agb2Zmc2V0PSIuNiIgc3RvcC1jb2xvcj0iIzRhMzMxMCIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzI0MTcwMiIvPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPjxnIGZpbGw9InVybCgjZykiPjxwYXRoIGZpbGwtcnVsZT0iZXZlbm9kZCIgZD0iTTI0IDkuNUExNy41IDE3LjUgMCAxIDAgMjQgNDQuNUExNy41IDE3LjUgMCAxIDAgMjQgOS41Wk0yNCAyMS41QTUuNSA1LjUgMCAxIDEgMjQgMzIuNUE1LjUgNS41IDAgMSAxIDI0IDIxLjVaIi8+PHBhdGggZD0iTTM2IDIySDEwOEwxMTUgMjdMMTA4IDMySDEwMFY0MUw5NSA0Nkw5MCA0MVYzMkg4NFYzOUw3OSA0NEw3NCAzOVYzMkgzNloiLz48L2c+PC9zdmc+Cg==";
function kgCss(){if(document.getElementById('kgcss'))return;var s=document.createElement('style');s.id='kgcss';s.textContent='.kgw{width:100%;max-width:340px;margin:0 auto 14px;container-type:inline-size}\n.kg{position:relative;width:100%;aspect-ratio:1.586/1;border-radius:4.2cqw;padding:5.2cqw 5.6cqw 4.6cqw;color:#0f171e;text-align:left;overflow:hidden;display:flex;flex-direction:column;box-sizing:border-box;background:linear-gradient(135deg,#f7dc8a 0%,#d9a93a 28%,#f3d37a 48%,#b9851f 72%,#e6bf5a 100%);box-shadow:0 12px 26px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.6),inset 0 -2px 6px rgba(80,50,0,.35)}\n.kg::before{content:"";position:absolute;inset:0;background:linear-gradient(115deg,transparent 30%,rgba(255,255,255,.35) 42%,transparent 54%);pointer-events:none}\n.kg>*{position:relative;z-index:1}\n.kg-top{display:flex;justify-content:space-between;align-items:flex-start;gap:3cqw}\n.kg-brand{font-weight:900;font-size:5.4cqw;letter-spacing:.03em;line-height:1.1;text-shadow:-1px -1px 0 rgba(255,255,255,.75),1px 1px 0 rgba(60,35,0,.35),0 2px 3px rgba(60,35,0,.25)}\n.kg-sub{font-weight:900;font-size:2.7cqw;letter-spacing:.22em;text-transform:uppercase;margin-top:1.2cqw}\n.kg-badge{flex:none;width:11.5cqw;height:11.5cqw;border-radius:50%;background:radial-gradient(circle at 35% 30%,#2a3a52,#0f1a2b);border:.6cqw solid #d9a93a;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(0,0,0,.4)}\n.kg-badge img{width:7.6cqw;height:auto;display:block}\n.kg-chip{margin-top:3.4cqw;width:12.5cqw;height:9.4cqw;border-radius:1.8cqw;position:relative;background:linear-gradient(135deg,#e9d38a,#a97d1c);border:1px solid rgba(80,50,0,.45);box-shadow:inset 0 0 0 1px rgba(255,255,255,.35)}\n.kg-chip::before,.kg-chip::after{content:"";position:absolute;background:rgba(80,50,0,.45)}.kg-chip::before{left:0;right:0;top:50%;height:1px}.kg-chip::after{top:0;bottom:0;left:50%;width:1px}\n.kg-no{margin-top:auto;font-weight:700;font-size:5.9cqw;letter-spacing:.12em;font-variant-numeric:tabular-nums;white-space:nowrap;text-shadow:-1px -1px 0 rgba(255,255,255,.75),1px 1px 0 rgba(60,35,0,.35)}\n.kg-name{margin-top:1.4cqw;font-weight:900;font-size:3.6cqw;letter-spacing:.1em;text-transform:uppercase;line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:-1px -1px 0 rgba(255,255,255,.75),1px 1px 0 rgba(60,35,0,.35)}\n.kg-bal{display:flex;justify-content:space-between;align-items:flex-end;gap:3cqw;margin-top:2.4cqw;padding-top:2cqw;border-top:1px solid rgba(90,55,0,.4);box-shadow:0 -1px 0 rgba(255,255,255,.6)}\n.kg-bal small{font-size:2.9cqw;letter-spacing:.14em;text-transform:uppercase;font-weight:900;line-height:1.25;padding-bottom:.8cqw;max-width:42%}\n.kg-bal b{display:flex;align-items:center;gap:2.4cqw;font-size:11cqw;line-height:1;font-weight:900;text-shadow:-1px -1px 0 rgba(255,255,255,.75),1px 1px 0 rgba(60,35,0,.35)}\n.kg-k{width:11cqw;height:auto;flex-shrink:0;display:block}\n.kgn.pulse{display:inline-block;animation:kgpulse .8s ease}@keyframes kgpulse{0%{transform:scale(1)}40%{transform:scale(1.18)}100%{transform:scale(1)}}\n@media (prefers-reduced-motion:reduce){.kgn.pulse{animation:none}}\n.kgm{position:fixed;left:12px;right:12px;top:calc(env(safe-area-inset-top,0px) + 8px);z-index:60;max-width:340px;margin:0 auto;display:flex;align-items:center;gap:10px;padding:8px 14px;border-radius:14px;color:#0f171e;font-weight:900;background:linear-gradient(135deg,#f7dc8a 0%,#d9a93a 28%,#f3d37a 48%,#b9851f 72%,#e6bf5a 100%);box-shadow:0 8px 20px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.6)}\n.kgm[hidden]{display:none}.kgm img{width:34px;height:auto;flex:none}.kgm span{flex:1;font-size:13px;letter-spacing:.08em;text-transform:uppercase}.kgm b{font-size:24px;line-height:1}';document.head.appendChild(s)}
function kgNo(seed){try{var s=String(seed==null?'':seed),h=0,i;for(i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;var idx=BigInt(h),M=10000000000n,n=(idx*6123456789n+2718281828n)%M,dg=('9'+String(n).padStart(10,'0')+'0'+'5683').split('').map(Number),sum=0,k=0,x=0;for(i=dg.length-1;i>=0;i--,k++){if(i===11)continue;var v=dg[i];if(k%2===1){v*=2;if(v>9)v-=9}sum+=v}for(;x<10;x++){var f=x*2>9?x*2-9:x*2;if((sum+f)%10===0)break}dg[11]=(x+1)%10;return dg.join('').replace(/(\d{4})(?=\d)/g,'$1 ')}catch(e){return '9000 0000 0000 5683'}}
function kgCard(name,n,idForNumber,seed){kgCss();return '<div class="kgw"><div class="kg" role="group" aria-label="Key Rewards gold card"><div class="kg-top"><div><div class="kg-brand">KeyTechnologies.si</div><div class="kg-sub">Rewards card</div></div><span class="kg-badge"><img src="'+KG_GOLD_KEY+'" alt=""></span></div><div class="kg-chip" aria-hidden="true"></div><div class="kg-no">'+kgNo(seed==null?name:seed)+'</div><div class="kg-name">'+esc(name)+'</div><div class="kg-bal"><small>Rewards points balance</small><b><img class="kg-k" src="'+KG_DARK_KEY+'" alt="Key"><span class="kgn"'+(idForNumber?' id="'+idForNumber+'"':'')+'>'+n+'</span></b></div></div></div>'}
/* keeps a small gold bar on screen, with the live number, whenever the big card is scrolled out of view but the demo is still on screen */
function kgStick(root,cardEl,getN){kgCss();var m=document.createElement('div');m.className='kgm';m.hidden=true;m.setAttribute('role','status');m.innerHTML='<img src="'+KG_DARK_KEY+'" alt=""><span>Key Rewards</span><b></b>';document.body.appendChild(m);
 var inCard=true,inRoot=true;function upd(){m.hidden=!(inRoot&&!inCard)}
 if(!('IntersectionObserver' in window))return {set:function(n){m.lastChild.textContent=n}};
 new IntersectionObserver(function(e){inCard=e[0].isIntersecting;upd()},{threshold:0.2}).observe(cardEl);
 new IntersectionObserver(function(e){inRoot=e[0].isIntersecting;upd()},{threshold:0}).observe(root);
 m.lastChild.textContent=getN();return {set:function(n){m.lastChild.textContent=n}}}
/* ---------- 01 Digital Content Creators ---------- */
T.content=function(root){
 var voices={warm:'Warm & friendly',pro:'Clean & professional',fun:'Playful'};
 var types={special:'Daily special',newitem:'New product',behind:'Behind the scenes',holiday:'Holiday',video:'Short video script'};
 var cap={
  warm:{special:'Good morning, neighbors! Today we are baking fresh {p}. Come say hi, we saved you a spot.',newitem:'Big news from our kitchen: {p} just joined the menu. We can not wait for you to try it.',behind:'A peek at 5 a.m. at the bakery: the team shaping {p} by hand. Real people, real flour.',holiday:'Happy holidays from all of us! Our seasonal {p} is ready for your table.'},
  pro:{special:'Today\'s feature: {p}. Prepared fresh each morning. Available while supplies last.',newitem:'Now available: {p}. Made with quality ingredients and finished to order.',behind:'Our process: {p}, prepared by our team from start to finish.',holiday:'Seasonal offering: {p}. Pre-orders for the holiday week are open.'},
  fun:{special:'Plot twist: today is a {p} kind of day! Tell your friends. Or do not. More for you.',newitem:'Drumroll please... {p} has entered the chat! Go get one.',behind:'Caught on camera: {p} getting the glow-up it deserves.',holiday:'Ho ho hello! {p} is wearing its festive best this week.'}};
 cap.warm.video='Hook: "Ever wonder how {p} are made?" Show it: shape, bake, first bite. Close: "Come say hi, we baked extra today."';
 cap.pro.video='Hook: "How we make {p}." Three clips: preparation, baking, finished product. Close: "Available fresh daily."';
 cap.fun.video='Hook: "POV: you walk in and {p} is still warm." Quick cuts of the bake. Close: "You know what to do."';
 root.innerHTML='<div class="two-columns"><div class="panel"><div class="panel-heading"><h3>Sunrise Bakery content creator</h3>'+tag('Fictional brand','outline')+'</div>'+
 '<label for="cv">Brand voice</label><select id="cv">'+Object.keys(voices).map(function(k){return '<option value="'+k+'">'+voices[k]+'</option>'}).join('')+'</select>'+
 '<label for="ct">What to post about</label><select id="ct">'+Object.keys(types).map(function(k){return '<option value="'+k+'">'+types[k]+'</option>'}).join('')+'</select>'+
 '<label for="cp">Product</label><input id="cp" value="cinnamon rolls" maxlength="40">'+
 '<label for="cm">How much freedom does the creator have?</label><select id="cm"><option value="ask">Ask me before anything is published</option><option value="auto">Publish on its own, I review afterward</option></select>'+
 '<div class="action-row"><button class="primary" id="cg" type="button">Make a post</button></div></div>'+
 '<div class="panel"><div class="panel-heading"><h3>This week\'s queue</h3><span class="tag" id="cc">0 of 7</span></div><div id="cq" class="muted">Make a post and add it to the week.</div></div></div>'+
 '<div id="cpost" style="margin-top:16px"></div>';
 var queue=[],cur=null,days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
 function draw(){q('#cc',root).textContent=queue.length+' of 7';q('#cq',root).innerHTML=queue.length?queue.map(function(p,i){return '<div class="rowstat"><span><b>'+days[i]+'</b> '+esc(p.text.slice(0,52))+'...</span><span>'+tag(p.status,p.status==='Published (demo)'?'solid':'outline')+'</span></div>'}).join(''):'Make a post and add it to the week.'}
 q('#cg',root).onclick=function(){var v=q('#cv',root).value,t=q('#ct',root).value,p=q('#cp',root).value.trim()||'fresh bread';var text=cap[v][t].replace('{p}',p);cur={text:text,mode:q('#cm',root).value,tagsLine:'#'+p.replace(/\s+/g,'')+' #localbakery #freshdaily'};
  q('#cpost',root).innerHTML='<div class="panel"><div class="panel-heading"><h3>'+(t==='video'?'Draft video script':'Draft post')+'</h3>'+tag('AI-generated','outline')+'</div><div class="business-preview" style="margin-top:0"><div class="symbol">&#9635;</div><div><strong>'+(t==='video'?'Video idea':'Image idea')+'</strong><small>'+(t==='video'?'Vertical clip, about 30 seconds, captions on, AI voice labeled as AI':'Close-up of '+esc(p)+' on a wooden board, morning light')+'</small></div></div><p style="color:var(--ink);margin:12px 0">'+esc(text)+'</p><p class="micro">'+esc(cur.tagsLine)+'</p><div class="action-row"><button class="primary" id="cadd" type="button">'+(cur.mode==='auto'?'Schedule on its own':'Send for my approval')+'</button></div><p class="micro" style="margin-top:8px">AI-made content is labeled wherever a platform or the law asks for it. In this demo nothing is posted anywhere.</p></div>';
  q('#cadd',root).onclick=function(){if(queue.length>=7){say('The week is full');return}queue.push({text:cur.text,status:cur.mode==='auto'?'Published (demo)':'Waiting for approval'});draw();say(cur.mode==='auto'?'Demo: scheduled, nothing was posted':'Demo: waiting for your approval')}};
 draw();
};

/* ---------- 02 AI Strategy ---------- */
T.fit=function(root){
 var tasks=[['Answering the same customer questions',6,'high','low'],['Writing quotes from a price list',5,'high','med'],['Scheduling and reminders',4,'high','low'],['Entering invoices by hand',4,'high','med'],['Weekly sales report',2,'high','low'],['Deciding which customers to extend credit',2,'low','high'],['Handling an upset customer in person',3,'low','high'],['Choosing next year\'s menu or product mix',2,'low','high']];
 var rows=tasks.map(function(t,i){return '<tr><td><label class="checkline" style="margin:0!important"><input type="checkbox" data-i="'+i+'" '+(i<5?'checked':'')+'><span>'+esc(t[0])+'</span></label></td><td><input type="number" min="0" max="40" value="'+t[1]+'" data-h="'+i+'" style="width:84px" aria-label="Hours per week for '+esc(t[0])+'"></td><td>'+esc(t[2])+'</td><td>'+esc(t[3])+'</td><td id="v'+i+'"></td></tr>'}).join('');
 root.innerHTML='<div class="panel"><p class="muted" style="margin-bottom:10px">Tick the tasks your business does, set hours per week, and see where AI usually helps, where to pilot first, and where to keep a person.</p><div class="table-wrap"><table><thead><tr><th>Task</th><th>Hours / week</th><th>Repeatable?</th><th>Risk if wrong</th><th>Verdict</th></tr></thead><tbody>'+rows+'</tbody></table></div></div><div class="metrics three" style="margin-top:14px"><div class="metric"><label>Good fit hours</label><strong id="fg">0</strong><small>repeatable and low risk</small></div><div class="metric"><label>Pilot first</label><strong id="fp">0</strong><small>hours with some risk</small></div><div class="metric"><label>Keep with a person</label><strong id="fk">0</strong><small>hours not suited yet</small></div></div><p class="note" id="fn"></p>';
 function calc(){var g=0,p=0,k=0;tasks.forEach(function(t,i){var on=q('[data-i="'+i+'"]',root).checked,h=+q('[data-h="'+i+'"]',root).value||0,c=q('#v'+i,root);if(!on){c.innerHTML='<span class="muted">-</span>';return}
  if(t[2]==='high'&&t[3]==='low'){g+=h;c.innerHTML=tag('Good fit','solid')}else if(t[2]==='high'){p+=h;c.innerHTML=tag('Pilot first','outline')}else{k+=h;c.innerHTML=tag('Keep a person','mute')}});
  q('#fg',root).textContent=g;q('#fp',root).textContent=p;q('#fk',root).textContent=k;
  q('#fn',root).innerHTML='<b>Rough idea only:</b> in well-suited tasks, a quarter to a half of the time often comes back once a system is running and tuned. '+(g?'Here that is about '+Math.round(g*.25)+' to '+Math.round(g*.5)+' hours a week. ':'')+'It is not a promise. A real review checks your actual work first.'}
 on(root,'input','input',calc);on(root,'input','change',calc);calc();
};

/* ---------- 03 Business Automation ---------- */
T.workflow=function(root){
 var steps=[['conf','Send the customer a confirmation'],['staff','Notify the right staff member'],['crm','Add or update the customer record'],['task','Create a follow-up task'],['wait','Wait 2 days, then send a check-in'],['review','Ask for a review after the job']];
 root.innerHTML='<div class="two-columns"><div class="panel"><h3>Build a workflow</h3><label for="wt">When this happens</label><select id="wt"><option>A new form lead arrives</option><option>An invoice is paid</option><option>A booking is made</option></select><p class="micro" style="margin:14px 0 4px;font-weight:700">Then do these steps</p>'+steps.map(function(s,i){return '<label class="checkline"><input type="checkbox" data-s="'+i+'" '+(i<4?'checked':'')+'><span>'+esc(s[1])+'</span></label>'}).join('')+'<label class="checkline"><input type="checkbox" id="wf"><span>Make one step fail, to see what happens</span></label><div class="action-row"><button class="primary" id="wr" type="button">Run it</button></div></div><div class="panel"><div class="panel-heading"><h3>Run log</h3><span class="tag" id="ws">Ready</span></div><div id="wl" class="muted">Pick steps and press Run it.</div></div></div>';
 var timer;q('#wr',root).onclick=function(){clearInterval(timer);var sel=qa('[data-s]:checked',root).map(function(c){return steps[+c.getAttribute('data-s')][1]});if(!sel.length){q('#wl',root).textContent='Pick at least one step.';return}
  var fail=q('#wf',root).checked?Math.min(1,sel.length-1):-1,lines=['Trigger: '+q('#wt',root).value+' (sample data)'],t=0;
  sel.forEach(function(s,i){if(i===fail){lines.push('Step '+(i+1)+': '+s+' - failed, retrying (1 of 2)');lines.push('Step '+(i+1)+': retry failed, retrying (2 of 2)');lines.push('Step '+(i+1)+': stopped. A person was notified with the details. Nothing was lost.')}else if(fail>=0&&i>fail){lines.push('Step '+(i+1)+': '+s+' - waiting on the stopped step')}else lines.push('Step '+(i+1)+': '+s+' - done')});
  var box=q('#wl',root),st=q('#ws',root);box.innerHTML='';st.textContent='Running';var i=0;
  timer=setInterval(function(){if(i>=lines.length){clearInterval(timer);st.textContent=fail>=0?'Needs a person':'Finished';return}var d=document.createElement('div');d.className='rowstat';d.innerHTML='<span>'+esc(lines[i])+'</span>';box.appendChild(d);i++},420)}
};

/* ---------- 04 AI Agents ---------- */
T.agent=function(root){
 var agents={quote:{name:'Quote preparer',can:['Read the price list','Draft a quote from a request','Fill the CRM with the draft'],cannot:['Send a quote without approval','Change prices','Offer discounts'],steps:['Read the request: "Need 3 offices cleaned weekly."','Looked up the price list and service area','Drafted a quote: $420 per month (example)'],gate:'Send this quote to the customer?'},
  confirm:{name:'Appointment confirmer',can:['Read tomorrow\'s calendar','Draft reminder texts','Log replies'],cannot:['Cancel appointments','Change times alone','Send anything unreviewed'],steps:['Found 6 appointments for tomorrow','Drafted 6 reminder messages','2 customers asked to reschedule - flagged for a person'],gate:'Send the 4 simple reminders?'},
  invoice:{name:'Invoice reminder',can:['List overdue invoices','Draft a polite reminder','Update the invoice note'],cannot:['Send final notices','Waive fees','Contact disputed accounts'],steps:['Found 5 overdue invoices','Skipped 1 that is marked disputed','Drafted 4 polite reminders'],gate:'Send the 4 reminders?'}};
 root.innerHTML='<div class="two-columns"><div class="panel"><h3>Pick an agent</h3><label for="ag">Agent role</label><select id="ag">'+Object.keys(agents).map(function(k){return '<option value="'+k+'">'+agents[k].name+'</option>'}).join('')+'</select><div id="ap" style="margin-top:14px"></div><div class="action-row"><button class="primary" id="ar" type="button">Give it the task</button></div></div><div class="panel"><div class="panel-heading"><h3>What it did</h3><span class="tag" id="as">Idle</span></div><div id="al" class="muted">Press the button to see the agent work.</div><div id="ag2"></div></div></div>';
 function perms(){var a=agents[q('#ag',root).value];q('#ap',root).innerHTML='<p class="micro" style="font-weight:700;margin-bottom:4px">Allowed</p><ul style="margin:0 0 10px;padding-left:18px">'+a.can.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul><p class="micro" style="font-weight:700;margin-bottom:4px">Not allowed</p><ul style="margin:0;padding-left:18px">'+a.cannot.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul>'}
 q('#ag',root).onchange=function(){perms();q('#al',root).textContent='Press the button to see the agent work.';q('#ag2',root).innerHTML='';q('#as',root).textContent='Idle'};perms();
 q('#ar',root).onclick=function(){var a=agents[q('#ag',root).value],box=q('#al',root),i=0;box.innerHTML='';q('#ag2',root).innerHTML='';q('#as',root).textContent='Working';var dw=document.createElement('div');dw.className='rowstat';dw.innerHTML='<span>'+kDots('The agent is working')+'</span>';box.appendChild(dw);
  var t=setInterval(function(){if(i>=a.steps.length){clearInterval(t);dw.remove();q('#as',root).textContent='Waiting for you';q('#ag2',root).innerHTML='<div class="note"><b>'+esc(a.gate)+'</b><div class="action-row"><button class="primary" id="aok" type="button">Approve</button><button class="outline" id="ano" type="button">Reject</button></div></div>';
    q('#aok',root).onclick=function(){q('#ag2',root).innerHTML='<p class="success-text">Approved. In a live system a person\'s approval would release the action. In this demo nothing was sent.</p>';q('#as',root).textContent='Done'};
    q('#ano',root).onclick=function(){q('#ag2',root).innerHTML='<p class="success-text">Rejected. The draft is kept for editing. Nothing happened.</p>';q('#as',root).textContent='Stopped'};return}
   var d=document.createElement('div');d.className='rowstat';d.innerHTML='<span>'+esc(a.steps[i])+'</span>';box.insertBefore(d,dw);i++},800)}
};

/* ---------- 05 Custom CRM ---------- */
T.crm=function(root){
 var stages=['New','Contacted','Quoted','Won'];
 var leads=[{n:'Maple Street Cafe',s:'Referral',v:1800,st:0,due:'Today'},{n:'Harbor Dental',s:'Website form',v:3200,st:1,due:'Tomorrow'},{n:'Peak Fitness',s:'Phone call',v:2400,st:2,due:'In 3 days'},{n:'Oak Legal',s:'Referral',v:1500,st:3,due:'none'}];
 root.innerHTML='<div class="metrics" id="cm"></div><div class="two-columns"><div class="panel"><div class="panel-heading"><h3>Pipeline</h3><select id="cf" style="width:auto" aria-label="Filter by stage"><option value="-1">All stages</option>'+stages.map(function(s,i){return '<option value="'+i+'">'+s+'</option>'}).join('')+'</select></div><div id="cl"></div></div><div class="panel"><h3>Add a lead</h3><label for="cn">Business name</label><input id="cn" maxlength="60"><label for="cs">Source</label><select id="cs"><option>Website form</option><option>Phone call</option><option>Referral</option><option>Social media</option></select><label for="cv">Estimated value ($)</label><input id="cv" type="number" min="0" value="1000"><div class="action-row"><button class="primary" id="ca" type="button">Add lead</button></div><p class="micro" style="margin-top:10px">Sample data only. A real CRM is built around your own stages, fields and reports.</p></div></div>';
 function draw(){var f=+q('#cf',root).value,tot=leads.reduce(function(a,l){return a+l.v},0);
  q('#cm',root).innerHTML=stages.map(function(s,i){var n=leads.filter(function(l){return l.st===i}).length;return '<div class="metric"><label>'+s+'</label><strong>'+n+'</strong><small>'+(n===1?'lead':'leads')+'</small></div>'}).join('')+'<div class="metric"><label>Pipeline value</label><strong>$'+tot.toLocaleString()+'</strong><small>all stages, example</small></div>';
  q('#cl',root).innerHTML=leads.filter(function(l){return f<0||l.st===f}).map(function(l){var i=leads.indexOf(l);return '<div class="rowstat" style="align-items:center"><span><b style="color:var(--ink)">'+esc(l.n)+'</b><br><small>'+esc(l.s)+' - $'+l.v.toLocaleString()+' - follow up: '+esc(l.due)+'</small></span><span>'+tag(stages[l.st],l.st===3?'solid':'outline')+' '+(l.st<3?'<button class="outline small" data-adv="'+i+'" type="button">Next stage</button>':'')+'</span></div>'}).join('')||'<p class="muted">No leads in this stage.</p>';
  on(root,'[data-adv]','click',function(){var l=leads[+this.getAttribute('data-adv')];l.st++;if(l.st===3)l.due='-';draw()})}
 q('#cf',root).onchange=draw;q('#ca',root).onclick=function(){var n=q('#cn',root).value.trim();if(!n){say('Enter a business name');return}leads.unshift({n:n,s:q('#cs',root).value,v:+q('#cv',root).value||0,st:0,due:'Today'});q('#cn',root).value='';draw()};draw();
};

/* ---------- 06 Customer Experience ---------- */
T.cx=function(root){
 root.innerHTML='<div class="two-columns"><div class="panel"><h3>A customer writes in</h3><label for="xm">Message (edit it or try a sample)</label><textarea id="xm" rows="4" maxlength="400">Hi, my order of 2 birthday cakes was supposed to arrive at 2 pm and it is now 4. Can you tell me what is going on?</textarea><div class="action-row"><button class="outline small" data-ex="Where is my order? It was supposed to arrive at 2 pm." type="button">Late order</button><button class="outline small" data-ex="This is unacceptable. I want a refund and I am calling my lawyer." type="button">Angry message</button><button class="outline small" data-ex="Thank you so much, the cake was perfect!" type="button">Thank-you</button></div><label for="xn" style="margin-top:14px">Customer name on file</label><input id="xn" value="Dana" maxlength="30"><div class="action-row"><button class="primary" id="xg" type="button">See the reply</button></div></div><div class="panel"><div class="panel-heading"><h3>Reply</h3><span class="tag" id="xs">Waiting</span></div><div id="xr" class="muted">Press the button.</div></div></div>';
 on(root,'[data-ex]','click',function(){q('#xm',root).value=this.getAttribute('data-ex')});
 q('#xg',root).onclick=function(){q('#xs',root).textContent='Reading';q('#xr',root).innerHTML='<p class="micro">'+kDots('Reading the message')+' Reading the message and checking the order...</p>';setTimeout(cxGo,1100)};
 function cxGo(){var m=q('#xm',root).value,n=q('#xn',root).value.trim()||'there',low=m.toLowerCase(),box=q('#xr',root);
  if(/refund|lawyer|unacceptable|sue|furious|angry|scam/.test(low)){q('#xs',root).textContent='Sent to a person';box.innerHTML='<div class="note" style="margin:0"><b>Escalated to a human right away.</b><br>The system does not argue with an upset customer. It flags this message as urgent, adds the order history and tells a person to call within the hour.</div>';return}
  q('#xs',root).textContent='Draft ready';
  if(/thank|perfect|great|love/.test(low)){box.innerHTML='<p style="color:var(--ink)">Hi '+esc(n)+', thank you for telling us. It made our day. We will pass it on to the baker. If you have a minute, a quick review would mean a lot to a small team.</p><p class="micro">Personalized with: name, order, a gentle review request.</p>';return}
  box.innerHTML='<p class="micro" style="font-weight:700">Generic automated reply</p><p style="color:var(--dim)">Thank you for contacting us. Your inquiry has been received. We will respond within 3 to 5 business days.</p><hr class="hr"><p class="micro" style="font-weight:700">Personal reply drafted by the system</p><p style="color:var(--ink)">Hi '+esc(n)+', I am sorry about the wait. I can see your order of 2 birthday cakes is out for delivery and the driver is about 20 minutes away. I have asked the shop to call you if that changes. Thank you for your patience.</p><p class="micro">Personalized with: name, order details, delivery status (sample data). A person can review before sending.</p>'};
};

/* ---------- 07 Operations ---------- */
T.ops=function(root){
 var steps=[['Quote request arrives by email',2,false],['Copy details into a spreadsheet',6,true],['Check the calendar for availability',4,true],['Write the quote',10,true],['Send the quote and log it',3,true],['Follow up if no answer',5,true]];
 root.innerHTML='<div class="panel"><div class="two-columns" style="margin-bottom:14px"><div><label for="or">Quotes handled per week</label><input id="or" type="number" min="1" max="500" value="20"></div><div><label for="op">Minutes left on an automated step (%)</label><input id="op" type="number" min="0" max="100" value="10"></div></div><div class="table-wrap"><table><thead><tr><th>Step</th><th>Minutes per quote</th><th>Could be automated?</th></tr></thead><tbody>'+steps.map(function(s,i){return '<tr><td>'+esc(s[0])+'</td><td><input type="number" min="0" max="120" value="'+s[1]+'" data-m="'+i+'" style="width:84px" aria-label="Minutes per quote for '+esc(s[0])+'"></td><td><label class="checkline" style="margin:0!important"><input type="checkbox" data-a="'+i+'" '+(s[2]?'checked':'')+'><span>Yes</span></label></td></tr>'}).join('')+'</tbody></table></div></div><div class="metrics three" style="margin-top:14px"><div class="metric"><label>Time today</label><strong id="o1">0</strong><small>hours per week</small></div><div class="metric"><label>Biggest step</label><strong id="o2" style="font-size:20px">-</strong><small>takes the most time</small></div><div class="metric"><label>If automated</label><strong id="o3">0</strong><small>hours per week back (estimate)</small></div></div><div id="ob" class="panel" style="margin-top:14px"></div><p class="note">The percentage left on an automated step is your own assumption. A real review measures your actual work first.</p>';
 function calc(){var r=+q('#or',root).value||0,p=(+q('#op',root).value||0)/100,tot=0,saved=0,max=-1,mi=0,bars='';
  steps.forEach(function(s,i){var m=+q('[data-m="'+i+'"]',root).value||0,a=q('[data-a="'+i+'"]',root).checked,w=m*r;tot+=w;if(a)saved+=w*(1-p);if(w>max){max=w;mi=i}});
  steps.forEach(function(s,i){var m=+q('[data-m="'+i+'"]',root).value||0,w=m*r,pct=tot?Math.round(w/tot*100):0;bars+='<div class="rowstat"><span style="flex:0 0 46%">'+esc(s[0])+'</span><span style="flex:1"><span class="bar"><i style="width:'+pct+'%"></i></span></span><span>'+Math.round(w/6)/10+' h</span></div>'});
  q('#o1',root).textContent=(Math.round(tot/6)/10);q('#o2',root).textContent=steps[mi][0];q('#o3',root).textContent=(Math.round(saved/6)/10);q('#ob',root).innerHTML='<h3>Where the time goes</h3>'+bars}
 on(root,'input','input',calc);on(root,'input','change',calc);calc();
};

/* ---------- 08 Data & Knowledge ---------- */
T.knowledge=function(root){
 var docs=[{t:'Price list',x:'Standard cleaning starts at $120 for up to 1,000 square feet. Deep cleaning starts at $220. Windows are $8 each. Prices are confirmed in a written quote.'},{t:'Hours and service area',x:'We are open Monday to Friday 8 am to 5 pm and Saturday 9 am to 1 pm. We serve Henderson, Las Vegas and Summerlin. We do not serve Reno.'},{t:'Cancellation policy',x:'Appointments can be canceled or moved up to 24 hours before the start time at no charge. Later changes may be charged half the visit price.'},{t:'Supplies and products',x:'We bring our own supplies and use pet-safe products by default. Tell us ahead of time if you have allergies.'},{t:'Insurance and licensing',x:'We are licensed and insured. A certificate of insurance can be provided on request.'}];
 root.innerHTML='<div class="two-columns"><div class="panel"><h3>Your documents (sample)</h3><ul style="margin:8px 0 0;padding-left:18px">'+docs.map(function(d){return '<li>'+esc(d.t)+'</li>'}).join('')+'</ul><p class="micro" style="margin-top:12px">The system answers only from documents like these. If the answer is not in them, it says so instead of guessing.</p></div><div class="panel"><h3>Ask a question</h3><label for="kq">Question</label><input id="kq" placeholder="e.g. What are your hours?" maxlength="120"><div class="action-row"><button class="primary" id="kg" type="button">Find the answer</button></div><div class="action-row"><button class="outline small" data-q="How much is a deep clean?" type="button">Price</button><button class="outline small" data-q="Do you serve Reno?" type="button">Area</button><button class="outline small" data-q="Do you offer a military discount?" type="button">Not in the documents</button></div><div id="ka" style="margin-top:14px"></div></div></div>';
 var stop='a an the do you we is are what how much of to for in on and or your i my can'.split(' ');
 function ask(){var qu=q('#kq',root).value.toLowerCase(),words=qu.replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(function(w){return w.length>2&&stop.indexOf(w)<0});var best=null,sc=0;
  docs.forEach(function(d){var hay=(d.t+' '+d.x).toLowerCase(),s=0;words.forEach(function(w){if(hay.indexOf(w)>=0)s++});if(s>sc){sc=s;best=d}});
  q('#ka',root).innerHTML=best?'<div class="note" style="margin:0"><b>Answer from your documents</b><p style="margin-top:6px;color:var(--ink)">'+esc(best.x)+'</p><p class="micro" style="margin-top:8px">Source: '+esc(best.t)+'</p></div>':'<div class="note" style="margin:0"><b>I could not find that in your documents.</b><p style="margin-top:6px">A person is notified so the document can be updated. The system does not make up an answer.</p></div>'}
 q('#kg',root).onclick=ask;q('#kq',root).addEventListener('keydown',function(e){if(e.key==='Enter')ask()});on(root,'[data-q]','click',function(){q('#kq',root).value=this.getAttribute('data-q');ask()});
};

/* ---------- 09 Marketing ---------- */
T.segments=function(root){
 var cust=[['Ana R.',5,240],['Ben T.',12,90],['Chloe M.',40,310],['Dev P.',75,120],['Eli S.',3,60],['Fay L.',120,200],['Gus H.',22,45],['Hana K.',9,410],['Ian W.',200,80],['Jo B.',31,150],['Kit O.',6,130],['Lena V.',90,260]];
 root.innerHTML='<div class="two-columns"><div class="panel"><h3>Find a segment</h3><label for="mv">Last visit: more than <b id="mvl">60</b> days ago</label><input id="mv" type="range" min="0" max="200" value="60"><label for="ms">Total spend: at least $<b id="msl">100</b></label><input id="ms" type="range" min="0" max="400" step="10" value="100"><div class="metrics" style="margin-top:12px"><div class="metric"><label>In this segment</label><strong id="mc">0</strong><small>of 12 sample customers</small></div></div><div id="mlist" class="muted"></div></div><div class="panel"><div class="panel-heading"><h3>Campaign idea</h3>'+tag('Sample','outline')+'</div><div id="mi"></div></div></div>';
 function calc(){var d=+q('#mv',root).value,s=+q('#ms',root).value;q('#mvl',root).textContent=d;q('#msl',root).textContent=s;var seg=cust.filter(function(c){return c[1]>d&&c[2]>=s});q('#mc',root).textContent=seg.length;q('#mlist',root).innerHTML=seg.map(function(c){return '<div class="rowstat"><span>'+esc(c[0])+'</span><span>last visit '+c[1]+' days ago, spent $'+c[2]+'</span></div>'}).join('')||'No one matches. Loosen a filter.';
  q('#mi',root).innerHTML=seg.length?'<p style="color:var(--ink)">'+(d>=60?'Win-back note: "We miss you. Here is something small to welcome you back this month."':'Thank-you note: "You are one of our regulars. Here is early access to what is new."')+'</p><p class="micro" style="margin-top:8px">Goes to '+seg.length+' people. A person approves the message and the offer before anything is sent. Images or short video made with AI are labeled as such.</p>':'<p class="muted">Choose a segment first.</p>'}
 on(root,'input','input',calc);calc();
};

/* ---------- 10 Security & Technology ---------- */
T.permissions=function(root){
 var sys=[['Accounting software','Owner only',true,false],['Customer database','Everyone',false,true],['Company email','Managers',true,false],['Website admin','Everyone',false,true],['Wi-Fi router','Managers',false,true]];
 root.innerHTML='<div class="panel"><p class="muted">Change each system the way it is set up today. See the issues a review would flag, and whether it is safe to connect an AI tool.</p><div class="table-wrap"><table><thead><tr><th>System</th><th>Who has access</th><th>Two-step sign-in</th><th>Shared password</th><th>Review result</th></tr></thead><tbody>'+sys.map(function(s,i){return '<tr><td>'+esc(s[0])+'</td><td><select data-w="'+i+'" style="min-width:130px" aria-label="Who has access to '+esc(s[0])+'"><option'+(s[1]==='Everyone'?' selected':'')+'>Everyone</option><option'+(s[1]==='Managers'?' selected':'')+'>Managers</option><option'+(s[1]==='Owner only'?' selected':'')+'>Owner only</option></select></td><td><input type="checkbox" data-m="'+i+'"'+(s[2]?' checked':'')+' aria-label="Two-step sign-in for '+esc(s[0])+'"></td><td><input type="checkbox" data-p="'+i+'"'+(s[3]?' checked':'')+' aria-label="Shared password for '+esc(s[0])+'"></td><td id="r'+i+'"></td></tr>'}).join('')+'</tbody></table></div></div><div class="metrics three" style="margin-top:14px"><div class="metric"><label>High priority</label><strong id="p1">0</strong></div><div class="metric"><label>Medium</label><strong id="p2">0</strong></div><div class="metric"><label>Ready for an AI tool</label><strong id="p3">0</strong><small>of 5 systems</small></div></div>';
 function calc(){var h=0,m=0,ok=0;sys.forEach(function(s,i){var who=q('[data-w="'+i+'"]',root).value,mfa=q('[data-m="'+i+'"]',root).checked,pw=q('[data-p="'+i+'"]',root).checked,issues=[],sev=0;
  if(pw){issues.push('shared password');sev=2}if(who==='Everyone'&&i!==2&&i!==4){issues.push('everyone has access');sev=Math.max(sev,2)}if(!mfa){issues.push('no two-step sign-in');sev=Math.max(sev,1)}
  var c=q('#r'+i,root);if(sev===2){h++;c.innerHTML=tag('High: '+issues.join(', '),'solid')}else if(sev===1){m++;c.innerHTML=tag('Medium: '+issues.join(', '),'outline')}else{ok++;c.innerHTML=tag('Ready','mute')}});
  q('#p1',root).textContent=h;q('#p2',root).textContent=m;q('#p3',root).textContent=ok}
 on(root,'select','change',calc);on(root,'input','change',calc);calc();
};

/* ---------- 11 Custom AI Systems ---------- */
T.brief=function(root){
 var probs=[['calls','We miss calls after hours','Voice answering with lead capture'],['quotes','Quotes take too long','Quote drafting tied to your price list'],['scatter','Information is scattered','Searchable knowledge system'],['reports','Reports are built by hand','Automatic weekly report'],['follow','Follow-ups slip through','Reminders and follow-up workflows']];
 var srcs=['Spreadsheets','Email','A CRM','Our website','Paper files'];
 root.innerHTML='<div class="two-columns"><div class="panel"><h3>Tell us about the business</h3><label for="bt">Business type</label><select id="bt"><option>Home services</option><option>Restaurant</option><option>Medical or dental office</option><option>Law firm</option><option>Retail shop</option></select><p class="micro" style="margin:14px 0 4px;font-weight:700">What costs you the most</p>'+probs.map(function(p,i){return '<label class="checkline"><input type="checkbox" data-p="'+i+'" '+(i<2?'checked':'')+'><span>'+p[1]+'</span></label>'}).join('')+'<p class="micro" style="margin:14px 0 4px;font-weight:700">Where does information live today?</p>'+srcs.map(function(s,i){return '<label class="checkline"><input type="checkbox" data-s="'+i+'" '+(i<2?'checked':'')+'><span>'+s+'</span></label>'}).join('')+'</div><div class="panel"><div class="panel-heading"><h3>Proposed system</h3>'+tag('Example','outline')+'</div><div id="bo"></div></div></div>';
 function calc(){var chosen=probs.filter(function(p,i){return q('[data-p="'+i+'"]',root).checked}),s=srcs.filter(function(x,i){return q('[data-s="'+i+'"]',root).checked});
  if(!chosen.length){q('#bo',root).innerHTML='<p class="muted">Pick at least one.</p>';return}
  q('#bo',root).innerHTML='<p class="micro" style="font-weight:700">For a '+esc(q('#bt',root).value.toLowerCase())+'</p><ol style="padding-left:20px;margin:8px 0">'+chosen.map(function(p){return '<li>'+esc(p[2])+'</li>'}).join('')+'</ol><p class="micro" style="font-weight:700">Connects to</p><p>'+(s.length?s.map(esc).join(', '):'Nothing yet. We would start by organizing your information.')+'</p><p class="micro" style="font-weight:700;margin-top:10px">Phases</p><div class="rowstat"><span>1. Discovery and plan</span><span>1 to 2 weeks</span></div><div class="rowstat"><span>2. First working piece</span><span>2 to 4 weeks</span></div><div class="rowstat"><span>3. Tune, train staff, expand</span><span>ongoing</span></div><p class="note">Timelines are examples. We would also tell you what we would <b>not</b> automate, such as pricing decisions and anything that needs judgment.</p>'}
 on(root,'input','change',calc);on(root,'select','change',calc);calc();
};

/* ---------- 12 Website Development ---------- */
T.site=function(root){
 root.innerHTML='<div class="two-columns"><div class="panel"><h3>Website controls</h3><label class="checkline"><input type="checkbox" id="wr"><span>Visitor has been here before (personalization)</span></label><p class="micro">Switch it on and watch the banner change.</p><hr class="hr"><p class="muted">The preview on the right is a fictional florist site with a built-in assistant. Try: <b>hours</b>, <b>delivery</b>, <b>prices</b>, or ask something it does not know.</p></div><div class="panel" style="padding:0;overflow:hidden"><div style="padding:12px 16px;border-bottom:1px solid var(--line);display:flex;justify-content:space-between"><b style="color:var(--ink)">Desert Bloom Florist</b><span class="micro">Home - Shop - Contact</span></div><div id="sb" style="padding:10px 16px;background:var(--bg-2);color:var(--ink)">Fresh flowers, delivered across Las Vegas.</div><div style="padding:16px"><div id="sc" class="chat-log" style="min-height:170px;max-height:260px;padding:0"><div class="chat-bubble agent">Hi! Ask me about hours, delivery or prices.</div></div><div class="row" style="margin-top:10px;flex-wrap:nowrap"><input id="si" placeholder="Type a question" maxlength="120" aria-label="Ask the site assistant"><button class="primary" id="ss" type="button">Send</button></div><div id="sl"></div></div></div></div>';
 q('#wr',root).onchange=function(){q('#sb',root).textContent=this.checked?'Welcome back! Want to reorder your last bouquet?':'Fresh flowers, delivered across Las Vegas.'};
 function add(r,t){var d=document.createElement('div');d.className='chat-bubble '+r;d.textContent=t;q('#sc',root).appendChild(d);q('#sc',root).scrollTop=1e5;return d}
 function typing(){var d=document.createElement('div');d.className='chat-bubble agent';d.innerHTML=kDots('The assistant is typing');q('#sc',root).appendChild(d);q('#sc',root).scrollTop=1e5;return d}
 function send(){var v=q('#si',root).value.trim();if(!v)return;add('caller',v);q('#si',root).value='';var l=v.toLowerCase(),a;
  if(/hour|open|close/.test(l))a='We are open daily 9 am to 6 pm.';else if(/deliver|ship/.test(l))a='We deliver same day if you order before noon.';else if(/price|cost|how much/.test(l))a='Bouquets start at $45. Custom arrangements are quoted.';
  else a='I am not sure about that. Leave your email and the shop will reply.';
  var tb=typing();setTimeout(function(){tb.remove();add('agent',a);if(/not sure/.test(a))q('#sl',root).innerHTML='<div class="row" style="margin-top:10px;flex-wrap:nowrap"><input id="se" type="email" placeholder="you@example.com" aria-label="Your email"><button class="outline" id="sx" type="button">Send</button></div>';
   var x=q('#sx',root);if(x)x.onclick=function(){q('#sl',root).innerHTML='<p class="success-text">Saved as a sample lead. Nothing was sent anywhere.</p>'}},1300)}
 q('#ss',root).onclick=send;q('#si',root).addEventListener('keydown',function(e){if(e.key==='Enter')send()});
};

/* ---------- 25 Mobile Apps ---------- */
T.mobileapp=function(root){
 var kinds={guest:{n:'Corner Cafe',sub:'Guest app for a fictional cafe',on:['loyalty','order','push']},book:{n:'Bright Smile Dental',sub:'Patient app for a fictional dental office',on:['book','push','forms']},team:{n:'Desert Pro Cleaning',sub:'Crew app for a fictional cleaning company',on:['jobs','photos','offline']}};
 var feats={loyalty:['Rewards card','Points and visits in one place'],order:['Order ahead','Pick a drink and a pickup time'],book:['Book a visit','Choose a day and time'],forms:['Intake forms','Fill out paperwork before the visit'],jobs:['Today\'s jobs','Addresses, notes and check-in'],photos:['Photo upload','Attach photos to a job or receipt'],push:['Notifications','Reminders and news to the phone'],offline:['Works offline','Keeps working with a weak signal']};
 var keys=Object.keys(feats),cur='guest',tab=null;
 root.innerHTML='<div class="two-columns"><div class="panel"><div class="panel-heading"><h3>Design a sample app</h3><span class="tag outline">Fictional</span></div>'+
 '<label for="mk">What kind of app?</label><select id="mk">'+Object.keys(kinds).map(function(k){return '<option value="'+k+'">'+esc(kinds[k].sub)+'</option>'}).join('')+'</select>'+
 '<p class="micro" style="margin:12px 0 4px;font-weight:700">Features to include</p>'+
 keys.map(function(k){return '<label class="checkline"><input type="checkbox" data-f="'+k+'"><span><b>'+esc(feats[k][0])+'</b> <span class="micro">'+esc(feats[k][1])+'</span></span></label>'}).join('')+
 '<p class="micro" style="margin-top:10px">Tick features and the phone on the right changes. Tap the tabs on the phone to see each screen.</p></div>'+
 '<div class="panel" style="display:grid;place-items:center"><div id="mph" style="width:min(260px,100%);box-sizing:border-box;border:8px solid #0b1118;border-radius:34px;background:#fff;color:#0b1b4d;overflow:hidden;box-shadow:0 10px 30px rgba(0,0,0,.4)">'+
 '<div id="mhd" style="background:#0a6fb8;color:#fff;padding:14px 14px 10px"><div style="font-size:11px">9:41</div><div id="mnm" style="font-weight:800;font-size:17px"></div></div>'+
 '<div id="mbd" style="min-height:230px;padding:14px;font-size:14px"></div>'+
 '<div id="mtb" style="display:flex;border-top:1px solid #dbe6f6;background:#f4f8fd"></div></div></div></div>'+
 '<div class="panel" style="margin-top:16px"><h3>Built for the phone</h3><ul style="margin:10px 0 0;padding-left:18px"><li>iPhone and Android</li><li>Your logo, colors and wording</li><li>Connects to the systems you already use, such as your website, bookings or rewards</li></ul></div>';
 function screen(k){
  var h={
   loyalty:'<p style="margin:0 0 8px;font-weight:700;color:#0b1b4d">Your rewards</p><div style="background:#eaf6fd;border-radius:12px;padding:12px"><div style="font-size:26px;font-weight:800;color:#0a6fb8">120</div><div class="micro" style="color:#46598a">sample points</div></div><p class="micro" style="color:#46598a;margin-top:10px">Sample data only.</p>',
   order:'<p style="margin:0 0 8px;font-weight:700;color:#0b1b4d">Order ahead</p><div style="border:1px solid #dbe6f6;border-radius:10px;padding:9px;margin-bottom:6px">Oat latte</div><div style="border:1px solid #dbe6f6;border-radius:10px;padding:9px;margin-bottom:8px">Almond croissant</div><div style="background:#00a3e0;color:#fff;text-align:center;border-radius:10px;padding:9px;font-weight:700">Pickup at 8:15</div>',
   book:'<p style="margin:0 0 8px;font-weight:700;color:#0b1b4d">Pick a time</p><div style="display:flex;gap:6px;flex-wrap:wrap"><span style="border:1px solid #00a3e0;border-radius:8px;padding:6px 9px">Tue 9:00</span><span style="border:1px solid #dbe6f6;border-radius:8px;padding:6px 9px">Tue 11:30</span><span style="border:1px solid #dbe6f6;border-radius:8px;padding:6px 9px">Wed 2:00</span></div><div style="background:#00a3e0;color:#fff;text-align:center;border-radius:10px;padding:9px;font-weight:700;margin-top:12px">Book sample visit</div>',
   forms:'<p style="margin:0 0 8px;font-weight:700;color:#0b1b4d">Before your visit</p><div style="border:1px solid #dbe6f6;border-radius:10px;padding:9px;margin-bottom:6px">Name (sample)</div><div style="border:1px solid #dbe6f6;border-radius:10px;padding:9px">Reason for visit</div>',
   jobs:'<p style="margin:0 0 8px;font-weight:700;color:#0b1b4d">Today</p><div style="border:1px solid #dbe6f6;border-radius:10px;padding:9px;margin-bottom:6px"><b>8:30</b> Sample Office A<br><span class="micro" style="color:#46598a">Gate code in notes</span></div><div style="border:1px solid #dbe6f6;border-radius:10px;padding:9px"><b>11:00</b> Sample Shop B</div>',
   photos:'<p style="margin:0 0 8px;font-weight:700;color:#0b1b4d">Add a photo</p><div style="height:90px;border:2px dashed #9cb7dc;border-radius:12px;display:grid;place-items:center;color:#46598a">Tap to take a photo</div>',
   push:'<p style="margin:0 0 8px;font-weight:700;color:#0b1b4d">Messages</p><div style="background:#eaf6fd;border-radius:10px;padding:9px">'+({guest:'Your order is ready for pickup.',book:'Reminder: your visit is tomorrow at 9:00.',team:'A new job was added to today.'}[cur])+' (sample notification)</div>',
   offline:'<p style="margin:0 0 8px;font-weight:700;color:#0b1b4d">Offline mode</p><div style="background:#fff7e6;border-radius:10px;padding:9px">No signal: changes are saved on the phone and sync when you are back online.</div>'}[k];
  return h||''}
 function draw(){
  var k=kinds[cur],on=keys.filter(function(f){return q('[data-f="'+f+'"]',root).checked});
  q('#mnm',root).textContent=k.n;
  if(!on.length){q('#mbd',root).innerHTML='<p style="color:#46598a;margin:0">Tick at least one feature.</p>';q('#mtb',root).innerHTML='';return}
  if(on.indexOf(tab)<0)tab=on[0];
  q('#mbd',root).innerHTML=screen(tab);
  q('#mtb',root).innerHTML=on.map(function(f){return '<button type="button" data-t="'+f+'" style="flex:1;border:0;background:'+(f===tab?'#fff':'transparent')+';color:'+(f===tab?'#0a6fb8':'#46598a')+';font-weight:700;font-size:10px;line-height:1.2;font-family:inherit;padding:9px 2px;cursor:pointer">'+esc(feats[f][0])+'</button>'}).join('');
  on_tabs()}
 function on_tabs(){qa('[data-t]',root).forEach(function(b){b.addEventListener('click',function(){tab=this.getAttribute('data-t');draw()})})}
 function preset(){qa('[data-f]',root).forEach(function(c){c.checked=kinds[cur].on.indexOf(c.getAttribute('data-f'))>=0});tab=null;draw()}
 q('#mk',root).addEventListener('change',function(){cur=this.value;preset()});
 qa('[data-f]',root).forEach(function(c){c.addEventListener('change',draw)});
 preset();
};

/* ---------- 14 Content Approval Services: content approval dashboard ---------- */
T.social=function(root){
 /* Fictional sample data. The client uploads a video or photo, the system checks it against the brand rules, it gets a green check (or waits for a person), the client posts it, and we compare what was posted with what was approved. */
 var rules=['Brand voice and tone','No banned words or hype claims','Prices, hours and offers match the approved list','Music and images are licensed','Required tags and disclosures (#ad) are present'];
 var items=[
  {k:'Reel',c:'Sunrise Bakery',t:'Weekend pastry special',cap:'Fresh cinnamon rolls, Saturday and Sunday, while they last.',st:'Uploaded'},
  {k:'Story',c:'Sunrise Bakery',t:'Meet the baker',cap:'Meet Dana, our head baker. She starts at 4 AM so you do not have to.',st:'Uploaded'},
  {k:'Post',c:'Sunrise Bakery',t:'Best bread in town, guaranteed',cap:'The BEST bread in town, guaranteed. Nobody beats us!',st:'Uploaded',bad:'Contains a guarantee and a "best in town" claim that is not on the approved list.'},
  {k:'Reel',c:'Sunrise Bakery',t:'Patio is open',cap:'Our patio is open daily from 8 AM. Bring a friend.',st:'Approved'},
  {k:'Post',c:'Sunrise Bakery',t:'Happy hour coffee',cap:'Coffee happy hour, 2 to 4 PM, weekdays.',st:'Posted',posted:'Coffee happy hour, 2 to 4 PM, weekdays.'},
  {k:'Story',c:'Sunrise Bakery',t:'New fall menu',cap:'The fall menu is here. Come try the pumpkin loaf.',st:'Posted',posted:'The fall menu is here. Come try the pumpkin loaf. 50% off all week!'}
 ];
 root.innerHTML='<div class="metrics three" style="grid-template-columns:repeat(2,1fr)"><div class="metric"><label>Waiting for the check</label><strong id="m1">0</strong></div><div class="metric"><label>Green check, ready to post</label><strong id="m2">0</strong></div><div class="metric"><label>Posted and matching</label><strong id="m3">0</strong></div><div class="metric"><label>Needs attention</label><strong id="m4">0</strong></div></div>'+
  '<div class="two-columns" style="margin-top:14px"><div class="panel"><div class="panel-heading"><h3>Content queue</h3>'+tag('Fictional client','outline')+'</div><div id="ql"></div><div class="action-row"><button class="outline" id="qu" type="button">Upload a video (demo)</button></div></div><div class="panel"><h3>Details</h3><div id="qd" class="muted">Choose an item to see its checks and next step.</div></div></div>';
 var sel=-1,n=0;
 function state(x){if(x.st==='Posted')return x.posted===x.cap?'Matched':'Different';return x.st}
 function badge(x){var s=state(x);return tag(s==='Approved'?'Green check':s==='Matched'?'Posted, matches':s==='Different'?'Posted, different':s==='Needs a person'?'Needs a person':s==='Uploaded'?'Uploaded':s,s==='Different'||s==='Needs a person'?'solid':s==='Approved'||s==='Matched'?'':'mute')}
 function draw(){
  q('#ql',root).innerHTML=items.map(function(x,i){return '<button class="mail-item'+(i===sel?' active':'')+'" data-i="'+i+'" type="button"><strong>'+esc(x.k)+': '+esc(x.t)+'</strong><small>'+esc(x.c)+'</small><small>'+badge(x)+'</small></button>'}).join('');
  q('#m1',root).textContent=items.filter(function(x){return x.st==='Uploaded'}).length;
  q('#m2',root).textContent=items.filter(function(x){return x.st==='Approved'}).length;
  q('#m3',root).textContent=items.filter(function(x){return state(x)==='Matched'}).length;
  q('#m4',root).textContent=items.filter(function(x){var s=state(x);return s==='Needs a person'||s==='Different'}).length;
  on(root,'#ql [data-i]','click',function(){sel=+this.getAttribute('data-i');draw();show()})}
 function show(){var x=items[sel];if(!x){return}var s=state(x),h='<p style="color:var(--ink)"><b>'+esc(x.k)+': '+esc(x.t)+'</b></p><p class="micro">Approved caption</p><p>'+esc(x.cap)+'</p>';
  if(x.checked){h+='<p class="micro" style="margin-top:10px;font-weight:700">What the system checked</p>'+rules.map(function(r,i){var fail=x.bad&&i===1;return '<div class="rowstat"><span>'+esc(r)+'</span><span>'+(fail?'Flagged':'Passed')+'</span></div>'}).join('');if(x.bad)h+='<p class="micro" style="margin-top:8px">'+esc(x.bad)+' A person looks at it before it can go live.</p>'}
  if(s==='Matched')h+='<p class="success-text" style="margin-top:10px">We looked at what was posted and it matches what was approved.</p>';
  if(s==='Different')h+='<p class="micro" style="margin-top:10px;font-weight:700">What was actually posted</p><p>'+esc(x.posted)+'</p><p class="micro">The posted caption is not the approved one: an offer was added that was never approved. The client and a person are told right away.</p>';
  h+='<div class="action-row" style="margin-top:12px">';
  if(s==='Uploaded')h+='<button class="primary" id="b1" type="button">Run the check</button>';
  if(s==='Needs a person')h+='<button class="primary" id="b2" type="button">A person approves</button><button class="outline" id="b3" type="button">Ask for changes</button>';
  if(s==='Approved')h+='<button class="primary" id="b4" type="button">Client posts it as approved</button><button class="outline" id="b5" type="button">Client posts it with a change</button>';
  h+='</div>';q('#qd',root).innerHTML=h;
  var b;if(b=q('#b1',root))b.onclick=function(){x.checked=true;x.st=x.bad?'Needs a person':'Approved';draw();show();say(x.bad?'Flagged for a person (demo)':'Green check (demo)')};
  if(b=q('#b2',root))b.onclick=function(){x.bad=null;x.cap=x.cap.replace(/guaranteed|BEST|Nobody beats us!/g,'').replace(/\s+/g,' ').trim()||x.cap;x.st='Approved';draw();show();say('Approved by a person (demo)')};
  if(b=q('#b3',root))b.onclick=function(){x.st='Uploaded';x.checked=false;draw();show();say('Sent back to the client for changes (demo)')};
  if(b=q('#b4',root))b.onclick=function(){x.st='Posted';x.posted=x.cap;draw();show();say('Posted as approved (demo, nothing was posted)')};
  if(b=q('#b5',root))b.onclick=function(){x.st='Posted';x.posted=x.cap+' Free dessert with every order!';draw();show();say('Posted with a change (demo, nothing was posted)')}}
 q('#qu',root).onclick=function(){n++;items.unshift({k:n%2?'Reel':'Story',c:'Sunrise Bakery',t:'New upload '+n,cap:'Fresh bread, baked this morning. Come say hi.',st:'Uploaded'});sel=0;draw();show();say('Uploaded (demo, no file is sent anywhere)')};
 draw();
};

/* ---------- 29 Installable Business Apps: a web tool added to the home screen ---------- */
T.installapp=function(root){
 var tools={
  guest:{n:'Corner Cafe Rewards',s:'Corner Cafe',l:'C',c:'#0a6fb8',url:'cornercafe.example/rewards',kind:'Rewards for a fictional cafe'},
  owner:{n:'Bright Smile Stats',s:'Bright Smile',l:'B',c:'#15805f',url:'brightsmile.example/owner',kind:'Owner dashboard for a fictional dental office'},
  crew:{n:'Desert Pro Crew',s:'Desert Pro',l:'D',c:'#a04a12',url:'desertpro.example/crew',kind:'Crew check-in for a fictional cleaning company'}
 };
 var bodies={
  guest:'<div style="font-weight:800;color:#0b1b4d;margin-bottom:8px">Your rewards</div><div style="background:#eaf6fd;border-radius:12px;padding:12px"><div style="font-size:26px;font-weight:800;color:#0a6fb8">120</div><div class="micro" style="color:#46598a">sample points</div></div><div style="border:1px solid #dbe6f6;border-radius:10px;padding:9px;margin-top:10px">Free pastry at 150</div>',
  owner:'<div style="font-weight:800;color:#0b1b4d;margin-bottom:8px">Today</div><div style="display:flex;gap:8px"><div style="flex:1;background:#e8f7f0;border-radius:10px;padding:10px"><b style="font-size:20px;color:#15805f">14</b><div class="micro" style="color:#46598a">visits</div></div><div style="flex:1;background:#e8f7f0;border-radius:10px;padding:10px"><b style="font-size:20px;color:#15805f">3</b><div class="micro" style="color:#46598a">new leads</div></div></div><div style="border:1px solid #dbe6f6;border-radius:10px;padding:9px;margin-top:10px">Reply to Sam (sample)</div>',
  crew:'<div style="font-weight:800;color:#0b1b4d;margin-bottom:8px">Today\'s jobs</div><div style="border:1px solid #dbe6f6;border-radius:10px;padding:9px;margin-bottom:6px"><b>8:30</b> Sample Office A<br><span class="micro" style="color:#46598a">Gate code in notes</span></div><div style="background:#a04a12;color:#fff;text-align:center;border-radius:10px;padding:9px;font-weight:700">Check in</div>'
 };
 var changes=[['Its own icon and name','On the home screen next to the phone\'s other apps.'],['Opens full screen','No browser address bar or tabs in the way.'],['Sign-in stays put','Sign in once; Face ID or a PIN where the phone supports it.'],['Keeps working on weak signal','The screens you need are saved on the phone; changes sync when you are back online.'],['Notifications','Reminders and news, where the phone allows them.']];
 var cur='guest',st='web';
 root.innerHTML='<div class="two-columns"><div class="panel"><div class="panel-heading"><h3>Put a tool on the home screen</h3><span class="tag outline">Fictional</span></div>'+
 '<label for="iak">Which tool?</label><select id="iak">'+Object.keys(tools).map(function(k){return '<option value="'+k+'">'+esc(tools[k].kind)+'</option>'}).join('')+'</select>'+
 '<p class="micro" style="margin:12px 0 4px;font-weight:700" id="iast" role="status" aria-live="polite"></p>'+
 '<p style="margin:8px 0 12px"><button type="button" class="btn btn-primary" id="iago"></button> <button type="button" class="btn btn-ghost" id="iarst">Start over</button></p>'+
 '<p class="micro" style="margin:12px 0 4px;font-weight:700">What changes once it is installed</p><ul id="iach" style="list-style:none;margin:0;padding:0"></ul>'+
 '<p class="micro" style="margin-top:10px">Sample screens only. Nothing is installed on your phone from this page.</p></div>'+
 '<div class="panel" style="display:grid;place-items:center"><div id="iaph" style="width:min(260px,100%);height:420px;box-sizing:border-box;border:8px solid #0b1118;border-radius:34px;background:#fff;color:#0b1b4d;overflow:hidden;box-shadow:0 10px 30px rgba(0,0,0,.4);position:relative;display:flex;flex-direction:column"></div></div></div>'+
 '<div class="panel" style="margin-top:16px"><h3>What a home-screen app can and cannot do</h3><ul style="margin:10px 0 0;padding-left:18px"><li>It installs from the browser in a few taps: no app store account and no waiting for a review.</li><li>It is the same tool you already use, so a fix or a new screen reaches everyone at once.</li><li>It cannot do everything a store app can. If your idea needs one of those phone features, we say so up front and tell you when a store app is the better choice.</li></ul></div>';
 function icon(t,size){return '<div style="width:'+size+'px;height:'+size+'px;border-radius:'+Math.round(size*0.23)+'px;background:'+t.c+';color:#fff;font-weight:800;font-size:'+Math.round(size*0.5)+'px;display:grid;place-items:center;flex:none">'+t.l+'</div>'}
 function phone(){
  var t=tools[cur],h='';
  if(st==='web'||st==='ask'){
   h='<div style="background:#f1f3f6;padding:10px 10px 8px;font-size:11px;color:#46598a"><div style="font-size:11px;color:#0b1b4d;margin-bottom:6px">9:41</div><div style="background:#fff;border-radius:9px;padding:6px 10px;display:flex;justify-content:space-between"><span>'+esc(t.url)+'</span><span aria-hidden="true">&#8635;</span></div></div>'+
    '<div style="background:'+t.c+';color:#fff;padding:10px 14px;font-weight:800">'+esc(t.n)+'</div><div style="flex:1;padding:14px;font-size:14px;overflow:hidden">'+bodies[cur]+'</div>'+
    '<div style="background:#f1f3f6;display:flex;justify-content:space-around;padding:10px 0;color:#46598a;font-size:16px" aria-hidden="true"><span>&lsaquo;</span><span>&rsaquo;</span><span>&#9099;</span><span>&#9633;</span></div>';
   if(st==='ask')h+='<div role="dialog" aria-label="Add to Home Screen" style="position:absolute;inset:0;background:rgba(0,0,0,.45);display:grid;place-items:center;padding:14px"><div style="background:#fff;border-radius:14px;padding:14px;width:100%;box-sizing:border-box;text-align:center">'+'<div style="display:grid;place-items:center;margin-bottom:8px">'+icon(t,52)+'</div><div style="font-weight:800;font-size:14px">Add &ldquo;'+esc(t.s)+'&rdquo; to your Home Screen?</div><div class="micro" style="color:#46598a;margin:4px 0 10px">It opens like an app.</div><div style="display:flex;gap:8px"><button type="button" class="btn btn-ghost" id="iano" style="flex:1;color:#0b1b4d">Cancel</button><button type="button" class="btn btn-primary" id="iayes" style="flex:1">Add</button></div></div></div>';
  }else if(st==='home'){
   var grid='';for(var i=0;i<7;i++)grid+='<div style="width:48px;height:48px;border-radius:11px;background:rgba(255,255,255,.35)" aria-hidden="true"></div>';
   h='<div style="background:linear-gradient(160deg,#254a86,#0b1b4d);flex:1;padding:14px;color:#fff"><div style="font-size:11px;margin-bottom:18px">9:41</div><div style="display:grid;grid-template-columns:repeat(4,48px);gap:16px 14px;justify-content:center">'+grid+'<button type="button" id="iaopen" aria-label="Open '+esc(t.s)+'" style="background:none;border:0;padding:0;color:#fff;cursor:pointer;display:grid;justify-items:center;gap:3px;box-shadow:0 0 0 3px rgba(255,255,255,.9);border-radius:13px">'+icon(t,48)+'</button></div><div style="text-align:center;margin-top:16px;font-size:12px">&uarr; Tap the new icon to open it</div></div>';
  }else{
   h='<div style="background:'+t.c+';color:#fff;padding:10px 14px 10px"><div style="font-size:11px;margin-bottom:6px">9:41</div><div style="font-weight:800;font-size:17px">'+esc(t.n)+'</div></div><div style="flex:1;padding:14px;font-size:14px;overflow:hidden">'+bodies[cur]+'</div><div style="text-align:center;padding:8px;font-size:11px;color:#46598a;border-top:1px solid #dbe6f6">Full screen: no browser bars</div>';
  }
  q('#iaph',root).innerHTML=h;
  var yes=q('#iayes',root),no=q('#iano',root),op=q('#iaopen',root);
  if(yes)yes.onclick=function(){st='home';draw()};if(no)no.onclick=function(){st='web';draw()};if(op)op.onclick=function(){st='app';draw()};
 }
 function draw(){
  var inst=(st==='home'||st==='app');
  q('#iast',root).textContent={web:'Step 1 of 3: the tool is open in the phone\'s browser, with the address bar and tabs around it.',ask:'Step 2 of 3: the phone asks to add it to the home screen. Choose Add.',home:'Step 3 of 3: it is now on the home screen. Open it.',app:'Done: it opens full screen, like an app.'}[st];
  q('#iago',root).textContent={web:'Add it to the home screen',ask:'Choose Add on the phone',home:'Open the app',app:'It is installed'}[st];
  q('#iago',root).disabled=(st==='ask'||st==='app');
  q('#iach',root).innerHTML=changes.map(function(c){return '<li style="display:flex;gap:8px;margin:7px 0"><span aria-hidden="true" style="color:'+(inst?'#4fd1a5':'inherit')+';font-weight:800;width:16px;flex:none">'+(inst?'&#10003;':'&#9675;')+'</span><span><b>'+esc(c[0])+'</b><br><span class="micro">'+esc(c[1])+'</span></span></li>'}).join('');
  phone();
 }
 q('#iak',root).onchange=function(){cur=this.value;st='web';draw()};
 q('#iago',root).onclick=function(){if(st==='web')st='ask';else if(st==='home')st='app';draw()};
 q('#iarst',root).onclick=function(){st='web';draw();say('Demo restarted')};
 draw();
};

/* ---------- 30 Live Sales Call Coach: tab 1 = read-along scripts (our own wording), tab 2 = the sample call ---------- */
function scriptReader(root){
 var TYPES=[
  {id:'form',n:'They sent the free-review form',when:'Someone asked for the free review. You are calling them, or they called in.',steps:[
   ['Open and say who you are','Hi {name}, this is {me} with Key Technologies. You asked for a free review for {biz}. Do you have a few minutes right now? Before we start: I like to take notes with an AI note-taker. Is that okay with you?','A clear yes. If it is a no, take notes by hand and carry on.'],
   ['Find out why today','What made you ask for the review today?','The real reason now: a missed call, a slow season, a competitor, a bad experience. Let them finish.'],
   ['Say what they told you back','So what I am hearing is {what they told you, in their words}. Did I get that right?','A yes, or a correction. Fix it until they agree.'],
   ['Ask what they have tried','What have you tried so far, and what did not work about it?','Past tools and bad experiences. That is what they will test you on.'],
   ['Ask for the result they want','If that were solved a month from now, what would be different for you and {biz}?','Their own words for the result. Use those words again at the end.'],
   ['Explain in two sentences','Here is how we would approach it. We start with a review of how {biz} really works, then pick the one or two places AI could help, and show you a demo for your kind of business before anything is built. You approve each step.','Stop after two sentences and ask the next question.'],
   ['Check it fits','Does that sound like what you were hoping for?','A yes, a maybe, or a worry. A maybe or a worry goes to the concern answers below.'],
   ['Ask for their concerns','What questions or concerns do you have?','Let them list all of them before you answer any.'],
   ['Ask for the decision','I suggest we do the free review. It is no obligation and it gives you an honest look at what would help. Shall we set it up?','Wait for the answer. Do not fill the silence.'],
   ['Book the next step','Let us book it now. Does {day and time} work? I will send a calendar invite and a short note of what we talked about today. Who else should join?','A booked time, and the names of anyone else who decides.'],
   ['Close warmly','Thanks, {name}. You will have the invite in a few minutes. Is there anything else before we hang up?','End on time and kindly.']]},
  {id:'rewards',n:'A restaurant owner asking about Key Rewards',when:'A restaurant owner or manager heard about Key Rewards and called.',steps:[
   ['Open and say who you are','Hi {name}, this is {me} with Key Technologies. Thanks for calling about Key Rewards for {biz}. Is now a good time? I like to take notes with an AI note-taker. Is that okay with you?','A clear yes. If no, take notes by hand.'],
   ['Find out why they are interested','What got you interested in a rewards program for {biz}?','More repeat guests, slow nights, wanting their own guest list, something a competitor does.'],
   ['Ask how they bring guests back today','How do you bring guests back today, and how is that going?','Punch cards, social posts, nothing at all. Do not criticize it.'],
   ['Explain it plainly','Key Rewards is a rewards program for Las Vegas restaurants. Guests send in a receipt, earn rewards once the receipt is checked, and use them for food at participating restaurants. Rewards have no cash value.','Say it in your own voice. Never promise results or numbers.'],
   ['Ask what they want from it','What would a good result look like for {biz} six months from now?','Their goal in their words.'],
   ['Handle the data question honestly','Guests only join your list if they say yes to getting texts or email, and they can opt out at any time. We make that part simple and legal.','If they ask for details, say you will send the written rules.'],
   ['Ask for the decision','Would you like to be one of the participating restaurants? I can send the short sign-up form today.','Wait for the answer.'],
   ['Book the next step','Let us pick a time to go through it together, and I will send the form before then. Does {day and time} work?','A booked time and who else should be there.'],
   ['Close warmly','Thank you, {name}. I am looking forward to it. Anything else before we hang up?','End on time and kindly.']]},
  {id:'price',n:'They ask "how much does it cost?" first',when:'The very first thing the caller asks about is the price.',steps:[
   ['Welcome the question','That is a fair question, {name}, and I want to give you a real answer, not a guess.','Stay friendly. Do not dodge, and do not quote a number on this call.'],
   ['Say why it depends','What it costs depends on what we build. Can I ask you three quick questions so I point you the right way?','A yes. If they say no, go to the answer below for the price concern.'],
   ['Question one','What is the main thing you want to be different in {biz}?','Their goal.'],
   ['Question two','What are you doing about it today?','Their current way, and what it costs them in time or missed work.'],
   ['Question three','Who else has a say in a decision like this?','Names of other deciders.'],
   ['Promise a clear written proposal','Thank you. Once I understand that, I will put a clear written proposal in front of you so you can decide with the full picture. Fair?','A yes.'],
   ['Book the next step','Let us set a short call to go through your answers. Does {day and time} work? Who else should join?','A booked time.'],
   ['Close warmly','Thanks, {name}. Talk then.','End on time and kindly.']]},
  {id:'referral',n:'Someone referred them',when:'A friend, client or colleague told them about Key Technologies.',steps:[
   ['Open and name the referrer','Hi {name}, this is {me} with Key Technologies. {who sent them} mentioned you might be looking at AI for {biz}. Is that right? I like to take notes with an AI note-taker. Is that okay with you?','A yes to both. Thank the referrer later, not on this call.'],
   ['Ask what they were told','What did {who sent them} tell you about us?','What they expect. Correct anything that sounds like a promise.'],
   ['Find out why today','What made now the right time to look at this?','The real reason.'],
   ['Say what they told you back','So {what they told you, in their words}. Did I get that right?','A yes, or a correction.'],
   ['Ask what they have tried','What have you tried so far?','Past tools and results.'],
   ['Explain in two sentences','We start with a free review of how {biz} works, then show you a demo for your kind of business. Nothing is built until you approve it.','Stop and ask a question.'],
   ['Ask for the decision','Would you like to start with the free review?','Wait for the answer.'],
   ['Book the next step','Let us book it now. Does {day and time} work?','A booked time and any other deciders.'],
   ['Close warmly','Thanks, {name}. I will let {who sent them} know we spoke, if that is okay with you.','Only mention the referrer again if they agree.']]},
  {id:'curious',n:'"I am just curious about AI"',when:'No specific need yet. They are looking around.',steps:[
   ['Open and say who you are','Hi {name}, this is {me} with Key Technologies. I understand you are curious about AI for {biz}. Is now a good time? I like to take notes with an AI note-taker. Is that okay with you?','A clear yes.'],
   ['Welcome the curiosity','A lot of owners are in the same spot, so you are in good company. What got you curious?','What they read or saw.'],
   ['Find one task','If you could hand off one task tomorrow, what would it be?','A real task, like answering calls, replying to reviews or booking.'],
   ['Ask what it costs them','How much time does that take you or your team in a week?','Hours. Do not turn it into a number for them.'],
   ['Offer a demo, not a pitch','I will send you a demo that looks like your kind of business, with made-up data, so you can see it without any commitment.','A yes, and their best email or number for the link.'],
   ['Book a follow-up','Can we talk for 15 minutes after you have tried it? Does {day and time} work?','A booked time.'],
   ['Close warmly','Thanks, {name}. Enjoy the demo, and I will talk to you then.','End on time and kindly.']]}
  ,{id:'fe',n:"Final expense insurance (licensed agents)",agent:true,rk:"fe",chips:[["They said yes","yes sounds good"],["Not interested","not interested"],["Too expensive","I cannot afford it"],["Already has a policy","I already have a policy"],["Kids will handle it","my kids will take care of it"],["Needs to talk to family","I need to talk to my wife"],["Sick or too old","I am too old and have heart trouble"],["Who is this? Scam?","is this a scam"],["Stop calling","stop calling me"]],when:"A licensed agent speaking with someone who asked about coverage for funeral and burial costs. Sample wording only: follow your state, carrier and company rules.",
   obj:[
    ["I already have a policy","Good, that means you have already been thinking about your family. Do you know what it pays out and whether it would cover funeral costs right away? I am not asking you to change anything. If it already covers what you want, that is a fine answer.","Never tell them to cancel or replace a policy on this call. Replacing coverage has its own rules."],
    ["I cannot afford it","I understand, and I only want something that fits. What monthly amount would feel comfortable to you? We can look at a smaller amount of coverage so it stays comfortable.","Do not push past the amount they gave you."],
    ["My kids will take care of it","That is a loving thing to say. Do they know what you would want, and could they pay for it right away if they had to? Some people like to make that part easy for them.","No guilt, no scare lines about burdening the family."],
    ["I need to talk to my family","That makes sense. Would it help if I joined a short call with you both so everyone hears the same thing? What day and time work?","Book the time before you hang up. Offer to send the written details."],
    ["I am not interested","That is fine. May I ask what made you say that, so I do not waste your time?","Ask ONE respectful question. If they say no again, thank them and end the call."],
    ["Is this a scam? How did you get my number?","Fair question. I am a licensed agent with {agency}. You asked for information, and I can tell you where that request came from. If you would rather I did not call, I will remove your number right now.","Give your license and agency honestly. Offer to end the call."],
    ["I am too old or too sick","Thank you for telling me. There are questions on the application, and what options exist depends on the carrier and your answers. Would you like me to go through them honestly, so you know where you stand?","Never promise approval. Never coach them to leave out a health condition."],
    ["Just mail me something","I can send the written details. So it is useful, what would you want to see in it? And can we set a short call to go through it together?","Offer a booked time, not a hang-up."],
    ["Stop calling me / do not call","I am sorry to have bothered you. I will take your number off our list now. Take care.","STOP. Do not ask another question. Record the do-not-call request."]
   ],
   steps:[
   ["Open, license and recording","Hi {name}, this is {me}, a licensed insurance agent with {agency}. You asked about coverage to help your family with final expenses. Do you have a few minutes? Before we start: this call may be recorded for quality and for my notes. Is that okay with you?","A clear yes to talking AND to recording. If no to recording, do not record. If it is a bad time, book a call back."],
   ["Confirm they asked","I am calling because you asked for information. Is that right?","A yes. If they do not remember asking, apologize, offer to remove the number and end the call."],
   ["Find out why now","What got you thinking about this?","A loss in the family, a birthday, a friend's experience, not wanting to be a burden. Let them finish."],
   ["Say it back","So what matters to you is {their reason, in their words}. Did I get that right?","A yes, or a correction. Fix it until they agree."],
   ["Ask what they have now","Do you have any life insurance or burial coverage today, through work, a policy you bought, or a pre-paid funeral plan?","Who, how much, what it covers. Do not suggest canceling anything."],
   ["Ask who would handle it","If something happened, who would take care of the arrangements and the costs?","A name. Do not use fear or guilt."],
   ["Ask what they want covered","What would you want to be sure is taken care of?","Funeral, burial or cremation, bills, something left for family. Their words."],
   ["Ask what is comfortable","What monthly amount would feel comfortable to you?","Their number. Stay inside it."],
   ["Explain the health questions","To see which options you may qualify for, I will ask a few health questions. Honest answers protect you, because a claim can be denied if the application is not accurate. Is that okay?","A yes. Never coach them to leave anything out."],
   ["Explain the option plainly","Based on what you told me, here is an option that fits. I will go through what it covers, what it does not cover, any waiting period, and exactly what it costs before you decide anything.","Read the carrier's disclosures as written. No promised approval, no made-up numbers."],
   ["Check it fits","Does that sound like what you were hoping to take care of?","A yes, a maybe, or a worry. A maybe or a worry goes to the answers under the tricky button."],
   ["Ask for their concerns","What questions or concerns do you have?","Let them list all of them before you answer any."],
   ["Ask for the decision","If this fits, would you like to start the application today?","Ask once, then wait. Yes: go on. Not yet: book a time. A clear no: thank them and stop."],
   ["Application or next step","Great. I will ask the application questions now, one at a time. / No worries. Let us pick a time to finish, and you can include {family member} if you like.","A started application, or a booked day and time with the other people who decide."],
   ["Close warmly","Thank you, {name}. I will confirm what happens next and how to reach me. You will also have a review period after the policy is issued, and I will tell you how long it is for your state.","End on time and kindly. Say the review period only as the carrier states it."]]}
  ,{id:'life',n:"Life insurance (licensed agents)",agent:true,rk:"life",when:"A licensed agent speaking with someone who asked about life insurance to protect their family. Sample wording only: follow your state, carrier and company rules.",
   chips:[["They said yes","yes sounds good"],["Not interested","not interested"],["Has it through work","I have coverage through work"],["Young and healthy","I am young and healthy, I do not need it"],["Too expensive","I cannot afford it"],["Term or whole?","should I get term or whole life"],["Needs to talk to spouse","I need to talk to my wife"],["Do it later","I will think about it later"],["Who is this? Scam?","is this a scam"],["Stop calling","stop calling me"]],
   obj:[
    ["I have coverage through work","Good, that is a real benefit. Do you know how much it is, and whether it stays with you if you change jobs or retire? I am not asking you to give anything up. We just want to be sure your family is covered either way.","Do not tell them to drop or replace any coverage on this call. Replacing a policy has its own rules."],
    ["I am young and healthy, I do not need it","I am glad you are healthy. Does anyone depend on your income, a partner, children, a mortgage? Many people look at coverage while they are healthy because the questions on the application are easier then.","Do not scare them. Ask who depends on them and let them decide."],
    ["I cannot afford it","I understand, and I only want something that fits. What monthly amount would feel comfortable to you? We can look at a smaller amount of coverage or a shorter period.","Stay inside the amount they give you."],
    ["I need to talk to my spouse","That makes sense. Would it help if I joined a short call with you both so you hear the same thing? What day and time work?","Book the time before you hang up. Offer to send the written details."],
    ["I will think about it","Of course. So I can help you think it through, what part are you still unsure about?","Listen for the real reason: cost, timing, trust, or someone else. Then answer that one. No false deadlines."],
    ["Which is better, term or whole life?","It depends on what you need. Term covers a set number of years, like while the kids are growing or the mortgage is being paid. Whole life is meant to last your whole life and can build cash value. Which sounds closer to what you want to protect?","Describe both fairly. Do not promise returns or call a policy an investment."],
    ["Is this a scam? How did you get my number?","Fair question. I am a licensed agent with {agency}. You asked for information, and I can tell you where that request came from. If you would rather I did not call, I will remove your number right now.","Give your license and agency honestly. Offer to end the call."],
    ["Just send me something","I can send the written details. So it is useful, what would you want to see in it? And can we set a short call to go through it together?","Offer a booked time, not a hang-up."],
    ["I am not interested","That is fine. May I ask what made you say that, so I do not waste your time?","Ask ONE respectful question. If they say no again, thank them and end the call."],
    ["Stop calling me / do not call","I am sorry to have bothered you. I will take your number off our list now. Take care.","STOP. Do not ask another question. Record the do-not-call request."]
   ],
   steps:[
   ["Open, license and recording","Hi {name}, this is {me}, a licensed insurance agent with {agency}. You asked about life insurance. Do you have a few minutes? Before we start: this call may be recorded for quality and for my notes. Is that okay with you?","A clear yes to talking AND to recording. If no to recording, do not record. If it is a bad time, book a call back."],
   ["Confirm they asked","I am calling because you asked for information. Is that right?","A yes. If they do not remember asking, apologize, offer to remove the number and end the call."],
   ["Find out why now","What got you looking at life insurance?","A new baby, a home, a marriage, a job change, a birthday, a friend's experience. Let them finish."],
   ["Say it back","So what matters to you is {their reason, in their words}. Did I get that right?","A yes, or a correction. Fix it until they agree."],
   ["Ask who depends on them","Who depends on you or your income today?","Partner, children, parents. Names, and whether they work."],
   ["Ask what to protect","If your income stopped, what would your family need to keep going: the home, bills, school, final costs?","Their list, in their words. Do not add things for them."],
   ["Ask what they have now","Do you have any life insurance today, through work or a policy of your own? Do you know how much?","Amount, who owns it, whether it ends if they leave the job. Do not suggest canceling anything."],
   ["Ask how long","How long would your family need that protection: until the children are grown, until the home is paid off, or for life?","A time frame. It guides term versus permanent coverage."],
   ["Ask what is comfortable","What monthly amount would feel comfortable to you?","Their number. Stay inside it."],
   ["Explain the health questions","To see which options you may qualify for, I will ask a few health and lifestyle questions. Honest answers protect you, because a claim can be denied if the application is not accurate. Is that okay?","A yes. Never coach them to leave anything out."],
   ["Explain the options plainly","Based on what you told me, here are the kinds of coverage that fit. Term covers a set number of years. Permanent coverage is meant to last your whole life and may build cash value. I will go through what each covers, what it does not cover, and exactly what it costs before you decide anything.","Read the carrier's disclosures as written. No promised approval, returns or tax claims, and do not call a policy an investment."],
   ["Check it fits","Does that sound like what you were hoping to protect?","A yes, a maybe, or a worry. A maybe or a worry goes to the answers under the tricky button."],
   ["Ask for their concerns","What questions or concerns do you have?","Let them list all of them before you answer any."],
   ["Ask for the decision","If this fits, would you like to start the application today?","Ask once, then wait. Yes: go on. Not yet: book a time with the people who decide. A clear no: thank them and stop."],
   ["Application or next step, then close","Great. I will ask the application questions now, one at a time. / No worries. Let us pick a time to finish, and you can include {family member} if you like. Once it is submitted the carrier may ask for more information, and you will have a review period after the policy is issued. I will tell you how long it is for your state.","A started application, or a booked day and time. Say the review period only as the carrier states it. End on time and kindly."]]}
 ];
 var OBJ=[
  ['It costs too much','I hear you. Let us make sure it is worth it first. When you say cost, is it the monthly spend, or whether it will pay off? Once I understand that, I will put a clear written proposal in front of you and you decide.','Do not discount and do not quote a number on this call.'],
  ['I need to think about it','Of course. So I can help you think it through, what part are you still unsure about?','Listen for the real reason: money, timing, someone else, or trust. Then answer that one.'],
  ['Send me some info','Happy to. What would you want it to show you, so I send the right thing? And can we set 15 minutes on {day and time} to go over it together, so you are not left to figure it out alone?','Never just send it and hang up. Book the time.'],
  ['I have to ask my partner','That makes sense. Would it help if I joined a short call with you both? What do you think they will ask? Let us answer that now so you do not have to make the case for me.','Book a time with the partner before you hang up.'],
  ['We already have someone','Good, that means you take this seriously. What do they do well, and is there anything you wish they did better? I am not asking you to switch today. A free review could show you where AI would add something.','Do not criticize the other company.'],
  ['Is AI safe with my customers\' information?','Good thing to ask. We only work inside the access you give us, your accounts stay in your name, a person approves what goes out, and we say plainly what AI cannot do yet. Before anything is built we go through exactly what information is involved.','If they want details, offer the written privacy page and a call with the person who will do the work.'],
  ['Will this replace my staff?','The goal is to take the repetitive work off your team so they can spend their time with customers. You decide what the AI does and what stays with a person.','Do not promise headcount outcomes either way.'],
  ['Not now, bad timing','Understood. What would need to be true for the timing to be right? May I check back with you on {day and time}?','Put the follow-up date in the calendar before you hang up.']
 ];
 scriptReader.data={TYPES:TYPES,OBJ:OBJ};
 var cur=0,done={},who={name:'',biz:'',me:'',ref:''},objSel=-1;
 root.innerHTML='<div class="panel"><div class="panel-heading"><h3>Read-along scripts</h3><span class="tag outline">Our own wording</span></div>'+
 '<p class="micro" style="margin:6px 0 10px">Pick the kind of call, fill in the names, and read each step out loud. Words in {braces} are for you to fill in. Nothing you type here is sent or saved.</p>'+
 '<label for="rsType">What kind of call is this?</label><select id="rsType">'+TYPES.map(function(t,i){return '<option value="'+i+'">'+esc(t.n)+'</option>'}).join('')+'</select>'+
 '<p class="micro" id="rsWhen" style="margin:8px 0 10px"></p>'+
 '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin-bottom:12px"><div><label for="rsName">Their name</label><input id="rsName" autocomplete="off" placeholder="for example Dana"></div><div><label for="rsBiz">Their business</label><input id="rsBiz" autocomplete="off" placeholder="for example Rivera Roofing"></div><div><label for="rsMe">Your name</label><input id="rsMe" autocomplete="off" placeholder="your first name"></div><div><label for="rsRef">Who sent them</label><input id="rsRef" autocomplete="off" placeholder="only for referrals"></div></div>'+
 '<ol id="rsSteps" style="list-style:none;margin:0;padding:0;display:grid;gap:10px"></ol>'+
 '<p style="margin:12px 0 0;display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn btn-primary" id="rsCopy">Copy this script</button><button type="button" class="btn btn-ghost" id="rsClear">Clear the ticks</button></p></div>'+
 '<div class="panel" style="margin-top:16px"><h3>When they say&hellip;</h3><p class="micro" style="margin:6px 0 10px">Tap what you just heard. These work on any kind of call.</p><div id="rsObj" style="display:flex;flex-wrap:wrap;gap:8px"></div><div id="rsAns" role="status" aria-live="polite" style="margin-top:12px"></div></div>';
 function fill(t){return t.replace(/\{name\}/g,who.name||'[their name]').replace(/\{biz\}/g,who.biz||'[their business]').replace(/\{me\}/g,who.me||'[your name]').replace(/\{who sent them\}/g,who.ref||'[who sent them]').replace(/\{agency\}/g,'[your agency]')}
 function draw(){
  var T0=TYPES[cur];q('#rsWhen',root).textContent=T0.when;
  q('#rsSteps',root).innerHTML=T0.steps.map(function(s,i){var d=done[cur+':'+i];return '<li style="border:1px solid '+(d?'#4fd1a5':'var(--line)')+';border-radius:12px;padding:12px"><label class="checkline" style="margin:0 0 6px!important"><input type="checkbox" data-i="'+i+'"'+(d?' checked':'')+'><span><b>'+(i+1)+'. '+esc(s[0])+'</b></span></label><div style="font-size:17px;line-height:1.5;margin:4px 0 6px"><span class="micro" style="display:block;font-weight:700">Say:</span>&ldquo;'+esc(fill(s[1]))+'&rdquo;</div><div class="micro"><b>Listen for:</b> '+esc(s[2])+'</div></li>'}).join('');
  qa('#rsSteps input',root).forEach(function(c){c.onchange=function(){done[cur+':'+this.getAttribute('data-i')]=this.checked;draw()}});
  q('#rsObj',root).innerHTML=OBJ.map(function(o,i){return '<button type="button" class="btn btn-ghost" data-o="'+i+'" aria-pressed="'+(i===objSel?'true':'false')+'">'+esc(o[0])+'</button>'}).join('');
  qa('#rsObj button',root).forEach(function(b){b.onclick=function(){objSel=+this.getAttribute('data-o');draw()}});
  var o=OBJ[objSel];q('#rsAns',root).innerHTML=o?'<div style="border:1px solid #e0b24a;background:rgba(224,178,74,.12);border-radius:12px;padding:12px"><span class="micro" style="display:block;font-weight:700">Say:</span><div style="font-size:17px;line-height:1.5">&ldquo;'+esc(fill(o[1]))+'&rdquo;</div><div class="micro" style="margin-top:6px"><b>Remember:</b> '+esc(o[2])+'</div></div>':'';
 }
 function plain(){var T0=TYPES[cur];return T0.n+'\n'+T0.steps.map(function(s,i){return (i+1)+'. '+s[0]+'\nSay: '+fill(s[1])+'\nListen for: '+s[2]}).join('\n\n')+'\n\nIf they say...\n'+OBJ.map(function(o){return '- '+o[0]+': '+fill(o[1])}).join('\n')}
 q('#rsType',root).onchange=function(){cur=+this.value;draw()};
 [['rsName','name'],['rsBiz','biz'],['rsMe','me'],['rsRef','ref']].forEach(function(x){q('#'+x[0],root).oninput=function(){who[x[1]]=this.value.slice(0,60);draw();q('#'+x[0],root).focus()}});
 q('#rsCopy',root).onclick=function(){var t=plain();try{navigator.clipboard.writeText(t).then(function(){say('Script copied')},function(){say('Could not copy. Select the text instead.')})}catch(e){say('Could not copy. Select the text instead.')}};
 q('#rsClear',root).onclick=function(){done={};draw()};
 draw();
}

/* Final expense "what did they just say?" helper. SAMPLE: it matches words in what the rep types or taps and shows a suggested next question.
   It runs in the browser only, sends nothing, and does not listen to anything. A version that listens to a live call is a separate build. */
var FE_RULES=[
 {k:"stop",re:/(stop calling|do not call|don'?t call|take me off|remove (me|my number)|leave me alone|harass)/i,tag:"STOP",q:"I am sorry to have bothered you. I will take your number off our list now. Take care.",why:"They asked you to stop. That is the end of the call.",avoid:"Do not ask anything else. Do not try to save it. Record the do-not-call request."},
 {k:"scam",re:/(scam|how did you get my|who is this|who are you|fraud|why are you calling|where did you get)/i,tag:"Build trust",q:"Fair question. I am a licensed agent with [your agency], my license number is [number], and you asked for information. If you would rather I did not call, I will remove your number right now. Would you like to hear what this is about?",why:"Trust has to come first. Honest answers and an easy way out.",avoid:"Do not get defensive and do not keep going if they say no."},
 {k:"notint",re:/(not interested|no thanks|no thank you|don'?t need (it|any|that))/i,tag:"One respectful question",q:"That is fine. May I ask what made you say that, so I do not waste your time?",why:"You ask once, to understand. It might be timing, or a worry you can answer.",avoid:"If they say no again, thank them and end the call. Do not argue."},
 {k:"afford",re:/(afford|too expensive|can'?t pay|fixed income|too much|on a budget|social security)/i,tag:"Comfort first",q:"I understand. What monthly amount would feel comfortable to you? We can look at a smaller amount of coverage so it stays comfortable.",why:"Money is a real limit. Work inside it.",avoid:"Do not push past their number and do not make them feel bad about it."},
 {k:"have",re:/(already have|have a policy|have insurance|have coverage|covered|through (work|my job|the union)|pre-?paid)/i,tag:"Check the gap",q:"Good, that means you have been thinking ahead. Do you know what it pays out, and whether that would cover the funeral costs right away?",why:"They may be fully covered, or there may be a gap. Let them see it.",avoid:"Never tell them to cancel or replace a policy on this call."},
 {k:"kids",re:/(my (kids|son|daughter|children|family|grand)|they'?ll (take care|handle)|will take care of)/i,tag:"Respect, then ask",q:"That is a loving thing to say. Do they know what you would want, and could they pay for it right away if they had to?",why:"It opens a calm talk about planning, without guilt.",avoid:"No scare lines about burdening the family."},
 {k:"think",re:/(think about it|talk to|ask my|check with|spouse|discuss|call (you )?back|not (right )?now|bad time)/i,tag:"Book the next step",q:"That makes sense. Would it help if I joined a short call with you both so everyone hears the same thing? What day and time work?",why:"A booked time with the other decider beats a vague maybe.",avoid:"No false deadlines or made-up pressure."},
 {k:"health",re:/(sick|cancer|heart|diabet|dialysis|oxygen|stroke|health|medication|surgery|won'?t qualify|too old|copd)/i,tag:"Honest and kind",q:"Thank you for telling me. There are health questions on the application, and what options exist depends on the carrier and your answers. May I go through them honestly with you so you know where you stand?",why:"They are worried about approval. Honest answers protect them.",avoid:"Never promise approval. Never suggest leaving out a condition."},
 {k:"loss",re:/(passed away|funeral|died|lost my|death|buried|cremat|widow|wake)/i,tag:"Empathy first",q:"I am sorry. Would you like to tell me a little about that? What do you most want to make easier for your family?",why:"A loss is why many people call. Listen before you offer anything.",avoid:"Do not use their loss to rush a decision."},
 {k:"burden",re:/(burden|don'?t want (my|them|anyone)|leave (my|them|anyone) with|cost (my|them))/i,tag:"Reflect, then ask",q:"It sounds like you want to make this easy for the people you love. Who would that be, and what would you want taken care of?",why:"Their reason in their own words is the best guide for the rest of the call.",avoid:"Do not add fear. Use their words, not yours."},
 {k:"mail",re:/(send me|mail me|brochure|in the mail|information first|email me)/i,tag:"Info plus a time",q:"I can send the written details. So it is useful, what would you want to see in it? And can we set a short call to go through it together?",why:"They want to check without pressure. Give them that, and keep a next step.",avoid:"Do not just send it and hang up."},
 {k:"yes",re:/(\byes\b|\bsure\b|okay|sounds good|go ahead|let'?s do|i'?m ready|that works)/i,tag:"Ask for the decision",q:"Wonderful. Would you like to start the application now? I will ask the questions one at a time, and you can stop me any time.",why:"They said yes. Move to the application while they are ready.",avoid:"Do not keep pitching after a yes. Read the disclosures as written."}
];
var LIFE_RULES=(function(){
 function g(k){for(var i=0;i<FE_RULES.length;i++)if(FE_RULES[i].k===k)return FE_RULES[i]}
 return [g("stop"),g("scam"),g("notint"),
  {k:"work",re:/(through (work|my job|the company|the union)|my employer|group (policy|coverage)|work (covers|provides|offers))/i,tag:"Check the gap",q:"Good, that is a real benefit. Do you know how much it is, and whether it stays with you if you change jobs or retire?",why:"Work coverage is often small and may end with the job. Let them see it.",avoid:"Never tell them to drop or replace any coverage on this call."},
  {k:"young",re:/(young|healthy|don'?t need|do not need|no need|nothing wrong|no one depends)/i,tag:"Who depends on them?",q:"I am glad you are healthy. Does anyone depend on your income, a partner, children, a mortgage?",why:"The need depends on who relies on them, not on their age.",avoid:"No scare lines. Ask, listen, and let them decide."},
  g("afford"),
  {k:"termwhole",re:/(term|whole life|permanent|universal|cash value|which is better|difference between)/i,tag:"Explain fairly",q:"It depends on what you need. Term covers a set number of years, like while the kids are growing or the mortgage is being paid. Whole life is meant to last your whole life and can build cash value. Which sounds closer to what you want to protect?",why:"They want to understand the choice. Describe both fairly and let them pick.",avoid:"Do not promise returns, tax results, or call a policy an investment."},
  {k:"event",re:/(baby|newborn|pregnant|expecting|new home|bought a house|mortgage|got married|wedding|divorce|new job|retire)/i,tag:"Find what to protect",q:"Congratulations on that. With that change, what would you want to be sure is taken care of for your family?",why:"A life event is usually why they asked. Let them name what matters.",avoid:"Do not decide the amount for them."},
  {k:"later",re:/(think about it|later|not (right )?now|bad time|call (you )?back|next year|wait)/i,tag:"Find the real reason",q:"Of course. So I can help you think it through, what part are you still unsure about?",why:"A vague maybe hides a real reason: cost, timing, trust, or someone else.",avoid:"No false deadlines or made-up pressure."},
  {k:"spouse",re:/(talk to|ask my|check with|spouse|wife|husband|partner|discuss)/i,tag:"Book the next step",q:"That makes sense. Would it help if I joined a short call with you both so everyone hears the same thing? What day and time work?",why:"A booked time with the other decider beats a vague maybe.",avoid:"Do not go around the other person."},
  g("health"),g("mail"),g("yes")];
})();
function feSuggest(text,rk){
 var t=String(text||"").trim(),R=rk==="life"?LIFE_RULES:FE_RULES;
 if(!t)return null;
 for(var i=0;i<R.length;i++){if(R[i].re.test(t))return R[i]}
 return {k:"other",tag:"Keep listening",q:"Tell me a little more about that.",why:"Nothing clear to answer yet. An open question keeps them talking.",avoid:"Do not move to the next step until you understand what they mean."};
}

/* Easy call mode: one big step at a time, for a new rep on a live call (same scripts as the read-along tab) */
function easyMode(root){
 var D=scriptReader.data,TYPES=D.TYPES,OBJ=D.OBJ;
 var SHORT=['They filled out the free-review form','A restaurant owner asking about Key Rewards','Their first question is the price','Someone sent them to us','They say they are just curious about AI','Final expense insurance (licensed agents)','Life insurance (licensed agents)'];
 var who={name:'',biz:'',me:'',ref:'',agency:''},cur=-1,step=0,showObj=false,objSel=-1,feText='',feShow=false;
 var BIG='display:block;width:100%;box-sizing:border-box;text-align:left;font-size:18px;line-height:1.35;padding:16px 18px;min-height:60px;margin:0 0 10px';
 root.innerHTML='<div class="panel" id="ezBox"></div>';
 function fill(t){return t.replace(/\{name\}/g,who.name||'[their name]').replace(/\{biz\}/g,who.biz||'[their business]').replace(/\{me\}/g,who.me||'[your name]').replace(/\{who sent them\}/g,who.ref||'[who sent them]').replace(/\{agency\}/g,who.agency||'[your agency]')}
 function names(){
  return '<details style="margin:0 0 14px"><summary style="cursor:pointer;font-weight:700;padding:10px 0;min-height:24px">Names to fill in (optional)</summary><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;margin-top:6px">'+
  '<div><label for="ezName">Their name</label><input id="ezName" autocomplete="off" value="'+esc(who.name)+'" placeholder="Dana"></div><div><label for="ezBiz">Their business</label><input id="ezBiz" autocomplete="off" value="'+esc(who.biz)+'" placeholder="Dana Roofing"></div>'+
  '<div><label for="ezMe">Your name</label><input id="ezMe" autocomplete="off" value="'+esc(who.me)+'" placeholder="Sam"></div>'+(TYPES[cur]&&TYPES[cur].agent?'<div><label for="ezAg">Your agency</label><input id="ezAg" autocomplete="off" value="'+esc(who.agency)+'" placeholder="your agency name"></div>':'')+'<div><label for="ezRef">Who sent them</label><input id="ezRef" autocomplete="off" value="'+esc(who.ref)+'" placeholder="only if someone did"></div></div><p class="micro" style="margin-top:8px">Nothing you type here is sent or saved.</p></details>';
 }
 function wireNames(){
  [['ezName','name'],['ezBiz','biz'],['ezMe','me'],['ezRef','ref'],['ezAg','agency']].forEach(function(x){var el=q('#'+x[0],root);if(el)el.oninput=function(){who[x[1]]=this.value.slice(0,60);paintCard()}});
 }
 function home(){
  cur=-1;step=0;showObj=false;objSel=-1;
  q('#ezBox',root).innerHTML='<h3 style="font-size:22px;margin:0 0 6px">What kind of call is it?</h3><p class="micro" style="margin:0 0 14px;font-size:15px">Tap one. You will get the words to say, one step at a time.</p>'+
   TYPES.map(function(t,i){return '<button type="button" class="btn btn-primary" data-t="'+i+'" style="'+BIG+'"><b>'+esc(SHORT[i]||t.n)+'</b></button>'}).join('');
  qa('#ezBox [data-t]',root).forEach(function(b){b.onclick=function(){cur=+this.getAttribute('data-t');step=0;showObj=false;objSel=-1;feText='';feShow=false;draw();focusTop()}});
 }
 function focusTop(){var h=q('#ezHead',root);if(h){h.focus();}}
 function draw(){
  var T0=TYPES[cur];
  q('#ezBox',root).innerHTML='<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin:0 0 10px"><button type="button" class="btn btn-ghost" id="ezHomeBtn" style="min-height:44px">&lsaquo; Change call type</button></div>'+names()+'<div id="ezCard"></div>';
  q('#ezHomeBtn',root).onclick=home;wireNames();paintCard();
 }

 function fePanel(){
  var sg=feShow?feSuggest(feText,TYPES[cur].rk):null;
  var chips=TYPES[cur].chips;
  return '<div id="feBox" style="border:1px solid var(--line);border-radius:12px;padding:14px;margin:0 0 16px"><h4 style="margin:0 0 4px;font-size:18px">What did they just say?</h4><p class="micro" style="margin:0 0 10px;font-size:15px">Type a few words, or tap one. You get a suggested next question.</p>'+
   '<label for="feIn">What they said</label><div style="display:flex;gap:8px;flex-wrap:wrap"><input id="feIn" autocomplete="off" value="'+esc(feText)+'" placeholder="for example: I already have a policy" style="flex:1 1 180px"><button type="button" class="btn btn-primary" id="feGo" style="min-height:48px">What do I ask next?</button></div>'+
   '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(118px,1fr));gap:8px;margin:10px 0">'+chips.map(function(c,i){return '<button type="button" class="btn btn-ghost" data-fc="'+i+'" style="min-height:48px;width:100%">'+esc(c[0])+'</button>'}).join('')+'</div>'+
   '<div id="feOut" role="status" aria-live="polite">'+(sg?'<div style="border:1px solid #e0b24a;background:rgba(224,178,74,.12);border-radius:12px;padding:14px"><span class="micro" style="display:block;font-weight:700;font-size:14px">'+esc(sg.tag)+(sg.k==='stop'?' (end the call)':' - ask this:')+'</span><div style="font-size:21px;line-height:1.5">&ldquo;'+esc(fill(sg.q))+'&rdquo;</div><div class="micro" style="margin-top:8px;font-size:15px"><b>Why:</b> '+esc(sg.why)+'<br><b>Do not:</b> '+esc(sg.avoid)+'</div></div>':'')+'</div>'+
   '<p class="micro" style="margin:10px 0 0;font-size:13px">Sample helper. It matches the words you type, runs only in this page, listens to nothing and sends nothing. It is not legal or compliance advice.</p></div>';
 }
 function wireFe(c){
  var go=q('#feGo',c),inp=q('#feIn',c);if(!go)return;
  go.onclick=function(){feText=inp.value.slice(0,200);feShow=true;paintCard();var o=q('#feOut',root);if(o&&o.scrollIntoView)o.scrollIntoView({block:'nearest'})};
  inp.onkeydown=function(ev){if(ev.key==='Enter'){ev.preventDefault();go.click()}};
  var chips=TYPES[cur].chips.map(function(c){return [c[1]]});
  qa('#feBox [data-fc]',c).forEach(function(b){b.onclick=function(){feText=chips[+this.getAttribute('data-fc')][0];feShow=true;paintCard();var o=q('#feOut',root);if(o&&o.scrollIntoView)o.scrollIntoView({block:'nearest'})}});
 }
 function paintCard(){
  var T0=TYPES[cur],c=q('#ezCard',root);if(!c)return;
  if(showObj){
   var OB=T0.obj||OBJ,o=OB[objSel];
   c.innerHTML='<h3 id="ezHead" tabindex="-1" style="font-size:20px;margin:0 0 6px">What did they say?</h3><p class="micro" style="margin:0 0 12px;font-size:15px">Tap the closest one.</p>'+
    OB.map(function(x,i){return '<button type="button" class="btn btn-ghost" data-o="'+i+'" aria-pressed="'+(i===objSel?'true':'false')+'" style="'+BIG+';min-height:52px;font-size:17px">'+esc(x[0])+'</button>'}).join('')+
    (o?'<div role="status" aria-live="polite" style="border:1px solid #e0b24a;background:rgba(224,178,74,.12);border-radius:12px;padding:14px;margin:6px 0 12px"><span class="micro" style="display:block;font-weight:700;font-size:14px">Say:</span><div style="font-size:21px;line-height:1.5">&ldquo;'+esc(fill(o[1]))+'&rdquo;</div><div class="micro" style="margin-top:8px;font-size:15px"><b>Remember:</b> '+esc(o[2])+'</div></div>':'')+
    '<button type="button" class="btn btn-primary" id="ezBack" style="'+BIG+'"><b>&lsaquo; Back to the script</b></button>';
   qa('#ezCard [data-o]',c).forEach(function(b){b.onclick=function(){objSel=+this.getAttribute('data-o');paintCard()}});
   q('#ezBack',c).onclick=function(){showObj=false;paintCard();focusTop()};
   return;
  }
  var n=T0.steps.length;
  if(step>=n){
   c.innerHTML='<h3 id="ezHead" tabindex="-1" style="font-size:22px;margin:0 0 8px">Call finished</h3><ul style="margin:0 0 14px;padding-left:20px;font-size:17px;line-height:1.6"><li>Did you book the next step with a day and time?</li><li>Did you write down who else decides?</li><li>Put any follow-up date in your calendar now.</li></ul>'+
    '<button type="button" class="btn btn-primary" id="ezNew" style="'+BIG+'"><b>Start another call</b></button><button type="button" class="btn btn-ghost" id="ezPrev" style="'+BIG+'">&lsaquo; Back one step</button>';
   q('#ezNew',c).onclick=function(){who={name:'',biz:'',me:'',ref:''};home()};q('#ezPrev',c).onclick=function(){step=n-1;paintCard();focusTop()};
   return;
  }
  var s=T0.steps[step],pct=Math.round(step/n*100);
  c.innerHTML='<p class="micro" style="margin:0 0 6px;font-size:15px">'+esc(T0.n)+'</p>'+(T0.agent?'<p class="micro" style="margin:0 0 10px;font-size:14px;border-left:3px solid #e0b24a;padding-left:10px"><b>Always:</b> licensed agents only. Ask permission to record. Respect a clear no. Never pressure, rush or promise approval.</p>':'')+
   '<div style="display:flex;align-items:center;gap:10px;margin:0 0 12px"><span style="font-weight:800;font-size:15px;white-space:nowrap">Step '+(step+1)+' of '+n+'</span><div role="progressbar" aria-label="Call progress" aria-valuemin="0" aria-valuemax="'+n+'" aria-valuenow="'+step+'" style="flex:1;height:10px;border-radius:6px;background:var(--line,#2b3a55);overflow:hidden"><div style="width:'+pct+'%;height:100%;background:#4fd1a5"></div></div></div>'+
   '<h3 id="ezHead" tabindex="-1" style="font-size:22px;margin:0 0 10px">'+esc(s[0])+'</h3>'+
   '<div style="border:1px solid #e0b24a;background:rgba(224,178,74,.12);border-radius:12px;padding:16px;margin:0 0 12px"><span class="micro" style="display:block;font-weight:700;font-size:14px">Say this:</span><div style="font-size:22px;line-height:1.5">&ldquo;'+esc(fill(s[1]))+'&rdquo;</div></div>'+
   '<div style="border:1px solid var(--line);border-radius:12px;padding:12px 14px;margin:0 0 16px"><span class="micro" style="display:block;font-weight:700;font-size:14px">Listen for:</span><div style="font-size:17px;line-height:1.5">'+esc(s[2])+'</div></div>'+
   ''+(T0.agent?fePanel():'')+
   '<div style="display:grid;grid-template-columns:1fr 2fr;gap:10px;margin:0 0 12px"><button type="button" class="btn btn-ghost" id="ezPrev" style="min-height:60px;font-size:18px"'+(step===0?' disabled':'')+'>&lsaquo; Back</button><button type="button" class="btn btn-primary" id="ezNext" style="min-height:60px;font-size:20px"><b>'+(step===n-1?'Finish call':'Next &rsaquo;')+'</b></button></div>'+
   '<button type="button" class="btn btn-ghost" id="ezTricky" style="'+BIG+';min-height:56px"><b>They said something tricky</b><br><span class="micro" style="font-size:14px">Too expensive, need to think, ask my partner&hellip;</span></button>';
  wireFe(c);
  q('#ezNext',c).onclick=function(){step++;feText='';feShow=false;paintCard();focusTop()};
  q('#ezPrev',c).onclick=function(){if(step>0){step--;feText='';feShow=false;paintCard();focusTop()}};
  q('#ezTricky',c).onclick=function(){showObj=true;paintCard();focusTop()};
 }
 home();
}

/* the sample call with the coach panel updating line by line */
function sampleCall(root){
 var PH=[['why','Why they called today'],['label','What they told you, said back'],['tried','What they have tried'],['result','The result they want'],['concerns','Concerns answered'],['ask','Asked for the decision'],['next','Next step booked']];
 var CALLS={
  good:{n:'A well-run call',who:'Sam (sales rep) and Dana, owner of a fictional roofing company',L:[
   ['rep','Thanks for making time, Dana. What made you want to talk today?',['why'],null,'Good: an open question about why now. Let her finish, then say it back to her.'],
   ['buyer','Honestly we miss calls after five o\'clock and I think we lose jobs because of it.',[],null,'She named the need. Say it back in her words and ask if you got it right.'],
   ['rep','So after-hours calls go unanswered and some jobs walk away. Did I get that right?',['label'],null,'Wait for a yes. Then ask what she has already tried.'],
   ['buyer','Yes, exactly that.',[],null,'Ask what she has tried so far, and why it did not work.'],
   ['rep','What have you tried so far?',['tried'],null,'Listen for what she disliked about it. That is what she will test you on.'],
   ['buyer','We had an answering service. It was clunky and callers hated it.',[],null,'Ask what changes for her if after-hours calls are answered well.'],
   ['rep','If after-hours calls were answered and booked for you, what would that change?',['result'],null,'Let her describe the result in her own words.'],
   ['buyer','We would win more jobs, and honestly I would sleep better.',[],null,'Keep it short now. Explain the plan in two sentences, then ask a question.'],
   ['rep','Here is how it would work. Calls after hours get answered by an AI receptionist that says it is an AI, collects the job details and puts a callback on your calendar, and anything urgent goes straight to your phone. The setup takes about a week, and we would review the first calls together before it goes fully live, so you can hear exactly what callers hear and change anything you do not like.',[],null,'Talk share is high. Stop explaining and ask a question.',true],
   ['buyer','It sounds good, but I need to think about the cost.',[],['Cost concern','Ask what "cost" means to her before answering: the monthly spend, or whether it pays off? Do not discount yet.'],'Concern spotted. Ask what she means by cost.'],
   ['rep','Totally fair. When you say cost, is it the monthly spend, or whether it will pay off?',['concerns'],null,'Good: you asked before answering. Let her explain.'],
   ['buyer','Mostly whether it pays off. And I would have to run it by my partner.',[],['Second decision-maker','Offer to include the partner in a short follow-up so you are not asking Dana to make the case for you.'],'Two concerns: payoff and the partner. Work out the payoff with her numbers first.'],
   ['rep','Let us look at it with your numbers. About how many after-hours calls did you miss last week?',[],null,'Use her number to show the payoff in her own terms.'],
   ['buyer','Maybe ten.',[],null,'Offer a small first step, ask for the decision, then book the partner.'],
   ['rep','Then I suggest a two-week trial so you can see it on your own calls. Does that work for you?',['ask'],null,'You asked clearly. Wait for the answer.'],
   ['buyer','Yes, let us try it.',[],null,'Confirm what happens next and book the partner meeting before you hang up.'],
   ['rep','Great choice. I will send the trial details today, and let us book Thursday at ten to go over it with your partner. Does that work?',['next'],null,'Next step booked. Say why it is a good decision, then end warmly.'],
   ['buyer','Thursday works.',[],null,'Call complete. See the scorecard.']],
   sc:{why:[4,'What made you want to talk today'],label:[4,'Did I get that right'],tried:[3,'What have you tried so far'],result:[3,'what would that change'],concerns:[3,'is it the monthly spend, or whether it will pay off'],ask:[4,'Does that work for you'],next:[4,'let us book Thursday at ten']},
   note:'Keep opening with why they called. Next time, shorten the explanation so the buyer talks more.'},
  rushed:{n:'A rushed call',who:'Sam (sales rep) and Luis, owner of a fictional dental office',L:[
   ['rep','Hi Luis. Let me tell you about our AI receptionist, it answers calls, books visits and sends reminders, and we have set it up for a lot of offices.',[],null,'You started pitching before asking why he called. Ask what made him take the call today.',true],
   ['buyer','Okay. We do get a lot of calls.',[],null,'Ask why now. You do not know his need yet.'],
   ['rep','It also integrates with most scheduling software and handles after-hours calls and cancellations and reminders, and you can customize the voice and the greeting and the questions it asks.',[],null,'Still pitching. Talk share is very high. Stop and ask a question.',true],
   ['buyer','Hm. Send me some info and I will take a look.',[],['Brush-off: "send me info"','Do not just send it. Ask what he would want to see in it, and book a time to go over it together.'],'A brush-off. Ask what would make the info useful, and book a time.'],
   ['rep','Sure, I will email it over. Let me know if you have questions.',[],null,'No question, no next step. Try: "What would you want it to show you? Can we look at it together Thursday?"'],
   ['buyer','Will do. Thanks.',[],null,'Call over with no next step. See the scorecard.']],
   sc:{why:[0,''],label:[0,''],tried:[0,''],result:[1,'it answers calls, books visits and sends reminders'],concerns:[0,''],ask:[0,''],next:[0,'']},
   note:'Start with a question about why they called. Next time, never end without booking a time to talk again.'}
 };
 var cur='good',idx=-1,playing=false,timer=null,consent=false;
 root.innerHTML='<div class="panel" id="ccg" style="margin-bottom:16px"><div class="panel-heading"><h3>Step 0: everyone is told, and agrees</h3><span class="tag outline">Always first</span></div>'+
 '<p style="margin:8px 0">Before anything is listened to, everyone on the call hears: <b>&ldquo;This call is assisted by an AI note-taker and coach. Is that okay with you?&rdquo;</b> In some places everyone has to agree. If anyone says no, the coach stays off.</p>'+
 '<label class="checkline"><input type="checkbox" id="ccok"><span><b>Everyone said yes</b> <span class="micro">(tick this to start the sample call)</span></span></label></div>'+
 '<div class="two-columns"><div class="panel"><div class="panel-heading"><h3>The call</h3><span class="tag outline">Fictional</span></div>'+
 '<label for="ccsel">Which sample call?</label><select id="ccsel">'+Object.keys(CALLS).map(function(k){return '<option value="'+k+'">'+esc(CALLS[k].n)+'</option>'}).join('')+'</select>'+
 '<p class="micro" id="ccwho" style="margin:8px 0"></p>'+
 '<div id="cclog" role="log" aria-live="polite" aria-label="The call so far" style="min-height:260px;max-height:360px;overflow:auto;border:1px solid var(--line);border-radius:12px;padding:10px;display:grid;gap:8px;align-content:start"></div>'+
 '<p style="margin:12px 0 0;display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn btn-primary" id="ccplay">Play the call</button><button type="button" class="btn btn-ghost" id="ccnext">Next line</button><button type="button" class="btn btn-ghost" id="ccrst">Start over</button></p></div>'+
 '<div class="panel" id="ccpanel"><div class="panel-heading"><h3>The coach</h3><span class="tag outline">Only the salesperson sees this</span></div>'+
 '<div id="ccsay" role="status" aria-live="polite" style="background:rgba(79,185,255,.12);border:1px solid var(--key-blue);border-radius:12px;padding:10px;margin:8px 0;font-size:14.5px"></div>'+
 '<div id="ccobj"></div>'+
 '<p class="micro" style="margin:12px 0 4px;font-weight:700">Where you are in the call</p><ul id="ccph" style="list-style:none;margin:0;padding:0"></ul>'+
 '<p class="micro" style="margin:12px 0 4px;font-weight:700">Who is talking</p><div id="cctalk" style="display:flex;height:14px;border-radius:6px;overflow:hidden;background:#17212c"></div><p class="micro" id="cctalkt" style="margin:4px 0 0"></p>'+
 '<div id="ccscore"></div></div></div>'+
 '<div class="panel" style="margin-top:16px"><h3>What the coach does and does not do</h3><ul style="margin:10px 0 0;padding-left:18px"><li>It suggests; the salesperson decides what to say. It never speaks to the customer.</li><li>It reads the words of the call, not tone of voice or faces, so a suggestion is a prompt, not a verdict.</li><li>It starts only after everyone is told and agrees, and it can be turned off at any moment.</li><li>Every score in the end-of-call card quotes the words that earned it.</li></ul></div>';
 function words(s){return s.split(/\s+/).filter(Boolean).length}
 function state(){var done={},wr=0,wb=0,obj=null,tip='Tick the box above, then press Play.',flag=false,L=CALLS[cur].L;
  for(var i=0;i<=idx;i++){var l=L[i];l[2].forEach(function(p){done[p]=true});if(l[0]==='rep')wr+=words(l[1]);else wb+=words(l[1]);obj=(l[3]&&l[0]==='buyer')?l[3]:(l[0]==='rep'?null:obj);tip=l[4];flag=!!l[5]}
  return {done:done,wr:wr,wb:wb,obj:obj,tip:tip,flag:flag}}
 function draw(){
  var C=CALLS[cur],S=state(),L=C.L,fin=idx>=L.length-1;
  q('#ccwho',root).textContent=C.who+'. Every name and line here is made up.';
  q('#cclog',root).innerHTML=L.slice(0,idx+1).map(function(l){var rep=l[0]==='rep';return '<div style="display:flex;justify-content:'+(rep?'flex-start':'flex-end')+'"><div style="max-width:88%;background:'+(rep?'rgba(79,185,255,.16)':'rgba(255,255,255,.08)')+';border-radius:12px;padding:8px 11px;font-size:14px"><span class="micro" style="display:block;font-weight:700">'+(rep?'Salesperson':'Customer')+'</span>'+esc(l[1])+'</div></div>'}).join('')||'<span class="micro">The call has not started.</span>';
  var lg=q('#cclog',root);lg.scrollTop=lg.scrollHeight;
  q('#ccsay',root).innerHTML='<b>'+(fin?'Call complete':'Say next')+'</b><br>'+esc(idx<0?(consent?'Press Play, or Next line to go one line at a time.':'Waiting for everyone to agree (Step 0).'):S.tip);
  q('#ccsay',root).style.borderColor=S.flag?'#e5a14a':'';
  q('#ccobj',root).innerHTML=S.obj?'<div style="border:1px solid #e0b24a;background:rgba(224,178,74,.12);border-radius:12px;padding:10px;margin:8px 0;font-size:14px"><b>Concern spotted: '+esc(S.obj[0])+'</b><br>'+esc(S.obj[1])+'</div>':'';
  var nxt=null;PH.forEach(function(p){if(!nxt&&!S.done[p[0]])nxt=p[0]});
  q('#ccph',root).innerHTML=PH.map(function(p){var d=S.done[p[0]],c=!d&&p[0]===nxt&&idx>=0;return '<li style="display:flex;gap:8px;margin:5px 0"><span aria-hidden="true" style="width:16px;flex:none;font-weight:800;color:'+(d?'#4fd1a5':(c?'#4fb9ff':'inherit')+'')+'">'+(d?'&#10003;':(c?'&#9654;':'&#9675;'))+'</span><span>'+esc(p[1])+(c?' <span class="micro">(up next)</span>':'')+'</span></li>'}).join('');
  var tot=S.wr+S.wb,pr=tot?Math.round(S.wr/tot*100):0;
  q('#cctalk',root).innerHTML=tot?'<i style="width:'+pr+'%;background:'+(pr>65?'#e5a14a':'#4fb9ff')+'"></i><i style="width:'+(100-pr)+'%;background:#4fd1a5"></i>':'';
  q('#cctalkt',root).textContent=tot?'Salesperson '+pr+'%, customer '+(100-pr)+'%'+(pr>65?' (the salesperson is talking too much)':''):'Nothing yet.';
  if(fin){var tot2=0,rows=PH.map(function(p){var s=C.sc[p[0]];tot2+=s[0];return '<tr><td>'+esc(p[1])+'</td><td style="text-align:right;font-weight:700">'+s[0]+'/4</td><td class="micro">'+(s[1]?'&ldquo;'+esc(s[1])+'&rdquo;':'Did not happen')+'</td></tr>'}).join('');
   q('#ccscore',root).innerHTML='<h4 style="margin:16px 0 6px">End-of-call scorecard: '+Math.round(tot2/28*100)+' out of 100</h4><table style="width:100%;border-collapse:collapse;font-size:13px"><tbody>'+rows+'</tbody></table><p style="margin:8px 0 0;font-size:13.5px"><b>Note:</b> '+esc(C.note)+'</p><p class="micro" style="margin:6px 0 0">Scores are a read of the words only, and every quote is copied from the call above.</p>'}
  else q('#ccscore',root).innerHTML='';
  q('#ccplay',root).textContent=playing?'Pause':'Play the call';
  q('#ccplay',root).disabled=!consent||fin;q('#ccnext',root).disabled=!consent||fin;
 }
 function step(){if(idx<CALLS[cur].L.length-1){idx++;draw()}if(idx>=CALLS[cur].L.length-1)stop()}
 function stop(){playing=false;if(timer){clearInterval(timer);timer=null}}
 q('#ccok',root).onchange=function(){consent=this.checked;if(!consent){stop();idx=-1}draw();if(consent)say('Consent recorded for this demo')};
 q('#ccsel',root).onchange=function(){cur=this.value;stop();idx=-1;draw()};
 q('#ccplay',root).onclick=function(){if(!consent)return;if(playing){stop();draw();return}playing=true;step();timer=setInterval(step,2600);draw()};
 q('#ccnext',root).onclick=function(){if(!consent)return;stop();step();draw()};
 q('#ccrst',root).onclick=function(){stop();idx=-1;draw()};
 draw();
}
T.callcoach=function(root){
 root.innerHTML='<div role="tablist" aria-label="Coach tools" style="display:flex;gap:8px;margin-bottom:14px;flex-wrap:wrap"><button type="button" role="tab" class="btn btn-primary" id="cct0" aria-selected="true" aria-controls="ccp0">Easy call mode</button><button type="button" role="tab" class="btn btn-ghost" id="cct1" aria-selected="false" aria-controls="ccp1">All scripts</button><button type="button" role="tab" class="btn btn-ghost" id="cct2" aria-selected="false" aria-controls="ccp2">Follow a sample call</button></div><div id="ccp0" role="tabpanel" aria-labelledby="cct0"></div><div id="ccp1" role="tabpanel" aria-labelledby="cct1" hidden></div><div id="ccp2" role="tabpanel" aria-labelledby="cct2" hidden></div>';
 scriptReader(q('#ccp1',root));easyMode(q('#ccp0',root));sampleCall(q('#ccp2',root));
 function pick(n){[0,1,2].forEach(function(i){var on=i===n;q('#ccp'+i,root).hidden=!on;var b=q('#cct'+i,root);b.setAttribute('aria-selected',on?'true':'false');b.className='btn '+(on?'btn-primary':'btn-ghost')})}
 q('#cct0',root).onclick=function(){pick(0)};q('#cct1',root).onclick=function(){pick(1)};q('#cct2',root).onclick=function(){pick(2)};
};

/* ---------- 31 Payment Recovery: a team of agents follows up on overdue invoices, with the rules built in ---------- */
T.recovery=function(root){
 /* Fictional business and customers. Nothing is sent, called or charged. Rules shown here are examples; the real rules depend on who is collecting, what is owed and where, and are set with your attorney. */
 var BIZ='Sunrise HVAC';
 var acct={
  a:{n:'Maria Alvarez',inv:'1042',amt:240,days:9,note:'Pays late sometimes. Opted in to texts.',sms:true,flag:''},
  b:{n:'Desert Property Group',inv:'1038',amt:1180,days:21,note:'Business customer. Email on file, no text consent.',sms:false,flag:''},
  c:{n:'Tom Whitaker',inv:'1031',amt:560,days:34,note:'Says the repair was not finished. Disputed by phone.',sms:true,flag:'dispute'}};
 var key='a',stopSms=false,stopAll=false,plan=false;
 root.innerHTML='<p class="micro" style="margin:0 0 12px">Fictional business, customers and invoices. Nothing is sent or called. The amounts are made-up examples.</p>'+
 '<div class="two-columns"><div class="panel"><div class="panel-heading"><h3>1. Pick an overdue account</h3>'+tag('Fictional','outline')+'</div>'+
 '<label for="rc">Customer</label><select id="rc"><option value="a">Maria Alvarez, 9 days late</option><option value="b">Desert Property Group, 21 days late</option><option value="c">Tom Whitaker, 34 days late (disputed)</option></select>'+
 '<div id="ri" class="micro" style="margin:8px 0 12px"></div>'+
 '<h3 style="margin-top:6px">2. Your rules</h3>'+
 '<label for="rm">Most contacts in one week: <b id="rmv">3</b></label><input id="rm" type="range" min="1" max="7" value="3">'+
 '<label for="rp">Payment plan, longest allowed</label><select id="rp"><option value="3">3 monthly payments</option><option value="6" selected>6 monthly payments</option><option value="12">12 monthly payments</option></select>'+
 '<label for="ra">Who approves a plan</label><select id="ra"><option value="person">A person on your team</option><option value="within">The agent, inside the limit above</option></select>'+
 '<p class="micro">Calls and texts only between 8 AM and 9 PM in the customer\'s time zone. This is always on.</p>'+
 '<div class="action-row"><button class="primary" id="rg" type="button">Build the follow-up plan (demo)</button></div></div>'+
 '<div class="panel"><h3>The agent team</h3><div id="rt"></div></div></div>'+
 '<div class="panel" style="margin-top:14px"><div class="panel-heading"><h3>The plan for this account</h3><span id="rs"></span></div><div id="rl" class="muted">Press the button to see the plan.</div>'+
 '<div id="rb" hidden style="margin-top:12px"><p class="micro" style="margin:0 0 6px"><b>Try what the customer might say:</b></p><div class="action-row" style="flex-wrap:wrap"><button type="button" class="btn btn-ghost" data-r="cant">&ldquo;I can\'t pay it all right now&rdquo;</button><button type="button" class="btn btn-ghost" data-r="dispute">&ldquo;I dispute this charge&rdquo;</button><button type="button" class="btn btn-ghost" data-r="stop">&ldquo;Stop texting me&rdquo;</button><button type="button" class="btn btn-ghost" data-r="paid">&ldquo;I just paid&rdquo;</button></div></div></div>'+
 '<div class="panel" style="margin-top:14px"><h3>What the rules guard before every message or call</h3><ul style="margin:8px 0 0;padding-left:18px"><li>The right person, with the business named up front</li><li>Allowed hours, and a cap on how often one person is contacted</li><li>Texts only with consent on file; STOP is honored at once, on every channel it covers</li><li>A dispute, a request to stop, a lawyer, a bankruptcy or a hardship note stops the agents and hands the account to a person</li><li>No threats, no pressure, nothing misleading, and nothing said to anyone but the customer</li><li>Every contact, reply and decision is written down</li></ul>'+
 '<p class="micro" style="margin-top:10px">Collecting money is regulated, and the rules depend on who is collecting, what is owed and where. This demo is an example, not legal advice. We set the real rules with your attorney, and a collection agency or lawyer handles anything beyond friendly follow-up.</p></div>';
 var team=[['Reminder agent','Sends a friendly email and, if the customer opted in, a text, with a pay link'],['Call agent','Places or schedules a call where the rules and consent allow, and a person takes any call that gets difficult'],['Plan agent','Offers a payment plan inside the limits you set, and writes it down'],['Rules guard','Checks hours, frequency, consent and opt-outs before anything goes out'],['Person on your team','Decides disputes, hardship, big accounts and anything unusual']];
 q('#rt',root).innerHTML=team.map(function(t){return '<div class="rowstat"><span><b>'+esc(t[0])+'</b><br><span class="micro">'+esc(t[1])+'</span></span></div>'}).join('');
 var rc=q('#rc',root),rm=q('#rm',root),rp=q('#rp',root),ra=q('#ra',root);
 function money(n){return '$'+n.toLocaleString('en-US')}
 function info(){var a=acct[key];q('#ri',root).innerHTML='Invoice '+a.inv+' for '+money(a.amt)+', '+a.days+' days past due. '+esc(a.note)}
 function step(day,who,what,chk,hold){return '<div class="rowstat" style="align-items:flex-start"><span><b>'+esc(day)+' · '+esc(who)+'</b><br>'+what+(chk?'<br><span class="micro">Checked: '+esc(chk)+'</span>':'')+'</span><span>'+(hold?'Held for a person':'Ready')+'</span></div>'}
 function build(){
  var a=acct[key],cap=+rm.value,months=+rp.value,mo=Math.ceil(a.amt/months),h='',st='Follow-up plan ready';
  q('#rmv',root).textContent=cap;
  if(stopAll||a.flag==='dispute'){
   h=step('Now','Rules guard','All automatic contact stops. '+(a.flag==='dispute'?'The customer says the work was not finished.':'The customer asked for contact to stop.'),'A dispute is never argued by an agent',false)+
     step('Today','Person on your team','Reviews the job notes and the dispute, and decides: fix, credit or confirm the invoice. Only written, calm contact from here.','Nothing goes out until a person approves',true);
   st='Stopped: a person decides';
  }else{
   h=step('Day 0','Reminder agent','Email: "Hi '+esc(a.n.split(' ')[0])+', invoice '+a.inv+' from '+BIZ+' for '+money(a.amt)+' is still open. You can pay or set up a plan here: [pay link]."','Business named, your hours, easy way to reply',false);
   if(a.sms&&!stopSms&&cap>=2)h+=step('Day 3','Reminder agent','Text: "'+BIZ+': invoice '+a.inv+' is still open. Pay or set up a plan: [pay link]. Reply STOP to opt out."','Consent on file, opt-out line, allowed hours',false);
   else h+=step('Day 3','Reminder agent',a.sms&&stopSms?'No text: the customer opted out of texts. A second email goes out instead.':(cap<2?'No text: your weekly cap is '+cap+'. A second email waits for the next week.':'No text: this customer has not agreed to texts. A second email goes out instead.'),'Texts only with consent',false);
   h+=step('Day 7','Call agent','A call between 8 AM and 9 PM their time, only where the rules and the customer\'s consent allow an automated call; otherwise a person makes it. The caller says who it is and why it is calling, and a person takes over the moment it gets hard.','Consent, hours, frequency cap, no details left for anyone else',false);
   h+=step('Day 10','Plan agent',plan?'Plan agreed: '+months+' payments of about '+money(mo)+'. Written down and confirmed by email.':'Offers a plan of up to '+months+' payments of about '+money(mo)+' each.'+(ra.value==='person'?' A person on your team approves it first.':' The agent can approve it inside your limit.'),ra.value==='person'&&!plan?'Approval needed':'Inside the limit you set',ra.value==='person'&&!plan);
   h+=step('Day 21','Person on your team','Still unpaid: a person decides the next step, such as a call, a letter or handing it to a collection agency or attorney. The agents never threaten.','Nothing escalates on its own',true);
  }
  q('#rl',root).innerHTML=h;q('#rs',root).innerHTML=tag(st,st.indexOf('Stopped')===0?'danger':'ok');q('#rb',root).hidden=false;
 }
 rc.onchange=function(){key=rc.value;stopSms=false;stopAll=false;plan=false;info();q('#rl',root).innerHTML='Press the button to see the plan.';q('#rb',root).hidden=true;q('#rs',root).innerHTML=''};
 rm.oninput=function(){q('#rmv',root).textContent=rm.value};
 q('#rg',root).onclick=function(){plan=false;stopSms=false;stopAll=false;build();say('Plan built (demo, nothing sent)')};
 qa('[data-r]',root).forEach(function(b){b.onclick=function(){var r=b.getAttribute('data-r');
  if(r==='stop'){stopSms=true}else if(r==='dispute'){stopAll=true}else if(r==='cant'){plan=true}else if(r==='paid'){q('#rl',root).innerHTML=step('Now','Rules guard','All follow-up stops. A person confirms the payment landed before the account is closed.','No more messages once it is confirmed',true);q('#rs',root).innerHTML=tag('Paid: waiting for a person to confirm','ok');say('Stopped (demo)');return}
  build();say(r==='stop'?'Texts turned off for this customer':r==='dispute'?'Stopped: a person decides':'Plan offered (demo)')}});
 info();
};

/* ---------- 28 Text Message Marketing: campaign dashboard with the rules built in ---------- */
T.sms=function(root){
 /* Fictional sample data. Texts go only to people who opted in. The system adds the business name and the opt-out line, keeps to allowed hours, limits how often one person is texted, and handles STOP and HELP. Nothing is sent. */
 var BIZ='Sunrise Bakery',FOOT=' Reply STOP to opt out.';
 var aud={all:['Everyone who opted in',1240],reg:['Regulars (3+ visits)',410],lapsed:['Have not visited in 30 days',320],bday:['Birthday this month',38]};
 var tpl={special:'Fresh cinnamon rolls are out of the oven. Show this text at the counter for a free coffee today.',reminder:'Your pre-order is ready for pickup after 3 PM today. See you soon!',event:'Live music on the patio this Friday at 6 PM. Bring a friend and your appetite.',winback:'We miss you! Come in this week and enjoy a free pastry with any drink.',thanks:'Thank you for being a regular. Your next coffee is on us.'};
 var sent={},total=0,opted=0,replies=0,month={};
 root.innerHTML='<div class="metrics three" style="grid-template-columns:repeat(2,1fr)"><div class="metric"><label>Opted-in subscribers</label><strong id="t1">1,240</strong></div><div class="metric"><label>Texts sent today</label><strong id="t2">0</strong></div><div class="metric"><label>Replies</label><strong id="t3">0</strong></div><div class="metric"><label>Opted out today</label><strong id="t4">0</strong></div></div>'+
 '<div class="two-columns" style="margin-top:14px"><div class="panel"><div class="panel-heading"><h3>Write a text</h3>'+tag('Fictional business','outline')+'</div>'+
 '<label for="tt">Start from</label><select id="tt"><option value="special">Daily special</option><option value="reminder">Pickup reminder</option><option value="event">Event</option><option value="winback">Win-back</option><option value="thanks">Thank you</option></select>'+
 '<label for="tm">Message</label><textarea id="tm" rows="3" maxlength="200"></textarea><p class="micro" id="tc"></p>'+
 '<label for="ta">Send to</label><select id="ta"></select>'+
 '<label for="ts">When</label><select id="ts"><option value="now">Now (2:15 PM)</option><option value="late">Tonight at 10:00 PM</option><option value="am">Tomorrow at 9:00 AM</option></select>'+
 '<div class="action-row"><button class="primary" id="tg" type="button">Check and send (demo)</button></div></div>'+
 '<div class="panel"><h3>What the customer sees</h3><div id="tp" style="background:#0b1620;border:1px solid var(--line,#37475a);border-radius:18px;padding:14px;max-width:320px"></div><h3 style="margin-top:16px">Checks before it goes out</h3><div id="tk" class="muted">Press "Check and send" to see the checks.</div></div></div>'+
 '<div class="panel" style="margin-top:14px"><h3>Customer replies</h3><div id="tr" class="muted">No replies yet.</div></div>';
 var tt=q('#tt',root),tm=q('#tm',root),ta=q('#ta',root),ts=q('#ts',root);
 ta.innerHTML=Object.keys(aud).map(function(k){return '<option value="'+k+'">'+esc(aud[k][0])+' ('+aud[k][1]+')</option>'}).join('');
 function full(){var m=tm.value.trim();return BIZ+': '+m+FOOT}
 function paint(){var t=full(),segs=Math.ceil(t.length/160);q('#tc',root).textContent=tm.value.trim().length+' characters you wrote. With the business name and opt-out line the text is '+t.length+' characters ('+segs+' message'+(segs>1?'s':'')+').';
  q('#tp',root).innerHTML='<div style="background:#0f67c2;color:#fff;border-radius:16px 16px 16px 4px;padding:10px 12px;font-size:14px;line-height:1.35">'+esc(t)+'</div><p class="micro" style="margin:6px 4px 0">From your registered business number</p>'}
 function load(){tm.value=tpl[tt.value];paint()}
 tt.onchange=load;tm.oninput=paint;load();
 function nm(n){return n.toLocaleString('en-US')}
 function tick(ok,txt){return '<div class="rowstat"><span>'+esc(txt)+'</span><span>'+(ok?'Passed':'Fixed for you')+'</span></div>'}
 q('#tg',root).onclick=function(){var k=ta.value,n=aud[k][1],late=ts.value==='late',m=tm.value.trim();
  if(!m){q('#tk',root).innerHTML='<p class="micro">Write a message first.</p>';return}
  var cnt=(month[k]||0);
  if(cnt>=4){q('#tk',root).innerHTML='<p class="micro" style="font-weight:700">Held: this group already got 4 texts this month.</p><p class="micro">The limit protects your customers and your number. It lifts next month, or you can pick a different group.</p>';return}
  month[k]=cnt+1;
  var h=tick(true,'Everyone in this group opted in (consent date and wording are on file)')+tick(true,'Your business name is at the start of the text')+tick(true,'"Reply STOP to opt out" is added')+tick(!late,late?'10:00 PM is outside allowed hours, so it is moved to 8:00 AM':'Sent inside allowed hours (8 AM to 9 PM in each customer\'s time zone)')+tick(true,'No customer has had more than 4 texts this month ('+month[k]+' of 4 for this group)')+tick(m.length<=160,m.length<=160?'Fits in one message':'Longer than one message, so it is sent as '+Math.ceil(full().length/160)+' parts');
  h+='<p class="success-text" style="margin-top:10px">'+(late?'Scheduled for 8:00 AM tomorrow':'Sent')+' to '+nm(n)+' customers (demo, nothing was sent).</p>';q('#tk',root).innerHTML=h;
  if(!late){var rp=Math.max(1,Math.round(n*0.06)),op=Math.max(1,Math.round(n*0.004));total+=n;replies+=rp;opted+=op;q('#t2',root).textContent=nm(total);q('#t3',root).textContent=nm(replies);q('#t4',root).textContent=nm(opted);
   q('#tr',root).innerHTML='<div class="rowstat"><span>"YES, save me one!"</span><span>Sent to a team member</span></div><div class="rowstat"><span>"What time do you close?"</span><span>Answered from your hours</span></div><div class="rowstat"><span>"STOP"</span><span>Removed from the list right away, one confirmation sent</span></div><div class="rowstat"><span>"HELP"</span><span>Replied with your business name and how to reach you</span></div><p class="micro" style="margin-top:8px">Sample results for a fictional business. Real numbers depend on your list and your offer.</p>'}
  say(late?'Scheduled for the morning (demo)':'Sent (demo, nothing was sent)')};
};

/* ---------- 15 Review & Reputation ---------- */
T.reviews=function(root){
 var rv=[{n:'Marcus T.',r:5,t:'Fast, friendly, and the food was great. Will be back!',p:'Google'},{n:'Priya N.',r:4,t:'Good value. Parking was a little tough.',p:'Yelp'},{n:'Sam K.',r:1,t:'Waited 50 minutes and nobody told us why. Very disappointing.',p:'Google'},{n:'Lena V.',r:5,t:'Best brunch in town.',p:'Google'},{n:'Jo B.',r:2,t:'Order was wrong and the fix took forever.',p:'Yelp'}];
 root.innerHTML='<div class="metrics three"><div class="metric"><label>Average rating</label><strong id="ra">-</strong></div><div class="metric"><label>Waiting for a reply</label><strong id="ru">0</strong></div><div class="metric"><label>Needs the owner first</label><strong id="rf">0</strong></div></div><div id="rl" style="display:grid;gap:12px;margin-top:14px"></div>';
 function stars(n){return '\u2605'.repeat(n)+'\u2606'.repeat(5-n)}
 function draw(){var avg=rv.reduce(function(a,x){return a+x.r},0)/rv.length;q('#ra',root).textContent=avg.toFixed(1)+' / 5';q('#ru',root).textContent=rv.filter(function(x){return !x.done}).length;q('#rf',root).textContent=rv.filter(function(x){return x.r<=2&&!x.done}).length;
  q('#rl',root).innerHTML=rv.map(function(x,i){return '<div class="panel"><div class="panel-heading"><h3>'+esc(x.n)+' <span class="micro">'+x.p+'</span></h3><span class="tag '+(x.r<=2?'solid':'outline')+'">'+stars(x.r)+' '+x.r+'/5</span></div><p style="color:var(--ink)">'+esc(x.t)+'</p>'+(x.r<=2&&!x.done?'<p class="micro">Flagged: negative review. The owner sees it first.</p>':'')+(x.done?'<p class="success-text">Reply approved (demo, nothing was posted).</p>':'<div class="action-row"><button class="outline" data-d="'+i+'" type="button">Draft a reply</button></div><div id="rd'+i+'"></div>')+'</div>'}).join('');
  on(root,'[data-d]','click',function(){var i=+this.getAttribute('data-d'),x=rv[i];var t=x.r>=4?'Thank you, '+x.n.split(' ')[0]+'! We are so glad you enjoyed it. See you again soon.':'Hi '+x.n.split(' ')[0]+', I am sorry we let you down. This is not the experience we want for anyone. Please contact us directly so we can make it right.';
   q('#rd'+i,root).innerHTML='<label for="rt'+i+'">Draft reply (edit if you like)</label><textarea id="rt'+i+'" rows="3">'+esc(t)+'</textarea><div class="action-row"><button class="primary" data-a="'+i+'" type="button">Approve</button></div>';
   q('[data-a="'+i+'"]',root).onclick=function(){x.done=true;draw();say('Demo: approved, nothing was posted')}})}
 draw();
};

/* ---------- 17 Booking & Scheduling ---------- */
T.booking=function(root){
 var days=['Mon Nov 9','Tue Nov 10','Wed Nov 11','Thu Nov 12','Fri Nov 13'],times=['9:00 AM','10:30 AM','1:00 PM','2:30 PM','4:00 PM'],taken={'0':[1,3],'1':[0],'2':[2,4],'3':[],'4':[1,2]};
 var sel={d:0,t:-1};
 root.innerHTML='<div class="two-columns"><div class="panel"><h3>Book an appointment</h3><label for="bs">Service</label><select id="bs"><option>Haircut (45 min)</option><option>Color (2 hr)</option><option>Consultation (20 min)</option></select><label>Day</label><div class="row" id="bd"></div><label>Time</label><div class="row" id="bt"></div><label for="bn">Your name</label><input id="bn" maxlength="40"><div class="action-row"><button class="primary" id="bk" type="button">Book it</button></div></div><div class="panel"><h3>Confirmation</h3><div id="bc" class="muted">Pick a day and time.</div></div></div>';
 function draw(){q('#bd',root).innerHTML=days.map(function(d,i){return '<button class="'+(sel.d===i?'primary':'outline')+' small" data-d="'+i+'" type="button">'+d+'</button>'}).join('');
  q('#bt',root).innerHTML=times.map(function(t,i){var tk=taken[sel.d].indexOf(i)>=0;return '<button class="'+(sel.t===i?'primary':'outline')+' small" data-t="'+i+'" type="button"'+(tk?' disabled':'')+'>'+t+(tk?' (taken)':'')+'</button>'}).join('');
  on(root,'[data-d]','click',function(){sel.d=+this.getAttribute('data-d');sel.t=-1;draw()});on(root,'[data-t]','click',function(){sel.t=+this.getAttribute('data-t');draw()})}
 draw();
 q('#bk',root).onclick=function(){var n=q('#bn',root).value.trim();if(sel.t<0){say('Pick a time');return}if(!n){say('Enter your name');return}
  q('#bc',root).innerHTML='<p style="color:var(--ink)"><b>'+esc(n)+'</b>, you are booked for <b>'+esc(q('#bs',root).value)+'</b> on <b>'+days[sel.d]+' at '+times[sel.t]+'</b>.</p><p class="micro" style="margin:10px 0 4px;font-weight:700">Reminders that would go out</p><div class="rowstat"><span>Confirmation text</span><span>right away</span></div><div class="rowstat"><span>Reminder</span><span>2 days before</span></div><div class="rowstat"><span>Reminder</span><span>2 hours before</span></div><div class="action-row"><button class="outline" id="bx" type="button">Cancel</button></div><p class="note">Demo: in a real setup the time is confirmed against your calendar before the customer is told it is booked. Nothing was booked here.</p>';
  q('#bx',root).onclick=function(){q('#bc',root).innerHTML='<p class="success-text">Canceled. The time is open again for someone else.</p>'}};
};

/* ---------- 18 Training ---------- */
T.training=function(root){
 var L=[{t:'Never paste private data into a public AI tool',x:'Customer card numbers, passwords, health details and private documents should never go into a general chat tool. Use approved tools, and ask if you are unsure.',q:'Which of these is safe to paste into a public AI chat?',o:['A customer\'s card number','A password','A made-up example with no real names'],a:2},
  {t:'AI drafts are drafts',x:'AI can be wrong, and can sound sure when it is. A person checks anything customers will see, especially prices, dates and promises.',q:'Who is responsible for a message after an AI drafts it?',o:['Nobody','The person who sends it','The AI'],a:1},
  {t:'When to hand off to a person',x:'Complaints, refunds, health or legal questions and anything upset or urgent go to a person right away.',q:'A customer threatens a chargeback. What do you do?',o:['Let the AI argue back','Hand it to a manager','Ignore it'],a:1}];
 var i=0,done=[false,false,false];
 root.innerHTML='<div class="panel"><div class="panel-heading"><h3>Using AI safely at work</h3><span class="tag" id="tp">0 of 3 done</span></div><div class="bar"><i id="tb" style="width:0"></i></div><div id="tl" style="margin-top:16px"></div></div>';
 function prog(){var n=done.filter(Boolean).length;q('#tp',root).textContent=n+' of 3 done';q('#tb',root).style.width=(n/3*100)+'%'}
 function draw(){if(i>=L.length){q('#tl',root).innerHTML='<h3>All done</h3><p>You finished the course. In a real setup your result is saved to a training record the owner can see.</p><label for="tn">Your name</label><input id="tn" maxlength="40"><div class="action-row"><button class="primary" id="tc" type="button">Show my completion note</button></div><div id="tq"></div>';q('#tc',root).onclick=function(){var n=q('#tn',root).value.trim()||'Team member';q('#tq',root).innerHTML='<div class="note"><b>'+esc(n)+'</b> completed <b>Using AI safely at work</b>. Sample record, not a certificate.</div>'};return}
  var l=L[i];q('#tl',root).innerHTML='<p class="micro">Lesson '+(i+1)+' of 3</p><h3>'+esc(l.t)+'</h3><p style="margin:8px 0 16px">'+esc(l.x)+'</p><p style="color:var(--ink);font-weight:700">'+esc(l.q)+'</p>'+l.o.map(function(o,k){return '<button class="outline full-button" data-o="'+k+'" type="button" style="justify-content:flex-start">'+esc(o)+'</button>'}).join('')+'<p id="tf" class="success-text"></p>';
  on(root,'[data-o]','click',function(){var k=+this.getAttribute('data-o');if(k===l.a){done[i]=true;prog();q('#tf',root).textContent='Correct. Moving on.';setTimeout(function(){i++;draw()},800)}else q('#tf',root).textContent='Not quite. Read the lesson again and try another answer.'})}
 draw();
};

/* ---------- 19 Custom Website Programming ---------- */
T.webapp=function(root){
 root.innerHTML='<div class="two-columns"><div class="panel"><div class="panel-heading"><h3>Summit Landscaping quote tool</h3>'+tag('Fictional','outline')+'</div><label for="ws">Service</label><select id="ws"><option value="0.12">Lawn care (per visit)</option><option value="0.45">Patio installation</option><option value="0.30">Tree trimming</option></select><label for="wz">Yard size: <b id="wzl">2,000</b> sq ft</label><input id="wz" type="range" min="500" max="10000" step="100" value="2000"><label for="wf">Frequency</label><select id="wf"><option value="1">One time</option><option value="0.9">Monthly (10% off)</option><option value="0.85">Weekly (15% off)</option></select><div class="metrics" style="margin-top:12px"><div class="metric"><label>Estimated price</label><strong id="wp">$0</strong><small id="wq"></small></div></div></div><div class="panel"><h3>Request this quote</h3><label for="wn">Name</label><input id="wn" maxlength="40"><label for="we">Email</label><input id="we" type="email" maxlength="80"><div class="action-row"><button class="primary" id="wb" type="button">Request quote</button></div><p id="wm" class="success-text"></p><p class="note">This is the kind of custom logic a template can not do: your pricing rules, your service area, your form, built as a real web application.</p></div></div>';
 function calc(){var s=+q('#ws',root).value,z=+q('#wz',root).value,f=+q('#wf',root).value,p=Math.round(z*s*f);q('#wzl',root).textContent=z.toLocaleString();q('#wp',root).textContent='$'+p.toLocaleString();q('#wq',root).textContent='Range: $'+Math.round(p*.9).toLocaleString()+' to $'+Math.round(p*1.1).toLocaleString()+' (example)'}
 on(root,'input','input',calc);on(root,'select','change',calc);calc();
 q('#wb',root).onclick=function(){var n=q('#wn',root).value.trim(),e=q('#we',root).value.trim();var m=q('#wm',root);if(!n||!/^\S+@\S+\.\S+$/.test(e)){m.textContent='Please enter a name and a valid email.';return}m.textContent='Thanks, '+n+'. In a real site this would be saved and emailed to the team. Here nothing was sent.'};
};

/* ---------- 20 ADA & Accessibility ---------- */
T.a11y=function(root){
 var iss=[['Images have no text description','Add alt text so screen readers can describe each image.'],['Text is hard to read against the background','Raise the contrast so text meets the standard.'],['Form fields have no labels','Add a visible label to every field.'],['Menus can not be used with the keyboard','Make every control reachable and visible when focused.'],['Page language is not set','Declare the page language.'],['Buttons are too small to tap','Make tap targets at least 44 pixels.']];
 root.innerHTML='<div class="two-columns"><div class="panel"><h3>Issues found on a sample page</h3><p class="micro" style="margin-bottom:8px">Turn on a fix to see the score change.</p>'+iss.map(function(s,i){return '<label class="checkline"><input type="checkbox" data-i="'+i+'"><span><b style="color:var(--ink)">'+esc(s[0])+'</b><br><small>'+esc(s[1])+'</small></span></label>'}).join('')+'</div><div class="panel"><div class="panel-heading"><h3>Sample page</h3><span class="tag" id="as1">Score 0</span></div><div id="ap1" class="business-preview" style="display:block"></div><div class="bar"><i id="ab" style="width:0"></i></div><p class="note">This score is only an illustration. Automated tools catch part of the issues. A real review also tests with a keyboard and screen reader, and checks every key page.</p></div></div>';
 function calc(){var f=iss.map(function(s,i){return q('[data-i="'+i+'"]',root).checked}),n=f.filter(Boolean).length,sc=Math.round(n/iss.length*100);q('#as1',root).textContent='Score '+sc;q('#ab',root).style.width=sc+'%';
  q('#ap1',root).innerHTML='<div style="'+(f[1]?'color:#eef4fb':'color:#3a4a5f')+';font-weight:700;margin-bottom:6px">Fresh flowers, delivered daily</div><div style="display:flex;gap:10px;align-items:center;margin-bottom:8px"><span class="symbol" style="margin:0" '+(f[0]?'aria-label="Bouquet of tulips"':'')+'>&#10048;</span><span class="micro">'+(f[0]?'Image description: Bouquet of tulips':'Image description: (none)')+'</span></div>'+(f[2]?'<label style="margin:0 0 4px">Email address</label>':'')+'<input placeholder="you@example.com" style="margin-bottom:8px" '+(f[2]?'':'aria-label=""')+'><button class="primary" style="'+(f[5]?'min-height:44px':'min-height:22px;padding:2px 8px;font-size:12px')+'" type="button">Subscribe</button><p class="micro" style="margin-top:8px">'+(f[3]?'Keyboard: every control can be reached and shows a focus outline.':'Keyboard: some menu items can not be reached.')+' '+(f[4]?'Language: English.':'Language: not set.')+'</p>'}
 on(root,'input','change',calc);calc();
};

/* ---------- 21 PHP & WordPress Migration ---------- */
T.migration=function(root){
 root.innerHTML='<div class="two-columns"><div class="panel"><h3>Describe the current site</h3><label for="mp">Pages</label><input id="mp" type="number" min="1" max="500" value="25"><label for="ml">Plugins installed</label><input id="ml" type="number" min="0" max="100" value="18"><label class="checkline"><input type="checkbox" id="ms1" checked><span>Has contact or booking forms</span></label><label class="checkline"><input type="checkbox" id="ms2"><span>Runs an online shop</span></label><label class="checkline"><input type="checkbox" id="ms3" checked><span>Has a blog with many posts</span></label><p class="micro">Want a real scan? Use the <a href="../../index.html#audit">free Website Audit</a> on the main page.</p></div><div class="panel"><div class="panel-heading"><h3>Migration plan</h3><span class="tag" id="mr">Medium</span></div><div id="mo"></div></div></div>';
 function calc(){var p=+q('#mp',root).value||0,l=+q('#ml',root).value||0,sh=q('#ms2',root).checked,fm=q('#ms1',root).checked,bl=q('#ms3',root).checked,pts=(p>60?2:p>20?1:0)+(l>25?2:l>10?1:0)+(sh?2:0)+(fm?1:0)+(bl?1:0),lvl=pts>=5?'Larger':pts>=3?'Medium':'Smaller';q('#mr',root).textContent=lvl;
  var wk=lvl==='Larger'?'8 to 12':lvl==='Medium'?'4 to 8':'2 to 4';
  q('#mo',root).innerHTML='<p style="color:var(--ink)">Estimated time: <b>'+wk+' weeks</b> (example)</p><ol style="padding-left:20px;margin:8px 0"><li>Back up everything and list every page, plugin and form</li><li>Rebuild the site on a modern custom stack</li><li>Move content'+(bl?' and blog posts':'')+(sh?', products and checkout':'')+'</li><li>Rebuild '+(fm?'forms with spam protection':'the contact path')+'</li><li>Set up redirects from old addresses so search rankings are kept</li><li>Test, then switch over on a planned day with a rollback ready</li></ol><p class="micro" style="font-weight:700;margin-top:10px">Example redirect map</p><div class="rowstat"><span>/?p=124</span><span>/blog/spring-checklist</span></div><div class="rowstat"><span>/contact-us/</span><span>/contact</span></div><div class="rowstat"><span>/shop/category/gifts</span><span>/shop/gifts</span></div><p class="note">'+l+' plugins means '+l+' pieces of outside code to track and update today. Fewer moving parts is one of the goals.</p>'}
 on(root,'input','input',calc);on(root,'input','change',calc);calc();
};

/* ---------- Rewards software for a business: one customer earns and redeems, the business dashboard moves with it. Fictional sample data. ---------- */
/* date wheel (month / day / year): a drum you scroll, with a small click as each item passes the middle. Used by the rewards sign-up demo. Clicks follow the demo sound switch (kpSound). */
var kwCtx=null;
function kwClick(strong){
 try{if(localStorage.getItem('kpSound')==='off')return}catch(e){}
 try{var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;kwCtx=kwCtx||new AC();if(kwCtx.state==='suspended')kwCtx.resume();
  var c=kwCtx,t=c.currentTime,n=Math.floor(c.sampleRate*.014),buf=c.createBuffer(1,n,c.sampleRate),d=buf.getChannelData(0),prev=0;
  for(var i=0;i<n;i++){var w=Math.random()*2-1;d[i]=(w-prev)*Math.exp(-i/(c.sampleRate*.0016))*.5;prev=w}
  var src=c.createBufferSource();src.buffer=buf;var g=c.createGain();g.gain.value=strong?.9:.55;src.connect(g);g.connect(c.destination);src.start(t);
  var o=c.createOscillator(),og=c.createGain();o.type='sine';o.frequency.value=strong?1900:2800;og.gain.setValueAtTime(.0001,t);og.gain.exponentialRampToValueAtTime(strong?.12:.07,t+.002);og.gain.exponentialRampToValueAtTime(.0001,t+.03);o.connect(og);og.connect(c.destination);o.start(t);o.stop(t+.04);
 }catch(e){}}
function kWheel(host,items,start,onChange){
 var H=44,last=start,raf=0;host.className='kw-col';host.setAttribute('role','listbox');host.tabIndex=0;
 host.innerHTML='<div class="kw-pad"></div>'+items.map(function(t,i){return '<div class="kw-it" role="option" data-i="'+i+'">'+t+'</div>'}).join('')+'<div class="kw-pad"></div>';
 function mark(i){[].forEach.call(host.children,function(c,k){if(c.classList)c.classList.toggle('on',k-1===i)})}
 mark(start);host.scrollTop=start*H;
 ['pointerdown','touchstart','wheel','keydown'].forEach(function(ev){host.addEventListener(ev,function(){try{var AC=window.AudioContext||window.webkitAudioContext;if(AC){kwCtx=kwCtx||new AC();if(kwCtx.state==='suspended')kwCtx.resume()}}catch(e){}},{passive:true})});
 host.addEventListener('scroll',function(){cancelAnimationFrame(raf);raf=requestAnimationFrame(function(){var i=Math.max(0,Math.min(items.length-1,Math.round(host.scrollTop/H)));if(i!==last){last=i;kwClick(false);mark(i);if(onChange)onChange(i)}})},{passive:true});
 host.addEventListener('keydown',function(e){if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();var i=Math.max(0,Math.min(items.length-1,last+(e.key==='ArrowDown'?1:-1)));host.scrollTo({top:i*H,behavior:'smooth'})}});
 return {get:function(){return last},set:function(i){last=i;mark(i);host.scrollTop=i*H}};
}
var KW_MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
function kDateWheel(host,label,def,onChange){
 var yr=new Date().getFullYear(),years=[],days=[],d;for(d=yr;d>=1920;d--)years.push(String(d));for(d=1;d<=31;d++)days.push(String(d));
 host.innerHTML='<div class="kw-label">'+label+'</div><div class="kw-wrap"><div class="kw-band" aria-hidden="true"></div><div class="kw-cols"><div data-k="m" style="width:122px"></div><div data-k="d" style="width:64px"></div><div data-k="y" style="width:84px"></div></div></div>';
 var W={};function ch(){var m=W.m.get(),y=+years[W.y.get()],dim=new Date(y,m+1,0).getDate();if(W.d.get()+1>dim){W.d.set(dim-1);kwClick(true)}if(onChange)onChange({m:m,d:W.d.get()+1,y:y,text:KW_MONTHS[m]+' '+(W.d.get()+1)+', '+y})}
 W.m=kWheel(host.querySelector('[data-k=m]'),KW_MONTHS,def[0],ch);W.d=kWheel(host.querySelector('[data-k=d]'),days,def[1]-1,ch);W.y=kWheel(host.querySelector('[data-k=y]'),years,yr-def[2],ch);
 return {read:function(){var m=W.m.get(),dd=W.d.get()+1,y=+years[W.y.get()];return {m:m,d:dd,y:y,text:KW_MONTHS[m]+' '+dd+', '+y}}};
}
T.rewardsbiz=function(root){
 var st={bal:0,issued:0,out:0,members:128,log:[],who:'Lisa',joined:false},RED=20,bd=null,an=null;
 root.innerHTML='<div class="panel" id="rb-signup"><h3>Sign up</h3><p class="muted">A customer joins in a few taps. First name, last name, cell phone and email are required. A social media handle is optional. (Sample details are filled in so you can try it.)</p>'+
 '<div class="two-columns" style="gap:10px"><div><label for="rb-fn">First name <b aria-hidden="true">*</b></label><input id="rb-fn" autocomplete="given-name" value="Lisa" maxlength="30"></div><div><label for="rb-ln">Last name <b aria-hidden="true">*</b></label><input id="rb-ln" autocomplete="family-name" value="O&rsquo;Reilly" maxlength="30"></div></div>'+
 '<div class="two-columns" style="gap:10px"><div><label for="rb-ph">Cell phone <b aria-hidden="true">*</b></label><input id="rb-ph" type="tel" autocomplete="tel" value="(702) 555-0142" placeholder="(702) 555-0142"></div><div><label for="rb-em">Email <b aria-hidden="true">*</b></label><input id="rb-em" type="email" autocomplete="email" value="lisa@example.com" placeholder="lisa@example.com"></div></div>'+
 '<label for="rb-sh">Social media handle (optional)</label><div class="kw-social"><select id="rb-sk" aria-label="Which social media"><option>Instagram</option><option>TikTok</option><option>Facebook</option><option>X (Twitter)</option><option>LinkedIn</option><option>YouTube</option><option>Other</option></select><input id="rb-sh" placeholder="@yourname" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="60"></div>'+
 '<div class="action-row" style="margin-top:12px"><button class="outline" id="rb-bdbtn" type="button" aria-expanded="false">Add my birthday</button><button class="outline" id="rb-anbtn" type="button" aria-expanded="false">Add my anniversary</button></div>'+
 '<div class="kw-pair"><div id="rb-bd" hidden></div><div id="rb-an" hidden></div></div>'+
 '<div class="kw-consent"><label class="check"><input type="checkbox" id="rb-ct"> Yes, text me (reply STOP any time)</label><label class="check"><input type="checkbox" id="rb-ce"> Yes, email me</label></div>'+
 '<div class="action-row" style="margin-top:12px"><button class="primary" id="rb-join" type="button">Join</button></div><div id="rb-jmsg" class="muted" style="margin-top:10px" aria-live="polite"></div></div>'+
 '<div class="two-columns"><div class="panel"><h3>Your customer</h3><p class="muted"><span class="rb-who">Lisa</span> has a rewards wallet. No app, no password: just <span class="rb-who">Lisa</span>\'s own link.</p>'+
 '<div class="metric" style="margin:10px 0"><label><span class="rb-who">Lisa</span>\'s rewards</label><strong id="rb-bal">0</strong></div>'+
 '<label for="rb-appr">Receipt approval</label><select id="rb-appr"><option value="auto">Automatic (recommended): nothing for you to do</option><option value="manual">I check each receipt myself</option></select>'+
 '<label for="rb-rule">Your rule for earning</label><select id="rb-rule"><option value="spend">1 reward for every $1 spent, from a photo of the receipt</option><option value="visit">10 rewards for each visit</option></select>'+
 '<div id="rb-spendbox"><label for="rb-spend">Total on the receipt in the photo: <b>$<span id="rb-sv">42.80</span></b> <span class="muted">(we round up to the next whole dollar)</span></label><input id="rb-spend" type="range" min="10" max="100" step="0.01" value="42.8"></div>'+
 '<div class="action-row"><button class="primary" id="rb-earn" type="button"><span class="rb-who">Lisa</span> takes a photo of the receipt</button><button class="outline" id="rb-redeem" type="button"><span class="rb-who">Lisa</span> redeems an offer ('+RED+')</button></div>'+
 '<div id="rb-msg" class="muted" style="margin-top:12px" aria-live="polite">Press the button to see <span class="rb-who">Lisa</span> earn rewards.</div></div>'+
 '<div class="panel"><h3>Your dashboard</h3><p class="muted">What you see as the business.</p><div class="metrics two"><div class="metric"><label>Members</label><strong id="rb-m">128</strong></div><div class="metric"><label>Rewards issued</label><strong id="rb-i">0</strong></div><div class="metric"><label>Redeemed</label><strong id="rb-r">0</strong></div><div class="metric"><label>Outstanding</label><strong id="rb-o">0</strong></div></div><h3 style="margin-top:16px">Recent activity</h3><div id="rb-log" class="muted">Nothing yet.</div><p class="micro" style="margin-top:12px">Fictional sample data. Nothing is sent or stored.</p></div></div>';
 function names(){var f=q('#rb-fn',root).value.trim()||'Lisa';[].forEach.call(root.querySelectorAll('.rb-who'),function(n){n.textContent=f})}
 function toggle(btn,host,label,def,which){btn.onclick=function(){var open=host.hidden;host.hidden=!open;btn.setAttribute('aria-expanded',open);btn.textContent=open?'Remove my '+label:'Add my '+label;if(open&&!host.firstChild){var w=kDateWheel(host,label==='birthday'?'Birthday':'Anniversary',def,function(){});if(which==='b')bd=w;else an=w}if(!open){}}}
 toggle(q('#rb-bdbtn',root),q('#rb-bd',root),'birthday',[5,21,1987],'b');toggle(q('#rb-anbtn',root),q('#rb-an',root),'anniversary',[8,8,2019],'a');
 q('#rb-fn',root).oninput=names;
 q('#rb-join',root).onclick=function(){var f=q('#rb-fn',root).value.trim(),l=q('#rb-ln',root).value.trim(),m=q('#rb-jmsg',root);
  if(!f){m.textContent='Please enter a first name.';q('#rb-fn',root).focus();return}if(!l){m.textContent='Please enter a last name.';q('#rb-ln',root).focus();return}
  if(q('#rb-ph',root).value.replace(/\D/g,'').length<10){m.textContent='Please enter a cell phone number with the area code.';q('#rb-ph',root).focus();return}if(!/^[^ @]+@[^ @]+\.[^ @]+$/.test(q('#rb-em',root).value.trim())){m.textContent='Please enter an email address.';q('#rb-em',root).focus();return}
  var parts=[];if(!q('#rb-bd',root).hidden&&bd)parts.push('birthday '+bd.read().text);if(!q('#rb-an',root).hidden&&an)parts.push('anniversary '+an.read().text);
  var h=q('#rb-sh',root).value.trim();if(h)parts.push(q('#rb-sk',root).value+' '+h);
  var msg='Welcome, '+esc(f)+' '+esc(l)+'!'+(parts.length?' Saved: '+esc(parts.join(', '))+'.':'')+' ';
  msg+=(q('#rb-ct',root).checked||q('#rb-ce',root).checked)?'Messages only go where you said yes.':'No messages will be sent unless you say yes.';
  m.innerHTML='<b>'+msg+'</b><div style="margin-top:8px"><a href="/add-to-home.html?n='+encodeURIComponent(f)+'" style="font-weight:800">Save it to your phone (a quick guided walkthrough)</a></div>';if(!st.joined){st.joined=true;st.members+=1;st.log.push(['New member: '+f+' '+l,'+1']);kwClick(true)}names();draw()};
 function draw(){q('#rb-bal',root).textContent=st.bal;q('#rb-m',root).textContent=st.members;q('#rb-i',root).textContent=st.issued;q('#rb-r',root).textContent=st.out;q('#rb-o',root).textContent=st.issued-st.out;q('#rb-redeem',root).disabled=st.bal<RED;
  q('#rb-log',root).innerHTML=st.log.length?st.log.slice(-5).reverse().map(function(l){return '<div class="rowstat"><span>'+esc(l[0])+'</span><span>'+esc(l[1])+'</span></div>'}).join(''):'Nothing yet.'}
 function rule(){var sp=q('#rb-rule',root).value==='spend';q('#rb-spendbox',root).style.display=sp?'block':'none';q('#rb-earn',root).innerHTML=(sp?'<span class="rb-who">'+esc(q('#rb-fn',root).value.trim()||'Lisa')+'</span> takes a photo of the receipt':'<span class="rb-who">'+esc(q('#rb-fn',root).value.trim()||'Lisa')+'</span> checks in for a visit')}
 q('#rb-rule',root).onchange=rule;rule();
 q('#rb-spend',root).oninput=function(){q('#rb-sv',root).textContent=(+this.value).toFixed(2)};
 function grant(who,spend,n,tot){st.bal+=n;st.issued+=n;st.log.push([spend?'Receipt approved':'Visit checked in','+'+n]);
  q('#rb-msg',root).innerHTML='<b>'+esc(who)+' earned '+n+' rewards.</b> '+(spend?esc(who)+' took a photo of the receipt. The total'+(tot!=null?', $'+tot.toFixed(2)+',':'')+' was read from the photo'+(tot!=null&&tot!==n?' and rounded up to $'+n:'')+', and the rewards were added'+(q('#rb-appr',root).value==='auto'?' automatically.':' after you checked it.'):'The visit was checked in, then the rewards were added.');draw()}
 q('#rb-earn',root).onclick=function(){var who=q('#rb-fn',root).value.trim()||'Lisa',spend=q('#rb-rule',root).value==='spend',tot=spend?+q('#rb-spend',root).value:null,n=spend?Math.ceil(tot-1e-9):10;
  if(spend&&q('#rb-appr',root).value==='manual'){q('#rb-msg',root).innerHTML='<b>Receipt waiting for you.</b> The total read from the photo is $'+tot.toFixed(2)+', which rounds up to $'+n+'. Check it, then approve. <div class="action-row" style="margin-top:8px"><button class="primary" id="rb-ok" type="button">Approve receipt</button></div>';q('#rb-ok',root).onclick=function(){grant(who,true,n,tot)};return}
  grant(who,spend,n,tot)};
 q('#rb-redeem',root).onclick=function(){if(st.bal<RED)return;st.bal-=RED;st.out+=RED;var code=['K7','4M','92','QX','R8','3T'].sort(function(){return Math.random()-.5}).slice(0,3).join('');st.log.push(['Offer redeemed','-'+RED]);
  q('#rb-msg',root).innerHTML='<b>Offer redeemed.</b> Your team sees this code and checks it: <b style="letter-spacing:.12em">'+esc(code)+'</b>';draw()};
 draw();
};

/* ---------- 22 Private LLM Computer ---------- */
T.privatellm=function(root){
 /* Fictional sample data. Part 1 suggests a kind of setup from four answers (it is a conversation starter, not a quote or a recommendation for a real project). Part 2 is a private assistant that answers only from the documents a person may see. */
 var Q=[['What will it read?',['Everyday business documents','Sensitive records (customers, health, legal, financial)','Mostly public information']],
  ['How many people will use it?',['Just me or a few people','A team of up to about 25','More than 25']],
  ['Must it work without the internet?',['Yes, it must','No, internet is fine']],
  ['Who keeps it running?',['I or my IT person can','I would want it handled for me']]];
 var docs=[{t:'Employee handbook',acc:'Staff',x:'Staff get 10 paid days off per year after the first 90 days.'},{t:'Price list',acc:'Staff',x:'Standard cleaning visits are booked in 2-hour blocks.'},{t:'Payroll and salaries',acc:'Owner',x:'Salary bands are reviewed each January by the owner.'},{t:'Client contracts',acc:'Owner',x:'Contract terms are 12 months with 60 days notice to end.'}];
 function sel(i){return '<label for="pq'+i+'">'+esc(Q[i][0])+'</label><select id="pq'+i+'">'+Q[i][1].map(function(o,k){return '<option value="'+k+'">'+esc(o)+'</option>'}).join('')+'</select>'}
 root.innerHTML='<div class="panel" style="display:flex;gap:16px;align-items:center;flex-wrap:wrap"><svg viewBox="0 0 120 96" width="120" height="96" role="img" aria-label="A Key Technologies computer" style="flex:none"><rect x="8" y="6" width="104" height="64" rx="8" fill="#0f2a42" stroke="#00a8e1" stroke-width="3"/><rect x="16" y="14" width="88" height="48" rx="4" fill="#0a1824"/><circle cx="46" cy="38" r="7" fill="none" stroke="#f9d75c" stroke-width="3"/><path d="M53 38h26m-6 0v7m-8-7v5" stroke="#f9d75c" stroke-width="3" fill="none" stroke-linecap="round"/><rect x="50" y="70" width="20" height="12" fill="#00a8e1"/><rect x="34" y="82" width="52" height="6" rx="3" fill="#4cc3f1"/></svg><div style="flex:1;min-width:200px"><h3>Private LLM Computer</h3><p class="muted" style="margin:4px 0 0">We build a Key Technologies computer with a private LLM already installed and ship it to you, anywhere in the world. Your documents stay on the machine.</p></div></div>'+
 '<div class="panel" style="margin-top:16px"><h3>1. Find the setup that fits</h3><p class="muted">Answer four quick questions. This is a starting point for a conversation with made-up answers, not a quote.</p>'+sel(0)+sel(1)+sel(2)+sel(3)+'<div class="action-row"><button class="primary" id="ps" type="button">Show my setup</button></div><div id="po" style="margin-top:14px" class="muted" aria-live="polite">Pick your answers, then press the button.</div></div>'+
 '<div class="panel" style="margin-top:16px"><h3>2. Ask your private assistant</h3><p class="muted">Sign in as staff or as the owner and ask about a document.</p><label for="rl">Signed in as</label><select id="rl"><option>Staff member</option><option>Owner</option></select><label for="rq">Ask about</label><select id="rq">'+docs.map(function(d,i){return '<option value="'+i+'">'+esc(d.t)+'</option>'}).join('')+'</select><div class="action-row"><button class="primary" id="ra" type="button">Ask</button></div><div id="rr" style="margin-top:14px" class="muted">Pick who is signed in, pick a document and press Ask.</div></div>';
 function li(a){return '<ul style="margin:6px 0 0;padding-left:18px">'+a.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul>'}
 q('#ps',root).onclick=function(){
  var d=+q('#pq0',root).value,u=+q('#pq1',root).value,o=+q('#pq2',root).value,c=+q('#pq3',root).value,r;
  if(d===2&&o===1){r={t:'A managed public AI tool, with rules, may be enough',why:'If the information is mostly public and the internet is fine, you may not need your own AI. A well-chosen tool with clear rules for your team can be the simpler path.',takes:['Choose a tool and set the rules for what goes into it','Train the team on what not to paste','Review it once or twice a year'],watch:['Never paste private customer or health information into a public tool','You depend on the provider\'s terms and prices']}}
  else if(o===0||(d===1&&u===0)){r={t:'Your own AI on your own computer',why:'Sensitive records, a small team or no internet point to an AI that runs on equipment you own, so your documents are not sent to an outside AI service.',takes:['A computer with enough memory or graphics power for the model we choose together','We install it, load your documents and set who can see what','Updates and a person who keeps it running']
   ,watch:['Smaller open models can be less capable than the largest public ones','You are responsible for who can physically and online reach that computer','No per-use fee to an outside AI company, but equipment, power and upkeep are real costs']}}
  else{r={t:'A private AI environment set up for you',why:'A team, or sensitive records with more people involved, usually fits a private environment that is set up just for you instead of a shared account, with access by role.',takes:['A private space for your AI, chosen with you and written down','Your documents loaded, with access set by role','Management by us, or handover to you once it is configured'],watch:['Hosting has ongoing costs','Decide together where the data lives and who can reach it','Open models can be less capable than the largest public ones for some jobs']}}
  var care=c===1?'Because you would want it handled for you, we would keep it updated and running under a written agreement.':'Because you or your IT person can keep it running, we can set it up and hand it over.';
  q('#po',root).innerHTML='<div class="note" style="margin:0"><b>'+esc(r.t)+'</b><p style="margin-top:6px;color:var(--ink)">'+esc(r.why)+'</p><p class="micro" style="font-weight:700;margin:10px 0 0">What it takes</p>'+li(r.takes)+'<p class="micro" style="font-weight:700;margin:10px 0 0">What to know</p>'+li(r.watch)+'<p style="margin-top:10px">'+esc(care)+'</p><p class="micro" style="margin-top:8px">Sample guidance from made-up answers. Real choices are made with you after a free call, and put in writing.</p></div>'};
 q('#ra',root).onclick=function(){var d=docs[+q('#rq',root).value],role=q('#rl',root).value;q('#rr',root).innerHTML=(d.acc==='Owner'&&role!=='Owner')?'<div class="note" style="margin:0"><b>You do not have access to that document.</b><p style="margin-top:6px">The assistant does not reveal it, or even summarize it. Ask the owner for access.</p></div>':'<div class="note" style="margin:0"><b>Answer from "'+esc(d.t)+'"</b><p style="margin-top:6px;color:var(--ink)">'+esc(d.x)+'</p></div>'};
};


/* ---------- 23 Cybersecurity & Network Hardening ---------- */
T.hardening=function(root){
 var chk=[['Passwords','4 of 9 accounts reuse the same password','Urgent'],['Two-step sign-in','Not turned on for email or the bank','Urgent'],['Backups','Last tested restore: never','Needs fix'],['Software updates','Router firmware is 2 years old','Needs fix'],['Network exposure','Camera system reachable from the internet','Urgent'],['Former staff accounts','1 account for someone who left','Needs fix'],['Screen locks and devices','All laptops lock after 5 minutes','OK']];
 root.innerHTML='<div class="panel"><div class="panel-heading"><h3>Security check for a fictional office</h3><button class="primary" id="hr" type="button">Run the example check</button></div><div id="hl" class="muted">Press the button to run the check.</div></div><div class="metrics three" style="margin-top:14px"><div class="metric"><label>Urgent</label><strong id="h1">0</strong></div><div class="metric"><label>Needs fix</label><strong id="h2">0</strong></div><div class="metric"><label>OK</label><strong id="h3">0</strong></div></div><div id="hp"></div>';
 var timer;q('#hr',root).onclick=function(){clearInterval(timer);var box=q('#hl',root);box.innerHTML='';q('#hp',root).innerHTML='';['#h1','#h2','#h3'].forEach(function(s){q(s,root).textContent='0'});var i=0,c={Urgent:0,'Needs fix':0,OK:0};
  timer=setInterval(function(){if(i>=chk.length){clearInterval(timer);var order=chk.filter(function(x){return x[2]!=='OK'}).sort(function(a,b){return a[2]==='Urgent'?-1:b[2]==='Urgent'?1:0});q('#hp',root).innerHTML='<div class="panel" style="margin-top:14px"><h3>Fix plan, in order</h3><ol style="padding-left:20px;margin:8px 0">'+order.map(function(x){return '<li><b style="color:var(--ink)">'+esc(x[0])+'</b>: '+esc(x[1])+'</li>'}).join('')+'</ol><p class="micro">Example findings on a made-up office. A real pass checks your actual systems, with your permission, and explains each fix in plain language.</p></div>';return}
   var x=chk[i];c[x[2]]++;q('#h1',root).textContent=c.Urgent;q('#h2',root).textContent=c['Needs fix'];q('#h3',root).textContent=c.OK;var d=document.createElement('div');d.className='rowstat';d.innerHTML='<span><b style="color:var(--ink)">'+esc(x[0])+'</b><br><small>'+esc(x[1])+'</small></span><span>'+tag(x[2],x[2]==='Urgent'?'solid':x[2]==='OK'?'mute':'outline')+'</span>';box.appendChild(d);i++},500)}
};

/* ---------- 35 Free Website Audit (Shane, 2026-12-05) ---------- */
T.webaudit=function(root){
 var rows=[['Speed','Home page takes about 5 seconds to show on a phone','Needs fix'],['Accessibility','Several photos have no description for screen readers','Needs fix'],['Search visibility','Page titles repeat on 6 pages, so search engines cannot tell them apart','Needs fix'],['Known security weaknesses','The contact form software is two versions behind','Urgent'],['Phone view','Buttons and text are easy to read and tap','OK']];
 root.innerHTML='<div class="panel"><div class="panel-heading"><h3>Audit of a fictional bakery website</h3><button class="primary" id="wa" type="button">Show the example audit</button></div><div id="wl" class="muted">Press the button to see what an audit looks like.</div></div><div id="wp"></div>';
 q('#wa',root).onclick=function(){var box=q('#wl',root);box.className='';box.innerHTML=rows.map(function(x){return '<div class="rowstat"><span><b style="color:var(--ink)">'+esc(x[0])+'</b><br><small>'+esc(x[1])+'</small></span><span>'+tag(x[2],x[2]==='Urgent'?'solid':x[2]==='OK'?'mute':'outline')+'</span></div>'}).join('');
  q('#wp',root).innerHTML='<div class="panel" style="margin-top:14px"><h3>Where to start</h3><ol style="padding-left:20px;margin:8px 0"><li><b style="color:var(--ink)">Known security weaknesses</b>: update the contact form software</li><li><b style="color:var(--ink)">Speed</b>: shrink the large photos</li><li><b style="color:var(--ink)">Accessibility</b>: add a short description to each photo</li><li><b style="color:var(--ink)">Search visibility</b>: give each page its own title</li></ol><p class="micro">Example findings on a made-up website. In a real audit a person looks over your site and tells you what they find. Nothing is scanned automatically, so there is no instant grade.</p><p style="margin-top:12px"><a class="btn btn-primary" href="../../index.html#audit">Get my free website audit</a></p></div>'}
};

/* ---------- 00 Post-Quantum Security (Shane, 2026-12-03: offer it, make it number one, separate from the other security service) ---------- */
T.quantum=function(root){
 var items=[['Medical, legal or tax files',25],['Signed contracts and agreements',15],['Trade secrets and designs',20],['Customer records and ID documents',10],['Offsite backups',10],['Email archives',7],['Website logins and card payments (used once, then gone)',1]];
 var rows=items.map(function(t,i){return '<tr><td><label class="checkline" style="margin:0!important"><input type="checkbox" data-i="'+i+'" checked><span>'+esc(t[0])+'</span></label></td><td><input type="number" min="0" max="60" value="'+t[1]+'" data-y="'+i+'" style="width:84px" aria-label="Years that '+esc(t[0])+' must stay private"></td><td id="qv'+i+'"></td></tr>'}).join('');
 root.innerHTML='<div class="panel"><p class="muted" style="margin-bottom:10px">Tick what your business keeps and how many years it must stay private. The table sorts it into start now, plan this year, or keep an eye on. Every item is an example you can change.</p><div class="table-wrap"><table><thead><tr><th>What you keep</th><th>Years it must stay private</th><th>Priority</th></tr></thead><tbody>'+rows+'</tbody></table></div></div><div class="metrics three" style="margin-top:14px"><div class="metric"><label>Start now</label><strong id="qa">0</strong><small>10 years or more</small></div><div class="metric"><label>Plan this year</label><strong id="qb">0</strong><small>4 to 9 years</small></div><div class="metric"><label>Keep an eye on</label><strong id="qc">0</strong><small>under 4 years</small></div></div><p class="note" id="qn"></p>';
 function calc(){var a=0,b=0,c=0;items.forEach(function(t,i){var on=q('[data-i="'+i+'"]',root).checked,y=+q('[data-y="'+i+'"]',root).value||0,cell=q('#qv'+i,root);if(!on){cell.innerHTML='<span class="muted">-</span>';return}
  if(y>=10){a++;cell.innerHTML=tag('Start now','solid')}else if(y>=4){b++;cell.innerHTML=tag('Plan this year','outline')}else{c++;cell.innerHTML=tag('Keep an eye on','mute')}});
  q('#qa',root).textContent=a;q('#qb',root).textContent=b;q('#qc',root).textContent=c;
  q('#qn',root).innerHTML='<b>Rough idea only:</b> no quantum computer today can break the encryption protecting your data, and nobody knows exactly when one will. The worry is data that is recorded now and read later, so the longer something must stay private, the sooner it needs a plan. This is not a security audit.'}
 on(root,'input','input',calc);on(root,'input','change',calc);calc();
};

/* ---------- LVR Points ---------- */
T.points=function(root){
 var bal=21,hist=[],stick=null;
 root.innerHTML=kgCard('Alex Rivera (sample)',21,'pb')+'<div class="metrics three"><div class="metric"><label>1 reward equals</label><strong>$1</strong><small>toward food offers</small></div><div class="metric"><label>Smallest offer</label><strong>15</strong><small>rewards</small></div></div><div class="kp-tabs" role="group" aria-label="Rewards demo" style="margin-top:14px"><button class="nav active" data-pp="earn" type="button">Earn</button><button class="nav" data-pp="use" type="button">Use rewards</button></div><div id="pp-earn" class="panel"></div><div id="pp-use" class="panel" hidden></div><p class="note"><b>Demo only.</b> These are sample rewards at made-up restaurants. They have no cash value, can only be used for food at participating restaurants, and nothing here is saved or sent. The real program has its own terms. <a href="../../rewards.html">See Key Rewards</a>.</p><div id="phist"></div>';
 function setBal(){var pb=q('#pb',root);if(pb.textContent!==String(bal)){pb.textContent=bal;pb.classList.remove('pulse');void pb.offsetWidth;pb.classList.add('pulse')}if(stick)stick.set(bal);q('#phist',root).innerHTML=hist.length?'<div class="panel" style="margin-top:14px"><h3>Activity (this demo)</h3>'+hist.map(function(h){return '<div class="rowstat"><span>'+esc(h[0])+'</span><span>'+esc(h[1])+'</span></div>'}).join('')+'</div>':''}
 on(root,'[data-pp]','click',function(){var k=this.getAttribute('data-pp');qa('[data-pp]',root).forEach(function(b){b.classList.toggle('active',b===this)}.bind(this));['earn','use'].forEach(function(s){q('#pp-'+s,root).hidden=s!==k})});
 q('#pp-earn',root).innerHTML='<h3>Earn from a real meal</h3><p class="muted">Dine at a participating restaurant, send a photo of your receipt, and earn 1 reward per $1 once a person has checked it. We round up: $63.01 earns 64 rewards.</p><label for="pe1">Restaurant</label><select id="pe1"><option>Harbor Bistro (sample)</option><option>Desert Rose Cafe (sample)</option><option>Sunset Noodle House (sample)</option></select><label for="pe2">Receipt total ($)</label><input id="pe2" type="number" min="1" max="500" value="32"><div class="action-row"><button class="primary" id="pe3" type="button">Submit receipt</button></div><p id="pe4" class="success-text"></p>';
 q('#pe3',root).onclick=function(){var v=Math.ceil(+q('#pe2',root).value);if(!(v>0)){q('#pe4',root).textContent='Enter a receipt total.';return}bal+=v;hist.unshift(['Receipt at '+q('#pe1',root).value,'+'+v+' rewards']);q('#pe4',root).textContent='Receipt checked (sample). +'+v+' rewards.';setBal()};
 var offers=[['Appetizer on us at Harbor Bistro',15],['$20 toward dinner at Desert Rose Cafe',20],['Free dessert at Sunset Noodle House',15]];
 q('#pp-use',root).innerHTML='<h3>Use rewards at a restaurant</h3><p class="muted">Offers are set by each restaurant. Rewards are only for food at participating restaurants.</p><div id="pu"></div><div id="pc"></div>';
 function drawOffers(){q('#pu',root).innerHTML=offers.map(function(o,i){return '<div class="rowstat" style="align-items:center"><span><b style="color:var(--ink)">'+esc(o[0])+'</b><br><small>'+o[1]+' rewards</small></span><button class="'+(bal>=o[1]?'primary':'outline')+' small" data-o="'+i+'" type="button"'+(bal<o[1]?' disabled':'')+'>Use '+o[1]+' rewards</button></div>'}).join('');
  on(root,'[data-o]','click',function(){var o=offers[+this.getAttribute('data-o')];if(bal<o[1])return;bal-=o[1];var code='DEMO-'+Math.floor(1000+Math.random()*9000);hist.unshift([o[0],'-'+o[1]+' rewards']);q('#pc',root).innerHTML='<div class="note"><b>Show this to your server:</b> '+code+' (sample code, not valid anywhere)</div>';setBal();drawOffers()})}
 drawOffers();var ob=setBal;setBal=function(){ob();drawOffers()};
 var stick=kgStick(root,q('.kgw',root),function(){return bal});
 setBal();
};
/* ---------- 00 Business Dashboards & Suites ---------- */
T.dashboards=function(root){
 // Every business, number and name below is made up. The numbers are generated in the browser from a fixed seed.
 var IND={
  restaurant:{label:'Restaurant',biz:'Harbor Table',sub:'Fictional seafood restaurant',hours:[11,22],src:['Square','Clover','Toast','Otter','Reservations','Review sites','Phone calls'],
   m:[['Net sales','money',4200,'sum'],['Checks','int',140,'sum'],['Average check','avg',0,'avg'],['Labor cost','pct',29,'avgdown'],['Comps and voids','pct',1.6,'avgdown'],['Online orders','pct',24,'avg']],
   topTitle:'Most ordered',top:[['Fish tacos',31],['Harbor burger',24],['Lobster roll',17],['Caesar salad',15],['Chowder bowl',13]],
   alerts:[['Watch','Friday labor is running above your 30% target.'],['Reply','3 new reviews are waiting for an answer.'],['Idea','Tuesday lunch is your quietest slot. A lunch special could fill it.'],['Good','Online orders are up this week.']]},
  dental:{label:'Dental',biz:'Willow Dental',sub:'Fictional dental practice',hours:[8,17],src:['Practice software','Scheduling','Phone calls','Review sites','Recall lists'],
   m:[['Production','money',6800,'sum'],['Appointments','int',26,'sum'],['New patients','int',3,'sum'],['No-show rate','pct',6,'avgdown'],['Chair use','pct',82,'avg'],['Open slots, next 7 days','int',9,'avgdown']],
   topTitle:'Top procedures',top:[['Cleanings',34],['Exams and X-rays',26],['Fillings',18],['Crowns',12],['Whitening',10]],
   alerts:[['Watch','No-shows are highest on Monday mornings.'],['Reply','2 review replies are waiting for approval.'],['Idea','14 patients are due for a recall reminder.'],['Good','Chair use is above last week.']]},
  medical:{label:'Medical',biz:'Lakeside Family Medicine',sub:'Fictional family practice',hours:[8,17],src:['Practice software','Scheduling','Phone and text','Patient messages','Review sites'],
   m:[['Visits','int',62,'sum'],['New patients','int',4,'sum'],['Collections','money',11800,'sum'],['Average wait','min',14,'avgdown'],['No-show rate','pct',7,'avgdown'],['Messages waiting','int',6,'avgdown']],
   topTitle:'Top visit types',top:[['Annual physical',28],['Follow-up',24],['Sick visit',22],['Lab review',14],['Vaccination',12]],
   alerts:[['Watch','Wednesday waits are running longer than the rest of the week.'],['Reply','6 patient messages need a staff reply today.'],['Idea','Send reminders earlier for Monday appointments.'],['Good','New patients are up this week.']]},
  law:{label:'Law firm',biz:'Hart and Vale Law',sub:'Fictional law firm',hours:[8,18],src:['Intake forms','Phone and text','Calendar','Case software','Review sites'],
   m:[['New inquiries','int',9,'sum'],['Consultations booked','int',5,'sum'],['Retainers signed','int',2,'sum'],['Average reply time','min',22,'avgdown'],['After-hours calls missed','int',3,'sumdown'],['Open pipeline','money',48000,'avg']],
   topTitle:'Inquiries by practice area',top:[['Family law',30],['Estate planning',24],['Personal injury',20],['Business',16],['Immigration',10]],
   alerts:[['Watch','3 after-hours calls came in with no answer.'],['Reply','4 new inquiries have not had a first reply.'],['Idea','Follow up with the 6 consultations that have not signed.'],['Good','Reply time is faster than last week.']]},
  chiro:{label:'Chiropractic',biz:'Summit Chiropractic',sub:'Fictional chiropractic office',hours:[8,18],src:['Practice software','Scheduling','Phone and text','Review sites','Care-plan tracker'],
   m:[['Visits','int',45,'sum'],['New patients','int',4,'sum'],['Revenue','money',4800,'sum'],['Care plans completed','pct',68,'avg'],['Cancellations','pct',8,'avgdown'],['New reviews','int',3,'sum']],
   topTitle:'Top services',top:[['Adjustments',42],['Exams',20],['Therapy',16],['Massage',13],['Rehab',9]],
   alerts:[['Watch','Care-plan completion dipped on Fridays.'],['Reply','2 new reviews are waiting for a reply.'],['Idea','8 patients stopped mid-plan. A check-in message could bring them back.'],['Good','New patients are up this week.']]},
  specialist:{label:'Specialist',biz:'Cedar Specialty Clinic',sub:'Fictional specialty clinic',hours:[8,17],src:['Referral inbox','Scheduling','Practice software','Phone and fax-to-email','Review sites'],
   m:[['Referrals received','int',12,'sum'],['Consults held','int',9,'sum'],['Procedures scheduled','int',6,'sum'],['Referral reply time','min',38,'avgdown'],['Revenue','money',14500,'sum'],['No-show rate','pct',5,'avgdown']],
   topTitle:'Top referring offices',top:[['North Valley Primary Care',28],['Eastside Family Clinic',22],['Canyon Pediatrics',18],['Desert Internal Medicine',17],['Walk-in referrals',15]],
   alerts:[['Watch','5 referrals have not been answered in 24 hours.'],['Reply','2 referring offices are waiting on records.'],['Idea','Thank the top referring office with a short summary of outcomes.'],['Good','Procedures scheduled are up this week.']]}
 };
 var ORDER=['restaurant','dental','medical','law','chiro','specialist'],RANGES=[['1','Today'],['7','7 days'],['30','30 days']];
 var cur=ORDER[0],range='7';
 try{var p=new URLSearchParams(location.search).get('i');if(p&&IND[p])cur=p}catch(e){}
 function rng(seed){var a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
 function seedOf(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
 var DOW=[0.78,0.9,0.92,0.98,1.12,1.18,1.0];
 function series(k){ // 60 days, oldest first
  var d=IND[k],r=rng(seedOf(k)),out=[],i,j;
  for(j=0;j<d.m.length;j++){var m=d.m[j],a=[];for(i=0;i<60;i++){var dow=(i+3)%7,v=m[2]*(0.82+0.36*r())*(m[1]==='pct'||m[1]==='min'?1:DOW[dow])*(1+i*0.0015);if(m[1]==='pct')v=Math.min(v,m[2]>=60?96:99);a.push(m[1]==='int'?Math.max(0,Math.round(v)):v)}out.push(a)}
  return out}
 function agg(a,from,to,mode){var s=0,n=to-from;for(var i=from;i<to;i++)s+=a[i];return(mode==='sum'||mode==='sumdown')?s:s/n}
 function money(n,dec){return '$'+n.toLocaleString('en-US',{maximumFractionDigits:dec||0,minimumFractionDigits:dec||0})}
 function fmt(type,v){return type==='money'?money(v):type==='pct'?(Math.round(v*10)/10)+'%':type==='min'?Math.round(v)+' min':type==='avg'?money(v,2):Math.round(v).toLocaleString('en-US')}
 function delta(cur,prev,down){if(!prev)return '';var p=(cur-prev)/prev*100,good=down?p<=0:p>=0;return '<span class="kd-d '+(good?'ok':'bad')+'">'+(p>=0?'&#9650; ':'&#9660; ')+Math.abs(Math.round(p*10)/10)+'%</span>'}
 root.innerHTML='<style>'+
  '.kd-bar{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 14px}.kd-bar button{min-height:44px;padding:0 15px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink-dim);font:inherit;font-weight:700;font-size:14.5px;cursor:pointer}.kd-bar button[aria-pressed=true]{background:var(--key-blue);border-color:var(--key-blue);color:#0b1220}'+
  '.kd-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;margin:0 0 12px}.kd-head h3{margin:0;font-size:22px}.kd-head p{margin:2px 0 0;color:var(--ink-dim);font-size:14px}'+
  '.kd-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:0 0 14px}.kd-k{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:13px 14px}.kd-k b{display:block;font-size:12.5px;letter-spacing:.06em;text-transform:uppercase;color:var(--ink-dim)}.kd-k strong{display:block;font-size:26px;line-height:1.15;margin:4px 0}.kd-d{font-size:13px;font-weight:700}.kd-d.ok{color:#4cc3f1}.kd-d.bad{color:#ffb84d}.kd-k small{color:var(--ink-dim);font-size:12px}'+
  '@media(max-width:600px){.kd-kpis{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.kd-k{padding:10px 11px}.kd-k strong{font-size:21px}.kd-k b{font-size:11px}}'+
  '.kd-grid{display:grid;grid-template-columns:1.4fr 1fr;gap:14px;align-items:start}@media(max-width:860px){.kd-grid{grid-template-columns:1fr}}'+
  '.kd-chart{width:100%;height:150px;display:block}.kd-leg{display:flex;justify-content:space-between;font-size:12px;color:var(--ink-dim);margin-top:4px}'+
  '.kd-row{display:flex;justify-content:space-between;gap:10px;padding:8px 0;border-bottom:1px solid var(--line);font-size:14.5px}.kd-row:last-child{border:0}.kd-bt{height:5px;background:#17212c;border-radius:4px;margin-top:4px}.kd-bt i{display:block;height:5px;border-radius:4px;background:var(--key-blue)}'+
  '.kd-al{display:flex;gap:10px;align-items:flex-start;padding:9px 0;border-bottom:1px solid var(--line);font-size:14.5px}.kd-al:last-child{border:0}.kd-t{flex:none;font-size:11.5px;font-weight:800;letter-spacing:.05em;text-transform:uppercase;border-radius:12px;padding:2px 9px;border:1px solid var(--line);color:var(--ink-dim)}.kd-t.Watch{color:#ffb84d;border-color:#ffb84d}.kd-t.Good{color:#4cc3f1;border-color:#4cc3f1}.kd-t.Reply{color:#7cc6ff;border-color:#7cc6ff}.kd-t.Idea{color:#d6b3ff;border-color:#d6b3ff}'+
  '.kd-src{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 0}.kd-src span{font-size:13px;border:1px solid var(--line);border-radius:12px;padding:5px 12px;color:var(--ink)}'+
  '</style>'+
  '<div class="kd-bar" role="group" aria-label="Choose a business type">'+ORDER.map(function(k){return '<button type="button" data-i="'+k+'" aria-pressed="'+(k===cur)+'">'+esc(IND[k].label)+'</button>'}).join('')+'</div>'+
  '<div class="panel"><div class="kd-head"><div><h3 id="kdName"></h3><p id="kdSub"></p></div><div class="kd-bar" role="group" aria-label="Time range" style="margin:0">'+RANGES.map(function(r){return '<button type="button" data-r="'+r[0]+'" aria-pressed="'+(r[0]===range)+'">'+r[1]+'</button>'}).join('')+'</div></div>'+
  '<div class="kd-kpis" id="kdK"></div>'+
  '<div class="kd-grid"><div><div class="panel" style="margin:0"><div class="panel-heading"><h3 id="kdCt">Trend</h3>'+tag('Made-up numbers','outline')+'</div><div id="kdChart"></div><div class="kd-leg" id="kdLeg"></div></div></div>'+
  '<div class="panel" style="margin:0"><h3 id="kdTt">Top</h3><div id="kdTop"></div></div></div>'+
  '<div class="kd-grid" style="margin-top:14px"><div class="panel" style="margin:0"><h3>What needs attention</h3><div id="kdAl"></div></div>'+
  '<div class="panel" style="margin:0"><h3>Where the numbers come from</h3><p class="muted" style="margin:6px 0 0;font-size:14px">Examples of systems a dashboard like this can be built around. Real connections are set up with you and depend on the systems you use.</p><div class="kd-src" id="kdSrc"></div></div></div></div>';
 function draw(){
  var d=IND[cur],S=series(cur),days=+range,N=days,end=60,i,j;
  q('#kdName',root).textContent=d.biz;q('#kdSub',root).textContent=d.sub+'. Every number is made up.';
  // sales (or the main money line) per day
  var main=0;for(j=0;j<d.m.length;j++){if(d.m[j][1]==='money'){main=j;break}}if(d.m[0][1]!=='money')main=0;
  var kp='';
  d.m.forEach(function(m,j){
   var a=S[j],type=m[1],mode=m[3],v,pv;
   if(type==='avg'){var sa=S[0],ca=S[1];v=agg(sa,end-N,end,'sum')/Math.max(1,agg(ca,end-N,end,'sum'));pv=agg(sa,end-2*N,end-N,'sum')/Math.max(1,agg(ca,end-2*N,end-N,'sum'))}
   else{v=agg(a,end-N,end,mode);pv=agg(a,end-2*N,end-N,mode)}
   var down=/down/.test(mode);
   kp+='<div class="kd-k"><b>'+esc(m[0])+'</b><strong>'+fmt(type,v)+'</strong>'+delta(v,pv,down)+' <small>vs prior</small></div>'});
  q('#kdK',root).innerHTML=kp;
  // chart: hourly for Today, daily otherwise
  var vals=[],labels=[],mt=d.m[main];
  if(N===1){var h0=d.hours[0],h1=d.hours[1],r2=rng(seedOf(cur+'h')),total=S[main][59],w=[],tw=0;
   for(i=h0;i<h1;i++){var peak=(cur==='restaurant')?(i===12||i===13||i===19||i===20?1.9:(i>=18?1.3:0.8)):(i===9||i===10||i===14?1.5:0.9);var x=peak*(0.7+0.6*r2());w.push(x);tw+=x}
   w.forEach(function(x,k){vals.push(total*x/tw)});labels=[h0+':00',h1+':00'];q('#kdCt',root).textContent=(mt[1]==='money'?mt[0]:mt[0])+' by hour, today'}
  else{for(i=end-N;i<end;i++)vals.push(S[main][i]);labels=[N+' days ago','today'];q('#kdCt',root).textContent=mt[0]+' by day'}
  var mx=Math.max.apply(null,vals.concat([1])),W=1000,H=150,bw=W/vals.length,bars=vals.map(function(v,k){var h=Math.round(v/mx*(H-6));return '<rect x="'+(k*bw+2)+'" y="'+(H-h)+'" width="'+Math.max(2,bw-4)+'" height="'+h+'" rx="3" fill="#00a8e1"><title>'+fmt(mt[1],v)+'</title></rect>'}).join('');
  q('#kdChart',root).innerHTML='<svg class="kd-chart" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" role="img" aria-label="'+esc(mt[0])+' chart, highest '+fmt(mt[1],mx)+'">'+bars+'</svg>';
  q('#kdLeg',root).innerHTML='<span>'+esc(labels[0])+'</span><span>highest '+fmt(mt[1],mx)+'</span><span>'+esc(labels[1])+'</span>';
  q('#kdTt',root).textContent=d.topTitle;
  var tot=0;d.top.forEach(function(t){tot+=t[1]});
  q('#kdTop',root).innerHTML=d.top.map(function(t){return '<div class="kd-row"><div style="flex:1"><span>'+esc(t[0])+'</span><div class="kd-bt"><i style="width:'+Math.round(t[1]/tot*100*2.2)+'%"></i></div></div><b>'+Math.round(t[1]/tot*100)+'%</b></div>'}).join('');
  q('#kdAl',root).innerHTML=d.alerts.map(function(a){return '<div class="kd-al"><span class="kd-t '+a[0]+'">'+a[0]+'</span><span>'+esc(a[1])+'</span></div>'}).join('');
  q('#kdSrc',root).innerHTML=d.src.map(function(s){return '<span>'+esc(s)+'</span>'}).join('');
  qa('[data-i]',root).forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-i')===cur?'true':'false')});
  qa('[data-r]',root).forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-r')===range?'true':'false')});
 }
 on(root,'[data-i]','click',function(){cur=this.getAttribute('data-i');draw()});
 on(root,'[data-r]','click',function(){range=this.getAttribute('data-r');draw()});
 draw();
};

/* ---------- Key Rewards events (equal split of a pool among the guests who are really there) ---------- */
T.krevents=function(root){
 var st={pool:2000,cap:25,scanned:200,fake:10,closed:false};
 function split(pool,cap,n){n=Math.floor(n);if(n<1)return {share:0,issued:0,left:pool};var s=Math.min(Math.floor(pool/n),cap);return {share:s,issued:s*n,left:pool-s*n}}
 root.innerHTML='<div class="two-columns"><div class="panel"><div class="panel-heading"><h3>Harbor Table guest night</h3>'+tag('Fictional restaurant','outline')+'</div>'+
 '<label for="kp">Rewards the restaurant puts up (the pool): <b id="kpv"></b></label><input id="kp" type="range" min="200" max="5000" step="100">'+
 '<label for="kc">Most one person can get: <b id="kcv"></b></label><input id="kc" type="range" min="5" max="100" step="5">'+
 '<label for="ks">Guests who scan the QR code: <b id="ksv"></b></label><input id="ks" type="range" min="0" max="500" step="10">'+
 '<label for="kf">Scans staff reject (not really there): <b id="kfv"></b></label><input id="kf" type="range" min="0" max="40" step="5">'+
 '<div class="action-row"><button class="primary" id="kclose" type="button"></button></div><p class="micro" style="margin-top:8px">Fictional data. Nothing is issued, sent or paid.</p></div>'+
 '<div class="panel"><div class="panel-heading"><h3 id="kh"></h3><span class="tag" id="kst"></span></div><div id="kres"></div></div></div>'+
 '<div class="panel" style="margin-top:16px"><div class="panel-heading"><h3>What a guest sees</h3>'+tag('Member view','outline')+'</div><div id="kmember"></div></div>';
 function draw(){
  var appr=Math.round(st.scanned*(1-st.fake/100)),r=split(st.pool,st.cap,appr),rej=st.scanned-appr;
  q('#kpv',root).textContent=st.pool.toLocaleString();q('#kcv',root).textContent=st.cap;q('#ksv',root).textContent=st.scanned;q('#kfv',root).textContent=st.fake+'%';
  q('#kh',root).textContent=st.closed?'Event closed':'If the event closed now';q('#kst',root).textContent=st.closed?'Rewards issued':'Open';
  q('#kclose',root).textContent=st.closed?'Reopen the demo':'Close event and issue';
  q('#kres',root).innerHTML='<div class="rowstat"><span>Scanned</span><span>'+st.scanned+'</span></div><div class="rowstat"><span>Rejected by staff</span><span>'+rej+'</span></div><div class="rowstat"><span>Approved guests</span><span><b>'+appr+'</b></span></div>'+
   '<div class="rowstat"><span>Each approved guest gets</span><span><b>'+r.share+'</b></span></div><div class="rowstat"><span>Rewards issued</span><span>'+r.issued.toLocaleString()+'</span></div><div class="rowstat"><span>Never issued (left in the pool)</span><span>'+r.left.toLocaleString()+'</span></div>'+
   '<p class="micro" style="margin-top:10px">The share is the pool divided by approved guests, rounded down, and never more than the cap. The restaurant or venue agrees the pool in advance through its deal, so the most it could be asked to honor is the rewards issued.</p>';
  var pct=Math.min(100,Math.round(r.share/15*100));
  q('#kmember',root).innerHTML=appr<1?'<p class="muted">Nobody was approved, so nothing was issued.</p>':'<div class="business-preview" style="margin-top:0"><div class="symbol">&#9733;</div><div><strong>'+(st.closed?'You received '+r.share+' Key Rewards':'You will receive '+r.share+' Key Rewards if the event closed now')+'</strong><small>Every use is at least 15 rewards, and rewards never expire. '+(r.share>=15?'You can use these now.':'Keep collecting; '+r.share+' of 15 toward your first offer.')+'</small></div></div><div style="height:10px;background:var(--line,#304256);border-radius:6px;overflow:hidden;margin-top:10px"><div style="height:10px;width:'+pct+'%;background:#4cc3f1"></div></div><p class="micro" style="margin-top:8px">Rewards can only be used for free food at participating restaurants. No cash value.</p>';
 }
 [['kp','pool'],['kc','cap'],['ks','scanned'],['kf','fake']].forEach(function(x){var el=q('#'+x[0],root);el.value=st[x[1]];el.oninput=function(){st[x[1]]=+this.value;if(st.cap>st.pool)st.cap=st.pool;draw()}});
 q('#kclose',root).onclick=function(){st.closed=!st.closed;draw();say(st.closed?'Demo: event closed, shares issued (nothing real)':'Demo reopened')};
 draw();
};


})();
