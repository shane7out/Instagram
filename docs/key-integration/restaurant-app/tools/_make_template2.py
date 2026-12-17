#!/usr/bin/env python3
"""ONE-TIME helper (kept for the record): owner, photo-list, manifest templates from the finished Johnny Mac's files; appetizers rewritten clean."""
import re,json
D='/home/user/Instagram/sites/key-technologies/johnny-macs-demo/'
T='/home/user/Instagram/docs/key-integration/restaurant-app/template/'
def rd(f): return open(D+f,encoding='utf-8').read()
def wr(f,s): open(T+f,'w',encoding='utf-8').write(s)
def rep(s,a,b,count=1):
    n=s.count(a)
    if n<1: raise SystemExit('MISSING '+a[:80])
    if count and n!=count: print('NOTE',n,'vs',count,a[:50])
    return s.replace(a,b)
# ---- owner
s=rd('owner.html')
s=rep(s,"<title>Johnny Mac's Owner | KeyTechnologies.si</title>","<title>{{name}} Owner | KeyTechnologies.si</title>")
s=rep(s,"<b>Johnny Mac's<small>Owner screen</small></b>","<b>{{name}}<small>Owner screen</small></b>")
s=rep(s,"OKEY='jm_owner_demo_v1'","OKEY='{{storage.owner}}'")
s=rep(s,"a.download='johnny-macs-guests.csv'","a.download='{{ownerCsvName}}'")
s=rep(s,"Limits: 3 receipts a day","Limits: {{receipts.perDay}} receipts a day")
s=rep(s,"10% back on what the guest pays, to the penny, rounded up. 5% off the first bill. Rewards never expire and have no cash value. These are the settings Johnny Mac\\u2019s approved.","{{rewards.backPct}}% back on what the guest pays, to the penny, rounded up. {{rewards.firstBillPct}}% off the first bill. {{js:rewards.expiryLine}} These are the settings {{name_u}} approved.")
s=rep(s,"g.fillText(\"JOHNNY MAC'S\",30,34)","g.fillText({{json:name_upper}},30,34)")
s=rep(s,"['Wings, 2 lb      33.00','Garlic Bread      3.95','Soda              2.75']","{{json:sample.receiptLines}}")
s=rep(s,"earn:Math.ceil(r[2]*10)","earn:Math.ceil(r[2]*{{rewards.backPct}})")
s=rep(s,"{s:'45 Example Ave',c:'Henderson',st:'NV',z:'89015'}","{s:'45 Example Ave',c:{{json:city}},st:{{json:stateAbbr}},z:{{json:sample.zip}}}")
s=rep(s,"{s:'9 Sample Rd',c:'Henderson',st:'NV',z:'89012'}","{s:'9 Sample Rd',c:{{json:city}},st:{{json:stateAbbr}},z:{{json:sample.zip2}}}")
s=rep(s,"{s:'200 Demo Blvd',c:'Las Vegas',st:'NV',z:'89101'}","{s:'200 Demo Blvd',c:{{json:sample.farCity}},st:{{json:stateAbbr}},z:{{json:sample.farZip}}}")
s=s.replace("'7025550111'","'5550100111'").replace("'7025550122'","'5550100122'").replace("'7025550133'","'5550100133'")
s=rep(s,"Johnny Mac's","{{name}}",count=0) if "Johnny Mac's" in s else s
wr('owner.html',s)
left=re.findall(r".{0,30}(?:Johnny|Henderson|Nevada|702|jm_).{0,30}",s); print('owner residual',left)
# ---- photo list
s=rd('photo-list.html')
s=rep(s,"<title>Appetizer photo list | Johnny Mac's</title>","<title>Appetizer photo list | {{name}}</title>")
s=rep(s,"Private photo list for Johnny Mac's: the 15 appetizers that still need a real photo.","Private photo list for {{name}}: the {{photo_count}} appetizers that still need a real photo.")
s=rep(s,"<b>Johnny Mac's<span>Photo list</span></b>","<b>{{name}}<span>Photo list</span></b>")
s=rep(s,"<h1>15 appetizers still need a real photo</h1>","<h1>{{photo_count}} appetizers still need a real photo</h1>")
s=rep(s,"Only real photos of Johnny Mac's own food go in the app. The two garlic breads already have&nbsp;one.","Only real photos of {{name_poss}} own food go in the app. Dishes that already have a photo are not on this&nbsp;list.")
s=re.sub(r"var D=\[\[.*?\]\];",lambda m:"var D={{json:photo_dishes}};",s,count=1,flags=re.S)
s=rep(s,"KEY='jm_photolist_v1'","KEY='{{storage.photolist}}'")
wr('photo-list.html',s)
print('photo residual',re.findall(r".{0,30}(?:Johnny|Henderson|jm_).{0,30}",s))
# ---- manifest
m=json.loads(rd('manifest.webmanifest'))
print(m)
