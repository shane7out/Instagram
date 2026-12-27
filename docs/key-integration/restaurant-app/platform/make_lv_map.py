#!/usr/bin/env python3
"""Builds sites/key-technologies/brand/lv-map.json for the Key Rewards flyover: stop list (from soon.json + Johnny Mac's), positions (lv-geo.json),
the line of Las Vegas Boulevard (lv-strip.json, hand placed through known landmarks, approximate), and the US state outlines (brand/us-states.json).
Positions came from OpenStreetMap address lookups (ODbL, once, at build time). Run: python3 make_lv_map.py"""
import json, os
H = os.path.dirname(os.path.abspath(__file__)); SITE = os.path.abspath(os.path.join(H, '..', '..', '..', '..', 'sites', 'key-technologies'))
geo = json.load(open(os.path.join(H, 'lv-geo.json'))); soon = json.load(open(os.path.join(H, 'soon.json')))
by = {e['id']: e for e in soon}
stops = []
def add(k, n, kind, addr, status):
    stops.append({'id': k, 'n': n, 'k': kind, 'p': geo[{'jm-boulder': 'johnnymacs-boulder', 'jm-water': 'johnnymacs-water', 'jm-cedar': 'johnnymacs-cedar'}.get(k, k)], 's': status, 'a': addr})
# Shane 2026-12-27: Vanilla Rice first (one location, Flamingo), then Johnny Mac's (three), then the rest
e = by['vanilla-rice']; add('vanilla-rice', e['name'], e.get('kind', ''), '3654 E Flamingo Rd Ste 12, Las Vegas', 'inv')
add('jm-boulder', "Johnny Mac's, Boulder Highway", 'Sports bar and grill', '842 S Boulder Hwy, Henderson', 'on')
add('jm-water', "Johnny Mac's, Water Street", 'Sports bar and grill', '117 S Water Street, Henderson', 'on')
add('jm-cedar', "Johnny Mac's, Cedar City", 'Sports bar and grill', '2605 N Main St #130, Cedar City, UT', 'on')

order = ['ay-mexican-food', 'tt-terrace', 'ricks-bbq', 'delilah', 'ambrosia', 'ocean-prime', 'panevino', 'smash-bros', 'poke-heaven', 'vitos-tacos', 'milk-cow', 'mini-grand-prix', 'aspire-coffee', 'mia-ava']
for k in order:
    base = k.replace('-1', ''); e = by[base]
    if k not in geo: continue
    addr = (e.get('addr') or [''])[1 if k.endswith('-1') else 0]
    stops.append({'id': k, 'n': e['name'] + (' (Flamingo)' if k.endswith('-1') else ''), 'k': e.get('kind', ''), 'p': geo[k], 's': 'inv', 'a': addr.split(',')[0] + ',' + addr.split(',')[1] if addr.count(',') > 1 else addr})
out = {'states': json.load(open(os.path.join(SITE, 'brand', 'us-states.json'))), 'strip': json.load(open(os.path.join(H, 'lv-strip.json'))), 'stops': stops}
json.dump(out, open(os.path.join(SITE, 'brand', 'lv-map.json'), 'w'), separators=(',', ':'), ensure_ascii=False)
print(len(stops), 'stops;', os.path.getsize(os.path.join(SITE, 'brand', 'lv-map.json')), 'bytes')
