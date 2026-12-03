#!/usr/bin/env python3
"""Keep "Key Technologies" on one line (Shane, 2026-12-03: "make sure Key Technologies always stays together, not Key on one line and Technologies on the next; it is too hard to read").
Turns the space in the visible words "Key Technologies" into a non-breaking space (&nbsp;) in the BODY TEXT of every page under sites/key-technologies.
Never touches: the <head> (titles, descriptions, share cards), attributes, scripts, styles, JSON-LD, comments, textareas. Idempotent.
Run it as one of the LAST steps after any generator (build_*.py, apply_*.py, add_*.py), because the generators write the plain space again.
    python3 docs/key-integration/keep_key_technologies_together.py            # applies
    python3 docs/key-integration/keep_key_technologies_together.py --dry-run  # counts only"""
import os, re, sys, pathlib
DRY = '--dry-run' in sys.argv
ROOT = pathlib.Path(__file__).resolve().parents[2] / 'sites' / 'key-technologies'
PAT = re.compile(r'Key[ \t\r\n]+Technologies\b')
PAT2 = re.compile(r'Key[ \t\r\n]+Private[ \t\r\n]+AI\b')   # 2026-12-03: the renamed Private LLM service
SKIP = re.compile(r'(<script\b.*?</script>|<style\b.*?</style>|<textarea\b.*?</textarea>|<!--.*?-->|<[^>]+>)', re.S | re.I)
files = changed = total = 0
for d, dirs, fs in os.walk(ROOT):
    if os.sep + 'fonts' in d or os.sep + 'video' in d or os.sep + 'images' in d: continue
    for f in fs:
        if not f.endswith('.html'): continue
        p = pathlib.Path(d) / f
        t = p.read_text(encoding='utf-8')
        b = t.lower().find('<body')
        if b < 0: continue
        head, body = t[:b], t[b:]
        parts = SKIP.split(body)
        n = 0
        for i, seg in enumerate(parts):
            if i % 2 == 1: continue          # a tag, script, style or comment: untouched
            new, k = PAT.subn('Key&nbsp;Technologies', seg)
            new, k2 = PAT2.subn('Key&nbsp;Private&nbsp;AI', new); k += k2
            if k: parts[i] = new; n += k
        files += 1
        if n:
            total += n; changed += 1
            if not DRY: p.write_text(head + ''.join(parts), encoding='utf-8')
print(('DRY RUN: ' if DRY else '') + 'pages checked %d, pages changed %d, phrases joined %d' % (files, changed, total))
