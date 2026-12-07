#!/usr/bin/env python3
"""Builds the approved-facts file the reply helper may quote: the home page FAQ answers, word for word, plus the phone number.
  python3 docs/key-integration/agents/build_knowledge.py            # rebuild knowledge/company-facts.json (bumps version only if text changed)
  python3 docs/key-integration/agents/build_knowledge.py --check    # exit 1 if the file is out of date with the live page (stale facts)
Facts come ONLY from our own pages. Nothing is invented. A person approves the file before an agent may use it (approved_by_owner flag)."""
import hashlib, html, json, os, re, sys
H = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(H, '..', '..', '..'))
OUT = os.path.join(H, 'knowledge', 'company-facts.json')
page = open(os.path.join(ROOT, 'sites/key-technologies/index.html'), encoding='utf-8').read()
def clean(s):
    s = re.sub(r'<[^>]+>', '', s); s = html.unescape(s).replace(' ', ' ')
    return re.sub(r'\s+', ' ', s).strip()
facts = []
for m in re.finditer(r'<details[^>]*>\s*<summary>(.*?)</summary>(.*?)</details>', page, re.S):
    q, a = clean(m.group(1)), clean(m.group(2))
    if q.endswith('?') and a and 'Optional' not in q: facts.append({'question': q, 'answer': a, 'source': 'index.html (FAQ)'})
cfg = json.load(open(os.path.join(ROOT, 'docs/key-integration/site-config.json')))
facts.append({'question': 'What is your phone number?', 'answer': 'You can call or text ' + cfg['phone'] + '.', 'source': 'site-config.json'})
body = json.dumps(facts, sort_keys=True)
digest = hashlib.sha256(body.encode()).hexdigest()[:16]
old = json.load(open(OUT)) if os.path.exists(OUT) else {}
if '--check' in sys.argv:
    print('knowledge is current' if old.get('digest') == digest else 'STALE: the page changed since the facts were approved'); sys.exit(0 if old.get('digest') == digest else 1)
ver = old.get('version', 0) + (0 if old.get('digest') == digest else 1)
keep_ok = old.get('approved_by_owner', False) if old.get('digest') == digest else False
json.dump({'_note': 'Grounded facts for the reply drafter. Rebuilt from our own pages; changes reset approval until Shane approves.', 'version': ver, 'digest': digest,
           'approved_by_owner': keep_ok, 'facts': facts}, open(OUT, 'w'), indent=1, ensure_ascii=False)
print('facts:', len(facts), '| version', ver, '| approved by owner:', keep_ok)
