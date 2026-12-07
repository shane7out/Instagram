#!/usr/bin/env python3
"""Builds hiring.html and mindset.html (2026-12-04) from the standard page shell of certification.html (same header, menu, footer).
Run from the repo root. It only writes those two pages; it never touches other pages."""
import re
ROOT = 'sites/key-technologies/'
src = open(ROOT + 'certification.html', encoding='utf-8').read()
head = src[:src.index('<main id="main" class="wrap kp-main">')]
tail = src[src.index('<footer>'):]

def mkhead(h, title, desc, fname, name):
    h = h.replace('Certification: Learn, Test, Get Certified | KeyTechnologies.si', title)
    h = h.replace('Finish a Key Technologies course, pass the test, and get a certificate of completion. Try the practice test now. Not accredited, no job or result promised.', desc)
    h = h.replace('certification.html', fname).replace('Key Technologies Certification', name)
    h = h.replace('https://keytechnologies.si/og-education-v3.jpg', 'https://keytechnologies.si/og-image-6.png')
    return h

STYLE = '''<style>
.hm-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr));gap:12px;margin-top:16px}
.hm-grid div{border:1px solid var(--line,#2b3a48);border-radius:12px;background:rgba(0,168,225,.06);padding:14px 16px}
.hm-grid b{display:block;font-size:1.1em;color:#4cc3f1;margin-bottom:4px}
.hm-note{margin:22px 0 0;border:1px solid var(--line,#2b3a48);border-radius:12px;background:rgba(0,168,225,.06);padding:14px 16px}
.rs-opts{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:6px 0 8px}
.rs-opts label{display:flex;align-items:center;justify-content:center;text-align:center;min-height:56px;padding:10px 12px;border:1px solid var(--key-blue,#00a8e1);border-radius:12px;background:rgba(0,168,225,.10);font-weight:700;cursor:pointer}
.rs-opts label:focus-within{outline:3px solid #7cc4ff;outline-offset:2px}
.rs-opts input{position:absolute;opacity:0;width:1px;height:1px}
@media(max-width:420px){.rs-opts{grid-template-columns:1fr}}
.rs-got{display:flex;align-items:center;gap:12px;margin:8px 0;padding:10px 12px;border:1px solid var(--line,#2b3a48);border-radius:12px}
.rs-got[hidden]{display:none}
.rs-got img{width:56px;height:72px;object-fit:cover;border-radius:6px;border:1px solid var(--line,#2b3a48)}
.rs-got span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rs-got button{font:inherit;font-weight:700;color:var(--ink,#f6f8fb);background:transparent;border:1px solid var(--key-blue,#00a8e1);border-radius:10px;min-height:40px;padding:0 14px;cursor:pointer}
</style>'''

HIRING = '''<main id="main" class="wrap kp-main">
<nav class="kp-switch" aria-label="Hiring"><span class="lbl">Hiring</span><a href="index.html">Home</a><a href="#apply">Apply</a></nav>
<section class="page active" style="display:block;padding-top:6px">
<div class="hero"><span class="eyebrow">We&rsquo;re hiring</span><h1 style="margin-top:10px">We&rsquo;re hiring creative people.</h1><p>No experience needed. If you are creative and you are willing to work, we want to meet you. Fill out an application, and we will see what we have for you.</p></div>
''' + STYLE + '''
<div class="hm-grid"><div><b>Very creative</b>You come up with ideas, and you like making things.</div><div><b>Willing to work</b>That matters more to us than a long resume.</div><div><b>No experience needed</b>You will learn the tools here. These are tools, and anyone willing can learn them.</div></div>
<div class="sectionhead" id="apply" style="margin-top:30px"><div><span class="eyebrow">Apply</span><h2>Fill out an application</h2></div></div>
<p>It takes a couple of minutes. A resume helps, but you do not need one: you can take a picture of it, upload it, or skip it and just tell us about yourself.</p>
<form id="hrForm" class="panel" novalidate style="max-width:640px">
 <div class="name-row" style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><div class="field"><label for="hr-first">First name <span class="req" aria-hidden="true">*</span></label><input id="hr-first" name="firstName" type="text" autocomplete="given-name" required maxlength="40"></div><div class="field"><label for="hr-last">Last name <span class="req" aria-hidden="true">*</span></label><input id="hr-last" name="lastName" type="text" autocomplete="family-name" required maxlength="40"></div></div>
 <div class="field"><label for="hr-email">Email <span class="req" aria-hidden="true">*</span></label><input id="hr-email" name="email" type="email" autocomplete="email" required maxlength="120"></div>
 <div class="field"><label for="hr-phone">Cell phone <span class="req" aria-hidden="true">*</span></label><input id="hr-phone" name="phone" type="tel" autocomplete="tel" required maxlength="30"></div>
 <div class="field"><label for="hr-about">Tell us about you: what are you creative at, and why do you want to work with us? <span class="req" aria-hidden="true">*</span></label><textarea id="hr-about" name="about" rows="5" required maxlength="1500"></textarea></div>
 <div class="field"><label>Your resume <span class="opt">(optional)</span></label>
  <div class="rs-opts"><label for="hr-cam">&#128247; Take a picture<input id="hr-cam" type="file" accept="image/*" capture="environment"></label><label for="hr-file">&#128193; Upload a file<input id="hr-file" type="file" accept="image/*,application/pdf"></label></div>
  <div id="hr-got" class="rs-got" hidden><img id="hr-prev" alt="" hidden><span id="hr-fname"></span><button type="button" id="hr-rm">Remove</button></div>
  <p class="small muted" style="margin:6px 0 0">A photo or a small PDF. Please do not include your Social Security number, date of birth, or ID numbers. We use your resume only to review your application.</p>
 </div>
 <div class="action-row" style="margin-top:14px"><button class="primary" type="submit">Send my application</button></div>
 <p class="form-status" id="hrStatus" role="status" style="margin-top:10px"></p>
</form>
<div class="hm-note"><b>What happens next</b><p class="small" style="margin:6px 0 0">We read every application. If we see a fit, we will reach out to you. Applying does not guarantee a position, and nothing here is a job offer. We will be honest with you about what we have.</p></div>
</section>
</main>
<script src="key-platform/lead-send.js"></script>
<script>(function(){
var f=document.getElementById("hrForm"),st=document.getElementById("hrStatus"),got=document.getElementById("hr-got"),prev=document.getElementById("hr-prev"),fn=document.getElementById("hr-fname");
var resume=null; /* {name, data} where data is a data: URL (a smaller photo, or a small PDF) */
function show(){got.hidden=!resume;if(!resume)return;fn.textContent=resume.name;if(resume.data.indexOf("data:image")===0){prev.src=resume.data;prev.hidden=false}else{prev.hidden=true}}
function fail(m){st.textContent=m;resume=null;show()}
function pick(file){
 if(!file)return;
 if(file.type==="application/pdf"){
  if(file.size>330000){fail("That PDF is too big. Please take a picture of your resume instead.");return}
  var r=new FileReader();r.onload=function(){resume={name:file.name.slice(0,80),data:String(r.result)};st.textContent="";show()};r.onerror=function(){fail("We could not read that file. Try a picture instead.")};r.readAsDataURL(file);return}
 if(file.type.indexOf("image/")!==0){fail("Please choose a picture or a PDF.");return}
 var url=URL.createObjectURL(file),img=new Image();
 img.onload=function(){
  var max=1500,s=Math.min(1,max/Math.max(img.width,img.height)),c=document.createElement("canvas");c.width=Math.round(img.width*s);c.height=Math.round(img.height*s);
  c.getContext("2d").drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);
  var q=.78,d=c.toDataURL("image/jpeg",q);while(d.length>420000&&q>.35){q-=.08;d=c.toDataURL("image/jpeg",q)}
  if(d.length>420000){fail("That picture is too big. Please try again with a closer, clearer photo.");return}
  resume={name:(file.name||"resume photo").slice(0,80),data:d};st.textContent="";show()};
 img.onerror=function(){URL.revokeObjectURL(url);fail("We could not open that picture. Try another one, or a PDF.")};
 img.src=url}
["hr-cam","hr-file"].forEach(function(id){document.getElementById(id).addEventListener("change",function(){pick(this.files&&this.files[0]);this.value=""})});
document.getElementById("hr-rm").addEventListener("click",function(){resume=null;show()});
f.addEventListener("submit",function(e){e.preventDefault();var v=function(n){return f.elements[n].value.trim()};
 var first=v("firstName"),last=v("lastName"),em=v("email"),ph=v("phone"),ab=v("about");
 if(!first){st.textContent="Please enter your first name.";f.elements.firstName.focus();return}
 if(!last){st.textContent="Please enter your last name.";f.elements.lastName.focus();return}
 if(!/^[^ @]+@[^ @]+\\.[^ @]+$/.test(em)){st.textContent="Please enter a real email address.";f.elements.email.focus();return}
 if(ph.replace(/\\D/g,"").length<10){st.textContent="Please enter your cell phone number with the area code.";f.elements.phone.focus();return}
 if(ab.length<10){st.textContent="Please tell us a little about you.";f.elements.about.focus();return}
 var d={source:"hiring-application",createdAt:{".sv":"timestamp"},landingPage:location.pathname,firstName:first.slice(0,40),lastName:last.slice(0,40),email:em.slice(0,120),phone:ph.slice(0,30),message:ab.slice(0,1500)};
 if(resume){d.resumeName=resume.name;d.resumeImage=resume.data}else{d.resumeName="none"}
 st.textContent="Sending\\u2026";
 KTLead.send("https://lvr-data-a60c1-default-rtdb.firebaseio.com/key_leads/leads.json","https://formspree.io/f/mzeedbyb",d).then(function(){st.textContent="Thank you. We got your application, and we will be in touch if we see a fit.";f.reset();resume=null;show()}).catch(function(){st.textContent="That did not go through. Please check your connection and try again."})});
})();</script>
'''

MINDSET = '''<main id="main" class="wrap kp-main">
<nav class="kp-switch" aria-label="Mindset"><span class="lbl">Mindset</span><a href="index.html">Home</a><a href="education.html">Education</a><a href="#in">I&rsquo;m in</a></nav>
<section class="page active" style="display:block;padding-top:6px">
<div class="hero"><span class="eyebrow">Mindset</span><h1 style="margin-top:10px">Feeling soft? You know who you are.</h1><p>Want to level up? This is Mindset: a course for people who feel soft and want to get stronger, one small step at a time. You can&rsquo;t do this overnight. Nobody can. But you can start today.</p></div>
''' + STYLE + '''
<div class="hm-grid"><div><b>Small steps</b>Short, doable steps you can repeat every day.</div><div><b>Honest, not harsh</b>Straight talk, with respect. We tell you the truth and we stay in your corner.</div><div><b>Slow on purpose</b>Real change takes time. We build it slowly so it lasts.</div></div>
<div class="sectionhead" style="margin-top:30px"><div><span class="eyebrow">The truth</span><h2>There is no overnight fix</h2></div></div>
<p>Getting stronger is not one big moment. It is a lot of small ones, done on the days you do not feel like it. Mindset is built for people who know they are soft in some area, and who are ready to work on it a little at a time.</p>
<div class="hm-note"><b>The course is being built</b><p class="small" style="margin:6px 0 0">Mindset is planned, not open yet. Tell us you are in, and we will let you know when it starts. Like our other classes, it is education, not a promise of any result.</p></div>
<div class="hm-note"><b>What this is, and is not</b><p class="small" style="margin:6px 0 0">Mindset is coaching and education. It is not therapy and it is not medical or mental-health care. If you are struggling, please talk to a professional or someone you trust.</p></div>
<div class="sectionhead" id="in" style="margin-top:34px"><div><span class="eyebrow">Be first</span><h2>Tell us you&rsquo;re in</h2></div></div>
<form id="mdForm" class="panel" novalidate style="max-width:640px">
 <div class="name-row" style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><div class="field"><label for="md-first">First name <span class="req" aria-hidden="true">*</span></label><input id="md-first" name="firstName" type="text" autocomplete="given-name" required maxlength="40"></div><div class="field"><label for="md-last">Last name <span class="req" aria-hidden="true">*</span></label><input id="md-last" name="lastName" type="text" autocomplete="family-name" required maxlength="40"></div></div>
 <div class="field"><label for="md-email">Email <span class="req" aria-hidden="true">*</span></label><input id="md-email" name="email" type="email" autocomplete="email" required maxlength="120"></div>
 <div class="field"><label for="md-want">What do you want to get stronger at? <span class="opt">(optional)</span></label><textarea id="md-want" name="want" rows="3" maxlength="600"></textarea></div>
 <div class="action-row" style="margin-top:14px"><button class="primary" type="submit">I&rsquo;m in</button></div>
 <p class="form-status" id="mdStatus" role="status" style="margin-top:10px"></p>
</form>
</section>
</main>
<script src="key-platform/lead-send.js"></script>
<script>(function(){
var f=document.getElementById("mdForm"),st=document.getElementById("mdStatus");
f.addEventListener("submit",function(e){e.preventDefault();var v=function(n){return f.elements[n].value.trim()};
 var first=v("firstName"),last=v("lastName"),em=v("email");
 if(!first){st.textContent="Please enter your first name.";f.elements.firstName.focus();return}
 if(!last){st.textContent="Please enter your last name.";f.elements.lastName.focus();return}
 if(!/^[^ @]+@[^ @]+\\.[^ @]+$/.test(em)){st.textContent="Please enter a real email address.";f.elements.email.focus();return}
 var d={source:"mindset-interest",createdAt:{".sv":"timestamp"},landingPage:location.pathname,firstName:first.slice(0,40),lastName:last.slice(0,40),email:em.slice(0,120),message:v("want").slice(0,600)};
 st.textContent="Sending\\u2026";
 KTLead.send("https://lvr-data-a60c1-default-rtdb.firebaseio.com/key_leads/leads.json","https://formspree.io/f/mzeedbyb",d).then(function(){st.textContent="Thank you. You are on the list, and we will tell you when Mindset starts.";f.reset()}).catch(function(){st.textContent="That did not go through. Please check your connection and try again."})});
})();</script>
'''

pages = {
 'hiring.html': (HIRING, "We're Hiring Creative People | KeyTechnologies.si", "We are hiring creative people. No experience needed, just a willingness to work. Fill out an application and upload or take a picture of your resume. No job is promised.", 'Hiring at Key Technologies'),
 'mindset.html': (MINDSET, "Mindset: A Course to Level Up | KeyTechnologies.si", "Mindset is a course for people who feel soft and want to get stronger, one small step at a time. It is being built. Tell us you are in. Education, not therapy, no result promised.", 'Mindset course'),
}
for fname, (body, title, desc, name) in pages.items():
    h = mkhead(head, title, desc, fname, name)
    html = h + body + tail
    open(ROOT + fname, 'w', encoding='utf-8').write(html)
    print('wrote', fname, len(html))
