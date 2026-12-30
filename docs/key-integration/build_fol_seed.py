#!/usr/bin/env python3
"""Reads the "about N followers" numbers from WATCHLIST.md rows and writes them to the `fol` map in the LVR2 seed.
Shane's own numbers (typed in LVR2) always win over these. Run after adding a watch list row."""
import json,re
fol={}
for l in open('docs/key-integration/WATCHLIST.md'):
    m=re.match(r'\|\s*\[@([A-Za-z0-9._]+)\]',l)
    if not m: continue
    f=re.search(r'about ([\d][\d,\.]*)\s*([KkMm]?)\s+followers',l)
    if not f: continue
    n=float(f.group(1).replace(',',''));u=f.group(2).lower()
    fol[m.group(1).lower()]=int(round(n*(1000 if u=='k' else 1000000 if u=='m' else 1)))
import os
nc='docs/key-integration/new-creators.json'
if os.path.exists(nc):
    for r in json.load(open(nc)):
        if r.get('followers_about'): fol[r['handle']]=r['followers_about']
sp='sites/key-technologies/key-platform/ig-seed-b4bfdb4db5b6e67669f32c1f.json'
d=json.load(open(sp));d['fol']=fol
json.dump(d,open(sp,'w'),ensure_ascii=False,separators=(',',':'))
print(len(fol),'follower counts written')
