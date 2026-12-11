#!/usr/bin/env python3
"""One source for the Key Technologies DM text: docs/key-integration/dm-messages.json + the service count in sites/key-technologies/key-platform/demos/list.json.
Rewrites the first-hello and follow-up text in every DM tool (DM room, Mac DM room, Mac CRM, dashboard Ads patch and its fallback).
  python3 docs/key-integration/build_dm_messages.py           # rewrite the tools
  python3 docs/key-integration/build_dm_messages.py --check   # exit 1 if any tool is out of date (also run by the site check)
The phone number inside the text is kept in step with docs/key-integration/site-config.json by apply_site_config.py."""
import json, os, re, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
def P(*a): return os.path.join(ROOT, *a)
cfg = json.load(open(P('docs/key-integration/dm-messages.json'), encoding='utf-8'))
n = len(json.load(open(P('sites/key-technologies/key-platform/demos/list.json'), encoding='utf-8')))
phone = json.load(open(P('docs/key-integration/site-config.json')))['phone']
def render(t): return t.replace('{services}', str(n)).replace('(702) 430-2150', phone)
FIRST, FOLLOW, ASK = render(cfg['first']), render(cfg['follow']), render(cfg['ask'])
def dq(t): return json.dumps(t, ensure_ascii=False)                      # "...\n..." double-quoted JS string, {name} kept
def sq(t, email=True):                                                   # inside patch files: 'Hi '+n+',\\n\\n...' (single quoted, doubled backslashes)
    tail_email = ''
    if t.endswith('\n{email}'):
        t = t[:-len('\n{email}')]
        if email: tail_email = "+_ktDmEmail()"
    esc = lambda x: x.replace('\\', '\\\\').replace("'", "\\\\'").replace('\n', '\\\\n')
    return "'" + "'+n+'".join(esc(part) for part in t.split('{name}')) + "'" + tail_email   # EVERY {name}, not only the first
changed = []
def edit(path, fn):
    p = P(path); t = open(p, encoding='utf-8').read(); u = fn(t)
    if u != t:
        changed.append(path)
        if '--check' not in sys.argv: open(p, 'w', encoding='utf-8').write(u)
def sub1(pat, rep, t, label):
    m = re.search(pat, t, re.S)
    if not m: sys.exit('could not find ' + label)
    return t[:m.start()] + rep(m) + t[m.end():]
STR = r'"(?:[^"\\]|\\.)*"'
def room(t):  # DEF_KT open + follow + ask, and the saved-template version
    t = sub1(r'(var DEF_KT=\{\s*open:)' + STR + r'(,\s*follow:)' + STR + r'(,\s*ask:)' + STR,
             lambda m: m.group(1) + dq(FIRST) + m.group(2) + dq(FOLLOW) + m.group(3) + dq(ASK), t, 'DEF_KT')
    return re.sub(r'b\.msgsV!==\d+\)\{b\.msgs=\{\};b\.msgsV=\d+\}', 'b.msgsV!==22){b.msgs={};b.msgsV=22}', t)
edit('sites/key-technologies/outreach.html', room)
edit('.github/db-task/mac/kt-outreach.html', room)
edit('.github/db-task/mac/kt-crm.html', lambda t: sub1(r'(var DM_FOLLOW = )' + STR, lambda m: m.group(1) + dq(FOLLOW), sub1(r'(var DM_FIRST = )' + STR, lambda m: m.group(1) + dq(FIRST), t, 'DM_FIRST'), 'DM_FOLLOW'))
# the two kt lines are found by their first words (old or new)
def ads2(t):
    lines = t.split('\n'); hits = {'first': 0, 'follow': 0}
    for i, ln in enumerate(lines):
        if re.search(r"^\s*(first|follow):\{dm:function\(n\)\{return '(Hello|Hi) '\+n\+'", ln) and '_ktDmEmail()' in ln:
            k = 'first' if ln.strip().startswith('first') else 'follow'
            new = sq(FIRST if k == 'first' else FOLLOW)
            lines[i] = re.sub(r"(\{dm:function\(n\)\{return )'(?:Hello|Hi) '\+n\+'(?:\\\\'|'\+n\+'|[^'])*'(?:\+_ktDmEmail\(\))?(\},)", lambda m: m.group(1) + new + m.group(2), ln, 1); hits[k] += 1
    if hits['first'] != 1 or hits['follow'] != 1: sys.exit('ads patch: expected one first and one follow line, found %r' % hits)
    return '\n'.join(lines).replace('ADSTXT15', 'ADSTXT26').replace('ADSTXT16', 'ADSTXT26').replace('ADSTXT17', 'ADSTXT20').replace('ADSTXT18', 'ADSTXT20').replace('ADSTXT19', 'ADSTXT21').replace('ADSTXT20', 'ADSTXT22').replace('ADSTXT21', 'ADSTXT23').replace('ADSTXT22', 'ADSTXT24').replace('ADSTXT23', 'ADSTXT25').replace('ADSTXT24', 'ADSTXT26').replace('ADSTXT25', 'ADSTXT26')
edit('.github/db-task/mac/patch-dashboard-ads.js', ads2)
def fb(t):
    return sub1(r"(window\._advDMTextFor\?window\._advDMTextFor\('kt',name\):\()'(?:Hello|Hi) '\+name\+'(?:\\\\'|'\+name\+'|[^'])*'(\)\))", lambda m: m.group(1) + sq(FIRST, email=False).replace("'+n+'", "'+name+'") + m.group(2), t, 'dmkt fallback')
edit('.github/db-task/mac/patch-dashboard-dmkt.js', fb)
if '--check' in sys.argv:
    print('DM messages current' if not changed else 'DM MESSAGES OUT OF DATE in: ' + ', '.join(changed)); sys.exit(1 if changed else 0)
print('services:', n, '| rewritten:', ', '.join(changed) or 'nothing (already current)')
