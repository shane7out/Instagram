
 /* THE SHOW, guest side: a scrolling feed. Guests see the restaurant's own videos and the team clips a manager chose to show. */
 (function(){
  var opener=null;
  function open(){opener=document.activeElement;var B=$('shB');B.textContent='';B.appendChild(el('p','shintro','{{js:show.intro}}'));var box=el('div');box.id='shFeed';B.appendChild(box);$('sh').classList.remove('hide');document.body.style.overflow='hidden';SHW.feed(box,'guest',null,'{{js:show.emptyGuest}}');var t=$('shT');t.setAttribute('tabindex','-1');t.focus()}
  function close(){SHW.stop();$('sh').classList.add('hide');document.body.style.overflow='';if(opener&&opener.focus){try{opener.focus()}catch(e){}}}
  $('shOpen').addEventListener('click',open);$('shX').addEventListener('click',close);document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!$('sh').classList.contains('hide'))close()});SHOPEN=open;
  var sl=$('shLink');if(sl)sl.addEventListener('click',open);
 })();
