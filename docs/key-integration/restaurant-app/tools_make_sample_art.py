"""Draws the stand-in food pictures (flat illustrations, made here, nothing copied from anywhere).
Shane 2026-12-24: "I need pictures of everything. If we do not have a picture, make a mock-up." Each picture says "Sample picture"
so nobody mistakes it for the real dish. Replace with real photos; they are only a mock-up for the private demo."""
import os, math
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'template', 'sample')
os.makedirs(OUT, exist_ok=True)

def wrap(body, label='Sample picture'):
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="400" height="300">'
            '<defs><radialGradient id="bg" cx="50%" cy="45%" r="75%"><stop offset="0" stop-color="#17663a"/><stop offset="1" stop-color="#06240f"/></radialGradient></defs>'
            '<rect width="400" height="300" fill="url(#bg)"/>' + body +
            '<text x="200" y="285" text-anchor="middle" font-family="Lato,system-ui,Arial,sans-serif" font-size="14" font-weight="700" fill="#cfe9d6" opacity=".85">' + label + '</text></svg>')

def plate(cx=200, cy=150, rx=150, ry=100):
    return ('<ellipse cx="%d" cy="%d" rx="%d" ry="%d" fill="#000" opacity=".25" transform="translate(0,8)"/>'
            '<ellipse cx="%d" cy="%d" rx="%d" ry="%d" fill="#eef4ef"/><ellipse cx="%d" cy="%d" rx="%d" ry="%d" fill="#dbe7de"/>') % (cx, cy, rx, ry, cx, cy, rx, ry, cx, cy, rx - 14, ry - 12)

def pizza(cx=200, cy=145, r=100, slices=6, toppings=True):
    s = '<circle cx="%d" cy="%d" r="%d" fill="#000" opacity=".25" transform="translate(0,8)"/><circle cx="%d" cy="%d" r="%d" fill="#d99a4b"/><circle cx="%d" cy="%d" r="%d" fill="#e8b24a"/><circle cx="%d" cy="%d" r="%d" fill="#f3c94f"/>' % (cx, cy, r, cx, cy, r, cx, cy, r - 12, cx, cy, r - 20)
    for i in range(slices):
        a = math.pi * 2 * i / slices
        s += '<line x1="%d" y1="%d" x2="%d" y2="%d" stroke="#c98a2f" stroke-width="3"/>' % (cx, cy, cx + (r - 8) * math.cos(a), cy + (r - 8) * math.sin(a))
    if toppings:
        for a, d in [(0.3, .55), (1.1, .6), (1.9, .5), (2.7, .62), (3.5, .55), (4.3, .6), (5.1, .5), (5.8, .62), (0, 0.15), (2.2, .25), (4.6, .25)]:
            x, y = cx + r * d * math.cos(a), cy + r * d * math.sin(a)
            s += '<circle cx="%.1f" cy="%.1f" r="%d" fill="#b3261e"/><circle cx="%.1f" cy="%.1f" r="%d" fill="#d2433a" opacity=".6"/>' % (x, y, r * .13, x - 2, y - 2, r * .06)
        for a, d in [(0.7, .4), (2.4, .45), (3.9, .4), (5.4, .4)]:
            x, y = cx + r * d * math.cos(a), cy + r * d * math.sin(a)
            s += '<ellipse cx="%.1f" cy="%.1f" rx="7" ry="4" fill="#3f8f3f" transform="rotate(%d %.1f %.1f)"/>' % (x, y, int(a * 57), x, y)
    return s

def drum(x, y, rot, col='#b5521b'):
    return ('<g transform="translate(%d %d) rotate(%d)"><rect x="-4" y="30" width="8" height="26" rx="4" fill="#f3e9d2"/><circle cx="-5" cy="57" r="6" fill="#f3e9d2"/><circle cx="5" cy="57" r="6" fill="#f3e9d2"/>'
            '<ellipse cx="0" cy="0" rx="30" ry="40" fill="%s"/><ellipse cx="-8" cy="-12" rx="10" ry="16" fill="#d57a35" opacity=".7"/><circle cx="12" cy="8" r="3" fill="#7a3510"/><circle cx="-14" cy="14" r="3" fill="#7a3510"/><circle cx="6" cy="-20" r="2.5" fill="#7a3510"/></g>') % (x, y, rot, col)

def cup(x, y, col, w=64):
    return '<g transform="translate(%d %d)"><path d="M0 0 H%d L%d 40 H8 Z" fill="#f4f7f4"/><ellipse cx="%d" cy="0" rx="%d" ry="8" fill="%s"/></g>' % (x, y, w, w - 8, w // 2, w // 2, col)

ART = {}
ART['pizza'] = wrap(pizza())
ART['wings'] = wrap(plate() + drum(130, 120, -25) + drum(185, 110, 5) + drum(240, 120, 28) + drum(160, 165, -10) +
                    '<rect x="270" y="150" width="14" height="70" rx="6" fill="#8fd16f" transform="rotate(20 277 185)"/><rect x="290" y="150" width="14" height="70" rx="6" fill="#a7dc86" transform="rotate(30 297 185)"/>' + cup(300, 205, '#f6f1e3', 56))
ART['burger'] = wrap(plate(200, 175, 140, 80) +
    '<path d="M110 130 Q200 40 290 130 Z" fill="#d9954a"/><g fill="#f3e3b8"><ellipse cx="165" cy="100" rx="7" ry="3.5"/><ellipse cx="205" cy="88" rx="7" ry="3.5"/><ellipse cx="240" cy="104" rx="7" ry="3.5"/><ellipse cx="190" cy="115" rx="7" ry="3.5"/></g>'
    '<path d="M104 134 q12 12 24 0 q12 12 24 0 q12 12 24 0 q12 12 24 0 q12 12 24 0 q12 12 24 0 q12 12 24 0 L296 140 H104 Z" fill="#59a844"/>'
    '<path d="M110 140 H290 L270 168 L250 148 L230 168 L210 148 L190 168 L170 148 L150 168 Z" fill="#f3c23a"/>'
    '<rect x="108" y="152" width="184" height="26" rx="13" fill="#6b3a1d"/><rect x="108" y="178" width="184" height="8" rx="4" fill="#d6483b"/>'
    '<path d="M110 188 H290 Q290 214 250 214 H150 Q110 214 110 188 Z" fill="#d9954a"/>')
ART['pasta'] = wrap('<ellipse cx="200" cy="215" rx="140" ry="22" fill="#000" opacity=".25"/><path d="M60 140 H340 Q330 225 200 228 Q70 225 60 140 Z" fill="#f2f6f2"/><ellipse cx="200" cy="140" rx="140" ry="42" fill="#e8eee9"/>'
    '<ellipse cx="200" cy="138" rx="124" ry="34" fill="#f1cf7a"/>' + ''.join('<path d="M%d %d q16 -18 32 0 t32 0" fill="none" stroke="#dfae45" stroke-width="7" stroke-linecap="round"/>' % (95 + (i % 3) * 20, 120 + i * 11) for i in range(5)) +
    '<ellipse cx="200" cy="130" rx="52" ry="20" fill="#c0392b"/><circle cx="180" cy="126" r="9" fill="#8e2a20"/><circle cx="212" cy="128" r="9" fill="#8e2a20"/><circle cx="198" cy="136" r="8" fill="#8e2a20"/><ellipse cx="226" cy="112" rx="14" ry="7" fill="#3f8f3f" transform="rotate(-20 226 112)"/>')
ART['sub'] = wrap('<ellipse cx="200" cy="205" rx="150" ry="18" fill="#000" opacity=".25"/><rect x="55" y="115" width="290" height="80" rx="40" fill="#d9a35a"/><path d="M62 150 q20 -16 40 0 q20 -16 40 0 q20 -16 40 0 q20 -16 40 0 q20 -16 40 0 q20 -16 40 0 q20 -16 40 0 V162 H62 Z" fill="#59a844"/>'
    '<rect x="66" y="156" width="268" height="12" rx="6" fill="#f3c23a"/><rect x="62" y="166" width="276" height="14" rx="7" fill="#d4776d"/><circle cx="110" cy="152" r="8" fill="#d6483b"/><circle cx="170" cy="150" r="8" fill="#d6483b"/><circle cx="240" cy="152" r="8" fill="#d6483b"/><circle cx="300" cy="150" r="8" fill="#d6483b"/>'
    '<path d="M60 150 Q200 60 340 150 Q340 118 300 100 H100 Q60 118 60 150 Z" fill="#e5b06a"/><g fill="#f3e3b8"><ellipse cx="150" cy="104" rx="6" ry="3"/><ellipse cx="200" cy="98" rx="6" ry="3"/><ellipse cx="250" cy="104" rx="6" ry="3"/></g>')
def tender(x, y, rot):
    return '<g transform="translate(%d %d) rotate(%d)"><rect x="-22" y="-52" width="44" height="104" rx="22" fill="#d99a3d"/><rect x="-22" y="-52" width="44" height="104" rx="22" fill="none" stroke="#b9791f" stroke-width="3"/><g fill="#b9791f"><circle cx="-8" cy="-24" r="3"/><circle cx="8" cy="-4" r="3"/><circle cx="-6" cy="18" r="3"/><circle cx="9" cy="36" r="3"/></g></g>' % (x, y, rot)
ART['tenders'] = wrap(plate() + tender(130, 140, -18) + tender(185, 130, 4) + tender(240, 140, 24) + cup(285, 168, '#d6483b', 60))
ART['appetizer'] = wrap(plate() + ''.join('<g transform="translate(%d %d) rotate(%d)"><rect x="-16" y="-52" width="32" height="104" rx="8" fill="#d99a3d"/><rect x="-16" y="-52" width="32" height="14" rx="6" fill="#f7efd8"/><rect x="-16" y="38" width="32" height="14" rx="6" fill="#f7efd8"/></g>' % (x, y, r) for x, y, r in [(135, 135, -20), (180, 130, -4), (225, 130, 12), (265, 140, 26)]) + cup(150, 190, '#d6483b', 64))
ART['fries'] = wrap('<ellipse cx="200" cy="232" rx="110" ry="14" fill="#000" opacity=".25"/>' + ''.join('<rect x="%d" y="%d" width="13" height="%d" rx="4" fill="%s" transform="rotate(%d %d %d)"/>' % (140 + i * 17, 62 + (i % 3) * 12, 110, '#f2c94c' if i % 2 else '#e8b93a', (i - 3) * 6, 146 + i * 17, 170) for i in range(8)) +
    '<path d="M130 130 H270 L254 232 H146 Z" fill="#d6483b"/><path d="M130 130 H270 L266 150 H134 Z" fill="#b83227"/><circle cx="318" cy="186" r="34" fill="#e0a43a"/><circle cx="318" cy="186" r="15" fill="#06240f"/><circle cx="318" cy="186" r="34" fill="none" stroke="#b9791f" stroke-width="4"/><circle cx="86" cy="196" r="28" fill="#e0a43a"/><circle cx="86" cy="196" r="12" fill="#06240f"/><circle cx="86" cy="196" r="28" fill="none" stroke="#b9791f" stroke-width="4"/>')
ART['salad'] = wrap('<ellipse cx="200" cy="222" rx="130" ry="16" fill="#000" opacity=".25"/><path d="M70 130 H330 Q320 215 200 218 Q80 215 70 130 Z" fill="#f2f6f2"/>' +
    ''.join('<ellipse cx="%d" cy="%d" rx="34" ry="16" fill="%s" transform="rotate(%d %d %d)"/>' % (x, y, c, r, x, y) for x, y, c, r in [(110, 130, '#4c9a3b', -20), (150, 112, '#6bb752', 10), (200, 104, '#3f8f3f', -5), (250, 112, '#6bb752', -12), (292, 130, '#4c9a3b', 22), (170, 136, '#7cc65f', 8), (232, 136, '#4c9a3b', -8)]) +
    '<circle cx="160" cy="120" r="12" fill="#d6483b"/><circle cx="240" cy="122" r="12" fill="#d6483b"/><circle cx="200" cy="126" r="12" fill="#d6483b"/><circle cx="130" cy="132" r="9" fill="#cde7a8" stroke="#6bb752" stroke-width="3"/><circle cx="272" cy="132" r="9" fill="#cde7a8" stroke="#6bb752" stroke-width="3"/><g fill="#f3c23a"><rect x="180" y="110" width="14" height="4" rx="2"/><rect x="212" y="114" width="14" height="4" rx="2"/><rect x="146" y="106" width="14" height="4" rx="2"/></g>')
ART['kids'] = wrap(plate() + '<path d="M140 190 L200 70 L260 190 Q200 210 140 190 Z" fill="#e8b24a"/><path d="M150 186 L200 88 L250 186 Q200 202 150 186 Z" fill="#f3c94f"/><circle cx="196" cy="140" r="12" fill="#b3261e"/><circle cx="178" cy="168" r="10" fill="#b3261e"/><circle cx="220" cy="164" r="10" fill="#b3261e"/><path d="M138 190 Q200 214 262 190 L258 202 Q200 226 142 202 Z" fill="#d99a4b"/>' + ''.join('<circle cx="%d" cy="%d" r="17" fill="#d99a3d" stroke="#b9791f" stroke-width="3"/>' % (x, y) for x, y in [(300, 150), (320, 184), (290, 190)]))
ART['dessert'] = wrap('<ellipse cx="200" cy="248" rx="90" ry="12" fill="#000" opacity=".25"/><path d="M135 100 H265 L245 240 H155 Z" fill="#f6dfe6" stroke="#e8f1ee" stroke-width="4"/><path d="M142 150 H258 L245 240 H155 Z" fill="#f2a7bf"/><path d="M135 100 H265 L260 126 H140 Z" fill="#fff"/>'
    '<path d="M140 100 Q150 56 200 52 Q250 56 260 100 Z" fill="#fff8f0"/><path d="M160 98 Q172 70 200 68 Q228 70 240 98 Z" fill="#ffffff"/><circle cx="200" cy="50" r="13" fill="#c0392b"/><rect x="214" y="14" width="10" height="70" rx="5" fill="#f3c23a" transform="rotate(16 219 49)"/>'
    '<circle cx="96" cy="212" r="30" fill="#c98a4b"/><g fill="#5a2f14"><circle cx="86" cy="204" r="5"/><circle cx="104" cy="214" r="5"/><circle cx="92" cy="224" r="5"/><circle cx="108" cy="200" r="4"/></g>')
ART['dips'] = wrap(plate() + cup(110, 120, '#fbfbf4', 72) + cup(206, 112, '#d6483b', 72) + cup(158, 176, '#eef2d0', 72) + '<rect x="262" y="96" width="16" height="96" rx="7" fill="#8fd16f" transform="rotate(14 270 144)"/><rect x="286" y="100" width="16" height="96" rx="7" fill="#a7dc86" transform="rotate(24 294 148)"/>')
ART['special'] = wrap(plate() + '<circle cx="200" cy="150" r="58" fill="#f3c94f"/><circle cx="200" cy="150" r="46" fill="#e8b24a"/><path d="M200 112 L210 138 L238 140 L216 158 L224 186 L200 170 L176 186 L184 158 L162 140 L190 138 Z" fill="#fff8d6"/>'
    '<rect x="88" y="100" width="8" height="100" rx="4" fill="#c9d3cc"/><g fill="#c9d3cc"><rect x="76" y="86" width="5" height="34" rx="2"/><rect x="86" y="86" width="5" height="34" rx="2"/><rect x="96" y="86" width="5" height="34" rx="2"/><rect x="76" y="108" width="25" height="10" rx="4"/></g><path d="M308 90 Q330 130 308 170 V200 H300 V90 Z" fill="#c9d3cc"/>')
ART['drink'] = wrap('<ellipse cx="200" cy="250" rx="80" ry="10" fill="#000" opacity=".25"/><path d="M140 70 H260 L246 240 Q200 252 154 240 Z" fill="#f2b233"/><path d="M146 118 H254 L246 240 Q200 252 154 240 Z" fill="#e39a1d"/><path d="M138 70 H262 Q268 48 240 44 Q226 30 206 40 Q190 28 170 40 Q142 44 138 70 Z" fill="#fff8ea"/><g fill="#fde6a1" opacity=".8"><circle cx="170" cy="160" r="4"/><circle cx="212" cy="188" r="3"/><circle cx="236" cy="150" r="4"/><circle cx="188" cy="214" r="3"/></g><path d="M268 96 q40 0 40 40 t-40 40" fill="none" stroke="#e9f1ec" stroke-width="12" stroke-linecap="round"/>')
ART['cake'] = wrap(plate(200, 170, 150, 92) + '<path d="M120 190 L120 120 Q200 70 280 120 L280 190 Q200 214 120 190 Z" fill="#6b3a1d"/><path d="M120 150 Q200 176 280 150 L280 162 Q200 188 120 162 Z" fill="#f3e3c4"/><path d="M120 120 Q200 70 280 120 Q200 96 120 120 Z" fill="#4a2410"/><path d="M130 118 q10 14 20 0 q10 18 20 0 q10 14 20 0 q10 18 20 0 q10 14 20 0 q10 18 20 0 q10 14 20 0 q10 18 20 0 Q200 82 130 118 Z" fill="#3b1c0c"/><circle cx="200" cy="86" r="10" fill="#c0392b"/><path d="M120 190 Q200 214 280 190 L280 198 Q200 222 120 198 Z" fill="#4a2410"/>')
ART['pie'] = wrap(plate(200, 170, 150, 92) + '<path d="M110 190 L200 92 L290 190 Q200 214 110 190 Z" fill="#d9954a"/><path d="M122 186 L200 106 L278 186 Q200 206 122 186 Z" fill="#c97d3a"/>' + ''.join('<line x1="%d" y1="%d" x2="%d" y2="%d" stroke="#e8b872" stroke-width="5"/>' % a for a in [(150, 150, 215, 190), (168, 130, 240, 176), (186, 112, 258, 164), (150, 176, 190, 120), (200, 190, 228, 118)]) + '<ellipse cx="200" cy="198" rx="90" ry="10" fill="#b9751f"/><circle cx="306" cy="136" r="24" fill="#fff8ec"/><circle cx="296" cy="128" r="14" fill="#fff"/>')
ART['sauce'] = wrap('<ellipse cx="200" cy="222" rx="110" ry="14" fill="#000" opacity=".25"/><path d="M95 130 H305 Q300 214 200 216 Q100 214 95 130 Z" fill="#f2f6f2"/><ellipse cx="200" cy="130" rx="105" ry="30" fill="#e8eee9"/><ellipse cx="200" cy="130" rx="92" ry="22" fill="#c8431f"/><ellipse cx="180" cy="124" rx="30" ry="7" fill="#e8663a" opacity=".8"/>' + drum(150, 70, -30).replace('rotate(-30)', 'rotate(-30) scale(.7)') + '<ellipse cx="270" cy="118" rx="10" ry="4" fill="#f3c23a" transform="rotate(-20 270 118)"/>')
for k, v in ART.items():
    open(os.path.join(OUT, k + '.svg'), 'w', encoding='utf-8').write(v)
print('wrote', len(ART), 'pictures to', OUT)
