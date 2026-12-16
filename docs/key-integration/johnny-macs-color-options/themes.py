import re,os,subprocess
DEMO='/home/user/Instagram/sites/key-technologies/johnny-macs-demo/'
T={
 'a':dict(name='Buffalo Blue',card='#eaf1fb',edge='#9db8e0',light='#eef4ff',acc='#2f6fe4',acc2='#7fa8f2',acct='#ffffff',accb='#bcd2fa',land='#c9d6ea',river_txt='#27405f',mute='#4a5f7d'),
 'b':dict(name='Wing Orange',card='#f4f6f3',edge='#c3cec0',light='#f4f7f3',acc='#ff7b1c',acc2='#ffa65c',acct='#1a1209',accb='#ffc08a',land='#d9ddd5',river_txt='#3c4438',mute='#586255'),
 'c':dict(name='Mint and Teal',card='#e2f0e6',edge='#8fbfa0',light='#eaf6ee',acc='#1fb5a6',acc2='#6fd9ce',acct='#06201c',accb='#9be3da',land='#cfe3d5',river_txt='#2b4a3a',mute='#4f6a5a'),
}
def recolor(svg,t):
    s=svg
    s=s.replace('stop-color="#ffe566"','stop-color="%s"'%t['acc2']).replace('stop-color="#f3b800"','stop-color="%s"'%t['acc'])
    s=s.replace('#ffe566',t['acc2']).replace('#ffd54a',t['acc2'])
    s=s.replace('#f3e8cb',t['light']).replace('#c9bf9f',t['land']).replace('#e8ddb8',t['edge']).replace('#4b4430',t['river_txt'])
    s=s.replace('fill="#12301c"','fill="%s"'%t['acct'])
    return s
for k,t in T.items():
    for src,dst in (('promo.svg','promo-%s.svg'%k),('optA.svg','map-%s.svg'%k)):
        open(dst,'w').write(recolor(open(src).read(),t))
print('ok')
