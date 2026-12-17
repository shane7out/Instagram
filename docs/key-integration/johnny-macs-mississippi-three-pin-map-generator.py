# Johnny Mac's "three locations" map card (mint). Run in a folder that has map.py, themes.py and optA.svg (from johnny-macs-mississippi-options-generator.py).
s=open('optA.svg').read()
i=s.index('<line x1=');k=s.index('<clipPath id="wc">');j=s.index('<text x="540" y="966"')
wings=s[k:j].replace('cy="820"','cy="920"').replace('y="724"','y="824"')
OX,OY,K,S=60,330,.79,20.4
P=lambda lo,la:(OX+(lo+125)*K*S,OY+(50-la)*S)
F='font-family="Lato,system-ui,sans-serif" font-weight="900"'
def pin(label,x,y,r,fs):
    h=r*2.3
    return f'<g filter="url(#sh)"><path d="M{x:.0f},{y:.0f} C{x-r*1.2:.0f},{y-h*.55:.0f} {x-r:.0f},{y-h:.0f} {x:.0f},{y-h:.0f} C{x+r:.0f},{y-h:.0f} {x+r*1.2:.0f},{y-h*.55:.0f} {x:.0f},{y:.0f} Z" fill="#ffe566" stroke="#0b3d1f" stroke-width="4"/><text x="{x:.0f}" y="{y-h*.52:.0f}" {F} font-size="{fs}" fill="#0b3d1f" text-anchor="middle">{label}</text></g>'
hx,hy=P(-115.0,36.04); cx,cy=P(-113.07,37.68)   # true positions: the two Henderson stores are ~2-3 miles apart = the same dot at this scale
pins=pin('3',cx+4,cy,21,24)+pin('1 · 2',hx,hy,25,22)
def row(n,y,name,sub=''):
    return f'<circle cx="104" cy="{y-10}" r="26" fill="#ffe566"/><text x="104" y="{y}" {F} font-size="30" fill="#0b3d1f" text-anchor="middle">{n}</text><text x="150" y="{y}" {F} font-size="34" fill="#f3e8cb" letter-spacing="1">{name}</text>'+(f'<text x="150" y="{y+30}" {F} font-size="23" fill="#ffe566" letter-spacing="1">{sub}</text>' if sub else '')
leg=row(1,925,'BOULDER HIGHWAY · HENDERSON','THE ORIGINAL SINCE 1983')+row(2,1010,'WATER STREET · HENDERSON','JUST A FEW MILES FROM THE ORIGINAL')+row(3,1095,'CEDAR CITY · UTAH','OUR NEWEST')
d=s[:i]+pins+leg+wings+s[j:]
d=d.replace('viewBox="0 0 1080 1000" width="1080" height="1000"','viewBox="0 0 1080 1230" width="1080" height="1230"').replace('<rect width="1080" height="1000"','<rect width="1080" height="1230"').replace('<text x="540" y="966"','<text x="540" y="1190"')
d=d.replace('r="34" fill="#9cdca8"','r="0" fill="#9cdca8"')
open('optD.svg','w').write(d)
exec(open('themes.py').read().split("for k,t in T.items()")[0])
open('map-d.svg','w').write(recolor(d,T['c']))
