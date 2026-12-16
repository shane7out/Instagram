import base64
IMG='/home/user/Instagram/sites/key-technologies/johnny-macs-demo/img/'
def b64(f,mime): return 'data:%s;base64,%s'%(mime,base64.b64encode(open(IMG+f,'rb').read()).decode())
W,H=1080,640
svg=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">
<defs>
<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0d4a27"/><stop offset="1" stop-color="#072915"/></linearGradient>
<linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe566"/><stop offset="1" stop-color="#f3b800"/></linearGradient>
<clipPath id="ph"><rect x="600" y="70" width="420" height="500" rx="34"/></clipPath>
<filter id="sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="8" stdDeviation="9" flood-color="#000" flood-opacity=".55"/></filter>
</defs>
<rect width="{W}" height="{H}" fill="url(#bg)"/>
<g opacity=".07">'''+''.join(f'<circle cx="{x}" cy="{y}" r="30" fill="#9cdca8"/>' for x in range(40,1100,150) for y in range(30,660,150))+f'''</g>
<g filter="url(#sh)"><rect x="592" y="62" width="436" height="516" rx="40" fill="#ffe566"/></g>
<image href="{b64('garlicbread.jpg','image/jpeg')}" x="560" y="40" width="520" height="560" preserveAspectRatio="xMidYMid slice" clip-path="url(#ph)"/>
<g font-family="Lato,system-ui,sans-serif" font-weight="900" text-anchor="start">
<text x="56" y="130" font-size="34" fill="#f3e8cb" letter-spacing="3">JOIN JOHNNY MAC'S</text>
<text x="56" y="240" font-size="124" fill="url(#gold)" letter-spacing="1">FREE</text>
<text x="56" y="352" font-size="86" fill="url(#gold)" letter-spacing="0">APPETIZER</text>
<text x="56" y="430" font-size="38" fill="#f3e8cb">Your pick of 17. On us.</text>
<rect x="56" y="480" width="440" height="90" rx="14" fill="#ffe566"/>
<text x="276" y="538" font-size="34" fill="#12301c" text-anchor="middle" letter-spacing="2">TAP TO PICK YOURS</text>
</g>
</svg>'''
open('promo.svg','w').write(svg)
