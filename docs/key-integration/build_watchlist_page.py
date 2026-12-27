#!/usr/bin/env python3
"""Builds the tap-to-open watch list page (sites/key-technologies/suite/watchlist.html) from docs/key-integration/WATCHLIST.md,
and turns every @handle in WATCHLIST.md into an Instagram link. Handles are public account names only. Re-run after adding a row."""
import re, html, pathlib
root = pathlib.Path(__file__).resolve().parents[2]
md_path = root / 'docs/key-integration/WATCHLIST.md'
md = md_path.read_text(encoding='utf-8')
rows = {'people': [], 'biz': []}
sect = 'people'
out_lines = []
for line in md.split('\n'):
    if line.startswith('| Handle'): sect = 'biz'
    m = re.match(r'^\|\s*\[?@([A-Za-z0-9._]+)\]?(?:\([^)]*\))?\s*\|(.*)$', line)
    if m:
        h = m.group(1); rest = m.group(2).split('|')
        rows[sect].append((h, rest[0].strip()))
        line = '| [@%s](https://www.instagram.com/%s/) |%s' % (h, h, m.group(2))
    out_lines.append(line)
md_path.write_text('\n'.join(out_lines), encoding='utf-8')
def short(t):
    t = re.sub(r'\s*\(.*', '', t).strip()
    return t[:60]
def block(title, items):
    li = ''.join('<li><a href="https://www.instagram.com/%s/" target="_blank" rel="noopener noreferrer">@%s</a><span>%s</span></li>' % (h, h, html.escape(short(d))) for h, d in items)
    return '<h2>%s <small>%d</small></h2><ul>%s</ul>' % (title, len(items), li)
page = '''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; base-uri 'none'; form-action 'none'">
<title>Watch list</title>
<style>:root{--bg:#0f171e;--card:#13222e;--ink:#e8f2f8;--mute:#9fb6c6;--blue:#22c0f7}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.45 -apple-system,system-ui,sans-serif;padding:0 0 48px}main{padding:20px 16px 0}main{max-width:560px;margin:0 auto}h1{font:700 28px Georgia,serif;margin:0 0 6px}.sub{color:var(--mute);margin:0 0 20px}h2{font:700 20px Georgia,serif;margin:26px 0 10px}h2 small{color:var(--mute);font:600 15px system-ui,sans-serif;margin-left:6px}ul{list-style:none;margin:0;padding:0;display:grid;gap:8px}li{background:var(--card);border-radius:14px;padding:0}li a{display:block;padding:13px 14px 2px;color:var(--blue);font-weight:700;text-decoration:none;min-height:44px}li span{display:block;padding:0 14px 12px;color:var(--mute);font-size:14px}</style></head>
<body><main><h1>Watch list</h1><p class="sub">Tap a name to open it on Instagram. Public account names only.</p>
%s%s</main><script src="/key-platform/brandbar.js"></script></body></html>''' % (block('Accounts to watch', rows['people']), block('Restaurants and businesses', rows['biz']))
p = root / 'sites/key-technologies/suite/watchlist.html'
p.write_text(page, encoding='utf-8')
print('people', len(rows['people']), 'businesses', len(rows['biz']))
