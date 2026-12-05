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
KEYGLOW="goldKey(%d)"
sc.append('''const GOLD='data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNjAgMTIwIiByb2xlPSJpbWciIGFyaWEtbGFiZWw9IkdvbGQga2V5Ij4KPGRlZnM+CjxsaW5lYXJHcmFkaWVudCBpZD0ia2IiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiB4MT0iOCIgeTE9IjE0IiB4Mj0iMjM2IiB5Mj0iMTA2Ij48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiNGRkYzQUUiLz48c3RvcCBvZmZzZXQ9Ii4xMyIgc3RvcC1jb2xvcj0iI0Y5RDc1QyIvPjxzdG9wIG9mZnNldD0iLjI4IiBzdG9wLWNvbG9yPSIjRThCMDJDIi8+PHN0b3Agb2Zmc2V0PSIuNDIiIHN0b3AtY29sb3I9IiNCRTgyMTgiLz48c3RvcCBvZmZzZXQ9Ii41MyIgc3RvcC1jb2xvcj0iI0VGQzQ0MyIvPjxzdG9wIG9mZnNldD0iLjY4IiBzdG9wLWNvbG9yPSIjRkJENjZDIi8+PHN0b3Agb2Zmc2V0PSIuODIiIHN0b3AtY29sb3I9IiNERkE1MjMiLz48c3RvcCBvZmZzZXQ9Ii45MyIgc3RvcC1jb2xvcj0iI0JGODIwRiIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iI0EwNjYwOCIvPjwvbGluZWFyR3JhZGllbnQ+CjxsaW5lYXJHcmFkaWVudCBpZD0ia3MiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiB4MT0iMCIgeTE9IjE4IiB4Mj0iMCIgeTI9IjEwMiI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZmZmIiBzdG9wLW9wYWNpdHk9Ii4zIi8+PHN0b3Agb2Zmc2V0PSIuMzUiIHN0b3AtY29sb3I9IiNmZmYiIHN0b3Atb3BhY2l0eT0iMCIvPjxzdG9wIG9mZnNldD0iLjY1IiBzdG9wLWNvbG9yPSIjNGEyYTAwIiBzdG9wLW9wYWNpdHk9IjAiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMzZjIzMDAiIHN0b3Atb3BhY2l0eT0iLjQiLz48L2xpbmVhckdyYWRpZW50Pgo8bGluZWFyR3JhZGllbnQgaWQ9Imt2IiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgeDE9IjgiIHkxPSIxNCIgeDI9IjIzNiIgeTI9IjEwNiI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjRkZGQkUwIiBzdG9wLW9wYWNpdHk9Ii44Ii8+PHN0b3Agb2Zmc2V0PSIuNCIgc3RvcC1jb2xvcj0iI0ZGRkJFMCIgc3RvcC1vcGFjaXR5PSIwIi8+PHN0b3Agb2Zmc2V0PSIuNjIiIHN0b3AtY29sb3I9IiM1YTMzMDAiIHN0b3Atb3BhY2l0eT0iMCIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzVhMzMwMCIgc3RvcC1vcGFjaXR5PSIuMzgiLz48L2xpbmVhckdyYWRpZW50Pgo8bGluZWFyR3JhZGllbnQgaWQ9ImtlIiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgeDE9IjAiIHkxPSIxOCIgeDI9IjAiIHkyPSIxMDIiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI0ZGRkJENiIvPjxzdG9wIG9mZnNldD0iLjUiIHN0b3AtY29sb3I9IiNEREE0MkEiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiM2QjQwMDUiLz48L2xpbmVhckdyYWRpZW50Pgo8bGluZWFyR3JhZGllbnQgaWQ9ImtoIiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgeDE9IjAiIHkxPSI0MCIgeDI9IjAiIHkyPSI4MiI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjNWYzODAzIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjRkZFOUEwIi8+PC9saW5lYXJHcmFkaWVudD4KPGNsaXBQYXRoIGlkPSJrYyI+PHBhdGggZD0iTTMwIDIwSDcwQTIyIDIyIDAgMCAxIDkyIDQyVjQ2QzkyIDUwIDk4IDUyIDEwOCA1MkgyMjhBOCA4IDAgMCAxIDIzNiA2MEE4IDggMCAwIDEgMjI4IDY4SDIxNlY4OEE2IDYgMCAwIDEgMjEwIDk0SDIwMkE2IDYgMCAwIDEgMTk2IDg4VjY4SDE4NFY4MkE2IDYgMCAwIDEgMTc4IDg4SDE3MEE2IDYgMCAwIDEgMTY0IDgyVjY4SDEwOEM5OCA2OCA5MiA3MCA5MiA3NFY3OEEyMiAyMiAwIDAgMSA3MCAxMDBIMzBBMjIgMjIgMCAwIDEgOCA3OFY0MkEyMiAyMiAwIDAgMSAzMCAyMFoiLz48L2NsaXBQYXRoPgo8ZmlsdGVyIGlkPSJrYmwiIHg9Ii01JSIgeT0iLTMwJSIgd2lkdGg9IjExMCUiIGhlaWdodD0iMTYwJSI+PGZlR2F1c3NpYW5CbHVyIHN0ZERldmlhdGlvbj0iLjYiLz48L2ZpbHRlcj4KPC9kZWZzPgo8cGF0aCBmaWxsPSJ1cmwoI2tiKSIgZmlsbC1ydWxlPSJldmVub2RkIiBkPSJNMzAgMjBINzBBMjIgMjIgMCAwIDEgOTIgNDJWNDZDOTIgNTAgOTggNTIgMTA4IDUySDIyOEE4IDggMCAwIDEgMjM2IDYwQTggOCAwIDAgMSAyMjggNjhIMjE2Vjg4QTYgNiAwIDAgMSAyMTAgOTRIMjAyQTYgNiAwIDAgMSAxOTYgODhWNjhIMTg0VjgyQTYgNiAwIDAgMSAxNzggODhIMTcwQTYgNiAwIDAgMSAxNjQgODJWNjhIMTA4Qzk4IDY4IDkyIDcwIDkyIDc0Vjc4QTIyIDIyIDAgMCAxIDcwIDEwMEgzMEEyMiAyMiAwIDAgMSA4IDc4VjQyQTIyIDIyIDAgMCAxIDMwIDIwWiBNNDAgNDZhOCA4IDAgMCAwLTggOHYxMmE4IDggMCAwIDAgOCA4aDIwYTggOCAwIDAgMCA4LThWNTRhOCA4IDAgMCAwLTgtOFoiLz4KPHBhdGggZmlsbD0idXJsKCNrcykiIGZpbGwtcnVsZT0iZXZlbm9kZCIgZD0iTTMwIDIwSDcwQTIyIDIyIDAgMCAxIDkyIDQyVjQ2QzkyIDUwIDk4IDUyIDEwOCA1MkgyMjhBOCA4IDAgMCAxIDIzNiA2MEE4IDggMCAwIDEgMjI4IDY4SDIxNlY4OEE2IDYgMCAwIDEgMjEwIDk0SDIwMkE2IDYgMCAwIDEgMTk2IDg4VjY4SDE4NFY4MkE2IDYgMCAwIDEgMTc4IDg4SDE3MEE2IDYgMCAwIDEgMTY0IDgyVjY4SDEwOEM5OCA2OCA5MiA3MCA5MiA3NFY3OEEyMiAyMiAwIDAgMSA3MCAxMDBIMzBBMjIgMjIgMCAwIDEgOCA3OFY0MkEyMiAyMiAwIDAgMSAzMCAyMFogTTQwIDQ2YTggOCAwIDAgMC04IDh2MTJhOCA4IDAgMCAwIDggOGgyMGE4IDggMCAwIDAgOC04VjU0YTggOCAwIDAgMC04LThaIi8+CjxnIGNsaXAtcGF0aD0idXJsKCNrYykiPjxwYXRoIGQ9Ik0zMCAyMEg3MEEyMiAyMiAwIDAgMSA5MiA0MlY0NkM5MiA1MCA5OCA1MiAxMDggNTJIMjI4QTggOCAwIDAgMSAyMzYgNjBBOCA4IDAgMCAxIDIyOCA2OEgyMTZWODhBNiA2IDAgMCAxIDIxMCA5NEgyMDJBNiA2IDAgMCAxIDE5NiA4OFY2OEgxODRWODJBNiA2IDAgMCAxIDE3OCA4OEgxNzBBNiA2IDAgMCAxIDE2NCA4MlY2OEgxMDhDOTggNjggOTIgNzAgOTIgNzRWNzhBMjIgMjIgMCAwIDEgNzAgMTAwSDMwQTIyIDIyIDAgMCAxIDggNzhWNDJBMjIgMjIgMCAwIDEgMzAgMjBaIiBmaWxsPSJub25lIiBzdHJva2U9InVybCgja3YpIiBzdHJva2Utd2lkdGg9IjQuNiIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIvPgo8cGF0aCBkPSJNMTggMjlDMTggMjUgMjEgMjQgMzAgMjRINjZNMTE0IDU3SDIyNiIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utb3BhY2l0eT0iLjUiIHN0cm9rZS13aWR0aD0iMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBmaWx0ZXI9InVybCgja2JsKSIvPjwvZz4KPHBhdGggZmlsbD0ibm9uZSIgc3Ryb2tlPSJ1cmwoI2tlKSIgc3Ryb2tlLXdpZHRoPSIxLjQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiIGQ9Ik0zMCAyMEg3MEEyMiAyMiAwIDAgMSA5MiA0MlY0NkM5MiA1MCA5OCA1MiAxMDggNTJIMjI4QTggOCAwIDAgMSAyMzYgNjBBOCA4IDAgMCAxIDIyOCA2OEgyMTZWODhBNiA2IDAgMCAxIDIxMCA5NEgyMDJBNiA2IDAgMCAxIDE5NiA4OFY2OEgxODRWODJBNiA2IDAgMCAxIDE3OCA4OEgxNzBBNiA2IDAgMCAxIDE2NCA4MlY2OEgxMDhDOTggNjggOTIgNzAgOTIgNzRWNzhBMjIgMjIgMCAwIDEgNzAgMTAwSDMwQTIyIDIyIDAgMCAxIDggNzhWNDJBMjIgMjIgMCAwIDEgMzAgMjBaIi8+CjxwYXRoIGZpbGw9Im5vbmUiIHN0cm9rZT0idXJsKCNraCkiIHN0cm9rZS13aWR0aD0iMS44IiBkPSJNNDAgNDZhOCA4IDAgMCAwLTggOHYxMmE4IDggMCAwIDAgOCA4aDIwYTggOCAwIDAgMCA4LThWNTRhOCA4IDAgMCAwLTgtOFoiLz4KPC9zdmc+';function goldKey(w){return '<img src="'+GOLD+'" alt="" style="width:'+w+'px;height:auto;display:block;margin:0 auto;filter:drop-shadow(0 0 16px rgba(249,215,92,.5))">'}
''')
sc.append('''scene('p1',10,
 '<div class="full">'+
 '<div class="a" data-a="0.2,.9,pop" style="width:280px;height:280px">'+'''+KEYGLOW%280+'''+'</div>'+
 '<div class="pill a" data-a="0.8,0.5,fade">Two ways, side by side</div>'+
 '<div id="ttl" style="display:none"></div><div style="text-align:center;font-weight:900;font-size:74px;line-height:1.05;width:660px"><div class="a" data-a="1.2,0.6,up">Key Rewards</div><div class="a b" data-a="1.8,0.6,up" style="font-size:60px">+ Rewards</div></div>'+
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
 card(6.6,'ONE MORE WAY','To be found','By people looking for places to go','#f9d75c')]))
sc.append(S('p4',11,'Rewards','Your <span class="b">own</span> reward system.',[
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
 '<div class="card a" data-a="1.0,.7,left" style="width:640px;padding:24px 28px;display:flex;align-items:center;gap:24px"><div class="ico" style="width:96px;height:96px;flex:none">'+goldKey(60)+'</div><div><div style="font-size:40px;font-weight:900">Key Rewards</div><div style="font-size:25px;color:#9bb4c4;font-weight:700;margin-top:4px">Brings an audience to you</div></div></div>'+
 '<div class="a" data-a="3.6,.6,fade" style="font-size:40px;font-weight:900;color:#4cc3f1">+</div>'+
 '<div class="card a" data-a="4.4,.7,left" style="width:640px;padding:24px 28px;display:flex;align-items:center;gap:24px;border-color:#4cc3f1"><div class="ico" style="width:96px;height:96px;flex:none">'+ic('stack',54)+'</div><div><div style="font-size:40px;font-weight:900">Rewards</div><div style="font-size:25px;color:#9bb4c4;font-weight:700;margin-top:4px">Keeps your customers coming back</div></div></div>'+
 '<div class="a" data-a="7.0,.7,fade" style="font-size:28px;color:#b4c8d6;font-weight:700;text-align:center;width:600px">On one page of our site</div></div>',null);
''')
sc.append('''scene('p8',12,
 '<div class="full">'+
 '<div class="a" data-a="0.2,.9,pop" style="width:220px;height:220px">'+'''+KEYGLOW%220+'''+'</div>'+
 '<div class="pill a" data-a="0.8,.5,fade">Try both</div>'+
 '<div class="a" data-a="1.2,.8,up" style="width:660px;text-align:center;font-size:54px;line-height:1.08;font-weight:900">See the tour,<br><span class="b">then your own system.</span></div>'+
 '<div class="a" data-a="3.4,.8,fade" style="font-size:28px;color:#b4c8d6;font-weight:700;text-align:center;width:620px;line-height:1.3">You stay in charge.</div></div>',null);
''')
open('keyrewards-pair-video.html','w',encoding='utf-8').write(head+'/* pair video */\n'+''.join(sc)+tail)
dur=[10,11,11,11,12,11,10,12];st=[];t=0
for d in dur: st.append(t);t+=d
L=["Two ways to bring people back, side by side. Key Rewards is for our audience. Rewards is a reward system for your own customers. These are tools, not magic.",
"First, Key Rewards. They are free keys for Las Vegas locals, and they are part of Key Technologies. People use keys for food, events and meet-ups, and they can share them with friends.",
"Here's why it matters to you. People who hold keys can come to your business, and you choose the offers. You can change them any time. It is one more way to be found by people looking for places to go.",
"Second, Rewards. This one is yours. Your points, your offers, your rules. Customers join with their first name, last name, phone and email, and a social handle is optional.",
"Here's how a visit plays out. The customer takes a photo of the receipt. The total rounds up, so forty-two eighty earns forty-three points. Your team sees each photo and checks it, and the points land in the customer's wallet.",
"Then they redeem. Your team sees the code and checks it. And you decide whether points expire or never expire. You can even mix both, and the customer always sees which. No surprises.",
"Put them side by side. Key Rewards is ours, and it brings an audience to you. Rewards is yours, and it keeps your customers coming back. Always together, on one page.",
"Try both. See the Key Rewards tour first, to see what our audience sees. Then try the Rewards demo, to see your own system. They sit next to each other on one page. You stay in charge, and you can start with either one."]
json.dump([[round(1.2*st[i]+0.35,2),L[i]] for i in range(8)],open('keyrewards-pair-narration-lines.json','w'),indent=1)
print(t,t*1.2)
