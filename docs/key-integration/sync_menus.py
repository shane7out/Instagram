#!/usr/bin/env python3
"""One menu everywhere (Shane 2026-12-05). Rewrites, on every page that has them: the desktop top links (ul.nav-links), the hamburger Explore and Company lists,
and the same menu inside key-platform/brandbar.js. Edit the lists below, then run:  python3 docs/key-integration/sync_menus.py   (idempotent)."""
import re,glob,os
ROOT='sites/key-technologies'
DESK=[('Home','index.html'),('Rewards','rewards-software.html'),('Key Rewards','rewards.html'),('We&rsquo;re hiring','hiring.html'),('About Shane','index.html#about'),('Services','index.html#services'),('FAQ','index.html#faq')]
EXPLORE=[('Home','index.html'),('Rewards','rewards-software.html'),('Key Rewards','rewards.html'),('Key Rewards wallet','lv-restaurant-rewards-demo/'),('We&rsquo;re hiring','hiring.html'),('About Shane','index.html#about'),('Services','index.html#services'),('Website Audit','key-platform/demos/free-website-audit.html'),('Search check','search-check.html'),('Post planner','post-planner.html'),('Demo videos','videos.html'),('News','news.html'),('Some of what we built','index.html#everything'),('Guides','guides/index.html'),('Languages','languages.html'),('Industries','index.html#industries'),('How It Works','index.html#method'),('Results','index.html#results')]
COMPANY=[('Company','company.html'),('Contact','contact.html'),('FAQ','index.html#faq')]
def lis(items,pre,ind): return ''.join('\n%s<li><a href="%s%s">%s</a></li>'%(ind,pre,h,t) for t,h in items)+'\n'
n=0
for f in glob.glob(ROOT+'/**/*.html',recursive=True):
    s=open(f,encoding='utf-8',errors='ignore').read(); o=s
    pre='../'*(f[len(ROOT)+1:].count('/'))
    m=re.search(r'(<ul class="nav-links">)(.*?)(</ul>)',s,re.S)
    if m: s=s[:m.start(2)]+lis(DESK,pre,'        ')+'      '+s[m.end(2):]
    i=s.find('<div class="mobile-menu" id="mobileMenu">')
    if i>=0:
        j=s.find('<p class="mm-group-label">Explore</p>',i)
        if j>=0:
            u=s.index('<ul>',j);e=s.index('</ul>',u); s=s[:u+4]+lis(EXPLORE,pre,'    ')+'  '+s[e:]
            HID='<p class="mm-group-label" style="display:none">More</p>'
            k=-1
            for lab in (HID,'<p class="mm-group-label">More</p>','<p class="mm-group-label">Company</p>'):
                k=s.find(lab,i)
                if k>=0:
                    s=s[:k]+HID+s[k+len(lab):]; break
            if k>=0:
                u=s.index('<ul>',k);e=s.index('</ul>',u); s=s[:u+4]+lis(COMPANY,pre,'    ')+'  '+s[e:]
    if s!=o: open(f,'w',encoding='utf-8').write(s); n+=1
# brandbar.js
p=ROOT+'/key-platform/brandbar.js'; s=open(p,encoding='utf-8').read()
a=lambda l:''.join('<a href="/%s">%s</a>'%(h,t.replace('&rsquo;','’')) for t,h in l)
html=('<button type="button" class="x" aria-label="Close menu">&times;</button><a class="ac" href="/rewards.html">Log in<small>Key Rewards member</small></a><a class="cta" href="/index.html#contact">Contact us</a><p>Explore</p>'+a(EXPLORE)+'<p style="display:none">More</p>'+a(COMPANY)+'')
i=s.index("  menu.innerHTML = '"); j=s.index("\n",i)
s=s[:i]+"  menu.innerHTML = '"+html.replace("'","\\'")+"';"+s[j:]
open(p,'w',encoding='utf-8').write(s)
print('pages changed',n)
