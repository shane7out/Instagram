#!/usr/bin/env python3
"""Builds talent.html (public board of certified people). Shane 2026-12-07: a public board so businesses can find and hire certified people.
Hidden from the menu, sitemap and llms.txt until the first person is listed (noindex until then). Run from the repo root, then sync_menus (when going public) and keep_key_technologies_together.py."""
import re, json, html
ROOT = 'sites/key-technologies/'
SHELL = open('docs/key-integration/backup-mindset/mindset.html', encoding='utf-8').read()
TEL = 'tel:+17024302150'; SMS = 'sms:+17024302150'
KEY = '<span style="color:#22c0f7">Key</span>&nbsp;Technologies'

def head_swap(s, title, desc, url, ld):
    s = re.sub(r'<title>[^<]*</title>', '<title>%s</title>' % title, s, 1)
    s = re.sub(r'(<meta name="description" content=")[^"]*', r'\g<1>' + desc, s, 1)
    s = re.sub(r'(rel="canonical" href=")[^"]*', r'\g<1>' + url, s, 1)
    s = re.sub(r'(property="og:title" content=")[^"]*', r'\g<1>' + title, s)
    s = re.sub(r'(property="og:description" content=")[^"]*', r'\g<1>' + desc, s)
    s = re.sub(r'(property="og:url" content=")[^"]*', r'\g<1>' + url, s)
    s = re.sub(r'(name="twitter:title" content=")[^"]*', r'\g<1>' + title, s)
    s = re.sub(r'(name="twitter:description" content=")[^"]*', r'\g<1>' + desc, s)
    s = re.sub(r'<script type="application/ld\+json">.*?</script>', '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + '</script>', s, 1, flags=re.S)
    return s

def main_swap(s, body):
    a = s.index('<main id="main" class="wrap kp-main">') + len('<main id="main" class="wrap kp-main">')
    b = s.index('</main>')
    return s[:a] + '\n' + body + '\n' + s[b:]

def form_script(fid, st, source):
    return '''<script src="key-platform/lead-send.js"></script>
<script>(function(){
var f=document.getElementById("%s"),st=document.getElementById("%s");if(!f)return;
f.addEventListener("submit",function(e){e.preventDefault();var v=function(n){return f.elements[n]?f.elements[n].value.trim():""};
 var first=v("firstName"),last=v("lastName"),em=v("email"),ph=v("phone");
 if(!first){st.textContent="Please enter your first name.";f.elements.firstName.focus();return}
 if(!last){st.textContent="Please enter your last name.";f.elements.lastName.focus();return}
 var d={source:"%s",createdAt:{".sv":"timestamp"},landingPage:location.pathname,firstName:first.slice(0,40),lastName:last.slice(0,40),email:em.slice(0,120),phone:ph.slice(0,30),business:v("business").slice(0,120),practice:v("practice").slice(0,40),message:v("message").slice(0,800)};
 st.textContent="Sending\\u2026";
 KTLead.send("https://lvr-data-a60c1-default-rtdb.firebaseio.com/key_leads/leads.json","https://formspree.io/f/mzeedbyb",d).then(function(){st.textContent="Thank you. We got your note and will reply as soon as we can.";f.reset()}).catch(function(){st.textContent="That did not go through. Please check your connection and try again, or call or text (702) 430-2150."});
});
})();</script>''' % (fid, st, source)

def swap_form_script(s, script):
    a = s.index('<script src="key-platform/lead-send.js"></script>')
    b = s.index('<footer>', a)
    return s[:a] + script + '\n' + s[b:]

def form_html(fid, st, practice_select):
    sel = ''
    if practice_select:
        sel = '''<div class="field"><label for="%s-practice">Type of practice <span class="opt">(optional)</span></label><select id="%s-practice" name="practice"><option value="">Choose one</option><option>Law firm</option><option>Medical practice</option><option>Dental practice</option><option>Chiropractic practice</option><option>Other</option></select></div>''' % (fid, fid)
    return '''<form id="%(f)s" class="panel" novalidate style="max-width:640px">
 <div class="name-row" style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><div class="field"><label for="%(f)s-first">First name <span class="req" aria-hidden="true">*</span></label><input id="%(f)s-first" name="firstName" type="text" autocomplete="given-name" required maxlength="40"></div><div class="field"><label for="%(f)s-last">Last name <span class="req" aria-hidden="true">*</span></label><input id="%(f)s-last" name="lastName" type="text" autocomplete="family-name" required maxlength="40"></div></div>
 <div class="field"><label for="%(f)s-biz">Business or practice name <span class="req" aria-hidden="true">*</span></label><input id="%(f)s-biz" name="business" type="text" autocomplete="organization" required maxlength="120"></div>
 %(sel)s
 <div class="field"><label for="%(f)s-phone">Phone number <span class="req" aria-hidden="true">*</span></label><input id="%(f)s-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" required maxlength="30"></div>
 <div class="field"><label for="%(f)s-email">Email address <span class="req" aria-hidden="true">*</span></label><input id="%(f)s-email" name="email" type="email" autocomplete="email" required maxlength="120"></div>
 <div class="field"><label for="%(f)s-msg">What would you like help with? <span class="opt">(optional)</span></label><textarea id="%(f)s-msg" name="message" rows="4" maxlength="800"></textarea></div>
 <p class="small muted" style="margin:6px 0 0">Please do not include private client, patient, bank or ID details. Use this form only for general questions.</p>
 <div class="action-row" style="margin-top:14px"><button class="primary" type="submit">Send my note</button></div>
 <p class="form-status" id="%(s)s" role="status" style="margin-top:10px"></p>
</form>''' % {'f': fid, 's': st, 'sel': sel}

REACH = '''<div class="panel" style="max-width:640px;margin:0 0 22px">
 <h2 style="margin:0 0 6px;font-size:1.15em">Call or text (702)&nbsp;430-2150</h2>
 <p style="margin:0 0 12px">Call or text us any time. A real person replies as soon as we can.</p>
 <div class="action-row"><a class="btn btn-primary" href="%s">Call</a><a class="btn btn-ghost" href="%s">Text us</a></div>
</div>''' % (TEL, SMS)


FORM = """<form id="tbForm" class="panel" novalidate style="max-width:640px">
 <div class="field"><label for="tbForm-kind">I want to</label><select id="tbForm-kind" name="kind"><option value="hire">Hire a certified person</option><option value="list">Be listed on the board (I have a certificate)</option></select></div>
 <div class="field" id="tbWho" hidden><label for="tbForm-who">Person you want to contact <span class="opt">(filled in when you tap Contact)</span></label><input id="tbForm-who" name="who" type="text" maxlength="60" readonly></div>
 <div class="name-row" style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><div class="field"><label for="tbForm-first">First name <span class="req" aria-hidden="true">*</span></label><input id="tbForm-first" name="firstName" type="text" autocomplete="given-name" required maxlength="40"></div><div class="field"><label for="tbForm-last">Last name <span class="req" aria-hidden="true">*</span></label><input id="tbForm-last" name="lastName" type="text" autocomplete="family-name" required maxlength="40"></div></div>
 <div class="field"><label for="tbForm-co">Company <span class="opt">(optional)</span></label><input id="tbForm-co" name="company" type="text" autocomplete="organization" maxlength="120"></div>
 <div class="field"><label for="tbForm-phone">Phone number <span class="req" aria-hidden="true">*</span></label><input id="tbForm-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" required maxlength="30"></div>
 <div class="field"><label for="tbForm-email">Email address <span class="req" aria-hidden="true">*</span></label><input id="tbForm-email" name="email" type="email" autocomplete="email" required maxlength="120"></div>
 <div id="tbListOnly" hidden>
  <div class="field"><label for="tbForm-code">Your certificate code <span class="req" aria-hidden="true">*</span></label><input id="tbForm-code" name="certCode" type="text" maxlength="14" placeholder="KT-XXXX-XXXX" autocapitalize="characters"></div>
  <div class="field"><label for="tbForm-disp">Name to show on the board <span class="req" aria-hidden="true">*</span></label><input id="tbForm-disp" name="displayName" type="text" maxlength="40" placeholder="For example, Dana S."></div>
  <div class="field"><label for="tbForm-line">One line about what you can do <span class="opt">(optional)</span></label><input id="tbForm-line" name="line" type="text" maxlength="160"></div>
 </div>
 <div class="field"><label for="tbForm-msg" id="tbMsgL">What do you need help with? <span class="opt">(optional)</span></label><textarea id="tbForm-msg" name="message" rows="4" maxlength="800"></textarea></div>
 <p class="small muted" id="tbNote" style="margin:6px 0 0">We pass your note to the person. Their contact details are never shown on this page.</p>
 <div class="action-row" style="margin-top:14px"><button class="primary" type="submit">Send</button></div>
 <p class="form-status" id="tbStatus" role="status" style="margin-top:10px"></p>
</form>"""

BOARD_JS = r"""<script src="key-platform/lead-send.js"></script>
<script>(function(){
var DB="https://lvr-data-a60c1-default-rtdb.firebaseio.com",board=document.getElementById("tbBoard"),flt=document.getElementById("tbLevel"),all=[];
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function draw(){board.replaceChildren();var lv=flt.value,list=all.filter(function(p){return lv==="all"||(lv==="3"?p.level>=3:p.level===+lv)});
 if(!list.length){board.appendChild(el("p","tb-empty",all.length?"No one at that level yet.":"No one is listed yet. The first certified people will appear here."));return}
 list.forEach(function(p){var c=el("article","tb-card"),top=el("div","tb-top");top.appendChild(el("h3",null,p.name));top.appendChild(el("span","tb-lv","LEVEL "+p.level));c.appendChild(top);
  c.appendChild(el("p","tb-meta",p.classes+(p.classes===1?" class":" classes")+" passed"));if(p.line)c.appendChild(el("p",null,p.line));
  var row=el("div","tb-row"),a=el("a","btn btn-ghost","Check certificate");a.href="verify.html?c="+encodeURIComponent(p.code);row.appendChild(a);
  var b=el("button","btn btn-primary","Contact "+p.name);b.type="button";b.addEventListener("click",function(){var k=document.getElementById("tbForm-kind");k.value="hire";k.dispatchEvent(new Event("change"));document.getElementById("tbForm-who").value=p.name+" ("+p.code+")";document.getElementById("tbWho").hidden=false;document.getElementById("tbForm").scrollIntoView({behavior:"smooth"});document.getElementById("tbForm-first").focus({preventScroll:true})});row.appendChild(b);c.appendChild(row);board.appendChild(c)})}
fetch(DB+"/key_talent/profiles.json",{cache:"no-cache"}).then(function(r){return r.ok?r.json():null}).then(function(j){all=[];if(j&&typeof j==="object")Object.keys(j).forEach(function(k){var p=j[k];if(p&&typeof p.name==="string"&&+p.level>=1)all.push({id:k,name:p.name,level:+p.level,classes:+p.classes||1,line:typeof p.line==="string"?p.line:"",code:String(p.code||"")})});all.sort(function(a,b){return b.level-a.level});draw()}).catch(function(){board.replaceChildren(el("p","tb-empty","The board could not load. Please try again in a moment."))});
flt.addEventListener("change",draw);
var f=document.getElementById("tbForm"),st=document.getElementById("tbStatus"),kind=f.elements.kind;
kind.addEventListener("change",function(){var l=kind.value==="list";document.getElementById("tbListOnly").hidden=!l;document.getElementById("tbWho").hidden=l||!f.elements.who.value;document.getElementById("tbMsgL").firstChild.nodeValue=l?"Anything else we should know ":"What do you need help with? ";document.getElementById("tbNote").textContent=l?"We check your certificate code before listing you. Only the name, level, classes passed and the line you write are shown. You can ask to be removed any time.":"We pass your note to the person. Their contact details are never shown on this page."});
f.addEventListener("submit",function(e){e.preventDefault();var v=function(n){return f.elements[n]?f.elements[n].value.trim():""},l=kind.value==="list";
 if(!v("firstName")){st.textContent="Please enter your first name.";return}if(!v("lastName")){st.textContent="Please enter your last name.";return}
 var code=v("certCode").toUpperCase();if(l){if(!/^KT-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(code)){st.textContent="Please enter your certificate code, like KT-AB12-CD34.";return}if(v("displayName").length<2){st.textContent="Please enter the name to show on the board.";return}}
 var d={source:l?"talent-listing-request":"talent-contact",createdAt:{".sv":"timestamp"},landingPage:location.pathname,firstName:v("firstName").slice(0,40),lastName:v("lastName").slice(0,40),email:v("email").slice(0,120),phone:v("phone").slice(0,30),company:v("company").slice(0,120),message:v("message").slice(0,800)};
 if(l){d.certCode=code;d.displayName=v("displayName").slice(0,40);d.line=v("line").slice(0,160)}else if(v("who")){d.contactWho=v("who").slice(0,60)}
 st.textContent="Sending…";
 KTLead.send(DB+"/key_leads/leads.json","https://formspree.io/f/mzeedbyb",d).then(function(){st.textContent=l?"Thank you. We will check your certificate and reply.":"Thank you. We will pass your note along and reply as soon as we can.";f.reset();document.getElementById("tbListOnly").hidden=true;document.getElementById("tbWho").hidden=true}).catch(function(){st.textContent="Sorry, that did not send. Please call or text (702) 430-2150."});
});
})();</script>"""

body = """<style>.tb-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:14px;margin:16px 0 0}.tb-card{padding:16px;border:1.5px solid #4cc3f1;border-radius:12px;background:rgba(0,168,225,.08)}.tb-top{display:flex;align-items:center;justify-content:space-between;gap:10px}.tb-top h3{margin:0;font-size:1.1em}.tb-lv{padding:3px 9px;border-radius:8px;background:#22c0f7;color:#04121f;font:800 12px/1.4 Lato,Arial,sans-serif;letter-spacing:.06em;white-space:nowrap}.tb-meta{margin:6px 0;color:#9fb6c7;font-size:.95em}.tb-card p{margin:6px 0}.tb-row{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}.tb-empty{padding:18px;border:1.5px dashed #4cc3f1;border-radius:12px;color:#cfe0ec;grid-column:1/-1;margin:0}.tb-filter{margin-top:14px;max-width:260px}</style>
<div class="hero"><span class="eyebrow">Talent board</span><h1 style="margin-top:10px">Certified people you can hire</h1><p>These are people who finished Key&nbsp;Technologies classes and chose to be listed. A level shows how many classes a person passed. It is not a promise of any result, and Key&nbsp;Technologies is not their employer. Contact someone for freelance work through us, and the two of you agree on the details.</p></div>
<div class="field tb-filter"><label for="tbLevel">Show</label><select id="tbLevel"><option value="all">All levels</option><option value="1">Level 1</option><option value="2">Level 2</option><option value="3">Level 3 and up</option></select></div>
<div class="tb-grid" id="tbBoard" aria-live="polite"><p class="tb-empty">Loading…</p></div>
<div class="sectionhead" style="margin-top:30px"><div><span class="eyebrow">Hire or be listed</span><h2>Send a note</h2></div></div>
""" + FORM + """
<p class="small muted" style="margin-top:18px">Listed people chose to be here and can ask to be removed any time. We do not promise any job, income or result. Please do not include private records or ID details in a note. Classes and levels are explained on <a href="certification.html">the certification page</a>.</p>"""
desc = 'A public board of people who finished Key Technologies classes and chose to be listed. Find a certified person for freelance work. Las Vegas, Nevada.'
ld = {"@context": "https://schema.org", "@type": "WebPage", "name": "Certified people you can hire", "description": desc, "url": "https://keytechnologies.si/talent.html", "isPartOf": {"@type": "WebSite", "name": "KeyTechnologies.si", "url": "https://keytechnologies.si/"}}
s = head_swap(SHELL, 'Talent Board: Certified People You Can Hire | KeyTechnologies.si', desc, 'https://keytechnologies.si/talent.html', ld)
s = main_swap(s, body); s = swap_form_script(s, BOARD_JS)
if 'name="robots"' not in s:
    s = s.replace('<meta charset="utf-8">', '<meta charset="utf-8"><meta name="robots" content="noindex, nofollow">', 1)
open(ROOT + 'talent.html', 'w', encoding='utf-8').write(s)
print('built talent.html (noindex until the first person is listed)')
