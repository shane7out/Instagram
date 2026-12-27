#!/usr/bin/env python3
"""Builds sites/key-technologies/brand/lv-map.json for the Key Rewards flyover: stop list (from soon.json + Johnny Mac's), positions (lv-geo.json),
the line of Las Vegas Boulevard (lv-strip.json, hand placed through known landmarks, approximate), and the US state outlines (brand/us-states.json).
Positions came from OpenStreetMap address lookups (ODbL, once, at build time). Run: python3 make_lv_map.py"""
import json, os
H = os.path.dirname(os.path.abspath(__file__)); SITE = os.path.abspath(os.path.join(H, '..', '..', '..', '..', 'sites', 'key-technologies'))
geo = json.load(open(os.path.join(H, 'lv-geo.json'))); soon = json.load(open(os.path.join(H, 'soon.json')))
stops = [{'id': 'jm-boulder', 'n': "Johnny Mac's, Boulder Highway", 'k': 'Sports bar and grill', 'p': geo['johnnymacs-boulder'], 's': 'on', 'a': '842 S Boulder Hwy, Henderson'},
         {'id': 'jm-water', 'n': "Johnny Mac's, Water Street", 'k': 'Sports bar and grill', 'p': geo['johnnymacs-water'], 's': 'on', 'a': '117 S Water Street, Henderson'}]
by = {e['id']: e for e in soon}
order = ['vanilla-rice', 'vanilla-rice-1', 'tt-terrace', 'ricks-bbq', 'delilah', 'ambrosia', 'ocean-prime', 'panevino', 'smash-bros', 'poke-heaven', 'vitos-tacos', 'milk-cow', 'mini-grand-prix', 'aspire-coffee', 'mia-ava']
for k in order:
    base = k.replace('-1', ''); e = by[base]
    if k not in geo: continue
    addr = (e.get('addr') or [''])[1 if k.endswith('-1') else 0]
    stops.append({'id': k, 'n': e['name'] + (' (Flamingo)' if k.endswith('-1') else ''), 'k': e.get('kind', ''), 'p': geo[k], 's': 'inv', 'a': addr.split(',')[0] + ',' + addr.split(',')[1] if addr.count(',') > 1 else addr})
out = {'states': json.load(open(os.path.join(SITE, 'brand', 'us-states.json'))), 'strip': json.load(open(os.path.join(H, 'lv-strip.json'))), 'stops': stops}
json.dump(out, open(os.path.join(SITE, 'brand', 'lv-map.json'), 'w'), separators=(',', ':'), ensure_ascii=False)
print(len(stops), 'stops;', os.path.getsize(os.path.join(SITE, 'brand', 'lv-map.json')), 'bytes')
