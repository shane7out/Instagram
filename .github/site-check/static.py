import os,re,sys,collections,html
from urllib.parse import urlparse,urldefrag
import os as _o
root=_o.environ.get('SITE_ROOT','sites/key-technologies')
_o.chdir(root); root='.'
pages=[]
for d,_,fs in os.walk(root):
    if '/fonts' in d: continue
    for f in fs:
        if f.endswith('.html'): pages.append(os.path.join(d,f)[2:])
pages.sort()
def read(p): return open(p,encoding='utf-8',errors='replace').read()
ids={}
for p in pages:
    t=read(p); ids[p]=set(re.findall(r'\bid=["\']([^"\']+)["\']',t))
titles=collections.defaultdict(list); issues=[]
sm=read('sitemap.xml'); smurls=set(re.findall(r'<loc>https?://[^/]+/?([^<]*)</loc>',sm))
for p in pages:
    t=read(p); noidx=bool(re.search(r'<meta[^>]+robots[^>]+noindex',t,re.I))
    ti=re.search(r'<title>(.*?)</title>',t,re.S); ti=html.unescape(ti.group(1).strip()) if ti else None
    titles[ti].append(p)
    if not ti: issues.append((p,'no title'))
    elif len(ti)>70: issues.append((p,f'title long {len(ti)}'))
    md=re.search(r'<meta[^>]+name=["\']description["\'][^>]+content=["\']([^"\']*)',t,re.I)
    if not noidx:
        if not md: issues.append((p,'no meta description'))
        elif len(md.group(1))>170: issues.append((p,f'description long {len(md.group(1))}'))
        if not re.search(r'rel=["\']canonical',t): issues.append((p,'no canonical'))
        if p not in smurls and (p[:-10] if p.endswith('/index.html') else p) not in smurls and (p[:-10] if p.endswith('/index.html') else p)+'/' not in smurls and p!='index.html' and not p.startswith('guides/index') : issues.append((p,'indexable but not in sitemap'))
    h1=len(re.findall(r'<h1[\s>]',t))
    if h1!=1 and not noidx: issues.append((p,f'h1 count {h1}'))
    for m in re.finditer(r'<img\b[^>]*>',t):
        if not re.search(r'\balt=',m.group(0)): issues.append((p,'img without alt: '+m.group(0)[:70]))
    if not re.search(r'name=["\']viewport',t): issues.append((p,'no viewport'))
    if re.search(r'shane@keytechnologies\.si',t): issues.append((p,'EMAIL on page'))
    for w in re.findall(r'(?i)\b(budget[- ]friendly|cheap|\$\d+(?:\.\d\d)?\s*(?:/|per)\s*(?:mo|month|hour|hr))\b',re.sub(r'<script.*?</script>|<style.*?</style>','',t,flags=re.S)):
        issues.append((p,'price-ish wording: '+w))
    # links
    for m in re.finditer(r'\b(?:href|src)=["\']([^"\'#][^"\']*|#[^"\']*)["\']',t):
        u=m.group(1)
        if re.match(r'(https?:|mailto:|tel:|sms:|data:|javascript:|//)',u): continue
        base=os.path.dirname(p)
        path,frag=urldefrag(u)
        path=path.split('?')[0]
        if path=='' : tgt=p
        elif path.startswith('/'): tgt=path[1:]
        else: tgt=os.path.normpath(os.path.join(base,path))
        if tgt.endswith('/') or tgt=='' : tgt=os.path.join(tgt,'index.html')
        if not os.path.exists(tgt):
            if os.path.exists(tgt+'.html'): continue
            issues.append((p,'broken link: '+u)); continue
        if frag and tgt.endswith('.html') and tgt in ids and frag not in ids[tgt] and frag!='top':
            issues.append((p,f'missing anchor #{frag} in {tgt}'))
for ti,ps in titles.items():
    if ti and len(ps)>1: issues.append((','.join(ps[:4]),'duplicate title: '+ti[:60]))
for u in smurls:
    if u and not os.path.exists(u) and not os.path.exists(u+'.html') and not os.path.exists(os.path.join(u,'index.html')): issues.append(('sitemap.xml','sitemap URL missing file: '+u))
print(len(pages),'pages',len(issues),'issues')
c=collections.Counter(re.sub(r':.*','',i[1]) for i in issues); print(c)
for i in issues[:80]: print(i)

# the number of services quoted on the site must equal the real number of services (key-platform/demos/list.json)
import json as _j
_N=len(_j.load(open('key-platform/demos/list.json',encoding='utf-8')))
for p in pages:
    t=read(p)
    for m in re.finditer(r'<b>(\d+) services</b>|See all (\d+) (?:services|demos)|Open all (\d+) (?:services|demos)',t):
        n=int(m.group(1) or m.group(2) or m.group(3))
        if n!=_N: issues.append((p,'service count %d but the real number is %d (run docs/key-integration/sync_service_count.py)'%(n,_N)))
for _l in read('llms.txt').split('\n'):
    for m in re.finditer(r'all (\d+) services',_l):
        if int(m.group(1))!=_N: issues.append(('llms.txt','service count %s but the real number is %d'%(m.group(1),_N)))
# the search-engine data (OfferCatalog in index.html) must list exactly the services in the one list
for m in re.finditer(r'<script type="application/ld\+json">(.*?)</script>',read('index.html'),re.S):
    if 'OfferCatalog' in m.group(1):
        _nm=sorted(re.findall(r'"@type": "Service",\s*"name": "([^"]+)"',m.group(1)))
        _want=sorted(e['title'] for e in _j.load(open('key-platform/demos/list.json',encoding='utf-8')))
        if _nm!=_want: issues.append(('index.html','service count structured data lists %d services but the real number is %d (run docs/key-integration/build_services_grid.py)'%(len(_nm),len(_want))))
# every Restaurant Rewards page must keep the Key Technologies look: same background, same blue, same Lato font ("one brain, many tentacles")
for _p in ['rewards.html','my-account.html','menu.html','join-restaurant.html','key-rewards-app.html','key-rewards-me.html','key-rewards-join.html','key-rewards-dashboard.html','key-rewards-checkin.html','johnny-macs-demo/index.html']:
    if os.path.exists(_p):
        _t=read(_p)
        for _need,_why in [('#0f171e','background'),('#00a8e1','blue'),('Lato','font')]:
            if _need.lower() not in _t.lower(): issues.append((_p,'theme drift: missing Key Technologies %s (%s)'%(_why,_need)))
# private/unlisted pages must stay out of search engines (owner tool and client demos)
for _p in ['restaurant-rewards-treasury.html','launcher.html','restaurant-confirm.html','restaurant-rewards-uses.html','key-rewards-marketplace.html','restaurant-rewards-share.html','restaurant-rewards-share-gold.html','restaurant-rewards-share-story.html','restaurant-rewards-share-kt.html','sign-agreement.html','outreach.html','johnny-macs-demo/index.html','johnny-macs-demo/wallet.html','johnny-macs-demo/app.html','johnny-macs-demo/cards.html','thin-blue-702-demo/index.html']:
    if os.path.exists(_p) and 'noindex' not in read(_p): issues.append((_p,'theme drift: private page is missing noindex'))
# ---- TRUST CHECK: only approved outside hosts, and nothing from a blocked host (Shane, 2026-11-27) ----
import fnmatch as _fn
_REPO=os.path.abspath('../..')
def _hostlist(path):
    out=[]
    try:
        for _l in open(path,encoding='utf-8'):
            _l=_l.split('#',1)[0].strip()
            if _l: out.append(_l.lower())
    except OSError: pass
    return out
_TRUST=_hostlist(os.path.join(_REPO,'.github/site-check/trusted-hosts.txt'))
_BLOCK=_hostlist(os.path.join(_REPO,'.github/site-check/blocked-hosts.txt'))
def _trusted(h):
    h=h.lower()
    return any(_fn.fnmatch(h,pat) for pat in _TRUST)
_Q="[\"']?"
_URLRX=re.compile(r'(?:<script[^>]+src\s*=|<iframe[^>]+src\s*=|<embed[^>]+src\s*=|<object[^>]+data\s*=|<link[^>]+href\s*=|@import\s+url\(|importScripts\(|\bimport\(|\bfetch\(|\.src\s*=)\s*'+_Q+r'(https?://[A-Za-z0-9.-]+)',re.I)
_LINKREL=re.compile(r'<link[^>]*rel=["\'](?:stylesheet|preload|modulepreload|prefetch|preconnect|dns-prefetch)',re.I)
def _check_text(name,_t,is_page):
    for _x in _URLRX.finditer(_t):
        _host=re.sub(r'^https?://','',_x.group(1)).lower()
        if _t[_x.start():_x.start()+5].lower()=='<link' and not _LINKREL.match(_t[_x.start():_x.start()+300]): continue
        if not _trusted(_host): issues.append((name,'untrusted host loaded by '+('the page' if is_page else 'a script')+': '+_host))
for _p in pages:
    _t=read(_p)
    _m=re.search(r'http-equiv="Content-Security-Policy" content="([^"]*)"',_t)
    if _m:
        for _tok in re.findall(r'(?:https?|wss?)://([A-Za-z0-9.*-]+)',_m.group(1)):
            if not _trusted(_tok): issues.append((_p,'untrusted host in the content security policy: '+_tok))
    _check_text(_p,_t,True)
for _d,_,_fs in os.walk('.'):
    for _f in _fs:
        if _f.endswith(('.js','.css')) and 'node_modules' not in _d:
            _check_text(os.path.join(_d,_f)[2:],read(os.path.join(_d,_f)),False)
for _base in ['.',os.path.join(_REPO,'.github/db-task')]:
    for _d,_,_fs in os.walk(_base):
        if 'node_modules' in _d or '/.git' in _d: continue
        for _f in _fs:
            if _f.endswith(('.html','.js','.css','.json','.sh','.py','.txt','.xml','.webmanifest')):
                try: _t=open(os.path.join(_d,_f),encoding='utf-8',errors='ignore').read().lower()
                except OSError: continue
                for _b in _BLOCK:
                    if _b in _t: issues.append((os.path.join(_d,_f),'untrusted host BLOCKED by Shane: '+_b))
# DM wording and the phone number must match the service count / site-config (Shane 2026-12-07)
try:
    import subprocess as _sp
    for _s in ('docs/key-integration/build_dm_messages.py','docs/key-integration/apply_site_config.py','docs/key-integration/build_owner_screen.py'):
        _r=_sp.run([sys.executable,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..',_s),'--check'],capture_output=True,text=True)
        if _r.returncode!=0: issues.append((_s,'service count: '+(_r.stdout.strip().splitlines() or ['out of date'])[-1][:120]))
except Exception as _e: pass
for _i in issues:
    if _i[1].startswith('untrusted host'): print(_i)
HARD=('untrusted host','theme drift','service count','broken link','missing anchor','no title','no meta description','no canonical','EMAIL on page','price-ish','img without alt','sitemap URL missing')
hard=[i for i in issues if i[1].startswith(HARD)]
print('HARD problems:',len(hard))
sys.exit(1 if hard else 0)
