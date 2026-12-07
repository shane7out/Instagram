#!/usr/bin/env python3
"""Central phone number. Source of truth: docs/key-integration/site-config.json.
Usage:
  python3 docs/key-integration/apply_site_config.py          # apply (rewrites old number to new everywhere)
  python3 docs/key-integration/apply_site_config.py --check  # report only, exit 1 if anything is out of date
The last applied number is remembered in docs/key-integration/.site-config-applied.json.
Only the exact old number (all its written forms) is replaced, so other phone numbers stay untouched.
"""
import json, os, re, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
CFG = os.path.join(ROOT, 'docs/key-integration/site-config.json')
STATE = os.path.join(ROOT, 'docs/key-integration/.site-config-applied.json')
SCAN = ['sites', '.github/db-task', 'llms.txt']
EXT = ('.html', '.js', '.json', '.txt', '.xml', '.css', '.sh', '.md')
SKIP = ('node_modules', '.git/', 'backup')

def digits(s):
    d = re.sub(r'\D', '', s)
    if len(d) == 11 and d[0] == '1': d = d[1:]
    if len(d) != 10: sys.exit('phone must have 10 digits: ' + s)
    return d

def forms(old, new):
    a, p, l = old[:3], old[3:6], old[6:]
    na, np_, nl = new[:3], new[3:6], new[6:]
    sep = r'(&nbsp;| | )'
    out = [
        (re.compile(r'\+1' + old), '+1' + new),
        (re.compile(r'\+1-%s-%s-%s' % (a, p, l)), '+1-%s-%s-%s' % (na, np_, nl)),
        (re.compile(r'\(%s\)%s%s-%s' % (a, sep, p, l)), lambda m: '(%s)%s%s-%s' % (na, m.group(1), np_, nl)),
        (re.compile(r'(?<![\d-])%s-%s-%s(?!\d)' % (a, p, l)), '%s-%s-%s' % (na, np_, nl)),
        (re.compile(r'(?<![\d.])%s\.%s\.%s(?!\d)' % (a, p, l)), '%s.%s.%s' % (na, np_, nl)),
    ]
    return out

def files():
    for base in SCAN:
        b = os.path.join(ROOT, base)
        if os.path.isfile(b): yield b; continue
        for r, ds, fs in os.walk(b):
            if any(s in r + '/' for s in SKIP): continue
            for f in fs:
                if f.endswith(EXT): yield os.path.join(r, f)

def main():
    check = '--check' in sys.argv
    new = digits(json.load(open(CFG))['phone'])
    old = digits(json.load(open(STATE))['digits']) if os.path.exists(STATE) else new
    if old == new:
        n = 0
        pats = [r[0] for r in forms(new, new)]
        for f in files():
            try: t = open(f, encoding='utf-8').read()
            except Exception: continue
            if any(p.search(t) for p in pats): n += 1
        print('phone', new, 'is current; appears in', n, 'files')
        if not os.path.exists(STATE) and not check:
            json.dump({'digits': new}, open(STATE, 'w'))
        return 0
    changed = 0
    for f in files():
        try: t = open(f, encoding='utf-8').read()
        except Exception: continue
        u = t
        for pat, rep in forms(old, new): u = pat.sub(rep, u)
        if u != t:
            changed += 1
            if not check: open(f, 'w', encoding='utf-8').write(u)
    if check:
        print('OUT OF DATE: %d files still use the old number' % changed); return 1 if changed else 0
    json.dump({'digits': new}, open(STATE, 'w'))
    print('updated', changed, 'files to', new)
    return 0
sys.exit(main())
