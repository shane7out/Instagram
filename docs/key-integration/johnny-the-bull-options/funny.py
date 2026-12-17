exec(open('gen.py').read().split("OPTS=[")[0])
PAL['black2']=dict(m='#241c17',b='#3b3028',f='#50423a',fr='#6e5d50',mu='#917d6c',l='#0d0907')
p=PAL['black2'];L=p['l']
def head(mood):
    s=''
    # horns + mane + face (same as front, no bg)
    s+=f'<path d="M26 44 C8 46 2 28 10 10 C13 24 22 30 34 32 Z" fill="#efe6cf" stroke="{L}" stroke-width="2.4" stroke-linejoin="round"/><path d="M74 44 C92 46 98 28 90 10 C87 24 78 30 66 32 Z" fill="#efe6cf" stroke="{L}" stroke-width="2.4" stroke-linejoin="round"/>'
    s+=f'<path d="M50 20 C58 18 62 24 68 23 C74 23 78 28 80 34 C88 36 90 44 88 52 C92 58 90 68 84 72 C80 82 68 90 50 90 C32 90 20 82 16 72 C10 68 8 58 12 52 C10 44 12 36 20 34 C22 28 26 23 32 23 C38 24 42 18 50 20 Z" fill="{p["b"]}" stroke="{L}" stroke-width="2.4" stroke-linejoin="round"/>'
    s+=f'<path d="M50 36 C62 36 68 46 67 58 C66 70 60 80 50 82 C40 80 34 70 33 58 C32 46 38 36 50 36 Z" fill="{p["fr"]}" stroke="{L}" stroke-width="2"/>'
    s+=f'<ellipse cx="50" cy="70" rx="15" ry="11" fill="{p["mu"]}" stroke="{L}" stroke-width="2"/><ellipse cx="45" cy="65" rx="2" ry="2.6" fill="{L}"/><ellipse cx="55" cy="65" rx="2" ry="2.6" fill="{L}"/>'
    if mood=='laugh':
        s+=f'<path d="M35 52 Q41 44 47 52" fill="none" stroke="{L}" stroke-width="3" stroke-linecap="round"/><path d="M53 52 Q59 44 65 52" fill="none" stroke="{L}" stroke-width="3" stroke-linecap="round"/>'
        s+=f'<path d="M36 70 Q50 92 64 70 Z" fill="#7a1c1c" stroke="{L}" stroke-width="2.4" stroke-linejoin="round"/><path d="M42 80 Q50 74 58 80 Q50 88 42 80 Z" fill="#e8737f"/><path d="M38 71 L62 71" stroke="#fff8e8" stroke-width="3.4"/>'
        s+='<path d="M24 60 q3 -4 6 0" fill="none" stroke="#6fd9ce" stroke-width="2.2" stroke-linecap="round"/><path d="M70 60 q3 -4 6 0" fill="none" stroke="#6fd9ce" stroke-width="2.2" stroke-linecap="round"/>'
    elif mood=='wink':
        s+=f'<circle cx="41" cy="51" r="5.4" fill="#fff8e8"/><circle cx="42" cy="52" r="3" fill="{L}"/><circle cx="43.2" cy="50.6" r="1" fill="#fff"/>'
        s+=f'<path d="M54 52 Q59 47 65 52" fill="none" stroke="{L}" stroke-width="3" stroke-linecap="round"/>'
        s+=f'<path d="M33 44 Q40 40 47 43" fill="none" stroke="{L}" stroke-width="2.8" stroke-linecap="round"/><path d="M54 41 Q60 36 66 41" fill="none" stroke="{L}" stroke-width="2.8" stroke-linecap="round"/>'
        s+=f'<path d="M38 72 Q50 84 62 72 Z" fill="#7a1c1c" stroke="{L}" stroke-width="2.4" stroke-linejoin="round"/><path d="M54 77 Q64 78 64 86 Q58 90 54 82 Z" fill="#e8737f" stroke="{L}" stroke-width="1.8" stroke-linejoin="round"/>'
    else: # goofy
        s+=f'<circle cx="40" cy="50" r="7.4" fill="#fff8e8" stroke="{L}" stroke-width="2"/><circle cx="60" cy="52" r="6" fill="#fff8e8" stroke="{L}" stroke-width="2"/>'
        s+=f'<circle cx="37.5" cy="53" r="3" fill="{L}"/><circle cx="62" cy="49.5" r="2.6" fill="{L}"/>'
        s+=f'<path d="M32 42 Q40 36 47 41" fill="none" stroke="{L}" stroke-width="2.8" stroke-linecap="round"/><path d="M54 45 Q60 42 66 46" fill="none" stroke="{L}" stroke-width="2.8" stroke-linecap="round"/>'
        s+=f'<path d="M37 72 Q43 84 52 78 Q58 74 64 69" fill="#7a1c1c" stroke="{L}" stroke-width="2.4" stroke-linejoin="round"/><path d="M46 76 Q50 70 55 76 Q50 82 46 76 Z" fill="#e8737f"/><rect x="49" y="70" width="6" height="7" rx="1.2" fill="#fff8e8" stroke="{L}" stroke-width="1.6"/>'
    # sauce on the cheek
    s+='<path d="M30 66 C28 62 33 60 35 64 C37 68 32 70 30 66 Z" fill="#d1491b"/><circle cx="33" cy="72" r="1.6" fill="#d1491b"/>'
    s+=f'<path d="M37 86 C41 94 46 98 50 98 C54 98 59 94 63 86 C57 90 43 90 37 86 Z" fill="{p["m"]}"/>'
    return s
def wing(x,y,rot=0):
    return f'<g transform="translate({x},{y}) rotate({rot})"><rect x="-3" y="2" width="6" height="16" rx="3" fill="#fff8e8" stroke="#1d120a" stroke-width="1.8"/><circle cx="-3.2" cy="19" r="3" fill="#fff8e8" stroke="#1d120a" stroke-width="1.6"/><circle cx="3.2" cy="19" r="3" fill="#fff8e8" stroke="#1d120a" stroke-width="1.6"/><path d="M-9 -12 C-12 -24 12 -26 10 -10 C9 -2 4 4 0 4 C-6 4 -8 -2 -9 -12 Z" fill="#c4521b" stroke="#1d120a" stroke-width="2" stroke-linejoin="round"/><path d="M-5 -14 C-3 -20 3 -21 5 -16" fill="none" stroke="#f1a15f" stroke-width="2" stroke-linecap="round"/><path d="M5 -8 q3 -1 3 3" fill="none" stroke="#7a2a0c" stroke-width="1.6" stroke-linecap="round"/></g>'
def mug(x,y):
    return f'<g transform="translate({x},{y})"><path d="M-9 -12 C-12 -16 -4 -20 0 -16 C4 -20 12 -16 9 -12 Z" fill="#fff" stroke="#1d120a" stroke-width="1.6"/><rect x="-9" y="-12" width="18" height="22" rx="3" fill="#f2b632" stroke="#1d120a" stroke-width="2"/><path d="M9 -6 C16 -6 16 6 9 6" fill="none" stroke="#1d120a" stroke-width="3"/><path d="M-4 -8 v14 M1 -8 v14" stroke="#fde28b" stroke-width="2" stroke-linecap="round"/></g>'
def body(mood,prop):
    s=f'<circle cx="50" cy="50" r="50" fill="{BG["teal"]}"/>'
    s+=f'<path d="M70 78 C82 80 88 88 84 94 C80 88 74 86 68 84 Z" fill="{p["m"]}" stroke="{L}" stroke-width="2" stroke-linejoin="round"/>'
    s+=f'<path d="M38 84 L36 98 L48 98 L48 84 Z" fill="{p["f"]}" stroke="{L}" stroke-width="2" stroke-linejoin="round"/><path d="M52 84 L52 98 L64 98 L62 84 Z" fill="{p["f"]}" stroke="{L}" stroke-width="2" stroke-linejoin="round"/>'
    s+=f'<path d="M26 58 C24 72 32 86 50 86 C68 86 76 72 74 58 C72 46 62 44 50 44 C38 44 28 46 26 58 Z" fill="{p["b"]}" stroke="{L}" stroke-width="2.4" stroke-linejoin="round"/>'
    s+=f'<path d="M72 54 C84 50 90 38 86 28 C84 26 80 28 80 32 C80 40 76 44 70 46 Z" fill="{p["f"]}" stroke="{L}" stroke-width="2.2" stroke-linejoin="round"/><circle cx="84" cy="27" r="5" fill="{p["fr"]}" stroke="{L}" stroke-width="2"/>'
    s+=f'<path d="M28 54 C18 58 14 70 18 76 C22 76 24 72 26 68 C28 64 30 62 32 60 Z" fill="{p["f"]}" stroke="{L}" stroke-width="2.2" stroke-linejoin="round"/><circle cx="19" cy="76" r="5" fill="{p["fr"]}" stroke="{L}" stroke-width="2"/>'
    s+=f'<g transform="translate(14,2) scale(.72)">{head(mood)}</g>'
    if prop=='wing':s+=wing(86,16,18)
    if prop=='mug':s+=mug(86,18)
    if prop=='wing2':s+=wing(86,16,18)+wing(16,70,-20)
    return s
V=[('E','laugh','wing'),('F','wink','mug'),('G','goofy','wing2')]
for k,m,pr in V:
    open(f'f{k}.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -6 112 112" width="240" height="240">{body(m,pr)}</svg>')
