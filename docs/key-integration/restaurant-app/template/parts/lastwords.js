/* Shane 2026-12-26: "everything should end a sentence with at least 3 or 4 words ... it looks funny with just 1 word". The last words of each text block are joined with non-breaking spaces so a line never ends with one or two words. Runs again whenever the page draws new text. */
(function(){var SEL='p,.muted,.sub,label,small,h3,h4,.stat span,.fine,.empty,.dh,.rn';
function fix(n){if(n.children.length)return;var t=n.textContent;if(!t||t.length<28||/[\n]/.test(t))return;var w=t.split(' ');if(w.length<6)return;var k=w.length>=10?4:3;while(k>3&&w.slice(-k).join(' ').length>28)k--;if(w.slice(-k).join(' ').length>34)return;var nt=w.slice(0,-k).join(' ')+' '+w.slice(-k).join('\u00a0');if(nt!==t)n.textContent=nt}
var st=document.createElement('style');st.textContent='p,.muted,.sub,label,small,h3,h4,.fine{overflow-wrap:break-word}';document.head.appendChild(st);
function all(){[].forEach.call(document.querySelectorAll(SEL),fix)}
var q=0;function soon(){if(q)return;q=requestAnimationFrame(function(){q=0;all()})}
function start(){all();try{new MutationObserver(soon).observe(document.body,{childList:true,subtree:true,characterData:true})}catch(e){}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start()})();
