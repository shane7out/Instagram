#!/usr/bin/env python3
"""(2026-12-25 copy for the hiring video; see build_hiring_video.py header) Builds the two 60-second education demo videos (Shane 2026-12-08: 'a 60-second demo of each one, but don't give away too much, and don't mention Claude Code and all that').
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

# ---------------- hiring and networking video (Shane 2026-12-25: a 60-second video, somebody talking, ready to bring people on) ----------------
# Voice-over is the same AI voice as the other videos and the video says so in the page text. No job, pay or equal-opportunity claim; no names of other people.
head = head.replace('</style>', '.pill{text-transform:none!important;letter-spacing:.04em!important}.fld small{text-transform:none!important;letter-spacing:.04em!important}</style>', 1)
head = head.replace('<div id="subs"></div>', '<div id="subs"></div><div id="kbrand"><span class="b">Key</span>Technologies<span class="b">.si</span></div>', 1)
head = head.replace('</style>', '#kbrand{position:absolute;left:0;right:0;bottom:44px;text-align:center;font-weight:900;font-size:30px;color:#fff;z-index:5;opacity:.9}</style>', 1)
D = dict(i=6, w=7, r=10, o=8, h=7, t=6, z=6)
if os.environ.get('DUR'): D = json.loads(os.environ['DUR'])
L = ("scene('i',%s,'<div class=\"full\" style=\"gap:34px\">'+"
     "'<img class=\"a\" data-a=\"0.2,.9,pop\" src=\"/brand/key-gold.svg\" style=\"width:400px;height:auto\">'+"
     "'<div id=\"ttl\" class=\"a\" data-a=\"0.9,0.7,up\" style=\"text-align:center;font-weight:900;font-size:62px;white-space:nowrap\"><span class=\"b\">Key</span>Technologies<span class=\"b\">.si</span></div>'+"
     "'<div class=\"pill a\" data-a=\"1.8,0.5,fade\">Hiring and networking</div>'+"
     "'<div class=\"a\" data-a=\"2.4,0.7,up\" style=\"text-align:center;font-weight:900;font-size:76px;line-height:1.1\">We are <span class=\"b\">hiring</span></div>'+"
     "'<div class=\"a\" data-a=\"3.6,0.8,fade\" style=\"width:600px;text-align:center;font-size:36px;line-height:1.3;color:#b4c8d6;font-weight:600\">And we want to meet you.</div>'+"
     "'</div>',null);\n") % D['i']
L += topbar_scene('w', D['w'], 'Who we want to meet', 'Creative. <span class=\"b\">Good with people.</span>', [
    row('0.8', 'sparkle', 'Creative people', big=True), row('2.0', 'people', 'People who are great with people', big=True), row('3.2', 'chat', 'Just curious? Connect anyway', big=True)])
L += topbar_scene('r', D['r'], 'Fields', 'Digital marketing <span class=\"b\">and content.</span>', [
    row('0.8', 'chat', 'Social media managers'), row('2.0', 'camera', 'Content creators'), row('3.2', 'sliders', 'Video editors and designers'),
    row('4.4', 'receipt', 'Writers and marketers'), row('5.6', 'people', 'Great with people (sales)')])
L += topbar_scene('o', D['o'], 'How we work', 'We are <span class=\"b\">employee owned.</span>', [
    row('0.8', 'people', 'Be part of the business', big=True), row('2.6', 'star', 'Not only work for it', big=True), row('4.4', 'chat', 'Ask us how it works', big=True)])
L += topbar_scene('h', D['h'], 'How to start', 'No experience <span class=\"b\">needed.</span>', [
    row('0.8', 'check', 'A willingness to work', big=True), row('2.4', 'chat', 'Send a short note', big=True), row('4.0', 'receipt', 'Resume if you have one', big=True)])
L += topbar_scene('t', D['t'], 'Remember', 'These are <span class=\"b\">tools.</span>', [
    row('0.8', 'sliders', 'AI/SI tools help businesses', big=True), row('2.4', 'user', 'People make the difference', big=True)])
L += ("scene('z',%s,'<div class=\"full\" style=\"gap:30px;padding-bottom:340px\">'+"
      "'<img class=\"a\" data-a=\"0.2,.9,pop\" src=\"/brand/key-gold.svg\" style=\"width:300px;height:auto\">'+"
      "'<div class=\"a\" data-a=\"0.8,0.6,up\" style=\"text-align:center;font-weight:900;font-size:54px;white-space:nowrap\"><span class=\"b\">Key</span>Technologies<span class=\"b\">.si</span></div>'+"
      "'<div class=\"pill a\" data-a=\"1.4,0.5,fade\">Hiring and networking</div>'+"
      "'<div style=\"text-align:center;font-weight:900;font-size:68px;line-height:1.15\" class=\"a\" data-a=\"2.0,0.6,up\">Come say <span class=\"b\">hello.</span></div>'+"
      "'<div class=\"a\" data-a=\"3.0,0.8,fade\" style=\"width:600px;text-align:center;font-size:34px;line-height:1.3;color:#b4c8d6;font-weight:600\">Find the hiring page on our website.</div>'+"
      "'</div>',null);\n") % D['z']
order = ['i', 'w', 'r', 'o', 'h', 't', 'z']
lines = ["We're hiring, and we really want to meet you. This is Key Technologies, right here in Las Vegas.",
         "If you're creative, or you're great with people, we'd love to connect. Even if you're not looking for a job right now, come say hello.",
         "We want to meet social media managers and content creators. Video editors, photographers, and designers. Writers, marketers, and anyone who's good at sales.",
         "And here's the part we're proud of. We're employee owned. Be part of an employee-owned business, not only work for one. Just ask us how it works, and we'll tell you.",
         "You don't need experience, just a willingness to work. Send us a short note, and a résumé if you have one. If you don't, that's fine too.",
         "We use AI/SI tools to help businesses become more profitable. These are tools, and people make the difference.",
         "Nothing here is a job offer, but we'd love to hear from you. Find the hiring page on keytechnologies dot S I, and say hello."]
starts = []; t = 0
for k in order: starts.append(t); t += D[k]
name = 'hiring-video'
page = head + L + '/*SUBS*/window.SUBS=[];/*ENDSUBS*/\n' + engine
# the small brand line at the bottom shows only in the middle scenes (the first and last scenes already show the big name)
page = (page + '<script>(function(){var s0=window.setT;window.setT=function(t){s0(t);var k=document.getElementById("kbrand");if(k)k.style.display=(t>6.2&&t<43.8)?"block":"none"}})()</script>')
(HERE / (name + '.html')).write_text(page)
(HERE / ('hiring-narration-lines.json')).write_text(json.dumps([[round(st * 1.2 + 0.35, 2), tx] for st, tx in zip(starts, lines)], ensure_ascii=False, indent=1))
print(name, 'scenes', len(starts), 'anim seconds', t, 'real', round(t * 1.2, 1))
