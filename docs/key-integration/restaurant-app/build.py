#!/usr/bin/env python3
"""Restaurant rewards-and-ordering app builder (Key Technologies).

    python3 docs/key-integration/restaurant-app/build.py johnnymacs
    python3 docs/key-integration/restaurant-app/build.py sample-pizzeria
    python3 docs/key-integration/restaurant-app/build.py --all

A restaurant = one folder under brands/<slug>/ (brand.json, data/*.json, optional img/ and mascot). The engine (template/) is shared:
the money rules, receipt checks, ordering flow, owner screen, legal pages, helper chat, install card and browse-before-sign-up all
come from the template, so a bug fix or a new feature is made once and every restaurant gets it on the next build.

Output goes to sites/key-technologies/<outDir>/ . Nothing is downloaded, installed or sent anywhere.
"""
import colorsys, copy, glob, html as _html, json, os, re, shutil, sys, urllib.parse

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
SITE = os.path.join(ROOT, 'sites', 'key-technologies')

# Words that must never appear in anything a guest reads (Shane's standing rules).
BANNED = [r'\bsell\b', r'\bsells\b', r'\bselling\b', r'\bsold\b', r'\bseller\b', r'\bproblems?\b', r'\bfrustrations?\b', r'\bclaude\b']

# ---------------------------------------------------------------- theme
# The Johnny Mac's palette is the reference. A new brand names its own primary and accent colour; every green in the app is
# rotated to the new primary hue and every teal to the new accent hue (lightness stays, so contrast stays about the same).
BASE_PRIMARY = '#078339'
BASE_ACCENT = '#6fd9ce'
GREEN_FAMILY = ['#8fbfa0', '#0b3d1f', '#e2f0e6', '#cfe3d3', '#eaf6ee', '#12301c', '#0c3a20', '#4f6a5a', '#06722f', '#f4faf6', '#06331d',
                '#0b6b34', '#072f1b', '#bfe6cc', '#0f5d34', '#0e4426', '#06240f', '#14703f', '#0b4a29', '#116b3c', '#0a4526', '#0b3d24',
                '#078339', '#fbfdfb', '#082d17', '#d9ecd9', '#bcd9c3', '#0f5d34',
                '#d9ead9', '#3f6a52', '#9db4a4', '#44574b', '#f1f8ee', '#e8f1e5', '#e9f5ee', '#2d4a1f', '#bfe8cf', '#106b3c', '#16241b']
ACCENT_FAMILY = ['#6fd9ce', '#1fb5a6', '#9be3da', '#8fe8dc', '#06201c', '#e8f6f2', '#9fe3d9', '#128a7f']
GREEN_RGB = [(143, 191, 160), (7, 131, 57), (6, 114, 47), (5, 40, 22), (5, 18, 10), (11, 61, 31), (4, 14, 8)]


def _hex2rgb(h):
    h = h.lstrip('#')
    if len(h) == 3:
        h = ''.join(c * 2 for c in h)
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def _rgb2hex(rgb):
    return '#%02x%02x%02x' % tuple(max(0, min(255, int(round(v)))) for v in rgb)


def _hls(rgb):
    return colorsys.rgb_to_hls(*[v / 255 for v in rgb])


def make_color_map(theme):
    """Return {old hex: new hex} for the whole palette (empty when the brand keeps the original colours)."""
    theme = theme or {}
    prim, acc = theme.get('primary', BASE_PRIMARY), theme.get('accent', BASE_ACCENT)
    over = {k.lower(): v for k, v in (theme.get('overrides') or {}).items()}
    mp = {}
    bh, bl, bs = _hls(_hex2rgb(BASE_PRIMARY))
    nh, nl, ns = _hls(_hex2rgb(prim))
    ah, al, as_ = _hls(_hex2rgb(BASE_ACCENT))
    bh2, _, bs2 = _hls(_hex2rgb(BASE_ACCENT))
    nh2, _, ns2 = _hls(_hex2rgb(acc))
    sat_p = (ns / bs) if bs else 1
    sat_a = (ns2 / bs2) if bs2 else 1

    def shift(hexv, dh, sr):
        r, g, b = _hex2rgb(hexv)
        h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
        h = (h + dh) % 1.0
        s = max(0.0, min(1.0, s * sr))
        return _rgb2hex([c * 255 for c in colorsys.hls_to_rgb(h, l, s)])
    if prim.lower() != BASE_PRIMARY:
        for c in GREEN_FAMILY:
            mp[c] = shift(c, nh - bh, min(sat_p, 1.4))
    if acc.lower() != BASE_ACCENT:
        for c in ACCENT_FAMILY:
            mp[c] = shift(c, nh2 - bh2, min(sat_a, 1.4))
    for k, v in over.items():
        mp[k] = v
    return mp


def apply_theme(text, theme):
    mp = make_color_map(theme)
    if not mp:
        return text
    rx = re.compile(r'#[0-9a-fA-F]{6}\b')
    text = rx.sub(lambda m: mp.get(m.group(0).lower(), m.group(0)), text)
    # the same greens written as rgba(r,g,b,a)
    prim = (theme or {}).get('primary', BASE_PRIMARY)
    if prim.lower() != BASE_PRIMARY:
        def rg(m):
            rgb = (int(m.group(1)), int(m.group(2)), int(m.group(3)))
            if rgb in GREEN_RGB:
                new = _hex2rgb(mp.get(_rgb2hex(rgb), _rgb2hex(rgb))) if _rgb2hex(rgb) in mp else None
                if new is None:
                    bh, bl, bs = _hls(_hex2rgb(BASE_PRIMARY))
                    nh, nl, ns = _hls(_hex2rgb(prim))
                    h, l, s = _hls(rgb)
                    h = (h + nh - bh) % 1.0
                    new = tuple(c * 255 for c in colorsys.hls_to_rgb(h, l, min(1, s * (ns / bs if bs else 1))))
                return 'rgba(%d,%d,%d,%s' % (round(new[0]), round(new[1]), round(new[2]), m.group(4))
            return m.group(0)
        text = re.sub(r'rgba\((\d+),\s*(\d+),\s*(\d+),([^)]*)', rg, text)
    return text


# ---------------------------------------------------------------- template engine
def _esc(v):
    return _html.escape(str(v), quote=False)


def _lookup(ctx, path):
    cur = ctx
    for part in path.split('.'):
        if isinstance(cur, dict) and part in cur:
            cur = cur[part]
        else:
            raise KeyError(path)
    return cur


def render(tpl, ctx, label=''):
    """{{path}} = text (HTML-escaped)   {{raw:path}} = as written   {{json:path}} = JSON for scripts   {{js:path}} = safe inside a single-quoted script string
       <!--IF path-->...<!--/IF path--> keeps the block only when the value is set (not empty / null / false)
       <!--IFNOT path-->...<!--/IFNOT path--> the opposite"""
    def block(m):
        neg, path, body = m.group(1) == 'IFNOT', m.group(2), m.group(3)
        try:
            val = _lookup(ctx, path)
        except KeyError:
            val = None
        on = bool(val)
        return body if on != neg else ''
    for _ in range(6):  # nested blocks
        new = re.sub(r'<!--(IF|IFNOT) ([\w.]+)-->(.*?)<!--/\1 \2-->', block, tpl, flags=re.S)
        if new == tpl:
            break
        tpl = new

    def sub(m):
        mode, path = m.group(1) or '', m.group(2)
        try:
            v = _lookup(ctx, path)
        except KeyError:
            raise SystemExit('%s: the brand does not define "%s" (needed by the template)' % (label, path))
        if mode == 'raw:':
            return str(v)
        if mode == 'js:':
            return str(v).replace('\\', '\\\\').replace("'", "\\'").replace('\n', ' ')
        if mode == 'json:':
            return json.dumps(v, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
        return _esc(v)
    return re.sub(r'\{\{(raw:|json:|js:)?([\w.]+)\}\}', sub, tpl)


# ---------------------------------------------------------------- brand loading
def load_brand(slug):
    bdir = os.path.join(HERE, 'brands', slug)
    b = json.load(open(os.path.join(bdir, 'brand.json'), encoding='utf-8'))
    b['_dir'] = bdir
    data = {}
    for f in glob.glob(os.path.join(bdir, 'data', '*.json')):
        data[os.path.basename(f)[:-5]] = json.load(open(f, encoding='utf-8'))
    b['data'] = data
    mp = os.path.join(bdir, 'mascot-symbol.svg')
    b['mascot_symbol'] = open(mp, encoding='utf-8').read().strip() if os.path.exists(mp) else None
    return b


TEAM_DEFAULTS = {
    'roles': [{'id': 'server', 'label': 'Server'}, {'id': 'bartender', 'label': 'Bartender'}, {'id': 'cook', 'label': 'Kitchen'},
              {'id': 'host', 'label': 'Host'}, {'id': 'manager', 'label': 'Manager'}],
    'channels': [{'id': 'all', 'name': 'Everyone', 'roles': '*'}, {'id': 'foh', 'name': 'Front of house', 'roles': ['server', 'bartender', 'host', 'manager']},
                 {'id': 'boh', 'name': 'Kitchen', 'roles': ['cook', 'manager']}, {'id': 'mgr', 'name': 'Managers', 'roles': ['manager']}],
    'cross': ['server>host', 'host>server', 'server>bartender', 'bartender>server'],
    'points': {'onTime': 1, 'pickup': 5, 'idea': 20, 'kudos': 2, 'kudosPerDay': 3},
    'rewards': [{'id': 'drink', 'label': 'Free staff drink', 'cost': 15, 'desc': 'On your next shift.'},
                {'id': 'meal', 'label': 'Staff meal', 'cost': 30, 'desc': 'One meal from the staff menu.'},
                {'id': 'pick', 'label': 'Pick your next shift', 'cost': 50, 'desc': 'A manager works with you on one shift of your choice.'}],
    'clock': {'lateGraceMin': 10},
    'ideaCategories': ['Food and menu', 'Service', 'Cleanliness and safety', 'Schedule and work', 'Guests and rewards', 'Something else'],
    'notice': ['Your manager and the owner can read team chat, schedules, swaps, ideas and your time records. Please keep it about work.',
               'Do not put pay, health, bank or card details in this app.',
               'Team points are a thank-you. They are not pay, they do not change your wages and they have no cash value.',
               'You may send an idea without your name. Talking with coworkers about pay or working conditions is your right, and nobody is punished for it here.',
               'This is a demo: it works on one device only.'],
}


GIFT_DEFAULTS = {'amounts': [25, 50], 'min': 10, 'max': 500, 'staffBonusPct': 0,
                 'bonus': {'per': 25, 'give': 5, 'until': '2027-01-31'},  # Shane 2026-12-27: every $25 in gift cards = a $5 bonus card, in every suite; the owner can change or switch it off ("bonus": null)
                 'expiryLine': 'This card does not expire.',
                 'noteLine': 'A gift card is credit toward a bill here. It has no cash value, cannot be replaced if lost, and is used for food and drinks. Questions? Please phone us.'}
SHOW_DEFAULTS = {'maxSeconds': 90, 'maxMB': 80,
                 'intro': 'Videos from the restaurant and the team.',
                 'emptyGuest': 'Videos are coming soon. Please check back.',
                 'tab': 'Videos', 'teamIntro': 'Share a short clip from work: a special, a good moment, a shout-out to a teammate.'}


PLAY_DEFAULTS = {'title': 'Play and Win', 'unit': 'Points', 'perDollar': 1, 'gameTitle': 'Catch Game', 'gameText': 'Catch as many as you can in 20 seconds.', 'gameSeconds': 20,
                 'cooldownHours': 168,
                 'rules': ['The wheel is free. Every member gets one free spin {every}. After each spin the app shows a countdown to the next one. No purchase is needed for your first spin. To keep spinning after that, send a receipt or place an order in the app between spins.',
                           'You must be signed in and old enough to be a member. Spins cannot be saved up, shared or traded.',
                           'Press Spin to turn the wheel slowly, then press Stop. Where it lands is decided by chance when you press Stop, not by your timing.',
                           'The wheel pays points, not money. Points have no cash value, cannot be bought or traded for money, and can only be used for the perks listed. Points do not expire unless we tell you first.',
                           'You also earn 1 point for every whole dollar you pay through this app. The game is just for fun and pays nothing.',
                           'A meet and greet depends on our schedule. We phone you to pick a day. The photo is for you; we ask first before using it anywhere.',
                           'We may change or end the wheel, the points or the perks at any time. This is a demo: spins and points are kept on this phone.']}


REVIEWS_DEFAULTS = {'publicMin': 5, 'links': {}}

# Texting windows (Shane 2026-12-17): marketing texts go out only in these local-time windows. days: 0 = Sunday ... 6 = Saturday; from/to are hours (24 h).
TEXTING_DEFAULTS = {'windows': [{'days': [1, 2, 3, 4, 5], 'from': 12, 'to': 17}, {'days': [0, 6], 'from': 12, 'to': 14}],
                    'windowsText': 'between 12 PM and 5 PM Monday to Friday, and between 12 PM and 2 PM on Saturday and Sunday'}
TZ_NAMES = {'America/Los_Angeles': 'Pacific time', 'America/Denver': 'Mountain time', 'America/Chicago': 'Central time', 'America/New_York': 'Eastern time'}


KTCREDIT = ('<p class="ktcredit" style="text-align:center;margin:0;padding:18px 16px 26px;font:600 13px/1.4 -apple-system,BlinkMacSystemFont,Helvetica Neue,Helvetica,Arial,sans-serif;color:inherit;opacity:.8">'
            'Built by <a href="https://keytechnologies.si/" style="color:inherit;text-decoration:none;font-weight:800"><img src="/brand/key-bar.svg" alt="" width="20" height="20" style="vertical-align:middle;margin:-3px 5px 0 2px"><span style="color:#22c0f7">Key</span><span style="color:#fff">Technologies</span><span style="color:#22c0f7">.si</span></a></p>')
CREDIT_PAGES = ('terms.html', 'privacy.html', 'accessibility.html', 'appetizers.html')


def add_credit(text):
    """Shane 2026-12-28: everything we build gives credit to KeyTechnologies.si at the bottom."""
    if 'ktcredit' in text or '</body>' not in text:
        return text
    return text.replace('</body>', KTCREDIT + '</body>', 1)


def harden_csp(html):
    """Security (2026-12-18): no 'unsafe-inline' for scripts. Every inline <script> is allowed by its own SHA-256 hash, so a script an attacker
    injects into the page cannot run. Unused outside hosts (analytics, tag manager, form handlers, PageSpeed) are taken out of the policy."""
    import hashlib, base64
    m = re.search(r'(<meta http-equiv="Content-Security-Policy" content=")([^"]*)(")', html)
    if not m:
        return html
    hashes = []
    for sm in re.finditer(r'<script(?![^>]*\ssrc=)([^>]*)>(.*?)</script>', html, re.S):
        if re.search(r'type="(application/ld\+json|application/json)"', sm.group(1)):
            continue
        h = "'sha256-" + base64.b64encode(hashlib.sha256(sm.group(2).encode('utf-8')).digest()).decode() + "'"
        if h not in hashes:
            hashes.append(h)
    pol = m.group(2)
    pol = re.sub(r"script-src [^;]*", "script-src 'self' " + ' '.join(hashes), pol)
    for host in ('https://www.googletagmanager.com', 'https://www.google-analytics.com', 'https://*.google-analytics.com', 'https://*.analytics.google.com',
                 'https://formspree.io', 'https://formsubmit.co', 'https://www.googleapis.com'):
        pol = pol.replace(' ' + host, '')
    return html[:m.start(2)] + pol + html[m.end(2):]


def slug_of(s):
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")


def derive(b):
    """All the small variants of the brand name, phone, etc. the templates ask for."""
    c = copy.deepcopy({k: v for k, v in b.items() if not k.startswith('_')})
    name = b['name']
    c.setdefault('closedDates', [])
    c.setdefault('toastUrl', '')
    c.setdefault('social', [])
    c.setdefault('accept', [])
    c['name_c'] = name.replace("'", '\u2019')
    c['name_u'] = name.replace("'", '\\u2019')
    low = name.lower()
    c['name_poss'] = name if low.endswith(("'s", '\u2019s')) else (name + "'" if low.endswith('s') else name + "'s")
    c['helper_c'] = b['helper']['name'].replace("'", '\u2019')
    c['helper_on'] = not b['helper'].get('hide', False)
    digits = re.sub(r'\D', '', b['phone'])
    c['phone_tel'] = '+1' + digits[-10:]
    c['kind_h'] = _esc(b['kind'])
    c['kind_and'] = b['kind'].replace('&', 'and')
    c['year_now_offset'] = b['since']
    import datetime as _dt
    c['years_now'] = _dt.date.today().year - int(b['since'])
    c['dollars_max'] = b['receipts']['maxTotalCents'] // 100
    c['theme_color'] = b['theme'].get('primaryDark', '#0b3d1f')
    # data blocks as JSON the page script reads
    d = b['data']
    for k in ['gifts', 'rewards', 'menu', 'locations', 'daypics', 'days', 'popular', 'gallery']:
        c['d_' + k] = d.get(k, [] if k != 'daypics' else {})
    sc = int((b.get('rewards') or {}).get('startCents') or 0)   # a welcome credit every new member starts with (Shane 2026-12-21: "Start everybody off with $2")
    c['start_cents'] = sc
    c['has_start'] = sc > 0
    c['start_usd'] = '$%d' % (sc // 100) if sc % 100 == 0 else '$%.2f' % (sc / 100)
    hm = {'title': b['legalName'], 'ogTitle': b['legalName'], 'description': 'Order ahead, see the menu, find a location and earn rewards at ' + b['legalName'] + '.', 'ogImage': (b.get('hero') or {}).get('landscape') or (b.get('hero') or {}).get('img', '')}
    hm.update(b.get('home') or {})
    c['home'] = hm
    c['site_base'] = 'https://keytechnologies.si/' + b['outDir'].strip('/') + '/'
    c['is_home'] = False
    c['browse_init'] = 'false'
    gr = {'cols': 4}
    gr.update(b.get('grid') or {})
    c['grid'] = gr
    c['has_gifts'] = bool(d.get('gifts'))
    no_photo = [g for g in d.get('gifts', []) if not g.get('img') and not g.get('hasPhoto')]
    c['photo_dishes'] = [[g['n'], g.get('photoNote', '')] for g in no_photo]
    c['photo_count'] = len(no_photo)
    c['gifts_count'] = len(d.get('gifts', []))
    c['name_upper'] = name.upper()
    c.setdefault('reservations', None)
    c.setdefault('waitlist', None)
    c['faceLogin'] = bool(b.get('faceLogin', True))
    c['tables_ui'] = bool(c['reservations'] or c['waitlist'])
    c['giftCards'] = None
    if b.get('giftCards') is not None:
        g = dict(GIFT_DEFAULTS)
        g.update(b['giftCards'] or {})
        if not g.get('prefix'):
            g['prefix'] = (re.sub(r'[^A-Za-z]', '', b['name']).upper() + 'XX')[:2]
        c['giftCards'] = g
    c['show'] = None
    if b.get('show') is not None:
        s = dict(SHOW_DEFAULTS)
        s.update(b['show'] or {})
        s.setdefault('title', 'The ' + b['name'] + ' Show')
        s.setdefault('button', 'Watch ' + re.sub(r'^The ', 'the ', s['title']))
        s['brandName'] = b['name']
        c['show'] = s
    c['d_show'] = b.get('data', {}).get('show', [])
    if c.get('hero', {}).get('plaque'):
        c['hero']['plaque'].setdefault('dir', 'column')
        c['hero']['plaque'].setdefault('font', '2.5cqw')
    c['backoffice'] = b.get('backoffice') is not None
    c['d_crm_sample'] = b.get('data', {}).get('crm_sample', [])
    if b.get('crm') is not None and c['d_crm_sample']:
        cr = {'templates': [
            {'name': 'Say hello', 'text': "Hi {business}!\n\nWe are {restaurant}, a {location} neighbor {distance} from you in {city}.\n\nWe would love to meet your team. Stop by for lunch or a game day.\n\nCall us any time:\n{phone}"},
            {'name': 'Team lunch', 'text': "Hi {business},\n\nThis is {restaurant} in {city}.\n\nIf your team ever needs a quick lunch or a place to get together, we are {distance} away.\n\nCall us and we will take care of you:\n{phone}"},
            {'name': 'Following up', 'text': "Hi {business},\n\nFollowing up from {restaurant}.\n\nWe would still love to have your team in.\n\nCall us any time:\n{phone}"}]}
        cr.update(b['crm'] or {})
        c['crm'] = cr
        c['crm_link'] = bool((b['crm'] or {}).get('link', True))
        c['crm_live'] = bool((b['crm'] or {}).get('live', False))
    else:
        c['crm'] = None
        c['crm_link'] = False
        c['crm_live'] = False
    mqb = b.get('mailqueue')
    if mqb is not None:
        mq = {'center': '', 'postal': '', 'miles': 10, 'daily': 10, 'templates': [
            {'name': 'Say hello', 'subject': 'A neighbor from {restaurant}',
             'body': "Hello {business} team,\n\nThis is {sender} at {restaurant}, {milesphrase}. We would love to meet your team. If you ever want a quick lunch or a place to get together, stop by or call us at {phone}.\n\n{restaurant}\n{postal}\n\nIf you would rather not hear from us, just reply no thanks and we will not write again."},
            {'name': 'Team lunch', 'subject': 'Lunch for your team, from {restaurant}',
             'body': "Hello {business} team,\n\nThis is {sender} at {restaurant}. If your team ever needs lunch or a place to get together, we are {milesphrase}. Call us at {phone} and we will help.\n\n{restaurant}\n{postal}\n\nIf you would rather not hear from us, just reply no thanks and we will not write again."}]}
        mq.update({'sms': {'body': 'Hi, this is {sender} at {restaurant}, about {miles} from you. If your team ever wants lunch or a place to get together, stop by or call {phone}. Reply STOP and we will not text again.'}})
        mq.update({'followDays': 3, 'sendEndpoint': '', 'follow': {'subject': 'Following up from {restaurant}',
            'body': "Hello {business} team,\n\nThis is {sender} at {restaurant}, following up on my note from a few days ago. We would still love to have your team in. Call us at {phone} any time.\n\n{restaurant}\n{postal}\n\nIf you would rather not hear from us, just reply no thanks and we will not write again."}})
        mq.update(mqb or {})
        def _sub(o):
            if isinstance(o, str):
                return o.replace('{start_usd}', c.get('start_usd', '')).replace('{first_pct}', str((b.get('rewards') or {}).get('firstBillPct', '')))
            if isinstance(o, list):
                return [_sub(x) for x in o]
            if isinstance(o, dict):
                return {k: _sub(v) for k, v in o.items()}
            return o
        mq = _sub(mq)
        _m = re.match(r'(https://[^/]+)', mq.get('sendEndpoint') or '')
        mq['sendOrigin'] = _m.group(1) if _m else ''
        mq['centerShort'] = re.sub(r',.*$', '', mq['center']) or c.get('city', '')
        c['mq'] = mq
        c['mq_here'] = not b.get('mqPrivate')
    else:
        c['mq_here'] = False
        c['mq'] = None
    c['d_wheel'] = b.get('data', {}).get('wheel', [])
    c['d_perks'] = b.get('data', {}).get('perks', [])
    c['texting'] = None
    if b.get('texting') is not None:
        tx = copy.deepcopy(TEXTING_DEFAULTS)
        tx.update(b['texting'] or {})
        tx['tzName'] = TZ_NAMES.get(b['timezone'], 'local time')
        c['texting'] = tx
    c['has_texting'] = bool(c['texting'])
    c['reviews'] = None
    if b.get('reviews') is not None:
        rv = copy.deepcopy(REVIEWS_DEFAULTS)
        rv.update(b['reviews'] or {})
        c['reviews'] = rv
    c['has_reviews'] = bool(c['reviews'])
    c['play'] = None
    if b.get('play') is not None and c['d_wheel'] and c['d_perks']:
        pl = copy.deepcopy(PLAY_DEFAULTS)
        pl.update(b['play'] or {})
        hrs = int(pl.get('cooldownHours') or 168)
        pl['cooldownHours'] = hrs
        pl['every'] = 'each time the countdown in the app ends'
        pl['rules'] = [r.replace('{every}', pl['every']) for r in pl['rules']]
        c['play'] = pl
    c['has_play'] = bool(c['play'])
    c['has_here'] = bool(b.get('here'))
    if c['has_here']:
        c['here'] = dict(b['here'], placeUsd='$%.2f' % (b['here']['placeCents'] / 100.0), radiusFt=int(round(b['here']['radiusM'] * 3.28084 / 10.0) * 10))
    c['has_lvrr'] = bool((b.get('platform') or {}).get('listed') and not (b.get('platform') or {}).get('example'))
    c['d_coupons'] = b.get('data', {}).get('coupons', [])
    c['has_coupons'] = bool(c['d_coupons'])
    c['analytics'] = bool(b.get('analytics'))
    c['locationMaps'] = bool(b.get('locationMaps'))
    cf = {'hours': 72, 'fine': 'Dine in only. Food, non-alcoholic drinks and desserts only. Not valid for alcohol. One coupon use per guest per day. Cannot be combined with other offers. Tax and gratuity are not free: you pay them.'}
    cf.update(b.get('coupons') or {})
    c['coupons'] = cf
    c['extras_row'] = bool(c['giftCards'] or c['show'])
    c['extras_row_class'] = 'two2' if (c['giftCards'] and c['show']) else 'two2 one'
    c['num_gc'] = 16 + (1 if b.get('reservations') else 0) + (1 if b.get('waitlist') else 0)
    c['num_show'] = c['num_gc'] + (1 if c['giftCards'] else 0)
    c['num_cpn'] = c['num_show'] + (1 if c['show'] else 0)
    c['num_play'] = c['num_cpn'] + (1 if b.get('data', {}).get('coupons') else 0)
    if b.get('team') is not None:
        t = copy.deepcopy(TEAM_DEFAULTS)
        for k, v in (b['team'] or {}).items():
            if isinstance(v, dict) and isinstance(t.get(k), dict):
                t[k].update(v)
            else:
                t[k] = v
        c['team'] = t
    else:
        c['team'] = None
    c['table_row_class'] = 'two2' if (c['reservations'] and c['waitlist']) else 'two2 one'
    c['num_res'] = 16
    c['num_wl'] = 16 + (1 if c['reservations'] else 0)
    c['num_rev'] = c['num_play'] + (1 if c['has_play'] else 0)
    c['num_contact'] = 16 + (1 if c['has_reviews'] else 0) + (1 if c['reservations'] else 0) + (1 if c['waitlist'] else 0) + (1 if c['giftCards'] else 0) + (1 if c['show'] else 0) + (1 if c['has_coupons'] else 0) + (1 if c['has_play'] else 0)
    ld_locs = []
    for l in d.get('locations', []):
        mm = re.match(r'(.+),\s*([A-Z]{2})\s+(\d{5})', l['a2'])
        ld_locs.append({'@type': 'Restaurant', 'name': b['legalName'] + ' - ' + l['n'], 'telephone': '+1-' + l['ph'], 'url': c['site_base'] + slug_of(l.get('short') or l['n']) + '.html',
                        'address': {'@type': 'PostalAddress', 'streetAddress': l['a1'], 'addressLocality': mm.group(1) if mm else l['a2'], 'addressRegion': mm.group(2) if mm else '', 'postalCode': mm.group(3) if mm else '', 'addressCountry': 'US'}})
    c['home_ld'] = json.dumps({'@context': 'https://schema.org', '@type': 'Organization', 'name': b['legalName'], 'url': c['site_base'], 'foundingDate': str(b['since']),
                               'logo': c['site_base'] + 'img/logo.png', 'telephone': '+1-' + b['phone'], 'subOrganization': ld_locs}, ensure_ascii=False).replace('</', '<\\/')
    c['d_itempics'] = d.get('itempics', {})
    c['d_itemdetails'] = d.get('itemdetails', {})
    sp = {}
    if b.get('samplePictures'):
        keys = [('special', 'special'), ('wing', 'wings'), ('burger', 'burger'), ('pizza', 'pizza'), ('ciabatta', 'sub'), ('pasta', 'pasta'), ('sandwich', 'sub'), ('sub', 'sub'),
                ('chicken fingers', 'tenders'), ('appetizer', 'appetizer'), ('fries', 'fries'), ('salad', 'salad'), ('kids', 'kids'), ('dessert', 'dessert'), ('shake', 'dessert'),
                ('dip', 'dips'), ('sauce', 'dips'), ('dressing', 'dips'), ('drink', 'drink'), ('beverage', 'drink')]
        for g in d.get('menu', []):
            cat = g['c'].lower()
            kind = next((v for k, v in keys if k in cat), 'special')
            for it in g['i']:
                nm = it[1].lower()
                k2 = kind
                if 'shake' in nm: k2 = 'dessert'
                elif 'cheesecake' in nm or ' cake' in nm or 'pudding' in nm or 'cobbler' in nm or 'tiramisu' in nm or 'toffee' in nm: k2 = 'cake'
                elif nm.endswith(' pie') or 'apple pie' in nm: k2 = 'pie'
                elif 'sauce' in cat or nm in ('mild', 'medium', 'hot', 'suicide', 'bbq', 'teriyaki', 'hot honey', 'honey mustard', 'cajun ranch', 'garlic parm', 'mango habanero') or 'lemon pepper' in nm: k2 = 'sauce' if 'dressing' not in cat else k2
                elif 'coleslaw' in nm: k2 = 'salad'
                elif any(w in nm for w in ('noodles', 'ravioli', 'mac and cheese', 'fettuccine', 'spaghetti')): k2 = 'pasta'
                elif 'chips' in nm: k2 = 'fries'
                elif 'pretzel' in nm: k2 = 'appetizer'
                sp[it[0]] = 'img/sample/' + k2 + '.svg'
    c['d_samplepics'] = sp
    c['site_pages'] = bool(b.get('sitePages', True) and d.get('locations'))
    c['order_tools'] = any(l.get('order', True) is not False for l in d.get('locations', []))
    c['order_locs'] = [{'id': l['id'], 'n': l['n']} for l in d.get('locations', []) if l.get('order', True) is not False]
    c['owner_tab_cols'] = 3
    c['menu_pics'] = 'false' if b.get('menuPictures') is False else 'true'
    c['owner_first_receipts'] = 'false' if c['tables_ui'] else 'true'
    c['owner_v1_hide'] = ' class="hide"' if c['tables_ui'] else ''
    c['loc_names'] = {l['id']: l['n'] for l in d.get('locations', [])}
    c['multi_loc'] = len(d.get('locations', [])) > 1
    c['loc_info'] = {l['id']: {'city': (l.get('a2','').split(',')[0].strip() or c.get('city','')), 'phone': l.get('ph',''), 'st': ((re.search(r',\s*([A-Z]{2})\b', l.get('a2','')) or [None, ''])[1]), 'lat': l.get('lat'), 'lng': l.get('lng'), 'addr': (l.get('a1','') + ', ' + l.get('a2','')).strip(', ')} for l in d.get('locations', [])}
    c.setdefault('bot', {}).setdefault('reserveLine', 'For a table, please call us and a person will help.')
    c['ovh_small'] = min(18.5, round(250 / ((len(name) + 13) * 0.54), 1))
    lg = c.setdefault('legal', {})
    lg['operator_h'] = _esc(b['legalName'] + ', ' + b['legal']['address'] + ', telephone ' + b['phone'])
    lg['contact_h'] = _esc(b['legalName'] + ', ' + b['legal']['address'] + '. Telephone ' + b['phone'] + '.')
    c['receipts']['perDayWord'] = {1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six'}.get(b['receipts']['perDay'], str(b['receipts']['perDay']))
    c['has_gallery'] = bool(d.get('gallery'))
    c['mascot_symbol'] = b['mascot_symbol'] or (
        '<symbol id="bison" viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="#ffffff" stroke="#0f5d34" stroke-width="4"/>'
        '<image href="img/logo.png" x="12" y="14" width="76" height="72" preserveAspectRatio="xMidYMid meet"/></symbol>')
    c['has_mascot'] = bool(b['mascot_symbol'])
    # locations summary + keyword lists for the helper
    c['bot_where_words'] = json.dumps(['where', 'address', 'location', 'directions', 'near'] + sum([l.get('keys', []) for l in d.get('locations', [])], []) + b.get('botWhereWords', []))
    # every address and phone number, as plain links (Shane 2026-12-23: easy to find, on every page)
    rows = []
    for l in d.get('locations', []):
        addr = l['a1'] + ', ' + l['a2']
        q = re.sub(r'\s*#\S+', '', addr)
        maps = 'https://www.google.com/maps/search/?api=1&query=' + urllib.parse.quote(q)
        tel = '+1' + re.sub(r'\D', '', l['ph'])[-10:]
        pic = ('<img class="limg" src="%s" alt="Illustration of the %s storefront" width="480" height="192" loading="lazy">' % (_esc(l['img']), _esc(l['n']))) if l.get('img') else ''
        rows.append('<div class="lrow">' + pic + '<b>%s</b><a class="laddr" href="%s" target="_blank" rel="noopener noreferrer" aria-label="%s, %s. Opens the map."><address>%s<br>%s</address></a><a class="lph" href="tel:%s" aria-label="Call %s at %s">%s</a></div>' % (
            _esc(l['n']), maps, _esc(l['n']), _esc(addr), _esc(l['a1']), _esc(l['a2']), tel, _esc(l['n']), _esc(l['ph']), _esc(l['ph'])))
    c['loc_block'] = '<div class="lblk">' + ''.join(rows) + '</div>' if rows else ''
    c['has_locs'] = bool(rows)
    # one green, zoomable map with a button per location (Shane 2026-12-23)
    mp = ''
    if rows and c.get('locationMaps'):
        locs = d.get('locations', [])
        def mq(l):
            return 'https://www.google.com/maps?q=' + urllib.parse.quote(re.sub(r'\s*#\S+', '', l['a1'] + ', ' + l['a2'])) + '&z=15&output=embed'
        tabs = ''.join('<button type="button" class="fmapt" data-src="%s" aria-pressed="%s">%s</button>' % (_esc(mq(l)), 'true' if i == 0 else 'false', _esc(l.get('short') or l['n'])) for i, l in enumerate(locs))
        mp = ('<div class="fmap"><div class="fmtabs" role="group" aria-label="Choose a location on the map">' + tabs + '</div>'
              '<div class="fmw"><iframe class="fmapf" title="Map of our locations. Drag to move, pinch or use the plus and minus buttons to zoom." loading="lazy" referrerpolicy="no-referrer" sandbox="allow-scripts allow-same-origin allow-popups" src="' + _esc(mq(locs[0])) + '"></iframe><div class="fmtint" aria-hidden="true"></div></div>'
              '<small class="fmn">Drag to move around. Pinch or use the plus and minus to zoom. Map by Google Maps.</small></div>')
    c['loc_map'] = mp
    c['bot_food_words'] = json.dumps(['menu', 'food', 'eat', 'hungry'] + b.get('botFoodWords', []))
    return c


# ---------------------------------------------------------------- build
def check_words(label, text):
    # only the visible text: skip scripts' variable names by checking the whole text but allow code identifiers listed below
    plain = re.sub(r'<script[^>]*>.*?</script>', lambda m: ' '.join(re.findall(r"""['"]([^'"]{12,})['"]""", m.group(0))), text, flags=re.S)
    plain = re.sub(r'<style[^>]*>.*?</style>', ' ', plain, flags=re.S)
    bad = []
    for rx in BANNED:
        for m in re.finditer(rx, plain, flags=re.I):
            bad.append(plain[max(0, m.start() - 30):m.end() + 30].replace('\n', ' '))
    if bad:
        raise SystemExit('%s: banned word(s) found: %s' % (label, bad[:3]))


def build(slug):
    b = load_brand(slug)
    ctx = derive(b)
    out = b['outDir'] if os.path.isabs(b['outDir']) else os.path.join(SITE, b['outDir'])
    os.makedirs(out, exist_ok=True)
    tdir = os.path.join(HERE, 'template')
    made = []
    for tf in sorted(os.listdir(tdir)):
        if tf.startswith('.'):
            continue
        if tf in ('appetizers.html', 'photo-list.html') and not ctx['has_gifts']:
            continue
        if tf == 'team.html' and not ctx['team']:
            continue
        if tf == 'crm.html' and not ctx['crm']:
            continue
        if tf == 'backoffice.html' and not ctx.get('backoffice'):
            continue
        if tf in ('mailqueue.html', 'database.html') and not ctx['mq']:
            continue
        if os.path.isdir(os.path.join(tdir, tf)):
            continue
        dest = out
        if tf in ('mailqueue.html', 'database.html') and b.get('mqPrivate'):
            # Shane 2026-12-26: the business search is a Key Technologies tool, not part of the restaurant's app: written to its own private folder
            dest = os.path.join(SITE, b['mqPrivate'])
            os.makedirs(os.path.join(dest, 'img'), exist_ok=True)
            _lg = os.path.join(out, 'img', 'logo-round.png')
            if os.path.exists(_lg):
                shutil.copy(_lg, os.path.join(dest, 'img', 'logo-round.png'))
        text = open(os.path.join(tdir, tf), encoding='utf-8').read()
        text = re.sub(r'<!--INCLUDE ([\w.]+)-->', lambda m: open(os.path.join(tdir, 'parts', m.group(1)), encoding='utf-8').read(), text)
        text = render(text, ctx, slug + '/' + tf)
        text = apply_theme(text, b['theme'])
        if tf.endswith('.html'):
            check_words(slug + '/' + tf, text)
            text = harden_csp(text)
            if tf in CREDIT_PAGES:
                text = add_credit(text)
        open(os.path.join(dest, tf), 'w', encoding='utf-8').write(text)
        made.append(tf)
        if tf == 'rewards.html':
            # the HOME page (Shane 2026-12-22): the same app, but it opens on the menu with no sign-up box on top, and carries the website's own share card
            ctx_h = dict(ctx, is_home=True, browse_init='true')
            th = open(os.path.join(tdir, tf), encoding='utf-8').read()
            th = re.sub(r'<!--INCLUDE ([\w.]+)-->', lambda m: open(os.path.join(tdir, 'parts', m.group(1)), encoding='utf-8').read(), th)
            th = render(th, ctx_h, slug + '/index.html')
            th = apply_theme(th, b['theme'])
            check_words(slug + '/index.html', th)
            th = harden_csp(th)
            open(os.path.join(out, 'index.html'), 'w', encoding='utf-8').write(th)
            made.append('index.html')
    if b.get('sitePages', True) and ctx['d_locations']:
        import pages as _pages
        made += _pages.build_pages(b, ctx, out, render, apply_theme, check_words, lambda _t: add_credit(harden_csp(_t)), tdir)
    # web-app manifest ("Add to Home Screen")
    man = {'name': b['name'] + ' Rewards', 'short_name': b['name'], 'description': 'Order ahead, send your receipt and earn rewards at ' + b['legalName'] + '.',
           'start_url': 'index.html', 'scope': './', 'display': 'standalone', 'orientation': 'portrait',
           'background_color': apply_theme('#0c3a20', b['theme']), 'theme_color': apply_theme('#0b3d1f', b['theme']),
           'icons': [{'src': 'img/app-icon-192.png', 'sizes': '192x192', 'type': 'image/png', 'purpose': 'any maskable'},
                     {'src': 'img/app-icon-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'any maskable'}]}
    open(os.path.join(out, 'manifest.webmanifest'), 'w', encoding='utf-8').write(json.dumps(man, ensure_ascii=False, separators=(',', ':')) + '\n')
    made.append('manifest.webmanifest')
    # pictures: brands/<slug>/img/ is copied into the output (Johnny Mac's pictures already live in place)
    src_img = os.path.join(b['_dir'], 'img')
    if os.path.isdir(src_img):
        shutil.copytree(src_img, os.path.join(out, 'img'), dirs_exist_ok=True)
    src_show = os.path.join(b['_dir'], 'show')
    if os.path.isdir(src_show):
        shutil.copytree(src_show, os.path.join(out, 'show'), dirs_exist_ok=True)
    if b.get('samplePictures'):
        shutil.copytree(os.path.join(tdir, 'sample'), os.path.join(out, 'img', 'sample'), dirs_exist_ok=True)
    os.makedirs(os.path.join(out, 'img', 'app'), exist_ok=True)
    pj = os.path.join(out, 'img', 'app', 'photos.js')
    if not os.path.exists(pj):
        open(pj, 'w').write('window.APP_PHOTOS={};\nwindow.APP_PHOTOS_TEMP={};\n')
    return out, made + ['(warnings: %d)' % report(slug, b, ctx, out)]


def report(slug, b, ctx, out):
    """Plain checks a human would forget: missing pictures, left-over starter text, unreadable colours."""
    warns = []
    paths = set()
    blob = json.dumps({k: v for k, v in ctx.items() if not k.startswith('_')}, ensure_ascii=False)
    for m in re.finditer(r'img/[A-Za-z0-9_./-]+\.(?:jpg|jpeg|png|webp|svg)', blob):
        paths.add(m.group(0))
    for p in ['img/logo.png', 'img/logo-round.png', 'img/apple-touch-icon.png', 'img/app-icon-192.png', 'img/app-icon-512.png']:
        paths.add(p)
    gal = ctx.get('d_gallery') or []
    for g in gal:
        for it in g[1]:
            if it[0] and not it[0].startswith('img/'):
                paths.add('img/inside/' + it[0] + '.jpg')
    for p in sorted(paths):
        if not os.path.exists(os.path.join(out, p)):
            warns.append('missing picture: ' + p)
    for token in ['Your Restaurant', 'Your City', 'Month Day, Year', '555-010-0100', 'a lawyer must write']:
        if token in blob:
            warns.append('still has starter text: ' + token)
    prim = (b['theme'] or {}).get('primary', BASE_PRIMARY)
    r, g, bl = _hex2rgb(prim)
    lum = lambda c: (lambda v: v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4)(c / 255)
    L = 0.2126 * lum(r) + 0.7152 * lum(g) + 0.0722 * lum(bl)
    if (1.05) / (L + 0.05) < 4.5 and (L + 0.05) / 0.05 < 4.5:
        warns.append('primary colour %s is too light for white text and too dark for black text: pick a stronger colour' % prim)
    if not ctx['legal'].get('effective') or 'Month' in ctx['legal']['effective']:
        warns.append('legal pages have no effective date')
    for w in warns:
        print('  WARNING', slug + ':', w)
    return len(warns)


if __name__ == '__main__':
    args = sys.argv[1:]
    if not args:
        raise SystemExit(__doc__)
    slugs = sorted(x for x in os.listdir(os.path.join(HERE, 'brands')) if not x.startswith('_')) if args == ['--all'] else args
    for s in slugs:
        out, made = build(s)
        print('built', s, '->', os.path.relpath(out, ROOT), '(%d files)' % len(made))
