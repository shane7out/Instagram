exec(open('ads.py').read())
def head3(y1,y2,y3,s1,s3,c1='#f3e8cb',c3='url(#gold)',font=LATO,ls=2,stroke=None):
    st=f' stroke="{stroke}" stroke-width="12" paint-order="stroke" stroke-linejoin="round"' if stroke else ''
    return (f'<g {font} text-anchor="middle" filter="url(#tsh)"><text x="540" y="{y1}" font-size="{s1}" fill="{c1}" letter-spacing="{ls}"{st}>{HEAD[0]}</text><text x="540" y="{y2}" font-size="{s1}" fill="{c1}" letter-spacing="{ls}"{st}>{HEAD[1]}</text>'
            f'<text x="540" y="{y3}" font-size="{s3}" fill="{c3}" letter-spacing="3"{st}>{HEAD[2]}</text></g>')
# ===== Concept 1: classic heritage
arch=f'M 130,1330 L 130,1070 A 410,230 0 0 1 950,1070 L 950,1330 Z'
b=f'''<rect width="{W}" height="{H}" fill="url(#bg1)"/>{pattern_dots('#9cdca8',.05,200,44)}
<rect x="34" y="34" width="1012" height="1852" rx="26" fill="none" stroke="#e7c14a" stroke-width="6"/><rect x="52" y="52" width="976" height="1816" rx="18" fill="none" stroke="#e7c14a" stroke-width="2" opacity=".7"/>
{bills(66,296)}{logo(540,342,100)}
<g {LATO} text-anchor="middle"><text x="900" y="336" font-size="25" fill="#e7c14a" letter-spacing="4">ESTABLISHED</text><text x="900" y="388" font-size="58" fill="#f3e8cb" letter-spacing="2">1983</text></g>
{head3(590,676,806,74,138)}
<clipPath id="arch1"><path d="{arch}"/></clipPath>

<image href="{G008}" x="130" y="836" width="820" height="494" preserveAspectRatio="xMidYMid slice" clip-path="url(#arch1)"/>
<path d="{arch}" fill="none" stroke="#e7c14a" stroke-width="8"/>
<g {LATO} text-anchor="middle"><path d="M 90,1388 L 990,1388 L 1030,1428 L 990,1468 L 90,1468 L 50,1428 Z" fill="#e7c14a"/><text x="540" y="1442" font-size="35" fill="#0b3d1f" letter-spacing="1.5">OVER 43 YEARS OF GREAT FOOD &amp; WINGS</text>
<text x="540" y="1526" font-size="27" fill="#f3e8cb" letter-spacing="7">BUFFALO WINGS SINCE 1983</text></g>
<g>{locs_block(1584,'#f3e8cb','#e7c14a')}</g>'''
open('c1.svg','w').write(svg(b,'<radialGradient id="bg1" cx=".5" cy=".38" r=".9"><stop offset="0" stop-color="#14612f"/><stop offset="1" stop-color="#06210f"/></radialGradient>'))
# ===== Concept 2: take over
b=f'''<rect width="{W}" height="{H}" fill="#050505"/>
<radialGradient id="fire" cx=".5" cy="1" r=".9"><stop offset="0" stop-color="#e2461a" stop-opacity=".95"/><stop offset=".55" stop-color="#8a1a0a" stop-opacity=".55"/><stop offset="1" stop-color="#050505" stop-opacity="0"/></radialGradient>
<rect y="760" width="{W}" height="1160" fill="url(#fire)"/>
<image href="{G008}" x="-170" y="0" width="1420" height="1065" preserveAspectRatio="xMidYMid slice" style="filter:saturate(1.3) contrast(1.12)"/>
<rect width="{W}" height="1080" fill="url(#shade2)"/>
{bills(822,262)}<g filter="url(#sh)">{logo(540,330,92)}</g>
{head3(1130,1230,1388,84,146,'#ffffff','url(#gold)',LATO,2,'#050505')}
<g {LATO} text-anchor="middle"><rect x="90" y="1452" width="900" height="76" rx="14" fill="#e2461a"/><text x="540" y="1503" font-size="34" fill="#fff" letter-spacing="1.5">OVER 43 YEARS OF GREAT FOOD &amp; WINGS</text><text x="540" y="1580" font-size="26" fill="#f6c52a" letter-spacing="7">BUFFALO WINGS SINCE 1983 · EST. 1983</text></g>
<g>{locs_block(1636,'#ffffff','#f6c52a','','cols')}</g>'''
open('c2.svg','w').write(svg(b,'<linearGradient id="shade2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050505" stop-opacity=".35"/><stop offset=".5" stop-color="#050505" stop-opacity="0"/><stop offset=".85" stop-color="#050505" stop-opacity=".85"/><stop offset="1" stop-color="#050505"/></linearGradient>'))
print('ok')
