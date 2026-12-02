#!/usr/bin/env python3
"""REBRAND keytechnologies.si -> keytechnologies.ai (Shane, 2026-12-02: "remove everything that has to do with SI ... change it into keytechnologies.ai ... rebrand the whole thing").

DO NOT RUN ON THE LIVE BRANCH UNTIL keytechnologies.ai ANSWERS WITH THE SITE (DNS + GitHub Pages custom domain + HTTPS ready). Until then the site only answers at
keytechnologies.si; pointing every canonical link, sitemap entry and share-card address at .ai early would break them. Run from the repo root:
    python3 docs/key-integration/rebrand_to_ai.py --dry-run     # counts only, changes nothing
    python3 docs/key-integration/rebrand_to_ai.py               # applies; then run the post-step chain checks (see CUTOVER in NEXT_STEPS.md)
Idempotent. What it does:
  1. Home page: removes the AI -> SI name-change boxes and line under the headline; the first FAQ question becomes "What does AI mean?" (page text and FAQ JSON-LD).
  2. Retires the two SI explainer guides (ai-and-si-same-thing-new-name, ai-is-now-si-see-it-yourself): originals are MOVED to docs/key-integration/retired-si-pages/ (backup, not deleted),
     a tiny redirect page stays at the old address, and their cards / list entries / sitemap / llms.txt lines are removed; build_guides.py stops registering them.
  3. Rewrites the few sentences that explain "SI" in the other guides.
  4. Global text swap, in the site AND in the generator scripts (so a rebuild cannot bring the old name back):
       keytechnologies.si -> keytechnologies.ai, "Key Technologies.si" -> "Key Technologies.ai", "KEY TECHNOLOGIES.SI" -> "KEY TECHNOLOGIES.AI", the blue ".SI" in the logo -> ".AI",
       "AI/SI" and "AI / SI" -> "AI".
  5. Prints what is left (anything still saying .si / SI / Super Intelligence) so nothing is missed.
NOT done by this script (pictures with the old name drawn into them): share cards og-*.png, thumbs, the email banner GIF/PNG: they are regenerated separately."""
import os, re, sys, shutil, pathlib

DRY = '--dry-run' in sys.argv
ROOT = pathlib.Path('.')
SITE = ROOT / 'sites' / 'key-technologies'
RETIRED = ROOT / 'docs' / 'key-integration' / 'retired-si-pages'
SLUGS = ['ai-and-si-same-thing-new-name', 'ai-is-now-si-see-it-yourself']
TEXT_EXT = {'.html', '.js', '.json', '.xml', '.txt', '.css', '.webmanifest', '.svg', '.py', '.yml', '.yaml', '.md'}
stats = {}

def bump(k, n=1): stats[k] = stats.get(k, 0) + n

def read(p): return p.read_text(encoding='utf-8')
def write(p, t):
    if not DRY: p.write_text(t, encoding='utf-8')

def edit(p, fn, key):
    if not p.exists(): return
    o = read(p); n = fn(o)
    if n != o:
        write(p, n); bump(key)

# ---------------------------------------------------------------- 1. home page
def home(t):
    i = t.find('<div class="aisi"')
    if i >= 0:
        j = t.find('</p>', t.find('<p class="aisi-line">', i))
        if j > i: t = t[:i] + t[j + 4:].lstrip('\n')
    # first FAQ: page text
    m = re.search(r'<details open>\s*<summary>What does AI/SI \(Super Intelligence\) mean\?</summary>.*?</details>', t, re.S)
    if m:
        new = ('<details open>\n      <summary>What does AI mean?</summary>\n'
               '      <p style="font-size:1.2em;line-height:1.5;margin-bottom:12px"><strong>AI stands for Artificial Intelligence.</strong> It is software that can read, write, summarize and answer questions, and take on busywork that used to need a person at a keyboard.</p>\n'
               '      <p>We use the most advanced AI available as a real working tool, the same way a contractor reaches for a power tool instead of a hand tool, backed by real security and infrastructure fundamentals so the result actually holds up, not just a demo that looks good once. A person checks anything that matters. <a href="guides/what-is-ai-si.html">Read the plain-English guide</a>.</p>\n'
               '    </details>')
        t = t[:m.start()] + new + t[m.end():]
    # first FAQ: JSON-LD
    t = re.sub(r'"name": "What does AI/SI \(Super Intelligence\) mean\?",\s*"acceptedAnswer": \{\s*"@type": "Answer",\s*"text": "[^"]*"',
               '"name": "What does AI mean?",\n      "acceptedAnswer": {\n        "@type": "Answer",\n        "text": "AI stands for Artificial Intelligence. It is software that can read, write, summarize and answer questions, and take on busywork that used to need a person at a keyboard. We use the most advanced AI available as a real working tool, the same way a contractor reaches for a power tool instead of a hand tool, backed by real security and infrastructure fundamentals so the result actually holds up, not just a demo that looks good once. A person checks anything that matters."', t, flags=re.S)
    return t
edit(SITE / 'index.html', home, 'home page')

# ---------------------------------------------------------------- 2. retire the two SI guides
STUB = ('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="refresh" content="0;url=index.html"><meta name="robots" content="noindex">'
        '<title>Moved</title></head><body><p><a href="index.html">Go to the guides</a></p></body></html>\n')
for s in SLUGS:
    f = SITE / 'guides' / (s + '.html')
    if f.exists() and 'http-equiv="refresh"' not in read(f)[:600]:
        if not DRY:
            RETIRED.mkdir(parents=True, exist_ok=True)
            shutil.copy2(f, RETIRED / f.name)
            f.write_text(STUB, encoding='utf-8')
        bump('guides retired')

def hub(t):
    for s in SLUGS:
        t = re.sub(r'<a href="%s\.html"><b>.*?</a>' % re.escape(s), '', t, flags=re.S)
        t = re.sub(r',\s*\{"@type": "ListItem", "position": \d+, "name": "[^"]*", "url": "https://keytechnologies\.(?:si|ai)/guides/%s\.html"\}' % re.escape(s), '', t)
    return t
edit(SITE / 'guides' / 'index.html', hub, 'guides hub')

def sitemap(t):
    for s in SLUGS:
        t = re.sub(r'\s*<url>\s*<loc>https://keytechnologies\.(?:si|ai)/guides/%s\.html</loc>.*?</url>' % re.escape(s), '', t, flags=re.S)
    return t
edit(SITE / 'sitemap.xml', sitemap, 'sitemap')

def llms(t):
    return ''.join(l for l in t.splitlines(True) if not any(s in l for s in SLUGS))
edit(SITE / 'llms.txt', llms, 'llms.txt')

def build_guides_unregister(t):
    return re.sub(r"^GUIDES\['G(?:18|19)'\] = G(?:18|19)\s*\n", '', t, flags=re.M)
edit(ROOT / 'docs' / 'key-integration' / 'build_guides.py', build_guides_unregister, 'build_guides.py')

# ---------------------------------------------------------------- 3. sentences that explain "SI" elsewhere (page AND generator)
SENT = [
 (r'What does AI/SI \(Super Intelligence\) mean\?', 'What does AI mean?'),
 (r'AI/SI stands for Artificial Intelligence / Super Intelligence\.', 'AI stands for Artificial Intelligence.'),
 (r'\s*(?:<strong>)?SI is Super Intelligence(?:</strong>)?, a word for AI that would be far more capable than any person, and the direction the most advanced AI is heading\.', ''),
 (r'At Key Technologies the two letters work as a pair\..*?keytechnologies\.(?:si|ai)\.',
  'At Key Technologies we put the most advanced AI available to work for you as a practical business tool, backed by real security and infrastructure basics so the result holds up and is not just a demo that looks good once.'),
 (r'What does AI/SI stand for\?', 'What does AI stand for?'),
 (r'Key Technologies uses it as its name for putting the most advanced AI available to work as a practical business tool\.', 'Key Technologies puts the most advanced AI available to work as a practical business tool.'),
]
def sentences(t):
    for pat, rep in SENT: t = re.sub(pat, rep, t, flags=re.S)
    return t


# ---------------------------------------------------------------- 3b. apply_aisi.py (turned AI/SI into AI on every rebuild): no longer needed, becomes a stub (original kept in the retired folder)
AISI = ROOT / 'docs' / 'key-integration' / 'apply_aisi.py'
if AISI.exists() and 'RETIRED STUB' not in read(AISI):
    if not DRY:
        RETIRED.mkdir(parents=True, exist_ok=True)
        shutil.copy2(AISI, RETIRED / 'apply_aisi.py.txt')
        AISI.write_text('#!/usr/bin/env python3\n"""RETIRED STUB (2026-12-02, rebrand to keytechnologies.ai). The site no longer uses the "AI/SI" wording, so there is nothing to convert.\n'
                        'add_light_look.py still calls this file; it now does nothing. The original is in docs/key-integration/retired-si-pages/apply_aisi.py.txt."""\nprint("apply_aisi: retired, nothing to do")\n', encoding='utf-8')
    bump('apply_aisi retired')
# ---------------------------------------------------------------- 4. global swap
SWAPS = [
 ('keytechnologies\\.si', 'keytechnologies\\.(?:si|ai)'),
 ('<span class="logo-si">.SI</span>', '<span class="logo-si">.AI</span>'),
 ('KEY TECHNOLOGIES.SI', 'KEY TECHNOLOGIES.AI'),
 ('KEYTECHNOLOGIES.SI', 'KEYTECHNOLOGIES.AI'),
 ('Key Technologies.SI', 'Key Technologies.ai'),
 ('Key Technologies.si', 'Key Technologies.ai'),
 ('keytechnologies.si', 'keytechnologies.ai'), ('KeyTechnologies.si', 'KeyTechnologies.ai'), ('Keytechnologies.si', 'Keytechnologies.ai'),
 ('Artificial Intelligence / Super Intelligence', 'Artificial Intelligence'),
 ('AI / SI', 'AI'), ('AI/SI', 'AI'),
]
# --content-only (Shane, 2026-12-02: "remove everything about AI versus SI", staying on keytechnologies.si): only the SI wording is removed, the domain and the KeyTechnologies.si name are NOT touched.
if '--content-only' in sys.argv:
    SWAPS = [x for x in SWAPS if x[0] in ('Artificial Intelligence / Super Intelligence', 'AI / SI', 'AI/SI')]

def swap(t):
    for a, b in SWAPS: t = t.replace(a, b)
    return t

def targets():
    for base in (SITE,):
        for d, _, fs in os.walk(base):
            if os.sep + 'fonts' in d or os.sep + 'video' in d: continue
            for f in fs:
                p = pathlib.Path(d) / f
                if p.suffix in TEXT_EXT or f in ('CNAME',): yield p
    for p in (ROOT / 'docs' / 'key-integration').glob('*'):
        if p.suffix in ('.py', '.html', '.js') and p.name != 'rebrand_to_ai.py': yield p
    for sub in ('.github/site-check', '.github/workflows'):
        for p in (ROOT / sub).glob('*'):
            if p.is_file() and p.suffix in ('.py', '.js', '.yml', '.yaml', '.txt', ''): yield p

for p in targets():
    if RETIRED in p.parents or 'retired-si-pages' in str(p): continue
    try: o = read(p)
    except Exception: continue
    n = swap(sentences(o))
    if n != o:
        write(p, n); bump('files swapped')

print(('DRY RUN: ' if DRY else '') + 'done:', stats)

# ---------------------------------------------------------------- 5. leftovers
left = {}
pats = {r'\.si\b': 'old .si', r'(?<![A-Za-z./])\bSI\b(?!/)': 'standalone SI', r'Super ?[Ii]ntelligence': 'Super Intelligence / superintelligence'}
for p in targets():
    if 'retired-si-pages' in str(p): continue
    try: t = read(p)
    except Exception: continue
    for pat, label in pats.items():
        c = len(re.findall(pat, t))
        if c: left.setdefault(label, []).append((str(p), c))
for label, rows in left.items():
    print('LEFT OVER (%s): %d file(s)' % (label, len(rows)))
    for r in rows[:12]: print('   ', r)
