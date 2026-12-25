#!/usr/bin/env python3
"""Builds sites/key-technologies/business-finder.html from the games.html shell (header, menu, footer) plus business_finder_main.html.
Business finder (2026-12-25, plugin 3 of OWN_SOFTWARE_PLAN.md, option B, Shane OK): geocodes the typed address with Nominatim and lists named businesses with Overpass (OpenStreetMap data), in the visitor's browser. Only this page's CSP gets the two OSM hosts. Status and notes stay in localStorage.
Re-run after changing MAIN below; then run keep_key_technologies_together.py, check_page_chrome.py and .github/site-check/static.py."""
import re, pathlib, json
ROOT = pathlib.Path(__file__).resolve().parents[2] / 'sites' / 'key-technologies'
g = (ROOT / 'games.html').read_text()
head = g.split('<main id="main"', 1)[0]   # everything before the page content (NOT a fixed line count: the menu lists change)
tail = g.split('\n<footer>', 1)[1]
TITLE = 'Business Finder | KeyTechnologies.si'
DESC = 'Type an address and a distance and see nearby businesses from public OpenStreetMap data: restaurants, offices, clinics, schools, hotels and shops. Keep a simple list with status and notes.'
head = head.replace("connect-src 'self'", "connect-src 'self' https://nominatim.openstreetmap.org https://overpass-api.de", 1)
head = re.sub(r'<title>.*?</title>', '<title>' + TITLE + '</title>', head, count=1)
head = re.sub(r'<meta name="description" content="[^"]*">', '<meta name="description" content="' + DESC + '">', head, count=1)
head = head.replace('<meta name="robots" content="noindex">', '<meta name="robots" content="index, follow, max-image-preview:large">', 1)
head = head.replace('https://keytechnologies.si/games.html', 'https://keytechnologies.si/business-finder.html')
head = re.sub(r'<meta property="og:title" content="[^"]*">', '<meta property="og:title" content="' + TITLE + '">', head, count=1)
head = re.sub(r'<meta property="og:description" content="[^"]*">', '<meta property="og:description" content="' + DESC + '">', head, count=1)
ld = {"@context": "https://schema.org", "@type": "WebApplication", "name": "Business Finder", "description": DESC,
      "url": "https://keytechnologies.si/business-finder.html", "applicationCategory": "BusinessApplication", "operatingSystem": "Any",
      "publisher": {"@type": "Organization", "name": "KeyTechnologies.si", "url": "https://keytechnologies.si/"}}
head = re.sub(r'<script type="application/ld\+json">.*?</script>', '<script type="application/ld+json">' + json.dumps(ld) + '</script>', head, count=1, flags=re.S)
MAIN = (ROOT.parent.parent / 'docs/key-integration/business_finder_main.html').read_text()
(ROOT / 'business-finder.html').write_text(head + MAIN + '\n<footer>' + tail)
print('wrote business-finder.html', len(head + MAIN + tail))
