#!/usr/bin/env python3
"""Fold good lookup results into the radius-tool positions (public business facts only).
Keeps address matches and name matches whose OSM name really is the same name (token overlap 0.6 or more); never overwrites an existing entry.
Run after geocode_restaurants.py; entry = handle: [lat, lon, name, 'a' (address) or 'n' (found by name)]."""
import json, os, re
GENERIC = set('the a an and of las vegas lv nv restaurant restaurants bar grill cafe kitchen llc inc co company nevada henderson north'.split())
def toks(x):
    x = re.sub(r"[^a-z0-9 ]", ' ', x.lower().replace("'", ''))
    return set(w for w in x.split() if w not in GENERIC and len(w) > 1)
def same(a, b):
    A, B = toks(a), toks(b)
    return bool(A and B) and len(A & B) / len(A | B) >= 0.6
D = os.path.dirname(os.path.abspath(__file__))
GEO = D + '/../../../sites/key-technologies/key-platform/ig-geo-b4bfdb4db5b6e67669f32c1f.json'
res = json.load(open(D + '/LOOKUP_RESULTS.json')); g = json.load(open(GEO)); add = 0
for h, v in res.items():
    if not h or h in g or v.get('match') not in ('address', 'name'): continue
    if v['match'] == 'name' and (v.get('score', 0) < 0.6 or not same(v['name'], v.get('osm_name', ''))): continue
    g[h] = [round(v['lat'], 5), round(v['lon'], 5), v['name'], 'a' if v['match'] == 'address' else 'n']; add += 1
json.dump(g, open(GEO, 'w'), separators=(',', ':'), ensure_ascii=False)
print('added', add, 'total', len(g))
