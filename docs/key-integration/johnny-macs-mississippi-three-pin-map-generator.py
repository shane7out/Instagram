# Johnny Mac's "three locations" map card (mint). Run in a folder that has map.py, themes.py and optA.svg (from johnny-macs-mississippi-options-generator.py).
s=open('optA.svg').read()
i=s.index('<line x1=');k=s.index('<clipPath id="wc">');j=s.index('<text x="540" y="966"')
import base64
IMG='/home/user/Instagram/sites/key-technologies/johnny-macs-demo/img/'
b64=lambda f:'data:image/jpeg;base64,'+base64.b64encode(open(IMG+f,'rb').read()).decode()
wings=f'<clipPath id="wr"><rect x="796" y="884" width="244" height="190" rx="16"/></clipPath><g filter="url(#sh)"><rect x="790" y="878" width="256" height="202" rx="20" fill="#ffe566"/><image href="{b64("real-wings-basket.jpg")}" x="796" y="884" width="244" height="190" preserveAspectRatio="xMidYMid slice" clip-path="url(#wr)"/></g>'
OX,OY,K,S=60,330,.79,20.4
P=lambda lo,la:(OX+(lo+125)*K*S,OY+(50-la)*S)
F='font-family="Lato,system-ui,sans-serif" font-weight="900"'
def pin(label,x,y,r,fs):
    h=r*2.3
    return f'<g filter="url(#sh)"><path d="M{x:.0f},{y:.0f} C{x-r*1.2:.0f},{y-h*.55:.0f} {x-r:.0f},{y-h:.0f} {x:.0f},{y-h:.0f} C{x+r:.0f},{y-h:.0f} {x+r*1.2:.0f},{y-h*.55:.0f} {x:.0f},{y:.0f} Z" fill="#ffe566" stroke="#0b3d1f" stroke-width="4"/><text x="{x:.0f}" y="{y-h*.52:.0f}" {F} font-size="{fs}" fill="#0b3d1f" text-anchor="middle">{label}</text></g>'
hx,hy=P(-115.0,36.04); cx,cy=P(-113.07,37.68)   # true positions: the two Henderson stores are ~2-3 miles apart = the same dot at this scale
exec(open('states.py').read())
pins=pin('3',cx+4,cy,21,24)+pin('1 · 2',hx,hy,25,22)
def row(n,y,name,sub=''):
    return f'<circle cx="104" cy="{y-10}" r="26" fill="#ffe566"/><text x="104" y="{y}" {F} font-size="30" fill="#0b3d1f" text-anchor="middle">{n}</text><text x="150" y="{y}" {F} font-size="34" fill="#f3e8cb" letter-spacing="1">{name}</text>'+(f'<text x="150" y="{y+30}" {F} font-size="23" fill="#ffe566" letter-spacing="1">{sub}</text>' if sub else '')
leg=row(1,925,'BOULDER HIGHWAY · HENDERSON','THE ORIGINAL SINCE 1983')+row(2,1010,'WATER STREET · HENDERSON','JUST A FEW MILES FROM THE ORIGINAL')+row(3,1095,'CEDAR CITY · UTAH','OUR NEWEST')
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
LAB=[('WA',-120.5,47.4,26),('OR',-120.6,44.0,26),('CA',-119.9,37.0,34),('NV',-117.6,40.7,34),('UT',-110.0,40.4,34),('ID',-114.6,44.2,26),('MT',-109.6,47.0,26),('WY',-107.5,43.0,26),('CO',-105.5,39.0,26),('AZ',-111.7,34.3,30),('NM',-106.1,34.4,26),('ND',-100.5,47.4,26),('SD',-100.2,44.4,26),('NE',-99.8,41.5,26),('KS',-98.4,38.5,26),('OK',-97.5,35.5,26),('TX',-99.3,31.3,30),('IA',-93.4,42.1,24),('MO',-92.5,38.4,24),('AR',-92.4,34.8,24),('LA',-93.5,31.1,24)]
for t,lo,la,fs in LAB:
    x,y=P(lo,la)
    hl=t in ('CA','NV','UT')
    layer+=f'<text x="{x:.0f}" y="{y+fs*.35:.0f}" font-family="Lato,system-ui,sans-serif" font-weight="900" font-size="{fs}" fill="{"#06201c" if hl else "#0b3d1f"}" fill-opacity="{1 if hl else .78}" text-anchor="middle" letter-spacing="1">{t}</text>'
# river label box on the east side with a bold arrow pointing at the river
bx,by=700,548
layer+=f'<rect x="{bx}" y="{by}" width="236" height="84" rx="12" fill="#0b3d1f" stroke="#ffe566" stroke-width="3.5"/>'
ay=by+42
layer+=f'<text x="{bx+118}" y="{by+36}" font-family="Lato,system-ui,sans-serif" font-weight="900" font-size="32" fill="#e2f0e6" text-anchor="middle" letter-spacing="2">MISSISSIPPI</text><text x="{bx+118}" y="{by+70}" font-family="Lato,system-ui,sans-serif" font-weight="900" font-size="32" fill="#ffe566" text-anchor="middle" letter-spacing="4">RIVER</text>'
layer+=f'<path d="M{bx} {ay} L{bx-50} {ay}" stroke="#ffe566" stroke-width="12" stroke-linecap="round"/><path d="M{bx-44} {ay-24} L{bx-86} {ay} L{bx-44} {ay+24} Z" fill="#ffe566" stroke="#ffe566" stroke-width="4" stroke-linejoin="round"/>'
k2=s.index('<path d="M',s.index('filter="url(#glow)"')-700)
# find the glow river path start: last '<path d="M' before the glow filter use
gi=s.index('filter="url(#glow)"'); ps=s.rfind('<path d="M',0,gi)
d=s[:i]+pins+leg+wings+s[j:]
d=d[:ps]+layer+d[ps:] if False else d
base=s[:ps]+layer+s[ps:i]
d=base+pins+leg+wings+s[j:]
import re
d=re.sub(r'<text[^>]*font-size="26"[^>]*>(MISSISSIPPI|RIVER)</text>','',d)
d=d.replace('#4b4430','#e2f0e6').replace('stroke="#7fd0ff"','stroke="#ffffff"').replace('stroke="#2f9be0"','stroke="#bfeaff"')
d=d.replace('viewBox="0 0 1080 1000" width="1080" height="1000"','viewBox="0 0 1080 1230" width="1080" height="1230"').replace('<rect width="1080" height="1000"','<rect width="1080" height="1230"').replace('<text x="540" y="966"','<text x="540" y="1190"')
d=d.replace('r="34" fill="#9cdca8"','r="0" fill="#9cdca8"')
open('optD.svg','w').write(d)
exec(open('themes.py').read().split("for k,t in T.items()")[0])
open('map-d.svg','w').write(recolor(d,T['c']))
