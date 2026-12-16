exec(open('build.py').read())
M=Proj(70,720,20.4)
riv=[(lo,la) for la,lo in RIV]
west=[(-95.2,49.6)]+riv+[(-89.15,23.5),(-130,23.5),(-130,50),(-95.2,50)]
ix,iy,iw,ih=60,1362,480,300
IP=Proj(ix,iy,68.4,-118.3,39.2)
def clipped(pts): return IP.path(pts)
hx,hy=IP(-114.98,36.03); cx_,cy_=IP(-113.0619,37.6775)
mh=M(-114.98,36.03); mc=M(-113.06,37.68)
def numpin(x,y,n,col,rot=0):
    return f'<g transform="translate({x:.1f},{y:.1f}) rotate({rot}) scale(.62)" filter="url(#sh)"><path d="M0,0 C-22,-34 -26,-44 -26,-54 A26,26 0 1 1 26,-54 C26,-44 22,-34 0,0 Z" fill="{col}" stroke="#fff" stroke-width="5"/><text x="0" y="-44" text-anchor="middle" {LATO} font-size="32" fill="#fff">{n}</text></g>'
legend=''
rows=[('1','#e0392b','HENDERSON, NV','Boulder Highway','842 S Boulder Hwy'),('2','#f0a000','HENDERSON, NV','Water Street','117 S Water Street'),('3','#2f9be0','CEDAR CITY, UT','Cedar City','2605 N Main St #130')]
for i,(n,col,c,nm,ad) in enumerate(rows):
    yy=1408+i*98
    legend+=f'<circle cx="590" cy="{yy-6}" r="27" fill="{col}" stroke="#fff" stroke-width="4"/><text x="590" y="{yy+5}" text-anchor="middle" {LATO} font-size="31" fill="#fff">{n}</text><text x="636" y="{yy-18}" {LATO} font-size="27" fill="#ffd54a" letter-spacing="1">{c}</text><text x="636" y="{yy+8}" {LATO} font-size="24" fill="#f3e8cb">{nm}</text><text x="636" y="{yy+34}" font-family="Lato,system-ui,sans-serif" font-weight="700" font-size="23" fill="#f3e8cb" opacity=".92">{ad}</text>'
b3=f'''<rect width="{W}" height="{H}" fill="url(#bg3)"/>{pattern_dots('#9cdca8',.05,200,44)}
{bills(822,262)}{logo(540,338,92)}
<g {LATO}><text x="70" y="318" font-size="24" fill="#e7c14a" letter-spacing="4">ESTABLISHED</text><text x="70" y="372" font-size="54" fill="#f3e8cb" letter-spacing="2">1983</text></g>
{head3(526,590,700,62,134)}
<g filter="url(#sh)"><path d="{M.path(OUT)}" fill="#c9bf9f"/></g><path d="{M.path(OUT)}" fill="#c9bf9f" stroke="#e8ddb8" stroke-width="2"/>
<clipPath id="west3"><path d="{M.path(west)}"/></clipPath><path d="{M.path(OUT)}" fill="#1c9a4c" clip-path="url(#west3)"/><path d="{M.path(LAKE)}" fill="#0b3b20" stroke="#e8ddb8" stroke-width="1.5"/>
<path d="{M.path(riv,False)}" fill="none" stroke="#7fd0ff" stroke-width="20" stroke-linecap="round" stroke-linejoin="round" opacity=".55" filter="url(#glow)"/><path d="{M.path(riv,False)}" fill="none" stroke="#2f9be0" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
<g {LATO}><text x="{M(-88.5,35.8)[0]:.0f}" y="{M(-88.5,35.8)[1]:.0f}" font-size="26" fill="#4b4430" letter-spacing="2">MISSISSIPPI</text><text x="{M(-88.5,35.8)[0]:.0f}" y="{M(-88.5,35.8)[1]+30:.0f}" font-size="26" fill="#4b4430" letter-spacing="2">RIVER</text><text x="{M(-121.5,45)[0]:.0f}" y="{M(-121.5,45)[1]:.0f}" font-size="34" fill="#eaffea" letter-spacing="3">WEST</text></g>
<circle cx="{(mh[0]+mc[0])/2:.0f}" cy="{(mh[1]+mc[1])/2:.0f}" r="30" fill="none" stroke="#ffe566" stroke-width="5" stroke-dasharray="4 8" stroke-linecap="round"/>
<line x1="{(mh[0]+mc[0])/2-18:.0f}" y1="{(mh[1]+mc[1])/2+26:.0f}" x2="{ix+40}" y2="{iy-6}" stroke="#ffe566" stroke-width="4" stroke-dasharray="3 9" stroke-linecap="round"/><line x1="{(mh[0]+mc[0])/2+22:.0f}" y1="{(mh[1]+mc[1])/2+20:.0f}" x2="{ix+iw-30}" y2="{iy-6}" stroke="#ffe566" stroke-width="4" stroke-dasharray="3 9" stroke-linecap="round"/>
<g {LATO} text-anchor="middle"><rect x="90" y="1262" width="900" height="64" rx="12" fill="#e7c14a"/><text x="540" y="1306" font-size="32" fill="#0b3d1f" letter-spacing="1.5">OVER 43 YEARS OF GREAT FOOD &amp; WINGS</text></g>
<g filter="url(#sh)"><rect x="{ix-6}" y="{iy-6}" width="{iw+12}" height="{ih+12}" rx="18" fill="#e7c14a"/></g>
<clipPath id="insetc"><rect x="{ix}" y="{iy}" width="{iw}" height="{ih}" rx="12"/></clipPath>
<g clip-path="url(#insetc)"><rect x="{ix}" y="{iy}" width="{iw}" height="{ih}" fill="#c9bf9f"/>
<path d="{clipped(NV)}" fill="#1c9a4c" stroke="#f3e8cb" stroke-width="3"/><path d="{clipped(UT)}" fill="#4cb36a" stroke="#f3e8cb" stroke-width="3"/><path d="{clipped(AZ_TOP)}" fill="#bdb28e" stroke="#f3e8cb" stroke-width="3"/>
<g {LATO} font-size="26" fill="#f3fff3" letter-spacing="3" text-anchor="middle"><text x="{IP(-116.9,38.55)[0]:.0f}" y="{IP(-116.9,38.55)[1]:.0f}">NEVADA</text><text x="{IP(-111.6,38.5)[0]:.0f}" y="{IP(-111.6,38.5)[1]:.0f}">UTAH</text><text x="{IP(-112.2,35.5)[0]:.0f}" y="{IP(-112.2,35.5)[1]:.0f}" fill="#5a4a1c">ARIZONA</text></g>
{numpin(hx-17,hy,'1','#e0392b',0)}{numpin(hx+17,hy,'2','#f0a000',0)}{numpin(cx_,cy_,'3','#2f9be0',0)}</g>
{legend}
<g {LATO} text-anchor="middle"><text x="540" y="1716" font-size="26" fill="#f3e8cb" letter-spacing="7">BUFFALO WINGS SINCE 1983</text></g>'''
open('c3.svg','w').write(svg(b3,'<radialGradient id="bg3" cx=".5" cy=".3" r=".95"><stop offset="0" stop-color="#14612f"/><stop offset="1" stop-color="#06210f"/></radialGradient>'))
b4=f'''<rect width="{W}" height="{H}" fill="#f3e8cb"/>
<image href="{G026}" x="0" y="0" width="1080" height="720" preserveAspectRatio="xMidYMid slice" style="filter:saturate(1.25) contrast(1.08)"/>
<rect y="0" width="{W}" height="300" fill="url(#top4)"/>
<rect y="716" width="{W}" height="12" fill="#e7c14a"/>
{bills(110,262)}{logo(540,336,92)}
<g {LATO} text-anchor="middle"><text x="540" y="842" font-size="27" fill="#b3261e" letter-spacing="4">ESTABLISHED 1983  ·  BUFFALO WINGS SINCE 1983</text></g>
{head3(940,1022,1160,66,132,'#0f5d34','#c8321a',LATO,2)}
<g {LATO} text-anchor="middle"><rect x="90" y="1226" width="900" height="68" rx="12" fill="#0f5d34"/><text x="540" y="1272" font-size="32" fill="#f3e8cb" letter-spacing="1.5">OVER 43 YEARS OF GREAT FOOD &amp; WINGS</text></g>
<g><clipPath id="circ4"><circle cx="190" cy="1432" r="98"/></clipPath><circle cx="190" cy="1432" r="107" fill="#e7c14a"/><image href="{G008}" x="80" y="1322" width="220" height="220" preserveAspectRatio="xMidYMid slice" clip-path="url(#circ4)"/></g>
<g {LATO}><text x="330" y="1412" font-size="33" fill="#0f5d34" letter-spacing="1">CRISPY. SAUCY. FRESH CELERY.</text><text x="330" y="1458" font-size="33" fill="#0f5d34" letter-spacing="1">COOL RANCH ON THE SIDE.</text></g>
<g>{locs_block(1626,'#0f5d34','#b3261e','','cols')}</g>'''
open('c4.svg','w').write(svg(b4,'<linearGradient id="top4" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>'))
b5=f'''<rect width="{W}" height="{H}" fill="#070707"/><rect width="{W}" height="{H}" fill="url(#vig5)"/>
<rect x="46" y="46" width="988" height="1828" fill="none" stroke="#c9a227" stroke-width="2" opacity=".8"/>
{bills(822,262,190,84)}{logo(540,318,84)}
<g {INTER}><text x="80" y="300" font-size="22" fill="#c9a227" letter-spacing="6">EST.</text><text x="80" y="350" font-size="46" fill="#f3e8cb" letter-spacing="3">1983</text></g>
<g {INTER} filter="url(#tsh)"><text x="80" y="560" font-size="112" fill="#ffffff" letter-spacing="-2">MORE WINGS</text><text x="80" y="668" font-size="112" fill="#ffffff" letter-spacing="-2">THAN ANYONE</text><text x="80" y="776" font-size="112" fill="#ffffff" letter-spacing="-2">WEST OF THE</text><text x="80" y="912" font-size="126" fill="url(#gold)" letter-spacing="-2">MISSISSIPPI!</text></g>
<rect x="80" y="950" width="120" height="6" fill="#c9a227"/>
<clipPath id="strip5"><rect x="0" y="990" width="{W}" height="470"/></clipPath>
<image href="{G026}" x="-60" y="940" width="1200" height="640" preserveAspectRatio="xMidYMid slice" clip-path="url(#strip5)" style="filter:saturate(1.25) contrast(1.1)"/>
<rect x="0" y="990" width="{W}" height="470" fill="url(#side5)"/>
<line x1="0" y1="990" x2="{W}" y2="990" stroke="#c9a227" stroke-width="2"/><line x1="0" y1="1460" x2="{W}" y2="1460" stroke="#c9a227" stroke-width="2"/>
<g {INTER}><text x="80" y="1530" font-size="30" fill="#f3e8cb" letter-spacing="3">OVER 43 YEARS OF GREAT FOOD &amp; WINGS</text><text x="80" y="1572" font-family="Inter Display,Inter,system-ui,sans-serif" font-weight="700" font-size="22" fill="#c9a227" letter-spacing="8">BUFFALO WINGS SINCE 1983</text></g>
<g>{locs_block(1620,'#f3e8cb','#c9a227','','cols')}</g>'''
open('c5.svg','w').write(svg(b5,'<radialGradient id="vig5" cx=".5" cy=".35" r=".9"><stop offset="0" stop-color="#16301f" stop-opacity=".9"/><stop offset="1" stop-color="#070707" stop-opacity="0"/></radialGradient><linearGradient id="side5" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#070707" stop-opacity=".35"/><stop offset=".3" stop-color="#070707" stop-opacity="0"/><stop offset=".7" stop-color="#070707" stop-opacity="0"/><stop offset="1" stop-color="#070707" stop-opacity=".35"/></linearGradient>'))
print('built all')
