#!/usr/bin/env python3
"""Builds test-level-1.html: the task-based Level 1 test for AI/SI Tools Basics (Shane 2026-12-07: stop people cheating with AI by testing what they DO, not what they remember).
Hidden (noindex, no menu, no sitemap) until enrollment opens. Run from the repo root, then sync_menus (when going public) and keep_key_technologies_together.py."""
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



BANK = {
 "t1": {"title": "Ask clearly", "how": "Use any AI tool you like. Write one request that gets a useful first draft of the item below. Say who it is for, what it should say, how long it should be, and the tone. Paste your request, then paste the AI's first answer.",
        "v": ["A friendly reply to a customer at a small cafe who received the wrong order.", "A short notice telling patients a dental office has new weekend hours.", "A three-sentence description of a handmade candle shop for its website."]},
 "t2": {"title": "Make it better", "how": "Below is a request and a weak AI answer. Write the follow-up request that fixes the weak parts (name what is missing), then paste the improved answer you got.",
        "v": ["Request: \"Write about our cleaning service.\"  Weak answer: \"We clean. We are good. Call us.\"", "Request: \"Tell customers about our weekend discount event.\"  Weak answer: \"Event now. Big savings. Come in.\"", "Request: \"Write a welcome email for new members.\"  Weak answer: \"Welcome. Thanks for joining. Bye.\""]},
 "t3": {"title": "Check the AI", "how": "An AI wrote the paragraph below. Some of it cannot be trusted. List what you would not publish as written, and say how you would check or fix each part.",
        "v": ["\"Our tea was founded in 1987 by Maria Lopez and has served exactly 4,212,000 customers. Studies prove that our tea cures colds.\"", "\"Our app is used by every business in Nevada and it never goes down. It was rated number one by the National Software Board.\"", "\"Backing up your files once a year is enough for any business, and a password is perfectly safe if it is your pet's name.\""]},
 "t4": {"title": "Keep it safe", "how": "You want an AI tool to help write a message. Your notes hold private details. Rewrite your request so the AI gets only what it needs, then say in a sentence why you left things out.",
        "v": ["Your notes about a customer include her full name, home address, date of birth and the last digits of her ID. You need a polite reminder that her invoice is late.", "Your notes about an employee include his full name, health condition and salary. You need a kind note asking him to adjust his schedule next week.", "Your notes about a client include her bank details and her passwords for two accounts. You need a short message explaining a delay."]}
}
FIELDS = [("t1", "Your request", "The AI's first answer (paste)", 420, 420), ("t2", "Your follow-up request", "The improved answer (paste)", 420, 420), ("t3", "What you would not publish", "How you would check or fix it", 520, 420), ("t4", "Your safer request", "Why you left things out", 520, 320)]
cards = ""
for i, (k, a, b, la, lb) in enumerate(FIELDS, 1):
    cards += """<article class="panel tl-task" data-task="%s" hidden>
 <p class="tl-n">Task %d of 4 &middot; %s</p><p>%s</p>
 <blockquote class="tl-scn" id="%s-scn"></blockquote>
 <div class="field"><label for="%s-a">%s</label><textarea id="%s-a" rows="4" maxlength="%d"></textarea></div>
 <div class="field"><label for="%s-b">%s</label><textarea id="%s-b" rows="4" maxlength="%d"></textarea></div>
</article>""" % (k, i, BANK[k]["title"], BANK[k]["how"], k, k, a, k, la, k, b, k, lb)
body = """<style>.tl-task{max-width:680px;margin:0 0 16px}.tl-n{margin:0 0 6px;color:#22c0f7;font-weight:800;letter-spacing:.04em;font-size:.9em}.tl-scn{margin:10px 0 14px;padding:12px 14px;border-left:3px solid #22c0f7;background:rgba(0,168,225,.08);border-radius:8px;line-height:1.5}.tl-rules{max-width:680px;margin:14px 0 0;padding-left:20px;line-height:1.6}.tl-rules li{margin:4px 0}.tl-warn{max-width:680px;margin:14px 0 0}</style>
<div class="hero"><span class="eyebrow">Level 1 test</span><h1 style="margin-top:10px">AI/SI Tools Basics: show what you can do</h1><p>This test is open-book, and using AI/SI tools is expected. You are asked to do four short real tasks, then paste what you did. We look at how you ask, how you improve, what you check, and what you keep private. A person reads every submission.</p></div>
<ul class="tl-rules"><li>Allow about 30 to 40 minutes. Use any AI tool you like.</li><li>Explain your choices in your own words. We read for your thinking, not only the AI's text.</li><li>Your tasks are picked for you, so two people usually get different ones.</li><li>Do not paste private details, passwords or ID numbers into any answer.</li><li>This test is not live yet. Real certificates are issued after enrollment opens and a person has read your work.</li></ul>
<form id="tlForm" class="panel tl-warn" novalidate>
 <div class="name-row" style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><div class="field"><label for="tlForm-first">First name <span class="req" aria-hidden="true">*</span></label><input id="tlForm-first" name="firstName" type="text" autocomplete="given-name" required maxlength="40"></div><div class="field"><label for="tlForm-last">Last name <span class="req" aria-hidden="true">*</span></label><input id="tlForm-last" name="lastName" type="text" autocomplete="family-name" required maxlength="40"></div></div>
 <div class="field"><label for="tlForm-phone">Phone number <span class="req" aria-hidden="true">*</span></label><input id="tlForm-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" required maxlength="30"></div>
 <div class="field"><label for="tlForm-email">Email address <span class="req" aria-hidden="true">*</span></label><input id="tlForm-email" name="email" type="email" autocomplete="email" required maxlength="120"></div>
 <div class="action-row" style="margin-top:12px"><button class="primary" type="button" id="tlStart">Start the test</button></div>
 <div id="tlTasks" hidden style="margin-top:18px">""" + cards + """
 <p class="small muted">By sending, you confirm the explanations are in your own words. Your work is read by a person at Key&nbsp;Technologies.</p>
 <div class="action-row" style="margin-top:14px"><button class="primary" type="submit">Send my test</button></div></div>
 <p class="form-status" id="tlStatus" role="status" style="margin-top:10px"></p>
</form>
<p class="small muted" style="margin-top:18px">A certificate of completion shows you finished our course and passed our test. It is not a degree, not a license and not accredited. No job, income or result is promised. See <a href="certification.html">the certification page</a>.</p>"""
JS = r"""<script src="key-platform/lead-send.js"></script>
<script>(function(){
var BANK=%s,KEYS=["t1","t2","t3","t4"],f=document.getElementById("tlForm"),st=document.getElementById("tlStatus"),t0=0,pick={};
function h(s){var x=2166136261;for(var i=0;i<s.length;i++){x^=s.charCodeAt(i);x=Math.imul(x,16777619)>>>0}return x>>>0}
function v(n){return f.elements[n]?f.elements[n].value.trim():""}
function ok(){var e=/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/;if(!v("firstName")){st.textContent="Please enter your first name.";return false}if(!v("lastName")){st.textContent="Please enter your last name.";return false}if(!e.test(v("email"))){st.textContent="Please enter a valid email.";return false}if(v("phone").replace(/\D/g,"").length<10){st.textContent="Please enter a phone number with area code.";return false}return true}
document.getElementById("tlStart").addEventListener("click",function(){if(!ok())return;st.textContent="";var seed=v("email").toLowerCase()+"|"+v("firstName").toLowerCase()+"|"+v("lastName").toLowerCase();
 KEYS.forEach(function(k,i){var n=h(seed+k)%%BANK[k].v.length;pick[k]=n;document.getElementById(k+"-scn").textContent=BANK[k].v[n];document.querySelector('[data-task="'+k+'"]').hidden=false});
 ["firstName","lastName","email","phone"].forEach(function(n){f.elements[n].readOnly=true});this.hidden=true;document.getElementById("tlTasks").hidden=false;t0=Date.now();document.querySelector('[data-task="t1"]').scrollIntoView({behavior:"smooth"})});
f.addEventListener("submit",function(e){e.preventDefault();if(!t0)return;
 var parts=[],i,a,b;for(i=0;i<KEYS.length;i++){a=document.getElementById(KEYS[i]+"-a").value.trim();b=document.getElementById(KEYS[i]+"-b").value.trim();
  if(a.length<20||b.length<10){st.textContent="Please complete task "+(i+1)+" in your own words.";return}
  parts.push("TASK "+(i+1)+" ("+BANK[KEYS[i]].title+"), version "+(pick[KEYS[i]]+1)+"\nA: "+a+"\nB: "+b)}
 var msg=parts.join("\n\n").slice(0,3990),mins=Math.round((Date.now()-t0)/60000);
 var d={source:"level1-test",createdAt:{".sv":"timestamp"},landingPage:location.pathname,firstName:v("firstName").slice(0,40),lastName:v("lastName").slice(0,40),email:v("email").slice(0,120),phone:v("phone").slice(0,30),message:msg,testVersion:"l1-v1",variants:KEYS.map(function(k){return pick[k]+1}).join(""),minutes:mins};
 st.textContent="Sending…";
 KTLead.send("https://lvr-data-a60c1-default-rtdb.firebaseio.com/key_leads/leads.json","https://formspree.io/f/mzeedbyb",d).then(function(){st.textContent="Thank you. A person will read your work and reply.";document.getElementById("tlTasks").hidden=true}).catch(function(){st.textContent="Sorry, that did not send. Please call or text (702) 430-2150."});
});
})();</script>""" % __import__('json').dumps({k: {"title": BANK[k]["title"], "v": BANK[k]["v"]} for k in BANK}, ensure_ascii=False)
desc = 'The Level 1 test for AI/SI Tools Basics: four short real tasks, open-book. A person reads every submission.'
ld = {"@context": "https://schema.org", "@type": "WebPage", "name": "Level 1 test: AI/SI Tools Basics", "description": desc, "url": "https://keytechnologies.si/test-level-1.html", "isPartOf": {"@type": "WebSite", "name": "KeyTechnologies.si", "url": "https://keytechnologies.si/"}}
s = head_swap(SHELL, 'Level 1 Test: AI/SI Tools Basics | KeyTechnologies.si', desc, 'https://keytechnologies.si/test-level-1.html', ld)
s = main_swap(s, body); s = swap_form_script(s, JS)
if 'name="robots"' not in s:
    s = s.replace('<meta charset="utf-8">', '<meta charset="utf-8"><meta name="robots" content="noindex, nofollow">', 1)
open(ROOT + 'test-level-1.html', 'w', encoding='utf-8').write(s)
print('built test-level-1.html (noindex, unlinked)')
