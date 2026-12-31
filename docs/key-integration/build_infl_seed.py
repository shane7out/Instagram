#!/usr/bin/env python3
"""Puts every influencer on the watch list (docs/key-integration/WATCHLIST.md, the influencers table)
into the LVR2 folder "Influencers I watch" (list id infl) in the hidden seed file, so Shane can DM them.
Run after adding a row to WATCHLIST.md (after build_watchlist_page.py). Idempotent. Public handles only."""
import json,re,os
root=os.path.join(os.path.dirname(__file__),'..','..')
md=open(os.path.join(root,'docs/key-integration/WATCHLIST.md')).read()
head=md.split('\n## Restaurants and businesses')[0]
rows=[]
NOF=set()
for line in head.splitlines():
    m=re.match(r'\|\s*\[@([A-Za-z0-9._]+)\]\([^)]*\)\s*\|\s*([^|]*?)\s*\|',line)
    if not m: continue
    h,cell=m.group(1).lower(),m.group(2)
    if '[no folder]' in line: NOF.add(h)
    name=re.split(r'\s\(',cell)[0]
    name=re.split(r'\s[|·]\s',name)[0].strip() or h
    rows.append((h,name))
# Greeting names for the Happy New Year DM ("Happy New Year, Miriam!"): first name for a person, the page name for a page.
GREET={'jazmineenam':'Jazmine','randybitch':'Randy','randysspammys':"Randy's Spammys",'dave_lasvegas':'Dave','joking_with_chris':'Chris','thinblue702':'Thin Blue 702','ssandraj85':'Sandra','thelasvegasfoodie':'Las Vegas Foodie','bobbyg.eats':'Bobby','demetriaobilor':'Demetria','vegasmusttry':'Jorge','takeoutwithtuck':'Tuck','taysfoodtour':'Tay','thatc0mpt0nf00die':'Gary','jbpublicrelations':'Jennifer Bennett-Vegas PR','vegasbyhelena':'Helena','jesteeicedtea':'Jestee','lydia.in.vegas':'Lydia','julzkimmm':'Julie','holagato':'Toni','hookedlv':'Damian','hellenapadilla':'Helena','itsdaniel.leo':'Daniel','doseofvegas':'Jean','swetta24':'Swetta','keytomyheartofficial':'Angel','brandonfromvegas':'Brandon','nauman_eatz':'Nauman','sophiafoodphan':'Sophia','immarcomurillo':'Marco','local.livin':'Codi','giselliii93':'Giselle','thatc0mpt0nf00die':'Gary','detdetdaily':'Bernadette','vegasloveee':'Leslie','ifindfood':'Randy','lasvegasfoodievibes':'Tony','latelywithmarie':'Marie','vegasbythebite':'Stefany','lasvegasreview':'Cindy','ryanpineda':'Ryan','allaboutvegas_':'Camila','miriyumm.eats':'Miriam','big_lv_foodie':'Big LV Foodie','lasvegasblogger':'Las Vegas Blogger','nothingtodolveats':'Nothing To Do Eats','ddoesvegas':'D Targe','vegas_eats_702':'Vegas Eats 702','ryusauce':'Paul','shalyssaseatz':'Alyssa','alwayssunnyinvegas':'Sunny','702contentcollabs':'702 Content Collabs','sauceyvegas':'Saucey','sauceyscreatorclub':"Saucey's Creator Club",'sauceytv_':'Saucey TV','vegascontentcollabs':'Vegas Content Collabs','andythenguyen':'Andy','eatsensei':'Eat Sensei'}
sp=os.path.join(root,'sites/key-technologies/key-platform/ig-seed-b4bfdb4db5b6e67669f32c1f.json')
d=json.load(open(sp))
d['lists']['infl']='Influencers (DM them)'
d['found']=[x for x in d['found'] if x[2]!='infl']
d['greet']={}
for h,n in rows:
    g=GREET.get(h,n)
    d['greet'][h]=g
    d['found'].append([h,g+' | from the watch list','infl'])
# One empty folder (a tab in LVR2) per influencer, so Shane sees 0 and knows to fill it. Influencers that already
# have a folder under another id are skipped.
HAVE={'vegasbyhelena':'vbh','lipsmackingfoodie':'lsf','lasvegasreview':'lvreview','detdetdaily':'detdetdaily','ryanpineda':'ryanpineda','jayteetakesabite':'jtfollowers','vegas_eats_702':'vegas_eats_702','miriyumm.eats':'miriyumm.eats'}
LABEL={'ryusauce':'Paul Ryu','thatc0mpt0nf00die':'Gary Miller'}
for h,n in rows:
    if h in NOF: continue
    n=LABEL.get(h,n)
    if h in HAVE:
        d['lists'].setdefault(HAVE[h],n+' followers'); continue
    d['lists'].setdefault(h,{'vegasstarfish':'Vegas Starfish'}.get(h,n)+' followers')
json.dump(d,open(sp,'w'),ensure_ascii=False,separators=(',',':'))
print('influencers in the infl folder:',len(rows))
