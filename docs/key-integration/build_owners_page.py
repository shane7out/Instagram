#!/usr/bin/env python3
"""Builds the private owners web page (sites/key-technologies/suite/owners.html) from docs/key-integration/owners/OWNERS.json.
Shane (2026-12-31): keep track of who owns what restaurants as a web. Names only, public handles only; noindex, no outside host.
Re-run after editing OWNERS.json."""
import json, html, pathlib
root = pathlib.Path(__file__).resolve().parents[2]
data = json.load(open(root / 'docs/key-integration/owners/OWNERS.json', encoding='utf-8'))
E = html.escape
ROW = 52; W = 358; OX = 46; RX = 118; RW = 232
def cluster(o):
    n = max(len(o['restaurants']), 1); H = max(n * ROW + 24, 120); cy = H / 2
    s = ['<svg viewBox="0 0 %d %d" role="img" aria-label="%s and their restaurants" width="100%%" style="display:block">' % (W, H, E(o['name']))]
    for i, r in enumerate(o['restaurants']):
        y = 12 + i * ROW + (ROW - 8) / 2
        dash = ' stroke-dasharray="5 5"' if r['status'] != 'confirmed' else ''
        s.append('<path d="M%d %.1f C %d %.1f, %d %.1f, %d %.1f" fill="none" stroke="#22c0f7" stroke-width="2"%s/>' % (OX + 30, cy, OX + 70, cy, RX - 40, y, RX, y, dash))
        s.append('<rect x="%d" y="%.1f" width="%d" height="%d" rx="10" fill="#13222e" stroke="%s" stroke-width="1.5"%s/>' % (RX, y - 20, RW, 40, '#22c0f7' if r['status'] == 'confirmed' else '#22c0f7', dash))
        nm = r['name'] if len(r['name']) <= 24 else r['name'][:23] + '\u2026'
        s.append('<text x="%d" y="%.1f" fill="#e8f2f8" font-size="14" font-weight="700">%s</text>' % (RX + 12, y - 2, E(nm)))
        s.append('<text x="%d" y="%.1f" fill="#9fb6c6" font-size="11">@%s</text>' % (RX + 12, y + 13, E(r['handle'][:30])))
    s.append('<circle cx="%d" cy="%.1f" r="30" fill="#0f2a40" stroke="#22c0f7" stroke-width="2.5"/>' % (OX, cy))
    ini = ''.join(w[0] for w in o['name'].split()[:2]).upper()
    s.append('<text x="%d" y="%.1f" fill="#22c0f7" font-size="17" font-weight="700" text-anchor="middle">%s</text>' % (OX, cy + 6, E(ini)))
    s.append('</svg>')
    return ''.join(s)
cards = []
for o in data['owners']:
    links = ''.join('<li><a href="https://www.instagram.com/%s/" target="_blank" rel="noopener noreferrer">@%s</a> <span>%s \u00b7 %s</span></li>' % (r['handle'], r['handle'], E(r['name']), 'confirmed' if r['status'] == 'confirmed' else 'not sure yet') for r in o['restaurants'])
    role = {'owner': 'Owner', 'rep': 'Represents them', 'other': 'Connection'}.get(o['role'], 'Connection')
    cards.append('<details class="card"><summary><span class="pm" aria-hidden="true"></span><span class="st"><span class="kick">%s \u00b7 %d restaurant%s</span><h2>%s</h2></span></summary><p class="note">%s</p>%s<ul>%s</ul></details>' % (role, len(o['restaurants']), '' if len(o['restaurants']) == 1 else 's', E(o['name']), E(o.get('note', '')), cluster(o), links))
by = {}
for o in data['owners']:
    for r in o['restaurants']: by.setdefault(r['handle'], []).append(o['name'])
shared = [(h, v) for h, v in by.items() if len(v) > 1]
sh = ''.join('<li>@%s: %s</li>' % (E(h), E(' and '.join(v))) for h, v in shared) or '<li>None yet. When two people claim the same place it shows here.</li>'
total = sum(len(o['restaurants']) for o in data['owners'])
page = '''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,minimum-scale=1,maximum-scale=1,user-scalable=no"><meta name="robots" content="noindex,nofollow">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; base-uri 'none'; form-action 'none'">
<title>Who owns what</title>
<style>:root{--bg:#0f171e;--card:#13222e;--ink:#e8f2f8;--mute:#9fb6c6;--blue:#22c0f7;--gold:#22c0f7}*{box-sizing:border-box}html,body{max-width:100%%;overflow-x:hidden}body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.45 -apple-system,system-ui,sans-serif;padding:0 16px 40px}main{max-width:460px;margin:0 auto;padding-top:18px;zoom:.85}h1{font-size:30px;margin:0 0 6px}h2{font-size:22px;margin:2px 0 6px}.sub{color:var(--mute);margin:0 0 22px}.card{background:var(--card);border:1.5px solid #2a4a60;border-radius:14px;padding:18px 16px;margin:0 0 22px}.kick{color:var(--gold);font-weight:700;font-size:14px}summary{list-style:none;display:flex;align-items:center;gap:12px;cursor:pointer;min-height:44px}summary::-webkit-details-marker{display:none}.pm{flex:0 0 auto;width:30px;height:30px;border:1.5px solid var(--blue);border-radius:9px;position:relative}.pm::before,.pm::after{content:'';position:absolute;left:7px;right:7px;top:13px;height:2px;background:var(--blue)}.pm::after{transform:rotate(90deg)}details[open] .pm::after{display:none}.st{display:block}.st h2{margin:2px 0 0}.card{padding:10px 14px}details[open]>summary{margin-bottom:8px}.note{color:var(--mute);margin:0 0 12px;font-size:15px}ul{list-style:none;margin:12px 0 0;padding:0}li{padding:10px 0;border-top:1px solid #23394a;font-size:15px}li span{display:block;color:var(--mute);font-size:13px}a{color:var(--blue);font-weight:600;text-decoration:none}.key{display:flex;gap:14px;flex-wrap:wrap;color:var(--mute);font-size:14px;margin:0 0 22px}.key b{color:var(--ink)}</style></head>
<body><main><h1>Who owns what</h1><p class="sub">Your web of owners and the restaurants they own or represent. %d restaurants, %d people. Names only.</p>
<div class="key"><span><b>Solid blue line</b> confirmed</span><span><b>Dashed line</b> not sure yet</span></div>
%s
<details class="card"><summary><span class="pm" aria-hidden="true"></span><span class="st"><span class="kick">Connections</span><h2>Shared places</h2></span></summary><ul>%s</ul></details>
<p class="sub">To add one, tell me: "this restaurant belongs to (name)".</p></main><script src="/key-platform/brandbar.js"></script></body></html>''' % (total, len(data['owners']), ''.join(cards), sh)
(root / 'sites/key-technologies/suite/owners.html').write_text(page, encoding='utf-8')
print('owners', len(data['owners']), 'restaurants', total)

# Also hand the owner of each restaurant to LVR2 (record view shows "Owner: ...") through the seed file.
seed_path = root / 'sites/key-technologies/key-platform/ig-seed-b4bfdb4db5b6e67669f32c1f.json'
seed = json.load(open(seed_path, encoding='utf-8'))
seed['own'] = {r['handle'].lower(): [o['name'], r['status']] for o in data['owners'] for r in o['restaurants']}
json.dump(seed, open(seed_path, 'w', encoding='utf-8'), separators=(',', ':'), ensure_ascii=False)
print('seed owners', len(seed['own']))
