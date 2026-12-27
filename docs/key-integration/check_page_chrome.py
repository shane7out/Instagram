#!/usr/bin/env python3
"""Shane's rule (2026-12-04): every public page looks identical: the same header (logo, Home, hamburger), the same menu and the same footer.
Run from the repo root after building ANY page: python3 docs/key-integration/check_page_chrome.py
It lists every public page (not a redirect, not marked noindex) that lacks the standard header, mobile menu or footer. Empty list = pass.
Also run the phone-width overflow check (see NEXT_STEPS 664) before shipping."""
import os, sys
ROOT = 'sites/key-technologies'
bad = []
SKIP = {'key-mail.html', 'key-pageviews.html', 'key-owner.html', 'key-inbox.html', 'key-lb-admin.html', 'outreach.html', 'menu.html', 'key-blaster/index.html'}   # owner screens and the sample restaurant menu: app-style on purpose
for dp, dn, fn in os.walk(ROOT):
    for f in sorted(fn):
        if not f.endswith('.html'): continue
        p = os.path.join(dp, f); s = open(p, encoding='utf-8', errors='ignore').read()
        if 'Redirecting' in s[:1500] or 'http-equiv="refresh"' in s[:2500] or '>Moved<' in s[:1500]: continue
        if 'noindex' in s[:6000] or f in SKIP or p.endswith('key-blaster/index.html'): continue
        if not ('<header' in s and 'burgerBtn' in s and 'class="mobile-menu"' in s and '<footer' in s and 'foot-links' in s): bad.append(p[len(ROOT) + 1:])
print('\n'.join(bad) or 'ALL PUBLIC PAGES HAVE THE STANDARD HEADER, MENU AND FOOTER')
sys.exit(1 if bad else 0)
