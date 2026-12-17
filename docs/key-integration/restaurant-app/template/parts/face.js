 /* FACE SIGN-IN. The phone checks the face with its own feature (a passkey with "user verification": Face ID on iPhone, face or fingerprint unlock on Android). The app never receives an image or scan of a face: it only receives "yes, it is the person who set this up" from the phone. Demo: the saved member is restored on this phone. A live restaurant also keeps the passkey's public key on the server and checks the signature there (see README). */
 (function(){
  var FKEY=KEY+'_face',NKEY=KEY+'_facenudge',ok=false,btn=$('faceBtn'),card=$('faceCard');
  function rnd(n){var a=new Uint8Array(n);crypto.getRandomValues(a);return a}
  function b64(buf){var s='',a=new Uint8Array(buf);for(var i=0;i<a.length;i++)s+=String.fromCharCode(a[i]);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
  function unb64(s){s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';var r=atob(s),a=new Uint8Array(r.length);for(var i=0;i<r.length;i++)a[i]=r.charCodeAt(i);return a.buffer}
  function load(){try{return JSON.parse(localStorage.getItem(FKEY)||'null')}catch(e){return null}}
  function put(o){try{if(o)localStorage.setItem(FKEY,JSON.stringify(o));else localStorage.removeItem(FKEY)}catch(e){}}
  function msg(t){var m=$('lmsg');if(m)m.textContent=t}
  FACESNAP=function(){var f=load();if(f&&S.on){f.snap=JSON.parse(JSON.stringify(S));put(f)}};
  FACEPAINT=function(){var f=load(),nd=$('faceNudge'),dis=false;try{dis=localStorage.getItem(NKEY)==='1'}catch(e){}if(nd)nd.classList.toggle('hide',!(ok&&S.on&&!f&&!dis));if(btn&&$('faceBox'))$('faceBox').classList.toggle('hide',!(ok&&f&&!S.on));if(card){card.classList.toggle('hide',!(ok&&S.on));var on=!!f;$('faceTxt').textContent=on?'Face sign-in is on for this phone. You can turn it off any time.':'Open the app with a look, instead of waiting for an email link. Your phone checks your face. We never see it.';$('faceOn').textContent=on?'Turn off face sign-in':'Turn on face sign-in'}};
  function enable(){if(!ok||!S.on)return;var uid=rnd(16);
   navigator.credentials.create({publicKey:{challenge:rnd(32),rp:{name:{{json:name}},id:location.hostname},user:{id:uid,name:(S.em||S.ph||S.name||'member'),displayName:S.name||'Member'},pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required',residentKey:'preferred'},timeout:60000,attestation:'none'}}).then(function(c){
    var pk=null;try{pk=c.response.getPublicKey?b64(c.response.getPublicKey()):null}catch(e){}
    put({id:b64(c.rawId),pk:pk,at:Date.now(),snap:JSON.parse(JSON.stringify(S))});FACEPAINT();toast('Face sign-in is on')}).catch(function(){toast('Face sign-in was not turned on')})}
  function disable(){put(null);FACEPAINT();toast('Face sign-in is off')}
  function signIn(){var f=load();if(!ok||!f)return;msg('');
   navigator.credentials.get({publicKey:{challenge:rnd(32),allowCredentials:[{type:'public-key',id:unb64(f.id),transports:['internal']}],userVerification:'required',timeout:60000,rpId:location.hostname}}).then(function(){
    var snap=f.snap;if(!snap||typeof snap.pts!=='number'){msg('Please sign in with your email this one time.');return}
    S=fresh();for(var k in snap)S[k]=snap[k];S.on=true;save();paint();showTab('menu');window.scrollTo(0,0)}).catch(function(){msg('The face check did not work. You can try again, or sign in with your email.')})}
  if(btn)btn.addEventListener('click',signIn);
  if($('faceNudgeOn'))$('faceNudgeOn').addEventListener('click',enable);if($('faceNudgeNo'))$('faceNudgeNo').addEventListener('click',function(){try{localStorage.setItem(NKEY,'1')}catch(e){}FACEPAINT()});
  if(card)$('faceOn').addEventListener('click',function(){if(load())disable();else enable()});
  try{if(window.PublicKeyCredential&&PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable)PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable().then(function(v){ok=!!v;FACEPAINT()}).catch(function(){})}catch(e){}
  FACEPAINT();
 })();
