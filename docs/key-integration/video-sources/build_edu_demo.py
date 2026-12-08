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

def intro(level, t1, t2, line):
    return ("scene('i',6,'<div class=\"full\">'+"
            "'<div class=\"a\" data-a=\"0.2,.9,pop\" style=\"width:300px;height:300px\">'+ic('star',300,0.6).replace('stroke=\"currentColor\"','stroke=\"#fff\" style=\"filter:drop-shadow(0 0 16px rgba(120,210,255,.75))\"')+'</div>'+"
            "'<div class=\"pill a\" data-a=\"0.8,0.5,fade\">Level %s</div>'+"
            "'<div id=\"ttl\" style=\"text-align:center;font-weight:900;white-space:nowrap;font-size:70px\"><span class=\"a\" data-a=\"1.2,0.6,up\" style=\"display:inline-block\">%s</span> <span class=\"a b\" data-a=\"1.6,0.6,up\" style=\"display:inline-block\">%s</span></div>'+"
            "'<div class=\"a\" data-a=\"2.6,0.9,fade\" style=\"width:600px;text-align:center;font-size:36px;line-height:1.3;color:#b4c8d6;font-weight:600\">%s</div>'+"
            "'</div>',null);\n") % (level, t1, t2, line)

def row(start, icon, title, sub=None, w=620):
    return ("'<div class=\"card row a\" data-a=\"%s,.6,left\" style=\"width:%dpx;padding:14px 22px;margin-bottom:%dpx;gap:20px\"><div class=\"ico\" style=\"width:70px;height:70px\">'+ic('%s',38)+'</div><div style=\"flex:1\"><div style=\"font-size:34px;font-weight:900;line-height:1.1\">%s</div>%s</div></div>'+"
            % (start, w, 14, icon, title, ("<div style=\\'font-size:23px;color:#9bb4c4;font-weight:700;margin-top:3px\\'>%s</div>" % sub) if sub else ''))

def topbar_scene(sid, dur, pill, head1, rows, extra=''):
    return "scene('%s',%d,topbar('%s','%s')+'<div class=\"vis\" style=\"justify-content:center\">'+\n%s'</div>'%s,null);\n" % (sid, dur, pill, head1, '\n'.join(rows) + "\n", extra)

def close(level, title_a, title_b, line, sid='z'):
    return ("scene('%s',6,'<div class=\"full\">'+"
            "'<div class=\"a\" data-a=\"0.2,.9,pop\" style=\"width:230px;height:230px\">'+ic('star',230,0.6).replace('stroke=\"currentColor\"','stroke=\"#fff\" style=\"filter:drop-shadow(0 0 16px rgba(120,210,255,.75))\"')+'</div>'+"
            "'<div class=\"pill a\" data-a=\"0.6,0.5,fade\">Level %s</div>'+"
            "'<div style=\"text-align:center;font-weight:900;font-size:62px;white-space:nowrap\" class=\"a\" data-a=\"1.0,0.6,up\">%s <span class=\"b\">%s</span></div>'+"
            "'<div class=\"a\" data-a=\"2.2,0.9,fade\" style=\"width:600px;text-align:center;font-size:36px;line-height:1.3;color:#b4c8d6;font-weight:600\">%s</div>'+"
            "'</div>',null);\n") % (sid, level, title_a, title_b, line)

# ---------------- Level 1 ----------------
L1 = intro('1', 'AI/SI Tools', 'Basics', 'A first look.')
L1 += topbar_scene('w', 7, 'Who it is for', 'Anyone, <span class=\\"b\\">any business.</span>', [
    row('1.0', 'people', 'Business owners'), row('2.4', 'user', 'Teams'), row('3.8', 'sparkle', 'Curious people')],
    "+'<div class=\"cap a\" data-a=\"5,0.6,fade\" style=\"color:#b4c8d6;bottom:150px\">No technical background needed.</div>'")
habits = [('chat', 'Ask clearly'), ('check', 'Check the answer'), ('lock', 'Protect private details'), ('sliders', 'Refine'), ('stack', 'Build workflows'), ('globe', 'Connect your tools'), ('user', 'You decide')]
L1 += topbar_scene('h', 14, 'Inside', 'Seven simple <span class=\\"b\\">habits.</span>', [row('%.1f' % (0.8 + i * 1.5), ic_, t) for i, (ic_, t) in enumerate(habits)])
L1 += topbar_scene('f', 7, 'How it works', 'Watch, then <span class=\\"b\\">try.</span>', [
    row('1.0', 'camera', 'Watch a short video'), row('2.6', 'receipt', 'Read the summary'), row('4.2', 'sliders', 'Try the tool yourself')])
L1 += topbar_scene('t', 6, 'Remember', 'These are <span class=\\"b\\">tools.</span>', [
    row('1.0', 'shield', 'A person checks what matters'), row('2.8', 'user', 'That person is you')])
L1 += topbar_scene('c', 6, 'When you finish', 'Earn a <span class=\\"b\\">certificate.</span>', [
    row('1.0', 'user', 'Your name on it'), row('2.4', 'shield', 'Backed by us'), row('3.8', 'check', 'Anyone can check its code')])
L1 += close('1', 'AI/SI Tools', 'Basics', 'Join the list. We will tell you when enrollment opens.')
starts1 = [0, 6, 13, 27, 34, 40, 46]
lines1 = ["Level 1: AI/SI tools basics. AI/SI means artificial intelligence and superintelligence, one technology. This is a first look.",
          "It's for anyone: business owners, teams, and curious people. No technical background needed.",
          "Inside, you learn seven simple habits. Ask clearly. Check the answer. Protect private details. Refine. Build workflows. Connect your tools. And you decide.",
          "Each lesson is short. Watch the video, read the summary, then try the tool yourself.",
          "These are tools. They can be wrong, so a person checks. That person is you.",
          "Finish the class and you earn a certificate with your name on it, backed by us.",
          "That's a preview of Level 1. Join the list, and we'll tell you when enrollment opens."]
# ---------------- Level 2 ----------------
L2 = intro('2', 'The next', 'level', 'Harder than Level 1.')
L2 += topbar_scene('s', 8, 'Where it starts', 'You know the <span class=\\"b\\">basics.</span>', [
    row('1.0', 'check', 'Level 1 is behind you'), row('2.8', 'sparkle', 'Now you go further'), row('4.6', 'stack', 'Same tools, more reach')])
L2 += topbar_scene('m', 16, 'Inside', 'Three big <span class=\\"b\\">steps.</span>', [
    row('1.0', 'stack', 'Make it routine', 'Steps you can repeat', 640), row('5.6', 'globe', 'Connect it', 'Only what you choose', 640), row('10.2', 'bell', 'Hand off the boring parts', 'You stay in charge', 640)])
L2 += topbar_scene('y', 8, 'Always', 'Safety <span class=\\"b\\">first.</span>', [
    row('1.0', 'key', 'Permission'), row('2.8', 'lock', 'Privacy'), row('4.6', 'check', 'Checking the work')])
L2 += topbar_scene('r', 6, 'How it works', 'Short lessons. <span class=\\"b\\">Real tasks.</span>', [
    row('1.0', 'camera', 'Watch a short lesson'), row('2.8', 'sliders', 'Try it on your own work')])
L2 += close('2', 'The next', 'level', 'Join the list. We will tell you when enrollment opens.')
starts2 = [0, 6, 14, 30, 38, 44]
lines2 = ["Level 2: the next level. AI/SI means artificial intelligence and superintelligence. This is a first look.",
          "It's harder than Level 1. You already know the basics. Now you go further, with the same tools.",
          "You learn to turn what works into steps you can repeat. You learn to let a tool reach only the information you choose. And you learn to hand off the boring parts, while you stay in charge.",
          "Safety stays at the center. Permission, privacy, and checking the work come first, every time.",
          "The lessons are short, and you try each one on a real task from your own work.",
          "That's a preview of Level 2. Join the list, and we'll tell you when enrollment opens."]
for name, scenes, starts, lines in (('education-level1-demo', L1, starts1, lines1), ('education-level2-demo', L2, starts2, lines2)):
    (HERE / (name + '-video.html')).write_text(head + scenes + '/*SUBS*/window.SUBS=[];/*ENDSUBS*/\n' + engine)
    (HERE / (name + '-narration-lines.json')).write_text(json.dumps([[round(s * 1.2 + 0.35, 2), t] for s, t in zip(starts, lines)], ensure_ascii=False, indent=1))
    print(name, 'scenes', len(starts), 'anim seconds', starts[-1] + 6)
