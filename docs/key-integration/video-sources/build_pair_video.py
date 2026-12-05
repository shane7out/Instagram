import re,json
s=open('lessonclaude-video.html',encoding='utf-8').read()
a=s.index('/* C1 intro */'); b=s.index('/*SUBS*/')
head=s[:a]; tail=s[b:]
tail=re.sub(r'/\*SUBS\*/.*?/\*ENDSUBS\*/','/*SUBS*/window.SUBS=[];/*ENDSUBS*/',tail,flags=re.S)
def sec(t): return '<div style="font-size:20px;letter-spacing:.2em;color:#9bb4c4;font-weight:900;margin-bottom:8px">%s</div>'%t
def card(at,label,text,sub=None,col=None):
    return ('<div class="card a" data-a="%s,.7,up" style="width:640px;padding:22px 26px;text-align:center;%s">'%(at,('border-color:%s'%col) if col else '')
        +sec(label)+'<div style="font-size:36px;font-weight:900;line-height:1.2">%s</div>'%text+('<div style="font-size:23px;color:#9bb4c4;font-weight:700;margin-top:6px">%s</div>'%sub if sub else '')+'</div>')
def S(id,dur,pill,h,cards):
    return "scene(%r,%d,topbar(%r,%r)+'<div class=\"vis\" style=\"justify-content:center;gap:22px\">'+\n %s+'</div>',null);\n"%(id,dur,pill,h,"+\n ".join(repr(c) for c in cards))
sc=[]
KEYGLOW="ic('key',%d,0.6).replace('stroke=\"currentColor\"','stroke=\"#fff\" style=\"filter:drop-shadow(0 0 16px rgba(120,210,255,.75))\"')"
sc.append('''scene('p1',10,
 '<div class="full">'+
 '<div class="a" data-a="0.2,.9,pop" style="width:280px;height:280px">'+'''+KEYGLOW%280+'''+'</div>'+
 '<div class="pill a" data-a="0.8,0.5,fade">Two ways, side by side</div>'+
 '<div id="ttl" style="display:none"></div><div style="text-align:center;font-weight:900;font-size:74px;line-height:1.05;width:660px"><div class="a" data-a="1.2,0.6,up">Key Rewards</div><div class="a b" data-a="1.8,0.6,up" style="font-size:60px">+ Rewards Software</div></div>'+
 '<div class="a" data-a="3.0,0.9,fade" style="width:620px;text-align:center;font-size:32px;line-height:1.3;color:#b4c8d6;font-weight:600">One for our audience. One for your own customers.</div>'+
 '<div class="a b" data-a="5.6,0.8,fade" style="font-size:30px;line-height:1.25;font-weight:900;text-align:center;width:640px">These are tools, not magic.</div></div>',null);
''')
sc.append(S('p2',11,'Key Rewards','Free keys for <span class="b">our audience.</span>',[
 card(1.0,'FOR LAS VEGAS LOCALS','Free keys, no cost to join'),
 card(3.8,'PART OF KEY TECHNOLOGIES','Our thank-you to the community'),
 card(6.4,'USE THEM FOR','Food, events and meet-ups','And share them with friends','#4cc3f1')]))
sc.append(S('p3',11,'Why it matters to you','People with keys <span class="b">can come to you.</span>',[
 card(1.0,'KEY HOLDERS','Are our audience'),
 card(3.8,'YOUR BUSINESS','Can be a place they come to','You choose the offers'),
 card(6.6,'HONEST NOTE','We promise no results','It is one more way to be found','#f9d75c')]))
sc.append(S('p4',11,'Rewards Software','Your <span class="b">own</span> reward system.',[
 card(1.0,'THIS ONE IS YOURS','Your points, your offers, your rules'),
 card(3.8,'CUSTOMERS JOIN WITH','Name, phone and email','A social handle is optional'),
 card(6.6,'YOU CHOOSE','What a point is worth','And what it can be spent on','#4cc3f1')]))
sc.append('''scene('p5',12,topbar('How a visit plays out','Photo. <span class="b">Rounded up.</span> Points.')+
 '<div class="vis" style="justify-content:center;gap:20px">'+
 '<div class="a" data-a="1.0,.7,up">'+receiptHtml(360)+'</div>'+
 '<div class="a" data-a="4.0,.6,fade" style="font-size:52px;color:#4cc3f1;line-height:1">&darr;</div>'+
 '<div class="card a" data-a="5.0,.7,pop" style="width:560px;padding:20px 26px;text-align:center;border-color:#4cc3f1"><div style="font-size:22px;letter-spacing:.2em;color:#9bb4c4;font-weight:900">$42.80 ROUNDS UP TO</div><div style="font-size:84px;font-weight:900;line-height:1.05" class="b">43 points</div></div>'+
 '<div class="a" data-a="7.6,.7,fade" style="font-size:28px;color:#b4c8d6;font-weight:700;text-align:center;width:600px">Your team sees each photo and checks it</div></div>',null);
''')
sc.append(S('p6',11,'Redeem','Spend points <span class="b">your way.</span>',[
 card(1.0,'AT THE COUNTER','Your team sees the code and checks it'),
 card(3.8,'EXPIRY IS YOUR CHOICE','Points can expire, or never expire','You can mix both'),
 card(6.6,'THE CUSTOMER','Always sees which',None,'#4cc3f1')]))
sc.append('''scene('p7',10,topbar('Side by side','Always <span class="b">together.</span>')+
 '<div class="vis" style="justify-content:center;gap:24px">'+
 '<div class="card a" data-a="1.0,.7,left" style="width:640px;padding:24px 28px;display:flex;align-items:center;gap:24px"><div class="ico" style="width:96px;height:96px;flex:none">'+ic('key',54)+'</div><div><div style="font-size:40px;font-weight:900">Key Rewards</div><div style="font-size:25px;color:#9bb4c4;font-weight:700;margin-top:4px">Brings an audience to you</div></div></div>'+
 '<div class="a" data-a="3.6,.6,fade" style="font-size:40px;font-weight:900;color:#4cc3f1">+</div>'+
 '<div class="card a" data-a="4.4,.7,left" style="width:640px;padding:24px 28px;display:flex;align-items:center;gap:24px;border-color:#4cc3f1"><div class="ico" style="width:96px;height:96px;flex:none">'+ic('stack',54)+'</div><div><div style="font-size:40px;font-weight:900">Rewards Software</div><div style="font-size:25px;color:#9bb4c4;font-weight:700;margin-top:4px">Keeps your customers coming back</div></div></div>'+
 '<div class="a" data-a="7.0,.7,fade" style="font-size:28px;color:#b4c8d6;font-weight:700;text-align:center;width:600px">On one page of our site</div></div>',null);
''')
sc.append('''scene('p8',12,
 '<div class="full">'+
 '<div class="a" data-a="0.2,.9,pop" style="width:220px;height:220px">'+'''+KEYGLOW%220+'''+'</div>'+
 '<div class="pill a" data-a="0.8,.5,fade">Try both</div>'+
 '<div class="a" data-a="1.2,.8,up" style="width:660px;text-align:center;font-size:54px;line-height:1.08;font-weight:900">See the tour,<br><span class="b">then your own system.</span></div>'+
 '<div class="a" data-a="3.4,.8,fade" style="font-size:28px;color:#b4c8d6;font-weight:700;text-align:center;width:620px;line-height:1.3">You stay in charge. We promise no results.</div></div>',null);
''')
open('keyrewards-pair-video.html','w',encoding='utf-8').write(head+'/* pair video */\n'+''.join(sc)+tail)
dur=[10,11,11,11,12,11,10,12];st=[];t=0
for d in dur: st.append(t);t+=d
L=["Two ways to bring people back, side by side. Key Rewards is for our audience. Rewards Software is a reward system for your own customers. These are tools, not magic.",
"First, Key Rewards. They are free keys for Las Vegas locals, and they are part of Key Technologies. People use keys for food, events and meet-ups, and they can share them with friends.",
"Here's why it matters to you. People who hold keys can come to your business, and you choose the offers. You can change them any time. We promise no results, but it is one more way to be found.",
"Second, Rewards Software. This one is yours. Your points, your offers, your rules. Customers join with their first name, last name, phone and email, and a social handle is optional.",
"Here's how a visit plays out. The customer takes a photo of the receipt. The total rounds up, so forty-two eighty earns forty-three points. Your team sees each photo and checks it, and the points land in the customer's wallet.",
"Then they redeem. Your team sees the code and checks it. And you decide whether points expire or never expire. You can even mix both, and the customer always sees which. No surprises.",
"Put them side by side. Key Rewards is ours, and it brings an audience to you. Rewards Software is yours, and it keeps your customers coming back. Always together, on one page.",
"Try both. See the Key Rewards tour first, to see what our audience sees. Then try the Rewards Software demo, to see your own system. They sit next to each other on one page. You stay in charge, and we promise no results."]
json.dump([[round(1.2*st[i]+0.35,2),L[i]] for i in range(8)],open('keyrewards-pair-narration-lines.json','w'),indent=1)
print(t,t*1.2)
