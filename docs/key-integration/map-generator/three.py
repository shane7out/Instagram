# Johnny Mac's "three locations" map card (mint). Run in a folder that has map.py, themes.py and optA.svg (from johnny-macs-mississippi-options-generator.py).
s=open('optA.svg').read()
i=s.index('<line x1=');k=s.index('<clipPath id="wc">');j=s.index('<text x="540" y="966"')
import base64
IMG='/home/user/Instagram/sites/key-technologies/johnny-macs-demo/img/'
b64=lambda f:'data:image/jpeg;base64,'+base64.b64encode(open(IMG+f,'rb').read()).decode()
wings=''
OX,OY,K,S=60,330,.79,20.4
P=lambda lo,la:(OX+(lo+125)*K*S,OY+(50-la)*S)
F='font-family="Lato,system-ui,sans-serif" font-weight="900"'
def pin(label,x,y,r,fs):
    h=r*2.3
    return f'<g filter="url(#sh)"><path d="M{x:.0f},{y:.0f} C{x-r*1.2:.0f},{y-h*.55:.0f} {x-r:.0f},{y-h:.0f} {x:.0f},{y-h:.0f} C{x+r:.0f},{y-h:.0f} {x+r*1.2:.0f},{y-h*.55:.0f} {x:.0f},{y:.0f} Z" fill="#ffe566" stroke="#0b3d1f" stroke-width="4"/><text x="{x:.0f}" y="{y-h*.52:.0f}" {F} font-size="{fs}" fill="#0b3d1f" text-anchor="middle">{label}</text></g>'
hx,hy=P(-115.0,36.04); cx,cy=P(-113.07,37.68)   # true positions: the two Henderson stores are ~2-3 miles apart = the same dot at this scale
exec(open('states.py').read())
import base64 as _b
LOGO='data:image/png;base64,'+_b.b64encode(open('/home/user/Instagram/sites/key-technologies/johnny-macs-demo/img/logo.png','rb').read()).decode()
def disc(x,y,r,num,star=False,stem=None):
    g=''
    if stem: g+=f'<path d="M{x:.0f},{y:.0f} L{stem[0]:.0f},{stem[1]:.0f}" stroke="#0b3d1f" stroke-width="6" stroke-linecap="round"/><circle cx="{stem[0]:.0f}" cy="{stem[1]:.0f}" r="9" fill="#ffffff" stroke="#0b3d1f" stroke-width="4"/>'
    g+=f'<g filter="url(#sh)"><circle cx="{x:.0f}" cy="{y:.0f}" r="{r}" fill="#0b3d1f" stroke="#ffe566" stroke-width="6"/><image href="{LOGO}" x="{x-r+6:.0f}" y="{y-r+6:.0f}" width="{2*r-12}" height="{2*r-12}"/>'
    g+=f'<circle cx="{x+r*.78:.0f}" cy="{y-r*.78:.0f}" r="{r*.42:.0f}" fill="#ffe566" stroke="#0b3d1f" stroke-width="3"/><text x="{x+r*.78:.0f}" y="{y-r*.78+r*.16:.0f}" {F} font-size="{r*.52:.0f}" fill="#0b3d1f" text-anchor="middle">{"★" if star else num}</text></g>'
    return g
# --- magnifier lens: zoomed southern Nevada with the two Henderson stores (positions inside the lens are spread for clarity) ---
LCX,LCY,LR=270,915,150
PL=lambda lo,la:(LCX+79*(lo+115.0),LCY+100*(36.6-la))
def plp(pts,close=False):
    q=[PL(a_,b_) for a_,b_ in pts]
    return 'M'+' L'.join('%.1f,%.1f'%t for t in q)+(' Z' if close else '')
ringx,ringy=hx,hy
cone=f'<path d="M{ringx:.0f},{ringy:.0f} L{LCX-130:.0f},{LCY-75:.0f} L{LCX+130:.0f},{LCY-75:.0f} Z" fill="#ffe566" fill-opacity=".14"/><path d="M{ringx:.0f},{ringy:.0f} L{LCX-130:.0f},{LCY-75:.0f}" stroke="#ffe566" stroke-width="4" stroke-dasharray="3 9" stroke-linecap="round"/><path d="M{ringx:.0f},{ringy:.0f} L{LCX+130:.0f},{LCY-75:.0f}" stroke="#ffe566" stroke-width="4" stroke-dasharray="3 9" stroke-linecap="round"/><circle cx="{ringx:.0f}" cy="{ringy:.0f}" r="15" fill="none" stroke="#ffe566" stroke-width="6"/><circle cx="{ringx:.0f}" cy="{ringy:.0f}" r="5" fill="#ffffff"/>'
lens=f'<clipPath id="lc"><circle cx="{LCX}" cy="{LCY}" r="{LR}"/></clipPath>'
lens+=f'<line x1="{LCX-LR*.7:.0f}" y1="{LCY+LR*.7:.0f}" x2="{LCX-LR*1.28:.0f}" y2="{LCY+LR*1.28:.0f}" stroke="#0b3d1f" stroke-width="40" stroke-linecap="round"/><line x1="{LCX-LR*.7:.0f}" y1="{LCY+LR*.7:.0f}" x2="{LCX-LR*1.28:.0f}" y2="{LCY+LR*1.28:.0f}" stroke="#ffe566" stroke-width="26" stroke-linecap="round"/>'
lens+=f'<g filter="url(#sh)"><circle cx="{LCX}" cy="{LCY}" r="{LR+8}" fill="#0b3d1f"/></g><g clip-path="url(#lc)"><rect x="{LCX-LR}" y="{LCY-LR}" width="{2*LR}" height="{2*LR}" fill="#1c9a4c"/><path d="{plp(HI_NV,True)}" fill="#ffe566" fill-opacity=".55"/>'
lens+=''.join(f'<path d="{plp(l)}" fill="none" stroke="#0b3d1f" stroke-opacity=".8" stroke-width="3.5" stroke-linejoin="round"/>' for l in ST)
nx_,ny_=LCX,LCY-70
lens+=f'<text x="{nx_:.0f}" y="{ny_:.0f}" {F} font-size="40" fill="#06201c" text-anchor="middle" letter-spacing="2">NEVADA</text></g>'
lens+=f'<circle cx="{LCX}" cy="{LCY}" r="{LR+4}" fill="none" stroke="#ffe566" stroke-width="12"/><circle cx="{LCX}" cy="{LCY}" r="{LR-4}" fill="none" stroke="#ffffff" stroke-opacity=".6" stroke-width="3"/>'
tx,ty=PL(-114.98,36.03)
lens+=f'<circle cx="{tx:.0f}" cy="{ty:.0f}" r="7" fill="#ffffff" stroke="#0b3d1f" stroke-width="3"/>'
lens+=disc(LCX-52,LCY+98,30,1,True,(tx,ty))+disc(LCX+52,LCY+98,30,2,False,(tx,ty))
pins=cone+lens+disc(306,562,32,3,False,(cx,cy))
def row(n,y,name,sub='',star=False):
    return disc(498,y-14,32,n,star)+f'<text x="548" y="{y}" {F} font-size="38" fill="#f3e8cb" letter-spacing="1">{name}</text>'+(f'<text x="548" y="{y+32}" {F} font-size="24" fill="#ffe566" letter-spacing="1">{sub}</text>' if sub else '')
leg=row(1,905,'BOULDER HIGHWAY','HENDERSON · THE ORIGINAL SINCE 1983',True)+row(2,1005,'WATER STREET','HENDERSON · A FEW MILES AWAY')+row(3,1105,'CEDAR CITY','UTAH · OUR NEWEST')
from states import *
def pth(pts,close=False):
    q=[P(a,b) for a,b in pts]
    return 'M'+' L'.join('%.1f,%.1f'%t for t in q)+(' Z' if close else '')
HI_CA=[(-130,42.0),(-120.0,42.0),(-120.0,39.0),(-114.63,35.0),(-114.57,34.0),(-114.72,32.72),(-130,32.72)]
layer='<g clip-path="url(#us)">'
layer+=f'<path d="{pth(HI_CA,True)}" fill="#ffe566" fill-opacity=".22"/><path d="{pth(HI_NV,True)}" fill="#ffe566" fill-opacity=".55"/><path d="{pth(HI_UT,True)}" fill="#ffe566" fill-opacity=".55"/>'
layer+=''.join(f'<path d="{pth(l)}" fill="none" stroke="#0b3d1f" stroke-opacity=".8" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round"/>' for l in ST)
layer+='</g>'
# big WEST watermark in the green territory, then state names
LAB=[('WA',-120.5,47.4,30),('OR',-120.6,44.0,30),('CA',-119.9,37.0,40),('NV',-117.6,40.7,40),('UT',-111.5,41.2,40),('ID',-114.6,44.2,30),('MT',-109.6,47.0,30),('WY',-107.5,43.0,30),('CO',-105.5,39.0,30),('AZ',-110.8,35.4,34),('NM',-106.1,34.4,30),('ND',-100.5,47.4,30),('SD',-100.2,44.4,30),('NE',-99.8,41.5,30),('KS',-98.4,38.5,30),('OK',-97.5,35.5,30),('TX',-99.3,31.3,36),('IA',-95.0,42.1,28),('MO',-94.7,38.3,28),('AR',-94.2,34.8,28),('LA',-94.3,31.2,28)]
for t,lo,la,fs in LAB:
    x,y=P(lo,la)
    hl=t in ('CA','NV','UT')
    layer+=f'<text x="{x:.0f}" y="{y+fs*.35:.0f}" font-family="Lato,system-ui,sans-serif" font-weight="900" font-size="{fs}" fill="{"#06201c" if hl else "#0b3d1f"}" fill-opacity="{1 if hl else .78}" text-anchor="middle" letter-spacing="1">{t}</text>'
# river label box on the east side with a bold arrow pointing at the river
bx,by=742,548
layer+=f'<rect x="{bx}" y="{by}" width="236" height="84" rx="12" fill="#0b3d1f" stroke="#e2f0e6" stroke-width="3"/>'
ay=by+42
layer+=f'<text x="{bx+118}" y="{by+36}" font-family="Lato,system-ui,sans-serif" font-weight="900" font-size="32" fill="#e2f0e6" text-anchor="middle" letter-spacing="2">MISSISSIPPI</text><text x="{bx+118}" y="{by+70}" font-family="Lato,system-ui,sans-serif" font-weight="900" font-size="32" fill="#8fd0ff" text-anchor="middle" letter-spacing="4">RIVER</text>'
layer+=f'<path d="M{bx} {ay} L{bx-46} {ay}" stroke="#0b3d1f" stroke-width="14"/><path d="M{bx-44} {ay-30} L{bx-92} {ay} L{bx-44} {ay+30} Z" fill="#0b3d1f" stroke="#0b3d1f" stroke-width="4" stroke-linejoin="round"/>'
k2=s.index('<path d="M',s.index('filter="url(#glow)"')-700)
# find the glow river path start: last '<path d="M' before the glow filter use
gi=s.index('filter="url(#glow)"'); ps=s.rfind('<path d="M',0,gi)
d=s[:i]+pins+leg+wings+s[j:]
d=d[:ps]+layer+d[ps:] if False else d
base=s[:ps]+layer+s[ps:i]
d=base+pins+leg+wings+s[j:]
import re
d=re.sub(r'<text[^>]*font-size="26"[^>]*>(MISSISSIPPI|RIVER)</text>','',d)
d=d.replace('#4b4430','#e2f0e6').replace('stroke="#7fd0ff"','stroke="#6fc0ff"').replace('stroke="#2f9be0"','stroke="#1668d8"')
d=d.replace('BUFFALO WINGS SINCE 1983','WINGS SINCE 1983')
import re as _re
d=d.replace('>MORE WINGS THAN<','>WE SERVE MORE WINGS<').replace('>ANYONE WEST OF THE<','>THAN ANYONE ELSE WEST OF<')
d=_re.sub(r'(<text x="540" y=")300(" font-size=")118(" fill="url\(#gold\)" letter-spacing=")3(">)MISSISSIPPI(</text>)',r'\g<1>296\g<2>76\g<3>2\g<4>THE MISSISSIPPI RIVER\g<5>',d)
d=d.replace('font-size="64" fill="#f3e8cb"','font-size="60" fill="#f3e8cb"')
d=d.replace('viewBox="0 0 1080 1000" width="1080" height="1000"','viewBox="0 0 1080 1290" width="1080" height="1290"').replace('<rect width="1080" height="1000"','<rect width="1080" height="1290"').replace('<text x="540" y="966"','<text x="540" y="1246"')
d=d.replace('r="34" fill="#9cdca8"','r="0" fill="#9cdca8"')
open('optD.svg','w').write(d)
exec(open('themes.py').read().split("for k,t in T.items()")[0])
open('map-d.svg','w').write(recolor(d,T['c']))
