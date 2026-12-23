import sys,re
V=int(sys.argv[1])
s=open('three.py').read()
def rep(a,b,cnt=1):
    global s
    assert a in s,a[:80]; s=s.replace(a,b,cnt)
# 1) new pin shapes
NEWFUNCS=r'''
def pinv(x,y,r,num,star=False,v=1):
    """A real map pin: the tip is exactly on (x,y)."""
    hc=y-2.15*r
    if v==3:
        g=f'<g filter="url(#sh)"><path d="M{x:.1f},{y:.1f} L{x:.1f},{hc+r:.1f}" stroke="#0b3d1f" stroke-width="7" stroke-linecap="round"/><path d="M{x:.1f},{y:.1f} L{x:.1f},{hc+r:.1f}" stroke="#ffe566" stroke-width="3" stroke-linecap="round"/>'
        g+=f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{r*.62:.1f}" ry="{r*.24:.1f}" fill="none" stroke="#ffe566" stroke-width="3.5"/><ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{r*1.05:.1f}" ry="{r*.4:.1f}" fill="none" stroke="#ffe566" stroke-opacity=".6" stroke-width="3"/><circle cx="{x:.1f}" cy="{y:.1f}" r="{r*.14:.1f}" fill="#ffffff"/>'
        g+=f'<circle cx="{x:.1f}" cy="{hc:.1f}" r="{r}" fill="#0b3d1f" stroke="#ffe566" stroke-width="{max(4,r*.18):.1f}"/><image href="{LOGO}" x="{x-r*.82:.1f}" y="{hc-r*.82:.1f}" width="{r*1.64:.1f}" height="{r*1.64:.1f}"/>'
    else:
        body=f'M{x:.1f},{y:.1f} C{x-.5*r:.1f},{y-.9*r:.1f} {x-r:.1f},{y-1.3*r:.1f} {x-r:.1f},{hc:.1f} A{r},{r} 0 1 1 {x+r:.1f},{hc:.1f} C{x+r:.1f},{y-1.3*r:.1f} {x+.5*r:.1f},{y-.9*r:.1f} {x:.1f},{y:.1f} Z'
        fillc='#ffe566' if v==1 else '#ffffff'
        g=f'<g filter="url(#sh)"><path d="{body}" fill="{fillc}" stroke="#0b3d1f" stroke-width="{max(4,r*.16):.1f}" stroke-linejoin="round"/><circle cx="{x:.1f}" cy="{hc:.1f}" r="{r*.8:.1f}" fill="#0b3d1f"/><image href="{LOGO}" x="{x-r*.7:.1f}" y="{hc-r*.7:.1f}" width="{r*1.4:.1f}" height="{r*1.4:.1f}"/>'
    g+=f'<circle cx="{x+r*.86:.1f}" cy="{hc-r*.86:.1f}" r="{r*.42:.1f}" fill="#ffe566" stroke="#0b3d1f" stroke-width="3"/><text x="{x+r*.86:.1f}" y="{hc-r*.86+r*.16:.1f}" {F} font-size="{r*.52:.0f}" fill="#0b3d1f" text-anchor="middle">{"★" if star else num}</text></g>'
    return g
def tag(x,y,text,fs=22,anchor='middle'):
    return f'<text x="{x:.0f}" y="{y:.0f}" {F} font-size="{fs}" fill="#ffffff" stroke="#0b3d1f" stroke-width="{fs*.28:.1f}" paint-order="stroke" stroke-linejoin="round" text-anchor="{anchor}" letter-spacing="1">{text}</text>'
'''
rep("# --- magnifier lens:",NEWFUNCS+"# --- magnifier lens:")
rep("PL=lambda lo,la:(LCX+79*(lo+115.0),LCY+100*(36.6-la))","PL=lambda lo,la:(LCX+120*(lo+115.0),LCY+152*(36.2-la))")
# 2) lens contents: bigger Nevada glow + outline, labels, real pins
rep("""<path d="{plp(HI_NV,True)}" fill="#ffe566" fill-opacity=".55"/>'""","""<path d="{plp(HI_NV,True)}" fill="#ffe566" fill-opacity=".8"/>'""")
rep("""nx_,ny_=LCX,LCY-70
lens+=f'<text x="{nx_:.0f}" y="{ny_:.0f}" {F} font-size="40" fill="#06201c" text-anchor="middle" letter-spacing="2">NEVADA</text></g>'""",
"""nx_,ny_=LCX,LCY-92
lens+=f'<path d="{plp(HI_NV,True)}" fill="none" stroke="#ffffff" stroke-width="6" stroke-linejoin="round"/>'
lens+=f'<text x="{nx_:.0f}" y="{ny_:.0f}" {F} font-size="38" fill="#06201c" text-anchor="middle" letter-spacing="2">NEVADA</text></g>'""")
rep("""lens+=f'<circle cx="{tx:.0f}" cy="{ty:.0f}" r="7" fill="#ffffff" stroke="#0b3d1f" stroke-width="3"/>'
lens+=disc(LCX-52,LCY+98,30,1,True,(tx,ty))+disc(LCX+52,LCY+98,30,2,False,(tx,ty))""",
"""PR=28
lens+=f'<text x="{LCX}" y="{LCY-50}" {F} font-size="27" fill="#ffffff" stroke="#0b3d1f" stroke-width="7" paint-order="stroke" stroke-linejoin="round" text-anchor="middle" letter-spacing="3">HENDERSON</text>'
lens+=pinv(LCX-66,LCY+64,PR,1,True,V)+pinv(LCX-2,LCY+64,PR,2,False,V)
lens+=tag(LCX-34,LCY+93,'★ BOULDER HIGHWAY',17)+tag(LCX-34,LCY+114,'2  WATER STREET',17)""")
# 3) ring on the big map without the white dot, and the real Cedar City pin
rep("""<circle cx="{ringx:.0f}" cy="{ringy:.0f}" r="5" fill="#ffffff"/>'""","""<circle cx="{ringx:.0f}" cy="{ringy:.0f}" r="6" fill="#ffe566" stroke="#0b3d1f" stroke-width="3"/>'""")
rep("pins=cone+lens+disc(306,562,32,3,False,(cx,cy))","pins=cone+lens+pinv(cx,cy,16,3,False,V)+tag(cx+19,cy-6,'CEDAR CITY',16,'start')")
rep("V=1\n","V=1\n") if False else None
s="V=%d\n"%V+s
# 4) legend with the same pins
rep("return disc(498,y-14,32,n,star)+","return pinv(543,y+12,23,n,star,V)+")
rep('<text x="548" y="{y}"','<text x="593" y="{y}"')
rep('<text x="548" y="{y+32}"','<text x="593" y="{y+32}"')   # whole picture centred: legend moved 45 right with the lens
# 4b) 2026-12-23 (Shane: "this needs to be easier to read"): bigger legend words, plain white names, a light second line, a shorter first line so nothing runs off the picture
rep('<text x="593" y="{y+32}"','<text x="593" y="{y+44}"')
rep('font-size="38" fill="#f3e8cb" letter-spacing="1">{name}','font-size="44" fill="#ffffff" letter-spacing="0">{name}')
rep('font-size="24" fill="#ffe566" letter-spacing="1">{sub}','font-size="30" fill="#c9f5ee" letter-spacing="0">{sub}')
rep("'HENDERSON · THE ORIGINAL SINCE 1983'","'HENDERSON · THE ORIGINAL'")
rep("row(1,905,","row(1,893,");rep("row(2,1005,","row(2,1008,");rep("row(3,1105,","row(3,1123,")   # more air between the three rows
# 5) main map: Nevada and Utah stand out, labels moved
rep("""<path d="{pth(HI_NV,True)}" fill="#ffe566" fill-opacity=".55"/><path d="{pth(HI_UT,True)}" fill="#ffe566" fill-opacity=".55"/>'""","""<path d="{pth(HI_NV,True)}" fill="#ffe566" fill-opacity=".8"/><path d="{pth(HI_UT,True)}" fill="#ffe566" fill-opacity=".8"/>'""")
rep("layer+=''.join(f'<path d=\"{pth(l)}\" fill=\"none\" stroke=\"#0b3d1f\" stroke-opacity=\".8\" stroke-width=\"2.8\"","layer+=f'<path d=\"{pth(HI_NV,True)}\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"3.5\" stroke-linejoin=\"round\"/><path d=\"{pth(HI_UT,True)}\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"3.5\" stroke-linejoin=\"round\"/>'\nlayer+=''.join(f'<path d=\"{pth(l)}\" fill=\"none\" stroke=\"#0b3d1f\" stroke-opacity=\".8\" stroke-width=\"2.8\"")
rep("('UT',-111.5,41.2,40)","('UT',-111.4,40.4,36)")   # Utah's name in the middle of Utah, east of Nevada
rep("('AZ',-110.8,35.4,34)","('AZ',-111.7,34.3,34)")
rep("('CA',-119.9,37.0,40)","('CA',-119.9,36.4,40)")

def rep2(a,b):
    global s
    assert a in s,a[:60]; s=s.replace(a,b,1)
rep2("LCX,LCY,LR=270,915,150","LCX,LCY,LR=320,925,170")
rep2("PL=lambda lo,la:(LCX+120*(lo+115.0),LCY+152*(36.2-la))","PL=lambda lo,la:(LCX+190*(lo+115.25),LCY+240*(36.12-la))")   # zoomed so the two pins sit in open Nevada, clear of the border lines
rep2("nx_,ny_=LCX,LCY-92","nx_,ny_=LCX,LCY-114")
rep2("y=\"{LCY-50}\" {F} font-size=\"27\"","y=\"{LCY-70}\" {F} font-size=\"28\"")
rep2("lens+=pinv(LCX-66,LCY+64,PR,1,True,V)+pinv(LCX-2,LCY+64,PR,2,False,V)","lens+=pinv(LCX-36,LCY+38,PR,1,True,V)+pinv(LCX+40,LCY+38,PR,2,False,V)")
rep2("lens+=tag(LCX-34,LCY+93,'★ BOULDER HIGHWAY',17)+tag(LCX-34,LCY+114,'2  WATER STREET',17)","lens+=tag(LCX-36,LCY+64,'BOULDER',15)+tag(LCX-36,LCY+81,'HIGHWAY',15)+tag(LCX+40,LCY+64,'WATER',15)+tag(LCX+40,LCY+81,'STREET',15)")

# Henderson on the big map: a small pin whose tip is on the true spot and whose head sits in the wide part of Nevada, so it never looks outside the state
rep2("""<circle cx="{ringx:.0f}" cy="{ringy:.0f}" r="15" fill="none" stroke="#ffe566" stroke-width="6"/><circle cx="{ringx:.0f}" cy="{ringy:.0f}" r="6" fill="#ffe566" stroke="#0b3d1f" stroke-width="3"/>'""","""'""")
rep2("pins=cone+lens+","pins=cone+lens+pinh(ringx,ringy,11,V)+")
rep2("def tag(x,y,text","""def pinh(x,y,r,v=1):
    hc=y-2.15*r
    body=f'M{x:.1f},{y:.1f} C{x-.5*r:.1f},{y-.9*r:.1f} {x-r:.1f},{y-1.3*r:.1f} {x-r:.1f},{hc:.1f} A{r},{r} 0 1 1 {x+r:.1f},{hc:.1f} C{x+r:.1f},{y-1.3*r:.1f} {x+.5*r:.1f},{y-.9*r:.1f} {x:.1f},{y:.1f} Z'
    return f'<g filter="url(#sh)"><path d="{body}" fill="{"#ffffff" if v!=1 else "#ffe566"}" stroke="#0b3d1f" stroke-width="3" stroke-linejoin="round"/><circle cx="{x:.1f}" cy="{hc:.1f}" r="{r*.42:.1f}" fill="#0b3d1f"/></g>'
def tag(x,y,text""")
open('three_v.py','w').write(s)
