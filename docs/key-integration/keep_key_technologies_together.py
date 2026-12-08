#!/usr/bin/env python3
"""Keep "Key Technologies" on one line (Shane, 2026-12-03: "make sure Key Technologies always stays together, not Key on one line and Technologies on the next; it is too hard to read")
and keep OUR OWN phone number on one line too (Shane, 2026-12-08: a screenshot showed "(702) 430-" / "2150" split across two lines - "the phone number should always be on its own line, don't break it up ever").
Turns the space in the visible words "Key Technologies" into a non-breaking space (&nbsp;), and the space and hyphen inside our own phone number (from docs/key-integration/site-config.json)
into a non-breaking space and a non-breaking hyphen, in the BODY TEXT of every page under sites/key-technologies. Never touches: the <head> (titles, descriptions, share cards), attributes,
scripts, styles, JSON-LD, comments, textareas - so a sample restaurant's own phone number in demo data is never touched, only our number in real page text. Idempotent.
Run it as one of the LAST steps after any generator (build_*.py, apply_*.py, add_*.py), because the generators write the plain space (and hyphen) again.
    python3 docs/key-integration/keep_key_technologies_together.py            # applies
    python3 docs/key-integration/keep_key_technologies_together.py --dry-run  # counts only"""
import os, re, sys, json, pathlib
DRY = '--dry-run' in sys.argv
ROOT = pathlib.Path(__file__).resolve().parents[2] / 'sites' / 'key-technologies'
CFG = pathlib.Path(__file__).resolve().parents[1] / 'key-integration' / 'site-config.json'
PAT = re.compile(r'Key[ \t\r\n]+Technologies\b')
PAT2 = re.compile(r'Your[ \t\r\n]+Own[ \t\r\n]+AI\b')   # 2026-12-03: the renamed Private LLM service
_d = re.sub(r'\D', '', json.loads(CFG.read_text())['phone'])
if len(_d) == 11 and _d[0] == '1': _d = _d[1:]
_a, _p, _l = _d[0:3], _d[3:6], _d[6:10]
PAT3 = re.compile(r'\(%s\)(?:[ \t\r\n]|&nbsp;)+%s[-‑](?:[ \t\r\n]|&nbsp;)*%s\b' % (_a, _p, _l))   # our own number only; a sample business's number never matches
PHONE_JOINED = '(%s)&nbsp;%s‑%s' % (_a, _p, _l)                                                    # ‑ = non-breaking hyphen: looks identical, never a line-break point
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
            new, k2 = PAT2.subn('Your&nbsp;Own&nbsp;AI', new); k += k2
            fixed = PAT3.sub(PHONE_JOINED, new); k3 = 0 if fixed == new else 1; new = fixed; k += k3   # PAT3 also matches the already-fixed form, so count a real change only
            if k: parts[i] = new; n += k
        files += 1
        if n:
            total += n; changed += 1
            if not DRY: p.write_text(head + ''.join(parts), encoding='utf-8')
print(('DRY RUN: ' if DRY else '') + 'pages checked %d, pages changed %d, phrases joined %d' % (files, changed, total))
