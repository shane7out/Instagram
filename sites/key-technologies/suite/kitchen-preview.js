(function(){'use strict';
var SAMPLES=[
{who:"Lisa O'Reilly",type:'Pickup',items:[{q:1,n:'16 inch Classic Pepperoni Pizza'},{q:1,n:'1 lb Wings',m:'Buffalo sauce, extra crispy'}],memo:'Allergy: no sesame'},
{who:'Dave M.',type:'Table 12',items:[{q:2,n:'Roast Beef on Weck',m:'Au jus on the side'},{q:1,n:'10 Finger Basket'}],memo:''},
{who:'Priya S.',type:'Pickup',items:[{q:1,n:'12 inch Hawaiian Pizza'},{q:1,n:'Caesar Salad',m:'Dressing on the side'}],memo:'Please cut in squares'}];
var no=1042,orders=[
{no:1040,who:'Tom R.',type:'Table 4',st:'making',mins:9,items:[{q:3,n:'Pub Style Fish Fry'}],memo:''},
{no:1041,who:'Ana G.',type:'Pickup',st:'new',mins:12,items:[{q:1,n:'2 lbs Wings',m:'Half mild, half hot'}],memo:''},
{no:1039,who:'Jake P.',type:'Pickup',st:'ready',mins:16,items:[{q:1,n:'12 inch Meat Lovers Pizza'}],memo:''}];
var idx=0,last=null;
function $(i){return document.getElementById(i)}function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function clock(m){var d=new Date(Date.now()-m*6e4);return d.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',timeZone:'America/Los_Angeles'})}
function itemsUL(o){var ul=el('ul');o.items.forEach(function(i){var li=el('li');var q=el('i',null,i.q+' \u00d7');li.appendChild(q);li.appendChild(document.createTextNode(i.n));if(i.m)li.appendChild(el('small',null,i.m));ul.appendChild(li)});return ul}
function ticket(o){var t=el('div','tk'+(o.st==='new'&&o.mins>=10?' wait':''));var tp=el('div','top');tp.appendChild(el('span','no','#'+o.no));tp.appendChild(el('span','meta',o.type+' \u00b7 '+clock(o.mins)+' \u00b7 '+(o.mins<1?'just now':o.mins+' min ago')));t.appendChild(tp);t.appendChild(el('div','who',o.who));t.appendChild(itemsUL(o));if(o.memo)t.appendChild(el('div','memo',o.memo));
 var lab=o.st==='new'?'Start making':o.st==='making'?'Ready':'Picked up';var b=el('button','go',lab);b.type='button';b.addEventListener('click',function(){if(o.st==='new')o.st='making';else if(o.st==='making')o.st='ready';else orders.splice(orders.indexOf(o),1);render()});t.appendChild(b);return t}
function lanes(){var L=$('lanes');L.textContent='';[['new','New'],['making','Being made'],['ready','Ready']].forEach(function(x){var ln=el('div','lane'),h=el('h3');var a=el('span',null,x[1]),n=orders.filter(function(o){return o.st===x[0]}).length;h.appendChild(a);h.appendChild(el('span',null,String(n)));ln.appendChild(h);orders.filter(function(o){return o.st===x[0]}).sort(function(a,b){return b.mins-a.mins}).forEach(function(o){ln.appendChild(ticket(o))});L.appendChild(ln)})}
function phone(){var o=last||orders.filter(function(x){return x.st==='new'})[0]||orders[0];var A=$('alert'),C=$('card');A.textContent='';C.textContent='';if(!o)return;
 var n=el('div','note');n.appendChild(el('small',null,'Johnny Mac\u2019s \u00b7 now'));n.appendChild(el('b',null,'New order #'+o.no));n.appendChild(el('span',null,o.type+' \u00b7 '+o.items.reduce(function(s,i){return s+i.q},0)+' items \u00b7 '+o.who));A.appendChild(n);
 var t=ticket(o);t.classList.remove('wait');C.appendChild(t);var p=el('div','fine',o.type==='Pickup'?'Pickup order. The guest can get a text when it is ready.':'Table order. Bring it to the table.');C.appendChild(p)}
function paper(){var o=last||orders[0];var P=$('paper');P.textContent='';if(!o)return;var d=el('div','paper');function ln(t,c){var x=el('div',c||'',t);d.appendChild(x)}ln('Johnny Mac\u2019s');ln(o.type,'big');ln('Order #'+o.no+' \u00b7 '+clock(o.mins));ln(o.who);d.appendChild(el('hr'));o.items.forEach(function(i){ln(i.q+' x '+i.n,'it');if(i.m)ln('   '+i.m)});if(o.memo){d.appendChild(el('hr'));ln('NOTE: '+o.memo)}d.appendChild(el('hr'));ln('Sample ticket');P.appendChild(d)}
function render(){lanes();phone();paper()}
$('send').addEventListener('click',function(){var s=SAMPLES[idx++%SAMPLES.length];last={no:no++,who:s.who,type:s.type,st:'new',mins:0,items:s.items,memo:s.memo};orders.push(last);render();$('lanes').scrollIntoView({behavior:'smooth',block:'start'})});
render();
})();
