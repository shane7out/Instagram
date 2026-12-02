#!/usr/bin/env python3
"""BRAND SPELLING (Shane, 2026-12-02: "I want to make sure KeyTechnologies.si is always together. Right now it shows Key space Technologies. Search the whole website and fix it.")
The domain-style name is ALWAYS written in one piece: KeyTechnologies.si (capital K, capital T, no space, lowercase .si); the all-capitals logo reads KEYTECHNOLOGIES.SI.
Plain "Key Technologies" (the company name without .si) in running text is NOT changed.
Runs over the site, the generator scripts (so a rebuild cannot bring the old spelling back), the email signature and the site check. Idempotent. Run from the repo root.
Pictures that have the name drawn in (share cards, email banner) are regenerated separately."""
import os, re, pathlib
ROOT = pathlib.Path('.')
EXT = {'.html', '.js', '.json', '.xml', '.txt', '.css', '.svg', '.py', '.webmanifest', '.md'}
SKIP = {'rebrand_to_ai.py', 'unify_brand.py', 'NEXT_STEPS.md', 'EMAIL_PLAN.md', 'SEO_PLAN.md'}
SWAPS = [
 (re.compile(r'KEY\s+TECHNOLOGIES(\s*<span[^>]*>\s*\.SI)', re.I if False else 0), r'KEYTECHNOLOGIES\1'),     # all-caps logo with its coloured .SI
 (re.compile(r'KEY TECHNOLOGIES\.SI'), 'KEYTECHNOLOGIES.SI'),
 (re.compile(r'Key Technologies\.(?:si|SI)'), 'KeyTechnologies.si'),
 (re.compile(r'KEY Technologies\.si'), 'KeyTechnologies.si'),
 (re.compile(r'\bkey technologies\.si\b'), 'KeyTechnologies.si'),
 (re.compile(r'Keytechnologies\.si'), 'KeyTechnologies.si'),
]
n = 0
roots = [ROOT / 'sites' / 'key-technologies', ROOT / 'docs' / 'key-integration', ROOT / '.github' / 'site-check']
for base in roots:
    for d, _, fs in os.walk(base):
        if os.sep + 'fonts' in d or 'retired-si-pages' in d: continue
        for f in fs:
            p = pathlib.Path(d) / f
            if p.suffix not in EXT or f in SKIP: continue
            try: t = p.read_text(encoding='utf-8')
            except Exception: continue
            u = t
            for pat, rep in SWAPS: u = pat.sub(rep, u)
            if u != t: p.write_text(u, encoding='utf-8'); n += 1
print('files changed:', n)
