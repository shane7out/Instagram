"""Website pages for a restaurant (Shane 2026-12-24): text menu, one page per location, events, catering, jobs, merch, and a sitemap.
They are plain pages with real text and schema.org data so search engines can read them. Every fact comes from the brand's data files:
nothing is invented. They stay noindex until brand.json says seo.index = true (see JOHNNY_MACS_REWARDS_SEO_PLAN.md)."""
import json, os, re, html as _html


def _e(v):
    return _html.escape(str(v), quote=True)


def slug_of(s):
    return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')


DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']


def _hhmm(h):
    h = int(h)
    return '23:59' if h >= 24 else '%02d:00' % h


def _price(c):
    return '$%d.%02d' % (c // 100, c % 100)


FORM_JS = r"""<script>
(function(){
 var OKEY='__OKEY__';
 function ost(){try{var o=JSON.parse(localStorage.getItem(OKEY)||'null');if(o&&o.receipts)return o}catch(e){}return{members:{},receipts:[],settings:{auto:false}}}
 [].forEach.call(document.querySelectorAll('form.req'),function(f){
  f.addEventListener('submit',function(ev){ev.preventDefault();var msg=f.querySelector('.msg'),d={};[].forEach.call(f.elements,function(x){if(!x.name)return;d[x.name]=x.type==='checkbox'?x.checked:String(x.value||'').trim().slice(0,600)});
   var need=(f.getAttribute('data-need')||'').split(',').filter(Boolean),bad=need.filter(function(k){return !d[k]});
   if(bad.length){msg.className='err msg';msg.textContent='Please fill in: '+bad.map(function(k){var l=f.querySelector('[name='+k+']');return l?l.getAttribute('data-label'):k}).join(', ')+'.';return}
   var ph=(d.phone||'').replace(/\D/g,'');if(d.phone!==undefined&&d.phone&&ph.length<10){msg.className='err msg';msg.textContent='Please type a 10-digit phone number.';return}
   var o=ost();o.inquiries=o.inquiries||[];o.inquiries.push({id:'Q'+Date.now().toString(36),kind:f.getAttribute('data-kind'),at:Date.now(),f:d});if(o.inquiries.length>300)o.inquiries=o.inquiries.slice(-300);try{localStorage.setItem(OKEY,JSON.stringify(o))}catch(e){}
   f.querySelector('.go').disabled=true;msg.className='thanks msg';msg.textContent=f.getAttribute('data-thanks')})});
})();
</script>"""


def _field(name, label, kind='text', need=False, ph='', opts=None, extra=''):
    lab = '<label for="f_%s">%s%s</label>' % (name, _e(label), ' (needed)' if need else '')
    if kind == 'textarea':
        inp = '<textarea id="f_%s" name="%s" data-label="%s" maxlength="600" placeholder="%s"></textarea>' % (name, name, _e(label), _e(ph))
    elif kind == 'select':
        inp = '<select id="f_%s" name="%s" data-label="%s">%s</select>' % (name, name, _e(label), ''.join('<option>%s</option>' % _e(o) for o in opts))
    else:
        t = {'tel': 'tel inputmode="tel"', 'email': 'email', 'date': 'date', 'number': 'number min="1" max="2000"'}.get(kind, 'text')
        inp = '<input id="f_%s" name="%s" type=%s data-label="%s" maxlength="120" placeholder="%s" %s>' % (name, name, t, _e(label), _e(ph), extra)
    return lab + inp


_MSHAPES = {
 'tee': '<path d="M60 30 L85 22 Q100 38 115 22 L140 30 L174 64 L150 90 L138 78 L138 174 L62 174 L62 78 L50 90 L26 64 Z" fill="{c}" stroke="#000" stroke-opacity=".25"/>',
 'hoodie': '<path d="M58 40 Q100 4 142 40 L176 74 L160 156 L142 146 L142 178 L58 178 L58 146 L40 156 L24 74 Z" fill="{c}" stroke="#000" stroke-opacity=".25"/><path d="M78 30 Q100 62 122 30" fill="none" stroke="#000" stroke-opacity=".3" stroke-width="3"/><rect x="72" y="134" width="56" height="28" rx="8" fill="#000" fill-opacity=".14"/>',
 'cap': '<path d="M40 124 Q40 52 100 52 Q160 52 160 124 Z" fill="{c}" stroke="#000" stroke-opacity=".25"/><path d="M28 124 Q100 108 192 132 Q170 154 100 142 Q58 138 28 124 Z" fill="{c}" stroke="#000" stroke-opacity=".35"/>',
 'pint': '<path d="M58 28 L142 28 L130 172 Q100 182 70 172 Z" fill="{c}" fill-opacity=".55" stroke="#fff" stroke-opacity=".7" stroke-width="3"/><path d="M64 40 L136 40" stroke="#fff" stroke-opacity=".8" stroke-width="3"/>',
 'mug': '<rect x="48" y="44" width="92" height="116" rx="12" fill="{c}" stroke="#000" stroke-opacity=".25"/><path d="M140 66 Q176 66 176 102 Q176 138 140 138" fill="none" stroke="{c}" stroke-width="12"/>',
 'koozie': '<rect x="58" y="40" width="84" height="124" rx="14" fill="{c}" stroke="#000" stroke-opacity=".25"/><rect x="58" y="40" width="84" height="12" rx="6" fill="#000" fill-opacity=".18"/>',
 'sticker': '<circle cx="100" cy="100" r="78" fill="{c}" stroke="#fff" stroke-width="8"/><circle cx="100" cy="100" r="78" fill="none" stroke="#000" stroke-opacity=".2"/>',
 'tote': '<path d="M70 70 Q70 24 100 24 Q130 24 130 70" fill="none" stroke="#8a7a45" stroke-width="8"/><rect x="40" y="64" width="120" height="112" rx="6" fill="{c}" stroke="#000" stroke-opacity=".25"/>',
}
_MLOGO = {'tee': (68, 62, 64), 'hoodie': (70, 62, 60), 'cap': (76, 62, 48), 'pint': (72, 70, 56), 'mug': (62, 70, 64), 'koozie': (68, 66, 64), 'sticker': (46, 46, 108), 'tote': (60, 84, 80)}

def _merch_svg(it, ctx):
    s = it.get('shape', 'tee')
    x, y, z = _MLOGO.get(s, (68, 62, 64))
    return ('<svg class="mimg" viewBox="0 0 200 200" role="img" aria-label="%s preview">%s<image href="img/logo-round.png" x="%d" y="%d" width="%d" height="%d"/></svg>'
            % (_e(it['name']), _MSHAPES.get(s, _MSHAPES['tee']).replace('{c}', it.get('color', '#0b3d1f')), x, y, z, z))

def build_pages(b, ctx, out, render, apply_theme, check_words, harden_csp, tdir):
    d = b['data']
    locs = d.get('locations', [])
    name, legal = b['name'], b['legalName']
    base = ctx['site_base']
    seo = b.get('seo') or {}
    robots = 'index,follow' if seo.get('index') else 'noindex,nofollow'
    shell = open(os.path.join(tdir, 'site', 'page.html'), encoding='utf-8').read()
    for l in locs:
        l['_slug'] = slug_of(l.get('short') or l['n']) 
    pages = []  # (file, nav label)
    # one page per dish (Shane 2026-12-26: "if people look for a pepperoni pizza it pops up with all the details ... on Google and AI")
    SKIP = ('Featured Items', 'Sides', 'Dressing Sides')
    dishes, seen = [], set()
    pics, det = d.get('itempics', {}), d.get('itemdetails', {})
    for g in d.get('menu', []):
        if g['c'] in SKIP:
            continue
        for it in g['i']:
            if it[3] is None or it[0] in seen:
                continue
            seen.add(it[0])
            sl = 'dish-' + slug_of(it[1])
            if any(x['slug'] == sl for x in dishes):
                continue  # the same dish name in two sections (Toast lists the 6 inch cheese pizza twice): one page
            dishes.append({'id': it[0], 'name': it[1], 'cents': it[3], 'sec': g['c'], 'slug': sl, 'oos': len(it) > 4 and it[4] == 'oos'})
    dish_slug = {x['id']: x['slug'] for x in dishes}

    # ---------- body builders
    def hours_table(l):
        return '<table class="hrs">' + ''.join('<tr><td>%s</td><td>%s</td></tr>' % (_e(r[0]), _e(r[1])) for r in l['ht']) + '</table>'

    def loc_body(l):
        m = re.match(r'(.+),\s*([A-Z]{2})\s+(\d{5})', l['a2'])
        town, st, zp = (m.group(1), m.group(2), m.group(3)) if m else (l['a2'], '', '')
        q = re.sub(r'\s*#\S+', '', l['a1'] + ', ' + l['a2'])
        maps = 'https://www.google.com/maps/search/?api=1&query=' + __import__('urllib.parse').parse.quote(q)
        tel = '+1' + re.sub(r'\D', '', l['ph'])[-10:]
        order = l.get('order', True) is not False
        h = '<h1>%s</h1><p class="lead">%s, %s, %s</p>' % (_e(l['n']), _e(legal), _e(town), _e(st))
        if l.get('img'):
            h += '<img class="phero" src="%s" alt="Illustration of the %s storefront, %s" width="480" height="192">' % (_e(l['img']), _e(l['n']), _e(l['a1']))
        h += '<h2>Address and phone</h2><p><a href="%s" target="_blank" rel="noopener noreferrer"><b>%s, %s</b></a><br><a href="tel:%s"><b>%s</b></a></p>' % (maps, _e(l['a1']), _e(l['a2']), tel, _e(l['ph']))
        h += '<h2>Hours</h2>' + hours_table(l) + ('<p>%s</p>' % _e(l['hh']) if l.get('hh') else '')
        if l.get('note'):
            h += '<p>%s</p>' % _e(l['note'])
        h += '<div class="btnrow">' + ('<a class="pb" href="index.html">Order ahead</a>' if order else '<a class="pb" href="tel:%s">Call to order</a>' % tel) + '<a class="pb alt" href="menu.html">See the menu</a><a class="pb alt" href="%s" target="_blank" rel="noopener noreferrer">Directions</a></div>' % maps
        h += '<h2>Join the rewards</h2><p>Earn rewards on every bill and get a welcome offer. <a href="index.html">Sign up in the app</a>.</p>'
        ld = {'@context': 'https://schema.org', '@type': 'Restaurant', 'name': legal + ' - ' + l['n'], 'url': base + l['_slug'] + '.html', 'telephone': '+1-' + l['ph'],
              'servesCuisine': ['Pizza', 'Chicken wings', 'Pasta'], 'hasMenu': base + 'menu.html',
              'address': {'@type': 'PostalAddress', 'streetAddress': l['a1'], 'addressLocality': town, 'addressRegion': st, 'postalCode': zp, 'addressCountry': 'US'},
              'parentOrganization': {'@type': 'Organization', 'name': legal}}
        if l.get('img'):
            ld['image'] = base + l['img']
        spec = []
        for di, hh in enumerate(l.get('h') or []):
            if hh:
                spec.append({'@type': 'OpeningHoursSpecification', 'dayOfWeek': DAYS[di], 'opens': _hhmm(hh[0]), 'closes': _hhmm(hh[1])})
        if spec:
            ld['openingHoursSpecification'] = spec
        return h, ld

    def menu_body():
        h = '<h1>%s menu</h1><p class="lead">Pizza, wings, pasta, sandwiches and more. Prices can differ by location. The price at the register is final.</p><div class="btnrow"><a class="pb" href="index.html">Order ahead</a></div>' % _e(name)
        for g in d.get('menu', []):
            h += '<h2 class="mcat">%s</h2>' % _e(g['c'])
            for it in g['i']:
                pr = _price(it[3]) if it[3] is not None else ''
                nm = ('<a href="%s.html">%s</a>' % (dish_slug[it[0]], _e(it[1]))) if it[0] in dish_slug else _e(it[1])
                h += '<div class="mit"><b>%s</b><span>%s</span>%s</div>' % (nm, _e(pr), ('<p>%s</p>' % _e(it[2])) if it[2] else '')
        return h, None

    town0 = ''
    if locs:
        m0 = re.match(r'(.+),\s*([A-Z]{2})\s+(\d{5})', locs[0]['a2'])
        town0 = (m0.group(1) + ', ' + m0.group(2)) if m0 else locs[0]['a2']

    def dish_body(x):
        e = det.get(x['id'], {})
        desc = e.get('d', '')
        img = e.get('img') or pics.get(x['id'])
        h = '<h1>%s</h1><p class="lead">%s at %s, %s</p>' % (_e(x['name']), _e(_price(x['cents'])), _e(legal), _e(town0))
        if img:
            h += '<img class="phero" src="%s" alt="%s at %s" width="480" height="360">' % (_e(img), _e(x['name']), _e(legal))
        if desc:
            h += '<p>%s</p>' % _e(desc)
        if e.get('ing'):
            h += '<h2>What is in it</h2><p>%s</p>' % _e(e['ing'])
        if e.get('how'):
            h += '<h2>How it is made</h2><p>%s</p>' % _e(e['how'])
        if x['oos']:
            h += '<p><b>Out of stock right now.</b></p>'
        h += '<div class="btnrow"><a class="pb" href="index.html?dish=%s">Order this</a><a class="pb alt" href="menu.html">See the full menu</a><a class="pb alt" href="tel:%s">Call %s</a></div>' % (_e(x['id']), ctx['phone_tel'], _e(b['phone']))
        h += '<h2>Where to find it</h2><p>' + ' | '.join('<a href="%s.html">%s</a>' % (l['_slug'], _e(l['n'])) for l in locs) + '</p><p>Prices can differ by location. The price at the register is final.</p>'
        ld = {'@context': 'https://schema.org', '@type': 'Restaurant', 'name': legal, 'url': base, 'telephone': '+1-' + b['phone'], 'hasMenu': {'@type': 'Menu', 'url': base + 'menu.html', 'hasMenuSection': {'@type': 'MenuSection', 'name': x['sec'], 'hasMenuItem': {
              '@type': 'MenuItem', 'name': x['name'], 'url': base + x['slug'] + '.html', 'offers': {'@type': 'Offer', 'price': '%d.%02d' % (x['cents'] // 100, x['cents'] % 100), 'priceCurrency': 'USD', 'availability': 'https://schema.org/' + ('OutOfStock' if x['oos'] else 'InStock')}}}}}
        if desc:
            ld['hasMenu']['hasMenuSection']['hasMenuItem']['description'] = desc
        if img:
            ld['hasMenu']['hasMenuSection']['hasMenuItem']['image'] = base + img
        return h, ld

    def events_body():
        h = '<h1>Events and specials at %s</h1><p class="lead">What is happening every week.</p>' % _e(name)
        for l in locs:
            if re.search(r'live band|live music|trivia|karaoke', (l.get('note') or ''), re.I):
                h += '<h2>%s</h2><p>%s</p><p><a href="%s.html">Hours and address</a></p>' % (_e(l['n']), _e(l['note']), l['_slug'])
        hh = {l['hh'] for l in locs if l.get('hh')}
        if hh:
            h += '<h2>Happy hour</h2><p>%s. Ask a team member for the details.</p>' % _e(', '.join(sorted(hh)))
        h += '<h2>Specials by day</h2>'
        for day in d.get('days', []):
            h += '<p><b>%s: %s.</b> %s</p>' % (_e(day[0]), _e(day[1]), _e(day[2]))
        ev = d.get('events') or []
        if ev:
            h += '<h2>Coming up</h2>'
            for e in ev:
                h += '<p><b>%s: %s.</b> %s</p>' % (_e(e.get('date', '')), _e(e.get('title', '')), _e(e.get('text', '')))
        return h, None

    def form_page(kind, title, lead, fields, need, thanks, consent=None):
        h = '<h1>%s</h1><p class="lead">%s</p><form class="req" data-kind="%s" data-need="%s" data-thanks="%s" novalidate>' % (_e(title), _e(lead), kind, ','.join(need), _e(thanks))
        h += ''.join(fields)
        if consent:
            h += '<label class="ck"><input type="checkbox" name="consent" data-label="Permission"><span>%s</span></label>' % _e(consent)
        h += '<p class="msg" role="alert" aria-live="polite"></p><div class="btnrow"><button class="pb go" type="submit">Send</button></div></form><p>Prefer to talk? Call <a href="tel:%s"><b>%s</b></a>.</p>' % (ctx['phone_tel'], _e(b['phone']))
        return h, None

    locopts = [l['n'] for l in locs]
    def catering_body():
        return form_page('catering', 'Catering and big groups', 'Tell us about your event. A person will call you to talk about what is possible. Nothing is booked until we talk.',
            [_field('name', 'Your name', need=True), _field('phone', 'Phone', 'tel', need=True), _field('date', 'Date of the event', 'date'), _field('guests', 'About how many people', 'number'),
             _field('loc', 'Which location', 'select', opts=locopts), _field('details', 'What are you planning?', 'textarea', ph='Pickup or in our restaurant, food you like, anything we should know')],
            ['name', 'phone'], 'Thank you. We got your note. A person will call you.', 'Yes, you may call or text me about this request. Msg and data rates may apply. Reply STOP to stop texts.')

    def jobs_body():
        return form_page('job', 'Work with us', 'Tell us about you and what kind of work you would like. A manager will contact you. This is not a job offer.',
            [_field('name', 'Your name', need=True), _field('phone', 'Phone', 'tel', need=True), _field('loc', 'Which location', 'select', opts=locopts),
             _field('work', 'What kind of work interests you?', 'text', ph='Kitchen, front of house, bar, driving, anything'), _field('about', 'A little about you', 'textarea', ph='Experience, days and hours you can work')],
            ['name', 'phone'], 'Thank you. We got your note. A manager will contact you.')

    def merch_body():
        items = d.get('merch') or []
        if not items:
            h, _x = form_page('merch', '%s merch' % name, 'Shirts and more are on the way. Leave your name and phone, and we will tell you when they are here.',
                [_field('name', 'Your name', need=True), _field('phone', 'Phone', 'tel', need=True), _field('want', 'What would you like to see?', 'text', ph='T-shirt, hat, hoodie')],
                ['name', 'phone'], 'Thank you. We will tell you when merch is here.', 'Yes, you may text me once when merch is available. Msg and data rates may apply. Reply STOP to stop texts.')
            return h, None
        h = '<h1>%s merch</h1><p class="lead">Ask for these at any location, or call us to reserve. Payment is taken at the restaurant.</p>' % _e(name)
        if any(i.get('shape') for i in items):
            h += '<p class="mnote">These are design previews. The final products and sizes come from the restaurant.</p><div class="mgrid">'
            for it in items:
                h += '<div class="mcard">%s<b>%s</b>%s<p>%s</p></div>' % (_merch_svg(it, ctx), _e(it['name']), ('<span>%s</span>' % _e(_price(it['price']))) if it.get('price') is not None else '', _e(it.get('text', '')))
            h += '</div>'
        else:
          for it in items:
            h += '<div class="mit"><b>%s</b><span>%s</span><p>%s</p></div>' % (_e(it['name']), _e(_price(it['price'])) if it.get('price') is not None else '', _e(it.get('text', '')))
        h += '<p>To reserve one, call <a href="tel:%s"><b>%s</b></a>.</p>' % (ctx['phone_tel'], _e(b['phone']))
        return h, None

    spec = [('menu.html', 'Menu', 'menu', menu_body, '%s menu | %s' % (name, legal), 'Pizza, wings, pasta, sandwiches and more at %s. See every item and price.' % legal)]
    for l in locs:
        spec.append((l['_slug'] + '.html', l.get('short') or l['n'], l['id'], (lambda l=l: loc_body(l)), '%s, %s | %s' % (legal, l['n'], re.sub(r',?\s*\d{5}$', '', l['a2'])), '%s at %s, %s. Hours, phone, directions and online ordering.' % (legal, l['a1'], l['a2'])))
    for x in dishes:
        dd = det.get(x['id'], {}).get('d', '')
        ttl = '%s, %s | %s' % (x['name'], town0.replace(', ', ' '), name)
        ds = ('%s at %s in %s: %s. %s Order ahead or call %s.' % (x['name'], legal, town0, _price(x['cents']), (dd.rstrip('.') + '.') if dd else '', b['phone'])).replace('  ', ' ')
        ttl = ttl.replace('"', '\u201d')  # an inch mark (6") must not close the quote of the page title and description tags
        ds = ds.replace('"', '\u201d')
        spec.append((x['slug'] + '.html', x['name'], 'dish', (lambda x=x: dish_body(x)), ttl, ds[:300]))
    spec += [('events.html', 'Events', 'events', events_body, 'Events, specials and happy hour | %s' % legal, 'Weekly specials, happy hour and live music at %s.' % legal),
             ('catering.html', 'Catering', 'catering', catering_body, 'Catering and big groups | %s' % legal, 'Plan catering or a big group with %s. Tell us about your event and a person will call you.' % legal),
             ('jobs.html', 'Jobs', 'jobs', jobs_body, 'Work with us | %s' % legal, 'Tell %s about the work you would like to do.' % legal),
             ('merch.html', 'Merch', 'merch', merch_body, '%s merch' % legal, 'Shirts and more from %s.' % legal)]
    nav = ''.join('<a href="%s">%s</a>' % (f, _e(lab)) for f, lab, _k, _fn, _t, _d in spec if _k != 'dish') + '<a href="index.html">Rewards</a>'
    made = []
    for f, lab, key, fn, title, desc in spec:
        body, ld = fn()
        needs_js = 'class="req"' in body
        c2 = dict(ctx, page_title=title, page_desc=desc, page_url=base + f, page_image=base + (next((l['img'] for l in locs if l.get('img')), 'img/logo.png')), robots=robots,
                  site_nav=nav, page_body=body,
                  page_ld=('<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False).replace('</', '<\\/') + '</script>') if ld else '',
                  page_script=FORM_JS.replace('__OKEY__', b['storage']['owner']) if needs_js else '')
        text = render(shell, c2, b['slug'] + '/' + f)
        text = apply_theme(text, b['theme'])
        check_words(b['slug'] + '/' + f, text)
        text = harden_csp(text)
        open(os.path.join(out, f), 'w', encoding='utf-8').write(text)
        made.append(f)
    # sitemap (served only once the site has its own address and indexing is on)
    urls = [base] + [base + f for f in made]
    open(os.path.join(out, 'sitemap.xml'), 'w', encoding='utf-8').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join('<url><loc>%s</loc></url>\n' % _e(u) for u in urls) + '</urlset>\n')
    made.append('sitemap.xml')
    return made
