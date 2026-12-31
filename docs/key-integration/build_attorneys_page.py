#!/usr/bin/env python3
"""Builds the private attorneys list page (sites/key-technologies/suite/attorneys.html) from docs/key-integration/attorneys/ATTORNEYS_STAGED.json.
Public account names and firm names only: no phones, no emails. Re-run after adding rows."""
import json, html, pathlib
root = pathlib.Path(__file__).resolve().parents[2]
rows = json.loads((root / 'docs/key-integration/attorneys/ATTORNEYS_STAGED.json').read_text(encoding='utf-8'))
by = {}
for r in rows:
    by.setdefault(r['practice'].split(',')[0].strip(), []).append(r)
def block(t, items):
    li = ''.join('<li><a href="https://www.instagram.com/%s/" target="_blank" rel="noopener noreferrer">@%s</a><span>%s</span></li>' % (r['instagram'], r['instagram'], html.escape(r['name'] + ' · ' + r['practice'])) for r in items)
    return '<h2>%s <small>%d</small></h2><ul>%s</ul>' % (html.escape(t), len(items), li)
body = ''.join(block(k, v) for k, v in sorted(by.items(), key=lambda kv: -len(kv[1])))
page = '''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; base-uri 'none'; form-action 'none'">
<title>Las Vegas law firms</title>
<style>:root{--bg:#0f171e;--card:#13222e;--ink:#e8f2f8;--mute:#9fb6c6;--blue:#22c0f7}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.45 -apple-system,system-ui,sans-serif;padding:0 16px 40px}main{max-width:640px;margin:0 auto;padding-top:96px}h1{font-size:28px;margin:0 0 6px}h2{font-size:20px;margin:28px 0 10px}small{color:var(--mute);font-weight:500}.sub{color:var(--mute);margin:0 0 8px;font-size:15px}ul{list-style:none;margin:0;padding:0}li{background:var(--card);border:1px solid #1f3547;border-radius:12px;padding:12px 14px;margin:0 0 8px}li a{color:var(--blue);font-weight:700;display:block;overflow-wrap:anywhere}li span{color:var(--mute);font-size:14px}</style></head>
<body><main><h1>Las Vegas law firms</h1><p class="sub">%d firms with an Instagram account, grouped by main practice. Tap a handle to open it. Public names only. Not every Las Vegas attorney yet.</p>
%s</main><script src="/key-platform/brandbar.js"></script></body></html>''' % (len(rows), body)
(root / 'sites/key-technologies/suite/attorneys.html').write_text(page, encoding='utf-8')
print(len(rows), 'firms')
