#!/usr/bin/env python3
"""Puts every restaurant address we know into one table for LVR2 (Shane 2026-12-31: "I need all their addresses ... build my own search database").
Sources, in this order: the staged LVR list (addresses read off profiles), the LVR backup of Sept 2026, the OpenStreetMap lookup.
Public business addresses only: no phone numbers, no emails. Output: key-platform/ig-addr-...json {handle: [address, source]} and MISSING.txt."""
import json, re, os
D = os.path.dirname(os.path.abspath(__file__)); R = D + '/../../..'
SEED = R + '/sites/key-technologies/key-platform/ig-seed-b4bfdb4db5b6e67669f32c1f.json'
OUT = R + '/sites/key-technologies/key-platform/ig-addr-b4bfdb4db5b6e67669f32c1f.json'
seed = json.load(open(SEED))
lvr = {x[0].lower(): x[1].split(' | ')[0] for x in seed['found'] if len(x) > 2 and x[2] == 'lvr'}
addr = {}
def put(h, a, src):
    a = re.sub(r'\s+', ' ', str(a)).strip()
    if h and a and re.search(r'\d', a) and h not in addr: addr[h] = [a, src]
for e in json.load(open(R + '/docs/key-integration/WATCHLIST_STAGED_ADDS.json')):
    put(e['instagram'].lower().strip('@ '), e.get('address', ''), 'seen on their profile')
crec = json.load(open(R + '/.github/db-task/backups/dashboard_crec.20260910T184922Z.json'))
for r in crec.values():
    for k in ('instagram', 'igHandle'):
        v = str(r.get(k, '')).lower().strip('@ /')
        v = re.sub(r'^https?://(www\.)?instagram\.com/', '', v).split('?')[0].strip('/')
        put(v, r.get('address', ''), 'LVR list, September 2026')
for h, v in json.load(open(D + '/LOOKUP_RESULTS.json')).items():
    if v.get('match') in ('address', 'name') and v.get('address'): put(h, v['address'], 'OpenStreetMap')
json.dump(addr, open(OUT, 'w'), separators=(',', ':'), ensure_ascii=False)
miss = sorted(h for h in lvr if h not in addr)
open(D + '/MISSING.txt', 'w').write('Restaurants in the LVR list with no address yet (%d of %d)\n' % (len(miss), len(lvr)) + '\n'.join('%s | %s' % (h, lvr[h]) for h in miss) + '\n')
print('addresses', len(addr), '| LVR list', len(lvr), '| with address', len(lvr) - len(miss), '| missing', len(miss))
