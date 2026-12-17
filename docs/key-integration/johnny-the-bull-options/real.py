import math,random
def tufts(cx,cy,rx,ry,n,seed,len_,col,a0=0,a1=360,wob=.35):
    r=random.Random(seed);out=[]
    for i in range(n):
        a=math.radians(a0+(a1-a0)*i/n+r.uniform(-3,3));ln=len_*(.6+r.random()*.8)
        x0,y0=cx+rx*math.cos(a),cy+ry*math.sin(a)
        x1,y1=cx+(rx+ln)*math.cos(a+r.uniform(-wob,wob)*.3),cy+(ry+ln)*math.sin(a+r.uniform(-wob,wob)*.3)
        pw=ln*.55
        xa,ya=x0+pw*math.cos(a+1.57),y0+pw*math.sin(a+1.57)
        xb,yb=x0-pw*math.cos(a+1.57),y0-pw*math.sin(a+1.57)
        out.append(f'<path d="M{xa:.1f},{ya:.1f} Q{(xa+x1)/2+r.uniform(-2,2):.1f},{(ya+y1)/2+r.uniform(-2,2):.1f} {x1:.1f},{y1:.1f} Q{(xb+x1)/2+r.uniform(-2,2):.1f},{(yb+y1)/2+r.uniform(-2,2):.1f} {xb:.1f},{yb:.1f} Z" fill="{col}"/>')
    return ''.join(out)
DEFS='''<defs>
<radialGradient id="mane" cx="50%" cy="40%" r="65%"><stop offset="0" stop-color="#4b3020"/><stop offset=".6" stop-color="#2e1c11"/><stop offset="1" stop-color="#1b100a"/></radialGradient>
<radialGradient id="face" cx="50%" cy="35%" r="70%"><stop offset="0" stop-color="#7a5334"/><stop offset=".7" stop-color="#5a3b24"/><stop offset="1" stop-color="#3e2716"/></radialGradient>
<linearGradient id="horn" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#efe3c6"/><stop offset=".65" stop-color="#cdbf9c"/><stop offset="1" stop-color="#1d1510"/></linearGradient>
<radialGradient id="muz" cx="50%" cy="30%" r="75%"><stop offset="0" stop-color="#5b4638"/><stop offset="1" stop-color="#2b1e17"/></radialGradient>
<filter id="sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="1.2" stdDeviation="1.4" flood-color="#000" flood-opacity=".45"/></filter>
</defs>'''
def head_front(mood='calm'):
    s=''
    # horns
    s+='<path d="M27 40 C12 40 6 26 12 12 C13 20 18 26 24 28 C28 30 32 32 36 32 Z" fill="url(#horn)" stroke="#1d1510" stroke-width="1.2" stroke-linejoin="round"/>'
    s+='<path d="M73 40 C88 40 94 26 88 12 C87 20 82 26 76 28 C72 30 68 32 64 32 Z" fill="url(#horn)" stroke="#1d1510" stroke-width="1.2" stroke-linejoin="round"/>'
    # shaggy mane (back layer)
    s+=tufts(50,56,34,34,46,3,9,'#1b100a')
    s+='<ellipse cx="50" cy="56" rx="35" ry="35" fill="url(#mane)"/>'
    s+=tufts(50,52,31,30,40,9,7,'#3a2416',200,340)
    # ears
    s+='<ellipse cx="22" cy="44" rx="5" ry="3" fill="#3e2716" transform="rotate(-20 22 44)"/><ellipse cx="78" cy="44" rx="5" ry="3" fill="#3e2716" transform="rotate(20 78 44)"/>'
    # face
    s+='<path d="M50 31 C62 31 69 42 68 56 C67 70 61 82 50 85 C39 82 33 70 32 56 C31 42 38 31 50 31 Z" fill="url(#face)" stroke="#2a1a10" stroke-width="1.2"/>'
    # forehead curls
    s+=tufts(50,38,13,6,16,21,6,'#24150c',190,350,.5)
    # brow ridge
    s+='<path d="M35 46 Q41 42 47 46" fill="none" stroke="#24150c" stroke-width="2.4" stroke-linecap="round"/><path d="M65 46 Q59 42 53 46" fill="none" stroke="#24150c" stroke-width="2.4" stroke-linecap="round"/>'
    # eyes
    if mood=='smirk':
        s+='<path d="M65 45 Q59 39 53 44" fill="none" stroke="#24150c" stroke-width="2.6" stroke-linecap="round"/>'
    s+='<ellipse cx="41" cy="51" rx="3.6" ry="2.8" fill="#e9dcc0"/><circle cx="41.4" cy="51.2" r="2.1" fill="#120a06"/><circle cx="42.2" cy="50.4" r=".7" fill="#fff"/>'
    s+='<ellipse cx="59" cy="51" rx="3.6" ry="2.8" fill="#e9dcc0"/><circle cx="58.6" cy="51.2" r="2.1" fill="#120a06"/><circle cx="59.4" cy="50.4" r=".7" fill="#fff"/>'
    # muzzle
    s+='<path d="M37 68 C37 62 43 59 50 59 C57 59 63 62 63 68 C63 78 58 84 50 84 C42 84 37 78 37 68 Z" fill="url(#muz)" stroke="#1b120c" stroke-width="1.2"/>'
    s+='<ellipse cx="45" cy="67" rx="2" ry="2.6" fill="#0d0705" transform="rotate(12 45 67)"/><ellipse cx="55" cy="67" rx="2" ry="2.6" fill="#0d0705" transform="rotate(-12 55 67)"/>'
    if mood in('smile','smirk'):
        s+='<path d="M42 76 Q50 82 58 76" fill="none" stroke="#0d0705" stroke-width="1.6" stroke-linecap="round"/>'
    else:
        s+='<path d="M44 77 Q50 79 56 77" fill="none" stroke="#0d0705" stroke-width="1.5" stroke-linecap="round"/>'
    # beard
    s+=tufts(50,82,9,4,10,33,9,'#1b100a',20,160,.6)
    return s
def wrap(body,bg='#6fd9ce'):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -6 112 112" width="240" height="240">{DEFS}<circle cx="50" cy="50" r="50" fill="{bg}"/>{body}</svg>'
if __name__=='__main__':
    open('r1.svg','w').write(wrap(head_front('calm')))
    open('r2.svg','w').write(wrap(head_front('smile')))
    open('r3.svg','w').write(wrap(head_front('smirk')))
