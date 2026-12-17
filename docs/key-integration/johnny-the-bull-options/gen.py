PAL={'dark':dict(m='#2a190e',b='#4a2f1b',f='#5c3b22',fr='#7a5436',mu='#9a6e48',l='#1d120a'),
 'chest':dict(m='#4a210d',b='#7a4020',f='#8f4f28',fr='#a86a3c',mu='#c08a5a',l='#2a1408'),
 'black':dict(m='#15110e',b='#2a211b',f='#3d312a',fr='#54453b',mu='#7a6858',l='#0a0806'),
 'grey':dict(m='#3b332d',b='#5e5248',f='#6d6055',fr='#85776a',mu='#a39688',l='#241e19')}
BG={'mint':'#cfe3d5','green':'#0f5d34','teal':'#6fd9ce','cream':'#f1ecd8','deep':'#0b3d1f','sky':'#bfe3f5'}
def mouth_front(mood,l):
    if mood=='grin':return f'<path d="M39 71 Q50 84 61 71" fill="#fff8e8" stroke="{l}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>'
    if mood=='open':return f'<path d="M41 72 Q50 86 59 72 Z" fill="#8a1f1f" stroke="{l}" stroke-width="2.2" stroke-linejoin="round"/><path d="M45 79 Q50 75 55 79 Q50 83 45 79 Z" fill="#d9707a"/>'
    if mood=='smirk':return f'<path d="M41 73 Q50 78 60 70" fill="none" stroke="{l}" stroke-width="2.4" stroke-linecap="round"/>'
    return f'<path d="M41 72 Q50 80 59 72" fill="none" stroke="{l}" stroke-width="2.4" stroke-linecap="round"/>'
def mouth_side(mood,l):
    if mood=='grin':return f'<path d="M10 65 Q17 75 26 65" fill="#fff8e8" stroke="{l}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>'
    if mood=='open':return f'<path d="M11 66 Q18 77 26 66 Z" fill="#8a1f1f" stroke="{l}" stroke-width="2" stroke-linejoin="round"/>'
    if mood=='smirk':return f'<path d="M11 68 Q18 72 26 65" fill="none" stroke="{l}" stroke-width="2.2" stroke-linecap="round"/>'
    return f'<path d="M10 66 Q17 72 25 66" fill="none" stroke="{l}" stroke-width="2.2" stroke-linecap="round"/>'
def hat(name):
    G='#0f5d34';D='#06201c'
    if name=='irish':return f'<rect x="30" y="8" width="40" height="22" rx="3" fill="{G}" stroke="{D}" stroke-width="2.4"/><rect x="24" y="28" width="52" height="7" rx="3" fill="{G}" stroke="{D}" stroke-width="2.4"/><rect x="30" y="21" width="40" height="6" fill="{D}"/><g fill="#6fd9ce"><circle cx="50" cy="23" r="2.6"/><circle cx="46.5" cy="25" r="2.6"/><circle cx="53.5" cy="25" r="2.6"/></g>'
    if name=='cowboy':return '<path d="M34 30 C34 14 44 8 50 12 C56 8 66 14 66 30 Z" fill="#8a5a2a" stroke="#2a1408" stroke-width="2.4" stroke-linejoin="round"/><path d="M14 30 C26 36 74 36 86 30 C80 26 70 28 50 28 C30 28 20 26 14 30 Z" fill="#9c6a34" stroke="#2a1408" stroke-width="2.4" stroke-linejoin="round"/><rect x="34" y="23" width="32" height="5" fill="#2a1408"/>'
    if name=='chef':return '<path d="M32 34 L32 22 C24 22 22 10 32 10 C34 2 46 2 50 8 C54 2 66 2 68 10 C78 10 76 22 68 22 L68 34 Z" fill="#ffffff" stroke="#1d120a" stroke-width="2.4" stroke-linejoin="round"/>'
    if name=='party':return '<path d="M38 34 L50 2 L62 34 Z" fill="#ff7a59" stroke="#1d120a" stroke-width="2.4" stroke-linejoin="round"/><path d="M42 24 L58 24 M45 15 L55 15" stroke="#fff" stroke-width="3"/><circle cx="50" cy="3" r="4" fill="#6fd9ce" stroke="#1d120a" stroke-width="1.6"/>'
    if name=='cap':return f'<path d="M30 32 C30 14 70 14 70 32 Z" fill="{G}" stroke="{D}" stroke-width="2.4" stroke-linejoin="round"/><path d="M60 30 C74 30 84 32 86 36 C76 36 66 36 58 34 Z" fill="{G}" stroke="{D}" stroke-width="2.4" stroke-linejoin="round"/><g fill="#6fd9ce"><circle cx="50" cy="24" r="2.2"/><circle cx="47" cy="26" r="2.2"/><circle cx="53" cy="26" r="2.2"/></g>'
    return ''
def front(pal,acc,mood,bg):
    p=PAL[pal];l=p['l']
    s=f'<circle cx="50" cy="50" r="50" fill="{BG[bg]}"/>'
    s+=f'<path d="M26 44 C8 46 2 28 10 10 C13 24 22 30 34 32 Z" fill="#efe6cf" stroke="{l}" stroke-width="2.4" stroke-linejoin="round"/><path d="M74 44 C92 46 98 28 90 10 C87 24 78 30 66 32 Z" fill="#efe6cf" stroke="{l}" stroke-width="2.4" stroke-linejoin="round"/>'
    s+=f'<path d="M50 20 C58 18 62 24 68 23 C74 23 78 28 80 34 C88 36 90 44 88 52 C92 58 90 68 84 72 C80 82 68 90 50 90 C32 90 20 82 16 72 C10 68 8 58 12 52 C10 44 12 36 20 34 C22 28 26 23 32 23 C38 24 42 18 50 20 Z" fill="{p["b"]}" stroke="{l}" stroke-width="2.4" stroke-linejoin="round"/>'
    s+=f'<path d="M50 36 C62 36 68 46 67 58 C66 70 60 80 50 82 C40 80 34 70 33 58 C32 46 38 36 50 36 Z" fill="{p["fr"]}" stroke="{l}" stroke-width="2"/>'
    s+=f'<circle cx="41" cy="52" r="4.6" fill="#fff8e8"/><circle cx="59" cy="52" r="4.6" fill="#fff8e8"/><circle cx="42" cy="53" r="2.7" fill="{l}"/><circle cx="58" cy="53" r="2.7" fill="{l}"/><circle cx="43" cy="52" r="0.9" fill="#fff"/><circle cx="59" cy="52" r="0.9" fill="#fff"/>'
    s+=f'<path d="M34 46 Q40 41 47 45" fill="none" stroke="{l}" stroke-width="2.6" stroke-linecap="round"/><path d="M66 46 Q60 41 53 45" fill="none" stroke="{l}" stroke-width="2.6" stroke-linecap="round"/>'
    s+=f'<ellipse cx="50" cy="70" rx="15" ry="11" fill="{p["mu"]}" stroke="{l}" stroke-width="2"/><ellipse cx="45" cy="66" rx="2" ry="2.6" fill="{l}"/><ellipse cx="55" cy="66" rx="2" ry="2.6" fill="{l}"/>'
    s+=mouth_front(mood,l)
    s+=f'<path d="M38 86 C42 94 46 98 50 98 C54 98 58 94 62 86 C56 90 44 90 38 86 Z" fill="{p["m"]}"/>'
    if acc in('irish','cowboy','chef','party','cap'):s+=hat(acc)
    if acc=='shades':s+='<rect x="32" y="46" width="15" height="11" rx="4" fill="#06201c" stroke="#fff" stroke-width="1"/><rect x="53" y="46" width="15" height="11" rx="4" fill="#06201c" stroke="#fff" stroke-width="1"/><path d="M47 50 L53 50" stroke="#06201c" stroke-width="2"/>'
    if acc=='bandana':s+='<path d="M30 84 L70 84 L50 104 Z" fill="#0f5d34" stroke="#06201c" stroke-width="2.2" stroke-linejoin="round"/><g fill="#fff"><circle cx="42" cy="88" r="1.6"/><circle cx="58" cy="88" r="1.6"/><circle cx="50" cy="94" r="1.6"/></g>'
    if acc=='bowtie':s+='<path d="M50 90 L36 83 L36 97 Z M50 90 L64 83 L64 97 Z" fill="#0f5d34" stroke="#06201c" stroke-width="2.2" stroke-linejoin="round"/><circle cx="50" cy="90" r="3.4" fill="#6fd9ce" stroke="#06201c" stroke-width="1.6"/>'
    if acc=='headset':s+='<path d="M22 54 C20 24 80 24 78 54" fill="none" stroke="#06201c" stroke-width="4" stroke-linecap="round"/><rect x="16" y="50" width="9" height="16" rx="4" fill="#0f5d34" stroke="#06201c" stroke-width="2"/><rect x="75" y="50" width="9" height="16" rx="4" fill="#0f5d34" stroke="#06201c" stroke-width="2"/><path d="M20 66 C22 80 34 80 40 76" fill="none" stroke="#06201c" stroke-width="2.4"/><circle cx="41" cy="76" r="3" fill="#6fd9ce" stroke="#06201c" stroke-width="1.6"/>'
    return s
def side(pal,acc,mood,bg):
    p=PAL[pal];l=p['l']
    s=f'<circle cx="50" cy="50" r="50" fill="{BG[bg]}"/>'
    s+=f'<path d="M84 52 C92 54 94 62 90 70 C88 64 86 60 82 58 Z" fill="{p["b"]}" stroke="{l}" stroke-width="2" stroke-linejoin="round"/>'
    for pts,c in (('36 70 L35 90 L44 90 L45 72',p['f']),('66 70 L67 90 L76 90 L75 70',p['f']),('48 72 L49 90 L58 90 L57 72',p['b']),('28 68 L27 90 L36 90 L38 70',p['b'])):
        s+=f'<path d="M{pts} Z" fill="{c}" stroke="{l}" stroke-width="2" stroke-linejoin="round"/>'
    s+=f'<path d="M22 52 C20 38 30 24 46 22 C56 14 70 18 74 32 C86 34 92 46 90 58 C88 70 78 76 66 76 L40 76 C30 74 24 64 22 52 Z" fill="{p["b"]}" stroke="{l}" stroke-width="2.4" stroke-linejoin="round"/>'
    s+=f'<path d="M18 46 C14 36 22 24 36 22 C44 22 50 28 52 36 C56 46 54 60 46 68 C42 76 30 76 24 66 C18 62 16 54 18 46 Z" fill="{p["m"]}" stroke="{l}" stroke-width="2.4" stroke-linejoin="round"/>'
    s+=f'<path d="M8 52 C8 44 14 40 22 42 C30 44 34 52 32 62 C30 70 22 74 14 72 C8 70 6 60 8 52 Z" fill="{p["f"]}" stroke="{l}" stroke-width="2.4" stroke-linejoin="round"/>'
    s+=f'<path d="M20 42 C16 34 18 28 24 24 C22 30 24 34 28 40 Z" fill="#efe6cf" stroke="{l}" stroke-width="2" stroke-linejoin="round"/>'
    s+=f'<circle cx="19" cy="54" r="3.2" fill="#fff8e8"/><circle cx="18.2" cy="54.4" r="1.8" fill="{l}"/><ellipse cx="10.5" cy="60" rx="1.5" ry="2" fill="{l}"/>'
    s+=mouth_side(mood,l)
    s+=f'<path d="M14 70 C14 78 20 82 24 78 C26 74 24 70 22 68 Z" fill="{p["m"]}" stroke="{l}" stroke-width="1.8" stroke-linejoin="round"/>'
    if acc in('irish','cowboy','chef','party','cap'):s+=f'<g transform="translate(-6,24) scale(.46)">{hat(acc)}</g>'
    if acc=='shades':s+='<rect x="12" y="50" width="14" height="9" rx="3.5" fill="#06201c" stroke="#fff" stroke-width="1"/><path d="M26 53 L34 50" stroke="#06201c" stroke-width="2.4"/>'
    if acc=='bandana':s+='<path d="M18 68 L38 70 L30 86 Z" fill="#0f5d34" stroke="#06201c" stroke-width="2" stroke-linejoin="round"/><g fill="#fff"><circle cx="26" cy="72" r="1.3"/><circle cx="31" cy="76" r="1.3"/></g>'
    if acc=='bowtie':s+='<path d="M26 74 L16 69 L16 80 Z M26 74 L36 69 L36 80 Z" fill="#0f5d34" stroke="#06201c" stroke-width="1.8" stroke-linejoin="round"/><circle cx="26" cy="74" r="2.4" fill="#6fd9ce" stroke="#06201c" stroke-width="1.2"/>'
    if acc=='headset':s+='<path d="M14 46 C16 32 30 30 34 42" fill="none" stroke="#06201c" stroke-width="3" stroke-linecap="round"/><rect x="28" y="44" width="7" height="12" rx="3" fill="#0f5d34" stroke="#06201c" stroke-width="1.8"/><path d="M30 56 C30 64 22 66 18 63" fill="none" stroke="#06201c" stroke-width="2"/><circle cx="17" cy="63" r="2.4" fill="#6fd9ce" stroke="#06201c" stroke-width="1.2"/>'
    return s
OPTS=[('side','dark','none','smile','mint'),('side','dark','irish','grin','mint'),('side','chest','cowboy','smile','cream'),('side','black','shades','smirk','teal'),('side','grey','bandana','smile','mint'),
('side','dark','party','open','sky'),('side','chest','chef','grin','mint'),('side','dark','headset','smile','green'),('side','black','bowtie','grin','cream'),('side','dark','cap','smile','mint'),
('front','dark','none','smile','mint'),('front','dark','irish','grin','mint'),('front','chest','cowboy','smile','cream'),('front','black','shades','smirk','teal'),('front','grey','bandana','open','mint'),
('front','dark','party','grin','sky'),('front','chest','chef','smile','mint'),('front','dark','headset','smile','green'),('front','black','bowtie','grin','cream'),('front','dark','cap','open','mint')]
def svg(i,wrap=False):
    k,pal,acc,mood,bg=OPTS[i];body=(front if k=='front' else side)(pal,acc,mood,bg)
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -6 112 112" width="240" height="240">{body}</svg>'
import json
for i in range(20): open(f'opt{i+1:02d}.svg','w').write(svg(i))
