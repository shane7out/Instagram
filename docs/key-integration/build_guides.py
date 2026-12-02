#!/usr/bin/env python3
"""Builds the Guides pages (sites/key-technologies/guides/*.html) on the site shell.
Run from the repo root:  python3 docs/key-integration/build_guides.py
Adds the pages to sitemap.xml and llms.txt (idempotent). Facts in the PHP2Shell guide were checked against the PHP
project's release notes on 2026-11-03; update the guide (and DATE_MODIFIED) if the story changes."""
import re, json, os, html
SITE = 'sites/key-technologies/'
BASE = 'https://keytechnologies.si/'
DATE = '2026-11-03'
TEMPLATE = SITE + 'key-platform/demos/booking-scheduling.html'

def esc(t): return html.escape(t, quote=True)

# ---------- shell pieces taken from an existing page so the guides match the site exactly ----------
tpl = open(TEMPLATE, encoding='utf-8').read()
svgs = re.findall(r'<svg width="\d+" height="\d+" viewBox="0 4 116 50" aria-hidden="true">.*?</svg>', tpl, flags=re.S)
LOGO_H, LOGO_F = svgs[0], svgs[1]

def shell(title, desc, path, body, ld_graph, crumbs, css=''):
    url = BASE + path
    ld = json.dumps({"@context": "https://schema.org", "@graph": ld_graph}, ensure_ascii=False)
    return f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{esc(title)}</title><meta name="description" content="{esc(desc)}"><meta name="theme-color" content="#0f171e">
<link rel="icon" href="../apple-touch-icon.png"><link rel="apple-touch-icon" href="../apple-touch-icon.png">
<link rel="stylesheet" href="/fonts/lato.css">
<link rel="stylesheet" href="../key-platform/site-base.css">
<link rel="canonical" href="{url}">
<meta property="og:type" content="article"><meta property="og:title" content="{esc(title)}"><meta property="og:description" content="{esc(desc)}"><meta property="og:url" content="{url}"><meta property="og:image" content="{BASE}og-image-3.png"><meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">{ld}</script>
<style>
  .guide{{max-width:760px;margin:0 auto;padding-top:34px;padding-bottom:64px;}}
  .crumbs{{font-size:14px;color:var(--ink-dim);margin-bottom:18px;}}
  .crumbs a{{color:var(--key-light);text-decoration:underline;text-underline-offset:3px;}}
  .guide h1{{font-size:clamp(30px,5vw,44px);line-height:1.12;font-weight:900;margin-bottom:12px;}}
  .byline{{font-size:14px;color:var(--ink-dim);margin-bottom:24px;}}
  .tldr{{background:var(--card);border:1px solid var(--key-blue);border-radius:14px;padding:18px 20px;margin:0 0 28px;font-size:17px;line-height:1.6;color:var(--ink);}}
  .tldr b{{color:#fff;}}
  .glossary dt{{margin-top:18px;font-size:18px;color:#fff;}} .glossary dd{{margin:4px 0 0;color:var(--ink-dim);line-height:1.6;}}
  .guide h2{{font-size:clamp(23px,3.4vw,29px);margin:38px 0 10px;line-height:1.2;}}
  .guide h3{{font-size:19px;margin:22px 0 6px;}}
  .guide p,.guide li{{font-size:17px;line-height:1.7;color:var(--ink);}}
  .guide p{{margin:0 0 14px;color:#dbe4ee;}}
  .guide ul,.guide ol{{margin:0 0 16px;padding-left:22px;display:grid;gap:8px;}}
  .guide a{{color:var(--key-light);text-decoration:underline;text-underline-offset:3px;}}
  .note{{font-size:15px;color:var(--ink-dim);border-left:3px solid var(--line);padding-left:14px;margin:18px 0;}}
  .msg{{background:var(--bg-2);border:1px solid var(--line);border-radius:12px;padding:14px 16px;font-size:16px;line-height:1.6;color:#dbe4ee;margin:0 0 16px;}}
  .guide-cta{{margin-top:40px;padding:22px;border:1px solid var(--line);border-radius:16px;background:var(--card);}}
  .guide-cta h2{{margin:0 0 8px;font-size:24px;}} .guide-cta .row{{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px;}}
  .guide-cta a.btn{{text-decoration:none;color:inherit;}} .guide-cta a.btn-primary{{color:#0f171e;}}
  .more{{display:grid;gap:12px;margin-top:14px;}}
  .more a{{display:block;padding:14px 16px;border:1px solid var(--line);border-radius:12px;background:var(--card);text-decoration:none;color:var(--ink);}}
  .more a b{{display:block;font-size:17px;margin-bottom:3px;}} .more a span{{font-size:15px;color:var(--ink-dim);}}
  .more a:hover{{border-color:var(--key-light);}}
  .src li{{font-size:15px;word-break:break-word;}}
{css}
</style>
</head>
<body>
<header>
  <div class="wrap nav-row">
    <a class="logo" href="../index.html" aria-label="Key Technologies.si — home">
      {LOGO_H}
      <span class="logo-word">KEY TECHNOLOGIES<span class="logo-si">.SI</span></span>
    </a>
    <nav aria-label="Primary">
      <ul class="nav-links">
        <li><a href="../index.html#services">Services</a></li>
        <li><a href="../index.html#audit">Free Website Audit</a></li>
        <li><a href="../key-platform/index.html#library">Demos</a></li>
        <li><a href="index.html">Guides</a></li>
        <li><a href="../index.html#about">About</a></li>
        <li><a href="../index.html#locations">Locations</a></li>
        <li><a href="../index.html#faq">FAQ</a></li>
        <li><a href="../index.html#contact">Contact</a></li>
      </ul>
    </nav>
    <div class="nav-cta">
      <a class="btn btn-ghost" href="../book.html">Book a Call</a>
      <button class="burger" id="burgerBtn" aria-expanded="false" aria-controls="mobileMenu" aria-label="Open menu">
        <span></span><span></span>
      </button>
    </div>
  </div>
</header>
<div class="mobile-menu" id="mobileMenu">
  <a class="mm-account" id="mmAccount" href="../rewards.html"><span>Log in</span><small>Key Rewards member</small></a>
  <div class="mm-cta-row">
    <a class="btn btn-primary" href="../book.html">Book a Call</a>
    <a class="btn btn-ghost" href="../index.html#audit">Free Website Audit</a>
  </div>
  <p class="mm-group-label">Explore</p>
  <ul>
    <li><a href="../key-platform/index.html#library">Demos</a></li>
    <li><a href="index.html">Guides</a></li>
    <li><a href="../index.html#services">Services</a></li>
    <li><a href="../index.html#industries">Industries</a></li>
    <li><a href="../index.html#solutions">Solutions</a></li>
    <li><a href="../index.html#method">How It Works</a></li>
    <li><a href="../index.html#results">Results</a></li>
  </ul>
  <p class="mm-group-label">Company</p>
  <ul>
    <li><a href="../index.html#about">About Shane</a></li>
    <li><a href="../index.html#locations">Locations</a></li>
    <li><a href="../index.html#faq">FAQ</a></li>
    <li><a href="../rewards.html">Key Rewards</a></li>
  </ul>
  <a class="btn btn-primary" style="width:100%" href="../index.html#lead-short">Get My Free Review</a>
</div>
<main id="main">
{body}
</main>
<footer>
  <div class="wrap">
    <a class="logo" href="../index.html" aria-label="Key Technologies.si — home">
      {LOGO_F}
      <span class="logo-word">KEY TECHNOLOGIES<span class="logo-si">.SI</span></span>
    </a>
    <ul class="foot-links">
      <li><a href="../index.html#services">Services</a></li>
      <li><a href="../index.html#audit">Free Website Audit</a></li>
      <li><a href="../key-platform/index.html#library">Demos</a></li>
      <li><a href="index.html">Guides</a></li>
      <li><a href="../index.html#about">About</a></li>
      <li><a href="../index.html#locations">Locations</a></li>
      <li><a href="../index.html#faq">FAQ</a></li>
      <li><a href="../rewards.html">Key Rewards</a></li>
      <li><a href="../privacy.html">Privacy</a></li>
      <li><a href="../terms.html">Terms</a></li>
    </ul>
    <a class="foot-phone" href="../book.html">Book a Call</a>
    <p class="foot-fine">Manhattan Beach, California &middot; Las Vegas, Nevada &middot; Remote worldwide &middot; Any language</p>
    <p class="foot-fine">&copy; <span id="kpYear"></span> Key Technologies. All rights reserved.</p>
  </div>
</footer>
<script>(function(){{var b=document.getElementById("burgerBtn"),m=document.getElementById("mobileMenu");if(!b||!m)return;
function c(){{m.classList.remove("open");b.setAttribute("aria-expanded","false");b.setAttribute("aria-label","Open menu")}}
function o(){{m.classList.add("open");b.setAttribute("aria-expanded","true");b.setAttribute("aria-label","Close menu")}}
b.addEventListener("click",function(){{m.classList.contains("open")?c():o()}});
m.querySelectorAll("a").forEach(function(a){{a.addEventListener("click",c)}});
document.addEventListener("keydown",function(e){{if(e.key==="Escape")c()}});
var y=document.getElementById("kpYear");if(y)y.textContent=new Date().getFullYear();
try{{if(localStorage.getItem("lvr_wallet_token")){{var a=document.getElementById("mmAccount");if(a){{a.href=a.href.replace("rewards.html","my-account.html");a.querySelector("span").textContent="My Account";a.querySelector("small").textContent="Logged in"}}}}}}catch(e){{}}
}})();</script>
</body></html>
'''

def crumbs_html(items):
    return '<nav class="crumbs" aria-label="Breadcrumb">' + ' &rsaquo; '.join(f'<a href="{h}">{esc(n)}</a>' for n, h in items[:-1]) + (' &rsaquo; ' if len(items) > 1 else '') + f'<span>{esc(items[-1][0])}</span></nav>'

def graph(title, desc, path, headline, faq, crumb_names, date=None):
    date = date or DATE
    url = BASE + path
    g = [{"@type": "Article", "headline": headline, "description": desc, "mainEntityOfPage": url, "url": url,
          "datePublished": date, "dateModified": date, "image": BASE + "og-image-3.png",
          "author": {"@type": "Organization", "name": "Key Technologies", "url": BASE},
          "publisher": {"@type": "Organization", "name": "Key Technologies", "url": BASE, "logo": {"@type": "ImageObject", "url": BASE + "icon-512.png"}}},
         {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": n, "item": u} for i, (n, u) in enumerate(crumb_names)]}]
    if faq:
        g.append({"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": re.sub(r'<[^>]+>', '', a)}} for q, a in faq]})
    return g

def faq_html(faq):
    return '<h2>Common questions</h2>' + ''.join(f'<h3>{esc(q)}</h3><p>{a}</p>' for q, a in faq)

def cta(extra=''):
    return ('<div class="guide-cta"><h2>Want a second pair of eyes on your website?</h2>'
            '<p>The Free Website Audit looks at your site from the outside and grades it. Or book a free call and we will talk through your situation. No obligation.</p>'
            '<div class="row"><a class="btn btn-primary" href="../index.html#audit">Run the Free Website Audit</a><a class="btn btn-ghost" href="../book.html">Book a free call</a></div></div>' + extra)

def more(links):
    return '<h2>More guides</h2><div class="more">' + ''.join(f'<a href="{h}"><b>{esc(t)}</b><span>{esc(d)}</span></a>' for t, d, h in links) + '</div>'

GUIDES = {}

# ================= Guide 1: PHP2Shell =================
G1 = dict(slug='php2shell-small-business-websites',
  title='PHP2Shell: What Website Owners Do Now | Key Technologies.si',
  desc='Two critical PHP flaws were patched on October 21, 2026. How to check your PHP version, what to ask your host and what to do next.',
  h1='PHP2Shell: what small-business website owners should do now',
  short='What the October 2026 PHP security flaws mean for a WordPress or PHP website, and a 10-minute checklist.')
G1['faq'] = [
 ('Do I need to update WordPress for PHP2Shell?', 'No. The flaws are in PHP, the software the server runs, not in WordPress itself. The fix comes from updating PHP on your hosting. Keep updating WordPress as usual too, but that alone does not close this.'),
 ('Can I wait a few weeks to update PHP?', 'The PHP project rates both flaws 9.2 out of 10 and says they can let an outsider run code without logging in, and it strongly encourages updating right away. News sites also report attackers trying them. Ask your host to apply the update now rather than waiting.'),
 ('How do I know if my website was already hacked?', 'The announcement alone cannot tell you that. Look for the warning signs listed above, ask your host to check their logs, and consider a professional review if anything looks wrong.'),
 ('Does the Free Website Audit tell me if I am patched?', 'No. It looks at your site from the outside for common PHP and WordPress exposure signs, but it cannot see inside your server. Your host or your hosting control panel is the place to confirm your PHP version.')]
G1['body'] = f'''<article class="wrap guide">
{crumbs_html([('Home','../index.html'),('Guides','index.html'),('PHP2Shell','')])}
<h1>{esc(G1['h1'])}</h1>
<p class="byline">Key Technologies &middot; Published and checked against PHP&rsquo;s release notes on November 3, 2026</p>
<div class="tldr"><b>Short answer:</b> PHP, the software that runs a very large number of websites including WordPress, had <b>two critical security flaws announced and fixed on October 21, 2026</b>. If your website runs on PHP, <b>ask your host which PHP version you are on and whether it has the October 21 update</b>. Updating WordPress alone does not fix it.</div>

<h2>What was announced</h2>
<ul>
<li>The PHP project released security updates on <b>October 21, 2026</b>.</li>
<li>They fix two critical flaws, CVE-2026-109618 and CVE-2026-109619, both rated <b>9.2 out of 10</b> on the CVSS v4.0 scale.</li>
<li>PHP&rsquo;s release notes say the flaws can allow <b>unauthenticated remote code execution</b>. In plain words: an outsider could make the server run commands without logging in. Setups that serve web pages are potentially affected, including PHP-FPM, Apache with mod_php, php-cgi, FrankenPHP and LiteSpeed.</li>
<li>The fixed versions are <b>8.5.12, 8.4.27, 8.3.36 and 8.2.35</b>. The project strongly encourages updating immediately.</li>
<li>PHP 8.2 is scheduled to reach the end of its official support on December 31, 2026.</li>
</ul>
<p class="note">Several technology blogs also report that WordPress.org does not plan a WordPress update, because the problem is in PHP and not in WordPress code. That is a report, so confirm with your host, but it matches how the fix works: it is installed on the server, not in WordPress.</p>

<h2>Are attackers actually using it?</h2>
<p>Security news sites report that attackers began trying these flaws, in some reports even before the fix was public, and that at least some attempts have worked. Reports differ on how widespread the damage is, so treat the exact numbers with caution. The practical point is the same either way: this is not a purely theoretical problem, and the fix is simple to ask for.</p>
<p>PHP&rsquo;s developers also reportedly suggested a temporary setting change on servers that could not be updated right away. That is something for your host or developer to apply, not something to edit yourself, so mention it when you ask them.</p>

<h2>Is my website affected?</h2>
<p>You are in the group to check if your site runs on PHP. WordPress does. So do many other website tools and a lot of custom-built sites. Here is the 10-minute check.</p>
<ol>
<li><b>Find out if your site uses PHP.</b> If it is WordPress, Joomla, Drupal or a custom site your developer built on a regular web host, the answer is almost certainly yes. If you are on a hosted website builder or a fully managed WordPress service, the company runs the servers for you. Many of them publish a notice when they have applied a fix, so look for theirs instead of assuming.</li>
<li><b>Find your PHP version.</b> Your hosting control panel usually shows it. In WordPress, go to Tools, then Site Health, then the Info tab, then Server.</li>
<li><b>Compare it to the fixed versions.</b> You want at least 8.5.12, 8.4.27, 8.3.36 or 8.2.35, depending on which branch you are on.</li>
<li><b>Look at older versions closely.</b> If you are on PHP 7.4, 8.0 or 8.1, those branches were not in the list of fixed releases, and they are already past or near the end of official support. Plan to move to a supported version instead of waiting for a fix.</li>
<li><b>Ask your host in writing.</b> Hosts handle this differently, and a written answer is worth having. A message you can copy:</li>
</ol>
<div class="msg">Hello, I run a website on your hosting (domain: ________). Has the October 21, 2026 PHP security release (the fix for CVE-2026-109618 and CVE-2026-109619) been applied to my account? What PHP version is my site running now? If it is not patched, how and when will it be?</div>

<h2>If you cannot update right away</h2>
<ul>
<li><b>Move the site to a host that patches PHP for you.</b> This is often the simplest fix for a small business.</li>
<li><b>Ask whether a web application firewall can be turned on in the meantime.</b> It can reduce risk, but it is a stopgap, not a fix.</li>
<li><b>Take down or replace parts you do not need.</b> Old plugins, test pages and forgotten sub-sites give attackers more to find.</li>
<li><b>Plan the move off PHP if you do not need it.</b> Many small business sites are mostly pages and a contact form. A site built as simple static pages has no PHP on its server to attack. That is how keytechnologies.si is built, so this flaw does not touch it. Static pages are not a cure for everything, but there is much less to attack. See our <a href="../key-platform/demos/php-wordpress-migration.html">WordPress and PHP migration demo</a>.</li>
</ul>

<h2>Signs something may already be wrong</h2>
<ul>
<li>Admin users you do not recognize.</li>
<li>Unfamiliar files or folders on the server, especially with random names.</li>
<li>Visitors being sent to other websites, or strange pages showing in Google for your domain.</li>
<li>Your host warning you about unusual activity or a suspended account.</li>
<li>Your site suddenly slow or sending email you did not write.</li>
</ul>
<p>If you see any of these, change your passwords, tell your host, and get a professional to review the site. This guide is general information, not a security guarantee, and no one can promise a site will never be attacked.</p>

{faq_html(G1['faq'])}

<h2>Sources</h2>
<ul class="src">
<li>PHP project release notes: <a href="https://github.com/php/php-src/releases/tag/php-8.5.12">PHP 8.5.12</a> and <a href="https://github.com/php/php-src/releases/tag/php-8.4.27">PHP 8.4.27</a></li>
<li>PHP project site: <a href="https://www.php.net/">php.net</a> (check it for the latest advice; details can change)</li>
<li>News reports on attacks: <a href="https://bleepingcomputer.com/news/security/php2shell-security-flaws-now-sucessfully-exploited-in-the-wild">BleepingComputer</a> and <a href="https://www.recordedfuture.com/blog/php2shell-vulnerability-exploitation">Recorded Future</a> (secondary sources; scale of attacks is reported differently)</li>
</ul>
<p class="note">Facts above were checked against the PHP project&rsquo;s release notes on November 3, 2026. Hosting status and recommendations change quickly, so confirm with your host.</p>

{cta()}
{more([('AI for restaurants: 6 practical ways to save time','Phones, bookings, reviews, email and social posts, with a demo of each.','ai-for-restaurants.html'),('What is AI/SI? A plain-English guide','What AI and superintelligence mean and how to tell real help from hype.','what-is-ai-si.html'),('How to choose an AI consultant: 10 questions to ask','A plain checklist for small-business owners, including the warning signs.','choose-an-ai-consultant.html')])}
</article>'''
GUIDES['G1'] = G1

# ================= Guide 2: AI receptionist cost =================
G2 = dict(slug='ai-receptionist-cost',
  title='AI Receptionist Cost: What Sets the Price | Key Technologies.si',
  desc='No single price exists for an AI receptionist. See what drives the cost, how vendors charge, hidden costs and the questions to ask.',
  h1='How much does an AI receptionist cost? What actually sets the price',
  short='What drives the price of an AI phone receptionist, how vendors charge, and the questions to ask before you buy.')
G2['faq'] = [
 ('Is an AI receptionist cheaper than a human receptionist?', 'It depends on your call volume and what you need the calls to do. An AI receptionist is often used for after-hours calls and overflow, and it does not replace a person who greets customers in your shop. Compare it to the cost of the calls you miss today, not only to a salary.'),
 ('Why do vendors not publish one price?', 'Because the work differs a lot from business to business: call volume, connected tools, what the assistant is allowed to do and who maintains it. Be careful with any quote given without asking about those.'),
 ('Do I need to tell callers it is an AI?', 'Plan to. Rules on AI disclosure and on recording calls differ by state, so decide your wording and consent steps before going live and ask a lawyer about your situation.'),
 ('Can I try one before paying?', 'You can try our demo to see how it behaves. It is a scripted demo with a made-up business and is not a real phone line.')]
G2['body'] = f'''<article class="wrap guide">
{crumbs_html([('Home','../index.html'),('Guides','index.html'),('AI receptionist cost','')])}
<h1>{esc(G2['h1'])}</h1>
<p class="byline">Key Technologies &middot; Published November 3, 2026</p>
<div class="tldr"><b>Short answer:</b> there is no single price, and be wary of any vendor who quotes one without asking questions. The cost depends mostly on <b>how many calls you get, what the assistant is allowed to do, what it connects to, and who looks after it</b>. This guide shows you what to ask so you can compare quotes fairly. We do not publish a price list here, because the right number depends on those answers.</div>

<h2>What an AI receptionist does</h2>
<p>An AI receptionist answers your business phone, says that it is an AI, answers common questions from information you approved (hours, services, location), collects the caller&rsquo;s details, and can propose an appointment. Anything urgent, unclear or sensitive goes to a real person. You can see this in our <a href="../key-platform/voice/">AI phone receptionist demo</a>, which uses a made-up business and is not a real phone line.</p>

<h2>What drives the price</h2>
<ol>
<li><b>Call volume.</b> More calls and longer calls mean more usage. Ask whether you pay per minute, per call or per month.</li>
<li><b>What it is allowed to do.</b> Answering common questions is simple. Booking into a calendar, texting confirmations or taking payments each add setup and risk.</li>
<li><b>Connections to your tools.</b> Calendar, customer list (CRM), email and text messaging each need to be connected and kept working.</li>
<li><b>Phone line setup.</b> Forwarding your existing number, getting a new number or moving a number between providers can each carry a one-time or monthly cost.</li>
<li><b>Human handoff and after-hours rules.</b> Who gets the urgent call at 9 p.m.? Setting that up well takes thought.</li>
<li><b>Languages and voices.</b> Extra languages or a custom voice can cost more.</li>
<li><b>Rules you must follow.</b> Telling callers it is an AI and getting consent to record calls vary by state. Getting this right takes setup time.</li>
<li><b>Who looks after it.</b> Someone has to watch the calls, fix wrong answers and update information when your hours or prices change. Check whether that is included.</li>
</ol>

<h2>How vendors usually charge</h2>
<ul>
<li><b>A monthly plan</b> with a set number of calls or minutes included.</li>
<li><b>Pay per minute or per call</b>, which can be cheap when quiet and surprising when busy.</li>
<li><b>A one-time setup fee</b> plus a monthly service fee.</li>
<li><b>Per booked appointment or per lead</b>, which sounds fair but needs a clear definition of what counts.</li>
</ul>

<h2>Costs people miss</h2>
<ul>
<li>Overage charges when you go past included calls or minutes.</li>
<li>Extra fees for each connected tool or each extra number.</li>
<li>Charges for changes after setup (new hours, new services).</li>
<li>Minimum contract lengths and cancellation terms.</li>
<li>Your own time to review calls and correct the assistant at the start.</li>
</ul>

<h2>Questions to ask any vendor</h2>
<ol>
<li>What is included in the monthly price, and what counts as extra?</li>
<li>What happens when I go over my calls or minutes?</li>
<li>Will it tell callers it is an AI, and how are call recordings and consent handled?</li>
<li>What will it never answer on its own, and where do those calls go?</li>
<li>Which of my tools does it connect to, and who maintains those connections?</li>
<li>Who fixes a wrong answer, and how fast?</li>
<li>Can I leave, and do I keep my phone number and my data?</li>
<li>Can I hear real sample calls, not only a recorded demo?</li>
</ol>

<h2>How to estimate what it is worth to you</h2>
<p>Use your own numbers, not a vendor&rsquo;s. For a week, count: (1) the calls you miss or send to voicemail, (2) roughly how many of those would have become a paying customer, and (3) what an average customer is worth. Multiply them together. That is the order of magnitude of what missed calls cost you, and it tells you how much an AI receptionist could be worth. If the figure is small, a simpler fix such as a better voicemail message may be enough, and we will tell you so.</p>

<h2>Where Key Technologies fits</h2>
<p>We set up and look after AI phone and text answering for small businesses. We quote after learning your call volume, your workflow and the rules that apply to you, so the number is real. The first conversation is free, with no obligation.</p>

{faq_html(G2['faq'])}

<div class="guide-cta"><h2>Want a real quote for your business?</h2>
<p>Try the demo first, then book a free call. We will ask about your calls and tell you honestly if an AI receptionist is worth it for you.</p>
<div class="row"><a class="btn btn-primary" href="../book.html">Book a free call</a><a class="btn btn-ghost" href="../key-platform/voice/">Try the receptionist demo</a></div></div>
{more([('PHP2Shell: what small-business website owners should do now','Two critical PHP flaws were patched on October 21, 2026. A 10-minute checklist.','php2shell-small-business-websites.html'),('AI for restaurants: 6 practical ways to save time','Phones, bookings, reviews, email and social posts, with a demo of each.','ai-for-restaurants.html'),('What is AI/SI? A plain-English guide','What AI and superintelligence mean and how to tell real help from hype.','what-is-ai-si.html'),('How to choose an AI consultant: 10 questions to ask','A plain checklist for small-business owners, including the warning signs.','choose-an-ai-consultant.html')])}
</article>'''
RETIRED_GUIDES = ['ai-receptionist-cost']  # taken down at Shane's request (2026-11-05): anything to do with pricing

# ================= Guide 3: AI for restaurants =================
G3 = dict(slug='ai-for-restaurants',
  title='AI for Restaurants: 6 Practical Uses | Key Technologies.si',
  desc='Six practical uses of AI for a restaurant: phones, reminders, review replies, catering email, social posts and a menu assistant. A demo of each.',
  h1='AI for restaurants: 6 practical ways to save time',
  short='Six practical uses of AI in a restaurant, what it should and should not do, and a demo of each.')
G3['faq'] = [
 ('Will AI replace my staff?', 'No. The useful jobs are the repetitive ones: answering the same questions, sending reminders and drafting replies. Guests still want a person for a welcome, a problem or a special occasion.'),
 ('Can AI answer questions about allergies?', 'Not on its own. Allergy and food-safety questions should come from your approved menu information, and anything uncertain or urgent should go straight to a person on your team.'),
 ('Does AI work with OpenTable or my reservation system?', 'It depends on the system and what it allows. Many restaurants already use a reservation platform, and AI is often best placed beside it, handling phone questions and reminders. We would check your setup first.'),
 ('Is this expensive to try?', 'Start small. Pick the one task that costs you the most time, such as missed phone calls or review replies, and try that first. Our demos are free to try and use made-up data.')]
G3['body'] = f'''<article class="wrap guide">
{crumbs_html([('Home','../index.html'),('Guides','index.html'),('AI for restaurants','')])}
<h1>{esc(G3['h1'])}</h1>
<p class="byline">Key Technologies &middot; Published November 3, 2026</p>
<div class="tldr"><b>Short answer:</b> the best uses of AI in a restaurant are the <b>repetitive, rules-based jobs</b>: answering the same phone questions, sending reminders, drafting replies and posts. A person should stay in charge of anything involving food safety, money, complaints and guests who need real hospitality. Start with one job, not six.</div>

<p>Restaurant owners are busy and the phone does not stop. Here are six jobs where AI can help today. Each one has a demo on this site with made-up data, so you can see how it behaves before you think about your own business.</p>

<h2>1. Answering the phone</h2>
<p><b>What it does:</b> picks up when your team is busy or closed, says it is an AI, answers questions about hours, location, parking and menu, takes a message and passes urgent calls to a person.</p>
<p><b>What stays human:</b> complaints, large events, anything about allergies or safety, and any call the assistant is unsure about.</p>
<p><a class="tap" href="../key-platform/voice/">Try the AI phone receptionist demo</a></p>

<h2>2. Booking and reminders</h2>
<p><b>What it does:</b> lets a guest pick a time, sends a confirmation, and sends reminders so fewer people forget. It can also free up a table when someone cancels.</p>
<p><b>What stays human:</b> special requests and your rules for large parties. If you already use a reservation platform, AI works best beside it rather than replacing it.</p>
<p><a class="tap" href="../key-platform/demos/booking-scheduling.html">Try the booking and reminders demo</a></p>

<h2>3. Replying to reviews</h2>
<p><b>What it does:</b> collects new reviews in one place and drafts a polite reply in your voice, so you answer every review quickly.</p>
<p><b>What stays human:</b> you approve every reply, and negative reviews go to you first. It should never write fake reviews or offer rewards for good ones, which the review sites forbid.</p>
<p><a class="tap" href="../key-platform/demos/reviews-reputation.html">Try the review management demo</a></p>

<h2>4. Catering and event email</h2>
<p><b>What it does:</b> sorts incoming email into catering requests, vendor questions and everything else, and drafts a first reply with your menu and policies.</p>
<p><b>What stays human:</b> quotes, contracts and refunds. A person reads and approves each reply before it is sent.</p>
<p><a class="tap" href="../key-platform/email/">Try the AI email assistant demo</a></p>

<h2>5. Social media posts</h2>
<p><b>What it does:</b> drafts captions and post ideas around your dishes, specials and events in your tone, on a weekly calendar.</p>
<p><b>What stays human:</b> your real photos and your approval. Guests can tell generic content from the real thing, so use AI for the first draft and your own food for the picture.</p>
<p><a class="tap" href="../key-platform/demos/content-creators.html">Try the content creator demo</a> &middot; <a href="../key-platform/demos/social-media.html">Try the social media demo</a></p>

<h2>6. A menu and policy assistant</h2>
<p><b>What it does:</b> answers staff and guests from your own documents: menu, hours, gift card rules, parking, event packages. If the answer is not in the documents, it says so.</p>
<p><b>What stays human:</b> keep the source documents current, and have a person handle anything about allergens that is not clearly written down.</p>
<p><a class="tap" href="../key-platform/demos/data-knowledge.html">Try the knowledge assistant demo</a></p>

<h2>Where not to use AI</h2>
<ul>
<li><b>Allergy and food-safety answers that are not in your approved information.</b> Send them to a person.</li>
<li><b>Refunds, comps and disputes.</b> A person decides.</li>
<li><b>Fake reviews or fake testimonials.</b> Never.</li>
<li><b>Anything you would not be comfortable explaining to the guest.</b> If a guest would feel tricked, do not do it.</li>
</ul>

<h2>How to start</h2>
<ol>
<li>Pick the one task that costs you the most time or the most missed business.</li>
<li>Try its demo so you know what good looks like.</li>
<li>Write down what must always go to a person.</li>
<li>Start small, review the results every week for the first month, then decide on the next task.</li>
</ol>

{faq_html(G3['faq'])}

<div class="guide-cta"><h2>Want to talk about your restaurant?</h2>
<p>Tell us where your time goes and we will say honestly whether AI can help and where to start. The first call is free.</p>
<div class="row"><a class="btn btn-primary" href="../book.html">Book a free call</a><a class="btn btn-ghost" href="../key-platform/index.html#library">See all the demos</a></div></div>
{more([('PHP2Shell: what small-business website owners should do now','Two critical PHP flaws were patched on October 21, 2026. A 10-minute checklist.','php2shell-small-business-websites.html'),('What is AI/SI? A plain-English guide','What AI and superintelligence mean and how to tell real help from hype.','what-is-ai-si.html'),('How to choose an AI consultant: 10 questions to ask','A plain checklist for small-business owners, including the warning signs.','choose-an-ai-consultant.html')])}
</article>'''
GUIDES['G3'] = G3

# ================= Guide 4: What is AI/SI? =================
G4 = dict(slug='what-is-ai-si', date='2026-11-05',
  title='What Is AI/SI? Plain-English Guide | Key Technologies.si',
  desc='AI/SI explained without hype: what AI and superintelligence mean, what AI can and cannot do for a small business today, and how to tell real from hype.',
  h1='What is AI/SI? A plain-English guide for business owners',
  short='What AI and superintelligence mean, what AI can and cannot do for a small business today, and how to tell real help from hype.')
G4['faq'] = [
 ('What does AI/SI stand for?', 'AI/SI stands for Artificial Intelligence / Super Intelligence. Key Technologies uses it as its name for putting the most advanced AI available to work as a practical business tool. It is not a claim that anyone has built superintelligence.'),
 ('Is AI/SI the same as AGI?', 'No. AGI usually means an AI as capable as a person across most tasks. Superintelligence means beyond the best humans. Neither is a product you can buy today, and Key Technologies does not claim to sell either one.'),
 ('Is Key Technologies building superintelligent AI?', 'No. We build practical systems for businesses (phone answering, content, CRM, automation) using the strongest AI/SI tool available, with a person approving anything important.'),
 ('Can AI make mistakes?', 'Yes. AI can write a confident answer that is wrong, so anything that goes to a customer, touches money, or involves legal or medical matters should be checked by a person. Good systems are built with that in mind.'),
 ('Do I need to know how to use AI?', 'No. Start from the problem (missed calls, slow follow-up, repetitive work), not the tool. A free conversation is enough to find out whether AI helps and where.'),
 ('Where should a small business start?', 'Pick one repetitive job that costs you time or customers, try a small version, and measure the result before doing more. Our free Website Audit and a free call are two easy first steps.')]
G4['body'] = f"""<article class="wrap guide">
{crumbs_html([('Home','../index.html'),('Guides','index.html'),('What is AI/SI?','')])}
<h1>{esc(G4['h1'])}</h1>
<p class="byline">Key Technologies &middot; Published November 5, 2026</p>
<div class="tldr"><b>Short answer:</b> <b>AI/SI</b> stands for <b>Artificial Intelligence / Super Intelligence</b>. It is how Key Technologies describes putting the most advanced AI available to work as a <b>practical business tool</b>. It is <b>not</b> a claim that superintelligent AI exists today. This guide explains the terms in plain language, what AI can and cannot do for a small business right now, and how to tell real help from hype.</div>

<h2>What &ldquo;AI&rdquo; means</h2>
<p>Artificial intelligence, or AI, is software that can do tasks that normally need human judgment: writing and summarizing text, answering questions, sorting messages, spotting patterns, understanding speech. The tools in the news today, such as chatbots and voice assistants, are AI.</p>

<h2>What &ldquo;superintelligence&rdquo; means</h2>
<p>In research, <b>superintelligence</b> is a hypothetical AI that is better than the best humans at almost every thinking task. It is a topic of serious debate, and it does <b>not</b> exist today. Related words you may see: <b>AGI</b> (artificial general intelligence), usually meaning an AI as capable as a person across most tasks. Be wary of anyone who says they are selling either one.</p>

<h2>Why we write &ldquo;AI/SI&rdquo;</h2>
<p>At Key Technologies the two letters work as a pair. The <b>AI</b> side is the strategy and automation we build around how your business actually works. The <b>SI</b> side is the tool itself: the most advanced, frontier-level AI we put to work for you, backed by real security and infrastructure basics so the result holds up and is not just a demo that looks good once. It is also built into our own address, keytechnologies.si.</p>

<h2>What it looks like in a small business</h2>
<ul>
<li><b>Phones and texts:</b> an assistant answers common questions, takes details and passes anything urgent to a person.</li>
<li><b>Reviews and email:</b> drafts replies in your own voice that you approve before anything is sent.</li>
<li><b>Content:</b> posts, captions and graphics made on a schedule, with you deciding how much freedom it has.</li>
<li><b>Customer list (CRM):</b> leads captured, sorted and followed up so nobody goes cold.</li>
<li><b>Busywork:</b> connecting the steps that already exist so people stop re-typing the same information.</li>
</ul>
<p>You can try each of these in our <a href="../key-platform/">interactive demos</a>. They use made-up data and nothing is sent, booked or charged.</p>

<h2>What AI is good at today, and where it needs a person</h2>
<ul>
<li><b>Good at:</b> drafting, summarizing, sorting, answering from information you approved, and doing the same small job the same way every time.</li>
<li><b>Needs a person:</b> anything that goes to a customer for the first time, anything involving money, contracts, or legal or medical matters, and any decision that depends on judgment about your relationships.</li>
<li><b>Can be wrong:</b> AI can write a confident answer that is false. A well-built system limits what the AI may do and keeps a person in charge of the rest.</li>
</ul>

<h2>How to tell real help from hype</h2>
<ol>
<li><b>Does it start with a problem or a tool?</b> A good provider asks what is going wrong in your business first.</li>
<li><b>Can you see it working?</b> Ask for a demo or a live example, not only slides.</li>
<li><b>Are the limits stated?</b> Honest providers say what AI will not do and where a person stays in charge.</li>
<li><b>Who owns your accounts and data?</b> They should stay in your name.</li>
<li><b>Are the claims believable?</b> Be careful with promises of guaranteed results, instant revenue or &ldquo;replacing your whole team.&rdquo;</li>
</ol>

<h2>Where Key Technologies fits</h2>
<p>We help small and mid-sized businesses use AI in practical, safe ways: strategy, automation, AI assistants, phone and email help, custom software, security and training. The first conversation is free, with no obligation. Key Technologies does not guarantee results.</p>

{faq_html(G4['faq'])}

<div class="guide-cta"><h2>Curious what AI could do for your business?</h2>
<p>Book a free call and we will talk it through, or run the Free Website Audit to see where your site stands.</p>
<div class="row"><a class="btn btn-primary" href="../book.html">Book a free call</a><a class="btn btn-ghost" href="../index.html#audit">Run the Free Website Audit</a></div></div>
{more([('How to choose an AI consultant: 10 questions to ask','A plain checklist for small-business owners, including the warning signs.','choose-an-ai-consultant.html'),('AI for restaurants: 6 practical ways to save time','Phones, bookings, reviews, email and social posts, with a demo of each.','ai-for-restaurants.html'),('What is AI/SI? A plain-English guide','What AI and superintelligence mean and how to tell real help from hype.','what-is-ai-si.html'),('How to choose an AI consultant: 10 questions to ask','A plain checklist for small-business owners, including the warning signs.','choose-an-ai-consultant.html')])}
</article>"""
GUIDES['G4'] = G4

# ================= Guide 5: choosing an AI consultant =================
G5 = dict(slug='choose-an-ai-consultant', date='2026-11-05',
  title='Choose an AI Consultant: 10 Questions | Key Technologies.si',
  desc='Ten plain questions to ask before hiring an AI consultant or agency, what a good answer sounds like, and the warning signs to watch for.',
  h1='How to choose an AI consultant: 10 questions to ask',
  short='A plain checklist for small-business owners: ten questions to ask, what good answers sound like, and the warning signs.')
G5['faq'] = [
 ('Do I need an AI consultant, or can I use a chatbot myself?', 'You can start on your own for drafting and brainstorming. A consultant helps when AI has to connect to your phones, customer list or website, when customers will see the output, or when security and accuracy matter.'),
 ('What should I prepare before the first call?', 'Write down the one or two jobs that cost you the most time or customers, the tools you use today, and what a good result would look like. You do not need to know how you want to use AI.'),
 ('Should I be worried if a consultant will not name a price on the first call?', 'No. A fair quote needs to know what you want built. Be careful if there is no written scope afterwards, or if the price keeps changing without a change in what you asked for.'),
 ('Who should own the accounts and data?', 'You. Your accounts, domain, customer list and data should stay in your name. A good consultant needs login access to do the work, but should never become the owner.'),
 ('How can I check a consultant is real?', 'Ask to see work you can try yourself, such as a demo or a system they run for their own business, and talk to them directly, not only to a sales form.')]
G5['body'] = f"""<article class="wrap guide">
{crumbs_html([('Home','../index.html'),('Guides','index.html'),('How to choose an AI consultant','')])}
<h1>{esc(G5['h1'])}</h1>
<p class="byline">Key Technologies &middot; Published November 5, 2026</p>
<div class="tldr"><b>Short answer:</b> choose the consultant who <b>starts with your problem, shows you something real, says what AI will not do, and leaves you owning your accounts and data</b>. The ten questions below help you check each of those. We are an AI consultancy ourselves, so we have written this to be useful whoever you hire.</div>

<h2>The ten questions</h2>
<ol>
<li><b>What problem do you think I should solve first?</b> A good answer comes from questions about your business. A weak answer starts with a tool or a product name.</li>
<li><b>Can I see something working?</b> Look for a demo you can try or a live system they run themselves. Slides are not proof.</li>
<li><b>What will the AI not do on its own?</b> You want a clear line: what is automatic, what needs your approval, and what stays with a person.</li>
<li><b>What happens when the AI is wrong?</b> AI can be confidently wrong. Ask how mistakes are caught, logged and fixed.</li>
<li><b>Who owns my accounts, domain, customer list and data?</b> The answer should be you, in your name.</li>
<li><b>What access do you need, and how is it kept safe?</b> Real work needs login access. Ask about passwords, who has access, and what happens if something goes wrong.</li>
<li><b>How will we know it is working?</b> Agree on one or two simple measures before you start, such as missed calls or hours saved, and check them after.</li>
<li><b>What will it cost, in writing?</b> Ask for a written scope that says what is included, what is extra, and what ongoing costs there are.</li>
<li><b>What rules apply to my business?</b> Telling callers they are speaking to an AI, recording calls, privacy, and advertising rules differ by place and industry. A good consultant raises these, and you should check with a lawyer where it matters.</li>
<li><b>Can I leave, and what do I keep?</b> You should be able to take your systems, data and phone number with you.</li>
</ol>

<h2>Warning signs</h2>
<ul>
<li>Promises of guaranteed results, instant revenue, or replacing your whole team.</li>
<li>No written scope, or a price that changes without your request changing.</li>
<li>Pressure to decide on the first call.</li>
<li>Reluctance to show anything you can try yourself.</li>
<li>Asking to own or hold your accounts instead of using access you grant.</li>
<li>Skipping the limits: no word about mistakes, privacy or when a person steps in.</li>
</ul>

<h2>What a good first conversation looks like</h2>
<p>It should feel like a diagnosis: questions about how your business runs today, where time or customers are lost, and what has been tried. You should leave knowing whether AI helps, where it helps first, and what a small first step looks like. Sometimes the honest answer is that a simpler fix works better.</p>

<h2>Where Key Technologies fits</h2>
<p>Key Technologies helps small and mid-sized businesses with AI strategy, automation, assistants, custom software, security and training. Our <a href="../key-platform/">demos</a> let you try each service with made-up data, and the founder, Shane Christensen, runs his own custom customer-tracking system. The first conversation is free, with no obligation. We do not guarantee results.</p>

{faq_html(G5['faq'])}

<div class="guide-cta"><h2>Want to talk it through?</h2>
<p>Book a free call and bring your questions, including these ten.</p>
<div class="row"><a class="btn btn-primary" href="../book.html">Book a free call</a><a class="btn btn-ghost" href="../key-platform/">Try the demos</a></div></div>
{more([('What is AI/SI? A plain-English guide','What AI and superintelligence mean and how to tell real help from hype.','what-is-ai-si.html'),('AI for restaurants: 6 practical ways to save time','Phones, bookings, reviews, email and social posts, with a demo of each.','ai-for-restaurants.html')])}
</article>"""
GUIDES['G5'] = G5

# ================= Guide 6: AI glossary =================
G6 = dict(slug='ai-terms-plain-english', date='2026-11-06',
  title='AI Terms in Plain English: A Glossary | Key Technologies.si',
  desc='A plain-English glossary of AI terms for business owners: AI, AI/SI, LLM, AI agent, automation, CRM, hallucination, prompt and more.',
  h1='AI terms in plain English: a glossary for business owners',
  short='Short, jargon-free definitions of the AI words business owners hear most, with a note on what each means for you.')
TERMS = [
 ('AI (artificial intelligence)', 'Software that can do tasks that normally need human judgment, such as writing, summarizing, answering questions, sorting messages or understanding speech.'),
 ('AI/SI', 'Artificial Intelligence / Super Intelligence. Key Technologies uses it as its name for putting the most advanced AI available to work as a practical business tool. It is not a claim that superintelligence exists. See <a href="what-is-ai-si.html">What is AI/SI?</a>'),
 ('Superintelligence', 'A hypothetical AI that is better than the best humans at almost every thinking task. It does not exist today.'),
 ('AGI (artificial general intelligence)', 'A hypothetical AI as capable as a person across most tasks. It is a research goal, not a product you can buy today.'),
 ('LLM (large language model)', 'The kind of AI behind many chatbots. It is trained on large amounts of text and predicts useful words, which is why it can write, summarize and answer questions. It can also be wrong.'),
 ('Chatbot', 'A program you talk to by typing. Some are simple scripts; others use an LLM.'),
 ('AI assistant', 'An AI tool set up for a specific job, such as answering your business phone or drafting replies to reviews, usually with limits on what it may do.'),
 ('AI agent', 'An AI assistant that can take steps on its own, such as looking up information or filling in a form, inside permission levels you set. A good agent asks a person before anything important.'),
 ('Automation', 'Software that does a repeated job on its own, such as sending a reminder or copying details from one system to another. Automation does not need AI, and AI can make it more flexible.'),
 ('CRM (customer relationship management)', 'The system where you keep your customers and leads, and note what happened with each one, so follow-ups do not slip.'),
 ('Prompt', 'The instruction you give an AI. Clear instructions with examples usually get better results.'),
 ('Hallucination', 'When an AI writes something that sounds confident but is false. It is the main reason a person should check anything important.'),
 ('Human in the loop', 'A setup where a person approves what the AI does before it goes out or takes effect.'),
 ('Training data', 'The material an AI learned from. A private AI for your business is set up to use your documents without sharing them with others.'),
 ('RAG (retrieval-augmented generation)', 'A way to let an AI answer from your own documents: it looks up the right passage first, then writes the answer from it. It helps keep answers tied to what you approved.'),
 ('API', 'A way for two programs to talk to each other, such as your website sending a form to your customer list.'),
 ('Voice AI / AI receptionist', 'An AI that answers phone calls, takes details and passes anything urgent to a person. It should tell callers it is an AI.'),
 ('Workflow', 'The steps a job goes through from start to finish, such as inquiry, reply, booking, reminder. Mapping the workflow is the first step in deciding what to automate.'),
 ('Fine-tuning', 'Extra training that adapts an AI to a style or task. Many business jobs do not need it; giving the AI good instructions and your documents is often enough.'),
]
G6['faq'] = [(f'What is {t.split(" (")[0]}?', re.sub(r'<[^>]+>', '', d)) for t, d in TERMS[:6]]
_items = ''.join(f'<dt><b>{esc(t)}</b></dt><dd>{d}</dd>' for t, d in TERMS)
G6['body'] = f"""<article class="wrap guide">
{crumbs_html([('Home','../index.html'),('Guides','index.html'),('AI terms in plain English','')])}
<h1>{esc(G6['h1'])}</h1>
<p class="byline">Key Technologies &middot; Published November 6, 2026</p>
<div class="tldr"><b>Short answer:</b> here are the AI words business owners hear most, each in one or two plain sentences. Skim for the one you just heard, or read it top to bottom. If a term is not here, <a href="../book.html">ask us on a free call</a>.</div>
<dl class="glossary">{_items}</dl>
<h2>Where to go next</h2>
<p>If you are deciding whether AI can help your business, start with <a href="choose-an-ai-consultant.html">ten questions to ask any AI consultant</a>, then try our <a href="../key-platform/">interactive demos</a> (made-up data, nothing is sent or charged). The first conversation with us is free, with no obligation. Key Technologies does not guarantee results.</p>
<div class="guide-cta"><h2>Have a question about an AI term or tool?</h2>
<p>Book a free call and ask. We will tell you honestly what we know.</p>
<div class="row"><a class="btn btn-primary" href="../book.html">Book a free call</a><a class="btn btn-ghost" href="../index.html#audit">Run the Free Website Audit</a></div></div>
{more([('What is AI/SI? A plain-English guide','What AI and superintelligence mean and how to tell real help from hype.','what-is-ai-si.html'),('How to choose an AI consultant: 10 questions to ask','A plain checklist for small-business owners, including the warning signs.','choose-an-ai-consultant.html')])}
</article>"""
GUIDES['G6'] = G6

# ================= Guide 7: AI for law firms =================
G7 = dict(slug='ai-for-law-firms', date='2026-11-06',
  title='AI for Law Firms: Where It Helps | Key Technologies.si',
  desc='Where AI helps a law office (intake, scheduling, routine drafts), what a lawyer must still approve, and the confidentiality questions to ask.',
  h1='AI for law firms: where it helps and what a person must still approve',
  short='Where AI helps a law office, what a lawyer must still approve, and the confidentiality questions to ask before using it.')
G7['faq'] = [
 ('Can AI give legal advice to my clients?', 'It should not. Legal advice is the lawyer\'s job. AI can collect details, answer routine office questions from information you approved, and route anything that needs a lawyer to a lawyer.'),
 ('Is it safe to put client information into an AI tool?', 'It depends on the tool and its terms. Ask where the data goes, whether it is used to train the provider\'s models, who can see it, and how it is deleted. Check your state bar\'s guidance and, if unsure, your ethics counsel.'),
 ('Can AI draft documents?', 'It can produce a first draft of routine letters and summaries. A lawyer must review every word before it goes out, and must verify every citation, because AI can invent sources that do not exist.'),
 ('How can AI help with intake?', 'It can answer calls and texts after hours, collect the basics, and flag urgent matters, so a prospective client is not left waiting. A person decides whether to take the matter.'),
 ('Where should a small firm start?', 'Pick one low-risk, repetitive job, such as after-hours call capture or appointment reminders, keep a person in charge, and measure the result before adding more.')]
G7['body'] = f"""<article class="wrap guide">
{crumbs_html([('Home','../index.html'),('Guides','index.html'),('AI for law firms','')])}
<h1>{esc(G7['h1'])}</h1>
<p class="byline">Key Technologies &middot; Published November 6, 2026</p>
<div class="tldr"><b>Short answer:</b> AI is useful in a law office for the <b>routine, repetitive work around the law</b>: intake, scheduling, reminders and first drafts of routine messages. It should not replace the lawyer&rsquo;s judgment. A person must approve anything that is legal advice, anything filed or sent for the first time, and anything that touches client confidences. This guide is general information, not legal advice.</div>

<h2>Where AI helps a law office</h2>
<ul>
<li><b>Intake:</b> answer calls and texts after hours, collect the basics, and flag urgent matters, so a prospective client is not left waiting. The firm that answers first often gets the call.</li>
<li><b>Scheduling and reminders:</b> consultation booking, confirmations and reminders without staff re-typing.</li>
<li><b>Follow-up:</b> messages to people who have not yet signed, so a lead does not go cold.</li>
<li><b>Routine drafts:</b> a first draft of a standard letter or a summary of a long email thread, for a person to review and rewrite.</li>
<li><b>Reviews and reputation:</b> drafted replies to online reviews that you approve before posting.</li>
</ul>

<h2>What a person must still approve</h2>
<ol>
<li><b>Legal advice.</b> The assistant may answer office questions (hours, how to get documents to you). Legal questions go to a lawyer.</li>
<li><b>Anything filed or sent for the first time.</b> Read it, and check every citation yourself. AI can produce sources that sound real and are not, and courts have criticized filings that contained them.</li>
<li><b>Conflicts and taking the matter.</b> Whether to take a case is a decision for the firm, not the tool.</li>
<li><b>Fees and engagement terms.</b> These come from a person.</li>
<li><b>Anything involving client confidences</b> until you are satisfied how the tool handles them.</li>
</ol>

<h2>Confidentiality questions to ask any vendor</h2>
<ol>
<li>Where does my data go, and who can see it?</li>
<li>Is it used to train the provider&rsquo;s models?</li>
<li>How is it stored, and how is it deleted when I leave?</li>
<li>Can I limit what the assistant may see and do?</li>
<li>What does your agreement say if something goes wrong?</li>
</ol>
<p>Rules on technology and client information differ by state and by matter. Check your state bar&rsquo;s guidance, and ask your ethics counsel if you are unsure.</p>

<h2>A sensible way to start</h2>
<p>Pick one low-risk, repetitive job (after-hours call capture is common), keep a person in charge, and decide in advance how you will measure it. Review what the assistant did each week at the start and correct it. Add more only when the first job is working.</p>

<h2>Where Key Technologies fits</h2>
<p>We build custom intake systems and automation for law firms around how your firm actually works, with permission levels you set so you decide how much runs on its own. See our <a href="../law.html">law firm page</a>, try the <a href="../key-platform/">interactive demos</a> (made-up data), or book a free call. We do not guarantee results and we do not give legal advice.</p>

{faq_html(G7['faq'])}

<div class="guide-cta"><h2>Want to talk it through?</h2>
<p>Book a free call. We will ask how your intake works today and tell you honestly where AI helps and where it does not.</p>
<div class="row"><a class="btn btn-primary" href="../book.html">Book a free call</a><a class="btn btn-ghost" href="../law.html">See the law firm page</a></div></div>
{more([('How to choose an AI consultant: 10 questions to ask','A plain checklist for small-business owners, including the warning signs.','choose-an-ai-consultant.html'),('AI terms in plain English: a glossary','Short, jargon-free definitions of the AI words business owners hear most.','ai-terms-plain-english.html')])}
</article>"""
GUIDES['G7'] = G7

# ================= Guide 8: AI for medical and dental offices =================
G8 = dict(slug='ai-for-medical-dental-offices', date='2026-11-06',
  title='AI for Medical and Dental Offices | Key Technologies.si',
  desc='Where AI helps a medical or dental office (calls, booking, reminders), what staff must still handle, and privacy questions to ask first.',
  h1='AI for medical and dental offices: where it helps and the privacy questions to ask first',
  short='Where AI helps a medical or dental office, what staff and clinicians must still handle, and the privacy questions to ask first.')
G8['faq'] = [
 ('Can AI give medical or dental advice to patients?', 'It should not. Clinical advice is for the clinician. AI can answer office questions from information you approved (hours, location, how to prepare for a visit) and route anything clinical to a person.'),
 ('Is it safe to put patient information into an AI tool?', 'Only if the tool and its agreement meet your obligations. In the United States, providers that handle protected health information generally need the right agreements and safeguards in place. Ask your compliance advisor or attorney before any patient information goes into a new tool.'),
 ('What can AI do without touching patient records?', 'Many useful jobs need no patient records: answering general questions, collecting a name and callback number, sending appointment reminders from a schedule you control, and drafting replies to public reviews.'),
 ('How can AI help with missed calls?', 'It can answer after hours, collect a name and number and the reason for the call, flag anything urgent for a person, and propose appointment times for staff to confirm.'),
 ('Where should a practice start?', 'Pick one low-risk job that does not involve clinical decisions, such as after-hours call capture or reminders, keep a person in charge, and check the results weekly before adding more.')]
G8['body'] = f"""<article class="wrap guide">
{crumbs_html([('Home','../index.html'),('Guides','index.html'),('AI for medical and dental offices','')])}
<h1>{esc(G8['h1'])}</h1>
<p class="byline">Key Technologies &middot; Published November 6, 2026</p>
<div class="tldr"><b>Short answer:</b> AI is most useful in a medical or dental office for the <b>front-desk work around care</b>: answering calls, booking, reminders and replies to reviews. It should not give clinical advice, and patient information should only go into a tool after you have checked the privacy and legal side. This guide is general information, not legal or medical advice, and it does not certify any tool as compliant.</div>

<h2>Where AI helps</h2>
<ul>
<li><b>Calls and texts:</b> answer after hours, take a name, number and reason for the call, and flag anything urgent for a person.</li>
<li><b>Booking and reminders:</b> propose appointment times, send confirmations and reminders from a schedule you control, and reduce no-shows.</li>
<li><b>Patient follow-up messages:</b> general reminders and practice news that a person approves.</li>
<li><b>Reviews and reputation:</b> drafted replies to public reviews for you to edit and approve. Never confirm that someone is a patient in a public reply.</li>
<li><b>Staff time:</b> summaries of long email threads and first drafts of routine office letters, reviewed by a person.</li>
</ul>

<h2>What people must still handle</h2>
<ol>
<li><b>Clinical advice and triage.</b> Anything about symptoms, treatment, medication or urgency goes to a clinician. A good assistant says so and hands off.</li>
<li><b>Emergencies.</b> The assistant should tell callers with an emergency to call emergency services, and route urgent calls to a person.</li>
<li><b>Anything that goes into a patient record.</b> A person reviews and enters it.</li>
<li><b>Anything involving consent, billing disputes or complaints.</b></li>
<li><b>Final say on every message sent to a patient for the first time.</b></li>
</ol>

<h2>Privacy questions to ask first</h2>
<ol>
<li>Will patient information go into this tool, and does the job really need it? Often it does not.</li>
<li>Where does the data go, who can see it, and is it used to train the provider&rsquo;s models?</li>
<li>Does the provider sign the agreements your situation requires (for example, a business associate agreement in the United States where it applies)?</li>
<li>How is data stored, protected and deleted when you leave?</li>
<li>Can you limit what the assistant can see and do, and is there a log of what it did?</li>
</ol>
<p>Rules differ by country, state and type of practice. Check with your compliance advisor or attorney before using any tool with patient information. Nothing here certifies a tool or a practice as compliant.</p>

<h2>A sensible way to start</h2>
<p>Pick one low-risk job that involves no clinical decisions (after-hours call capture is common), keep a person in charge, and review what the assistant did each week at the start. Add more only when the first job is working and your privacy questions are answered.</p>

<h2>Where Key Technologies fits</h2>
<p>We build patient-communication systems and automation for medical and dental offices around how your office actually works, with permission levels you set. See our <a href="../medical-dental.html">medical and dental page</a>, try the <a href="../key-platform/">interactive demos</a> (made-up data), or book a free call. We do not guarantee results, and we do not give legal or medical advice.</p>

{faq_html(G8['faq'])}

<div class="guide-cta"><h2>Want to talk it through?</h2>
<p>Book a free call. We will ask how your front desk works today and tell you honestly where AI helps and where it does not.</p>
<div class="row"><a class="btn btn-primary" href="../book.html">Book a free call</a><a class="btn btn-ghost" href="../medical-dental.html">See the medical and dental page</a></div></div>
{more([('AI for law firms: where it helps and what a person must still approve','Where AI helps a law office, what a lawyer must still approve, and confidentiality questions.','ai-for-law-firms.html'),('How to choose an AI consultant: 10 questions to ask','A plain checklist for small-business owners, including the warning signs.','choose-an-ai-consultant.html')])}
</article>"""
GUIDES['G8'] = G8

# ================= Guide 9: business dashboards =================
G9 = dict(slug='business-dashboard-what-to-track', date='2026-11-06',
  title='What a Business Dashboard Should Show | Key Technologies.si',
  desc='What a small-business dashboard should show for a restaurant, a practice or a firm, how to tell a useful one from a pretty one, and how to start.',
  h1='What a business dashboard should show (and what to leave off)',
  short='A plain guide to what belongs on a small-business dashboard, with examples for restaurants, practices and firms, and how to start.')
G9['faq'] = [
 ('What is a business dashboard?', 'A single screen that pulls numbers from the systems you already use (sales, appointments, reviews, calls) so you can see how the business is doing without opening five different tools.'),
 ('How many numbers should a dashboard show?', 'Fewer than you think. Six to eight numbers you actually act on beat thirty you glance at. If nobody would change a decision because of a number, leave it off.'),
 ('Can a dashboard connect to my point-of-sale or practice software?', 'Often yes, but it depends on the software. Some systems offer a connection, some only let you export a report, and some do neither. Ask the vendor what they support before you plan around it.'),
 ('How often should I look at it?', 'Pick a rhythm and keep it: a quick look each morning for the day ahead, and a longer look weekly for trends. A dashboard nobody opens is just decoration.'),
 ('Where should I start?', 'Write down the three questions you ask most often about the business, such as "how was last night?" or "how many new patients this week?", and build the first screen to answer only those.')]
G9['body'] = f"""<article class="wrap guide">
{crumbs_html([('Home','../index.html'),('Guides','index.html'),('What a business dashboard should show','')])}
<h1>{esc(G9['h1'])}</h1>
<p class="byline">Key Technologies &middot; Published November 6, 2026</p>
<div class="tldr"><b>Short answer:</b> a good dashboard answers the few questions you ask every day, in one glance, using numbers you would actually act on. Start with six to eight, add more only when you miss one.</div>

<h2>What makes a dashboard useful</h2>
<ul>
<li><b>It answers real questions.</b> "Did we have a good night?" or "Are new patients coming in?" Not "what can the software chart?"</li>
<li><b>It compares.</b> A number alone means little. Today against the same day last week, or this week against the one before, tells you whether to worry.</li>
<li><b>It is current and trusted.</b> If the numbers are a week old or often wrong, people stop looking.</li>
<li><b>It fits one screen on a phone.</b> You will mostly check it away from a desk.</li>
</ul>

<h2>Examples of what to track</h2>
<p>These are common starting points, not a rule. Pick what matches how you run things.</p>
<ul>
<li><b>Restaurant:</b> net sales, number of checks, average check, labor as a share of sales, comps and voids, online orders, busiest hours, new reviews.</li>
<li><b>Medical or dental practice:</b> appointments, new patients, no-shows, open slots, patients due for a recall visit, new reviews, missed calls.</li>
<li><b>Chiropractor or specialist clinic:</b> visits, new patients, no-shows, referrals received, follow-ups due.</li>
<li><b>Law firm:</b> new inquiries, consultations booked, how many became clients, follow-ups waiting, response time to a new inquiry.</li>
</ul>

<h2>What to leave off</h2>
<ol>
<li><b>Numbers nobody acts on.</b> If no decision would change, it is clutter.</li>
<li><b>Anything you cannot trust.</b> A wrong number is worse than a missing one.</li>
<li><b>Personal details you do not need.</b> Especially for patients and clients, a dashboard rarely needs names. Counts and trends are enough, and showing less keeps it safer.</li>
</ol>

<h2>Where the numbers come from</h2>
<p>Most dashboards pull from systems you already pay for: a point-of-sale or ordering system, a scheduling or practice-management tool, a review site, a phone system. Whether a given tool can be connected depends on that tool, so ask the vendor what it supports and whether there is a cost. If a system cannot connect, a regular export of its report is often enough to start.</p>

<h2>A sensible way to start</h2>
<p>Write down the three questions you ask most about the business. Build one screen that answers just those, check it for a few weeks against what you already know to be true, and only then add more.</p>

<h2>Where Key Technologies fits</h2>
<p>We build dashboards around the systems you already use, with real connections set up with you and depending on the systems involved. You can try a demo with made-up numbers for a <a href="../key-platform/demos/business-dashboards.html?i=restaurant">restaurant</a>, a <a href="../key-platform/demos/business-dashboards.html?i=dental">dental office</a>, a <a href="../key-platform/demos/business-dashboards.html?i=law">law firm</a> or a <a href="../key-platform/demos/business-dashboards.html?i=chiro">chiropractor</a>. See also our <a href="../restaurants.html">restaurant</a> and <a href="../chiropractors-specialists.html">chiropractor and specialist</a> pages.</p>

{faq_html(G9['faq'])}

<div class="guide-cta"><h2>Want to talk it through?</h2>
<p>Book a free call. Tell us the three questions you ask most about your business and we will tell you honestly what a dashboard for it could look like.</p>
<div class="row"><a class="btn btn-primary" href="../book.html">Book a free call</a><a class="btn btn-ghost" href="../key-platform/demos/business-dashboards.html">Try the dashboard demo</a></div></div>
{more([('AI for restaurants: 6 practical ways to save time','Phones, bookings, reviews, email and social posts, with a demo of each.','ai-for-restaurants.html'),('What is AI/SI? A plain-English guide','What AI and superintelligence mean and how to tell real help from hype.','what-is-ai-si.html')])}
</article>"""
GUIDES['G9'] = G9

# ================= Guide 10: how we work =================
G10 = dict(slug='how-we-work', date='2026-11-06',
  title='How Key Technologies Works With a Business | Key Technologies.si',
  desc='What happens from the first free call to a working system: how Key Technologies starts small, sets permission levels, and keeps you in control.',
  h1='How Key Technologies works with a business, step by step',
  short='What happens from the first free call to a working system, and how you stay in control at every step.')
G10['faq'] = [
 ('Is the first call really free?', 'Yes. The first call is a free, no-obligation conversation about your business and where AI/SI could help. If it is not a fit, we will say so.'),
 ('Do I have to change the software I already use?', 'Not necessarily. We look at what you already use first. Some tools can be connected, some are better left alone, and occasionally replacing one is the better fit. That is worked out with you, not assumed.'),
 ('Who owns my accounts and customer information?', 'You do. Your accounts, customer lists and systems stay in your name. Key Technologies does not host or own them. Doing the work does mean trusting us with real access, the same as hiring any contractor, so we limit access to what a job needs.'),
 ('Will AI act on its own without my approval?', 'Only as much as you allow. Each assistant runs inside permission levels you set: read-only, approval required, or fully on its own. Anything sensitive can wait for a person.'),
 ('Where do we start?', 'With one small, useful piece, such as answering missed calls, following up with new inquiries, or a dashboard for the numbers you check every day. You add more once the first piece is working.')]
G10['body'] = f"""<article class="wrap guide">
{crumbs_html([('Home','../index.html'),('Guides','index.html'),('How we work','')])}
<h1>{esc(G10['h1'])}</h1>
<p class="byline">Key Technologies &middot; Published November 6, 2026</p>
<div class="tldr"><b>Short answer:</b> we start with a free conversation, pick one small useful piece, build it around how your business already works, keep a person in charge of anything important, and only then add more.</div>

<h2>The steps</h2>
<ol>
<li><b>A free call.</b> Thirty minutes about your business: what takes time, where customers or leads slip through, and what you already use. No obligation.</li>
<li><b>A plain-language look at where AI/SI helps and where it does not.</b> Some jobs are a good fit, some should start as a small trial, and some should stay with a person. You get an honest answer, including &ldquo;not yet.&rdquo;</li>
<li><b>One small piece first.</b> Common starting points are answering missed calls and texts, following up with new inquiries, replies to reviews, or a dashboard for the numbers you check every day.</li>
<li><b>Built around your business.</b> We work from how you actually operate, using the systems you already have where that makes sense, instead of fitting you to a generic template.</li>
<li><b>Permission levels you set.</b> Each assistant is read-only, needs your approval, or runs on its own. You decide how much freedom it gets, and anything sensitive can wait for a person.</li>
<li><b>Check it before relying on it.</b> You see what it does on real examples first. AI-made content is labeled wherever a platform or the law asks for it.</li>
<li><b>Add more when it earns its place.</b> Once the first piece works, we add the next one. You can stop at any step.</li>
</ol>

<h2>What stays yours</h2>
<p>Your accounts, customer information and systems stay in your name. Key Technologies does not host or own them. Doing the work means trusting us with real access, the same as hiring any contractor, so access is limited to what each job needs.</p>

<h2>What we will not do</h2>
<ul>
<li>Promise results we cannot show, or invent numbers, clients or reviews.</li>
<li>Recommend a tool just because it is new.</li>
<li>Let an AI send something sensitive without a person approving it, unless you have chosen that.</li>
</ul>

<h2>See it first</h2>
<p>Every service has a live demo with made-up data, so you can see how it behaves before you talk to anyone. Start with the <a href="../key-platform/index.html">demo library</a>, or read our plain-English guides on <a href="what-is-ai-si.html">what AI/SI is</a> and <a href="choose-an-ai-consultant.html">how to choose an AI consultant</a>.</p>

{faq_html(G10['faq'])}

<div class="guide-cta"><h2>Want to talk it through?</h2>
<p>Book a free call. Tell us what takes the most time in your week and we will tell you honestly where AI/SI helps.</p>
<div class="row"><a class="btn btn-primary" href="../book.html">Book a free call</a><a class="btn btn-ghost" href="../key-platform/index.html">Try the demos</a></div></div>
{more([('How to choose an AI consultant: 10 questions to ask','A plain checklist for small-business owners, including the warning signs.','choose-an-ai-consultant.html'),('What a business dashboard should show (and what to leave off)','A plain guide to what belongs on a small-business dashboard, with examples.','business-dashboard-what-to-track.html')])}
</article>"""
GUIDES['G10'] = G10

# ================= Guide 11: AI phone answering for dental and law offices =================
G11 = dict(slug='ai-phone-answering-dental-law', date='2026-11-06',
  title='AI Phone Answering for Dental and Law Offices | Key Technologies.si',
  desc='How AI phone answering works for a dental or law office, what it should and should not do, and what to check before you turn it on.',
  h1='AI phone answering for dental and law offices: what it should and should not do',
  short='How AI phone answering works for a dental or law office, what it should hand to a person, and what to check before turning it on.')
G11['faq'] = [
 ('What can an AI phone assistant do for a dental or law office?', 'Answer when the front desk is busy or the office is closed, give approved information such as hours, location and how to prepare for a visit, collect a name, number and reason for the call, and offer appointment or consultation times for staff to confirm.'),
 ('What should it never do?', 'It should not give medical, dental or legal advice, quote outcomes, handle an emergency on its own, or promise anything on behalf of the office. Those go to a person, and a good assistant says so plainly.'),
 ('Does the caller know it is an AI?', 'They should. Telling callers they are talking to an automated assistant is the honest approach, and in some places rules about recording and automated calls apply. Check the rules where you operate and with your attorney or compliance advisor.'),
 ('Is it safe to let it hear patient or client details?', 'It depends on the tool, its agreement with you, and your obligations. Many useful jobs need only a name, a callback number and a reason for the call. Ask your compliance advisor or attorney before sensitive details go into any new tool.'),
 ('How do I start?', 'Begin with after-hours calls only, give it a short list of approved answers, route anything urgent or sensitive to a person, and review every call it handled for the first few weeks before widening its role.')]
G11['body'] = f"""<article class="wrap guide">
{crumbs_html([('Home','../index.html'),('Guides','index.html'),('AI phone answering for dental and law offices','')])}
<h1>{esc(G11['h1'])}</h1>
<p class="byline">Key Technologies &middot; Published November 6, 2026</p>
<div class="tldr"><b>Short answer:</b> an AI phone assistant is best at the calls nobody can pick up: after hours, at lunch, or while the front desk is with a patient or client. It collects who called and why, answers a short list of approved questions, and hands anything urgent or sensitive to a person.</div>

<h2>Why calls get missed</h2>
<p>In a dental office the front desk is often with a patient. In a law office the attorney is in a meeting or in court. A caller who reaches voicemail often tries the next office on the list, so a missed first call can be a lost new patient or a lost new client. Most practice software tracks appointments and matters after they exist. It does not catch the call that never became one.</p>

<h2>What it can handle</h2>
<ul>
<li><b>After-hours and overflow calls:</b> answer, say it is an automated assistant, and take a message.</li>
<li><b>Approved information:</b> hours, location, parking, what to bring, how to prepare for a visit or a consultation.</li>
<li><b>A clean message:</b> name, callback number and the reason for the call, sent to the right person.</li>
<li><b>Appointment or consultation requests:</b> offer times from a schedule you control, for staff to confirm.</li>
<li><b>Routing:</b> anything urgent goes straight to a person or to emergency instructions.</li>
</ul>

<h2>What it should hand to a person</h2>
<ol>
<li><b>Anything clinical or legal.</b> Symptoms, treatment, medication, case strategy, deadlines and outcomes are for a clinician or an attorney.</li>
<li><b>Emergencies.</b> A caller with a dental or medical emergency should be told to call emergency services, and the office should be alerted.</li>
<li><b>Upset or distressed callers.</b> A person should call back quickly.</li>
<li><b>Billing disputes, consent questions and complaints.</b></li>
<li><b>Anything the assistant is unsure about.</b> Handing off is the correct answer.</li>
</ol>

<h2>Questions to settle before turning it on</h2>
<ol>
<li>Will callers be told clearly that they are speaking to an automated assistant?</li>
<li>Are calls recorded or transcribed, and what do the rules where you operate require?</li>
<li>Where do messages and recordings go, who can see them, and for how long are they kept?</li>
<li>Does the job really need patient or client details, or only a name, a number and a reason?</li>
<li>Who is alerted when something urgent comes in, and how fast?</li>
</ol>
<p>Rules differ by country, state and profession. Check with your compliance advisor or attorney. Nothing here certifies a tool or an office as compliant.</p>

<h2>A sensible way to start</h2>
<p>Begin with after-hours calls only. Give the assistant a short list of approved answers, set clear hand-off rules, and read or listen to every call it handled for the first few weeks. Widen its role only when the results are right.</p>

<h2>Where Key Technologies fits</h2>
<p>We build phone and text answering for dental, medical and law offices around how your office works, with permission levels you set. Hear how it sounds in the <a href="../key-platform/voice.html">AI phone receptionist demo</a> (fictional business, made-up data), or see our <a href="../medical-dental.html">medical and dental page</a> and <a href="../law.html">law firm page</a>.</p>

{faq_html(G11['faq'])}

<div class="guide-cta"><h2>Want to talk it through?</h2>
<p>Book a free call. We will ask how your front desk handles calls today and tell you honestly where an assistant helps and where it does not.</p>
<div class="row"><a class="btn btn-primary" href="../book.html">Book a free call</a><a class="btn btn-ghost" href="../key-platform/voice.html">Try the phone demo</a></div></div>
{more([('AI for medical and dental offices: where it helps and the privacy questions to ask first','Where AI helps a medical or dental office, what staff must still handle, and privacy questions.','ai-for-medical-dental-offices.html'),('AI for law firms: where it helps and what a person must still approve','Where AI helps a law office, what a lawyer must still approve, and confidentiality questions.','ai-for-law-firms.html')])}
</article>"""
GUIDES['G11'] = G11

# ================= Guide 12: key rewards programs =================
G12 = dict(slug='restaurant-rewards-program', date='2026-11-07',
  title='How a Key Rewards Program Works | Key Technologies.si',
  desc='A plain guide to key rewards programs: how points or rewards work, what expiry dates mean, who covers the cost, and what to check before you start.',
  h1='How a key rewards program works, and what to check before you start',
  short='A plain guide to key rewards: how they work, who pays, what expiry dates mean, and the questions to settle first.')
G12['faq'] = [
 ('What is a key rewards program?', 'A way for guests to earn something for coming back, usually points or rewards they can trade for free food. The restaurant decides what a reward is worth, where it can be used and how long it lasts.'),
 ('Who pays for the free food?', 'The restaurant that honors the offer. Before you start, decide how many rewards you are willing to honor and put a cap on it, so you always know the most the program could cost.'),
 ('Should rewards expire?', 'Many programs use an expiry date so rewards do not pile up forever. If you use one, tell guests the date when they earn the rewards and do not shorten it afterward. Rules about expiring rewards differ by place, so check with an attorney.'),
 ('Can rewards be exchanged for cash?', 'Most programs say no: rewards can only be used for free food at the participating restaurants and have no cash value. Keeping them food-only keeps the program simple and avoids stored-value questions.'),
 ('How do you stop people gaming it?', 'Confirm who is really there before rewards are given out, allow one check-in per person per event, and set a cap on what one person can receive. A person on staff approving the guest list is the simplest control.')]
G12['body'] = f"""<article class="wrap guide">
{crumbs_html([('Home','../index.html'),('Guides','index.html'),('How a key rewards program works','')])}
<h1>{esc(G12['h1'])}</h1>
<p class="byline">Key Technologies &middot; Published November 7, 2026</p>
<div class="tldr"><b>Short answer:</b> a rewards program gives guests a reason to return. Decide what a reward can be used for, who covers it, when it expires and how you stop abuse, and write it down in plain terms before the first guest earns anything.</div>

<h2>The pieces of a simple program</h2>
<ul>
<li><b>Earning:</b> how a guest gets rewards, for example by checking in at a guest night or by being thanked for a visit.</li>
<li><b>Using:</b> what the rewards buy. Free food at participating restaurants is the simplest answer.</li>
<li><b>A minimum offer:</b> a smallest reward amount that can be used, so each free offer is worth the restaurant honoring.</li>
<li><b>An expiry date:</b> optional, set when the rewards are issued and shown to the guest.</li>
<li><b>A record:</b> who has how many rewards, when they expire, and what was used.</li>
</ul>

<h2>Sharing a pool at an event</h2>
<p>One easy way to start is a guest night. The restaurant sets aside a pool of rewards. Guests check in, staff confirm who is really there, and the pool is divided equally among confirmed guests, with a cap per person. Whatever is left over is simply not issued.</p>

<h2>What to settle before you start</h2>
<ol>
<li><b>The cost.</b> How many rewards will you honor in total, and per event? Put a ceiling on it.</li>
<li><b>The rules in writing.</b> What rewards can be used for, that they have no cash value, when they expire, and that you can end or change the program.</li>
<li><b>Fairness.</b> How you confirm who is there and prevent a person from claiming twice.</li>
<li><b>Privacy.</b> Collect as little as you need, such as a first name, and say what you keep.</li>
<li><b>The law where you operate.</b> Promotions, loyalty programs and expiry dates are regulated differently by place. Check with an attorney before you launch.</li>
</ol>
<p>Nothing here is legal advice.</p>

<h2>Where Key Technologies fits</h2>
<p>We build rewards systems for restaurants, with guest check-in, staff approval, a dashboard and a message line between you and your guests. You can try a made-up demo in the <a href="../key-platform/demos/key-rewards-events.html">Key Rewards demo</a>. It is a test version until the terms have been reviewed and a restaurant has signed on.</p>

{faq_html(G12['faq'])}

<div class="guide-cta"><h2>Want to talk it through?</h2>
<p>Book a free call. Tell us what you would want a rewards program to do and we will tell you honestly what it would take.</p>
<div class="row"><a class="btn btn-primary" href="../book.html">Book a free call</a><a class="btn btn-ghost" href="../key-platform/demos/key-rewards-events.html">Try the demo</a></div></div>
{more([('AI for restaurants: 6 practical ways to save time','Phones, bookings, reviews, email and social posts, with a demo of each.','ai-for-restaurants.html'),('What a business dashboard should show (and what to leave off)','A plain guide to what belongs on a small-business dashboard.','business-dashboard-what-to-track.html')])}
</article>"""
GUIDES['G12'] = G12

# ================= Guide 13: frequently asked questions =================
G13 = dict(slug='frequently-asked-questions', date='2026-11-07',
  title='Frequently Asked Questions | Key Technologies.si',
  desc='Plain answers to common questions about Key Technologies: the free call, what AI/SI means, who owns your accounts, permission levels, demos and Key Rewards.',
  h1='Frequently asked questions about Key Technologies',
  short='Plain answers about the free call, what AI/SI means, who owns your accounts, permission levels, the demos and Key Rewards.')
G13['faq'] = [
 ('What does AI/SI (Super Intelligence) mean?', '<strong>AI/SI stands for Artificial Intelligence / Super Intelligence.</strong> AI is artificial intelligence, software that can read, write, summarize and answer. <strong>SI is Super Intelligence</strong>, a word for AI that would be far more capable than any person, and the direction the most advanced AI is heading. Today, nearly all useful business tools are AI, and we put the most advanced AI available to work for you. Our plain-English guide, What is AI/SI, goes into more detail.'),
 ('What does Key Technologies do?', 'We help small businesses use AI/SI for the work that takes time: answering missed calls and texts, following up with new inquiries, replying to reviews, dashboards for the numbers you check every day, and guest rewards systems for restaurants. We start with one small, useful piece and add more once it works.'),
 ('Is the first call really free?', 'Yes. The first call is a free, 30-minute, no-obligation conversation about your business and where AI/SI could help. If it is not a fit, we will say so.'),
 ('Do I have to replace the software I already use?', 'Not necessarily. We look at what you already use first. Some tools can be connected, some are better left alone, and occasionally replacing one is the better fit. That is worked out with you, not assumed.'),
 ('Who owns my accounts and customer information?', 'You do. Your accounts, customer lists and systems stay in your name, and Key Technologies does not host or own them. Doing the work does mean trusting us with real access, the same as hiring any contractor, so access is limited to what each job needs.'),
 ('Will AI act on its own without my approval?', 'Only as much as you allow. Each assistant runs inside permission levels you set: read-only, approval required, or fully on its own. Anything sensitive can wait for a person.'),
 ('Are the demos real?', 'The demos are working examples with made-up data, so you can see how each service behaves before you talk to anyone. They never use real customer information. You can find them in the demo library.'),
 ('Do you work with restaurants, law offices and medical offices?', 'Yes. We have pages and guides for restaurants, law firms, medical and dental offices and specialists. General information on those pages is not legal or medical advice, and rules differ by place, so check with your own attorney or compliance advisor.'),
 ('What is Key Rewards?', 'Key Rewards is a rewards system we are building: guests check in at an event or restaurant night, staff approve who was really there, and a pool of rewards is shared equally. Rewards have no cash value, cannot be sold or exchanged for cash, and do not expire. The version on this site is a demo with made-up data, and the terms are reviewed by an attorney before anything goes live.'),
 ('How do I get started?', 'Book the free call and tell us what takes the most time in your week. We will tell you honestly where AI/SI helps and where it does not.')]
G13['body'] = f"""<article class="wrap guide">
{crumbs_html([('Home','../index.html'),('Guides','index.html'),('Frequently asked questions','')])}
<h1>{esc(G13['h1'])}</h1>
<p class="byline">Key Technologies &middot; Updated November 7, 2026</p>
<div class="tldr"><b>Short answer:</b> start with a free call, pick one small piece, keep your accounts in your name, and decide how much freedom each assistant gets. The answers below go into more detail.</div>
{faq_html(G13['faq'])}
<div class="guide-cta"><h2>Have a question that is not here?</h2>
<p>Book a free call and ask. We will tell you honestly what we know.</p>
<div class="row"><a class="btn btn-primary" href="../book.html">Book a free call</a><a class="btn btn-ghost" href="../key-platform/index.html">Try the demos</a></div></div>
{more([('What is AI/SI? A plain-English guide','What AI and superintelligence mean and how to tell real help from hype.','what-is-ai-si.html'),('How Key Technologies works with a business, step by step','From the free call to a working system, and how you stay in control.','how-we-work.html'),('How to choose an AI consultant: 10 questions to ask','A plain checklist for small-business owners, including the warning signs.','choose-an-ai-consultant.html')])}
</article>"""
GUIDES['G13'] = G13

# ================= Guide 14: iPhone, Android, APK or web app =================
G14 = dict(slug='iphone-android-apk-mobile-app-guide', date='2026-11-17',
  title='iPhone App, Android App, APK or Web App? | Key Technologies.si',
  desc='A plain guide to building a mobile app: iPhone and Android apps, your own Android APK file, cross-platform apps and installable web apps, and how to choose.',
  h1='iPhone app, Android app, APK or web app? A plain guide to building a mobile app',
  short='What iPhone apps, Android apps, an APK file, cross-platform apps and installable web apps are, and how a business owner can choose.')
G14['faq'] = [
 ('What is an APK file?', 'An APK is the installable file for an Android app. If you have one, you can put it on your own website and people can install the app from it without going through a store. Android may ask the person to allow installs from that source first.'),
 ('Can an iPhone app be installed from a file like an APK?', 'Not in the same simple way. Apple controls how apps get onto iPhones. For most businesses that means the App Store, or TestFlight for private testing before launch.'),
 ('Do I need two separate apps for iPhone and Android?', 'Not always. One shared codebase can run on both and keeps them in step. Some features that need the phone\'s own tools are better built natively. A good developer says which fits your goals before the work starts.'),
 ('Is an installable web app (PWA) enough?', 'Sometimes. It installs from the browser with no store and is the simplest option, but some phone features are more limited than in a full app. If your idea does not need them, it can be the best first step.'),
 ('Who should own the app and the developer accounts?', 'You should. Your developer accounts, domain, hosting and data should be in your name, and who owns the finished app and its code should be settled in writing before work starts.'),
 ('Where should a business start?', 'Describe what the app should do and who will use it, then decide the smallest version that is worth building. Our free Opportunity Review is a good first step.')]
G14['body'] = f"""<article class="wrap guide">
{crumbs_html([('Home','../index.html'),('Guides','index.html'),('Mobile app guide','')])}
<h1>{esc(G14['h1'])}</h1>
<p class="byline">Key Technologies &middot; Published November 17, 2026</p>
<div class="tldr"><b>Short answer:</b> you can reach phones as an <b>iPhone app</b>, an <b>Android app</b>, a shared app that runs on both, an <b>Android APK file</b> you host yourself, or an <b>installable web app</b>. The right choice depends on who will use it and what it needs to do on the phone.</div>

<h2>The five ways to put something on a phone</h2>
<ul>
<li><b>iPhone app:</b> built for iPhone and iPad and installed from the App Store. For private testing before launch, Apple offers TestFlight.</li>
<li><b>Android app:</b> built for Android phones and tablets. It can be published on Google Play.</li>
<li><b>Your own APK file:</b> the installable file for an Android app. You can host it on your own website, so people can install the app without waiting on a store.</li>
<li><b>One app for both:</b> a shared codebase that runs on iPhone and Android, so the two stay in step and updates ship together.</li>
<li><b>Installable web app (PWA):</b> a website that installs from the browser and behaves like an app, with no store at all.</li>
</ul>

<h2>What an APK does, and does not, do</h2>
<p>An APK is useful when you want control: a private app for your team, a way to share the app before it is in a store, or a download link on your own site. Android may ask the person to allow installs from that source, and many customers feel safer with Google Play, so many businesses offer both. iPhones do not work this way. Apple decides how apps are installed, so iPhone apps go through the App Store, or TestFlight while testing.</p>

<h2>How to choose</h2>
<ol>
<li><b>Will people use it again and again?</b> Rewards cards, ordering, booking and crew tools do. A one-time brochure does not need an app.</li>
<li><b>Does it need the phone itself?</b> Notifications, the camera, offline use and a saved card are the usual reasons to build an app instead of a website.</li>
<li><b>Which phones do your customers carry?</b> If you do not know, plan for both.</li>
<li><b>What is the smallest version worth building?</b> Start with one feature and add more as it earns its place.</li>
</ol>

<h2>What to ask any app developer</h2>
<ul>
<li>Who owns the code, the developer accounts and the data, and where is that written down?</li>
<li>Will I get the APK file and the source, or only a link to rent?</li>
<li>What happens when a new version of iOS or Android arrives, and who maintains the app?</li>
<li>Can I see a working demo, not only slides?</li>
<li>How is customer information protected?</li>
</ul>

<h2>Where Key Technologies fits</h2>
<p>We build custom mobile apps for iPhone and Android, including an Android APK file you own, and the websites, databases and sign-in behind them. The work is done by Shane, who has more than 42 years of computer and software experience. You can try a sample app in the <a href="../key-platform/demos/mobile-apps.html">mobile app demo</a>, which uses made-up data, or read about the <a href="../mobile-apps.html">mobile app service</a>.</p>

{faq_html(G14['faq'])}

<div class="guide-cta"><h2>Thinking about an app?</h2>
<p>Tell us what it should do and who will use it. The first call is free, and we will say honestly whether an app, a website or a smaller first step fits.</p>
<div class="row"><a class="btn btn-primary" href="../book.html">Book a free call</a><a class="btn btn-ghost" href="../mobile-apps.html">Mobile app development</a></div></div>
{more([('What is AI/SI? A plain-English guide','What AI and superintelligence mean and how to tell real help from hype.','what-is-ai-si.html'),('How to choose an AI consultant: 10 questions to ask','A plain checklist for small-business owners, including the warning signs.','choose-an-ai-consultant.html')])}
</article>"""
GUIDES['G14'] = G14

# ================= Guide 15: white hat, gray hat, black hat =================
G15 = dict(slug='white-hat-gray-hat-black-hat-explained', date='2026-11-18',
  title='White Hat, Gray Hat, Black Hat Hackers Explained | Key Technologies.si',
  desc='What white hat, gray hat and black hat mean, how attackers and defenders use the same AI tool, and what to ask before you let anyone test your business security.',
  h1='White hat, gray hat, black hat: what the terms mean, and why it matters for your business',
  short='A plain guide to white hat, gray hat and black hat hackers, how attackers and defenders now use the same AI tool, and what to ask before anyone tests your security.')
G15['faq'] = [
 ('What is a black hat hacker?', 'Someone who breaks into systems without permission to steal, spy, extort or cause harm. This is the criminal attacker.'),
 ('What is a white hat hacker?', 'A security professional who tests and defends systems with the owner\'s permission. The permission, usually in writing and with a clear scope, is what makes the work legitimate.'),
 ('What is a gray hat hacker?', 'Someone who breaks into systems without permission but often without criminal intent, for example to show that a hole exists. It is still unauthorized access, and it can be illegal.'),
 ('Do attackers use AI too?', 'Yes. The same AI tool is available to everyone, including people who attack businesses. That is why defenders use it as well, with a person staying in charge of what is allowed to change.'),
 ('What should I ask before someone tests my security?', 'Ask for a written agreement that says what may be tested and when, who will have access to what, and how findings will be handled. Your accounts should stay in your name.'),
 ('Where should a business start?', 'Start with the basics: strong passwords, two-step sign-in, backups and knowing who has access to what. A short conversation can tell you where the biggest gaps are.')]
G15['body'] = f"""<article class="wrap guide">
{crumbs_html([('Home','../index.html'),('Guides','index.html'),('White hat, gray hat, black hat','')])}
<h1>{esc(G15['h1'])}</h1>
<p class="byline">Key Technologies &middot; Published November 18, 2026</p>
<div class="tldr"><b>Short answer:</b> a <b>black hat</b> breaks in to cause harm, a <b>white hat</b> tests and defends with the owner&rsquo;s permission, and a <b>gray hat</b> breaks in without permission, often to show a hole. The same AI tool is now in everyone&rsquo;s hands, so the question is who puts it to work for you.</div>

<h2>The three hats</h2>
<ul>
<li><b>Black hat:</b> breaks in to steal, spy or cause harm. These are the criminals.</li>
<li><b>Gray hat:</b> breaks in without permission, often just to show a hole. The intent may be better than a criminal&rsquo;s, but it is still not allowed, and it can be illegal.</li>
<li><b>White hat:</b> a security expert who tests and defends with the owner&rsquo;s permission. Permission and a clear scope are what separate this from the other two.</li>
</ul>

<h2>Why AI changes the picture</h2>
<p>The same AI tool is available to everyone, good guys and bad guys. Attackers use it to move faster. Defenders can use it too: software agents that watch for suspicious activity and flag it, while a person decides what is allowed to change. The tool is not the difference. Who is using it, and with whose permission, is.</p>
<p>A key is a good way to picture it. A key is a tool: it changes something else by opening a lock. It opens the door for the owner and for a burglar alike. What matters is who is holding it, and whether they have permission.</p>

<h2>What to ask before anyone tests your security</h2>
<ol>
<li><b>Is there a written agreement?</b> It should say what may be tested, when, and what happens to the findings.</li>
<li><b>Who gets access to what?</b> Doing the work usually means real login access, the same as hiring any contractor, so it should be limited to what the job needs.</li>
<li><b>Do my accounts stay in my name?</b> They should.</li>
<li><b>Does a person approve changes?</b> Automated tools can flag problems, but a person should approve anything that changes your systems.</li>
<li><b>Are the promises believable?</b> Be careful with guarantees that nothing will ever go wrong. Nobody can honestly promise that.</li>
</ol>

<h2>Where Key Technologies fits</h2>
<p>We work as white hats: with the owner&rsquo;s permission, inside the access you grant, with your accounts in your name. Our <a href="../key-platform/demos/cybersecurity.html">agentic security service</a> puts AI agents to work watching for threats, with a person in charge. You can try a sample security check in the demo, which uses a fictional office.</p>

{faq_html(G15['faq'])}

<div class="guide-cta"><h2>Want a straight look at where you stand?</h2>
<p>Book a free call and tell us what you use today. The first call is free, with no obligation.</p>
<div class="row"><a class="btn btn-primary" href="../book.html">Book a free call</a><a class="btn btn-ghost" href="../key-platform/demos/cybersecurity.html">Try the security demo</a></div></div>
{more([('What is AI/SI? A plain-English guide','What AI and superintelligence mean and how to tell real help from hype.','what-is-ai-si.html'),('How to choose an AI consultant: 10 questions to ask','A plain checklist for small-business owners, including the warning signs.','choose-an-ai-consultant.html')])}
</article>"""
GUIDES['G15'] = G15

# ================= Guide 16: installable app vs app-store app =================
G16 = dict(slug='installable-app-vs-app-store-app', date='2026-11-28',
  title='Installable App vs App Store App | Key Technologies.si',
  desc='What a home-screen app is, what it can and cannot do compared with an app-store app, and how a small business can choose between them.',
  h1='Installable app or app store app? What a home-screen app can and cannot do',
  short='A plain guide to home-screen apps that install from the browser, how they differ from app-store apps, and how to choose.')
G16['faq'] = [
 ('What is an installable app?', 'It is a website built to behave like an app. Someone opens it in their phone\'s browser, chooses Add to Home Screen, and it appears as an icon with your name and logo. It opens full screen, without the browser bars.'),
 ('Do customers need an app store account?', 'No. There is no store download and no store review. That is the main reason many businesses start here.'),
 ('How do updates reach people?', 'You update the tool in one place and everyone sees the change the next time they open it. There is no update for each person to install.'),
 ('What can a home-screen app not do as well?', 'Some phone features, such as certain notifications and deeper access to the phone\'s hardware, work differently on iPhone and Android and can be more limited than in a store app. If your idea needs one of those, say so before the work starts.'),
 ('When is an app-store app the better choice?', 'When people expect to find you in the store, or when the idea depends on features a home-screen app cannot reach on their phones.'),
 ('Where should a business start?', 'Describe what the tool should do and who will use it, then build the smallest version worth using. Our free Opportunity Review is a good first step.')]
G16['body'] = f"""<article class="wrap guide">
{crumbs_html([('Home','../index.html'),('Guides','index.html'),('Installable app guide','')])}
<h1>{esc(G16['h1'])}</h1>
<p class="byline">Key Technologies &middot; Published November 28, 2026</p>
<div class="tldr"><b>Short answer:</b> an <b>installable app</b> is a website that installs from the browser and lives on the home screen with your icon and name. It skips the app store, so it is the quickest way to put a tool in people&rsquo;s hands. A <b>store app</b> reaches more of the phone&rsquo;s features and lets people find you in the store.</div>

<h2>What the person sees</h2>
<ol>
<li>They open your tool in their phone&rsquo;s browser.</li>
<li>They choose Add to Home Screen. The steps look a little different on iPhone and Android.</li>
<li>An icon with your name and logo appears with their other apps.</li>
<li>They tap it, and it opens full screen, like an app.</li>
</ol>

<h2>Why a business might choose it</h2>
<ul>
<li><b>No store account and no waiting for a review.</b> You can put it in front of customers or your crew as soon as it is ready.</li>
<li><b>One tool for every phone.</b> It is the same tool you already use, so a fix or a new screen reaches everyone at once.</li>
<li><b>Good fit for everyday tools:</b> a rewards card, a booking or ordering screen, a dashboard, a crew checklist, a sign-in for a members area.</li>
<li><b>Easy to start small.</b> Build the one screen people will use every day, then add more as it earns its place.</li>
</ul>

<h2>Where a store app is the better choice</h2>
<ul>
<li>People expect to find you by searching the app store.</li>
<li>The idea needs a phone feature a home-screen app cannot reach on the phones your customers carry.</li>
<li>You want the store&rsquo;s listing, ratings and install flow as part of how people trust you.</li>
</ul>
<p>Many businesses start with an installable app and add a store app later if they need one. Our <a href="iphone-android-apk-mobile-app-guide.html">iPhone, Android, APK or web app guide</a> goes through all the options.</p>

<h2>What to ask any developer</h2>
<ul>
<li>What can this do on iPhone and on Android, and what can it not do yet?</li>
<li>Who owns the code, the domain and the data, and where is that written down?</li>
<li>How do updates reach people, and who maintains it?</li>
<li>Can I see a working demo, not only slides?</li>
</ul>

<h2>Where Key Technologies fits</h2>
<p>We build installable business apps: your dashboards, rewards and crew tools on your customers&rsquo; and team&rsquo;s home screens, with your icon and name. The work is done by Shane, who has more than 42 years of computer and software experience. You can try the <a href="../key-platform/demos/installable-apps.html">installable app demo</a>, which uses made-up data and installs nothing on your phone, or read about <a href="../mobile-apps.html">mobile app development</a>.</p>

{faq_html(G16['faq'])}

<div class="guide-cta"><h2>Thinking about a home-screen app?</h2>
<p>Tell us what it should do and who will use it. The first call is free, and we will say honestly whether a home-screen app, a store app or a smaller first step fits.</p>
<div class="row"><a class="btn btn-primary" href="../book.html">Book a free call</a><a class="btn btn-ghost" href="../key-platform/demos/installable-apps.html">Try the demo</a></div></div>
{more([('iPhone app, Android app, APK or web app? A plain guide','The ways to put an app on a phone and how to choose.','iphone-android-apk-mobile-app-guide.html'),('How to choose an AI consultant: 10 questions to ask','A plain checklist for small-business owners, including the warning signs.','choose-an-ai-consultant.html')])}
</article>"""
GUIDES['G16'] = G16

# ================= Guide 17: security briefing from a video (patches as a map for hackers) =================
# CREDIT: the person who made the source video. Fill this in with the creator's real name/handle and a link to their original post.
TRANSCRIPT = [
[
"0:00",
"Starting January 1st, 2027, the people […] find holes in software […] waiting 90 days to tell the world about it."
],
[
"0:10",
"Anthropic just made a major announcement. For high and critical bugs Claude AI finds in other people's software, the disclosure window drops from 90 days to 30 days for all reports made on or after January 1st, 2027."
],
[
"0:26",
"I'm not mad about […] not even a little bit. Faster disclosure is exactly how holes get fixed in the real […]. But it does change the math."
],
[
"0:35",
"[…] way you do patching, because […] the other side of the coin."
],
[
"0:40",
"Google's threat intelligence team just reported that attackers are using an AI framework […] reads the changes in a security patch, finds the hole that it just fixed, and writes […] exploit and runs it with no […] in the […]."
],
[
"0:55",
"So think about what a patch […] now. It's a map for hackers. The moment it's public, that machine can read it instantly."
],
[
"1:04",
"Just last week, Microsoft said one AI attack framework can go from first look to full privileged access in a matter of minutes. That's right, minutes."
],
[
"1:15",
"The time between a fix going public and you installing that patch […] used to be measured […] like, weeks. Nobody even noticed. Now it's measured in milliseconds against a machine that never sleeps."
],
[
"1:30",
"And here's what makes that hard. Earlier this […] a popular agent framework from one of the biggest software companies on Earth shipped two poisoned versions to the public package registry. Researchers found a credential stealer inside. They were both pulled the exact same day."
],
[
"1:48",
"So the newest version […] the fix, but it can also be the attack."
],
[
"1:54",
"Most businesses I talk to have a hard time answering these three questions to figure it out. What are we running? How old is […]? And who's responsible for updating that patch? If you cannot answer those, you do […] a patching process. You have a hope and a […]."
],
[
"2:10",
"Vibe coders, this is all you. Your app pulled in hundreds of packages you never […]. Every one of them is on somebody else's patch clock."
],
[
"2:20",
"So your TTP, time to patch, is a business KPI number now, and it never was before. So you need to know it before those machines do […] in your system."
]
]
VIDEO_CREDIT = dict(name='Matt Murphy', handle='@mattmurphyai', url='https://www.instagram.com/mattmurphyai/')
def _credit_html():
    c = VIDEO_CREDIT
    if c['url']:
        return '<a href="%s" target="_blank" rel="noopener">%s</a>' % (esc(c['url']), esc(c['name'] + (' (' + c['handle'] + ')' if c['handle'] else '')))
    return esc(c['name'])
G17 = dict(slug='ai-and-patching-why-fast-updates-matter', date='2026-12-01',
  title='AI and Patching: Why Fast Updates Matter Now | Key Technologies.si',
  desc='Faster bug disclosure, AI-built exploits and a poisoned package, fact-checked. Based on a video by Matt Murphy (@mattmurphyai).',
  h1='Patches are now a map for hackers: what four security headlines mean for a small business',
  short='Based on a video by Matt Murphy (@mattmurphyai): faster bug disclosure, AI-built exploits and poisoned packages, fact-checked, with three questions and practical steps.',
  ld_patch=lambda ldg: _patch_g17(ldg))
def _patch_g17(ldg):
    c = VIDEO_CREDIT
    for node in ldg:
        if node.get('@type') == 'Article':
            node['isBasedOn'] = {"@type": "CreativeWork", "name": "Short video on faster vulnerability disclosure, AI-built exploits and poisoned packages",
                                 "creator": {"@type": "Person", "name": c['name'], "alternateName": c['handle'], "url": c['url'], "sameAs": [c['url']], "image": BASE + 'img/creators/mattmurphyai-photo.jpg', "jobTitle": "CEO, The Faction Group"}, "url": c['url']}
            node['citation'] = ["https://www.anthropic.com/news/coordinated-vulnerability-disclosure-timelines",
                                "https://cloud.google.com/blog/topics/threat-intelligence/ai-vulnerability-exploitation-initial-access",
                                "https://infosecurity-magazine.com/news/microsoft-ai-attack-time-minutes",
                                "https://aikido.dev/blog/two-malicious-agent-framework-releases-hit-pypi-in-33-minutes"]
            node['mentions'] = [{"@type": "Organization", "name": "Anthropic"}, {"@type": "Organization", "name": "Google Threat Intelligence Group"}, {"@type": "Organization", "name": "Microsoft"},
                                {"@type": "Person", "name": c['name'], "alternateName": c['handle'], "url": c['url']}]
    ldg.append({"@type": "VideoObject", "name": "Patches are now a map for hackers (video by Matt Murphy)",
                "description": "A two-and-a-half-minute video by Matt Murphy (@mattmurphyai) on Anthropic's shorter disclosure window, AI that turns security patches into exploits, a poisoned agent package, and why time to patch is now a business number. Shared with his permission.",
                "thumbnailUrl": BASE + "video/ai-and-patching-matt-murphy-poster.jpg", "contentUrl": BASE + "video/ai-and-patching-matt-murphy.mp4",
                "uploadDate": "2026-12-01", "duration": "PT2M32S", "inLanguage": "en", "isAccessibleForFree": True,
                "transcript": " ".join(x for _, x in TRANSCRIPT).replace("[…]", "..."),
                "creator": {"@type": "Person", "name": c['name'], "alternateName": c['handle'], "url": c['url'], "sameAs": [c['url']], "image": BASE + 'img/creators/mattmurphyai-photo.jpg'},
                "author": {"@type": "Person", "name": c['name'], "url": c['url']}})
    ldg.append({"@type": "AudioObject", "name": "Patches are now a map for hackers (audio of the video by Matt Murphy)",
                "description": "The audio track of the same two-and-a-half-minute video by Matt Murphy (@mattmurphyai), for listening without watching. Shared with his permission.",
                "contentUrl": BASE + "video/ai-and-patching-matt-murphy-audio.m4a", "encodingFormat": "audio/mp4", "uploadDate": "2026-12-01", "duration": "PT2M32S",
                "inLanguage": "en", "isAccessibleForFree": True,
                "creator": {"@type": "Person", "name": c['name'], "alternateName": c['handle'], "url": c['url']}})

G17['css'] = """
  .cc{position:relative;border:1px solid #00a8e1;border-radius:20px;padding:22px 22px 20px;margin:8px 0 26px;background:linear-gradient(180deg,rgba(0,168,225,.12),rgba(0,168,225,.03)),var(--card);box-shadow:0 1px 0 rgba(255,255,255,.04) inset}
  .cc .who{display:flex;gap:16px;align-items:center;margin:0 0 12px}
  .cc .who>a,.pcard .row>a{flex:none;display:block;line-height:0}
  .pic{position:relative;display:block;flex:none}
  .pic .ph{width:100%;height:100%}
  .pic .lg{position:absolute;right:-6px;bottom:-6px;background:#fff}
  .cc img,.pcard img{border-radius:50%;display:block;border:2px solid #00a8e1;flex:none;max-width:none;object-fit:cover;aspect-ratio:1/1}
  .cc .eyebrow{margin:0 0 4px;font-size:12.5px;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:var(--ink-dim)}
  .cc .who>div{min-width:0}
  .cc .name{overflow-wrap:anywhere;margin:0;font-family:Georgia,'Times New Roman',serif;font-size:clamp(23px,4.2vw,30px);line-height:1.25;font-weight:700;color:var(--ink)}
  .cc .name a{color:inherit}
  .cc p{margin:0 0 10px}
  .cc .btn{text-decoration:none;color:#04121f;font-weight:700;display:inline-block}
  .pull{margin:30px 0;padding:6px 0 6px 22px;border-left:3px solid #00a8e1;font-family:Georgia,'Times New Roman',serif;font-size:clamp(25px,4.6vw,34px);line-height:1.3;font-style:italic;color:var(--ink)}
  .pull cite{display:block;margin-top:10px;font:600 15px/1.4 Lato,system-ui,sans-serif;font-style:normal;letter-spacing:.02em;color:var(--ink-dim)}
  .guide ol.tl{list-style:none;margin:0 0 18px;padding:0;display:block}
  .tl li{position:relative;padding:0 0 20px 84px;margin:0}
  .tl li::before{content:'';position:absolute;left:61px;top:12px;bottom:-4px;width:2px;background:var(--line)}
  .tl li:last-child::before{display:none}
  .tl li::after{content:'';position:absolute;left:56px;top:9px;width:12px;height:12px;border-radius:50%;background:#00a8e1}
  .tl .t{position:absolute;left:0;top:2px;width:50px;font:700 14px/1.6 Lato,system-ui,sans-serif;color:var(--ink-dim);font-variant-numeric:tabular-nums}
  .facts{display:grid;gap:14px;margin:12px 0 8px}
  .fact{border:1px solid var(--line);border-radius:16px;padding:16px 18px 6px;background:var(--card)}
  .fact h3{margin:0 0 6px;font-size:19px;line-height:1.3}
  .pill{display:inline-block;font-size:12.5px;font-weight:800;letter-spacing:.07em;text-transform:uppercase;padding:3px 11px;border-radius:999px;margin:0 0 8px}
  .pill.ok{background:#c9f2dd;color:#0a3a28}.pill.ctx{background:#ffe7b3;color:#5a3b00}
  .vid{margin:0 auto 30px;max-width:400px}
  .listen{display:flex;align-items:center;gap:12px;max-width:400px;margin:4px auto 12px;flex-wrap:wrap}
  .listen button{display:inline-flex;align-items:center;gap:10px;min-height:48px;padding:0 18px 0 8px;border-radius:999px;border:1px solid #00a8e1;background:#0b1520;color:#fff;font:700 16px/1 inherit;cursor:pointer}
  .listen button .ic{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:50%;background:#00a8e1;color:#04121f;font-size:14px}
  .listen button:focus-visible{outline:3px solid #7cc4ff;outline-offset:2px}
  .trans{margin:6px 0 26px;border:1px solid var(--line,#2a3b4d);border-radius:14px;padding:4px 16px;background:var(--card)}
  .trans summary{cursor:pointer;font-weight:700;padding:12px 0;min-height:44px;color:var(--ink)}
  .trans .trnote{font-size:14px;color:var(--ink-dim);margin:0 0 12px}
  .trans p{margin:0 0 12px}
  .trans .t{display:inline-block;min-width:44px;font-weight:700;color:#00a8e1;font-variant-numeric:tabular-nums}
  .listen .lt{font-size:14px;color:var(--ink-dim)}
  .vid video{display:block;width:100%;height:auto;aspect-ratio:9/16;background:#05080c;border:1px solid #00a8e1;border-radius:18px}
  .vid figcaption{margin-top:12px;font-size:15px;line-height:1.55;color:var(--ink-dim);text-align:center}
  .vid figcaption a{color:var(--key-light)}
  .thanks{margin-top:26px;padding:16px 18px;border:1px dashed var(--line);border-radius:14px;font-size:15px;color:var(--ink-dim)}
  .thanks p{font-size:15px;margin:0;color:var(--ink-dim)}
"""

G17['faq'] = [
 ('What does time to patch mean?', 'It is how long it takes your business to install a fix after the fix is released. It used to be a technical detail. When attackers can read a fix and build an attack from it quickly, it becomes a number a business owner should know.'),
 ('Does faster bug disclosure make me less safe?', 'In general, no. Faster disclosure gets fixes to people sooner. The catch is that a public fix also shows attackers where the hole was, so installing the fix quickly matters more than it used to.'),
 ('Should I stop updating packages and apps?', 'No. Security fixes still need to go in quickly. The lesson from the poisoned package is to know where your updates come from, pin the versions you use, and review a brand-new release before it reaches your live system.'),
 ('I built my app with an AI coding tool. Does this apply to me?', 'Yes. An app built that way usually pulls in many packages you never chose, and every one of them has its own update clock. It helps to keep a list of what your app depends on and to name who updates it.'),
 ('Is everything in the video accurate?', 'Mostly. We checked each claim against the published reports. Three are confirmed, and one needs context: the Microsoft figure depends on which case you look at. The details are in the fact check below.')]
G17['body'] = f"""<article class="wrap guide">
{crumbs_html([('Home','../index.html'),('Guides','index.html'),('AI and patching','')])}
<h1>{esc(G17['h1'])}</h1>
<p class="byline">Key Technologies &middot; Published December 1, 2026 &middot; Based on a video by {_credit_html()}</p>
<div class="listen"><button type="button" id="lbtn" aria-pressed="false" aria-label="Listen to the audio only"><span class="ic" aria-hidden="true">&#9654;</span><span class="tx">Listen only</span></button><span class="lt" id="ltime" aria-live="off">2:32, audio only</span><audio id="laud" preload="none"><source src="../video/ai-and-patching-matt-murphy-audio.m4a" type="audio/mp4"></audio></div>
<script>(function(){{var b=document.getElementById("lbtn"),a=document.getElementById("laud"),t=document.getElementById("ltime");if(!b||!a)return;function f(x){{x=Math.floor(x||0);return Math.floor(x/60)+":"+("0"+(x%60)).slice(-2)}}
function ui(){{var p=!a.paused;b.setAttribute("aria-pressed",p?"true":"false");b.querySelector(".ic").innerHTML=p?"&#10074;&#10074;":"&#9654;";b.querySelector(".tx").textContent=p?"Pause":(a.currentTime>1?"Resume":"Listen only");b.setAttribute("aria-label",p?"Pause the audio":"Listen to the audio only")}}
b.addEventListener("click",function(){{if(a.paused){{var v=document.querySelector(".vid video");if(v&&!v.paused)v.pause();a.play().catch(function(){{t.textContent="Audio could not start. Try the video above."}})}}else a.pause()}});
a.addEventListener("play",ui);a.addEventListener("pause",ui);a.addEventListener("ended",function(){{a.currentTime=0;ui();t.textContent="2:32, audio only"}});
a.addEventListener("timeupdate",function(){{t.textContent=f(a.currentTime)+" of 2:32"}});
document.addEventListener("play",function(e){{if(e.target&&e.target.matches&&e.target.matches(".vid video")&&!a.paused)a.pause()}},true)}})();</script>
<figure class="vid"><video controls playsinline data-autoplay preload="none" poster="../video/ai-and-patching-matt-murphy-poster.jpg" aria-label="Video by Matt Murphy: patches are now a map for hackers">
<source src="../video/ai-and-patching-matt-murphy.mp4" type="video/mp4">Your browser cannot play this video. You can watch it on <a href="{esc(VIDEO_CREDIT['url'])}" target="_blank" rel="noopener">{esc(VIDEO_CREDIT['handle'])}'s Instagram</a>.</video>
<figcaption>Video by {_credit_html()}, shared here with his permission. The words appear on screen as he speaks. About 2 minutes 32 seconds. <a href="{esc(VIDEO_CREDIT['url'])}" target="_blank" rel="noopener">More from him on Instagram</a>.</figcaption></figure>
<script src="../video-autoplay.js" defer></script>
<div class="cc"><div class="who"><a href="{esc(VIDEO_CREDIT['url'])}" target="_blank" rel="noopener" aria-label="Open {esc(VIDEO_CREDIT['handle'])} on Instagram"><span class="pic" style="width:88px;height:88px"><img class="ph" src="../img/creators/mattmurphyai-photo.jpg" alt="Matt Murphy, a still from his video" width="88" height="88"><img class="lg" src="../img/creators/mattmurphyai.png" alt="Matt Murphy's Instagram profile picture" width="36" height="36"></span></a><div><p class="eyebrow">Credit where it is due</p><p class="name">This briefing exists because of {_credit_html()}</p></div></div>
<p>He made the short video that explained all of this in two and a half minutes. We built this page around his idea, checked the facts, and added steps for small businesses. Go and follow him: his videos are worth your time.</p>
<p style="margin:0"><a class="btn btn-primary" href="{esc(VIDEO_CREDIT['url'])}" target="_blank" rel="noopener">Follow {esc(VIDEO_CREDIT['handle'])} on Instagram</a></p></div>
<div class="tldr"><b>Short answer:</b> bug fixes are being published faster, and attackers are using AI to turn a published fix into an attack. That makes <b>how quickly you install updates</b> a business number, not just a technical one. This briefing started with a short video by {_credit_html()}. We watched the whole thing and checked each claim against the reports.</div>
<blockquote class="pull">&ldquo;It&rsquo;s a map for hackers.&rdquo;<cite>On what a published security patch has become. Matt Murphy, in the video</cite></blockquote>

<h2>What the video says</h2>
<p>The video runs about two and a half minutes. In order, it covers:</p>
<ol class="tl">
<li><span class="t">0:00</span><b>The announcement.</b> Anthropic is shortening the time between finding a serious bug in other people&rsquo;s software and telling the world, from 90 days to 30 days, for reports made on or after January 1, 2027.</li>
<li><span class="t">0:40</span><b>The other side of the coin.</b> Google&rsquo;s threat intelligence team reported that attackers are using an AI framework that reads a security patch, works out the hole it fixed, and writes and runs an exploit. The speaker&rsquo;s point: a patch is now a map for hackers.</li>
<li><span class="t">1:05</span><b>Speed.</b> Microsoft reported an AI attack framework going from first look to privileged access in minutes. The time between a fix going public and you installing it used to be measured in weeks. Now it is measured against a machine that never sleeps.</li>
<li><span class="t">1:30</span><b>The poisoned package.</b> A popular agent framework from one of the biggest software companies had two poisoned versions published to a public package registry, with a credential stealer inside. The newest version, which should be the fix, can also be the attack.</li>
<li><span class="t">1:50</span><b>Three questions.</b> What are we running? How old is it? Who is responsible for updating it? If you cannot answer those, you have a hope, not a patching process.</li>
<li><span class="t">2:10</span><b>For people who build with AI coding tools.</b> Your app pulls in hundreds of packages you never chose, and every one of them is on somebody else&rsquo;s patch clock. Time to patch is now a business KPI.</li>
</ol>
<details class="trans"><summary>Read the transcript</summary>
<p class="trnote">Made from the words on screen as Matt speaks. The captions skip a few words, so this is not word for word; gaps are marked [&hellip;]. The video above is the original.</p>
{''.join('<p><span class="t">%s</span> %s</p>' % (t, esc(x).replace('[…]', '[&hellip;]')) for t, x in TRANSCRIPT)}
</details>

<h2>Fact check</h2>
<div class="facts">
<div class="fact"><span class="pill ok">Confirmed</span>
<h3>Anthropic: 90 days down to 30 days</h3>
<p>Anthropic announced on November 16, 2026 that its coordinated disclosure window for high- and critical-severity bugs falls from 90 to 30 days, and from 90 to 45 days for everything else, for reports made on or after January 1, 2027. Reports already open keep their old deadlines. The windows cover bugs found by Claude models. A shorter seven-day window for bugs already being exploited does not change.</p></div>
<div class="fact"><span class="pill ok">Confirmed, with limits</span>
<h3>Google: an AI framework that turns patches into exploits</h3>
<p>Google&rsquo;s Threat Intelligence Group reported a framework called exploit_agent, found on an exposed staging server. As described, it compares popular web application code before and after patch announcements, looks for the flaw that was fixed, drafts an exploit and runs it. Reading a patch to find the hole is an old technique. What changed is that software agents now do much of the work. The same reports note the agents also invent technical details and targets, which sometimes derails the attack.</p></div>
<div class="fact"><span class="pill ctx">Needs context</span>
<h3>Microsoft: &ldquo;minutes&rdquo;</h3>
<p>Microsoft reported an AI agent moving from scanning GitHub for leaked secrets to taking data from an Azure Key Vault in about five minutes. In a separate campaign using an open-source AI testing framework, Microsoft reported under three hours from first targeting to privileged access in several cases. So minutes is accurate for one case and hours for the other. Both cases leaned on stolen or leaked credentials.</p></div>
<div class="fact"><span class="pill ok">Confirmed, with one correction</span>
<h3>The poisoned agent package</h3>
<p>Two versions (1.26.1 and 1.26.2) of Microsoft&rsquo;s Python agent-framework package were published to the PyPI registry on November 17, 2026, about 33 minutes apart, and both contained a credential stealer. Reports say they were removed the same day. One correction to how it can sound: the poisoned versions were published by attackers who hijacked the release path, not by the company&rsquo;s own team. The practical advice in those reports is to pin to the last good version (1.26.0) and to rotate any secrets on a machine that installed either one.</p></div>
</div>

<h2>Why a patch is a map</h2>
<p>When a fix is published, it shows exactly what changed. A careful attacker can compare the old and new code and learn where the hole was. That has always been possible. Software that does it automatically, around the clock, shrinks the gap between a fix going public and an attack using it. The gap that used to be weeks is the part you control by updating quickly.</p>

<h2>The three questions</h2>
<ol>
<li><b>What are we running?</b> The websites, apps, plugins, packages, servers and devices your business depends on, written down in one place.</li>
<li><b>How old is it?</b> Which version each one is on, and whether it still gets security fixes.</li>
<li><b>Who is responsible for updating it?</b> A named person or company for each item, and what &ldquo;done&rdquo; means.</li>
</ol>
<p>If any of these has no answer, that is the first thing to fix.</p>

<h2>Practical steps</h2>
<ul>
<li><b>Make the list.</b> Start with what faces the internet: your website, booking and payment tools, and anything customers log in to.</li>
<li><b>Set a target for urgent fixes.</b> Decide how quickly a serious security fix must be installed, and measure it. That is your time to patch.</li>
<li><b>Pin versions and review new releases.</b> For packages your app depends on, use the exact versions you tested. Look at a brand-new release before it reaches your live system, unless it is an urgent security fix from a source you trust.</li>
<li><b>Keep secrets out of code.</b> Leaked keys were the way in for both Microsoft cases above. Store them in a secrets manager, use two-step sign-in, and rotate a key if a bad package ever ran where it could read it.</li>
<li><b>Know who to call.</b> Write down who handles updates and what to do first if something looks wrong.</li>
</ul>
<p>The aim is not to stop updating. It is to know where your updates come from and to install the important ones quickly.</p>

<h2>Where Key Technologies fits</h2>
<p>We help businesses answer the three questions: take the inventory, check access and permissions, and set up a plain patching routine with a person approving changes. Our <a href="../key-platform/demos/cybersecurity.html">agentic security service</a> shows how that can work, and our guide to <a href="white-hat-gray-hat-black-hat-explained.html">white, gray and black hat hackers</a> explains who to trust with access. Everything is done with your permission, inside the access you grant, with your accounts in your name.</p>

<h2>About the creator</h2>
<div class="tldr pcard" style="border-color:#00a8e1;margin-bottom:18px"><div class="row" style="display:flex;gap:16px;align-items:flex-start;flex-wrap:wrap"><a href="{esc(VIDEO_CREDIT['url'])}" target="_blank" rel="noopener" aria-label="Open {esc(VIDEO_CREDIT['handle'])} on Instagram"><span class="pic" style="width:108px;height:108px"><img class="ph" src="../img/creators/mattmurphyai-photo.jpg" alt="Matt Murphy, a still from his video" width="108" height="108" loading="lazy"><img class="lg" src="../img/creators/mattmurphyai.png" alt="Matt Murphy's Instagram profile picture" width="40" height="40" loading="lazy"></span></a>
<div style="flex:1 1 220px;min-width:0"><p style="margin:0;font-size:22px;line-height:1.3"><b>Matt Murphy</b></p>
<p style="margin:0 0 8px"><a href="{esc(VIDEO_CREDIT['url'])}" target="_blank" rel="noopener">{esc(VIDEO_CREDIT['handle'])}</a> on Instagram</p>
<p style="margin:0 0 4px">Entrepreneur &middot; CEO of The Faction Group &middot; Author of &ldquo;Not Murphy&rsquo;s Law&rdquo;</p>
<p style="margin:0 0 10px;font-size:15px">As of December 1, 2026 his profile shows 425 posts, 48.9K followers and 111 following. His link in bio goes to <a href="https://the-faction.mn.co" target="_blank" rel="noopener">the-faction.mn.co</a>.</p>
<p style="margin:0"><a class="btn btn-primary" style="color:#04121f;text-decoration:none;font-weight:700;display:inline-block" href="{esc(VIDEO_CREDIT['url'])}" target="_blank" rel="noopener">Open {esc(VIDEO_CREDIT['handle'])} on Instagram</a></p></div></div></div>
<p>This is from his public Instagram profile. He shares short videos about AI and business, and the video behind this page is his idea and his work. We are not affiliated with him; we are fans of a clear explanation. The picture is his profile image, shown to point you to his account.</p>

<h2>Sources</h2>
<ul>
<li>Anthropic: <a href="https://www.anthropic.com/news/coordinated-vulnerability-disclosure-timelines" rel="noopener">Coordinated vulnerability disclosure timelines</a>.</li>
<li>Google Threat Intelligence Group: <a href="https://cloud.google.com/blog/topics/threat-intelligence/ai-vulnerability-exploitation-initial-access" rel="noopener">AI vulnerability exploitation and initial access</a>.</li>
<li>Microsoft figures as reported by <a href="https://infosecurity-magazine.com/news/microsoft-ai-attack-time-minutes" rel="noopener">Infosecurity Magazine</a> and <a href="https://csoonline.com/article/4239028/china-linked-hackers-used-agentic-ai-in-attack-on-2250-microsoft-365-tenants.html" rel="noopener">CSO Online</a>.</li>
<li>The poisoned package, as reported by <a href="https://aikido.dev/blog/two-malicious-agent-framework-releases-hit-pypi-in-33-minutes" rel="noopener">Aikido</a> and <a href="https://bleepingcomputer.com/news/security/microsofts-agent-framework-pypi-package-compromised-to-steal-credentials" rel="noopener">BleepingComputer</a>.</li>
</ul>
<div class="thanks"><p>Video credit: {_credit_html()}. This page is our own summary and fact check, and all credit for the idea goes to him. We do not copy or alter his video. {_credit_html()}, if you would like anything on this page changed or taken down, tell us and we will do it right away.</p></div>

{faq_html(G17['faq'])}

<div class="guide-cta"><h2>Not sure what you are running?</h2>
<p>Book a free call and tell us what your business depends on. We will say honestly where to start. The first call is free, with no obligation.</p>
<div class="row"><a class="btn btn-primary" href="../book.html">Book a free call</a><a class="btn btn-ghost" href="../key-platform/demos/cybersecurity.html">Try the security demo</a></div></div>
{more([('White hat, gray hat, black hat hackers explained','How attackers and defenders use the same AI tool, and what to ask before you let anyone test your security.','white-hat-gray-hat-black-hat-explained.html'),('What is AI/SI? A plain-English guide','What AI and superintelligence mean and how to tell real help from hype.','what-is-ai-si.html')])}
</article>"""
GUIDES['G17'] = G17


# ================= Guide 18: AI and SI are the same thing (a name change) =================
G18 = dict(slug='ai-and-si-same-thing-new-name', date='2026-12-02',
  title='AI and SI: The Same Thing, Under a New Name | Key Technologies.si',
  desc='The U.S. federal government has officially adopted Super Intelligence (SI) as its name for AI. Same thing, new name, like Twitter and X. What changed and what has not.',
  h1='AI and SI are the same thing: it is a name change',
  short='The U.S. federal government has officially adopted Super Intelligence (SI) as its name for AI. A short, plain explanation: same thing, new name, like Twitter and X.')
G18['faq'] = [
 ('Is SI different from AI?', 'No. SI stands for Super Intelligence, and it is the new name for what most people have called AI, or Artificial Intelligence. At Key Technologies the two mean the same thing.'),
 ('Did someone officially rename AI?', 'In the U.S. federal government, yes. An executive order signed in late September 2026 told federal agencies to say Super Intelligence (SI) instead of AI in their official communications, and the order is posted on whitehouse.gov. It covers federal agencies. Businesses and the public are not required to change, and many people still say AI.'),
 ('Does the new name change what the tools can do?', 'No. A name does not change a tool. The same strengths and the same limits apply, and a person should still check anything important.'),
 ('Does this mean you build superintelligent AI?', 'No. We use the most advanced AI available as a working tool for businesses. In the news, superintelligence is sometimes used for a possible future level of AI far beyond people. That is a different, much bigger idea.'),
 ('Do I have to say SI?', 'No. Say AI, say SI, or say both. We understand either one.')]
G18['body'] = f"""<article class="wrap guide">
{crumbs_html([('Home','../index.html'),('Guides','index.html'),('AI and SI','')])}
<h1>{esc(G18['h1'])}</h1>
<p class="byline">Key Technologies &middot; Published December 2, 2026</p>
<div class="tldr"><b>Short answer:</b> <b>AI and SI mean the same thing</b>, a bit like Twitter and X. SI stands for <b>Super Intelligence</b>. The U.S. federal government has officially adopted it as its name for what most people call AI, or Artificial Intelligence: an executive order was signed in late September 2026, and you can read it on the White House website. Call it AI, call it SI, whichever is convenient. It is the same thing.</div>

<h2>What happened</h2>
<p>The U.S. federal government made the name change official. An executive order, titled &ldquo;Inaugurating the Era of Super Intelligence&rdquo; and signed in late September 2026, directs federal agencies to use <b>Super Intelligence</b>, or <b>SI</b>, in place of &ldquo;AI&rdquo; in their official communications, reports and websites. <a href="https://www.whitehouse.gov/presidential-actions/2026/09/inaugurating-the-era-of-super-intelligence/" target="_blank" rel="noopener">Read the order on whitehouse.gov</a>. Press coverage reports that the stated reason is accuracy: the word <i>artificial</i> makes the technology sound fake, and these tools are far more capable than that word suggests.</p>
<p>The order applies to federal agencies. It does not require businesses or the public to change what they say, and many people still say AI. Some details, such as how the formal definition will be written into law, are still being worked out, so read the original order for its exact words.</p>
<p>This page is about a name, not about politics or any person. We are not taking a side.</p>

<h2>What stays exactly the same</h2>
<ul>
<li>The tools: assistants that read, write, answer questions, sort information and take on busywork.</li>
<li>What they do well, and where they still make mistakes.</li>
<li>The need for a person to check anything that matters, such as money, health, legal and safety questions.</li>
<li>Privacy and security: where your information goes still matters, whatever the technology is called.</li>
</ul>
<p>A new name does not make a tool smarter or safer. It only changes the word we use.</p>

<h2>Which name do we use?</h2>
<p>Either. Some people still say Twitter and some say X, and everyone knows it is the same site. It works the same way here: the U.S. government now officially says SI, many people still say AI, and we understand both. SI is also the SI in our name.</p>

<h2>Will everyone start saying SI?</h2>
<p>Probably slowly. People have said AI for a long time, and they will keep saying it for years. In time, more people will likely say SI. Either way it is the same thing, so there is nothing to relearn. If you see AI or SI on our site, in a demo or in a conversation with us, it means the same tools.</p>

<h2>One thing to know when you read the news</h2>
<p>You may also see <i>superintelligence</i> used for a possible future level of AI that goes far beyond people. Critics of the rename point out that the word already carries that bigger meaning in the tech world. That bigger idea is not what we sell. At Key Technologies, SI means the AI tools that work today, used carefully, with a person checking the important parts.</p>

<h2>What this means for you</h2>
<ul>
<li>You do not need new vocabulary to use any of this.</li>
<li>Ask any provider what the tool does, what it cannot do, who checks the results, and where your information goes.</li>
<li>Judge a tool by what it does for your business, not by what it is called.</li>
</ul>

<h2>Where Key Technologies fits</h2>
<p>We set up and run these tools for small businesses: answering calls and messages, sorting email, booking, follow-up, content and more. You can <a href="../index.html#services">see every service and try a live demo of each</a>, with clearly labeled fictional data.</p>

{faq_html(G18['faq'])}

<h2>News coverage we read</h2>
<ul class="src">
<li><a href="https://www.foxbusiness.com/politics/trump-signs-executive-order-rebranding-ai-super-intelligence-tech-titans-ink-separate-accord" rel="noopener" target="_blank">Fox Business: report on the executive order and the separate industry accord</a></li>
<li><a href="https://www.techspot.com/news/114041-trump-unveils-voluntary-ai-safety-pact-backs-more.html" rel="noopener" target="_blank">TechSpot: report on the order and the voluntary safety pact</a></li>
<li><a href="https://sfstandard.com/2026/10/01/trump-rebrand-ai-superintelligence/" rel="noopener" target="_blank">SF Standard: report on the rename</a></li>
</ul>
<p class="micro">Links go to other websites. We list them so you can read the reporting yourself.</p>
<p>More reporting, the official sources and a video are on our <a href="ai-is-now-si-see-it-yourself.html">see it for yourself</a> page.</p>

<div class="guide-cta"><h2>Questions about AI or SI for your business?</h2>
<p>Tell us what you are trying to do. The first call is free, and we will say honestly what would help and what would not.</p>
<div class="row"><a class="btn btn-primary" href="../book.html">Book a free call</a><a class="btn btn-ghost" href="../index.html#services">See the services</a></div></div>
{more([('What is AI/SI? A plain-English guide for business owners','What AI and superintelligence mean, what AI can and cannot do for a small business today, and how to tell real help from hype.','what-is-ai-si.html'),('AI terms in plain English: a glossary for business owners','Short, jargon-free definitions of the AI words business owners hear most.','ai-terms-plain-english.html')])}
</article>"""
GUIDES['G18'] = G18


# ================= Guide 19: see it for yourself (news links + one embedded video that loads only after a click) =================
G19 = dict(slug='ai-is-now-si-see-it-yourself', date='2026-12-02',
  title='AI Is Now SI: See It for Yourself | Key Technologies.si',
  desc='The official sources for the U.S. government\'s move from AI to Super Intelligence (SI), news coverage from several outlets, and a video you can watch yourself.',
  h1='See it for yourself: AI is now SI',
  short='The official sources for the U.S. government\'s switch from AI to Super Intelligence (SI), news coverage and a video, so you can check it yourself.')
G19['faq'] = [
 ('Why does Key Technologies link to other people\'s reporting?', 'So you do not have to take our word for it. Read the coverage, look at the official sources and watch the video, then decide for yourself.'),
 ('Does Key Technologies control those websites or the video?', 'No. They belong to other people, and we do not control or fact-check everything they say. We link to them so you can read and watch for yourself.'),
 ('Does the video load anything from YouTube before I press play?', 'No. The video uses YouTube\'s privacy-friendly player, and nothing is requested from YouTube until you press play.')]
G19['css'] = """
  .yt{margin:14px 0 8px;max-width:760px;}
  .yt .micro{font-size:14px;line-height:1.5;color:var(--ink-dim);margin:12px 4px 0;}
  .yt-box{position:relative;aspect-ratio:16/9;border:2px solid var(--key-blue,#00a8e1);border-radius:16px;overflow:hidden;background:radial-gradient(500px 260px at 50% 40%,rgba(0,168,225,.25),transparent 70%),#05080c;}
  .yt-box iframe{position:absolute;inset:0;width:100%;height:100%;border:0;}
  .yt-btn{position:absolute;inset:0;width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;border:0;background:transparent;color:#fff;font-family:inherit;font-weight:800;font-size:19px;line-height:1.2;cursor:pointer;}
  .yt-btn .lbl{background:rgba(0,0,0,.45);border:1px solid rgba(255,255,255,.25);border-radius:999px;padding:9px 20px;}
  .yt-btn .pl{width:84px;height:84px;border-radius:50%;background:#00a8e1;color:#04121f;display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 8px rgba(0,168,225,.28);}
  .yt-btn:focus-visible{outline:3px solid #7cc4ff;outline-offset:-6px;}
  .news a{display:block;border:1px solid var(--line);border-radius:14px;padding:14px 16px;margin:0 0 10px;text-decoration:none;color:var(--ink);}
  .news a b{display:block;font-size:17px;margin-bottom:3px;} .news a span{font-size:15px;color:var(--ink-dim);}
  .news a:hover{border-color:var(--key-light);}
"""
_news_blurb = {'Fox Business':'Report on the executive order and the separate industry accord','TechSpot':'Report on the order, the voluntary safety pact and the rename','The Hill':'Report on the rename and the reaction to it','Military Times (Nov. 18, 2026)':'What the change means for the Pentagon','Cybernews':'Report on a technology company following the new name'}
_news = [
 ('Fox Business', 'Trump signs executive order rebranding AI as ‘Super Intelligence’ as tech titans ink separate SI accord', 'https://www.foxbusiness.com/politics/trump-signs-executive-order-rebranding-ai-super-intelligence-tech-titans-ink-separate-accord'),
 ('TechSpot', 'Trump unveils voluntary AI safety pact, backs more data centers, and officially renames AI “Super Intelligence”', 'https://www.techspot.com/news/114041-trump-unveils-voluntary-ai-safety-pact-backs-more.html'),
 ('The Hill', 'Trump seeks to rename artificial intelligence as ‘super intelligence’ in UN speech', 'https://thehill.com/homenews/administration/6104142-trump-renames-ai-super-intelligence/'),
 ('Military Times (Nov. 18, 2026)', 'What AI’s rebrand to ‘super intelligence’ means for the Pentagon', 'https://www.militarytimes.com/news/pentagon-congress/2026/11/18/what-ais-rebrand-to-super-intelligence-means-for-the-pentagon/'),
 ('Cybernews', '“Super intelligence” fan Elon Musk promises to rename SpaceXAI', 'https://cybernews.com/news/musk-spacexai-rename-spacexsi/'),
]
_news_html = ''.join('<a href="%s" target="_blank" rel="noopener"><b>%s</b><span>%s &middot; opens the original article in a new tab</span></a>' % (u, esc(o), esc(_news_blurb[o])) for o, t, u in _news)
G19['body'] = """<article class="wrap guide">
""" + crumbs_html([('Home','../index.html'),('Guides','index.html'),('See it for yourself','')]) + """
<h1>""" + esc(G19['h1']) + """</h1>
<p class="byline">Key Technologies &middot; Published December 2, 2026</p>
<div class="tldr"><b>The short version:</b> the U.S. federal government has officially adopted <b>Super Intelligence (SI)</b> as its name for <b>AI</b>. An executive order signed in late September 2026 tells federal agencies to use it in their official communications. You do not have to take our word for it. Here is the official record first, then news coverage and a video. This is about a name, not about politics or any person. Our <a href="ai-and-si-same-thing-new-name.html">short explanation of the name change</a> says what it does and does not mean.</div>

<h2>The official record</h2>
<p>This is where the government posted the change. Read it in its own words.</p>
<ul>
<li><a href="https://www.whitehouse.gov/presidential-actions/2026/09/inaugurating-the-era-of-super-intelligence/" target="_blank" rel="noopener">The executive order: &ldquo;Inaugurating the Era of Super Intelligence&rdquo;</a> on whitehouse.gov.</li>
<li><a href="https://www.whitehouse.gov/fact-sheets/2026/09/fact-sheet-president-donald-j-trump-inaugurates-the-era-of-super-intelligence/" target="_blank" rel="noopener">The White House fact sheet</a> that came with it.</li>
<li><a href="https://www.federalregister.gov/" target="_blank" rel="noopener">The Federal Register</a>, the government&rsquo;s daily record of executive orders and rules, where orders are published.</li>
</ul>

<h2>Read the reporting</h2>
<p>These are news reports from several outlets about the order and the reaction to it. We link to them so you can read the originals. The reports do not all agree on every detail, so read more than one.</p>
<div class="news">""" + _news_html + """</div>

<h2>Watch for yourself</h2>
<p>One video from YouTube. Key Technologies did not make it and does not check everything said in it.</p>
<div class="yt" data-embed="https://www.youtube-nocookie.com/embed/qdIaS7431Fg?autoplay=1&amp;rel=0">
<div class="yt-box"><button type="button" class="yt-btn" aria-label="Play the video from YouTube"><span class="pl"><svg viewBox="0 0 24 24" width="42" height="42" fill="currentColor" aria-hidden="true" focusable="false"><path d="M8 5v14l11-7z"/></svg></span><span class="lbl">Play the video</span></button></div>
<p class="micro">Nothing loads from YouTube until you press play. <a href="https://youtu.be/qdIaS7431Fg" target="_blank" rel="noopener">Open it on YouTube</a> instead.</p>
</div>
<script>(function(){var b=document.querySelector('.yt-btn'),w=document.querySelector('.yt');if(!b||!w)return;b.addEventListener('click',function(){var f=document.createElement('iframe');f.src=w.getAttribute('data-embed');f.title='Video on YouTube';f.allow='autoplay; encrypted-media; picture-in-picture';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';var box=w.querySelector('.yt-box');box.innerHTML='';box.appendChild(f);f.focus();});})();</script>

<h2>What this means for you</h2>
<p>Nothing about your business has to change. SI is the new name for the same AI tools, a bit like Twitter and X: call it AI, call it SI, it is the same thing. What matters is what a tool does for you, who checks its work and where your information goes. If you want to see what that looks like, <a href="../index.html#services">try a live demo of any service</a>, with clearly labeled fictional data.</p>

""" + faq_html(G19['faq']) + """

<div class="guide-cta"><h2>Questions about AI or SI for your business?</h2>
<p>Tell us what you are trying to do. The first call is free, and we will say honestly what would help and what would not.</p>
<div class="row"><a class="btn btn-primary" href="../book.html">Book a free call</a><a class="btn btn-ghost" href="ai-and-si-same-thing-new-name.html">The short explanation</a></div></div>
""" + more([('AI and SI are the same thing: it is a name change','What changed, what has not, and what to know when you read either name.','ai-and-si-same-thing-new-name.html'),('What is AI/SI? A plain-English guide for business owners','What AI and superintelligence mean, what AI can and cannot do for a small business today, and how to tell real help from hype.','what-is-ai-si.html')]) + """
</article>"""
GUIDES['G19'] = G19


def build():
    os.makedirs(SITE + 'guides', exist_ok=True)
    for g in GUIDES.values():
        path = 'guides/%s.html' % g['slug']
        cn = [("Home", BASE), ("Guides", BASE + 'guides/'), (g['h1'].split(':')[0] if ':' in g['h1'] and len(g['h1']) > 60 else g['h1'], BASE + path)]
        ldg = graph(g['title'], g['desc'], path, g['h1'], g['faq'], cn, g.get('date'))
        if g.get('ld_patch'): g['ld_patch'](ldg)
        open(SITE + path, 'w', encoding='utf-8').write(shell(g['title'], g['desc'], path, g['body'], ldg, cn, g.get('css', '')))
    # retired guides: quiet redirect to the guides hub, not indexed, no sitemap / llms.txt entry
    stub = ('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            '<meta name="robots" content="noindex,follow"><meta http-equiv="refresh" content="0; url=index.html"><title>Key Technologies.si</title>'
            '<link rel="canonical" href="' + BASE + 'guides/"></head><body style="background:#0f171e;color:#eef4fb;font-family:system-ui,sans-serif;padding:24px">'
            '<p>Taking you to the <a style="color:#00a8e1" href="index.html">guides</a>.</p></body></html>')
    for slug in RETIRED_GUIDES:
        open(SITE + 'guides/%s.html' % slug, 'w', encoding='utf-8').write(stub)
    # hub
    cards = ''.join(f'<a href="{g["slug"]}.html"><b>{esc(g["h1"][0].upper() + g["h1"][1:])}</b><span>{esc(g["short"])}</span></a>' for g in GUIDES.values())
    hub_title = 'Guides on AI and Website Security | Key Technologies.si'
    hub_desc = 'Short, practical guides: what AI/SI means, choosing an AI consultant, iPhone and Android apps, AI for law, medical offices and restaurants, and PHP2Shell.'
    body = f'''<section class="wrap guide">
{crumbs_html([('Home','../index.html'),('Guides','')])}
<h1>Guides</h1>
<p class="byline">Plain-language help from Key Technologies</p>
<p>Short, practical guides for small-business owners on AI and website security, written without jargon. Each one says what is known, what is not, and what to do next.</p>
<div class="more">{cards}</div>
<div class="guide-cta"><h2>Have a question that is not here?</h2><p>Book a free call and ask. We will tell you honestly what we know.</p><div class="row"><a class="btn btn-primary" href="../book.html">Book a free call</a><a class="btn btn-ghost" href="../key-platform/index.html#library">See the demos</a></div></div>
</section>'''
    items = [{"@type": "ListItem", "position": i + 1, "name": g['h1'], "url": BASE + 'guides/' + g['slug'] + '.html'} for i, g in enumerate(GUIDES.values())]
    ldg = [{"@type": "CollectionPage", "name": "Guides", "description": hub_desc, "url": BASE + 'guides/', "isPartOf": {"@type": "WebSite", "name": "Key Technologies.si", "url": BASE}},
           {"@type": "ItemList", "name": "Key Technologies guides", "itemListElement": items},
           {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "Home", "item": BASE}, {"@type": "ListItem", "position": 2, "name": "Guides", "item": BASE + 'guides/'}]}]
    open(SITE + 'guides/index.html', 'w', encoding='utf-8').write(shell(hub_title, hub_desc, 'guides/', body, ldg, []).replace('<meta property="og:type" content="article">', '<meta property="og:type" content="website">'))
    # sitemap
    sm = open(SITE + 'sitemap.xml', encoding='utf-8').read()
    urls = [('guides/', DATE)] + [('guides/%s.html' % g['slug'], g.get('date', DATE)) for g in GUIDES.values()]
    for u, lm in urls:
        loc = BASE + u
        if loc not in sm:
            sm = sm.replace('</urlset>', '  <url>\n    <loc>%s</loc>\n    <lastmod>%s</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.7</priority>\n  </url>\n</urlset>' % (loc, lm))
    for slug in RETIRED_GUIDES:
        sm = re.sub(r'  <url>\s*<loc>%s</loc>.*?</url>\n' % re.escape(BASE + 'guides/%s.html' % slug), '', sm, flags=re.S)
    open(SITE + 'sitemap.xml', 'w', encoding='utf-8').write(sm)
    # llms.txt
    p = SITE + 'llms.txt'
    t = open(p, encoding='utf-8').read()
    if '## Guides' not in t:
        block = '## Guides\n' + '\n'.join(f'- [{g["h1"][0].upper() + g["h1"][1:]}]({BASE}guides/{g["slug"]}.html): {g["short"]}' for g in GUIDES.values()) + '\n\n'
        t = t.replace('## Key Rewards', block + '## Key Rewards', 1)
    for g in GUIDES.values():
        url = f'{BASE}guides/{g["slug"]}.html'
        if url not in t:
            line = f'- [{g["h1"][0].upper() + g["h1"][1:]}]({url}): {g["short"]}\n'
            i = t.index('## Guides'); j = t.index('\n\n', i)
            t = t[:j + 1] + line + t[j + 1:]
    open(p, 'w', encoding='utf-8').write(t)
    t = open(p, encoding='utf-8').read()
    for slug in RETIRED_GUIDES:
        t = re.sub(r'- \[[^\]]*\]\(%s\):[^\n]*\n' % re.escape(BASE + 'guides/%s.html' % slug), '', t)
    open(p, 'w', encoding='utf-8').write(t)
    print('guides built:', len(GUIDES) + 1, 'pages')

if __name__ == '__main__':
    build()
