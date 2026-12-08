#!/usr/bin/env python3
"""Builds the two 60-second education demo videos (Shane 2026-12-08: 'a 60-second demo of each one, but don't give away too much, and don't mention Claude Code and all that').
Writes education-level1-demo-video.html and education-level2-demo-video.html plus their narration lines JSON next to this script.
Same engine, look and voice as the other videos (see README.md): serve the HTML with /fonts, render with render-video-frames.js (copy pointed at the file, KS 1.2), narrate_video.py (voice af_heart:0.6+af_bella:0.4, --pitch=1.05 --fill=0.7), build_subs.py.
Only the topics are named (no lesson content, no tool names)."""
import json, pathlib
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
            "'<div class=\"a\" data-a=\"2.2,0.9,fade\" style=\"width:600px;text-align:center;font-size:36px;line-height:1.3;color:#b4c8d6;font-weight:600\">%s</div>'+"
            "'</div>',null);\n") % (sid, dur, level, title_a, title_b, line)

# ---------------- durations (animation seconds), set from the measured length of each spoken line ----------------
DUR1 = dict(i=10, w=6, h=11, f=5.5, t=5, c=5, z=6)
DUR2 = dict(i=8, s=6.5, m=10.5, y=6.5, l=6, r=5, z=6)
import os
if os.environ.get('DUR1'): DUR1 = json.loads(os.environ['DUR1'])
if os.environ.get('DUR2'): DUR2 = json.loads(os.environ['DUR2'])
# ---------------- Level 1 ----------------
D = DUR1
L1 = intro('1', 'AI/SI Tools', 'Basics', 'A first look.', D['i'])
L1 += topbar_scene('w', D['w'], 'Who it is for', 'Anyone, <span class=\\"b\\">any business.</span>', [
    row('0.8', 'people', 'Business owners', big=True), row('2.0', 'user', 'Teams', big=True), row('3.2', 'sparkle', 'Curious people', big=True)],
    "+'<div class=\"cap a\" data-a=\"4.6,0.6,fade\" style=\"color:#b4c8d6;bottom:150px\">No technical background needed.</div>'")
habits = [('chat', 'Ask clearly'), ('check', 'Check the answer'), ('lock', 'Protect private details'), ('sliders', 'Refine'), ('stack', 'Build workflows'), ('globe', 'Connect your tools'), ('user', 'You decide')]
L1 += topbar_scene('h', D['h'], 'Inside', 'Seven simple <span class=\\"b\\">habits.</span>', [row('%.1f' % (0.8 + i * 1.35), ic_, t) for i, (ic_, t) in enumerate(habits)])
L1 += topbar_scene('f', D['f'], 'How it works', 'Watch, then <span class=\\"b\\">try.</span>', [
    row('0.8', 'camera', 'Watch a short video', big=True), row('2.2', 'receipt', 'Read the summary', big=True), row('3.6', 'sliders', 'Try the tool yourself', big=True)])
L1 += topbar_scene('t', D['t'], 'Remember', 'These are <span class=\\"b\\">tools.</span>', [
    row('0.8', 'shield', 'A person checks what matters', big=True), row('2.4', 'user', 'That person is you', big=True)])
L1 += topbar_scene('c', D['c'], 'When you finish', 'Earn a <span class=\\"b\\">certificate.</span>', [
    row('0.8', 'user', 'Your name on it', big=True), row('2.0', 'shield', 'Backed by us', big=True), row('3.2', 'check', 'Anyone can check its code', big=True)])
L1 += close('1', 'AI/SI Tools', 'Basics', 'Join the list. We will tell you when enrollment opens.', 'z', D['z'])
order1 = ['i', 'w', 'h', 'f', 't', 'c', 'z']
lines1 = ["Level 1: AI/SI tools basics. AI/SI means artificial intelligence and superintelligence, one technology. This is a first look.",
          "It's for anyone: business owners, teams, and curious people. No technical background needed.",
          "Inside, you learn seven simple habits. Ask clearly. Check the answer. Protect private details. Refine. Build workflows. Connect your tools. And you decide.",
          "Each lesson is short. Watch the video, read the summary, then try the tool yourself.",
          "These are tools. They can be wrong, so a person checks. That person is you.",
          "Finish the class and you earn a certificate with your name on it, backed by us.",
          "That's a preview of Level 1. Join the list, and we'll tell you when enrollment opens."]
# ---------------- Level 2 ----------------
D = DUR2
L2 = intro('2', 'The next', 'level', 'Harder than Level 1.', D['i'])
L2 += topbar_scene('s', D['s'], 'Where it starts', 'You know the <span class=\\"b\\">basics.</span>', [
    row('0.8', 'check', 'Level 1 is behind you', big=True), row('2.2', 'sparkle', 'Now you go further', big=True), row('3.6', 'stack', 'Same tools, more reach', big=True)])
L2 += topbar_scene('m', D['m'], 'Inside', 'Three big <span class=\\"b\\">steps.</span>', [
    row('0.8', 'stack', 'Make it routine', 'Steps you can repeat', 640, big=True), row('3.8', 'globe', 'Connect it', 'Only what you choose', 640, big=True), row('6.8', 'bell', 'Hand off the boring parts', 'You stay in charge', 640, big=True)])
L2 += topbar_scene('y', D['y'], 'Always', 'Safety <span class=\\"b\\">first.</span>', [
    row('0.8', 'key', 'Permission', big=True), row('2.2', 'lock', 'Privacy', big=True), row('3.6', 'check', 'Checking the work', big=True)])
L2 += topbar_scene('l', D['l'], 'Levels', 'Always another <span class=\\\\"b\\\\">level.</span>', [
    row('0.8', 'star', 'Level 1: start here', big=True), row('2.0', 'star', 'Level 2: harder', big=True), row('3.2', 'star', 'Level 3 and up: harder again', big=True)])
L2 += topbar_scene('r', D['r'], 'How it works', 'Short lessons. <span class=\\"b\\">Real tasks.</span>', [
    row('0.8', 'camera', 'Watch a short lesson', big=True), row('2.4', 'sliders', 'Try it on your own work', big=True)])
L2 += close('2', 'The next', 'level', 'Join the list. We will tell you when enrollment opens.', 'z', D['z'])
order2 = ['i', 's', 'm', 'y', 'l', 'r', 'z']
lines2 = ["Level 2: the next level. AI/SI means artificial intelligence and superintelligence. A first look.",
          "It's harder than Level 1. You already know the basics, so now you go further. Same tools, more reach.",
          "You learn to turn what works into steps you can repeat. You learn to let a tool reach only the information you choose. And you learn to hand off the boring parts, while you stay in charge.",
          "Safety stays at the center, every time. Permission, privacy, and checking the work always come first.",
          "Each level is harder than the one before, and there is always another level.",
          "The lessons are short, and you try each one on a real task from your own work, so it sticks.",
          "That's a preview of Level 2. Join the list, and we'll tell you when enrollment opens."]
for name, scenes, order, dur, lines in (('education-level1-demo', L1, order1, DUR1, lines1), ('education-level2-demo', L2, order2, DUR2, lines2)):
    starts = []; t = 0
    for k in order: starts.append(t); t += dur[k]
    (HERE / (name + '-video.html')).write_text(head + scenes + '/*SUBS*/window.SUBS=[];/*ENDSUBS*/\n' + engine)
    (HERE / (name + '-narration-lines.json')).write_text(json.dumps([[round(st * 1.2 + 0.35, 2), tx] for st, tx in zip(starts, lines)], ensure_ascii=False, indent=1))
    print(name, 'scenes', len(starts), 'anim seconds', t, 'real', round(t * 1.2, 1))
