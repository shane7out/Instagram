"""All-states version of the wings map: adds the two-letter names of the states east of the river (and any other missing one).
Usage: python3 alllabels.py map-low.svg map-all.svg   then node render.js map-all.svg out.jpg
The borders east of the river are still approximate (hand built): good enough for a picture, not for navigation."""
import re, sys
OX, OY, K, S = 70, 330, .79, 20.4
P = lambda lo, la: (OX + (lo + 125) * K * S, OY + (50 - la) * S)
EAST = [('ME',-69.0,45.2,17),('NH',-71.55,43.75,12),('VT',-72.75,44.1,12),('MA',-72.0,42.35,12),('CT',-72.7,41.55,10),('RI',-71.5,41.65,9),
 ('NY',-75.6,42.9,22),('NJ',-74.5,40.1,11),('PA',-77.7,40.9,22),('DE',-75.5,38.95,9),('MD',-77.2,39.3,12),('VA',-78.7,37.5,20),('WV',-80.6,38.6,15),
 ('NC',-79.4,35.6,22),('SC',-80.9,33.9,17),('GA',-83.4,32.7,24),('FL',-81.6,28.3,26),('AL',-86.8,32.7,22),('MS',-89.7,32.7,22),('TN',-86.4,35.8,22),
 ('KY',-85.3,37.5,22),('OH',-82.8,40.3,22),('IN',-86.3,40.0,20),('IL',-89.2,40.0,22),('MI',-84.6,43.5,22),('WI',-89.8,44.6,22),('MN',-94.3,46.0,24)]
s = open(sys.argv[1], encoding='utf-8').read()
if len(sys.argv) > 3 and sys.argv[3] == 'nobox':   # the stand-alone all-states picture: take the river label box off so no state is covered
    s = re.sub(r'<rect x="742" y="548"[^>]*/>', '', s)
    s = re.sub(r'<text x="860"[^>]*>(Mississippi|River)</text>', '', s)
    s = re.sub(r'<path d="M742 590[^>]*/>', '', s)
    s = re.sub(r'<path d="M698 560[^>]*/>', '', s)
have = set(re.findall(r'>([A-Z]{2})</text>', s))
add = ''
for t, lo, la, fs in EAST:
    if t in have: continue
    x, y = P(lo, la)
    add += f'<text x="{x:.0f}" y="{y + fs*.35:.0f}" font-family="Lato,system-ui,sans-serif" font-weight="900" font-size="{fs}" fill="#0b3d1f" fill-opacity=".72" text-anchor="middle">{t}</text>'
i = s.rindex('</svg>')
open(sys.argv[2], 'w', encoding='utf-8').write(s[:i] + add + s[i:])
print('added', len(re.findall('<text', add)))
