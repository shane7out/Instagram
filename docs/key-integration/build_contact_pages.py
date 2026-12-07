#!/usr/bin/env python3
"""Builds contact.html and professionals.html from the standard page shell (copied from mindset.html: header, menu, footer, scripts).
Run from the repo root:  python3 docs/key-integration/build_contact_pages.py   (then run sync_menus.py and keep_key_technologies_together.py)
Shane 2026-12-07: a Contact page, and a page for doctors and attorneys. No scheduling, no email address shown, call + text + a note form."""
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
 if(v("message").length<5){st.textContent="Please tell us a few words about what you need.";f.elements.message.focus();return}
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
    return '''<form id="%(f)s" class="panel" novalidate style="max-width:640px;scroll-margin-top:84px">
 <div class="name-row" style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><div class="field"><label for="%(f)s-first">First name <span class="req" aria-hidden="true">*</span></label><input id="%(f)s-first" name="firstName" type="text" autocomplete="given-name" required maxlength="40"></div><div class="field"><label for="%(f)s-last">Last name <span class="req" aria-hidden="true">*</span></label><input id="%(f)s-last" name="lastName" type="text" autocomplete="family-name" required maxlength="40"></div></div>
 <div class="field"><label for="%(f)s-biz">Business or practice name <span class="req" aria-hidden="true">*</span></label><input id="%(f)s-biz" name="business" type="text" autocomplete="organization" required maxlength="120"></div>
 %(sel)s
 <div class="field"><label for="%(f)s-phone">Phone number <span class="req" aria-hidden="true">*</span></label><input id="%(f)s-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" required maxlength="30"></div>
 <div class="field"><label for="%(f)s-email">Email address <span class="req" aria-hidden="true">*</span></label><input id="%(f)s-email" name="email" type="email" autocomplete="email" required maxlength="120"></div>
 <div class="field"><label for="%(f)s-msg">What would you like help with? <span class="req" aria-hidden="true">*</span></label><textarea id="%(f)s-msg" name="message" rows="4" maxlength="800" required></textarea></div>
 <p class="small muted" style="margin:6px 0 0">Please do not include private client, patient, bank or ID details. Use this form only for general questions.</p>
 <div class="action-row" style="margin-top:14px"><button class="primary" type="submit">Send my note</button></div>
 <p class="form-status" id="%(s)s" role="status" style="margin-top:10px"></p>
</form>''' % {'f': fid, 's': st, 'sel': sel}

def reach(fid):
    return """<div class="panel" style="max-width:640px;margin:0 0 22px">
 <h2 style="margin:0 0 6px;font-size:1.15em">Three ways to reach us</h2>
 <p style="margin:0 0 14px">Pick the easiest one. A real person replies as soon as we can. Call or text (702)&nbsp;430-2150.</p>
 <div class="reach3" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px"><a class="btn btn-primary" href="%s">Call us</a><a class="btn btn-ghost" href="%s">Text us</a><a class="btn btn-ghost" href="#%s">Send a message</a></div>
 <style>.reach3 .btn{display:flex;align-items:center;justify-content:center;text-align:center;min-height:56px;padding:8px 6px;line-height:1.2;font-size:15px}@media(max-width:340px){.reach3{grid-template-columns:1fr!important}}</style>
</div>""" % (TEL, SMS, fid)

# ---------------- contact.html ----------------
c_body = '''<div class="hero"><span class="eyebrow">Contact</span><h1 style="margin-top:10px">Talk to %s</h1><p>We are based in Las Vegas, Nevada, and work with people online anywhere. Call us, text us, or send us a message. There is no obligation, and we will tell you honestly which tools could help.</p></div>
%s
<h2 style="margin:6px 0 10px;font-size:1.25em">Send us a message</h2>
%s
<p class="small muted" style="margin-top:18px">Our work is done with AI/SI tools, and a person checks anything that matters. We are not your lawyer, doctor or adviser. We do not need private records to get started.</p>''' % (KEY, reach('ctForm'), form_html('ctForm', 'ctStatus', False))
c_desc = 'Call or text (702) 430-2150, or send Key Technologies a note. Las Vegas, Nevada, working with businesses online anywhere. No obligation.'
c_ld = {"@context": "https://schema.org", "@type": "ContactPage", "name": "Contact Key Technologies", "description": c_desc, "url": "https://keytechnologies.si/contact.html", "isPartOf": {"@type": "WebSite", "name": "KeyTechnologies.si", "url": "https://keytechnologies.si/"}, "about": {"@type": "ProfessionalService", "name": "Key Technologies", "telephone": "+1-702-430-2150", "areaServed": "Las Vegas, Nevada", "url": "https://keytechnologies.si/"}}
s = head_swap(SHELL, 'Contact Key Technologies | KeyTechnologies.si', c_desc, 'https://keytechnologies.si/contact.html', c_ld)
s = main_swap(s, c_body); s = swap_form_script(s, form_script('ctForm', 'ctStatus', 'contact-page'))
open(ROOT + 'contact.html', 'w', encoding='utf-8').write(s)

# ---------------- professionals.html ----------------
cards = [
 ('Answering calls and messages', 'An assistant can pick up after hours, take details and pass anything urgent to a person, so a new inquiry is not lost overnight.'),
 ('Faster follow-up', 'New inquiries get a prompt, polite reply that you approve, and reminders so people do not slip away.'),
 ('A secure website and forms', 'A site and online forms built with care, so people can reach you easily and your accounts stay in your name.'),
 ('Tools shaped around your practice', 'Intake, reminders and internal assistants built around how your practice really works, not a generic template.'),
]
card_html = ''.join('<article class="svc"><h3 style="margin:0 0 6px;font-size:1.05em">%s</h3><p style="margin:0">%s</p></article>' % (a, b) for a, b in cards)
steps = [('Listen', 'We start with how your practice earns and where inquiries or time are lost.'), ('Suggest', 'We tell you honestly which tools could help, and which would not.'), ('Start small', 'One small piece first, so you can see it work before doing more.'), ('Stay in control', 'Your accounts stay in your name, and a person checks anything that matters.')]
steps_html = ''.join('<li class="pr-step"><b>%s.</b> %s</li>' % (a, b) for a, b in steps)
p_body = '''<style>.pr-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%%,260px),1fr));gap:12px;margin:14px 0 8px}.pr-steps{list-style:none;margin:12px 0 0;padding:0;display:grid;gap:10px}.pr-step{padding:12px 14px;border:1.5px solid #4cc3f1;border-radius:12px;background:rgba(0,168,225,.10)}.svc{display:block!important;padding:14px 16px;border:1.5px solid #4cc3f1;border-radius:14px;background:linear-gradient(160deg,rgba(0,168,225,.16),rgba(0,168,225,.05) 62%%),#0f2a3d;box-shadow:0 0 16px rgba(0,168,225,.26)}</style>
<div class="hero"><span class="eyebrow">For doctors, dentists and attorneys</span><h1 style="margin-top:10px">AI/SI tools to help your practice grow and become more profitable</h1><p>Key&nbsp;Technologies is a Las Vegas business that uses AI/SI tools to help practices grow. We start with how your practice earns, then build tools around it. These are tools, and a person checks anything that matters.</p></div>
%s
<div class="sectionhead"><div><span class="eyebrow">What we help with</span><h2>Practical tools for a busy practice</h2></div></div>
<div class="pr-grid">%s</div>
<div class="sectionhead" style="margin-top:26px"><div><span class="eyebrow">How we work</span><h2>Simple, careful and in your control</h2></div></div>
<ol class="pr-steps">%s</ol>
<div class="sectionhead" style="margin-top:26px"><div><span class="eyebrow">Care with confidential information</span><h2>What we do and do not need</h2></div></div>
<p>We do not need client or patient records to get started, and we ask you not to send them through this site. For anything regulated, such as health, legal or financial matters, have your own attorney or compliance adviser review the terms before you go live. We are not your lawyer or your doctor, and no system is perfectly secure. AI/SI tools can make mistakes, so a person checks what matters.</p>
<p>See more for your field: <a href="law.html">law firms</a>, <a href="medical-dental.html">medical and dental offices</a> and <a href="chiropractors-specialists.html">chiropractors and specialists</a>.</p>
<div class="sectionhead" style="margin-top:26px"><div><span class="eyebrow">Get in touch</span><h2>Send us a message</h2></div></div>
%s''' % (reach('prForm'), card_html, steps_html, form_html('prForm', 'prStatus', True))
p_desc = 'AI/SI tools for doctors, dentists and attorneys in Las Vegas: calls answered, faster follow-up, a secure website, custom tools. Call or text (702) 430-2150.'
p_ld = {"@context": "https://schema.org", "@type": "WebPage", "name": "AI/SI tools for doctors, dentists and attorneys", "description": p_desc, "url": "https://keytechnologies.si/professionals.html", "isPartOf": {"@type": "WebSite", "name": "KeyTechnologies.si", "url": "https://keytechnologies.si/"}, "about": {"@type": "ProfessionalService", "name": "Key Technologies", "telephone": "+1-702-430-2150", "areaServed": "Las Vegas, Nevada", "url": "https://keytechnologies.si/"}}
s = head_swap(SHELL, 'AI/SI Tools for Doctors, Dentists and Attorneys | KeyTechnologies.si', p_desc, 'https://keytechnologies.si/professionals.html', p_ld)
s = main_swap(s, p_body); s = swap_form_script(s, form_script('prForm', 'prStatus', 'professionals-page'))
open(ROOT + 'professionals.html', 'w', encoding='utf-8').write(s)
print('built contact.html and professionals.html')
