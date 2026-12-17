 /* QUICK SIGN-IN: face (optional) or a 6-digit PIN (optional), saved on this phone only. The PIN is stored as a salted hash, 5 wrong tries lock it for 5 minutes. FACE SIGN-IN. The phone checks the face with its own feature (a passkey with "user verification": Face ID on iPhone, face or fingerprint unlock on Android). The app never receives an image or scan of a face: it only receives "yes, it is the person who set this up" from the phone. Demo: the saved member is restored on this phone. A live restaurant also keeps the passkey's public key on the server and checks the signature there (see README). */
 (function(){
  var FKEY=KEY+'_face',NKEY=KEY+'_facenudge',ok=false,btn=$('faceBtn'),card=$('faceCard');
  function rnd(n){var a=new Uint8Array(n);crypto.getRandomValues(a);return a}
  function b64(buf){var s='',a=new Uint8Array(buf);for(var i=0;i<a.length;i++)s+=String.fromCharCode(a[i]);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
  function unb64(s){s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';var r=atob(s),a=new Uint8Array(r.length);for(var i=0;i<r.length;i++)a[i]=r.charCodeAt(i);return a.buffer}
  function load(){try{return JSON.parse(localStorage.getItem(FKEY)||'null')}catch(e){return null}}
  function put(o){try{if(o)localStorage.setItem(FKEY,JSON.stringify(o));else localStorage.removeItem(FKEY)}catch(e){}}
  function msg(t){var m=$('lmsg');if(m)m.textContent=t}
  FACESNAP=function(){var f=load();if(f&&S.on){f.snap=JSON.parse(JSON.stringify(S));put(f)}};
  FACEPAINT=function(){var f=load(),nd=$('faceNudge'),dis=false;try{dis=localStorage.getItem(NKEY)==='1'}catch(e){}var hasFace=!!(f&&f.id),hasPin=!!(f&&f.pin);
   if(nd){nd.classList.toggle('hide',!(S.on&&!f&&!dis));var nb=$('faceNudgeOn');if(nb)nb.classList.toggle('hide',!ok)}
   if($('faceBox'))$('faceBox').classList.toggle('hide',!(f&&!S.on&&((ok&&hasFace)||hasPin)));if(btn)btn.classList.toggle('hide',!(ok&&hasFace));if($('pinBox'))$('pinBox').classList.toggle('hide',!hasPin);if($('faceNote'))$('faceNote').classList.toggle('hide',!(ok&&hasFace));
   if(card){card.classList.toggle('hide',!S.on);$('faceTxt').textContent=(hasFace||hasPin)?'Quick sign-in is on for this phone'+(hasFace&&hasPin?' (face and PIN)':hasFace?' (face)':' (PIN)')+'. You can turn it off any time.':'Open the app with your face or a 6-digit PIN, instead of waiting for an email link. Both are optional. Your phone checks your face and we never see it.';
    $('faceOn').classList.toggle('hide',!ok);$('faceOn').textContent=hasFace?'Turn off face sign-in':'Turn on face sign-in';$('pinOn').textContent=hasPin?'Remove my PIN':'Set a 6-digit PIN'}};
  function sha(s){return crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)).then(function(b){return Array.prototype.map.call(new Uint8Array(b),function(x){return ('0'+x.toString(16)).slice(-2)}).join('')})}
  function showPinSet(on){var ps=$('pinSet');if(ps){ps.classList.toggle('hide',!on);if(on){$('pinA').value='';$('pinB').value='';$('pinMsg').textContent='';$('pinA').focus()}}}
  function savePin(){var a=$('pinA').value,b=$('pinB').value,m=$('pinMsg');if(!/^\d{6}$/.test(a)){m.textContent='The PIN must be 6 numbers.';return}if(a!==b){m.textContent='The two PINs are not the same.';return}
   var salt=Array.prototype.map.call(rnd(8),function(x){return ('0'+x.toString(16)).slice(-2)}).join('');sha(salt+a).then(function(h){var f=load()||{at:Date.now()};f.pin={s:salt,h:h};f.fails=0;f.lockUntil=0;f.snap=JSON.parse(JSON.stringify(S));put(f);showPinSet(false);FACEPAINT();toast('PIN is on')})}
  function removePin(){var f=load();if(!f)return;delete f.pin;if(f.id)put(f);else put(null);FACEPAINT();toast('PIN is off')}
  function pinIn(){var f=load(),v=$('pinIn').value;msg('');if(!f||!f.pin)return;if(f.lockUntil&&f.lockUntil>Date.now()){msg('Too many tries. Please wait a few minutes, or sign in with your email.');return}
   sha(f.pin.s+v).then(function(h){var g=load();if(g.pin.h===h){g.fails=0;g.lockUntil=0;put(g);$('pinIn').value='';restore(g)}else{g.fails=(g.fails||0)+1;if(g.fails>=5){g.lockUntil=Date.now()+5*60000;g.fails=0}put(g);msg('That PIN is not right.')}})}
  function restore(f){var snap=f.snap;if(!snap||typeof snap.pts!=='number'){msg('Please sign in with your email this one time.');return}S=fresh();for(var k in snap)S[k]=snap[k];S.on=true;save();paint();showTab('menu');window.scrollTo(0,0)}
  function enable(){if(!ok||!S.on)return;var uid=rnd(16);
   navigator.credentials.create({publicKey:{challenge:rnd(32),rp:{name:{{json:name}},id:location.hostname},user:{id:uid,name:(S.em||S.ph||S.name||'member'),displayName:S.name||'Member'},pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required',residentKey:'preferred'},timeout:60000,attestation:'none'}}).then(function(c){
    var pk=null;try{pk=c.response.getPublicKey?b64(c.response.getPublicKey()):null}catch(e){}
    var ex=load()||{};ex.id=b64(c.rawId);ex.pk=pk;ex.at=Date.now();ex.snap=JSON.parse(JSON.stringify(S));put(ex);FACEPAINT();toast('Face sign-in is on')}).catch(function(){toast('Face sign-in was not turned on')})}
  function disable(){var f=load();if(f&&f.pin){delete f.id;delete f.pk;put(f)}else put(null);FACEPAINT();toast('Face sign-in is off')}
  function signIn(){var f=load();if(!ok||!f||!f.id)return;msg('');
   navigator.credentials.get({publicKey:{challenge:rnd(32),allowCredentials:[{type:'public-key',id:unb64(f.id),transports:['internal']}],userVerification:'required',timeout:60000,rpId:location.hostname}}).then(function(){
    restore(f)}).catch(function(){msg('The face check did not work. You can try again, or sign in with your email.')})}
  if(btn)btn.addEventListener('click',signIn);if($('pinGo'))$('pinGo').addEventListener('click',pinIn);if($('pinIn'))$('pinIn').addEventListener('keydown',function(e){if(e.key==='Enter')pinIn()});if($('pinOn'))$('pinOn').addEventListener('click',function(){if((load()||{}).pin)removePin();else showPinSet(true)});if($('pinSave'))$('pinSave').addEventListener('click',savePin);if($('pinNudgeOn'))$('pinNudgeOn').addEventListener('click',function(){try{localStorage.setItem(NKEY,'1')}catch(e){}FACEPAINT();showTab('rw');window.scrollTo(0,0);showPinSet(true)});
  if($('faceNudgeOn'))$('faceNudgeOn').addEventListener('click',enable);if($('faceNudgeNo'))$('faceNudgeNo').addEventListener('click',function(){try{localStorage.setItem(NKEY,'1')}catch(e){}FACEPAINT()});
  if(card)$('faceOn').addEventListener('click',function(){if(load())disable();else enable()});
  try{if(window.PublicKeyCredential&&PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable)PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable().then(function(v){ok=!!v;FACEPAINT()}).catch(function(){})}catch(e){}
  FACEPAINT();
 })();
