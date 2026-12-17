import base64
IMG='/home/user/Instagram/sites/key-technologies/johnny-macs-demo/img/'
def b64(f,mime): return 'data:%s;base64,%s'%(mime,base64.b64encode(open(IMG+f,'rb').read()).decode())
OUT=[(-124.7,48.4),(-123.2,48.2),(-122.75,49.0),(-95.15,49.0),(-95.15,49.38),(-94.6,48.7),(-93.0,48.6),(-91.4,48.07),(-89.6,48.0),(-90.6,47.5),(-92.1,46.75),(-90.8,46.9),(-88.4,47.4),(-87.8,47.45),(-85.0,46.75),(-84.35,46.5),(-84.1,45.97),(-83.4,45.2),(-83.9,43.7),(-82.5,43.0),(-83.05,42.3),(-83.5,41.7),(-81.7,41.5),(-80.1,42.15),(-78.9,42.9),(-79.0,43.25),(-77.6,43.3),(-76.5,43.45),(-75.0,44.9),(-71.5,45.0),(-70.8,45.4),(-70.0,46.7),(-69.2,47.45),(-68.3,47.35),(-67.8,47.07),(-67.8,45.7),(-67.4,45.15),(-67.0,44.8),(-68.2,44.3),(-70.2,43.65),(-70.6,42.65),(-70.0,42.05),(-70.0,41.65),(-71.4,41.4),(-73.7,40.9),(-74.0,40.4),(-74.9,38.95),(-75.1,38.4),(-75.9,37.1),(-76.0,36.9),(-75.5,35.2),(-76.5,34.6),(-77.9,33.9),(-79.9,32.7),(-81.0,32.0),(-81.4,30.3),(-80.55,28.45),(-80.1,25.8),(-81.1,25.15),(-81.8,26.1),(-82.8,27.8),(-83.0,29.1),(-84.0,30.1),(-85.0,29.7),(-87.2,30.35),(-88.0,30.25),(-89.2,29.0),(-90.5,29.1),(-92.0,29.6),(-94.8,29.3),(-97.2,27.8),(-97.15,25.95),(-99.1,26.4),(-99.5,27.5),(-100.5,28.7),(-101.0,29.35),(-102.4,29.8),(-103.1,29.0),(-104.5,29.7),(-106.5,31.75),(-108.2,31.78),(-108.2,31.33),(-111.07,31.33),(-114.8,32.5),(-117.1,32.53),(-118.4,33.75),(-120.5,34.45),(-121.9,36.3),(-122.5,37.8),(-123.0,38.0),(-124.4,40.45),(-124.55,42.85),(-124.0,46.25)]
LAKE=[(-84.75,45.8),(-86.4,45.85),(-87.5,45.3),(-88.0,44.55),(-87.6,43.8),(-87.85,43.0),(-87.6,41.85),(-87.0,41.65),(-86.4,42.1),(-86.3,43.2),(-86.5,44.0),(-85.7,44.9),(-85.0,45.55)]
RIV=[(47.24, -95.2), (47.47, -94.88), (47.55, -94.1), (47.24, -93.53), (46.85, -93.65), (46.53, -93.71), (46.35, -94.2), (46.0, -94.36), (45.8, -94.3), (45.56, -94.16), (45.3, -93.57), (45.1, -93.38), (44.98, -93.27), (44.94, -93.09), (44.76, -93.0), (44.74, -92.85), (44.57, -92.53), (44.45, -92.27), (44.38, -92.03), (44.2, -91.85), (44.05, -91.64), (43.8, -91.25), (43.5, -91.22), (43.05, -91.15), (42.7, -90.7), (42.5, -90.66), (42.2, -90.35), (41.84, -90.19), (41.55, -90.4), (41.52, -90.58), (41.42, -91.05), (41.2, -91.35), (40.81, -91.1), (40.6, -91.4), (40.4, -91.41), (39.95, -91.5), (39.71, -91.36), (39.44, -91.05), (39.05, -90.7), (38.89, -90.18), (38.63, -90.18), (38.3, -90.35), (37.98, -90.04), (37.6, -89.6), (37.3, -89.52), (37.0, -89.17), (36.8, -89.45), (36.59, -89.53), (36.19, -89.66), (35.85, -89.95), (35.15, -90.05), (34.8, -90.35), (34.53, -90.59), (34.0, -91.0), (33.4, -91.06), (33.0, -91.15), (32.6, -91.2), (32.35, -90.9), (31.95, -91.2), (31.56, -91.4), (31.0, -91.6), (30.6, -91.5), (30.45, -91.19), (30.2, -90.95), (30.0, -90.7), (29.95, -90.07), (29.6, -89.7), (29.3, -89.35), (29.0, -89.15)]
W,H=1080,1000
S=20.4; K=0.79
OX,OY=60,330
def P(lon,lat): return (OX+(lon+125)*K*S, OY+(50-lat)*S)
def path(pts,close=True): 
    d='M'+' L'.join('%.1f,%.1f'%P(a,b) for a,b in pts); return d+(' Z' if close else '')
riv=[(lo,la) for la,lo in RIV]
west=[(-95.2,49.6)]+riv+[(-89.15,23.5),(-130,23.5),(-130,50),(-95.2,50)]
px,py=P(-114.98,36.03)
svg=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">
<defs>
<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d4a27"/><stop offset="1" stop-color="#082d17"/></linearGradient>
<linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe566"/><stop offset="1" stop-color="#f3b800"/></linearGradient>
<clipPath id="west"><path d="{path(west)}"/></clipPath>
<clipPath id="us"><path d="{path(OUT)}"/></clipPath>
<clipPath id="circ"><circle cx="945" cy="815" r="92"/></clipPath>
<filter id="glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="7" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="6" stdDeviation="7" flood-color="#000" flood-opacity=".5"/></filter>
</defs>
<rect width="{W}" height="{H}" fill="url(#bg)"/>
<g opacity=".08">'''+''.join(f'<circle cx="{x}" cy="{y}" r="34" fill="#9cdca8"/>' for x in range(60,1100,170) for y in range(40,1000,170))+f'''</g>
<g font-family="Lato,system-ui,sans-serif" font-weight="900" text-anchor="middle">
<text x="540" y="108" font-size="64" fill="#f3e8cb" letter-spacing="2">MORE WINGS THAN</text>
<text x="540" y="190" font-size="64" fill="#f3e8cb" letter-spacing="2">ANYONE WEST OF THE</text>
<text x="540" y="300" font-size="118" fill="url(#gold)" letter-spacing="3">MISSISSIPPI</text>
</g>
<g filter="url(#sh)"><path d="{path(OUT)}" fill="#c9bf9f"/></g>
<path d="{path(OUT)}" fill="#c9bf9f" stroke="#e8ddb8" stroke-width="2"/>
<path d="{path(OUT)}" fill="#1c9a4c" clip-path="url(#west)"/>
<path d="{path(LAKE,True)}" fill="#0b3b20" stroke="#e8ddb8" stroke-width="1.5"/>
<path d="{path(riv,False)}" fill="none" stroke="#7fd0ff" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" opacity=".55" filter="url(#glow)"/>
<path d="{path(riv,False)}" fill="none" stroke="#2f9be0" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
<g font-family="Lato,system-ui,sans-serif" font-weight="900">
<text x="{P(-89.6,40.5)[0]:.0f}" y="{P(-89.6,40.5)[1]:.0f}" font-size="27" fill="#0b3d6b" letter-spacing="2" text-anchor="start" transform="rotate(-72 {P(-88.6,40.5)[0]:.0f} {P(-88.6,40.5)[1]:.0f})"></text>
<text x="{P(-88.3,35.4)[0]:.0f}" y="{P(-88.3,35.4)[1]:.0f}" font-size="26" fill="#f3e8cb" letter-spacing="2" text-anchor="start">MISSISSIPPI</text>
<text x="{P(-88.3,35.4)[0]:.0f}" y="{P(-88.3,35.4)[1]+30:.0f}" font-size="26" fill="#f3e8cb" letter-spacing="2" text-anchor="start">RIVER</text>
<text x="{P(-120.5,43.5)[0]:.0f}" y="{P(-120.5,43.5)[1]:.0f}" font-size="34" fill="#f3fff3" letter-spacing="2" text-anchor="middle" opacity=".95">WEST</text>
</g>
<g filter="url(#sh)"><circle cx="{px:.0f}" cy="{py:.0f}" r="34" fill="#0b3d1f" stroke="#ffe566" stroke-width="5"/><image href="{b64('logo.png','image/png')}" x="{px-27:.0f}" y="{py-26:.0f}" width="54" height="51"/></g>
<g font-family="Lato,system-ui,sans-serif" font-weight="900" text-anchor="start"><rect x="{px-70:.0f}" y="{py+46:.0f}" width="470" height="46" rx="10" fill="#0b3d1f" fill-opacity=".92" stroke="#ffe566" stroke-width="3"/><text x="{px+165:.0f}" y="{py+78:.0f}" font-size="25" fill="#f3e8cb" text-anchor="middle" letter-spacing="1">JOHNNY MAC'S · HENDERSON, NV</text></g>
<g filter="url(#sh)"><circle cx="945" cy="815" r="98" fill="#ffe566"/><image href="{b64('real-wings-orange.jpg','image/jpeg')}" x="845" y="715" width="200" height="200" preserveAspectRatio="xMidYMid slice" clip-path="url(#circ)"/></g>
<text x="540" y="{H-34}" text-anchor="middle" font-family="Lato,system-ui,sans-serif" font-weight="900" font-size="34" fill="#f3e8cb" letter-spacing="5">BUFFALO WINGS SINCE 1983</text>
</svg>'''
open('mississippi.svg','w').write(svg)
print(len(svg))
