#!/usr/bin/env python3
"""(2026-12-25 copy for the Business Finder video) Builds the two 60-second education demo videos (Shane 2026-12-08: 'a 60-second demo of each one, but don't give away too much, and don't mention Claude Code and all that').
Writes education-level1-demo-video.html and education-level2-demo-video.html plus their narration lines JSON next to this script.
Same engine, look and voice as the other videos (see README.md): serve the HTML with /fonts, render with render-video-frames.js (copy pointed at the file, KS 1.2), narrate_video.py (voice af_heart:0.6+af_bella:0.4, --pitch=1.05 --fill=0.7), build_subs.py.
Only the topics are named (no lesson content, no tool names)."""
import json, pathlib, os
HERE = pathlib.Path(__file__).parent
base = (HERE / 'lesson1-video.html').read_text()
head = base[:base.index('/* L1 intro */')]
head = head.replace('.vis{position:absolute;left:0;right:0;top:304px;height:796px;', '.vis{position:absolute;left:0;right:0;top:290px;height:760px;')
head += '\n'
engine = base[base.index('/* ---- engine ---- */'):]
engine = engine.replace("sc.reads.forEach(function(r){", "sc.reads.forEach(function(r){", 1)
engine = engine.replace("  if(sc.fx)sc.fx(l,sc.el)})};", "  if(sc.fx)sc.fx(l,sc.el)});\n var rt=t*1.2,sb=document.getElementById('subs'),tx='';if(window.SUBS){for(var i=0;i<SUBS.length;i++){if(rt>=SUBS[i][0]&&rt<SUBS[i][1]){tx=SUBS[i][2];break}}}sb.textContent=tx};")
assert "getElementById('subs')" in engine
head = head.replace('<div id="stage"></div>', '<div id="stage"></div><div id="subs"></div>')
head = head.replace('</style>', '#subs{position:absolute;left:44px;right:44px;bottom:78px;text-align:center;font-size:34px;line-height:1.26;font-weight:800;color:#fff;text-shadow:0 2px 14px #000,0 0 4px #000;z-index:9;min-height:90px}\n</style>', 1)

def intro(level, t1, t2, line, dur=6):
    return ("scene('i',%s,'<div class=\"full\">'+"
            "'<div class=\"a\" data-a=\"0.2,.9,pop\" style=\"width:300px;height:300px\">'+ic('star',300,0.6).replace('stroke=\"currentColor\"','stroke=\"#fff\" style=\"filter:drop-shadow(0 0 16px rgba(120,210,255,.75))\"')+'</div>'+"
            "'<div class=\"pill a\" data-a=\"0.8,0.5,fade\">Level %s</div>'+"
            "'<div id=\"ttl\" style=\"text-align:center;font-weight:900;white-space:nowrap;font-size:70px\"><span class=\"a\" data-a=\"1.2,0.6,up\" style=\"display:inline-block\">%s</span> <span class=\"a b\" data-a=\"1.6,0.6,up\" style=\"display:inline-block\">%s</span></div>'+"
            "'<div class=\"a\" data-a=\"2.6,0.9,fade\" style=\"width:600px;text-align:center;font-size:36px;line-height:1.3;color:#b4c8d6;font-weight:600\">%s</div>'+"
            "'</div>',null);\n") % (dur, level, t1, t2, line)

def row(start, icon, title, sub=None, w=620, big=False):
    ic_sz, fs, pad, mb, ico = (46, 40, '24px 28px', 30, 92) if big else (38, 34, '14px 22px', 14, 70)
    return ("'<div class=\"card row a\" data-a=\"%s,.6,left\" style=\"width:%dpx;padding:%s;margin-bottom:%dpx;gap:22px\"><div class=\"ico\" style=\"width:%dpx;height:%dpx\">'+ic('%s',%d)+'</div><div style=\"flex:1\"><div style=\"font-size:%dpx;font-weight:900;line-height:1.1\">%s</div>%s</div></div>'+"
            % (start, w + (20 if big else 0), pad, mb, ico, ico, icon, ic_sz, fs, title, ("<div style=\\'font-size:%dpx;color:#9bb4c4;font-weight:700;margin-top:4px\\'>%s</div>" % (26 if big else 23, sub)) if sub else ''))

def topbar_scene(sid, dur, pill, head1, rows, extra=''):
    rows = [r.replace('PLACEHOLDER','') for r in rows]
    return "scene('%s',%d,topbar('%s','%s')+'<div class=\"vis\" style=\"justify-content:center\">'+\n%s'</div>'%s,null);\n" % (sid, dur, pill, head1, '\n'.join(rows) + "\n", extra)

def close(level, title_a, title_b, line, sid='z', dur=6):
    return ("scene('%s',%s,'<div class=\"full\">'+"
            "'<div class=\"a\" data-a=\"0.2,.9,pop\" style=\"width:230px;height:230px\">'+ic('star',230,0.6).replace('stroke=\"currentColor\"','stroke=\"#fff\" style=\"filter:drop-shadow(0 0 16px rgba(120,210,255,.75))\"')+'</div>'+"
            "'<div class=\"pill a\" data-a=\"0.6,0.5,fade\">Level %s</div>'+"
            "'<div style=\"text-align:center;font-weight:900;font-size:62px;white-space:nowrap\" class=\"a\" data-a=\"1.0,0.6,up\">%s <span class=\"b\">%s</span></div>'+"
            "'</div>',null);\n") % (sid, dur, level, title_a, title_b)

# ---------------- Business Finder service video (Shane 2026-12-25: "spend a lot of time to make the video, make it look really nice") ----------------
# Real screenshots of the live tool with MADE-UP sample businesses (finder-shots/), a map animation, AI voice-over. No prices, no promised results.
import json as _j
head = head.replace('<div id="subs"></div>', '<div id="subs"></div><div id="kbrand"><span class="b">Key</span>Technologies<span class="b">.si</span></div>', 1)
head = head.replace('</style>', '#kbrand{position:absolute;left:0;right:0;bottom:44px;text-align:center;font-weight:900;font-size:30px;color:#fff;z-index:5;opacity:.9}.pill{text-transform:none!important;letter-spacing:.04em!important}.fld small{text-transform:none!important;letter-spacing:.04em!important}.dot{position:absolute;border-radius:50%}.ring{position:absolute;border-radius:50%}.lab{position:absolute;font-weight:800;font-size:24px;color:#9bb4c4}</style>', 1)
D = dict(i=7, w=8, f=8, r=11, l=9, s=9, m=7, u=10, v=9, z=6)
if os.environ.get('DUR'): D = json.loads(os.environ['DUR'])
BR = '<span class="b">Key</span>Technologies<span class="b">.si</span>'
def S(sid, dur, html, fx=None):
    return "scene(%s,%s,%s,%s);\n" % (_j.dumps(sid), dur, html, fx or 'null')
def J(x): return _j.dumps(x)
def TBS(pill, h): return "topbar(%s,%s)" % (J(pill), J(h))
L = S('i', D['i'], J('<div class="full" style="gap:34px"><img class="a" data-a="0.2,.9,pop" src="/brand/key-gold.svg" style="width:400px;height:auto">'
    '<div id="ttl" class="a" data-a="0.9,0.7,up" style="text-align:center;font-weight:900;font-size:62px;white-space:nowrap">' + BR + '</div>'
    '<div class="pill a" data-a="1.8,0.5,fade">A tool we built</div>'
    '<div class="a" data-a="2.4,0.7,up" style="text-align:center;font-weight:900;font-size:80px;line-height:1.1">Business <span class="b">Finder</span></div>'
    '<div class="a" data-a="3.8,0.8,fade" style="width:600px;text-align:center;font-size:36px;line-height:1.3;color:#b4c8d6;font-weight:600">Know who is nearby.</div></div>'))
L += topbar_scene('w', D['w'], 'Any company', 'Who is <span class=\\"b\\">around you?</span>', [
    row('0.8', 'building', 'Offices and clinics', big=True), row('2.2', 'coffee', 'Restaurants and hotels', big=True), row('3.6', 'globe', 'Schools and shops', big=True)],
    "+'<div class=\"cap a\" data-a=\"5.2,0.6,fade\" style=\"color:#b4c8d6;bottom:150px\">Neighbors who could become partners and customers.</div>'")
def phone_scene(sid, pill, h, img, ph_h, pan, cap, dur_key):
    inner = '<div style="padding-top:46px;height:100%%;overflow:hidden;background:#0b141b"><img class="pan" src="%s" style="width:100%%;display:block"></div>' % img
    fx = "function(l,el){var im=el.querySelector('img.pan');if(im)im.style.transform='translateY(-'+Math.min(Math.max(l-1.2,0)/%s,1)*%d+'px)'}" % (D[dur_key] - 2.4, pan)
    rest = '<div class="vis" style="justify-content:center"><div class="a" data-a="0.9,0.8,up">%s</div></div><div class="cap a" data-a="1.6,0.6,fade" style="color:#b4c8d6;bottom:70px">%s</div>' % ('%PHONE%', cap)
    return S(sid, D[dur_key], TBS(pill, h) + '+' + J(rest.replace('%PHONE%', '')).replace('"<div class=\\"vis\\"', '"<div class=\\"vis\\"') , fx) if False else None
def PH(sid, pill, h, img, pan, cap, dkey):
    ph = "phone(%s,410,%d)" % (J(('<div style="padding-top:46px;height:100%;overflow:hidden;background:#0b141b"><img class="pan" src="' + img + '" style="width:100%;display:block"></div>')), 760)
    fx = "function(l,el){var im=el.querySelector('img.pan');if(im)im.style.transform='translateY(-'+Math.min(Math.max(l-1.2,0)/%s,1)*%d+'px)'}" % (D[dkey] - 2.4, pan)
    code = "%s+'<div class=\"vis\" style=\"justify-content:center\"><div class=\"a\" data-a=\"0.9,0.8,up\">'+%s+'</div></div>'+%s" % (TBS(pill, h), ph, J('<div class="cap a" data-a="1.6,0.6,fade" style="color:#b4c8d6;bottom:70px">' + cap + '</div>'))
    return S(sid, D[dkey], code, fx)
L += PH('f', 'Step one', 'Type an <span class="b">address.</span>', 'finder-shots/v_form.png', 0, 'Pick a distance and what kind of business.', 'f')
# map scene
import math, random
random.seed(7)
dots = ''
pts = []
for k in range(34):
    ang = random.random() * 2 * math.pi; rad = (0.12 + 0.88 * math.sqrt(random.random())) * 290
    pts.append((310 + rad * math.cos(ang), 310 + rad * math.sin(ang)))
for k, (x, y) in enumerate(pts):
    sz = 20 if k % 3 else 26
    col = '#ffffff' if k % 4 == 0 else '#4cc3f1'
    dots += '<div class="dot a" data-a="%.2f,0.4,pop" style="left:%dpx;top:%dpx;width:%dpx;height:%dpx;background:%s;box-shadow:0 0 14px rgba(76,195,241,.7)"></div>' % (3.0 + k * 0.14, x - sz / 2, y - sz / 2, sz, sz, col)
mapw = ('<div style="position:relative;width:620px;height:620px">'
   '<div class="ring a" data-a="0.6,0.8,pop" style="left:10px;top:10px;width:600px;height:600px;border:3px solid #4cc3f1;background:rgba(0,168,225,.06)"></div>'
   '<div class="ring a" data-a="1.2,0.8,pop" style="left:130px;top:130px;width:360px;height:360px;border:3px solid rgba(76,195,241,.7)"></div>'
   '<div class="ring a" data-a="1.8,0.8,pop" style="left:250px;top:250px;width:120px;height:120px;border:3px solid rgba(76,195,241,.5)"></div>'
   '<div class="lab a" data-a="2.0,0.5,fade" style="left:376px;top:286px">1 mile</div><div class="lab a" data-a="1.4,0.5,fade" style="left:456px;top:196px">3 miles</div><div class="lab a" data-a="0.8,0.5,fade" style="left:496px;top:96px">5 miles</div>'
   + dots +
   '<div class="dot a" data-a="0.4,0.6,pop" style="left:293px;top:293px;width:34px;height:34px;background:#f9d75c;border:4px solid #fff;box-shadow:0 0 24px rgba(249,215,92,.8)"></div></div>')
L += S('r', D['r'], TBS('Public map data', 'Find who is <span class="b">nearby.</span>') + '+' + J('<div class="vis" style="justify-content:center">' + mapw + '</div><div class="cap a" data-a="7.4,0.6,fade" style="color:#b4c8d6;bottom:70px">Example map: the dots are sample businesses.</div>'))
L += PH('l', 'Step two', 'A clean list, <span class="b">nearest first.</span>', 'finder-shots/v_list.png', 520, 'Address, phone and website when the map has them.', 'l')
L += PH('s', 'Step three', 'Keep <span class="b">track.</span>', 'finder-shots/v_items.png', 330, 'A status and a note for each one. Saved on your device.', 's')
L += S('m', D['m'], TBS('Your voice', 'Write it <span class="b">once.</span>') + '+' + J('<div class="vis" style="justify-content:center">'
    '<div class="card a" data-a="0.9,0.7,up" style="width:600px;padding:26px 30px;font-size:34px;line-height:1.35;font-weight:700"><div style="color:#9bb4c4;font-size:24px;margin-bottom:12px">Your message</div>Hello, this is [your name] at [your business], nearby. If you would rather not hear from us, just tell us and we will stop.</div>'
    '<div class="card row a" data-a="2.6,0.6,left" style="width:600px;padding:18px 26px;margin-top:26px;gap:20px"><div class="ico" style="width:70px;height:70px">' + 'ICON_CHAT' + '</div><div style="font-size:36px;font-weight:900">Copy it for each business</div></div>'
    '<div class="card row a" data-a="4.0,0.6,left" style="width:600px;padding:18px 26px;margin-top:18px;gap:20px"><div class="ico" style="width:70px;height:70px">' + 'ICON_CHECK' + '</div><div style="font-size:36px;font-weight:900">You press send yourself</div></div></div>').replace('ICON_CHAT', '"+ic(\'chat\',38,1.8)+"').replace('ICON_CHECK', '"+ic(\'check\',38,1.8)+"'))
L += topbar_scene('u', D['u'], 'Before you reach out', 'Businesses, <span class=\\"b\\">not people.</span>', [
    row('0.8', 'building', 'Businesses and organizations only', big=False), row('2.4', 'check', 'You press send, one at a time', big=False),
    row('4.0', 'mail', 'Email: your name, address, a way to opt out', big=False), row('5.6', 'phone2', 'Text: only with consent', big=False), row('7.2', 'globe', 'Map data can be out of date', big=False)])
L += topbar_scene('v', D['v'], 'As a service', 'Set up <span class=\\"b\\">for your company.</span>', [
    row('0.8', 'pin', 'Your area and distance', big=False), row('2.2', 'stack', 'Your kinds of business', big=False),
    row('3.6', 'chat', 'Your message, in your voice', big=False), row('5.0', 'receipt', 'A list your team can use', big=False), row('6.4', 'user', 'Your team stays in charge', big=False)])
L += S('z', D['z'], J('<div class="full" style="gap:34px"><img class="a" data-a="0.2,.9,pop" src="/brand/key-gold.svg" style="width:300px;height:auto">'
    '<div class="a" data-a="0.8,0.6,up" style="text-align:center;font-weight:900;font-size:54px;white-space:nowrap">' + BR + '</div>'
    '<div class="pill a" data-a="1.4,0.5,fade">Business Finder</div>'
    '<div style="text-align:center;font-weight:900;font-size:64px;line-height:1.15" class="a" data-a="2.0,0.6,up">Know your <span class="b">neighbors.</span></div>'
    '<div class="a" data-a="3.0,0.8,fade" style="width:600px;text-align:center;font-size:34px;line-height:1.3;color:#b4c8d6;font-weight:600">Talk to us about setting it up.</div></div>'))
order = ['i', 'w', 'f', 'r', 'l', 's', 'm', 'u', 'v', 'z']
lines = ["Every company needs to know who is nearby. This is the Business Finder, a tool we built at Key Technologies.",
         "Offices, clinics, restaurants, hotels, schools, and shops. They are all around you, and a clear list makes it easier to say hello.",
         "You type an address, pick a distance and the kind of business, and press one button.",
         "It reads public map data and finds the businesses around that spot. One mile, three miles, five, or ten.",
         "You get a clean list, nearest first, with the address, and the phone number and website when the map has them.",
         "Keep track as you go. Mark each one new, contacted, or replied, add a note, and download the whole list as a spreadsheet.",
         "Write your message once, in your own voice, then copy it for each business. You press send yourself.",
         "It is built for businesses, not people. Email needs your real name, an address, and a way to say no. Texts need consent. And map data can be out of date, so a person decides who to contact.",
         "As a service, we set it up for your company: your area, your kinds of businesses, your message, and a list your team can use. These are tools, and your team stays in charge.",
         "Any company can use it. Talk to us, and we will help you get to know your neighbors."]
starts = []; t = 0
for k in order: starts.append(t); t += D[k]
page = head + L + '/*SUBS*/window.SUBS=[];/*ENDSUBS*/\n' + engine
tail_hide = '<script>(function(){var s0=window.setT;window.setT=function(t){s0(t);var k=document.getElementById("kbrand");if(k)k.style.display=(t>%s&&t<%s)?"block":"none"}})()</script>' % (D['i'] + 0.2, t - D['z'] - 0.2)
(HERE / 'finder-video.html').write_text(page + tail_hide)
(HERE / 'finder-narration-lines.json').write_text(json.dumps([[round(st * 1.2 + 0.35, 2), tx] for st, tx in zip(starts, lines)], ensure_ascii=False, indent=1))
print('finder-video scenes', len(starts), 'anim seconds', t, 'real', round(t * 1.2, 1))
