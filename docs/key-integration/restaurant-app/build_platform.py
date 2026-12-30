#!/usr/bin/env python3
"""Builds the Key Rewards wallet page (one wallet, every restaurant) from the brands.
Run: python3 docs/key-integration/restaurant-app/build_platform.py
Output: sites/key-technologies/lv-restaurant-rewards-demo/index.html (private demo: noindex, not in the sitemap).
Every brand with brand.json "platform": {"listed": true, "blurb": "..."} appears in the list; add "example": true for a made-up one.
Never hand-edit the output."""
import json, os, re, html
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
OUT = os.path.join(ROOT, 'sites', 'key-technologies', 'lv-restaurant-rewards-demo')
SPIN_WAITS = [24, 72, 168]  # hours to wait after the first, second and later spins (Shane 2026-12-26: 24 hours, then 3 days, then 7 days; he can change them)
SHARED_WELCOME = 500  # cents of Key Rewards every guest starts with (Shane 2026-12-28: first $10, then "let everybody start with $5 Key Rewards")
WELCOME = 500  # cents of shared credit when a guest joins (the launch offer, Shane 2026-12-26)

def load(slug):
    return json.load(open(os.path.join(HERE, 'brands', slug, 'brand.json')))

rest = []
for slug in sorted(os.listdir(os.path.join(HERE, 'brands'))):
    if slug.startswith('_'):
        continue
    try:
        b = load(slug)
    except Exception:
        continue
    p = b.get('platform') or {}
    if not p.get('listed'):
        continue
    loc = re.sub(r'<br>', ', ', b.get('loc_summary', b.get('city', '')))
    loc = html.unescape(re.sub(r'<[^>]+>', '', loc))
    exp = b['rewards'].get('expiryLine', '')
    exp = exp.replace(' and have no cash value', '').replace('Rewards never expire', 'Never expires').replace('Rewards expire', 'Expires')
    locs = json.load(open(os.path.join(HERE, 'brands', slug, 'data', 'locations.json')))
    zips = sorted({m.group(0) for l in locs for m in [re.search(r'\d{5}', l.get('a2', ''))] if m})
    pts = [{'lat': l['lat'], 'lng': l['lng']} for l in locs if isinstance(l.get('lat'), (int, float)) and isinstance(l.get('lng'), (int, float))]
    rest.append({
        'zips': zips, 'pts': pts,
        'addr': ['%s, %s' % (l['a1'], l['a2']) for l in locs], 'site': p.get('site', ''),
        'pic': ('../%s/%s' % (b['outDir'], p['pic'])) if p.get('pic') else '',
        'id': slug, 'name': b['name'], 'kind': html.unescape(b.get('kind', '')),
        'loc': loc.replace('Two in Henderson, Nevada, One in Cedar City, Utah', 'Henderson, Nevada and Cedar City, Utah'),
        'blurb': p.get('blurb', ''), 'example': bool(p.get('example')),
        'url': '../%s/' % b['outDir'], 'icon': '../%s/img/app-icon-192.png' % b['outDir'],
        'key': b['storage']['app'], 'c1': '#1b7fa8', 'c2': '#0d3550', 'b1': b['theme']['primaryDark'], 'b2': b['theme']['primary'], 'logo': '../%s/img/logo-round.png' % b['outDir'], 'welcome': int(p.get('welcomeCents') or WELCOME), 'expiry': exp.rstrip('.') + '.' if exp else ''})

for x in json.load(open(os.path.join(HERE, 'platform', 'soon.json'))):
    x.setdefault('welcome', WELCOME)
    x.setdefault('c1', '#1b7fa8')
    x.setdefault('c2', '#0d3550')
    rest.append(x)
# Map points for the list view: positions looked up once from OpenStreetMap (lv-geo.json, ODbL); the Strip line is hand placed (lv-strip.json, approximate)
geo = json.load(open(os.path.join(HERE, 'platform', 'lv-geo.json')))
strip = json.load(open(os.path.join(HERE, 'platform', 'lv-strip.json')))
for x in rest:
    if not x.get('pts'):
        x['pts'] = [{'lat': geo[k][0], 'lng': geo[k][1]} for k in (x['id'], x['id'] + '-1') if k in geo]
tpl = open(os.path.join(HERE, 'platform', 'index.html')).read()
lw = open(os.path.join(HERE, 'template', 'parts', 'lastwords.js')).read()
page = (tpl.replace('{{strip_json}}', json.dumps(strip)).replace('{{shared_cents}}', str(SHARED_WELCOME)).replace('{{spin_waits}}', json.dumps(SPIN_WAITS)).replace('{{welcome_cents}}', str(WELCOME)).replace('{{welcome}}', '$%d.00' % (WELCOME // 100))
        .replace('{{restaurants_json}}', json.dumps(rest, ensure_ascii=False).replace('</', '<\\/'))
        .replace('{{lastwords}}', lw.replace("var SEL='p,.muted,.sub,label,small,h3,h4,.stat span,.fine,.empty,.dh,.rn'", "var SEL='.sub,.fine'").replace('</script', '<\\/script')))
os.makedirs(OUT, exist_ok=True)
open(os.path.join(OUT, 'index.html'), 'w').write(page)
print('built platform with %d restaurants -> %s' % (len(rest), OUT))
