#!/usr/bin/env python3
"""Put REAL appetizer photos into Johnny Mac's app (Shane 2026-12-16/17: real photos only).
Drop photos (jpg/jpeg/png/webp) into sites/key-technologies/johnny-macs-demo/img/app/incoming/ named by dish:
  mozzarella-sticks.jpg, zucchini-sticks.jpg, mushroom-caps.jpg, fried-pickle-spears.jpg, cowboy-bites.jpg,
  southwest-eggrolls.jpg, french-fries.jpg, cajun-fries.jpg, garlic-parm-fries.jpg, cheese-fries.jpg, onion-rings.jpg,
  appetizer-meatballs.jpg, pretzel.jpg, veggie-tray.jpg, bag-of-chips.jpg
Run: python3 docs/key-integration/wire_appetizer_photos.py   (uses ffmpeg, already installed; nothing downloaded)
It makes 800x600 copies in img/app/ and rewrites img/app/photos.js. Safe to run again."""
import os,subprocess,json,glob
D='sites/key-technologies/johnny-macs-demo/img/app'
INC=D+'/incoming'
os.makedirs(INC,exist_ok=True)
TEMP={"mozzarella-sticks": "img/real-wings-basket.jpg", "zucchini-sticks": "img/real-wings-orange.jpg", "mushroom-caps": "img/real-wings-lemon.jpg", "fried-pickle-spears": "img/real-wings-celery.jpg", "cowboy-bites": "img/food-wings.jpg", "southwest-eggrolls": "img/real-burger.jpg", "french-fries": "img/real-burger.jpg", "cajun-fries": "img/real-wings-basket.jpg", "garlic-parm-fries": "img/real-pizza-slice.jpg", "cheese-fries": "img/real-pizza-jalapeno.jpg", "onion-rings": "img/real-wings-lemon.jpg", "appetizer-meatballs": "img/food-spaghetti.jpg", "pretzel": "img/garlicbread.jpg", "veggie-tray": "img/real-wings-celery.jpg", "bag-of-chips": "img/real-burger.jpg"}
P={"homemade-garlic-bread":"img/garlicbread.jpg","garlic-bread-4":"img/garlicbread.jpg"}
for f in sorted(glob.glob(INC+'/*')):
    b,e=os.path.splitext(os.path.basename(f));e=e.lower()
    if e not in('.jpg','.jpeg','.png','.webp'):continue
    slug=''.join(c if c.isalnum() else '-' for c in b.lower()).strip('-')
    out=f'{D}/{slug}.jpg'
    r=subprocess.run(['ffmpeg','-loglevel','error','-y','-i',f,'-vf','scale=800:600:force_original_aspect_ratio=increase,crop=800:600','-q:v','4',out])
    if r.returncode==0:P[slug]=f'img/app/{slug}.jpg';print('ok',slug)
    else:print('FAILED',f)
for f in sorted(glob.glob(D+'/*.jpg')):
    slug=os.path.basename(f)[:-4]
    P.setdefault(slug,f'img/app/{slug}.jpg')
T2={k:v for k,v in TEMP.items() if k not in P}
open(D+'/photos.js','w').write('/* TEMPORARY stand-in pictures (APP_PHOTOS_TEMP) are real Johnny Mac\'s food photos from other dishes, only so the demo looks full. Replace with the real dish photo (see wire_appetizer_photos.py). */\nwindow.APP_PHOTOS='+json.dumps(P,sort_keys=True)+';\nwindow.APP_PHOTOS_TEMP='+json.dumps(T2,sort_keys=True)+';\n')
print(len(P),'photos wired')
