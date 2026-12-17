/* ---- GIFT CARDS (demo). Cards live in the shared owner store on this device. A live restaurant needs a payment page (a new outside host, Shane's OK first) and server-side checks of every code. No card number is ever typed into our pages. */
var GCC={{json:giftCards}};
var GC=(function(){
 var K='{{storage.owner}}',AL='ABCDEFGHJKMNPQRSTUVWXYZ23456789',LK=K+'_gclock';
 function ld(){try{var o=JSON.parse(localStorage.getItem(K)||'null');if(o&&o.receipts)return o}catch(e){}return{members:{},receipts:[],settings:{auto:false}}}
 function sv(o){try{localStorage.setItem(K,JSON.stringify(o))}catch(e){}}
 function usd(c){return '$'+(c/100).toFixed(2)}
 function code(){var a=new Uint8Array(8),s='';crypto.getRandomValues(a);for(var i=0;i<8;i++)s+=AL.charAt(a[i]%AL.length);return GCC.prefix+'-'+s.slice(0,4)+'-'+s.slice(4)}
 function norm(c){c=String(c||'').toUpperCase().replace(/[^A-Z0-9]/g,'');var p=GCC.prefix;if(c.indexOf(p)===0)c=c.slice(p.length);return c.length===8?p+'-'+c.slice(0,4)+'-'+c.slice(4):''}
 function all(){var o=ld();return (o.giftcards||[]).slice()}
 function make(dollars,opt){opt=opt||{};var o=ld();o.giftcards=o.giftcards||[];var paid=Math.round(dollars*100),bonus=opt.bonusPct?Math.round(paid*opt.bonusPct/100):0,c=code();while(o.giftcards.some(function(x){return x.code===c}))c=code();
  var card={code:c,paid:paid,bonus:bonus,cents:paid+bonus,by:opt.by||'',byName:opt.byName||'',src:opt.src||'guest',forName:opt.forName||'',at:Date.now(),status:opt.used?'used':'active'};if(opt.used){card.usedAt=card.at;card.usedBy=opt.by||''}o.giftcards.push(card);sv(o);return card}
 function lock(){try{return +localStorage.getItem(LK)||0}catch(e){return 0}}
 function redeem(raw,who){var now=Date.now();if(lock()>now)return{ok:false,why:'locked'};var c=norm(raw),o=ld(),card=null;(o.giftcards||[]).forEach(function(x){if(x.code===c)card=x});
  if(!card){try{var n=(+localStorage.getItem(LK+'n')||0)+1;if(n>=5){localStorage.setItem(LK,String(now+5*60000));n=0}localStorage.setItem(LK+'n',String(n))}catch(e){}return{ok:false,why:'bad'}}
  if(card.status==='used')return{ok:false,why:'used'};if(card.status==='void')return{ok:false,why:'void'};
  card.status='used';card.usedAt=now;card.usedBy=who||'';sv(o);try{localStorage.setItem(LK+'n','0')}catch(e){}return{ok:true,cents:card.cents,card:card}}
 function setStatus(c,st){var o=ld();(o.giftcards||[]).forEach(function(x){if(x.code===c&&x.status!=='used')x.status=st});sv(o)}
 function css(){if(document.getElementById('gcPrintCss'))return;var s=document.createElement('style');s.id='gcPrintCss';s.textContent='#gcPrint{display:none}@media print{body>*:not(#gcPrint){display:none!important}#gcPrint{display:block!important;position:static;padding:24px;background:#fff}#gcPrint .gcard{box-shadow:none}}.gcard{max-width:420px;margin:0 auto;padding:20px 18px;border:4px solid #0b3d1f;border-radius:16px;background:linear-gradient(135deg,#0f5d34,#0b3d1f);color:#e2f0e6;text-align:center;font-family:Lato,system-ui,sans-serif}.gcard small{display:block;font:800 12px/1.2 Lato,system-ui,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#9be3da}.gcard b{display:block;margin:6px 0;font:900 22px/1.2 Lato,system-ui,sans-serif}.gcard .gv{font:900 46px/1.1 Lato,system-ui,sans-serif}.gcard .gk{margin:10px 0 4px;padding:10px 6px;border:2px dashed #8fbfa0;border-radius:10px;font:900 24px/1.2 Lato,system-ui,sans-serif;letter-spacing:.08em;word-break:break-all}.gcard p{margin:6px 0 0;font:700 13px/1.35 Lato,system-ui,sans-serif;color:#cfe3d3}';document.head.appendChild(s)}
 function cardEl(card){var d=document.createElement('div');d.className='gcard';function a(t,c,x){var e=document.createElement(t);if(c)e.className=c;e.textContent=x;d.appendChild(e);return e}a('small','', {{json:name}}+' gift card');a('div','gv',usd(card.cents));a('div','gk',card.code);a('p','',card.forName?'For '+card.forName:'Credit toward your bill.');a('p','','No cash value. '+GCC.expiryLine+' Lost cards cannot be replaced.');return d}
 function print(card){css();var w=document.getElementById('gcPrint');if(!w){w=document.createElement('div');w.id='gcPrint';document.body.appendChild(w)}w.textContent='';w.appendChild(cardEl(card));try{window.print()}catch(e){}}
 css();
 return{all:all,make:make,redeem:redeem,setStatus:setStatus,norm:norm,usd:usd,cardEl:cardEl,print:print,locked:function(){return lock()>Date.now()}}
})();
