#!/usr/bin/env python3
"""Puts every influencer on the watch list (docs/key-integration/WATCHLIST.md, the influencers table)
into the LVR2 folder "Influencers I watch" (list id infl) in the hidden seed file, so Shane can DM them.
Run after adding a row to WATCHLIST.md (after build_watchlist_page.py). Idempotent. Public handles only."""
import json,re,os
root=os.path.join(os.path.dirname(__file__),'..','..')
md=open(os.path.join(root,'docs/key-integration/WATCHLIST.md')).read()
head=md.split('\n## Restaurants and businesses')[0]
rows=[]
for line in head.splitlines():
    m=re.match(r'\|\s*\[@([A-Za-z0-9._]+)\]\([^)]*\)\s*\|\s*([^|]*?)\s*\|',line)
    if not m: continue
    h,cell=m.group(1).lower(),m.group(2)
    name=re.split(r'\s\(',cell)[0]
    name=re.split(r'\s[|·]\s',name)[0].strip() or h
    rows.append((h,name))
sp=os.path.join(root,'sites/key-technologies/key-platform/ig-seed-b4bfdb4db5b6e67669f32c1f.json')
d=json.load(open(sp))
d['lists']['infl']='Influencers (DM them)'
d['found']=[x for x in d['found'] if x[2]!='infl']
for h,n in rows: d['found'].append([h,n+' | from the watch list','infl'])
# One empty folder (a tab in LVR2) per influencer, so Shane sees 0 and knows to fill it. Influencers that already
# have a folder under another id are skipped.
HAVE={'vegasbyhelena':'vbh','lipsmackingfoodie':'lsf','lasvegasreview':'lvreview','detdetdaily':'detdetdaily','ryanpineda':'ryanpineda','jayteetakesabite':'jtfollowers','vegas_eats_702':'vegas_eats_702','miriyumm.eats':'miriyumm.eats'}
for h,n in rows:
    if h in HAVE:
        d['lists'].setdefault(HAVE[h],n+' followers'); continue
    d['lists'].setdefault(h,n+' followers')
json.dump(d,open(sp,'w'),ensure_ascii=False,separators=(',',':'))
print('influencers in the infl folder:',len(rows))
