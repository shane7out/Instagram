import math
def smooth(pts,closed=True):
    n=len(pts);d=f'M{pts[0][0]:.1f},{pts[0][1]:.1f}'
    for i in range(n if closed else n-1):
        p0=pts[(i-1)%n];p1=pts[i];p2=pts[(i+1)%n];p3=pts[(i+2)%n]
        c1=(p1[0]+(p2[0]-p0[0])/6,p1[1]+(p2[1]-p0[1])/6);c2=(p2[0]-(p3[0]-p1[0])/6,p2[1]-(p3[1]-p1[1])/6)
        d+=f' C{c1[0]:.1f},{c1[1]:.1f} {c2[0]:.1f},{c2[1]:.1f} {p2[0]:.1f},{p2[1]:.1f}'
    return d+(' Z' if closed else '')
def lobes(cx,cy,rx,ry,k,amp,n=96,ph=0,a0=0,a1=360):
    pts=[]
    for i in range(n):
        t=math.radians(a0+(a1-a0)*i/n)
        f=1+amp*(abs(math.sin(k*t/2+ph))-.5)*2
        pts.append((cx+rx*f*math.cos(t),cy+ry*f*math.sin(t)))
    return pts
DEFS='''<defs>
<radialGradient id="mane" cx="50%" cy="35%" r="75%"><stop offset="0" stop-color="#5a3a26"/><stop offset=".55" stop-color="#3a2417"/><stop offset="1" stop-color="#22140c"/></radialGradient>
<radialGradient id="face" cx="50%" cy="30%" r="75%"><stop offset="0" stop-color="#8a6140"/><stop offset=".6" stop-color="#6a4630"/><stop offset="1" stop-color="#4a2f1e"/></radialGradient>
<linearGradient id="horn" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#f4ead2"/><stop offset=".6" stop-color="#d8c9a4"/><stop offset="1" stop-color="#2a1d14"/></linearGradient>
<radialGradient id="muz" cx="50%" cy="25%" r="80%"><stop offset="0" stop-color="#6a5444"/><stop offset="1" stop-color="#34251c"/></radialGradient>
<linearGradient id="body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a301f"/><stop offset="1" stop-color="#2a1a10"/></linearGradient>
<linearGradient id="bodyL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a6140"/><stop offset="1" stop-color="#5e3f2a"/></linearGradient>
</defs>'''
INK='#1e120b'
def horn(side,y=40):
    # side=-1 left, +1 right ; smooth crescent
    x=lambda v:50+side*(v-50)
    return f'<path d="M{x(30)} {y+2} C{x(13)} {y+4} {x(5)} {y-10} {x(10)} {y-26} C{x(14)} {y-16} {x(20)} {y-10} {x(30)} {y-8} C{x(36)} {y-4} {x(36)} {y} {x(32)} {y+4} Z" fill="url(#horn)" stroke="{INK}" stroke-width="1.2" stroke-linejoin="round"/>'
def hair_flow(cx,cy,sx):
    s=''
    for dx,dy,l,w in [(-22,-6,26,2.2),(-14,-12,30,2.4),(0,-16,32,2.6),(14,-12,30,2.4),(22,-6,26,2.2),(-26,8,22,2),(26,8,22,2)]:
        x=cx+dx;y=cy+dy;side=1 if dx>=0 else -1
        s+=f'<path d="M{x} {y} q{side*3} {l*.5} {side*1} {l}" fill="none" stroke="#6c4a33" stroke-width="{w}" stroke-linecap="round" opacity=".35"/>'
    return s
def head(mood='calm',scale=1,tilt=0):
    s=''
    s+=horn(-1)+horn(1)
    s+=f'<path d="{smooth(lobes(50,54,37,36,11,.06))}" fill="url(#mane)" stroke="{INK}" stroke-width="1.4"/>'
    s+=hair_flow(50,40,1)
    # ears
    s+=f'<path d="M24 46 C16 44 14 50 19 54 C23 52 26 50 28 49 Z" fill="#4a2f1e" stroke="{INK}" stroke-width="1"/><path d="M76 46 C84 44 86 50 81 54 C77 52 74 50 72 49 Z" fill="#4a2f1e" stroke="{INK}" stroke-width="1"/>'
    # face
    s+=f'<path d="M50 29 C63 29 70 41 69 55 C68 70 61 83 50 86 C39 83 32 70 31 55 C30 41 37 29 50 29 Z" fill="url(#face)" stroke="{INK}" stroke-width="1.3"/>'
    # forehead curl (one smooth topknot)
    s+=f'<path d="{smooth(lobes(50,36,13,6,6,.12,48))}" fill="#2c1a10" stroke="{INK}" stroke-width="1"/>'
    # eyes
    def eye(cx,lift=0,sq=0):
        e=f'<ellipse cx="{cx}" cy="52" rx="4.2" ry="{3.4-sq}" fill="#f1e8d2" stroke="{INK}" stroke-width="1"/><circle cx="{cx+(.5 if cx<50 else -.5)}" cy="52.3" r="2.4" fill="#140a05"/><circle cx="{cx+1.2}" cy="51.2" r=".9" fill="#fff"/>'
        return e
    if mood=='brow':
        s+=eye(40)+eye(60,0,.8)
        s+=f'<path d="M33 46 Q40 43 47 46" fill="none" stroke="{INK}" stroke-width="2.6" stroke-linecap="round"/>'
        s+=f'<path d="M54 41 Q61 36 68 41" fill="none" stroke="{INK}" stroke-width="2.6" stroke-linecap="round"/>'
    else:
        s+=eye(40)+eye(60)
        s+=f'<path d="M33 46 Q40 43 47 46" fill="none" stroke="{INK}" stroke-width="2.6" stroke-linecap="round"/><path d="M67 46 Q60 43 53 46" fill="none" stroke="{INK}" stroke-width="2.6" stroke-linecap="round"/>'
    # muzzle
    s+=f'<path d="M36 68 C36 61 43 58 50 58 C57 58 64 61 64 68 C64 79 58 85 50 85 C42 85 36 79 36 68 Z" fill="url(#muz)" stroke="{INK}" stroke-width="1.2"/>'
    s+='<ellipse cx="44" cy="62" rx="5" ry="2" fill="#fff" opacity=".12"/>'
    s+=f'<ellipse cx="45" cy="67" rx="2" ry="2.7" fill="#0c0604" transform="rotate(12 45 67)"/><ellipse cx="55" cy="67" rx="2" ry="2.7" fill="#0c0604" transform="rotate(-12 55 67)"/>'
    if mood=='smile':
        s+=f'<path d="M41 76 Q50 86 59 76 Q50 79 41 76 Z" fill="#3a0f10" stroke="#0c0604" stroke-width="1.5" stroke-linejoin="round"/><path d="M46.5 81 Q50 84.5 53.5 81 Q50 79.5 46.5 81 Z" fill="#d9707a"/><path d="M38.5 73 Q40 75 41 76 M61.5 73 Q60 75 59 76" fill="none" stroke="#0c0604" stroke-width="1.4" stroke-linecap="round"/>'
    elif mood=='brow':
        s+=f'<path d="M42 76 Q50 80 60 74" fill="none" stroke="#0c0604" stroke-width="1.7" stroke-linecap="round"/>'
    else:
        s+=f'<path d="M44 77 Q50 79 56 77" fill="none" stroke="#0c0604" stroke-width="1.6" stroke-linecap="round"/>'
    # beard: smooth drop
    s+=f'<path d="M42 84 C44 94 47 98 50 99 C53 98 56 94 58 84 C54 87 46 87 42 84 Z" fill="#26160d" stroke="{INK}" stroke-width="1"/>'
    return s
def wrap(body,bg='#6fd9ce',vb='-6 -6 112 112'):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" width="240" height="240">{DEFS}<circle cx="50" cy="50" r="50" fill="{bg}"/>{body}</svg>'
def leg(x,y0,y1,w=8):
    return f'<path d="M{x} {y0} C{x-1} {(y0+y1)/2} {x} {y1-6} {x} {y1-2} L{x+w} {y1-2} C{x+w} {y1-6} {x+w+1} {(y0+y1)/2} {x+w} {y0} Z" fill="#2a1a10" stroke="{INK}" stroke-width="1.2" stroke-linejoin="round"/><path d="M{x-.5} {y1-3} L{x+w+.5} {y1-3} L{x+w+.5} {y1+1} L{x-.5} {y1+1} Z" fill="#0f0805"/>'
def side_body():
    s=''
    s+=f'<path d="M13 46 C5 52 6 62 9 68" fill="none" stroke="{INK}" stroke-width="3" stroke-linecap="round"/><path d="{smooth([(7,66),(11,66),(12,72),(9,76),(6,72)])}" fill="#26160d" stroke="{INK}" stroke-width="1"/>'
    s+=leg(15,56,90,8)+leg(30,58,90,8)+leg(54,58,90,8)+leg(67,58,90,8)
    body=[(10,50),(18,40),(32,33),(46,26),(58,21),(68,25),(76,35),(80,46),(78,58),(68,66),(52,66),(34,66),(20,64),(11,58)]
    s+=f'<path d="{smooth(body)}" fill="url(#body)" stroke="{INK}" stroke-width="1.4"/>'
    cape=[(44,30),(56,22),(68,25),(77,35),(81,46),(79,58),(74,70),(66,66),(62,72),(54,66),(50,70),(44,60),(42,46)]
    s+=f'<path d="{smooth(cape)}" fill="#35200f" stroke="{INK}" stroke-width="1.1"/>'
    for x in (50,58,66,73): s+=f'<path d="M{x} 36 q3 12 0 24" fill="none" stroke="#6c4a33" stroke-width="1.6" stroke-linecap="round" opacity=".35"/>'
    s+=f'<path d="{smooth([(74,44),(80,38),(88,40),(93,48),(95,58),(93,68),(88,73),(80,72),(75,64),(73,54)])}" fill="url(#face)" stroke="{INK}" stroke-width="1.3"/>'
    s+=f'<path d="{smooth([(86,60),(92,59),(96,63),(95,69),(90,72),(85,69)])}" fill="url(#muz)" stroke="{INK}" stroke-width="1"/><ellipse cx="93" cy="65" rx="1.1" ry="1.5" fill="#0c0604"/>'
    s+=f'<path d="M78 41 C78 33 84 29 90 31 C86 34 84 38 85 43 Z" fill="url(#horn)" stroke="{INK}" stroke-width="1.1"/>'
    s+=f'<ellipse cx="85" cy="53" rx="2.8" ry="2.3" fill="#f1e8d2" stroke="{INK}" stroke-width=".8"/><circle cx="85.7" cy="53.2" r="1.5" fill="#140a05"/><circle cx="86.1" cy="52.6" r=".5" fill="#fff"/>'
    s+=f'<path d="M82 49 Q86 47 90 50" fill="none" stroke="{INK}" stroke-width="1.6" stroke-linecap="round"/>'
    s+=f'<path d="M80 70 C80 78 82 82 85 82 C86 78 86 74 85 70 Z" fill="#26160d" stroke="{INK}" stroke-width=".9"/>'
    return s
def front_body(mood='smile'):
    s=''
    s+=leg(26,70,92,12)+leg(62,70,92,12)
    s+=f'<path d="{smooth([(14,66),(20,52),(34,46),(50,44),(66,46),(80,52),(86,66),(82,80),(66,86),(50,84),(34,86),(18,80)])}" fill="url(#body)" stroke="{INK}" stroke-width="1.4"/>'
    s+='<g transform="translate(14,0) scale(.72)">'+head(mood)+'</g>'
    return s
if __name__=='__main__':
    wr=lambda n,b,**k:open(n,'w').write(wrap(b,**k))
    wr('c1.svg',head('calm'))
    wr('c2.svg',head('smile'))
    wr('c3.svg',head('brow'))
    wr('c4.svg',side_body(),vb='-6 -6 112 112')
    wr('c6.svg',front_body('smile'));
def hand(x,y,rot):
    return f'<g transform="translate({x},{y}) rotate({rot})"><path d="{smooth([(-4,2),(-5,-3),(-3,-6),(-1,-4),(0,-8),(2,-5),(4,-7),(5,-3),(5,2),(2,5),(-2,5)])}" fill="#3a2417" stroke="{INK}" stroke-width="1"/></g>'
def standing(wave=True):
    s=''
    # legs
    s+=leg(34,76,96,10)+leg(52,76,96,10)
    # hanging arm (viewer left)
    s+=f'<path d="{smooth([(33,56),(27,62),(24,72),(26,80),(32,80),(33,70),(37,62)])}" fill="url(#body)" stroke="{INK}" stroke-width="1.2"/>'+hand(29,80,180)
    # torso
    s+=f'<path d="{smooth([(30,58),(36,52),(50,50),(64,52),(70,58),(72,70),(68,80),(58,84),(50,82),(42,84),(32,80),(28,70)])}" fill="url(#body)" stroke="{INK}" stroke-width="1.4"/>'
    s+=f'<path d="{smooth([(42,58),(50,56),(58,58),(58,70),(50,76),(42,70)])}" fill="#4a3322" opacity=".55"/>'
    # waving arm (viewer right), raised
    s+=f'<path d="{smooth([(66,58),(74,56),(82,48),(85,38),(80,36),(76,44),(70,50)])}" fill="url(#body)" stroke="{INK}" stroke-width="1.2"/>'+hand(82.5,34,12)
    s+='<path d="M90 28 q4 6 0 12" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".9"/><path d="M94 25 q6 9 0 18" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".6"/>'
    s+='<g transform="translate(17,-2) scale(.66)">'+head('smile')+'</g>'
    return s
if __name__=='__main__':
    open('s1.svg','w').write(wrap(standing(),vb='-6 -6 112 112'))

HOOF='#9a8878'
def hoof(x,y,rot,sc=1):
    # cloven hoof "hand": rounded, split line, light tan-grey so it shows on the dark fur
    return f'<g transform="translate({x},{y}) rotate({rot}) scale({sc})"><path d="M-5 4 C-7 -2 -5 -8 -1 -9 L0 -2 L1 -9 C5 -8 7 -2 5 4 C3 7 -3 7 -5 4 Z" fill="{HOOF}" stroke="{INK}" stroke-width="1.1" stroke-linejoin="round"/><path d="M0 -2 L0 5" stroke="{INK}" stroke-width="1"/><path d="M-3.5 -4 Q-4 -1 -3 1" fill="none" stroke="#fff" stroke-width=".9" stroke-linecap="round" opacity=".55"/></g>'
def leg2(x,y0,y1,w=11):
    return f'<path d="M{x} {y0} C{x-1} {(y0+y1)/2} {x} {y1-6} {x} {y1-4} L{x+w} {y1-4} C{x+w} {y1-6} {x+w+1} {(y0+y1)/2} {x+w} {y0} Z" fill="#2a1a10" stroke="{INK}" stroke-width="1.2" stroke-linejoin="round"/><path d="M{x-1} {y1-5} C{x-1} {y1+1} {x+w+1} {y1+1} {x+w+1} {y1-5} Z" fill="{HOOF}" stroke="{INK}" stroke-width="1.1"/><path d="M{x+w/2} {y1-5} L{x+w/2} {y1+.5}" stroke="{INK}" stroke-width="1"/>'
def head_laugh():
    import re
    h=head('smile')
    h=re.sub(r'<ellipse cx="(40|60)" cy="52"[^>]*/><circle[^>]*/><circle[^>]*/>','',h)
    h=re.sub(r'<path d="M33 46 Q40 43 47 46"[^>]*/><path d="M67 46 Q60 43 53 46"[^>]*/>','',h)
    def eye(cx,d):
        return f'<ellipse cx="{cx}" cy="51.5" rx="5.6" ry="5.2" fill="#fffaf0" stroke="{INK}" stroke-width="1.2"/><circle cx="{cx+d}" cy="52.5" r="3.4" fill="#140a05"/><circle cx="{cx+d+1.3}" cy="51" r="1.3" fill="#fff"/><circle cx="{cx+d-1}" cy="54" r=".6" fill="#fff"/>'
    h+=eye(39.5,.9)+eye(60.5,-.9)
    h+=f'<path d="M32 44 Q39 38 47 43" fill="none" stroke="{INK}" stroke-width="2.6" stroke-linecap="round"/><path d="M68 44 Q61 38 53 43" fill="none" stroke="{INK}" stroke-width="2.6" stroke-linecap="round"/>'
    h+='<ellipse cx="33" cy="62" rx="3.4" ry="2" fill="#d9707a" opacity=".45"/><ellipse cx="67" cy="62" rx="3.4" ry="2" fill="#d9707a" opacity=".45"/>'
    return h
def standing2(animate=False):
    s=''
    s+=leg2(33,84,100,12)+leg2(55,84,100,12)
    # hanging arm + hoof (viewer left)
    s+=f'<path d="{smooth([(28,72),(20,78),(17,88),(21,93),(27,92),(29,84),(33,78)])}" fill="url(#body)" stroke="{INK}" stroke-width="1.2"/>'+hoof(21,92,180,.9)
    # torso
    s+=f'<path d="{smooth([(28,74),(36,68),(50,66),(64,68),(72,74),(74,86),(68,94),(50,92),(32,94),(26,86)])}" fill="url(#body)" stroke="{INK}" stroke-width="1.4"/>'
    # waving arm (viewer right): a slow wave, two swings every 3.6 seconds, pivoting at the shoulder
    arm=f'<path d="{smooth([(68,74),(78,72),(88,62),(91,52),(85,50),(81,60),(72,66)])}" fill="url(#body)" stroke="{INK}" stroke-width="1.2"/>'+hoof(88.5,49,10,1.15)
    arm+='<path d="M96 42 q4 6 0 12" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".9"/><path d="M99.5 39 q6 9 0 18" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity=".6"/>'
    if animate:
        s+='<g>'+arm+'<animateTransform attributeName="transform" type="rotate" values="0 70 72;-17 70 72;4 70 72;-17 70 72;0 70 72" keyTimes="0;.25;.5;.75;1" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1;.45 0 .55 1;.45 0 .55 1" dur="3.6s" repeatCount="indefinite"/></g>'
    else:
        s+=arm
    s+='<g transform="translate(6,-8) scale(.88)">'+head_laugh()+'</g>'
    return s
if __name__=='__main__':
    open('s2.svg','w').write(wrap(standing2(),vb='-6 -6 112 112'))
