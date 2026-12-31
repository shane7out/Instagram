#!/usr/bin/env python3
"""Picks a starting 100 people for Vanilla Rice (Shane 2026-12-31: "build out like 100 active followers in the area").
Source: the accounts @realvanillarice_ (the owner) follows (LVR2 folder 'vr', 355 accounts), minus restaurants, businesses,
blocked and removed accounts. Ranked by how many of Shane's lists each account is in (more connections first), then by follower count.
'Active' and 'in the area' cannot be measured from here: Shane checks each profile. Idempotent: re-running replaces the same 100."""
import json, re, collections, os
R = os.path.dirname(os.path.abspath(__file__)) + '/../../..'
SEED = R + '/sites/key-technologies/key-platform/ig-seed-b4bfdb4db5b6e67669f32c1f.json'
page = open(R + '/sites/key-technologies/story-viewers.html').read()
RESTO = re.compile(re.search(r"var RESTO=/(.*?)/;", page).group(1))
NOTE = re.compile(re.search(r"RESTO_NOTE=/(.*?)/(?:[a-z]*)[;,]", page).group(1))
CAT = {'hot','fav','lvr','cm','hotels','golf','biz','law','newcre','helena','philclients','foodtrucks','infl','catering','suppliers','helenaplaces'}
FID = 'vanillaricelv'
s = json.load(open(SEED))
s['found'] = [x for x in s['found'] if x[2] != FID]
lists = collections.defaultdict(set); names = {}; typ = {}
for x in s['found']:
    lists[x[0]].add(x[2]); names.setdefault(x[0], x[1].split(' | ')[0])
    if len(x) > 3: typ[x[0]] = x[3]
cand = []
for h, l in lists.items():
    if 'vr' not in l or h == FID or h == 'realvanillarice_': continue
    nm = names[h].lower()
    if typ.get(h) in ('r', 'b') or RESTO.search(h) or NOTE.search(nm): continue
    if h in s.get('blocked', []) or h in s['drop']: continue
    n = len([x for x in l if x not in CAT])
    cand.append((h, names[h], n, s['fol'].get(h, 0)))
cand.sort(key=lambda c: (-c[2], -c[3], c[0]))
pick = cand[:100]
s['lists'][FID] = 'Vanilla Rice 100 people'
for h, n, _, _ in pick: s['found'].append([h, n + ' | picked for Vanilla Rice', FID, 'p'])
s.setdefault('src', {})[FID] = {'k': [c[0] for c in pick]}
for k in ('top',):
    if FID in s[k]: s[k].remove(FID)
    s[k].insert(0, FID)
json.dump(s, open(SEED, 'w'), separators=(',', ':'), ensure_ascii=False)
json.dump([{'handle': c[0], 'name': c[1], 'lists': c[2], 'followers': c[3]} for c in pick], open(os.path.dirname(os.path.abspath(__file__)) + '/VANILLA_RICE_100.json', 'w'), indent=1, ensure_ascii=False)
print('picked', len(pick), 'of', len(cand), 'candidates')
