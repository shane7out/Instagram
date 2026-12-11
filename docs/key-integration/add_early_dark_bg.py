#!/usr/bin/env python3
"""Shane 2026-12-10: "I don't know why I see white on top. It should only be blue even when I refresh the page."
The dark background was already set by the main stylesheet (which is render-blocking, so normally no white should
show), but Instagram's in-app browser is a quirky webview and he saw a white flash on more than one refresh. This
adds a tiny inline style as the very first thing in <head>, right after the charset meta, so the page is painted
dark from the first possible frame no matter how the surrounding webview behaves or how long the real stylesheet
takes to arrive - no dependency on any external file loading first.
Idempotent: skips a page that already has the EARLYDARK marker. Run from the repo root:
    python3 docs/key-integration/add_early_dark_bg.py
"""
import glob, os

SITE = 'sites/key-technologies'
MARK = '<style id="EARLYDARK">html,body{background:#0f171e!important}</style>'
NEEDLE = '<meta charset="utf-8">'
# Built by docs/key-integration/build_owner_screen.py from its own template, not written here directly -
# it already paints dark immediately in its own inline <style>, and hand-editing its output just makes
# build_owner_screen.py --check think it's out of date. Skip these; patch the generator instead if it ever needs it.
SKIP = {SITE + '/key-owner.html', SITE + '/key-inbox.html', SITE + '/key-lb-admin.html', SITE + '/rewards-layout-preview.html'}  # the last one is a light-background tool

changed = []
for path in glob.glob(SITE + '/**/*.html', recursive=True):
    if path in SKIP or path.replace('\\', '/') in SKIP:
        continue
    s = open(path, encoding='utf-8').read()
    if 'EARLYDARK' in s or NEEDLE not in s:
        continue
    s = s.replace(NEEDLE, NEEDLE + MARK, 1)
    open(path, 'w', encoding='utf-8').write(s)
    changed.append(path)
print('pages updated:', len(changed))
