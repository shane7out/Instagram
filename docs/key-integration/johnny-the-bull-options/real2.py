from real import *
def body_side(head='profile',mood='calm'):
    s=''
    # tail
    s+='<path d="M86 46 C94 50 96 62 92 72 C91 66 90 60 86 56 Z" fill="#1b100a"/><path d="M92 70 C96 74 94 80 90 80 C89 76 90 73 92 70 Z" fill="#2e1c11"/>'
    # hind legs (slimmer)
    s+='<path d="M70 64 L68 90 L76 90 L78 66 Z" fill="#2a1a10"/><path d="M62 66 L60 90 L68 90 L70 66 Z" fill="#1f130b"/><rect x="59" y="89" width="10" height="3" rx="1.5" fill="#0d0705"/><rect x="67" y="89" width="10" height="3" rx="1.5" fill="#0d0705"/>'
    # front legs with shaggy chaps
    s+='<path d="M30 60 L28 90 L38 90 L40 62 Z" fill="#2a1a10"/><path d="M40 62 L38 90 L46 90 L48 64 Z" fill="#1f130b"/><rect x="27" y="89" width="12" height="3" rx="1.5" fill="#0d0705"/><rect x="37" y="89" width="10" height="3" rx="1.5" fill="#0d0705"/>'
    s+=tufts(34,74,5,10,8,41,5,'#1b100a',70,110,.5)
    # body: hump, back, rump
    s+='<path d="M20 52 C16 36 26 20 42 18 C54 16 62 24 70 30 C80 32 88 40 88 52 C88 62 82 68 74 68 L40 68 C28 66 22 60 20 52 Z" fill="url(#mane)"/>'
    s+=tufts(50,44,34,22,34,5,7,'#1b100a',200,340,.3)
    # shoulder / mane mass (shaggy front)
    s+='<ellipse cx="32" cy="46" rx="19" ry="23" fill="url(#mane)"/>'
    s+=tufts(32,46,19,23,34,12,8,'#241a10',90,300,.4)
    s+=tufts(32,46,17,21,26,17,6,'#3a2416',120,260,.4)
    if head=='profile':
        # head in profile, facing left, low
        s+='<path d="M26 40 C16 40 8 50 7 60 C6 68 10 73 16 73 C22 73 27 68 30 60 C32 52 31 44 26 40 Z" fill="url(#face)" stroke="#2a1a10" stroke-width="1"/>'
        s+='<path d="M19 38 C15 30 17 24 23 20 C21 27 24 32 28 36 Z" fill="url(#horn)" stroke="#1d1510" stroke-width="1" stroke-linejoin="round"/>'
        s+=tufts(26,40,7,5,9,51,5,'#24150c',200,320,.5)
        s+='<ellipse cx="20" cy="52" rx="2.4" ry="1.9" fill="#e9dcc0"/><circle cx="19.6" cy="52.2" r="1.4" fill="#120a06"/><circle cx="20.1" cy="51.7" r=".5" fill="#fff"/>'
        s+='<path d="M7 62 C7 66 10 70 15 71 C19 71 21 68 20 64 C17 62 12 60 7 62 Z" fill="url(#muz)" stroke="#1b120c" stroke-width="1"/><ellipse cx="9.4" cy="64.6" rx="1.2" ry="1.7" fill="#0d0705"/>'
        s+='<path d="M12 70 Q17 72 21 68" fill="none" stroke="#0d0705" stroke-width="1.2" stroke-linecap="round"/>' if mood=='calm' else '<path d="M11 69 Q17 75 22 68" fill="none" stroke="#0d0705" stroke-width="1.4" stroke-linecap="round"/>'
        s+=tufts(16,72,6,3,8,61,7,'#1b100a',20,160,.6)
    else:
        s+=f'<g transform="translate(-6,22) scale(.5)">{head_front(mood)}</g>'
    return s
if __name__=='__main__':
    open('r4.svg','w').write(wrap(body_side('profile','calm')))
    open('r5.svg','w').write(wrap(body_side('front','smile')))
    open('r6.svg','w').write(wrap(body_side('profile','smile')))
