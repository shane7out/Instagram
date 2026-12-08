#!/usr/bin/env python3
"""Builds the drone-learning video (Shane 2026-12-08: 'a page of how to start learning how to fly drones ... make another video just for this ... it has to look really nice').
Our own picture and our own words (the idea of a four-step path comes from a video Shane sent; none of its picture, voice or wording is used).
Writes drone-learn-video.html and drone-learn-narration-lines.json next to this script.
Same engine, look and voice as the other videos (see README.md): serve the HTML with /fonts, render with render.js (KS 1.2, 720x1280, 30 fps), narrate_video.py
(voice af_heart:0.6+af_bella:0.4, --pitch=1.05 --fill=0.7), build_subs.py. Scene lengths come from the measured length of each spoken line (env DUR='{"a":10,...}').
No prices, no brand logos (product names only as text), no tool or company claims beyond what was checked: FPV SkyDive is free to start (Steam), Liftoff is a paid simulator on Steam,
the FAA's TRUST test and the 250 gram (0.55 lb) registration line are the FAA's own rules for recreational flyers."""
import json, os, pathlib
HERE = pathlib.Path(__file__).parent
base = (HERE / 'lesson1-video.html').read_text()
head = base[:base.index('/* L1 intro */')]
head = head.replace('.vis{position:absolute;left:0;right:0;top:304px;height:796px;', '.vis{position:absolute;left:0;right:0;top:290px;height:760px;')
engine = base[base.index('/* ---- engine ---- */'):]
engine = engine.replace("  if(sc.fx)sc.fx(l,sc.el)})};", "  if(sc.fx)sc.fx(l,sc.el)});\n var rt=t*1.2,sb=document.getElementById('subs'),tx='';if(window.SUBS){for(var i=0;i<SUBS.length;i++){if(rt>=SUBS[i][0]&&rt<SUBS[i][1]){tx=SUBS[i][2];break}}}sb.textContent=tx};") if False else engine
# reuse the exact caption layer the education demos use
edu = (HERE / 'build_edu_demo.py').read_text()
cap_patch_start = edu.index("engine = engine.replace(\"  if(sc.fx)sc.fx(l,sc.el)})};\"")
cap_patch_end = edu.index("assert \"getElementById('subs')\" in engine")
ns = {'engine': engine}
exec(edu[cap_patch_start:cap_patch_end], ns)
engine = ns['engine']
assert "getElementById('subs')" in engine
# never one or two words alone on a caption line (Shane 2026-12-08): the last three words of every caption are joined
assert 'sb.textContent=tx' in engine
engine = engine.replace('sb.textContent=tx', "sb.textContent=tx.replace(/ (\\S+) (\\S+) (\\S+)$/,' $1\\u00a0$2\\u00a0$3')")
head = head.replace('<div id="stage"></div>', '<div id="stage"></div><div id="subs"></div>')
head = head.replace('</style>', '#subs{position:absolute;left:44px;right:44px;bottom:78px;text-align:center;font-size:34px;line-height:1.26;font-weight:800;color:#fff;text-shadow:0 2px 14px #000,0 0 4px #000;z-index:9;min-height:90px;text-wrap:balance}\n.dr{border:3px solid #00a8e1;border-radius:26px;background:linear-gradient(#0b1a26,#071019);box-shadow:0 0 36px rgba(0,168,225,.35)}\n</style>', 1)

ART = r'''
Object.assign(ICON,{
 battery:'<rect x="2.5" y="8" width="16" height="9" rx="2"/><path d="M21 11v3M8 10.5l-1.5 2.5h3L8 15.5"/>',
 eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
 drone:'<circle cx="5.5" cy="5.5" r="2.8"/><circle cx="18.5" cy="5.5" r="2.8"/><circle cx="5.5" cy="18.5" r="2.8"/><circle cx="18.5" cy="18.5" r="2.8"/><path d="M7.5 7.5l9 9M16.5 7.5l-9 9"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/>',
 usb:'<path d="M12 3v13M12 16a2.2 2.2 0 100 4.4 2.2 2.2 0 000-4.4zM12 10l4-2.5V10M12 13l-4-2.5"/>',
 laptop:'<rect x="4" y="5" width="16" height="11" rx="1.5"/><path d="M2 19h20"/>',
 pad:'<path d="M7 8h10a5 5 0 015 5v1a3 3 0 01-5.2 2L15 14H9l-1.8 2A3 3 0 012 14v-1a5 5 0 015-5z"/><path d="M8 10.5v3M6.5 12h3M16 11h.01M18 13h.01"/>',
 goggles:'<path d="M3 8h18v7a2 2 0 01-2 2h-4l-1.5-2h-3L9 17H5a2 2 0 01-2-2z"/><circle cx="8" cy="12" r="1.6"/><circle cx="16" cy="12" r="1.6"/>',
 wrench:'<path d="M14.5 6a4 4 0 005 5l-9.5 9.5a2.5 2.5 0 01-3.5-3.5L16 7.5M14.5 6a4 4 0 015-1l-2.5 2.5 1 1L20 6"/>',
 flag:'<path d="M5 21V4M5 5h12l-2 4 2 4H5"/>',
 rules:'<path d="M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h7"/>'
});
function K(c){return c||'#fff'}
/* a quadcopter seen from above; props carry data-cx / data-cy so the scene can spin them */
function droneSvg(sz,id,dim){var s='<svg viewBox="0 0 400 400" width="'+sz+'" height="'+sz+'" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><g style="filter:drop-shadow(0 0 14px rgba(120,210,255,.7))">';
 var P=[[72,72],[328,72],[72,328],[328,328]];
 s+='<path d="M200 200L72 72M200 200L328 72M200 200L72 328M200 200L328 328" stroke-width="15"/>';
 P.forEach(function(p,i){s+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="64" stroke="#4cc3f1" stroke-width="2.5" stroke-dasharray="3 9" opacity=".7"/>'+
  '<g class="pr" data-cx="'+p[0]+'" data-cy="'+p[1]+'"><path d="M'+(p[0]-72)+' '+p[1]+'H'+(p[0]+72)+'" stroke="#fff" stroke-width="9" opacity=".9"/></g>'+
  '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="17" fill="#06121b" stroke="#00a8e1" stroke-width="6"/>'});
 s+='<rect x="150" y="135" width="100" height="135" rx="26" fill="#06121b"/><rect x="172" y="118" width="56" height="30" rx="9" fill="#06121b" stroke="#00a8e1"/><circle cx="200" cy="133" r="7" fill="#00a8e1" stroke="none"/>'+
  '<rect x="175" y="205" width="50" height="38" rx="9" stroke="#00a8e1" stroke-width="5"/><circle cx="188" cy="224" r="4" fill="#4cc3f1" stroke="none"/><circle cx="212" cy="224" r="4" fill="#4cc3f1" stroke="none"/>';
 return s+'</g></svg>'}
/* a Tiny Whoop: small body, four ring guards */
function whoopSvg(sz){var s='<svg viewBox="0 0 300 300" width="'+sz+'" height="'+sz+'" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><g style="filter:drop-shadow(0 0 12px rgba(120,210,255,.7))">';
 var P=[[78,78],[222,78],[78,222],[222,222]];
 s+='<rect x="110" y="104" width="80" height="92" rx="20" fill="#06121b"/><path d="M150 150L78 78M150 150L222 78M150 150L78 222M150 150L222 222" stroke-width="8" opacity=".85"/>';
 P.forEach(function(p){s+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="58" fill="rgba(0,168,225,.07)"/><g class="pw" data-cx="'+p[0]+'" data-cy="'+p[1]+'"><path d="M'+(p[0]-42)+' '+p[1]+'H'+(p[0]+42)+'" stroke="#4cc3f1" stroke-width="7"/></g><circle cx="'+p[0]+'" cy="'+p[1]+'" r="9" fill="#06121b" stroke="#00a8e1" stroke-width="5"/>'});
 s+='<rect x="130" y="96" width="40" height="22" rx="7" fill="#06121b" stroke="#00a8e1"/><circle cx="150" cy="107" r="5" fill="#00a8e1" stroke="none"/>';
 return s+'</g></svg>'}
/* a radio controller from the front: two sticks that move */
function radioSvg(w){return '<svg viewBox="0 0 520 330" width="'+w+'" height="'+Math.round(w*330/520)+'" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><g style="filter:drop-shadow(0 0 14px rgba(120,210,255,.7))">'+
 '<rect x="238" y="6" width="44" height="62" rx="12" fill="#06121b"/>'+
 '<path d="M30 118C30 84 54 64 92 64H428C466 64 490 84 490 118V222C490 278 456 318 400 318H120C64 318 30 278 30 222Z" fill="#06121b"/>'+
 '<rect x="204" y="96" width="112" height="66" rx="12" stroke="#00a8e1" stroke-width="5"/><path d="M222 120H298M222 140H270" stroke="#4cc3f1" stroke-width="5"/>'+
 '<circle cx="152" cy="212" r="66" stroke="#4cc3f1" stroke-width="3" stroke-dasharray="4 9"/><circle cx="368" cy="212" r="66" stroke="#4cc3f1" stroke-width="3" stroke-dasharray="4 9"/>'+
 '<g id="stk1"><circle cx="152" cy="212" r="26" fill="#0b1a26" stroke="#00a8e1" stroke-width="8"/></g><g id="stk2"><circle cx="368" cy="212" r="26" fill="#0b1a26" stroke="#00a8e1" stroke-width="8"/></g>'+
 '<circle cx="118" cy="98" r="9" fill="#06121b"/><circle cx="402" cy="98" r="9" fill="#06121b"/><path d="M168 86v10M352 86v10" stroke-width="5"/></g></svg>'}
/* a laptop that shows a flight simulator: gates come toward you, the horizon rolls */
function laptopSvg(w){return '<svg viewBox="0 0 560 360" width="'+w+'" height="'+Math.round(w*360/560)+'" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><defs><linearGradient id="skyg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d3550"/><stop offset="1" stop-color="#2b7399"/></linearGradient><clipPath id="scr"><rect x="84" y="36" width="392" height="232" rx="6"/></clipPath></defs><g style="filter:drop-shadow(0 0 14px rgba(120,210,255,.7))">'+
 '<rect x="70" y="22" width="420" height="260" rx="20" fill="#06121b"/>'+
 '<g clip-path="url(#scr)"><g id="hz" data-cx="280" data-cy="152"><rect x="0" y="-200" width="560" height="520" fill="url(#skyg)" stroke="none"/><rect x="0" y="170" width="560" height="260" fill="#0b2433" stroke="none"/><path d="M0 170H560" stroke="#4cc3f1" stroke-width="3"/>'+
 '<path d="M280 170L40 330M280 170L170 330M280 170L280 330M280 170L390 330M280 170L520 330" stroke="#1d5b7a" stroke-width="2.5"/>'+
 '<g class="gate" data-i="0"><rect x="-70" y="-48" width="140" height="96" rx="6" stroke="#7dffcf" stroke-width="5" vector-effect="non-scaling-stroke"/></g><g class="gate" data-i="1"><rect x="-70" y="-48" width="140" height="96" rx="6" stroke="#7dffcf" stroke-width="5" vector-effect="non-scaling-stroke"/></g><g class="gate" data-i="2"><rect x="-70" y="-48" width="140" height="96" rx="6" stroke="#7dffcf" stroke-width="5" vector-effect="non-scaling-stroke"/></g></g>'+
 '<path d="M84 268L150 236L120 268Z" fill="#c8202a" stroke="none" opacity=".9"/><path d="M476 268L410 236L440 268Z" fill="#c8202a" stroke="none" opacity=".9"/><path d="M96 56h64M96 70h40" stroke="#fff" stroke-width="4" opacity=".75"/></g>'+
 '<path d="M30 292H530L508 322H52Z" fill="#06121b"/><path d="M236 292V300H324V292" stroke-width="5"/></g></svg>'}
function gogglesSvg(w){return '<svg viewBox="0 0 420 230" width="'+w+'" height="'+Math.round(w*230/420)+'" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><g style="filter:drop-shadow(0 0 14px rgba(120,210,255,.7))">'+
 '<path d="M10 74C10 52 24 40 46 40H374C396 40 410 52 410 74V132C410 158 394 170 372 170H292L268 140H152L128 170H48C26 170 10 158 10 132Z" fill="#06121b"/>'+
 '<circle cx="118" cy="104" r="44" stroke="#00a8e1" stroke-width="6" fill="#071e2e"/><circle cx="302" cy="104" r="44" stroke="#00a8e1" stroke-width="6" fill="#071e2e"/>'+
 '<path d="M96 96q22-22 44 0" stroke="#7dffcf" stroke-width="5" opacity=".9"/><path d="M280 96q22-22 44 0" stroke="#7dffcf" stroke-width="5" opacity=".9"/>'+
 '<path d="M40 20Q210 -12 380 20" stroke="#4cc3f1" stroke-width="7" opacity=".8"/></g></svg>'}
function drow(s,icn,t,sub,w,big){return '<div class="dr row a" data-a="'+s+',.6,left" style="width:'+(w||640)+'px;padding:'+(big?'18px 24px':'12px 22px')+';gap:20px"><div class="ico" style="width:'+(big?76:64)+'px;height:'+(big?76:64)+'px">'+ic(icn,big?42:34)+'</div><div style="flex:1"><div style="font-size:'+(big?34:31)+'px;font-weight:900;line-height:1.12">'+t+'</div>'+(sub?'<div style="font-size:'+(big?25:23)+'px;color:#9bb4c4;font-weight:700;margin-top:3px;line-height:1.2">'+sub+'</div>':'')+'</div></div>'}
function spinAll(el,sel,l,speed){[].forEach.call(el.querySelectorAll(sel),function(n,i){var a=((l*speed)+(i%2?37:0))%360;n.setAttribute('transform','rotate('+a.toFixed(1)+' '+n.getAttribute('data-cx')+' '+n.getAttribute('data-cy')+')')})}
function bob(el,sel,l,amp,ph){var n=el.querySelector(sel);if(n)n.style.transform='translateY('+(Math.sin(l*1.6+(ph||0))*amp).toFixed(1)+'px)'}
'''

SCENES = r'''
const D=__D__;
const FR=function(d,x){return (d*x).toFixed(2)};
/* A  intro */
scene('a',D.a,'<div class="full">'+
 '<div class="a rel" data-a="0.2,.9,pop" id="dA" style="width:430px;height:430px">'+droneSvg(430)+'</div>'+
 '<div class="pill a" data-a="0.9,0.5,fade">FPV for beginners</div>'+
 '<div id="ttl" style="display:none"></div><div style="text-align:center;font-weight:900;font-size:80px;line-height:1.08"><div class="a" data-a="1.3,0.6,up">Learn to fly</div><div class="a b" data-a="1.8,0.6,up">a drone online</div></div>'+
 '<div class="a" data-a="2.8,0.9,fade" style="width:600px;text-align:center;font-size:35px;line-height:1.3;color:#b4c8d6;font-weight:600">Four steps, starting on your computer.</div>'+
 '</div>',function(l,el){spinAll(el,'.pr',l,700);bob(el,'#dA',l,10)});
/* B  step 1: controller */
scene('c',D.c,topbar('Step 1','Get a <span class="b">controller.</span>')+
 '<div class="vis" style="justify-content:space-evenly">'+
 '<div class="a" data-a="0.9,.8,pop">'+radioSvg(580)+'</div>'+
 '<div>'+drow(FR(D.c,0.40),'usb','Plugs in by USB',null,640,true)+'<div style="height:14px"></div>'+drow(FR(D.c,0.55),'pad','Works with simulators',null,640,true)+'<div style="height:14px"></div>'+drow(FR(D.c,0.70),'drone','Flies real drones later',null,640,true)+'</div>'+
 '</div>',function(l,el){var a=el.querySelector('#stk1'),b=el.querySelector('#stk2');if(a)a.setAttribute('transform','translate('+(Math.sin(l*1.3)*16).toFixed(1)+' '+(Math.cos(l*1.7)*16).toFixed(1)+')');if(b)b.setAttribute('transform','translate('+(Math.cos(l*1.1)*16).toFixed(1)+' '+(Math.sin(l*1.9)*16).toFixed(1)+')')});
/* C  step 2: simulator */
scene('s',D.s,topbar('Step 2','Use a <span class="b">simulator.</span>')+
 '<div class="vis" style="justify-content:space-evenly">'+
 '<div class="a" data-a="0.9,.8,pop">'+laptopSvg(580)+'</div>'+
 '<div>'+drow(FR(D.s,0.17),'laptop','FPV SkyDive: free to start',null,640,true)+'<div style="height:14px"></div>'+drow(FR(D.s,0.32),'star','Liftoff: a paid option',null,640,true)+'<div style="height:14px"></div>'+drow(FR(D.s,0.58),'check','Crash as much as you like',null,640,true)+'</div>'+
 '</div>',function(l,el){var h=el.querySelector('#hz');if(h)h.setAttribute('transform','rotate('+(Math.sin(l*0.8)*6).toFixed(2)+' 280 152)');
  [].forEach.call(el.querySelectorAll('.gate'),function(g){var i=+g.getAttribute('data-i'),p=((l*0.28)+i/3)%1,sc=0.12+p*p*2.7,o=Math.min(1,p*7)*(1-Math.max(0,(p-0.78)/0.22)),dx=Math.sin(l*0.6+i*2)*46*p,dy=Math.cos(l*0.5+i)*14*p;g.setAttribute('transform','translate('+(280+dx).toFixed(1)+' '+(150+dy).toFixed(1)+') scale('+sc.toFixed(3)+')');g.style.opacity=o.toFixed(2)})});
/* D  step 3: Tiny Whoop and goggles */
scene('w',D.w,topbar('Step 3','Fly a <span class="b">Tiny Whoop.</span>')+
 '<div class="vis" style="justify-content:space-evenly">'+
 '<div style="display:flex;align-items:center;justify-content:center;gap:26px"><div class="a" id="wh" data-a="0.9,.8,pop">'+whoopSvg(300)+'</div><div class="a" id="gg" data-a="1.4,.8,pop">'+gogglesSvg(330)+'</div></div>'+
 '<div>'+drow(FR(D.w,0.16),'sparkle','Small, light and gentle',null,640,true)+'<div style="height:14px"></div>'+drow(FR(D.w,0.34),'goggles','Goggles show the camera view',null,640,true)+'<div style="height:14px"></div>'+drow(FR(D.w,0.82),'check','Practice in a big room',null,640,true)+'</div>'+
 '</div>',function(l,el){spinAll(el,'.pw',l,760);bob(el,'#wh',l,9,0.5);bob(el,'#gg',l,6,2)});
/* E  step 4: build */
scene('b',D.b,topbar('Step 4','Build one <span class="b">yourself.</span>')+
 '<div class="vis" style="justify-content:center;gap:0">'+
 '<div style="display:flex;gap:22px;align-items:stretch">'+
 '<div class="dr a" data-a="1.9,.7,up" style="width:318px;padding:18px 16px;text-align:center"><div id="bA" style="display:flex;justify-content:center;height:290px;align-items:center">'+droneSvg(290)+'</div><div style="font-size:34px;font-weight:900;margin:8px 0 10px;line-height:1.12">5 inch drone</div>'+
 '<div class="a" data-a="'+FR(D.b,0.14)+',.5,fade" style="font-size:28px;font-weight:800;color:#cfe9f7;line-height:1.6">The standard size</div><div class="a" data-a="'+FR(D.b,0.30)+',.5,fade" style="font-size:28px;font-weight:800;color:#cfe9f7;line-height:1.6">Easier to solder</div><div class="a" data-a="'+FR(D.b,0.58)+',.5,fade" style="font-size:28px;font-weight:800;color:#9bb4c4;line-height:1.6">Costs a bit more</div></div>'+
 '<div class="dr a" data-a="'+FR(D.b,0.62)+',.7,up" style="width:318px;padding:18px 16px;text-align:center"><div id="bB" style="display:flex;justify-content:center;height:290px;align-items:center">'+droneSvg(200)+'</div><div style="font-size:34px;font-weight:900;margin:8px 0 10px;line-height:1.12">3 to 3.5 inch drone</div>'+
 '<div class="a" data-a="'+FR(D.b,0.68)+',.5,fade" style="font-size:28px;font-weight:800;color:#cfe9f7;line-height:1.6">Costs less overall</div><div class="a" data-a="'+FR(D.b,0.80)+',.5,fade" style="font-size:28px;font-weight:800;color:#cfe9f7;line-height:1.6">Needs less room</div><div class="a" data-a="'+FR(D.b,0.90)+',.5,fade" style="font-size:28px;font-weight:800;color:#9bb4c4;line-height:1.6">Harder to solder</div></div>'+
 '</div></div>',function(l,el){spinAll(el,'.pr',l,700)});
/* F  safety */
scene('f',D.f,topbar('Before you fly','Safety <span class="b">comes first.</span>')+
 '<div class="vis" style="justify-content:center">'+
 drow(FR(D.f,0.06),'rules','Learn the local rules','In the US: the FAA TRUST test',640,true)+'<div style="height:12px"></div>'+
 drow(FR(D.f,0.42),'flag','Register heavier drones','In the US: over 250 grams (0.55 lb)',640,true)+'<div style="height:12px"></div>'+
 drow(FR(D.f,0.58),'eye','Keep it in sight','With a spotter beside you',640,true)+'<div style="height:12px"></div>'+
 drow(FR(D.f,0.74),'battery','Charge in a fire-safe bag','Never leave it charging alone',640,true)+'<div style="height:12px"></div>'+
 drow(FR(D.f,0.86),'wrench','Props off while you set up','No surprise spinning blades',640,true)+
 '</div>',null);
/* G  close */
scene('z',D.z,'<div class="vis" style="justify-content:center;gap:20px">'+
 '<div class="a rel" data-a="0.2,.9,pop" id="dZ" style="width:230px;height:230px">'+droneSvg(230)+'</div>'+
 '<div style="text-align:center;font-weight:900;font-size:64px;line-height:1.08;margin-bottom:8px" class="a" data-a="0.8,0.6,up">Four <span class="b">simple steps</span></div>'+
 '<div>'+drow(FR(D.z,0.19),'pad','Get a controller',null,600)+'<div style="height:12px"></div>'+drow(FR(D.z,0.31),'laptop','Practice in a simulator',null,600)+'<div style="height:12px"></div>'+drow(FR(D.z,0.43),'drone','Fly a Tiny Whoop',null,600)+'<div style="height:12px"></div>'+drow(FR(D.z,0.56),'wrench','Build your own drone',null,600)+'</div>'+
 '</div>',function(l,el){spinAll(el,'.pr',l,700);bob(el,'#dZ',l,8)});
'''

LINES = [
 "Want to learn to fly FPV drones, where you fly by the camera's point of view? Here is a simple path in four steps, and the first ones happen right on your computer.",
 "Step one: get a controller. A low-cost radio, like the RadioMaster Pocket, plugs into your computer by U S B and works with flight simulators. Later, with the right receiver, it can fly real drones too.",
 "Step two: practice in a simulator. FPV SkyDive is free to start, and Liftoff is a low-cost paid option. Both are on Steam. You can crash as much as you like, so you learn how the sticks move the drone without breaking anything.",
 "Step three: fly a Tiny Whoop. It is a very small, light drone that you fly with analog goggles. It is a gentle way to turn what you learned in the simulator into real flying, in a big room or a safe, open space.",
 "Step four: build your own. A five inch drone is the standard size. Parts are easy to find, and the bigger electronics are easier to solder, but it costs more. A three to three and a half inch drone costs less and needs less room, but the smaller parts are harder to solder.",
 "Before you fly outside, learn the rules where you live. In the United States, that means the F A A's TRUST safety test, registering drones over two hundred fifty grams, and keeping your drone in sight, with a spotter beside you. Charge batteries in a fire-safe bag, and take the propellers off while you set things up.",
 "That's the path: a controller, a simulator, a Tiny Whoop, and then your own build. It takes practice, so go at your own pace.",
]
ORDER = ['a', 'c', 's', 'w', 'b', 'f', 'z']
DUR = dict(a=9, c=12.2, s=13.1, w=12.4, b=14.6, f=16.5, z=9)
if os.environ.get('DUR'): DUR = json.loads(os.environ['DUR'])
starts = []; t = 0
for k in ORDER: starts.append(t); t += DUR[k]
html = head + ART + SCENES.replace("__D__", json.dumps(DUR)) + '\n/*SUBS*/window.SUBS=[];/*ENDSUBS*/\n' + engine
(HERE / 'drone-learn-video.html').write_text(html)
(HERE / 'drone-learn-narration-lines.json').write_text(json.dumps([[round(st * 1.2 + 0.35, 2), tx] for st, tx in zip(starts, LINES)], ensure_ascii=False, indent=1))
print('scenes', len(starts), 'anim seconds', t, 'real', round(t * 1.2, 1), 'total frames to render', round((t - 0.45) * 1.2 * 30))
