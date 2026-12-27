#!/usr/bin/env python3
"""Johnny Mac's table-holder flyer, 8.5 x 11 in, double sided (front = wings, pizza and daily specials; back = order at your table and rewards).
A QR code is on BOTH sides. One PDF per location. Built from the brand files, so the specials and addresses are the same as in the app.
    python3 docs/key-integration/restaurant-app/flyers/make_table_flyer.py
Writes johnnymacs-table-flyer-<location>.pdf and .html, plus front/back preview pictures, into docs/key-integration/restaurant-app/flyers/out/.
The QR code comes from key-platform/qrcode.js (already in the repo, MIT licence). The page it opens is the app's home address."""
import json, os, subprocess, sys, html
HERE = os.path.dirname(os.path.abspath(__file__)); APP = os.path.dirname(HERE); ROOT = os.path.abspath(os.path.join(APP, '..', '..', '..'))
SITE = os.path.join(ROOT, 'sites', 'key-technologies'); DEMO = os.path.join(SITE, 'johnny-macs-demo')
B = json.load(open(os.path.join(APP, 'brands', 'johnnymacs', 'brand.json')))
LOCS = {l['id']: l for l in json.load(open(os.path.join(APP, 'brands', 'johnnymacs', 'data', 'locations.json')))}
DAYS = json.load(open(os.path.join(APP, 'brands', 'johnnymacs', 'data', 'days.json')))
URL = 'https://keytechnologies.si/johnny-macs-demo/'
QR_JS = open(os.path.join(SITE, 'key-platform', 'qrcode.js'), encoding='utf-8').read()
LATO = ''.join("@font-face{font-family:Lato;font-weight:%d;src:url('file://%s/fonts/lato-%d.woff2') format('woff2')}" % (w, SITE, w) for w in (400, 700, 900))
GREEN, DARK, TEAL, CREAM = '#078339', '#0b3d1f', '#6fd9ce', '#fbf6e9'
def img(p): return 'file://' + os.path.join(DEMO, 'img', p)
SHORT = {'Sunday': "Buffalo's famous roast beef", 'Monday': 'Homemade meatloaf', 'Tuesday': 'Corned beef and cabbage', 'Wednesday': 'Half-price pizza, dine in', 'Thursday': '2 for 1 spaghetti and meatballs', 'Friday': 'Pub style fish fry', 'Saturday': "Buffalo's famous roast beef"}
def build(loc):
    L = LOCS[loc]; rw = B['rewards']
    rows = ''.join('<div class="sp"><b>%s</b><span>%s</span></div>' % (html.escape(d[0]), html.escape(SHORT.get(d[0], d[1]))) for d in DAYS)
    other = [l for l in LOCS.values() if l['id'] != loc and l.get('order') is not False]
    place = lambda l: '<div class="pl"><b>%s</b><span>%s, %s</span><span>%s</span></div>' % (html.escape(l['n']), html.escape(l['a1']), html.escape(l['a2']), html.escape(l['ph']))
    qrbox = lambda size: '<div class="qr" style="width:%sin;height:%sin"><div class="qrsvg"></div></div>' % (size, size)
    return """<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Johnny Mac's table flyer, %(name)s</title>
<style>%(lato)s
@page{size:8.5in 11in;margin:0}*{box-sizing:border-box}html,body{margin:0;padding:0}body{font-family:Lato,Arial,sans-serif;color:#1d1a12;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.page{width:8.5in;height:11in;position:relative;overflow:hidden;page-break-after:always;background:%(dark)s;color:%(cream)s;padding:.5in .55in;display:flex;flex-direction:column}
.page:last-child{page-break-after:auto}
.top{display:flex;align-items:center;gap:.22in}.top img{width:1in;height:auto}.top .nm{font:900 34pt/1 Georgia,serif;color:#fff}.top .sub{font:700 14pt/1.3 Lato;color:%(teal)s;margin-top:.04in}
h1{font:900 40pt/1.04 Georgia,serif;margin:.22in 0 .16in;color:#fff;letter-spacing:.2pt}
h1 em{font-style:normal;color:%(teal)s}
.photos{display:flex;gap:.16in}.photos .big{flex:1.45;height:2.15in;border-radius:.16in;background-size:cover;background-position:center;border:.04in solid #fff}.photos .sm{flex:1;height:2.15in;border-radius:.16in;background-size:cover;background-position:center;border:.04in solid #fff}
.cap{font:700 12.5pt/1.3 Lato;color:%(cream)s;margin:.08in 0 0}
.box{background:%(cream)s;color:#1d1a12;border-radius:.16in;padding:.18in .26in}
.sph{font:900 19pt/1 Georgia,serif;color:%(dark)s;margin:0 0 .08in}.sp{display:flex;gap:.16in;font-size:12.5pt;line-height:1.38;border-top:.01in solid #cdbf9a;padding:.02in 0}.sp b{width:1.15in;color:%(green)s;font-weight:900}.sp span{font-weight:700}
.scan{margin-top:auto;display:flex;align-items:center;gap:.3in;background:#fff;color:#1d1a12;border-radius:.2in;padding:.2in .3in;border:.05in solid %(teal)s}
.qr{background:#fff;flex:none}.qrsvg svg{width:100%%;height:100%%;display:block}
.scan .t{flex:1}.scan .t b{display:block;font:900 27pt/1.05 Georgia,serif;color:%(dark)s}.scan .t span{display:block;font:700 14pt/1.35 Lato;margin-top:.08in}.scan .t small{display:block;font:400 11pt/1.35 Lato;margin-top:.1in;color:#4a4636}
.steps{margin:.3in 0 .25in;display:flex;flex-direction:column;gap:.17in}.st{display:flex;align-items:center;gap:.24in}.st .n{width:.8in;height:.8in;border-radius:50%%;background:%(teal)s;color:%(dark)s;font:900 36pt/.8in Georgia,serif;text-align:center;flex:none}.st .x{font:900 25pt/1.1 Georgia,serif;color:#fff}.st .x span{display:block;font:700 14pt/1.35 Lato;color:%(cream)s;margin-top:.04in}
.join{margin-top:.1in}.join .sph{font-size:19pt}.join p{margin:.04in 0;font-size:14pt;line-height:1.4;font-weight:700}.join small{display:block;margin-top:.08in;font:400 10.5pt/1.4 Lato;color:#4a4636}
.pls{display:flex;gap:.3in;margin:.22in 0 .22in;font-size:11.5pt;color:%(cream)s}.pl{flex:1}.pl b{display:block;color:#fff;font-weight:900;font-size:13pt}.pl span{display:block;line-height:1.35}
.foot{margin-top:.12in;text-align:center;font:400 9pt Lato;color:%(teal)s}
</style></head><body>
<section class="page" id="front"><div class="top"><img src="%(logo)s" alt=""><div><div class="nm">Johnny Mac's</div><div class="sub">%(city)s &middot; %(locname)s</div></div></div>
<h1>Wings, pizza <em>and more.</em></h1>
<div class="photos"><div class="big" style="background-image:url('%(p1)s')"></div><div class="sm" style="background-image:url('%(p2)s')"></div></div>
<p class="cap">Wings, pizza, pasta and your game on the big screens.</p>
<div class="box" style="margin-top:.16in;padding:.14in .26in"><div class="sph">Daily specials</div>%(rows)s</div>
<div class="scan">%(qr1)s<div class="t"><b>Order at your table</b><span>Scan with your phone camera. See the menu and order right from your seat.</span><small>Specials and offers as shown in the app. Ask your server if you need a hand.</small></div></div></section>
<section class="page" id="back"><div class="top"><img src="%(logo)s" alt=""><div><div class="nm">Order at your table</div><div class="sub">No waiting. No flagging anyone down.</div></div></div>
<div class="steps"><div class="st"><div class="n">1</div><div class="x">Scan the code<span>Point your phone camera at the code below.</span></div></div>
<div class="st"><div class="n">2</div><div class="x">Pick your food<span>Wings, pizza, pasta and the daily special.</span></div></div>
<div class="st"><div class="n">3</div><div class="x">Send it in<span>We get your order right away.</span></div></div></div>
<div class="box join"><div class="sph">Join Johnny Mac's Rewards</div><p>Get %(start)s to use right away and %(first)s%% off your first bill.</p><p>Then earn %(back)s%% back in rewards on every bill.</p><small>Rewards never expire and have no cash value. Members must be 18 or older. Offers and menu as shown in the app.</small></div>
<div class="pls">%(pl1)s%(pl2)s</div>
<div class="scan">%(qr2)s<div class="t"><b>Scan to order</b><span>keytechnologies.si/johnny-macs-demo</span><small>Works on any phone. No app store needed.</small></div></div>
<div class="foot">Johnny Mac's Sports Bar &amp; Grill &middot; Henderson, Nevada</div></section>
<script>%(qrjs)s</script><script>document.querySelectorAll('.qrsvg').forEach(function(d){var q=qrcode(0,'M');q.addData(%(url)s);q.make();d.innerHTML=q.createSvgTag({cellSize:4,margin:2,scalable:true})})</script></body></html>""" % dict(
        name=html.escape(L['n']), lato=LATO, dark=DARK, green=GREEN, teal=TEAL, cream=CREAM, logo=img('logo.png'), city=html.escape(B['city']), locname=html.escape(L['n']),
        p1=img('menu/jm-008.jpg'), p2=img('menu/jm-010.jpg'), rows=rows, qr1=qrbox(2.1), qr2=qrbox(2.35), start='$%d' % (rw['startCents'] // 100), first=rw['firstBillPct'], back=rw['backPct'],
        pl1=place(L), pl2=''.join(place(o) for o in other[:1]), qrjs=QR_JS, url=json.dumps(URL))
def main():
    out = os.path.join(HERE, 'out'); os.makedirs(out, exist_ok=True)
    for loc in ('boulder', 'water'):
        p = os.path.join(out, 'johnnymacs-table-flyer-%s.html' % loc); open(p, 'w', encoding='utf-8').write(build(loc))
    js = os.path.join(HERE, 'render_flyer.js')
    r = subprocess.run(['node', js, out], env=dict(os.environ, NODE_PATH=subprocess.run(['npm', 'root', '-g'], capture_output=True, text=True).stdout.strip()), capture_output=True, text=True); print(r.stdout.strip() or r.stderr.strip()[:500])
main()
