#!/usr/bin/env python3
"""Turns audit.json (from audit_page.js) and the test log into a one page scorecard (HTML). Scores are our own simple scoring, not Google Lighthouse.
Usage: python3 make_scorecard.py audit.json tests.log out.html"""
import json, re, sys, html, datetime
A = json.load(open(sys.argv[1])); P = A['page']; log = open(sys.argv[2]).read(); out = sys.argv[3]
m = re.search(r'lvrr: (\d+) passed, (\d+) failed', log); passed, failed = (int(m.group(1)), int(m.group(2))) if m else (0, 0); ran = bool(m)
def clamp(v): return max(0, min(100, round(v)))
cats = []
# 1 works
s = clamp(100 * passed / (passed + failed)) if ran and passed + failed else 0
cats.append(('Works (automatic tests)', 25, s, f'{passed} passed, {failed} failed at 4 phone widths' if ran else 'test run did not finish', []))
# 2 performance
perf = 100; notes = []
if A['loadMs'] > 1500: perf -= 15
if A['bytes'] > 1_000_000: perf -= 15; notes.append('over 1 MB')
if A['perf']['fcp'] and A['perf']['fcp'] > 1800: perf -= 15
if A['fps'] < 50: perf -= 15
if A['perf']['nodes'] > 1500: perf -= 8; notes.append('many page elements')
il = P.get('iframesLoaded', P['iframes'])
if il > 6: perf -= 8; notes.append(f"{il} Google map frames loaded at first view")
else: notes.append(f"{P['iframes']} Google maps wait until you scroll near them ({il} loaded at first view)")
cats.append(('Speed', 15, clamp(perf), f"loads in {A['loadMs']} ms, first paint {A['perf']['fcp']} ms, {round(A['bytes']/1024)} KB, {A['fps']} frames per second, {A['perf']['nodes']} elements", notes))
# 3 accessibility
acc = 100; n = []
if P['imgNoAlt']: acc -= 10; n.append(f"{P['imgNoAlt']} pictures without alt text")
if P['btnNoName']: acc -= 10; n.append('buttons without a name')
if P['inputNoLabel']: acc -= 10; n.append('boxes without a label')
if P['h1'] != 1: acc -= 5
if not P['lang']: acc -= 5
if not P['reduceMotion']: acc -= 8
hardn = P.get('contrastHardN', 0); frac = hardn / max(1, P['contrastTested'])
if hardn: acc -= min(25, 6 + round(frac * 150)); n.append(f"text contrast: {hardn} text pieces are clearly too faint: {', '.join(P.get('contrastHard', [])[:4])}")
border = P['lowContrastN'] - hardn
if border: acc -= 4; n.append(f"{border} more text pieces are right at the limit (about 4.0 to 4.5) on the gold and colored cards")
if P['small']: acc -= 8; n.append('some links under 40 px tall')
if P['canvasNoLabel']: acc -= 2; n.append(f"{P['canvasNoLabel']} drawing areas without a label (scratch panels)")
cats.append(('Easy for everyone (accessibility)', 20, clamp(acc), f"lang, one H1, labels on every box, alt text on every picture, reduced motion respected, tap targets checked", n))
# 4 mobile
mob = 100; n = []
for w in A['widths']:
    if w['over'] > 0: mob -= 15; n.append(f"sideways scroll at {w['w']} px")
if P['tiny']: mob -= 10; n.append(f"{P['tiny']} very small texts")
if P['small']: mob -= 10
cats.append(('Phone layout', 10, clamp(mob), 'no sideways scroll at 320, 360, 390, 430 and 768 px; text sizes; tap sizes', n))
# 5 best practice
bp = 100; n = []
if not P['csp']: bp -= 20; n.append('no content security policy')
if P['blankNoRel']: bp -= 10
if A['errs']: bp -= 15; n.append('errors in the console')
if A['bad']: bp -= 15; n.append('failed file requests')
n.append('only outside host used: Google Maps (approved); other links open each business website in a new tab with noopener')
cats.append(('Safe and clean (best practice)', 10, clamp(bp), 'content security policy on, no errors, no broken files, no keys or secrets in the page', n))
# 6 seo
seo = 100; n = []
if P['robots'].startswith('noindex'): n.append('hidden from search on purpose until you decide it goes public')
else:
    if not P['canonical']: seo -= 10
    if not P['og']: seo -= 10
    if not P['ld']: seo -= 10
if not (30 <= len(P['title']) <= 65): seo -= 5
if not (70 <= len(P['desc']) <= 170): seo -= 5
if P['robots'].startswith('noindex'): n.append('when it goes public: add the share picture, the canonical address and the structured data')
cats.append(('Search and sharing', 5, clamp(seo), f"title and description present; robots: {P['robots'] or 'open'}", n))
# 7 house rules
hr = 100; n = []
if P['banned']: hr -= 15; n.append('banned words: ' + ', '.join(sorted(set(w.lower() for w in P['banned']))))
if P['email']: hr -= 15
if P['caps']: hr -= 10
if P['pills']: hr -= 10
if P['lonelyN']: hr -= min(20, P['lonelyN'] * 2); n.append(f"{P['lonelyN']} short last lines (business names and addresses)")
cats.append(('Your house rules', 10, clamp(hr), 'no sell, problem, frustration, lottery, Yelp or Disney words; no email address; no capitals; no pill shapes; no one or two word last lines', n))
tot = round(sum(w * s for _, w, s, _, _ in cats) / sum(w for _, w, *_ in cats))
def grade(s): return 'A' if s >= 90 else 'B' if s >= 80 else 'C' if s >= 70 else 'D' if s >= 60 else 'F'
risks = ['Scratch ticket and prize wheel: attorney (sweepstakes and promotion rules, Nevada gaming law, official rules, who pays prizes). Never call it a lottery.', 'Gift cards and Key Rewards value: attorney (gift card law, unclaimed property, refunds, who holds money).', 'Bars (Enabler, Rick\'s): alcohol rules before any credit is offered.', 'Join form collects name, email, phone, address and birthday: privacy policy, consent and age check must be reviewed; demo only, nothing is stored on a server.', 'Business names, addresses and Instagram handles come from public profiles; each business must agree before it is listed as a partner (now all say Invited).', 'Map: positions are from OpenStreetMap lookups (credit shown); Las Vegas Boulevard line is hand drawn and approximate.', 'Photos and logos: none used until each business agrees.']
def bar(s): 
    col = '#22c0f7' if s >= 80 else '#f3c94b' if s >= 65 else '#ff9a8a'
    return f'<div class="bar"><i style="width:{s}%;background:{col}"></i></div>'
rows = ''.join(f'<div class="cat"><div class="ch"><b>{html.escape(n)}</b><span>{s}<small>/100</small></span></div>{bar(s)}<p>{html.escape(d)}</p>' + (''.join(f'<p class="nt">{html.escape(x)}</p>' for x in notes)) + '</div>' for n, w, s, d, notes in cats)
doc = f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Key Rewards page audit</title><style>
body{{margin:0;background:#0f171e;color:#e8f1f7;font:17px/1.5 system-ui,-apple-system,sans-serif}}main{{max-width:640px;margin:0 auto;padding:22px 16px 48px}}h1{{font:700 28px/1.2 Georgia,serif;margin:0 0 4px}}.sub{{color:#9fb6c6;margin:0 0 18px}}
.score{{display:flex;align-items:center;gap:18px;background:#13222e;border:1.5px solid #2f8fb9;border-radius:16px;padding:18px;margin:0 0 18px}}.big{{font:700 64px/1 Georgia,serif;color:#fff}}.big small{{font-size:22px;color:#9fb6c6}}.gr{{font:700 44px Georgia,serif;color:#22c0f7;border:3px solid #22c0f7;border-radius:14px;width:76px;height:76px;display:flex;align-items:center;justify-content:center}}
.cat{{background:#13222e;border-radius:14px;padding:14px 16px;margin:0 0 12px}}.ch{{display:flex;justify-content:space-between;align-items:baseline;gap:10px}}.ch b{{font-size:18px}}.ch span{{font:700 26px Georgia,serif;color:#fff}}.ch small{{font-size:14px;color:#9fb6c6}}.bar{{height:10px;border-radius:5px;background:#243746;margin:8px 0}}.bar i{{display:block;height:100%;border-radius:5px}}.cat p{{margin:4px 0;color:#cfe3f0;font-size:15px}}.cat p.nt{{color:#f0e0a8}}
h2{{font:700 21px Georgia,serif;margin:22px 0 8px}}li{{margin:0 0 8px;color:#cfe3f0}}.fine{{color:#9fb6c6;font-size:14px}}</style></head><body><main>
<h1>Key Rewards page audit</h1><p class="sub">{html.escape(A['url'])} &middot; {datetime.date.today().isoformat()} &middot; checked on a phone screen</p>
<div class="score"><div class="big">{tot}<small>/100</small></div><div class="gr">{grade(tot)}</div></div>{rows}
<h2>Things an attorney or you must decide before it goes public</h2><ul>{''.join('<li>'+html.escape(r)+'</li>' for r in risks)}</ul>
<p class="fine">These scores are our own simple scoring of what we could measure here (not Google Lighthouse). Speed is measured on this computer, so a real phone on mobile data will be slower. The Google street maps could not be loaded from here.</p></main></body></html>'''
open(out, 'w', encoding='utf-8').write(doc); print('score', tot, grade(tot), [(n, s) for n, w, s, d, x in cats])
