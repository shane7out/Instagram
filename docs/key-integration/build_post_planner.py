#!/usr/bin/env python3
"""Builds sites/key-technologies/post-planner.html from the games.html shell (header, menu, footer) plus post_planner_main.html.
Post planner (2026-12-25, plugin 2 of OWN_SOFTWARE_PLAN.md): template-filled week of post drafts, runs in the browser only, nothing sent or saved.
Re-run after changing MAIN below; then run keep_key_technologies_together.py, check_page_chrome.py and .github/site-check/static.py."""
import re, pathlib, json
ROOT = pathlib.Path(__file__).resolve().parents[2] / 'sites' / 'key-technologies'
g = (ROOT / 'games.html').read_text()
head = g.split('<main id="main"', 1)[0]   # everything before the page content (NOT a fixed line count: the menu lists change)
tail = g.split('\n<footer>', 1)[1]
TITLE = 'Post Planner | KeyTechnologies.si'
DESC = 'Tell us about your business and get seven post drafts for the week, each with a picture idea. Plain words you can change and post yourself. Runs in your browser.'
head = re.sub(r'<title>.*?</title>', '<title>' + TITLE + '</title>', head, count=1)
head = re.sub(r'<meta name="description" content="[^"]*">', '<meta name="description" content="' + DESC + '">', head, count=1)
head = head.replace('<meta name="robots" content="noindex">', '<meta name="robots" content="index, follow, max-image-preview:large">', 1)
head = head.replace('https://keytechnologies.si/games.html', 'https://keytechnologies.si/post-planner.html')
head = re.sub(r'<meta property="og:title" content="[^"]*">', '<meta property="og:title" content="' + TITLE + '">', head, count=1)
head = re.sub(r'<meta property="og:description" content="[^"]*">', '<meta property="og:description" content="' + DESC + '">', head, count=1)
ld = {"@context": "https://schema.org", "@type": "WebApplication", "name": "Post Planner", "description": DESC,
      "url": "https://keytechnologies.si/post-planner.html", "applicationCategory": "BusinessApplication", "operatingSystem": "Any",
      "publisher": {"@type": "Organization", "name": "KeyTechnologies.si", "url": "https://keytechnologies.si/"}}
head = re.sub(r'<script type="application/ld\+json">.*?</script>', '<script type="application/ld+json">' + json.dumps(ld) + '</script>', head, count=1, flags=re.S)
MAIN = (ROOT.parent.parent / 'docs/key-integration/post_planner_main.html').read_text()
(ROOT / 'post-planner.html').write_text(head + MAIN + '\n<footer>' + tail)
print('wrote post-planner.html', len(head + MAIN + tail))
