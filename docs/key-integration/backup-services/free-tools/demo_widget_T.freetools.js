/* ---------- 32 Free Website Tools & Lead Generators: a small free tool on your own site, with consent built in ---------- */
T.freetools=function(root){
 /* Fictional example. Runs in the browser; nothing is sent, saved or emailed. The word lists are short samples, not a full spam filter. */
 var HYPE=['guaranteed','guarantee','100%','risk-free','miracle','act now','limited time','best ever','free money','no obligation','once in a lifetime','double your'];
 var SPAM=['free','winner','urgent','act now','click here','buy now','cash','prize','congratulations','100% free','no cost','risk-free','guarantee','earn money','make money','limited time','order now','dear friend'];
 root.innerHTML='<p class="micro" style="margin:0 0 12px">Fictional example for a marketing agency. It runs in your browser; nothing is sent or saved.</p>'+
 '<div class="two-columns"><div class="panel"><div class="panel-heading"><h3>1. A free tool on the site</h3>'+tag('Fictional','outline')+'</div>'+
 '<label for="fk">Pick a tool</label><select id="fk"><option value="ad">Ad headline checker</option><option value="spam">Email spam-word checker</option></select>'+
 '<label for="ft" id="ftl">Paste a headline</label><textarea id="ft" rows="4" maxlength="600"></textarea>'+
 '<div class="action-row"><button class="primary" id="fcg" type="button">Check it (demo)</button></div></div>'+
 '<div class="panel"><h3>2. The visitor sees a useful answer first</h3><div id="fr" class="muted">Run the check to see the result.</div></div></div>'+
 '<div class="panel" id="fl" style="margin-top:14px" hidden><h3>3. Then an honest offer</h3><p class="micro">The full report is optional. We ask clearly and only with permission.</p>'+
 '<label for="fe">Email for the full report</label><input id="fe" type="email" placeholder="you@example.com" autocomplete="off">'+
 '<label style="display:flex;gap:8px;align-items:flex-start;margin-top:8px"><input id="fo" type="checkbox" style="margin-top:4px"><span class="micro" style="margin:0">Yes, email me the report and occasional tips from this business. I can unsubscribe any time.</span></label>'+
 '<div class="action-row"><button class="primary" id="fs" type="button">Send me the report (demo)</button></div><p class="micro" id="fm" role="status"></p></div>'+
 '<div class="panel" style="margin-top:14px"><h3>4. What the owner sees</h3><div id="fd" class="muted">No leads yet.</div></div>'+
 '<div class="panel" style="margin-top:14px"><h3>Built in, every time</h3><ul style="margin:8px 0 0;padding-left:18px"><li>One small job the tool does well, and the answer shown before anything is asked</li><li>A plain permission box, never pre-ticked, with the date and wording kept on file</li><li>Only the information the tool needs, stored in your own account</li><li>A privacy line, an unsubscribe link and your rules for email and text</li><li>Tested on phones and with a screen reader, and watched after it goes live</li></ul>'+
 '<p class="micro" style="margin-top:10px">A free tool brings customers only when it solves a real problem and people can find it. We make no promise about results.</p></div>';
 var fk=q('#fk',root),ft=q('#ft',root),leads=[];
 var sample={ad:'Get Guaranteed Results Now!!! Best Ever Plumbing Deals',spam:'Dear friend, congratulations! You are a winner. Click here for a free prize. Act now, this is a limited time offer.'};
 function setKind(){var k=fk.value;q('#ftl',root).textContent=k==='ad'?'Paste a headline':'Paste your email text';ft.value=sample[k];q('#fr',root).innerHTML='<span class="muted">Run the check to see the result.</span>';q('#fl',root).hidden=true}
 fk.onchange=setKind;setKind();
 function found(txt,list){var t=txt.toLowerCase();return list.filter(function(w){return t.indexOf(w)>-1})}
 function row(ok,txt){return '<div class="rowstat"><span>'+esc(txt)+'</span><span>'+(ok?'Looks fine':'Fix this')+'</span></div>'}
 q('#fcg',root).onclick=function(){var txt=ft.value.trim(),k=fk.value;if(!txt){q('#fr',root).innerHTML='<p class="micro">Paste some text first.</p>';return}
  var h='',issues=0;
  if(k==='ad'){var n=txt.length,hype=found(txt,HYPE),ex=(txt.match(/!/g)||[]).length,letters=txt.replace(/[^A-Za-z]/g,''),caps=letters.length?letters.replace(/[^A-Z]/g,'').length/letters.length:0;
   var a=n>=15&&n<=70,b=hype.length===0,c=ex<=1,d=caps<0.4;issues=[a,b,c,d].filter(function(x){return !x}).length;
   h+=row(a,'Length: '+n+' characters (aim for 15 to 70)')+row(b,hype.length?'Big promises: '+hype.join(', ')+'. Say what you really do instead.':'No big promises or hype words')+row(c,ex+' exclamation mark'+(ex===1?'':'s')+' (one is plenty)')+row(d,'Capital letters: '+Math.round(caps*100)+'% (keep it under 40%)');
  }else{var sp=found(txt,SPAM),hasU=/unsubscribe|opt.?out/i.test(txt),hasA=/\d+\s+\w+\s+(st|street|ave|avenue|rd|road|blvd|drive|dr)\b/i.test(txt);
   issues=sp.length+(hasU?0:1)+(hasA?0:1);
   h+=row(sp.length===0,sp.length?'Words that often trip spam filters: '+sp.join(', '):'No common spam words found')+row(hasU,hasU?'An unsubscribe line is there':'No unsubscribe line. Commercial email needs a clear way to opt out.')+row(hasA,hasA?'A postal address is there':'No postal address. Commercial email in the US needs a real one.');
  }
  var score=Math.max(20,100-issues*18);
  q('#fr',root).innerHTML='<p style="margin:0 0 8px"><b>Score: '+score+' out of 100</b> '+tag(issues?'Some things to fix':'Ready to use',issues?'warn':'ok')+'</p>'+h+'<p class="micro" style="margin-top:8px">A short sample checker, not a full filter. It gives the visitor a useful answer before asking for anything.</p>';
  q('#fl',root).hidden=false;q('#fm',root).textContent='';
 };
 q('#fs',root).onclick=function(){var e=q('#fe',root).value.trim(),ok=q('#fo',root).checked,m=q('#fm',root);
  if(!/^\S+@\S+\.\S+$/.test(e)){m.textContent='Please enter a valid email.';return}
  if(!ok){m.textContent='Please tick the box so we have your permission. We never send without it.';return}
  leads.unshift({e:e.replace(/^(.).*(@.*)$/,'$1***$2'),t:fk.value==='ad'?'Ad headline checker':'Spam-word checker'});
  m.textContent='Thank you. (Demo: nothing was sent or saved.)';q('#fe',root).value='';q('#fo',root).checked=false;
  q('#fd',root).innerHTML=leads.map(function(l){return '<div class="rowstat"><span>'+esc(l.e)+' used the '+esc(l.t)+'</span><span>Permission on file</span></div>'}).join('');say('Lead added (demo)')};
};

