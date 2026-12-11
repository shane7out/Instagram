#!/usr/bin/env python3
"""News for search engines (Shane 2026-12-05: one article every day, everyone can scroll back through all past articles, and it must reach SEO).
Run from the repo root after adding a post to sites/key-technologies/content/approved.json (the two daily scheduled tasks do this):
    python3 docs/key-integration/build_news_pages.py
It is idempotent. For every id in content/approved.json it writes a crawlable page sites/key-technologies/news-<slug>.html (slug = id without the leading "post-"),
and it refreshes: the Archive list at the bottom of news.html, the news block in sitemap.xml, the news block in llms.txt and the RSS feed news-feed.xml.
Posts keep their JSON in content/<id>.json; nothing here changes a post's words."""
import json, re, html, datetime, os
from zoneinfo import ZoneInfo
SITE = 'sites/key-technologies'; BASE = 'https://keytechnologies.si/'
LV = ZoneInfo('America/Los_Angeles')
e = lambda s: html.escape(str(s), quote=True)
ids = [i for i in json.load(open(f'{SITE}/content/approved.json')) if re.fullmatch(r'[a-z0-9-]{3,70}', i)]
posts = []
for i in ids:
    p = f'{SITE}/content/{i}.json'
    if not os.path.exists(p): print('missing', i); continue
    d = json.load(open(p)); d['id'] = i
    d['slug'] = 'news-' + re.sub(r'^post-', '', i) + '.html'
    d['dt'] = datetime.datetime.fromtimestamp(d.get('approvedAt', 0) / 1000, LV)
    posts.append(d)
posts.sort(key=lambda d: d['approvedAt'], reverse=True)
KICK = {'ai': 'AI', 'security': 'Security', 'post-quantum': 'Post-Quantum', 'privacy': 'Privacy', 'outage': 'Outage', 'other': 'News'}
LABEL = 'Written by AI/SI at Key Technologies and approved by Shane.'
LABEL_AUTO = 'Written by AI/SI at Key Technologies. Published automatically and checked by Shane afterwards.'
def stamp(dt): return dt.strftime('%a, %b ') + str(dt.day) + dt.strftime(', %Y') + ' &middot; ' + dt.strftime('%I:%M %p').lstrip('0') + ' Las Vegas'
def nice(dt): return dt.strftime('%B ') + str(dt.day) + dt.strftime(', %Y')
def words(d):
    n = len(str(d.get('summary', '')).split())
    for b in d.get('blocks', []):
        if 'p' in b: n += len(b['p'].split())
        elif 'li' in b: n += sum(len(str(x).split()) for x in b['li'])
    return n
def body(d, h1=True):
    o = [f'<article class="kc-item"><p class="kc-kicker">{KICK.get(d.get("topic"), "News")}</p>']
    o.append(f'<h1 class="kc-title">{e(d["title"])}</h1>')
    if d.get('summary'): o.append(f'<p class="kc-dek">{e(d["summary"])}</p>')
    o.append(f'<div class="kc-by"><span>By AI/SI at Key Technologies</span><span><time datetime="{d["dt"].isoformat()}">{stamp(d["dt"])}</time></span><span>{max(1, round(words(d) / 200))} min read</span></div>')
    first = True
    for b in d.get('blocks', []):
        if 'h' in b: o.append(f'<h2 class="kc-h">{e(b["h"])}</h2>')
        elif 'p' in b: o.append(f'<p class="kc-p{" kc-first" if first else ""}">{e(b["p"])}</p>'); first = False
        elif 'li' in b: o.append('<ul class="kc-ul">' + ''.join(f'<li>{e(x)}</li>' for x in b['li']) + '</ul>')
        elif 'note' in b: o.append(f'<p class="kc-note">{e(b["note"])}</p>')
    if d.get('link', '').startswith('https://'): o.append(f'<p class="kc-more"><a href="{e(d["link"])}" rel="noopener">Read more &rarr;</a></p>')
    srcs = []
    for line in str(d.get('sources', '')).split('\n')[:10]:
        a = line.split('|'); lab = a[0].strip(); url = (a[1].strip() if len(a) > 1 else '')
        if lab: srcs.append(f'<a href="{e(url)}" rel="noopener">{e(lab)}</a>' if url.startswith('https://') else e(lab))
    if srcs: o.append('<p class="kc-src">SOURCES &nbsp;' + ' &middot; '.join(srcs) + '</p>')
    o.append(f'<p class="kc-label">{LABEL_AUTO if d.get("auto") else LABEL}</p></article>')
    return '\n'.join(o)
tpl = open(f'{SITE}/news.html', encoding='utf-8').read()
# ---- one static page per post
head_end = tpl.index('<!--/demo-seo-head-->') + len('<!--/demo-seo-head-->')
a_main = tpl.index('<section class="page active"'); b_main = tpl.index('</section>\n</main>')
js_a = tpl.index('<script src="key-platform/kt-content.js"></script><script>'); js_b = tpl.index('</script>', js_a + 60) + len('</script>')
for k, d in enumerate(posts):
    url = BASE + d['slug']; _s = d.get('summary', ''); desc = e(_s if len(_s) <= 155 else _s[:155].rsplit(' ', 1)[0].rstrip(',;:') + '…')
    ld = {"@context": "https://schema.org", "@type": "NewsArticle", "headline": d['title'][:110], "description": d.get('summary', ''), "datePublished": d['dt'].isoformat(), "dateModified": d['dt'].isoformat(),
          "mainEntityOfPage": url, "url": url, "inLanguage": "en", "articleSection": KICK.get(d.get('topic'), 'News'),
          "author": {"@type": "Organization", "name": "Key Technologies (written by AI/SI)", "url": BASE}, "publisher": {"@type": "Organization", "name": "KeyTechnologies.si", "url": BASE, "logo": {"@type": "ImageObject", "url": BASE + "apple-touch-icon.png"}},
          "image": BASE + "og-image-9.jpg", "isPartOf": {"@type": "Blog", "name": "News from KeyTechnologies.si", "url": BASE + "news.html"}}
    seo = (f'\n<link rel="canonical" href="{url}"><meta property="og:type" content="article"><meta property="og:title" content="{e(d["title"])}"><meta property="og:description" content="{desc}"><meta property="og:url" content="{url}"><meta property="og:image" content="{BASE}og-image-9.jpg"><meta name="twitter:card" content="summary_large_image">'
           f'<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>\n<!--/demo-seo-head-->')
    page = tpl[:head_end]
    page = re.sub(r'<title>.*?</title>', f'<title>{e(d["title"])} | KeyTechnologies.si</title>', page, count=1, flags=re.S)
    page = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{desc}">', page, count=1)
    page = re.sub(r'<link rel="canonical"[^>]*>.*?<!--/demo-seo-head-->', lambda m: seo.lstrip('\n'), page, count=1, flags=re.S)
    nav = '<nav class="kc-pn" aria-label="More news">'
    if k > 0: nav += f'<a href="{posts[k-1]["slug"]}">&larr; Newer: {e(posts[k-1]["title"])}</a>'
    if k + 1 < len(posts): nav += f'<a href="{posts[k+1]["slug"]}">Older: {e(posts[k+1]["title"])} &rarr;</a>'
    nav += '<a href="news.html">All news, newest first</a></nav>'
    css = '<style>.kc-pn{display:grid;gap:10px;margin:26px 0 0}.kc-pn a{display:block;border:1px solid #2b3a48;border-radius:12px;padding:12px 14px;color:#4cc3f1;font:700 15px/1.35 Lato,Arial,sans-serif;text-decoration:none}</style>'
    mid = tpl[head_end:a_main] + '<section class="page active" style="display:block;padding-top:6px">\n<div role="main">\n' + css + body(d) + nav + '\n<div class="note"><strong>Honest caveat:</strong> these are plain-language pieces, not legal, financial or security advice.</div>\n</div>\n'
    rest = tpl[b_main:]
    # drop the list script of news.html, keep kt-content.js (it only adds the styling here)
    rest_js_a = rest.index('<script src="key-platform/kt-content.js"></script><script>'); rest_js_b = rest.index('</script>', rest_js_a + 60) + len('</script>')
    rest = rest[:rest_js_a] + '<script src="key-platform/kt-content.js"></script>' + rest[rest_js_b:]
    open(f'{SITE}/{d["slug"]}', 'w', encoding='utf-8').write(page + mid + rest)
# ---- Archive list inside news.html (Shane 2026-12-08: "don't make me click the plus, let me scroll" - only collapse it once there are a lot, like 50)
# Shane 2026-12-09: with only a couple of stories, "More stories" above already shows everything, so the archive
# was just repeating the same list again. The page already shows the lead plus up to PAGE=10 more stories before
# anyone needs "Show older news" (news.html PAGE=10), so the archive only earns its place once there is something
# it alone can reach: more stories than that first view already shows.
PAGE = 10
BIG = 50
if len(posts) <= PAGE + 1:
    arch = '<!--ARCHIVE--><!--/ARCHIVE-->'
else:
    if len(posts) < BIG:
        arch = f'<!--ARCHIVE--><div class="n-arch" style="margin:22px 0 0;border:1px solid #2b3a48;border-radius:12px;padding:14px 14px 10px"><p style="font-weight:800;margin:0 0 4px">Archive: all {len(posts)} stories by date</p><ul style="list-style:none;padding:0;margin:10px 0 0">'
        tail = '</ul></div><!--/ARCHIVE-->'
    else:
        arch = f'<!--ARCHIVE--><details class="n-arch" style="margin:22px 0 0;border:1px solid #2b3a48;border-radius:12px;padding:10px 14px"><summary style="cursor:pointer;font-weight:800;min-height:32px">Archive: all {len(posts)} stories by date</summary><ul style="list-style:none;padding:0;margin:10px 0 0">'
        tail = '</ul></details><!--/ARCHIVE-->'
    arch += ''.join(f'<li style="padding:8px 0;border-top:1px solid #2b3a48"><span style="display:block;font:700 12px Lato,Arial,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#9fb4c4">{nice(d["dt"])}</span><a href="{d["slug"]}">{e(d["title"])}</a></li>' for d in posts)
    arch += tail
if '<!--ARCHIVE-->' in tpl: tpl = re.sub(r'<!--ARCHIVE-->.*?<!--/ARCHIVE-->', lambda m: arch, tpl, flags=re.S)
else: tpl = tpl.replace('  <div class="note"><strong>Honest caveat:', '  ' + arch + '\n  <div class="note"><strong>Honest caveat:', 1)
tpl = tpl.replace('<noscript><p>This page needs JavaScript to show the latest items. You can also read our <a href="guides/index.html">guides</a>.</p></noscript>', '<noscript><p>Every story is listed in the archive below, newest first.</p></noscript>')
if 'rel="alternate" type="application/rss+xml"' not in tpl: tpl = tpl.replace('<link rel="canonical" href="https://keytechnologies.si/news.html">', '<link rel="canonical" href="https://keytechnologies.si/news.html"><link rel="alternate" type="application/rss+xml" title="News from KeyTechnologies.si" href="news-feed.xml">', 1)
open(f'{SITE}/news.html', 'w', encoding='utf-8').write(tpl)
# ---- sitemap
sm = open(f'{SITE}/sitemap.xml', encoding='utf-8').read()
blk = '<!--NEWS-URLS-->\n' + ''.join(f'  <url>\n    <loc>{BASE}{d["slug"]}</loc>\n    <lastmod>{d["dt"].strftime("%Y-%m-%d")}</lastmod>\n    <changefreq>yearly</changefreq>\n    <priority>0.6</priority>\n  </url>\n' for d in posts) + '<!--/NEWS-URLS-->'
if '<!--NEWS-URLS-->' in sm: sm = re.sub(r'<!--NEWS-URLS-->.*?<!--/NEWS-URLS-->', lambda m: blk, sm, flags=re.S)
else: sm = sm.replace('</urlset>', blk + '\n</urlset>')
if posts: sm = re.sub(r'(<loc>https://keytechnologies\.si/news\.html</loc>\s*<lastmod>)[^<]*(</lastmod>\s*<changefreq>)[^<]*', lambda m: m.group(1) + posts[0]['dt'].strftime('%Y-%m-%d') + m.group(2) + 'daily', sm)
open(f'{SITE}/sitemap.xml', 'w', encoding='utf-8').write(sm)
# ---- llms.txt
ll = open(f'{SITE}/llms.txt', encoding='utf-8').read()
blk = '<!--NEWS-LLMS-->\n' + ''.join(f'- [{d["title"]}]({BASE}{d["slug"]}): {nice(d["dt"])}. {d.get("summary", "")}\n' for d in posts[:40]) + '<!--/NEWS-LLMS-->'
if '<!--NEWS-LLMS-->' in ll: ll = re.sub(r'<!--NEWS-LLMS-->.*?<!--/NEWS-LLMS-->', lambda m: blk, ll, flags=re.S)
else: ll = re.sub(r'(- \[News and posts[^\n]*\n)', lambda m: m.group(1) + blk + '\n', ll, count=1)
open(f'{SITE}/llms.txt', 'w', encoding='utf-8').write(ll)
# ---- RSS
rfc = lambda dt: dt.astimezone(datetime.timezone.utc).strftime('%a, %d %b %Y %H:%M:%S +0000')
items = ''.join(f'<item><title>{e(d["title"])}</title><link>{BASE}{d["slug"]}</link><guid isPermaLink="true">{BASE}{d["slug"]}</guid><pubDate>{rfc(d["dt"])}</pubDate><description>{e(d.get("summary", ""))}</description></item>' for d in posts[:50])
open(f'{SITE}/news-feed.xml', 'w', encoding='utf-8').write(f'<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>News from KeyTechnologies.si</title><link>{BASE}news.html</link><description>Short, plain-English stories on AI, security and technology. Written by AI/SI at Key Technologies.</description><language>en-us</language>{items}</channel></rss>\n')
print(len(posts), 'posts;', ', '.join(d['slug'] for d in posts))
