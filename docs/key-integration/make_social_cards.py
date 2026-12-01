#!/usr/bin/env python3
"""Make Instagram-ready 1080x1350 cards for a video briefing (credit to the creator first, always).
Usage: python3 docs/key-integration/make_social_cards.py   (needs Playwright; writes sites/key-technologies/img/social/<slug>-N.png)
Add a new dict to PIECES for each new video. Rules: creator name, handle and avatar on the first and last card; never imply endorsement;
facts only from the checked page; no video frames are used."""
import os, sys, base64, html
import subprocess, tempfile, json
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'sites/key-technologies/img/social')
SITE = 'keytechnologies.si'
def b64(path): return ('data:image/jpeg;base64,' if path.endswith('.jpg') else 'data:image/png;base64,') + base64.b64encode(open(path, 'rb').read()).decode()
PIECES = [dict(
  slug='ai-and-patching', creator='Matt Murphy', handle='@mattmurphyai', avatar=os.path.join(ROOT, 'sites/key-technologies/img/creators/mattmurphyai-photo.jpg'),
  creator_line='Entrepreneur · CEO, The Faction Group · Author, “Not Murphy’s Law”',
  url=SITE + '/guides/ai-and-patching-why-fast-updates-matter.html',
  cards=[
   dict(kind='cover', eyebrow='Security briefing', title='Patches are now a map for hackers.', sub='What four security headlines mean for a small business.'),
   dict(kind='list', eyebrow='The video in under a minute', title='What he said', items=[
     ('Faster disclosure', 'Anthropic is cutting the wait for serious bug reports from 90 days to 30.'),
     ('AI that reads patches', 'Attackers are using AI to turn a published fix into an exploit.'),
     ('The newest version', 'A poisoned package shows the latest release can be the attack.')]),
   dict(kind='facts', eyebrow='We checked every claim', title='Fact check', items=[
     ('ok', 'Confirmed', 'Anthropic: 90 days down to 30'),
     ('ok', 'Confirmed', 'Google: AI turns patches into exploits'),
     ('ctx', 'Needs context', 'Microsoft: “minutes” (5 min in one case, under 3 hours in another)'),
     ('ok', 'Confirmed', 'The poisoned agent package (attackers hijacked it)')]),
   dict(kind='list', eyebrow='Answer these three', title='Three questions for every owner', items=[
     ('1', 'What are we running?'), ('2', 'How old is it?'), ('3', 'Who is responsible for updating it?')], numbered=True),
   dict(kind='credit', eyebrow='Credit where it is due', title='Go watch the original.', sub='This briefing exists because of his video. Follow him for more.'),
  ])]
CSS = """
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1350px;background:radial-gradient(1200px 900px at 18% 0%,#1b2c47 0%,#0d1622 55%,#080d14 100%);color:#eef3fb;font-family:Lato,'Helvetica Neue',Arial,sans-serif;position:relative;overflow:hidden}
.frame{position:absolute;inset:34px;border:2px solid rgba(224,178,74,.75);border-radius:30px}
.frame:after{content:'';position:absolute;inset:10px;border:1px solid rgba(224,178,74,.28);border-radius:22px}
.wrap{position:absolute;inset:96px 96px 150px 96px;display:flex;flex-direction:column;justify-content:center}
.eyebrow{font-size:27px;letter-spacing:.24em;text-transform:uppercase;color:#e0b24a;font-weight:800;margin-bottom:34px}
h1,h2{font-family:Georgia,'Liberation Serif','Times New Roman',serif;font-weight:700;line-height:1.1}
h1{font-size:112px;letter-spacing:-.01em}h2{font-size:78px}
.sub{font-size:40px;line-height:1.4;color:#c9d6e8;margin-top:36px;max-width:820px}
.by{display:flex;align-items:center;gap:26px;margin-top:64px}
.by img{object-fit:cover;width:118px;height:118px;border-radius:50%;border:3px solid #e0b24a;display:block}
.by .l1{font-size:25px;letter-spacing:.14em;text-transform:uppercase;color:#9fb2cc;font-weight:700}
.by .l2{font-family:Georgia,'Liberation Serif',serif;font-size:50px;font-weight:700;margin-top:4px}
.by .l3{font-size:30px;color:#c9d6e8;margin-top:4px}
.list{margin-top:46px;display:flex;flex-direction:column;gap:30px}
.item{display:flex;gap:28px;align-items:flex-start}
.num{flex:none;width:76px;height:76px;border-radius:50%;background:#e0b24a;color:#101820;font:800 40px/76px Georgia,serif;text-align:center}
.dot{flex:none;width:18px;height:18px;border-radius:50%;background:#e0b24a;margin-top:22px}
.it{font-size:50px;font-weight:800;line-height:1.2}.id{font-size:34px;color:#c9d6e8;line-height:1.4;margin-top:6px}
.q{font-family:Georgia,'Liberation Serif',serif;font-size:64px;line-height:1.2;padding-top:4px}
.fact{display:flex;gap:26px;align-items:center;padding:26px 0;border-bottom:1px solid rgba(255,255,255,.12)}
.pill{flex:none;font-size:25px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;padding:9px 22px;border-radius:999px}
.ok{background:#c9f2dd;color:#0a3a28}.ctx{background:#ffe7b3;color:#5a3b00}
.ft{font-size:36px;line-height:1.3;font-weight:700}
.foot{position:absolute;left:96px;right:96px;bottom:76px;display:flex;justify-content:space-between;align-items:center;font-size:26px;letter-spacing:.1em;text-transform:uppercase;color:#9fb2cc;font-weight:700}
.foot b{color:#eef3fb}
.big{object-fit:cover;width:260px;height:260px;border-radius:50%;border:4px solid #e0b24a;display:block;margin-bottom:40px}
"""
def card_html(piece, c, i, n):
    e = html.escape
    by = ('<div class="by"><img src="%s"><div><div class="l1">Based on a video by</div><div class="l2">%s</div><div class="l3">%s</div></div></div>'
          % (b64(piece['avatar']), e(piece['creator']), e(piece['handle'])))
    k = c['kind']
    if k == 'cover':
        inner = '<div class="eyebrow">%s</div><h1>%s</h1><p class="sub">%s</p>%s' % (e(c['eyebrow']), e(c['title']), e(c['sub']), by)
    elif k == 'list':
        rows = ''
        for it in c['items']:
            if c.get('numbered'):
                rows += '<div class="item"><div class="num">%s</div><div class="q">%s</div></div>' % (e(it[0]), e(it[1]))
            else:
                rows += '<div class="item"><div class="dot"></div><div><div class="it">%s</div><div class="id">%s</div></div></div>' % (e(it[0]), e(it[1]))
        inner = '<div class="eyebrow">%s</div><h2>%s</h2><div class="list">%s</div>' % (e(c['eyebrow']), e(c['title']), rows)
    elif k == 'facts':
        rows = ''.join('<div class="fact"><span class="pill %s">%s</span><span class="ft">%s</span></div>' % (cls, e(lab), e(t)) for cls, lab, t in c['items'])
        inner = '<div class="eyebrow">%s</div><h2>%s</h2><div style="margin-top:30px">%s</div>' % (e(c['eyebrow']), e(c['title']), rows)
    else:
        inner = ('<div class="eyebrow">%s</div><img class="big" src="%s"><h2>%s</h2><p class="sub" style="margin-top:22px">%s</p>'
                 '<p class="sub" style="margin-top:34px;color:#eef3fb"><b>%s</b><br><span style="font-size:32px;color:#c9d6e8">%s</span></p>'
                 '<p class="sub" style="margin-top:30px;font-size:32px;color:#e0b24a"><b>Full article and sources: %s</b></p>'
                 % (e(c['eyebrow']), b64(piece['avatar']), e(c['title']), e(c['sub']), e(piece['creator'] + '  ' + piece['handle']), e(piece['creator_line']), e(piece['url'].split('/guides')[0] + '/guides')))
    foot = '<div class="foot"><span><b>Key Technologies.si</b></span><span>%d / %d</span></div>' % (i, n)
    return '<!doctype html><html><head><meta charset="utf-8"><style>%s</style></head><body><div class="frame"></div><div class="wrap">%s</div>%s</body></html>' % (CSS, inner, foot)
NODE = """
const {chromium}=require('playwright');const fs=require('fs');const jobs=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1080,height:1350}});
for(const j of jobs){await pg.setContent(fs.readFileSync(j.html,'utf8'));await pg.waitForTimeout(150);await pg.screenshot({path:j.png});console.log('wrote',j.png)}
await b.close()})();
"""
def main():
    os.makedirs(OUT, exist_ok=True)
    tmp = tempfile.mkdtemp(); jobs = []
    for piece in PIECES:
        n = len(piece['cards'])
        for i, c in enumerate(piece['cards'], 1):
            h = os.path.join(tmp, '%s-%d.html' % (piece['slug'], i)); open(h, 'w', encoding='utf-8').write(card_html(piece, c, i, n))
            jobs.append(dict(html=h, png=os.path.join(OUT, '%s-%d.png' % (piece['slug'], i))))
    jf = os.path.join(tmp, 'jobs.json'); json.dump(jobs, open(jf, 'w')); nf = os.path.join(tmp, 'render.js'); open(nf, 'w').write(NODE)
    root = subprocess.run(['npm', 'root', '-g'], capture_output=True, text=True).stdout.strip()
    subprocess.run(['node', nf, jf], check=True, env=dict(os.environ, NODE_PATH=root))
if __name__ == '__main__': main()
