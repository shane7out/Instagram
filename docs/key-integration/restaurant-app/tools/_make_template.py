#!/usr/bin/env python3
"""ONE-TIME helper (kept for the record): turns the finished Johnny Mac's rewards.html into template/rewards.html."""
import json,re,sys
SRC='/home/user/Instagram/sites/key-technologies/johnny-macs-demo/rewards.html'
s=open(SRC,encoding='utf-8').read()
spans=json.load(open('/tmp/_ext/spans.json'))
def rep(a,b,count=1,must=True):
    global s
    n=s.count(a)
    if must and n<1: raise SystemExit('MISSING: '+a[:90])
    if count and n!=count and must: print('NOTE count',n,'expected',count,'for',a[:60])
    s=s.replace(a,b)
# 1 data blocks (from the back so offsets stay valid)
ph={'GIFTS':'d_gifts','REW':'d_rewards','MENU':'d_menu','LOCS':'d_locations','DAYPIC':'d_daypics','DAYS':'d_days','POP':'d_popular','GAL':'d_gallery'}
for k,(st,en) in sorted(spans.items(),key=lambda kv:-kv[1][0]):
    s=s[:st]+'{{json:'+ph[k]+'}}'+s[en:]
# 2 hero / plaque / theme-ish
rep('.hero .plq2{left:46.6%;width:14%;top:68.6%;height:9.6%;','.hero .plq2{left:{{hero.plaque.left}};width:{{hero.plaque.width}};top:{{hero.plaque.top}};height:{{hero.plaque.height}};')
rep('url(img/store-full6.jpg)','url({{hero.img}})')
rep('aspect-ratio:1100/796;position:relative}','aspect-ratio:{{hero.ratio}};position:relative}')
rep('.hero{aspect-ratio:1100/796;background-position:center top}','.hero{aspect-ratio:{{hero.ratio}};background-position:center top}')
rep('url(img/store-hero.jpg)','url({{hero.landscape}})',count=2)
rep('<span class="plq plq2" aria-hidden="true">Est.<br>1983</span>','<!--IF hero.plaque--><span class="plq plq2" aria-hidden="true">{{raw:hero.plaque.html}}</span><!--/IF hero.plaque-->')
# 3 optional blocks
claim=re.search(r'<div class="award".*?</div></div>\n',s,re.S).group(0)
rep(claim,'<!--IF claim-->'+claim.replace('We serve more wings than anyone else west of the Mississippi River','{{claim.alt}}').replace('&#9733; We serve more wings &#9733;','{{raw:claim.small}}').replace('than anyone else west of','{{claim.em}}').replace('the Mississippi River','{{claim.b}}')+'<!--/IF claim-->')
wm=re.search(r'  <img class="wmap".*?>\n',s,re.S).group(0)
rep(wm,'<!--IF map-->  <img class="wmap" src="{{map.img}}" alt="{{map.alt}}" width="{{map.w}}" height="{{map.h}}">\n<!--/IF map-->')
wk=re.search(r' <div class="rib">This week\'s specials</div>.*?</div>\n',s,re.S).group(0)
rep(wk,'<!--IF weekly-->'+wk.replace('img/specials-1.jpg','{{weekly.img}}').replace('Weekly specials: Tuesday corned beef and cabbage dinner, Wednesday half price pizza, Thursday two for one spaghetti','{{weekly.alt}}').replace('width="900" height="614"','width="{{weekly.w}}" height="{{weekly.h}}"')+'<!--/IF weekly-->')
rep('<div class="two2"><button type="button" class="sbtn" data-menu>Printed menu</button><a class="sbtn"','<div class="two2"><!--IF printedMenu--><button type="button" class="sbtn" data-menu>Printed menu</button><!--/IF printedMenu--><a class="sbtn"')
pm=re.search(r'  <div class="panel mcard2">.*?</div></div>\n',s,re.S).group(0)
rep(pm,'<!--IF printedMenu-->'+pm.replace('img/menu.jpg','{{printedMenu.img}}')+'<!--/IF printedMenu-->')
rep('<img src="img/menu.jpg" alt="Johnny Mac\'s menu: appetizers, chicken fingers, house specialty pizzas, daily deals, salads and sides" width="1100" height="1420">','<!--IF printedMenu--><img src="{{printedMenu.img}}" alt="{{name_poss}} menu: {{printedMenu.alt}}" width="{{printedMenu.w}}" height="{{printedMenu.h}}"><!--/IF printedMenu-->')
rep('   <button class="mbtn" type="button" data-menu>See the menu first</button>\n','   <!--IF printedMenu--><button class="mbtn" type="button" data-menu>See the menu first</button><!--/IF printedMenu-->\n')
rep(' <div class="rib">Inside Johnny Mac’s</div>\n <div id="gal"></div>\n','<!--IF has_gallery--> <div class="rib">Inside {{name_c}}</div>\n <div id="gal"></div>\n<!--/IF has_gallery-->')
# 4 mascot symbol
sym=re.search(r'<symbol id="bison".*?</symbol>',s,re.S).group(0)
rep(sym,'{{raw:mascot_symbol}}')
# 5 JS: money rules and defaults
rep('Math.round(sub*0.05)','Math.round(sub*{{rewards.firstBillPct}}/100)')
rep('earn:Math.ceil(due/10)','earn:Math.ceil(due*{{rewards.backPct}}/100)')
rep('n:Math.ceil(c/10)','n:Math.ceil(c*{{rewards.backPct}}/100)')
rep('var earn=Math.ceil(cents/10);','var earn=Math.ceil(cents*{{rewards.backPct}}/100);')
rep('+yv>NY-18||','+yv>NY-{{rewards.minAge}}||')
rep('MAX_AGE_MIN=15,MAX_PER_DAY=3,MAX_TOTAL=50000;','MAX_AGE_MIN={{receipts.maxAgeMin}},MAX_PER_DAY={{receipts.perDay}},MAX_TOTAL={{receipts.maxTotalCents}};')
rep('MIN_SHARP=60','MIN_SHARP={{receipts.minSharp}}')
rep("KEY='jm_rewards_demo_v8'","KEY='{{storage.app}}'")
rep("OKEY='jm_owner_demo_v1'","OKEY='{{storage.owner}}'")
rep("PKEY='jm_pending_v1'","PKEY='{{storage.pending}}'")
rep("S.loc||'boulder'","S.loc||'{{defaultLocation}}'",count=0)
rep("locById('boulder')","locById('{{defaultLocation}}')",count=0)
rep("timeZone:'America/Los_Angeles',weekday:'long'","timeZone:'{{timezone}}',weekday:'long'")
rep('getFullYear()-1983','getFullYear()-{{since}}')
open('/tmp/_ext/stage1.html','w',encoding='utf-8').write(s)
print('stage1 ok',len(s))

# ---------------------------------------------------------------- stage 2: names, phone, texts, helper
s=open('/tmp/_ext/stage1.html',encoding='utf-8').read()
# bot code made brand-neutral
rep("if(has('hour',' open','close','what time','when do'))return{t:t.indexOf('cedar')>-1||t.indexOf('utah')>-1?botHours(locById('cedar')):t.indexOf('water')>-1?botHours(locById('water')):botHours(locById('{{defaultLocation}}'))+' Other locations have their own hours: ask me for Water Street or Cedar City.'};",
 "if(has('hour',' open','close','what time','when do')){var HL=botLocFor(t);return{t:botHours(HL||locById('{{defaultLocation}}'))+(HL||LOCS.length<2?'':' Other locations have their own hours: ask me for '+LOCS.filter(function(L){return L.id!=='{{defaultLocation}}'}).map(function(L){return L.short||L.n}).join(' or ')+'.')}}")
rep("if(has('where','address','location','directions','near','cedar','water street','boulder','henderson'))","if(has.apply(null,{{raw:bot_where_words}}))")
rep("if(has('menu','food','eat','hungry','pizza','wings','burger'))return{t:'Open the Menu & Order tab for the full menu and prices. Tell me a dish, like \"wings\" or \"pizza\", and I will look it up.'","if(has.apply(null,{{raw:bot_food_words}}))return{t:'Open the Menu & Order tab for the full menu and prices. Tell me a dish, {{js:bot.dishExamples}}, and I will look it up.'")
rep(" function botHours(L)"," function botLocFor(t){for(var i=0;i<LOCS.length;i++){var k=LOCS[i].keys||[];for(var j=0;j<k.length;j++)if(t.indexOf(k[j])>-1)return LOCS[i]}return null}\n function botHours(L)")
rep("' Happy hour is Monday to Friday, 3 to 6 PM.'","'{{js:bot.specialsTail}}'")
rep("Catering and big groups: please call us and ask. A person will tell you what is possible and what it costs.","{{js:bot.cateringLine}}")
rep("Order ahead on the Menu & Order tab, pick a location, and pay when you pick up. Delivery: call the restaurant and ask.","{{js:bot.orderLine}}")
rep("Rewards never expire and have no cash value.","{{js:rewards.expiryLine}}")
# daily feature
old=re.search(r"var ev=el\('div','dayr hi2'\).*?box\.appendChild\(ev\);",s,re.S).group(0)
new=old.replace("var ev=","if(DAILY){var ev=").replace("evi.src='img/real-wings-orange.jpg';evi.alt='Wings';","evi.src=DAILY.img;evi.alt=DAILY.alt;").replace("'Buffalo, New York famous BBQ wings'","DAILY.title").replace("'Signature sauces: Mild, Medium, Hot, Suicide, Hickory BBQ, Teriyaki, Lemon Pepper, Garlic Parmesan.'","DAILY.text").replace("'Every day'","DAILY.label")+"}"
rep(old,new)
rep("{{json:d_days}}","{{json:d_days}};var DAILY={{json:daily}}")
# names
rep("aria-label=\"Johnny Mac's menu\"","aria-label=\"{{name_poss}} menu\"")
rep("Johnny Mac's own","{{name_poss}} own",count=0)
s=s.replace("Johnny Mac's","{{name}}").replace("Johnny Mac’s","{{name_c}}").replace("Johnny Mac\\u2019s","{{name_u}}")
rep("Sports Bar and Grill, Henderson, since 1983","{{kind_and}}, {{city}}, since {{since}}")
rep("Sports Bar and Grill, Henderson","{{kind_and}}, {{city}}")
rep("Sports Bar &amp; Grill &middot; Est. 1983","{{raw:kind_h}} &middot; Est. {{since}}")
rep('class="hn">Henderson<','class="hn">{{city}}<',count=2)
# helper
s=re.sub(r"\bJohnny\b(?!['’\u2019]? ?Mac)",'{{helper.name}}',s)
rep("702-564-2121","{{phone}}",count=0)
rep("+17025642121","{{phone_tel}}",count=0)
rep("johnnymacssportsbar","{{instagram}}",count=0)
rep("Pizza &bull; Wings &bull; Pasta &bull; Gaming","{{raw:tagline}}")
rep("Three locations: two in Henderson, Nevada &bull; one in Cedar City, Utah","{{raw:loc_summary}}")
# percents and age (body only, after <body>)
i=s.index('<body>'); head,body=s[:i],s[i:]
body=re.sub(r'\b5%','{{rewards.firstBillPct}}%',body)
body=re.sub(r'\b10%','{{rewards.backPct}}%',body)
body=body.replace('You must be 18 or older','You must be {{rewards.minAge}} or older').replace('I am 18 or older','I am {{rewards.minAge}} or older')
s=head+body
rep("Demo: the name, email, phone, address and dates are filled in. No password needed.","Demo: nothing is sent anywhere. No password needed.")
rep("<title>{{name}} Rewards | KeyTechnologies.si</title>","<title>{{name}} Rewards | KeyTechnologies.si</title>",must=False)
open('/home/user/Instagram/docs/key-integration/restaurant-app/template/rewards.html','w',encoding='utf-8').write(s)
left=re.findall(r".{0,40}(?:Johnny|Henderson|Boulder|Cedar|Mississippi|1983|Utah|702|wings|Wings|shamrock|Buffalo).{0,40}",s)
print('stage2 ok; residual brand words:',len(left))
for l in left[:40]: print('  ',l.replace('\n',' '))
