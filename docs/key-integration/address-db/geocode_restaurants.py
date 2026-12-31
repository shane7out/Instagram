#!/usr/bin/env python3
"""Find a street address and map position for each restaurant (Shane 2026-12-31).
Source: OpenStreetMap Nominatim (approved host; 1 request per second; generic client name).
Reads the restaurant names from the LVR2 seed and the staged LVR list, writes LOOKUP_RESULTS.json (resumable).
Only public business facts (name, address, position). No phone numbers, no emails."""
import json, re, time, sys, urllib.parse, urllib.request, os
ROOT = os.path.dirname(os.path.abspath(__file__)) + '/../../..'
SEED = ROOT + '/sites/key-technologies/key-platform/ig-seed-b4bfdb4db5b6e67669f32c1f.json'
STAGED = ROOT + '/docs/key-integration/WATCHLIST_STAGED_ADDS.json'
GEO = ROOT + '/sites/key-technologies/key-platform/ig-geo-b4bfdb4db5b6e67669f32c1f.json'
OUT = os.path.dirname(os.path.abspath(__file__)) + '/LOOKUP_RESULTS.json'
VIEW = '-115.45,36.40,-114.85,35.90'   # the Las Vegas valley box (left, top, right, bottom)
GENERIC = set('the a an and of las vegas lv nv restaurant restaurants bar grill cafe kitchen llc inc co company nevada henderson north'.split())

def toks(s):
    s = re.sub(r"[^a-z0-9 ]", ' ', s.lower().replace("'", ''))
    return set(w for w in s.split() if w not in GENERIC and len(w) > 1)

def get(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'restaurant-address-lookup/1.0', 'Accept-Language': 'en'})
    with urllib.request.urlopen(req, timeout=25) as r:
        return json.loads(r.read().decode('utf-8'))

def search(q):
    u = 'https://nominatim.openstreetmap.org/search?' + urllib.parse.urlencode({'q': q, 'format': 'jsonv2', 'limit': 4, 'addressdetails': 1, 'viewbox': VIEW, 'bounded': 1})
    return get(u)

def fmt_addr(a):
    num = a.get('house_number', ''); road = a.get('road', '')
    street = (num + ' ' + road).strip()
    city = a.get('city') or a.get('town') or a.get('village') or ''
    parts = [p for p in [street, city, 'NV' if street or city else '', a.get('postcode', '')] if p]
    return ', '.join(parts)

def main():
    seed = json.load(open(SEED)); staged = json.load(open(STAGED))
    names = {}
    for x in seed['found']:
        if len(x) > 2 and x[2] == 'lvr':
            names[x[0].lower()] = str(x[1]).split(' | from')[0].strip()
    addr = {}
    for e in staged:
        h = e['instagram'].lower().strip('@ ')
        names.setdefault(h, e['name'])
        if re.search(r'\d', e.get('address', '')):
            addr[h] = e['address']
    have_geo = set(json.load(open(GEO)).keys())
    res = json.load(open(OUT)) if os.path.exists(OUT) else {}
    todo = [h for h in names if h not in res and h not in have_geo]
    todo.sort(key=lambda h: (h not in addr, h))     # ones with a known address first
    print('to look up', len(todo), 'already done', len(res), flush=True)
    n = 0
    for h in todo:
        nm = names[h]
        q = (addr[h] + ', Las Vegas, Nevada') if h in addr and not re.search(r'(?i)las vegas|henderson|nv', addr[h]) else addr.get(h) or (nm + ', Las Vegas, Nevada')
        rec = {'name': nm, 'q': q, 'match': 'none'}
        try:
            r = search(q)
            if h in addr and not r:
                r = search(nm + ', ' + addr[h])
            best = None
            for it in r:
                a = it.get('address', {})
                hit = toks(nm) & toks((it.get('name') or '') + ' ' + it.get('display_name', '')[:80])
                score = len(hit) / max(1, len(toks(nm)))
                is_addr_query = h in addr
                if is_addr_query and a.get('house_number'):
                    best = (1.0, it); break
                if score >= 0.5 and (best is None or score > best[0]):
                    best = (score, it)
            if best:
                it = best[1]; a = it.get('address', {})
                rec.update({'match': 'address' if h in addr else 'name', 'score': round(best[0], 2), 'address': fmt_addr(a), 'lat': round(float(it['lat']), 5), 'lon': round(float(it['lon']), 5), 'osm_name': it.get('name', '')})
        except Exception as ex:
            rec['error'] = str(ex)[:80]
        res[h] = rec; n += 1
        if n % 25 == 0:
            json.dump(res, open(OUT, 'w'), ensure_ascii=False, separators=(',', ':'))
            print(n, 'done', sum(1 for v in res.values() if v['match'] != 'none'), 'found', flush=True)
        time.sleep(1.1)
    json.dump(res, open(OUT, 'w'), ensure_ascii=False, separators=(',', ':'))
    print('finished', len(res), 'found', sum(1 for v in res.values() if v['match'] != 'none'), flush=True)

if __name__ == '__main__':
    main()
