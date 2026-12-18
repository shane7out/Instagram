import base64,re
exec(open('map.py').read().split("W,H=1080,1000")[0])   # reuse data + b64 helpers (OUT, LAKE, RIV, b64)
W,H=1080,1000
S=20.4; K=0.79; OX,OY=70,330
def P(lon,lat): return (OX+(lon+125)*K*S, OY+(50-lat)*S)
def path(pts,close=True):
    d='M'+' L'.join('%.1f,%.1f'%P(a,b) for a,b in pts); return d+(' Z' if close else '')
riv=[(lo,la) for la,lo in RIV]
west=[(-95.2,49.6)]+riv+[(-89.15,23.5),(-130,23.5),(-130,50),(-95.2,50)]
px,py=P(-114.98,36.03)
FONT='font-family="Lato,system-ui,sans-serif" font-weight="900"'
def common_defs(extra=''):
    return f'''<defs>
<linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe566"/><stop offset="1" stop-color="#f3b800"/></linearGradient>
<clipPath id="west"><path d="{path(west)}"/></clipPath>
<clipPath id="us"><path d="{path(OUT)}"/></clipPath>
<filter id="glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="8" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="6" stdDeviation="7" flood-color="#000" flood-opacity=".5"/></filter>
<pattern id="dotsW" width="15" height="15" patternUnits="userSpaceOnUse"><circle cx="7.5" cy="7.5" r="4.6" fill="#ffd54a"/></pattern>
<pattern id="dotsE" width="15" height="15" patternUnits="userSpaceOnUse"><circle cx="7.5" cy="7.5" r="3.6" fill="#4f7f86" fill-opacity=".75"/></pattern>
{extra}</defs>'''
def callout(img,x,y,w,h,label,anchor=(px,py),lw=420):
    return f'''<line x1="{anchor[0]:.0f}" y1="{anchor[1]:.0f}" x2="{x+22}" y2="{y+h-10}" stroke="#ffe566" stroke-width="5" stroke-dasharray="3 9" stroke-linecap="round"/>
<g filter="url(#sh)"><rect x="{x-8}" y="{y-8}" width="{w+16}" height="{h+16+52}" rx="16" fill="#ffe566"/>
<clipPath id="cp"><rect x="{x}" y="{y}" width="{w}" height="{h}" rx="10"/></clipPath>
<image href="{img}" x="{x}" y="{y}" width="{w}" height="{h}" preserveAspectRatio="xMidYMid slice" clip-path="url(#cp)"/>
<text x="{x+w/2}" y="{y+h+36}" text-anchor="middle" {FONT} font-size="16" fill="#12301c" letter-spacing=".3">{label}</text></g>'''
def pin(r=34,ring='#ffe566',bgc='#0b3d1f'):
    return f'<g filter="url(#sh)"><circle cx="{px:.0f}" cy="{py:.0f}" r="{r}" fill="{bgc}" stroke="{ring}" stroke-width="5"/><image href="{b64("logo.png","image/png")}" x="{px-r*.8:.0f}" y="{py-r*.76:.0f}" width="{r*1.6:.0f}" height="{r*1.5:.0f}"/></g>'
def river(c1='#7fd0ff',c2='#2f9be0'):
    return f'<path d="{path(riv,False)}" fill="none" stroke="{c1}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" opacity=".55" filter="url(#glow)"/><path d="{path(riv,False)}" fill="none" stroke="{c2}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>'
def rivlabel(c='#f3e8cb'):
    x,y=P(-88.3,35.4);return f'<text x="{x:.0f}" y="{y:.0f}" {FONT} font-size="26" fill="{c}" letter-spacing="2">MISSISSIPPI</text><text x="{x:.0f}" y="{y+30:.0f}" {FONT} font-size="26" fill="{c}" letter-spacing="2">RIVER</text>'
FRONT=b64('loc-boulder.jpg','image/jpeg'); AI=b64('store-hero.jpg','image/jpeg'); WINGS=b64('real-wings-basket.jpg','image/jpeg')
def wingscirc(cx,cy,r):
    return f'<clipPath id="wc"><circle cx="{cx}" cy="{cy}" r="{r-6}"/></clipPath><g filter="url(#sh)"><circle cx="{cx}" cy="{cy}" r="{r}" fill="#ffe566"/><image href="{WINGS}" x="{cx-r}" y="{cy-r}" width="{2*r}" height="{2*r}" preserveAspectRatio="xMidYMid slice" clip-path="url(#wc)"/></g>'
def bg_dots(col='#9cdca8',op=.08): return f'<g opacity="{op}">'+''.join(f'<circle cx="{x}" cy="{y}" r="34" fill="{col}"/>' for x in range(60,1100,170) for y in range(40,1000,170))+'</g>'
# ---------- Option A: photo callout on the map
a=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">{common_defs('<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d4a27"/><stop offset="1" stop-color="#082d17"/></linearGradient>')}
<rect width="{W}" height="{H}" fill="url(#bg)"/>{bg_dots()}
<g {FONT} text-anchor="middle"><text x="540" y="108" font-size="64" fill="#f3e8cb" letter-spacing="2">MORE WINGS THAN</text><text x="540" y="190" font-size="64" fill="#f3e8cb" letter-spacing="2">ANYONE WEST OF THE</text><text x="540" y="300" font-size="118" fill="url(#gold)" letter-spacing="3">MISSISSIPPI</text></g>
<g filter="url(#sh)"><path d="{path(OUT)}" fill="#c9bf9f"/></g><path d="{path(OUT)}" fill="#c9bf9f" stroke="#e8ddb8" stroke-width="2"/><path d="{path(OUT)}" fill="#1c9a4c" clip-path="url(#west)"/><path d="{path(LAKE)}" fill="#0b3b20" stroke="#e8ddb8" stroke-width="1.5"/>
{river()}<g {FONT}>{rivlabel('#4b4430')}</g>
{callout(FRONT,292,470,290,162,"JOHNNY MAC'S · HENDERSON, NV")}{pin()}
{wingscirc(945,820,96)}
<text x="540" y="{H-34}" text-anchor="middle" {FONT} font-size="34" fill="#f3e8cb" letter-spacing="5">BUFFALO WINGS SINCE 1983</text></svg>'''
open('optA.svg','w').write(a)
# ---------- Option B: dotted night map with the storefront as the hero photo
b=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">{common_defs('<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1f2c"/><stop offset="1" stop-color="#050f16"/></linearGradient><linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset=".45" stop-color="#050f16" stop-opacity="0"/><stop offset="1" stop-color="#050f16"/></linearGradient><clipPath id="hero"><rect x="0" y="0" width="1080" height="360"/></clipPath>')}
<rect width="{W}" height="{H}" fill="url(#bg)"/>
<image href="{AI}" x="-20" y="-60" width="1120" height="556" preserveAspectRatio="xMidYMid slice" clip-path="url(#hero)"/><rect x="0" y="0" width="1080" height="360" fill="url(#fade)"/>
<g {FONT} text-anchor="middle"><text x="540" y="250" font-size="46" fill="#ffffff" letter-spacing="2" stroke="#050f16" stroke-width="9" paint-order="stroke">MORE WINGS THAN ANYONE WEST OF</text><text x="540" y="352" font-size="104" fill="url(#gold)" letter-spacing="3" stroke="#050f16" stroke-width="11" paint-order="stroke">THE MISSISSIPPI</text></g>
<path d="{path(OUT)}" fill="url(#dotsE)" transform="translate(0,95) scale(1)"/>
<g transform="translate(0,95)"><path d="{path(OUT)}" fill="url(#dotsW)" clip-path="url(#west)"/>
{river('#5fd4ff','#9be7ff')}<g {FONT}>{rivlabel('#bfe9f5')}</g>
<g filter="url(#sh)"><circle cx="{px:.0f}" cy="{py:.0f}" r="32" fill="#0b3d1f" stroke="#ffe566" stroke-width="5"/><image href="{b64('logo.png','image/png')}" x="{px-26:.0f}" y="{py-25:.0f}" width="52" height="49"/></g>
<g {FONT}><rect x="{px-80:.0f}" y="{py+44:.0f}" width="480" height="46" rx="10" fill="#0b3d1f" fill-opacity=".95" stroke="#ffe566" stroke-width="3"/><text x="{px+160:.0f}" y="{py+77:.0f}" font-size="25" fill="#f3e8cb" text-anchor="middle" letter-spacing="1">JOHNNY MAC'S · HENDERSON, NV</text></g></g>
{wingscirc(950,845,92)}
<text x="540" y="{H-34}" text-anchor="middle" {FONT} font-size="34" fill="#cfe9f0" letter-spacing="5">BUFFALO WINGS SINCE 1983</text></svg>'''
open('optB.svg','w').write(b)
# ---------- Option C: vintage Americana poster on cream
c=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">{common_defs('<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6ecd0"/><stop offset="1" stop-color="#e8d9ae"/></linearGradient><linearGradient id="gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#128a45"/><stop offset="1" stop-color="#0a5a2c"/></linearGradient>')}
<rect width="{W}" height="{H}" fill="url(#bg)"/>
<rect x="22" y="22" width="1036" height="956" rx="18" fill="none" stroke="#0f5d34" stroke-width="8"/><rect x="40" y="40" width="1000" height="920" rx="12" fill="none" stroke="#c9a227" stroke-width="3"/>
<g {FONT} text-anchor="middle"><text x="540" y="106" font-size="36" fill="#b3261e" letter-spacing="8">★ ★ ★  SINCE 1983  ★ ★ ★</text>
<text x="540" y="180" font-size="58" fill="#0f5d34" letter-spacing="2">MORE WINGS THAN</text><text x="540" y="246" font-size="58" fill="#0f5d34" letter-spacing="2">ANYONE WEST OF THE</text>
<text x="540" y="340" font-size="102" fill="#b3261e" letter-spacing="3" stroke="#f6ecd0" stroke-width="2">MISSISSIPPI</text></g>
<g transform="translate(0,52)"><g filter="url(#sh)"><path d="{path(OUT)}" fill="#d9c48a"/></g><path d="{path(OUT)}" fill="#d9c48a" stroke="#8a6d1f" stroke-width="2"/><path d="{path(OUT)}" fill="url(#gr)" clip-path="url(#west)"/><path d="{path(LAKE)}" fill="#f0e3bd" stroke="#8a6d1f" stroke-width="1.5"/>
<path d="{path(riv,False)}" fill="none" stroke="#1d6fb8" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
<g {FONT}>{rivlabel('#5a4a1c')}</g></g>
<g transform="translate(0,52)"><g transform="rotate(-4 450 560)"><g filter="url(#sh)"><rect x="296" y="450" width="290" height="236" rx="6" fill="#fffdf4" stroke="#b9a66a" stroke-width="2"/></g><clipPath id="pol"><rect x="309" y="463" width="264" height="150"/></clipPath><image href="{FRONT}" x="309" y="463" width="264" height="150" preserveAspectRatio="xMidYMid slice" clip-path="url(#pol)"/><text x="441" y="656" text-anchor="middle" {FONT} font-size="16" fill="#12301c" letter-spacing=".3">JOHNNY MAC'S · HENDERSON, NV</text></g>
<g filter="url(#sh)"><circle cx="{px:.0f}" cy="{py:.0f}" r="34" fill="#0b3d1f" stroke="#c9a227" stroke-width="5"/><image href="{b64('logo.png','image/png')}" x="{px-27:.0f}" y="{py-26:.0f}" width="54" height="51"/></g></g>
{wingscirc(948,848,86)}
<text x="540" y="{H-62}" text-anchor="middle" {FONT} font-size="34" fill="#0f5d34" letter-spacing="5">FAMOUS BUFFALO WINGS</text></svg>'''
open('optC.svg','w').write(c)
print('ok')
