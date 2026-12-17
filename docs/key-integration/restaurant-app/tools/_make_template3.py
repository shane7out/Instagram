#!/usr/bin/env python3
"""ONE-TIME helper (kept for the record): legal page templates from the live Johnny Mac's pages."""
import re
D='/home/user/Instagram/sites/key-technologies/johnny-macs-demo/'
T='/home/user/Instagram/docs/key-integration/restaurant-app/template/'
def rep(s,a,b,count=None):
    n=s.count(a)
    if n<1: raise SystemExit('MISSING '+a[:90])
    if count and n!=count: print('NOTE',n,'vs',count,a[:60])
    return s.replace(a,b)
OP="Johnny Mac's Sports Bar &amp; Grill, 842 S Boulder Hwy, Henderson, Nevada 89015, telephone 702-564-2121"
for f in ['terms.html','privacy.html','accessibility.html']:
    s=open(D+f,encoding='utf-8').read()
    s=s.replace(OP,'{{raw:legal.operator_h}}')
    s=s.replace("Johnny Mac's Sports Bar &amp; Grill, 842 S Boulder Hwy, Henderson, Nevada 89015. Telephone 702-564-2121.","{{raw:legal.contact_h}}")
    s=s.replace("The Johnny helper","The {{helper.name}} helper").replace('"Johnny" in the app','"{{helper.name}}" in the app').replace("what you type to Johnny in the app","what you type to {{helper.name}} in the app")
    s=s.replace("Johnny Mac's","{{name}}")
    s=s.replace("702-564-2121","{{phone}}")
    s=s.replace("Effective December 17, 2026","Effective {{legal.effective}}")
    s=s.replace("You must be 18 years or older","You must be {{rewards.minAge}} years or older").replace("The app is for people 18 and older. We do not knowingly collect information from anyone under 18.","The app is for people {{rewards.minAge}} and older. We do not knowingly collect information from anyone under {{rewards.minAge}}.")
    s=s.replace("equal to 10% of what","equal to {{rewards.backPct}}% of what").replace("get 5% off their first bill","get {{rewards.firstBillPct}}% off their first bill")
    s=s.replace("You may send up to three receipts a day.","You may send up to {{receipts.perDayWord}} receipts a day.")
    s=s.replace("the State of Nevada. Any court case about the app or program must be brought in the state or federal courts located in Clark County, Nevada,","the State of {{legal.state}}. Any court case about the app or program must be brought in the state or federal courts located in {{legal.county}},")
    s=s.replace("Alcohol is served only to people 21 and over with valid identification. Pictures of drinks are not an offer to serve anyone under 21. Please drink responsibly.","<!--IF legal.alcohol-->Alcohol is served only to people 21 and over with valid identification. Pictures of drinks are not an offer to serve anyone under 21. Please drink responsibly.<!--/IF legal.alcohol-->")
    s=re.sub(r"<li><b>Nevada residents:</b>.*?</li>","{{raw:legal.stateRightsHtml}}",s,flags=re.S)
    s=s.replace("with a Johnny Mac's","with a {{name}}")
    open(T+f,'w',encoding='utf-8').write(s)
    print(f,'residual',re.findall(r".{0,30}(?:Johnny|Henderson|Nevada|Clark|702).{0,30}",s))
