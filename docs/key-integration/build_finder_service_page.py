#!/usr/bin/env python3
"""Builds service 40, Business Finder (2026-12-25, Shane: offer it to companies as a service): sites/key-technologies/key-platform/demos/business-finder.html
from the social-media-scheduler.html shell (header, menu, footer). Edit CONTENT below and re-run; then run sync_service_count.py, keep_key_technologies_together.py and the site check."""
import re, json, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2] / 'sites' / 'key-technologies' / 'key-platform' / 'demos'
src = (ROOT / 'social-media-scheduler.html').read_text()
TITLE = 'Business Finder Service | KeyTechnologies.si'
DESC = 'See the businesses around your location from public map data, keep a growing list, and reach out one at a time. A tool we set up for your company.'
head, rest = src.split('<main id="main"', 1)
tail = rest.split('</main>', 1)[1]
head = re.sub(r'<title>.*?</title>', '<title>' + TITLE + '</title>', head, count=1)
head = re.sub(r'<meta name="description" content="[^"]*">', '<meta name="description" content="' + DESC + '">', head, count=1)
head = head.replace('social-media-scheduler.html', 'business-finder.html')
head = re.sub(r'<meta property="og:title" content="[^"]*">', '<meta property="og:title" content="' + TITLE + '">', head, count=1)
head = re.sub(r'<meta property="og:description" content="[^"]*">', '<meta property="og:description" content="' + DESC + '">', head, count=1)
ld = {"@context": "https://schema.org", "@graph": [
    {"@type": "WebPage", "name": "Business Finder Service", "description": DESC, "url": "https://keytechnologies.si/key-platform/demos/business-finder.html"},
    {"@type": "Service", "name": "Business Finder", "description": DESC, "provider": {"@type": "Organization", "name": "KeyTechnologies.si", "url": "https://keytechnologies.si/"}, "areaServed": "Las Vegas, Nevada"},
    {"@type": "VideoObject", "name": "Business Finder: know who is nearby", "description": "A tour of the Business Finder: type an address, see the businesses around it from public map data, keep a list with status and notes, and reach out by hand.",
     "thumbnailUrl": "https://keytechnologies.si/video/business-finder-poster-v1.jpg", "contentUrl": "https://keytechnologies.si/video/business-finder-v1.mp4", "uploadDate": "2026-12-25", "duration": "PT1M45S"}]}
head = re.sub(r'<script type="application/ld\+json">.*?</script>', '<script type="application/ld+json">' + json.dumps(ld) + '</script>', head, count=1, flags=re.S)
LINES = ["Every company needs to know who is nearby. This is the Business Finder, a tool we built at Key Technologies.",
 "Offices, clinics, restaurants, hotels, schools, and shops. They are all around you, and a clear list makes it easier to say hello.",
 "You type an address, pick a distance and the kind of business, and press one button. It could be your own location, or any neighborhood you are curious about.",
 "It reads public map data and finds the businesses around that spot. One mile, three miles, five, or ten. Every search adds the new ones to your saved list, so it keeps growing over time.",
 "You get a clean list, nearest first, with the address, and the phone number and website when the map has them. You can read it like a directory of your neighbors.",
 "Keep track as you go. Mark each one new, contacted, or replied, add a note, and download the whole list as a spreadsheet whenever you like.",
 "Write your message once, in your own voice, then use it for each business. You press send yourself, one at a time, from your own accounts.",
 "It is built for businesses, not people. Email needs your real name, an address, and a way to say no. Texts need consent. And map data can be out of date, so a person decides who to contact.",
 "As a service, we set it up for your company: your area, your kinds of businesses, your message, and a list your team can use. These are tools, and your team stays in charge.",
 "Any company can use it. Talk to us, and we will help you get to know your neighbors, one business at a time."]
tr = ''.join('<p style="margin:8px 0">' + l.replace("'", '&rsquo;') + '</p>' for l in LINES)
VIDEO = ('<div class="bfv" style="margin:22px auto 0;max-width:400px"><video controls playsinline data-autoplay data-end-card=\'{"at":101,"title":"Know your neighbors","text":"Talk to us about setting it up for your company.","label":"Talk to us","href":"../../index.html#contact","logo":"brand/key-gold.svg","site":"KeyTechnologies.si"}\' '
  'preload="none" poster="../../video/business-finder-poster-v1.jpg" aria-label="Business Finder, a tour" data-share data-share-title="Business Finder: know who is nearby" data-share-text="See the businesses around your location from public map data, and keep a simple list. A tool from Key Technologies." '
  'style="display:block;width:100%;max-width:400px;height:auto;aspect-ratio:9/16;background:#05080c;border-radius:16px;border:1px solid var(--key-blue,#00a8e1);margin:0 auto"><source src="../../video/business-finder-v1.mp4" type="video/mp4">Your browser cannot play this video.</video>'
  '<p style="font-size:.9em;color:#9bb4c4;margin:10px 0 0;text-align:center">A tour with an AI/SI voice. The sample businesses in it are made up.</p>'
  '<details style="margin-top:10px"><summary>Read the transcript</summary><div style="font-size:.95em;line-height:1.5">' + tr + '</div></details></div>')
MAIN = '''<main id="main" class="wrap kp-main">
<nav class="kp-switch" aria-label="KEY Platform demos"><span class="lbl">KEY Platform</span><a href="../../index.html">Home</a><a href="../index.html">Overview</a><a href="../voice/index.html">Voice Services</a><a href="../email/index.html">Email Intelligence</a><a href="../index.html#library">All demos</a></nav>
<section class="page active" style="display:block;padding-top:6px">
<a class="kp-back" href="../index.html#library">&larr; All demos</a>
<div class="hero"><span class="eyebrow">Service 40 &middot; Demo</span><h1 style="margin-top:10px">Business Finder</h1><p>See the businesses around your location from public map data, keep a growing list with a status and a note for each, and reach out one at a time, by hand. These are tools, and your team stays in charge.</p></div>
''' + VIDEO + '''
<div class="sectionhead"><div><span class="eyebrow">Try it</span><h2>Find businesses near an address</h2></div></div>
<p class="lead">The finder is live. Type an address and a distance and see who is around it.</p>
<div class="action-row"><a class="btn btn-primary" href="../../business-finder.html">Open the Business Finder</a></div>
<div class="two-columns" style="margin-top:22px"><div class="panel"><h3>What you get</h3><ul style="margin:10px 0 0;padding-left:18px"><li>A list of the businesses around any address, nearest first, from public map data</li><li>Offices, clinics, restaurants, hotels, schools, shops, or any named business</li><li>A list that keeps growing: every search adds the new ones</li><li>A status and a note for each business, and a spreadsheet you can download</li><li>A message written once in your voice, and sent by you, one at a time</li><li>Set up around your area, your kinds of business and your team</li></ul></div>
<div class="panel"><h3>About this demo</h3><p>The finder you open here is the real public tool. It uses OpenStreetMap, which volunteers keep up, so it can be out of date or missing businesses. It lists businesses and organizations only, never private people, and it never sends anything for you. For your company we set it up around your area and your message, and we keep the rules in front of your team: your real name and address, a way to say no, and consent for texts.</p><div class="action-row"><a class="btn btn-primary" href="../../index.html#contact">Talk to us about this</a><a class="btn btn-ghost" href="../../index.html#services">See all services</a></div></div></div>
<!--demo-seo-body-->
<section class="kp-seo panel" style="margin-top:22px" aria-labelledby="seoh"><h2 id="seoh" style="font-size:clamp(22px,3.2vw,28px)">How the Business Finder works</h2><ol style="margin:12px 0 0;padding-left:20px;display:grid;gap:6px"><li>You type an address, pick a distance (one to ten miles) and the kind of business.</li><li>The tool finds the spot and lists the named businesses around it from OpenStreetMap map data.</li><li>Each search adds the new businesses to your saved list, so it grows over time.</li><li>You mark each one new, contacted or replied, and add a note.</li><li>You write your message once, copy it for each business, and send it yourself from your own accounts.</li></ol><h3 style="margin-top:18px">Questions</h3><p><b>Where does the list come from?</b> From public map data kept by volunteers (OpenStreetMap). It is a good start and not a complete directory, so a person should check it.</p><p><b>Does it send messages?</b> No. You press send yourself, one at a time.</p><p><b>Does it list people?</b> No. Businesses and organizations only.</p></section>
<!--/demo-seo-body--><div class="demo-strip" style="margin-top:26px"><a href="social-media-scheduler.html">&larr; Social Media Scheduler</a><a href="reviews-reputation.html">Reputation Management &rarr;</a></div></section>
</main>'''
tail = re.sub(r'<script src="[^"]*demo-scheduler[^"]*"[^>]*></script>', '', tail)
tail = re.sub(r"<script>KPD\.mount\('scheduler',document\.getElementById\(\"widget\"\)\);</script>", '', tail)
if 'video-autoplay.js' not in tail:
    tail = tail.replace('<script src="../kp-sound.js', '<script src="../../video-autoplay.js" defer></script><script src="../kp-sound.js', 1)
(ROOT / 'business-finder.html').write_text(head + MAIN + tail)
print('wrote business-finder.html')
