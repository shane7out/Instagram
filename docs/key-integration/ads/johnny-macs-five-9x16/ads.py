import base64
SRC='/tmp/claude-0/-home-user-Instagram/6bde34d7-67bf-5700-8233-771caa70603f/scratchpad/ads/src/'
def b64(path,mime): return 'data:%s;base64,%s'%(mime,base64.b64encode(open(path,'rb').read()).decode())
LOGO=b64(SRC+'site-logo.png','image/png')
G008=b64('/tmp/jmgal/uploads_gallery_008.jpg','image/jpeg')
G026=b64('/tmp/jmgal/uploads_gallery_26.jpg','image/jpeg')
G022=b64('/tmp/jmgal/uploads_gallery_22.jpg','image/jpeg')
W,H=1080,1920
LATO='font-family="Lato,system-ui,sans-serif" font-weight="900"'
INTER='font-family="Inter Display,Inter,system-ui,sans-serif" font-weight="900"'
SERIF='font-family="Bitstream Charter,Charter,Georgia,serif" font-weight="700"'
HEAD=['MORE WINGS THAN','ANYONE WEST OF THE','MISSISSIPPI!']
LOCS=[('HENDERSON, NV','Boulder Highway','842 S Boulder Hwy'),('HENDERSON, NV','Water Street','117 S Water Street'),('CEDAR CITY, UT','Cedar City','2605 N Main St #130')]
def svg(body,defs=''):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}"><defs>{defs}<filter id="sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="8" stdDeviation="9" flood-color="#000" flood-opacity=".55"/></filter><filter id="tsh" x="-10%" y="-10%" width="120%" height="140%"><feDropShadow dx="0" dy="6" stdDeviation="5" flood-color="#000" flood-opacity=".6"/></filter><filter id="glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter><linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe98a"/><stop offset=".5" stop-color="#f6c52a"/><stop offset="1" stop-color="#c98f0a"/></linearGradient></defs>{body}</svg>'
def logo(cx,cy,r):
    return f'<g filter="url(#sh)"><image href="{LOGO}" x="{cx-r}" y="{cy-r*0.968}" width="{2*r}" height="{2*r*0.968}"/></g>'
def bills(x,y,w=196,h=92,dark=True):
    c='#f3e8cb' if dark else '#12301c'
    return f'<g><rect x="{x}" y="{y}" width="{w}" height="{h}" rx="12" fill="none" stroke="{c}" stroke-width="3" stroke-dasharray="9 7" opacity=".9"/><text x="{x+w/2}" y="{y+h/2-4}" text-anchor="middle" {LATO} font-size="18" fill="{c}" letter-spacing="1">BUFFALO BILLS</text><text x="{x+w/2}" y="{y+h/2+20}" text-anchor="middle" {LATO} font-size="13" fill="{c}" letter-spacing=".5" opacity=".9">LOGO PLACEHOLDER</text></g>'
def locs_block(y,fill='#f3e8cb',acc='#ffd54a',bg=None,mode='rows'):
    s=''
    if mode=='rows':
        for i,(c,n,a) in enumerate(LOCS):
            yy=y+i*52
            s+=f'<text x="540" y="{yy}" text-anchor="middle" {LATO} font-size="30" fill="{fill}" letter-spacing="1"><tspan fill="{acc}">{c}</tspan>  ·  {n}  ·  {a}</text>'
    else:
        for i,(c,n,a) in enumerate(LOCS):
            cx=180+i*360
            s+=f'<text x="{cx}" y="{y}" text-anchor="middle" {LATO} font-size="25" fill="{acc}" letter-spacing="1">{c}</text><text x="{cx}" y="{y+34}" text-anchor="middle" {LATO} font-size="22" fill="{fill}">{n}</text><text x="{cx}" y="{y+64}" text-anchor="middle" font-family="Lato,system-ui,sans-serif" font-weight="700" font-size="21" fill="{fill}" opacity=".9">{a}</text>'
            if i: s+=f'<line x1="{cx-180}" y1="{y-26}" x2="{cx-180}" y2="{y+70}" stroke="{acc}" stroke-opacity=".5" stroke-width="2"/>'
    return s
def pattern_dots(col='#9cdca8',op=.06,step=190,r=40,off=0):
    return f'<g opacity="{op}">'+''.join(f'<circle cx="{x+off}" cy="{y}" r="{r}" fill="{col}"/>' for x in range(0,W+step,step) for y in range(0,H+step,step))+'</g>'
# ---------------- map helpers (concept 3)
OUT=[(-124.7,48.4),(-123.2,48.2),(-122.75,49.0),(-95.15,49.0),(-95.15,49.38),(-94.6,48.7),(-93.0,48.6),(-91.4,48.07),(-89.6,48.0),(-90.6,47.5),(-92.1,46.75),(-90.8,46.9),(-88.4,47.4),(-87.8,47.45),(-85.0,46.75),(-84.35,46.5),(-84.1,45.97),(-83.4,45.2),(-83.9,43.7),(-82.5,43.0),(-83.05,42.3),(-83.5,41.7),(-81.7,41.5),(-80.1,42.15),(-78.9,42.9),(-79.0,43.25),(-77.6,43.3),(-76.5,43.45),(-75.0,44.9),(-71.5,45.0),(-70.8,45.4),(-70.0,46.7),(-69.2,47.45),(-68.3,47.35),(-67.8,47.07),(-67.8,45.7),(-67.4,45.15),(-67.0,44.8),(-68.2,44.3),(-70.2,43.65),(-70.6,42.65),(-70.0,42.05),(-70.0,41.65),(-71.4,41.4),(-73.7,40.9),(-74.0,40.4),(-74.9,38.95),(-75.1,38.4),(-75.9,37.1),(-76.0,36.9),(-75.5,35.2),(-76.5,34.6),(-77.9,33.9),(-79.9,32.7),(-81.0,32.0),(-81.4,30.3),(-80.55,28.45),(-80.1,25.8),(-81.1,25.15),(-81.8,26.1),(-82.8,27.8),(-83.0,29.1),(-84.0,30.1),(-85.0,29.7),(-87.2,30.35),(-88.0,30.25),(-89.2,29.0),(-90.5,29.1),(-92.0,29.6),(-94.8,29.3),(-97.2,27.8),(-97.15,25.95),(-99.1,26.4),(-99.5,27.5),(-100.5,28.7),(-101.0,29.35),(-102.4,29.8),(-103.1,29.0),(-104.5,29.7),(-106.5,31.75),(-108.2,31.78),(-108.2,31.33),(-111.07,31.33),(-114.8,32.5),(-117.1,32.53),(-118.4,33.75),(-120.5,34.45),(-121.9,36.3),(-122.5,37.8),(-123.0,38.0),(-124.4,40.45),(-124.55,42.85),(-124.0,46.25)]
LAKE=[(-84.75,45.8),(-86.4,45.85),(-87.5,45.3),(-88.0,44.55),(-87.6,43.8),(-87.85,43.0),(-87.6,41.85),(-87.0,41.65),(-86.4,42.1),(-86.3,43.2),(-86.5,44.0),(-85.7,44.9),(-85.0,45.55)]
RIV=[(47.24,-95.2),(46.35,-94.2),(45.56,-94.16),(44.98,-93.27),(44.75,-92.85),(43.8,-91.25),(42.5,-90.65),(41.52,-90.58),(40.8,-91.1),(39.7,-91.35),(38.63,-90.18),(37.3,-89.5),(37.0,-89.15),(36.6,-89.5),(35.15,-90.07),(34.5,-90.6),(33.4,-91.06),(32.35,-90.88),(31.56,-91.4),(30.45,-91.19),(29.95,-90.07),(29.0,-89.15)]
NV=[(-120.0,42.0),(-114.04,42.0),(-114.04,36.19),(-114.75,36.1),(-114.63,35.0),(-120.0,39.0)]
UT=[(-114.05,42.0),(-111.05,42.0),(-111.05,41.0),(-109.05,41.0),(-109.05,37.0),(-114.05,37.0)]
AZ_TOP=[(-114.05,37.0),(-109.05,37.0),(-109.05,34.0),(-114.8,34.0),(-114.63,35.0),(-114.75,36.1),(-114.05,36.19)]
HEND_BOULDER=(36.0289,-114.9836); HEND_WATER=(36.0405,-114.9817); CEDAR=(37.6775,-113.0619)
class Proj:
    def __init__(s,ox,oy,sc,lon0=-125,lat0=50,k=0.79): s.ox,s.oy,s.sc,s.lon0,s.lat0,s.k=ox,oy,sc,lon0,lat0,k
    def __call__(s,lon,lat): return (s.ox+(lon-s.lon0)*s.k*s.sc, s.oy+(s.lat0-lat)*s.sc)
    def path(s,pts,close=True): return 'M'+' L'.join('%.1f,%.1f'%s(a,b) for a,b in pts)+(' Z' if close else '')
def pin(x,y,color,s=1.0,label=None):
    return f'<g transform="translate({x:.1f},{y:.1f}) scale({s})" filter="url(#sh)"><path d="M0,0 C-22,-34 -26,-44 -26,-54 A26,26 0 1 1 26,-54 C26,-44 22,-34 0,0 Z" fill="{color}" stroke="#fff" stroke-width="4"/><circle cx="0" cy="-54" r="10" fill="#fff"/></g>'
def logo_pin(x,y,r=22):
    return f'<g filter="url(#sh)"><circle cx="{x}" cy="{y}" r="{r+5}" fill="#ffe566"/><image href="{LOGO}" x="{x-r}" y="{y-r*0.968}" width="{2*r}" height="{2*r*0.968}"/></g>'
