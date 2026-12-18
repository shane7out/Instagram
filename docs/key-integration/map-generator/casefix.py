"""Never yell (Shane 2026-12-18): turn the ALL-CAPS words painted on the map into normal sentence case.
Usage: python3 casefix.py map-d.svg map-d-lower.svg   (then node render.js map-d-lower.svg out.jpg)
Keeps 2-letter state codes (NV, UT, CA ...) as they are, capitalises the names of places, drops wide letter spacing."""
import re, sys
STATES = set('AL AK AZ AR CA CO CT DE FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY'.split())
# whole lines that continue a sentence, or need a special form
FULL = {'THAN ANYONE ELSE WEST OF': 'than anyone else west of', 'WE SERVE MORE WINGS': 'We serve more wings'}
PROPER = {'mississippi', 'river', 'henderson', 'nevada', 'utah', 'cedar', 'city', 'boulder', 'highway', 'water', 'street', 'johnny', "mac's", 'nv'}
def fix(txt, first=True):
    if txt in FULL: return FULL[txt]
    words = txt.split(' ')
    out = []
    for i, w in enumerate(words):
        core = re.sub(r'[^A-Za-z\']', '', w)
        if core in STATES and len(words) == 1:        # state codes stay
            out.append(w); continue
        lw = w.lower()
        if re.sub(r"[^a-z']", '', lw) in PROPER or (i == 0 and first):
            lw = re.sub(r"[a-z]", lambda m: m.group(0).upper(), lw, count=1)
        out.append(lw)
    return ' '.join(out)
def repl(m):
    head, body, tail = m.group(1), m.group(2), m.group(3)
    letters = re.sub(r'[^A-Za-z]', '', body)
    if len(letters) < 3 or body != body.upper() or re.search(r'<|&', body):
        return m.group(0)
    head = re.sub(r'letter-spacing="[^"]*"', 'letter-spacing="0.5"', head)
    return head + fix(body) + tail
s = open(sys.argv[1], encoding='utf-8').read()
s = re.sub(r'(<text\b[^>]*>)([^<]*)(</text>)', repl, s)
open(sys.argv[2], 'w', encoding='utf-8').write(s)
