#!/usr/bin/env python3
"""Builds sites/key-technologies/email-signature.html (2026-12-05, Shane: nice replies, a picture of himself, salutations, professional).
Private owner helper (noindex, not in the sitemap, no email address on it). Uses the standard page shell of certification.html. Run from the repo root."""
import json
ROOT='sites/key-technologies/'
src=open(ROOT+'certification.html',encoding='utf-8').read()
head=src[:src.index('<main id="main" class="wrap kp-main">')]
tail=src[src.index('<footer>'):]
head=head.replace('Certification: Learn, Test, Get Certified | KeyTechnologies.si','Email signature and replies | KeyTechnologies.si').replace('certification.html','email-signature.html')
import re
head=re.sub(r'<meta name="description" content="[^"]*">','<meta name="description" content="Private helper: a professional email signature with a photo, and ready-to-send reply templates.">',head,count=1)
head=head.replace('<meta name="theme-color"','<meta name="robots" content="noindex,nofollow"><meta name="theme-color"',1)
head=re.sub(r'<script type="application/ld\+json">.*?</script>\s*','',head,flags=re.S)
head=re.sub(r'<link rel="canonical"[^>]*>','',head)
head=re.sub(r'<meta property="og:[^>]*>','',head)
TEMPL=[
 ("Thanks for reaching out","Someone filled in a form on the site",
  "Hi {first},\n\nThank you for reaching out to Key Technologies. I read your note, and I would be glad to learn more about your business and where these AI/SI tools could help. These are tools, and the first step is simply a friendly conversation.\n\nYou can pick a time that works for you here: https://keytechnologies.si/book.html\n\nIf you would rather reply with a few details first, that works too.\n\nWarm regards,"),
 ("Booking a call","They asked for a call",
  "Hi {first},\n\nThanks for your interest. I would love to set up a short call. You can choose a day and time here: https://keytechnologies.si/book.html\n\nBefore we talk, it helps to know what you would most like to improve: faster replies, fewer missed calls, better security, or something else.\n\nLooking forward to it,"),
 ("Gentle follow-up","No answer yet, about 3 days later",
  "Hi {first},\n\nJust a gentle check-in on my earlier note. If a free, no-pressure look at how your business runs today would be helpful, I would be happy to share a couple of ideas. And if now is not the right time, that is completely okay.\n\nBest regards,"),
 ("After our call","Next steps, no prices in writing",
  "Hi {first},\n\nThank you for your time today. It was great learning about your business. As discussed, here is what I heard you want to focus on, and what we can look at next. I will keep it simple and tell you plainly what is possible, and what is not. We promise no particular results, and a person checks anything that matters.\n\nTell me if I missed anything, and we will go from there.\n\nWarm regards,"),
 ("Payment and financing","They ask how payment works",
  "Hi {first},\n\nGood question. Payment is due up front, with no exceptions. Financing might be an option, so please contact us first and we will go over the details with you directly.\n\nHappy to answer anything else.\n\nBest regards,"),
 ("Security check-up","They asked about security",
  "Hi {first},\n\nSecurity is where we start. We help you find the gaps before someone else does, only on systems you own or approve in writing, and a person reviews every finding. No system is perfectly secure, and we do not promise results, but a clear, ranked list is a good first step.\n\nIf you would like to talk it through: https://keytechnologies.si/book.html\n\nBest regards,"),
 ("Application received","Someone applied on the hiring page",
  "Hi {first},\n\nThank you for applying to Key Technologies. We read every application. If we see a fit, I will reach out. Applying does not guarantee a position, and I will always be honest with you about what we have.\n\nWarm regards,"),
 ("Not a fit right now","Polite close",
  "Hi {first},\n\nThank you for your time and for considering Key Technologies. It sounds like the timing is not right, and that is completely fine. If anything changes, you are always welcome to reach out.\n\nWishing you and your business all the best,"),
]
SIG_FULL='''<table cellpadding="0" cellspacing="0" border="0" style="border:0;background:none;min-width:340px;font-family:Arial,Helvetica,sans-serif;color:#10202c;font-size:14px;line-height:1.45"><tr><td style="padding:0 16px 0 0;vertical-align:top;border:0;background:none;color:#10202c"><img src="https://keytechnologies.si/images/shane-signature-240.jpg" width="96" height="96" alt="Shane Christensen" style="display:block;border-radius:12px;border:0"></td><td style="border:0;border-left:3px solid #00a8e1;padding:0 0 0 16px;vertical-align:top;background:none;color:#10202c"><div style="font-size:19px;font-weight:bold;color:#0b3a55">Shane Christensen</div><div style="color:#46657a">Founder, Key Technologies</div><div style="margin:8px 0 6px"><img src="https://keytechnologies.si/brand/key-gold-120.png" width="34" height="17" alt="" style="vertical-align:middle;border:0"> <span style="font-weight:bold;letter-spacing:.04em;color:#0b3a55;vertical-align:middle">KEYTECHNOLOGIES<span style="color:#1aa0d6">.SI</span></span></div><div style="color:#10202c">Las Vegas, Nevada</div><div style="color:#10202c"><a href="https://keytechnologies.si" style="color:#1aa0d6;text-decoration:none">keytechnologies.si</a> &nbsp;|&nbsp; <a href="https://keytechnologies.si/book.html" style="color:#1aa0d6;text-decoration:none">Book a free call</a></div><div style="font-size:12px;color:#7a8b97;margin-top:8px">AI/SI tools to help your business grow and stay secure.</div></td></tr></table>'''
SIG_SHORT='''<div style="font-family:Arial,Helvetica,sans-serif;color:#10202c;font-size:14px;line-height:1.45;border-left:3px solid #00a8e1;padding-left:12px"><b style="color:#0b3a55">Shane Christensen</b><br>Key Technologies, Las Vegas, Nevada<br><a href="https://keytechnologies.si" style="color:#1aa0d6;text-decoration:none">keytechnologies.si</a></div>'''
body='''<main id="main" class="wrap kp-main">
<nav class="kp-switch" aria-label="Email helper"><span class="lbl">Email</span><a href="index.html">Home</a><a href="#sig">Signature</a><a href="#replies">Replies</a></nav>
<section class="page active" style="display:block;padding-top:6px">
<div class="hero"><span class="eyebrow">Private helper</span><h1 style="margin-top:10px">Professional email replies</h1><p>A signature with your photo, and ready-to-send replies with a greeting and a warm closing. Tap Copy, then paste into your email.</p></div>
<style>.es-card{border:1px solid var(--line,#2b3a48);border-radius:12px;background:rgba(0,168,225,.06);padding:14px 16px;margin:12px 0}.es-card h3{margin:0 0 2px;font-size:1.05em}.es-card small{display:block;color:var(--ink-dim);margin:0 0 8px}.es-card pre{white-space:pre-wrap;word-wrap:break-word;font:inherit;font-size:.95em;line-height:1.5;margin:0 0 10px;color:var(--ink)}.es-prev{background:#fff;border-radius:12px;padding:16px;margin:10px 0;overflow:auto}</style>
<div class="sectionhead" id="sig" style="margin-top:26px"><div><span class="eyebrow">Signature</span><h2>With your photo</h2></div></div>
<div class="es-prev" id="sigFull">'''+SIG_FULL+'''</div>
<div class="action-row"><button class="primary" type="button" id="cpFull">Copy signature</button></div>
<p class="small muted">Then paste it in your email app: in Gmail, Settings, See all settings, Signature. In Apple Mail, Settings, Signatures. The photo loads from keytechnologies.si.</p>
<div class="es-prev" id="sigShort" style="margin-top:18px">'''+SIG_SHORT+'''</div>
<div class="action-row"><button class="outline" type="button" id="cpShort">Copy the short signature (for quick replies)</button></div>
<div class="sectionhead" id="replies" style="margin-top:30px"><div><span class="eyebrow">Replies</span><h2>Ready to send</h2></div></div>
<div class="field" style="max-width:360px"><label for="esFirst">Their first name</label><input id="esFirst" type="text" maxlength="40" placeholder="Jamie" autocomplete="off"></div>
<div id="tpls"></div>
<p class="small muted">These are starting points. Read each one and make it yours before you send. No prices go in writing.</p>
</section>
</main>
<script>(function(){
var T='''+json.dumps(TEMPL)+''';
var first=document.getElementById("esFirst"),box=document.getElementById("tpls");
function nm(){return first.value.trim()||"there"}
function toast(b,t){var o=b.textContent;b.textContent=t;setTimeout(function(){b.textContent=o},1600)}
function copyText(t,b){if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(function(){toast(b,"Copied")},function(){fb(t,b)})}else fb(t,b)}
function fb(t,b){var a=document.createElement("textarea");a.value=t;a.style.position="fixed";a.style.opacity="0";document.body.appendChild(a);a.select();try{document.execCommand("copy");toast(b,"Copied")}catch(e){toast(b,"Press and hold to copy")}a.remove()}
function copyHtml(id,b){var el=document.getElementById(id),h=el.innerHTML;
 if(window.ClipboardItem&&navigator.clipboard&&navigator.clipboard.write){navigator.clipboard.write([new ClipboardItem({"text/html":new Blob([h],{type:"text/html"}),"text/plain":new Blob([el.innerText],{type:"text/plain"})})]).then(function(){toast(b,"Copied")},function(){sel(el,b)})}else sel(el,b)}
function sel(el,b){var r=document.createRange();r.selectNodeContents(el);var s=getSelection();s.removeAllRanges();s.addRange(r);try{document.execCommand("copy");toast(b,"Copied")}catch(e){toast(b,"Selected: tap Copy")}}
document.getElementById("cpFull").onclick=function(){copyHtml("sigFull",this)};
document.getElementById("cpShort").onclick=function(){copyHtml("sigShort",this)};
function draw(){box.innerHTML="";T.forEach(function(t){var d=document.createElement("div");d.className="es-card";var h=document.createElement("h3");h.textContent=t[0];var s=document.createElement("small");s.textContent=t[1];var p=document.createElement("pre");p.textContent=t[2].replace(/\\{first\\}/g,nm())+"\\nShane";var b=document.createElement("button");b.type="button";b.className="outline";b.textContent="Copy reply";b.onclick=function(){copyText(p.textContent,b)};d.appendChild(h);d.appendChild(s);d.appendChild(p);d.appendChild(b);box.appendChild(d)})}
first.addEventListener("input",draw);draw();
})();</script>
'''
open(ROOT+'email-signature.html','w',encoding='utf-8').write(head+body+tail)
print('ok')
