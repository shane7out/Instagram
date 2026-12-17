#!/usr/bin/env python3
"""Start a new restaurant from the starter brand.

    python3 docs/key-integration/restaurant-app/new_restaurant.py <slug> "Restaurant Name" [--primary "#b3261e"] [--accent "#ffb347"]

Makes brands/<slug>/ (brand.json, data/*.json, placeholder pictures), then builds sites/key-technologies/<slug>-demo/ so you can look at it
straight away. Then edit brand.json and data/*.json, drop the real logo and photos into brands/<slug>/img/ (same file names as the placeholders),
and run build.py <slug> again. README.md lists what to collect and what a lawyer must check before launch.
"""
import json, os, re, shutil, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))

def main():
    a = sys.argv[1:]
    if len(a) < 2:
        raise SystemExit(__doc__)
    slug, name = a[0], a[1]
    opt = {a[i]: a[i + 1] for i in range(2, len(a) - 1, 2)}
    if not re.fullmatch(r'[a-z0-9][a-z0-9-]{1,40}', slug):
        raise SystemExit('slug: lower-case letters, numbers and dashes only, for example "marios-pizza"')
    dst = os.path.join(HERE, 'brands', slug)
    if os.path.exists(dst):
        raise SystemExit('brands/%s already exists. Choose another slug, or edit that brand.' % slug)
    shutil.copytree(os.path.join(HERE, 'brands', '_starter'), dst)
    b = json.load(open(os.path.join(dst, 'brand.json')))
    pre = ''.join(w[0] for w in re.findall(r'[A-Za-z0-9]+', name))[:3].lower() or 'rs'
    b.update({'slug': slug, 'outDir': slug + '-demo', 'name': name, 'legalName': name})
    b['storage'] = {'app': pre + '_rewards_demo_v1', 'owner': pre + '_owner_demo_v1', 'pending': pre + '_pending_v1', 'photolist': pre + '_photolist_v1'}
    b['theme']['primary'] = opt.get('--primary', b['theme']['primary'])
    b['theme']['accent'] = opt.get('--accent', b['theme']['accent'])
    json.dump(b, open(os.path.join(dst, 'brand.json'), 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
    js = os.path.join(HERE, 'tools', 'make_placeholder_images.js')
    r = subprocess.run(['node', js, os.path.join(dst, 'img'), name, b['theme']['primary'], b['theme']['accent']],
                       env=dict(os.environ, NODE_PATH=subprocess.run(['npm', 'root', '-g'], capture_output=True, text=True).stdout.strip()),
                       capture_output=True, text=True)
    print(r.stdout.strip() or r.stderr.strip()[:300])
    sys.path.insert(0, HERE)
    import build
    out, made = build.build(slug)
    print('built', os.path.relpath(out, build.ROOT), '-> open /%s/rewards.html' % b['outDir'])
    print('next: edit brands/%s/brand.json and data/*.json (see README.md), replace the pictures in brands/%s/img/, run build.py %s' % (slug, slug, slug))

main()
