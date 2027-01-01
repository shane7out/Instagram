#!/usr/bin/env python3
"""Shane 2026-12-14: "make everything a little smaller ... yeah, the public website too, it's got to be smaller."
Adds ONE tiny inline style in <head> of every public page built on the standard shell (the pages with <main class="... kp-main">):
body{zoom:.9}  = everything about 10% smaller (except the top bar, which is the same size on every page), so there is less scrolling. Inline in <head> so there is no jump while loading.
Skipped on purpose: pages with a game board or the video page's drag-and-seek bar (pointer maths is not tested with zoom).
Remove everything with:  python3 docs/key-integration/add_smaller.py --undo      Idempotent. Run from the repo root."""
import glob, sys, re
SITE = 'sites/key-technologies'
MARK = '<style id="ktsmaller">body{zoom:.9}header,#ktbb{zoom:1.1111}.mobile-menu{inset:72px 0 0 0!important}</style>'   # the top bar keeps its own size (Shane 2026-12-31: same bar everywhere)
SKIP = {SITE + '/games.html', SITE + '/videos.html'}
undo = '--undo' in sys.argv
n = 0
for path in glob.glob(SITE + '/**/*.html', recursive=True):
    p = path.replace('\\', '/')
    if p in SKIP: continue
    s = open(p, encoding='utf-8').read()
    if undo:
        t = s.replace(MARK, '')
    else:
        if 'ktsmaller' in s or 'kp-main' not in s or '</head>' not in s: continue
        t = s.replace('</head>', MARK + '</head>', 1)
    if t != s: open(p, 'w', encoding='utf-8').write(t); n += 1
print(('removed from ' if undo else 'added to ') + str(n) + ' pages')
