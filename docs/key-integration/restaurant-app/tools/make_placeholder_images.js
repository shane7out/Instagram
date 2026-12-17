// Draws neutral PLACEHOLDER pictures (logo, app icons, storefront, location) for a new restaurant so the app looks complete while
// the real logo and photos are collected. Usage: NODE_PATH=$(npm root -g) node make_placeholder_images.js <outDir> "<Name>" "#primary" "#accent"
// Nothing is downloaded. Real pictures replace these by dropping files with the same names into the brand's img folder.
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const [out,name,primary,accent]=[process.argv[2],process.argv[3]||'Sample Restaurant',process.argv[4]||'#b3261e',process.argv[5]||'#ffb347'];
(async()=>{fs.mkdirSync(out,{recursive:true});const b=await chromium.launch({args:['--no-sandbox']});const p=await b.newPage();
const make=async(w,h,draw,type)=>p.evaluate(([w,h,src,type])=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');(new Function('g','w','h',src))(g,w,h);return c.toDataURL(type,0.92)},[w,h,draw,type||'image/png']);
const initials=name.split(/\s+/).map(x=>x[0]).join('').slice(0,2).toUpperCase();
const logo=`g.fillStyle='${primary}';g.beginPath();g.arc(w/2,h/2,w/2,0,7);g.fill();g.lineWidth=w*0.04;g.strokeStyle='${accent}';g.beginPath();g.arc(w/2,h/2,w*0.44,0,7);g.stroke();g.fillStyle='#fff';g.font='900 '+(w*0.36)+'px Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.fillText('${initials}',w/2,h/2+w*0.02);`;
const save=(f,d)=>fs.writeFileSync(path.join(out,f),Buffer.from(d.split(',')[1],'base64'));
save('logo.png',await make(400,380,logo));
save('apple-touch-icon.png',await make(180,180,`g.fillStyle='${primary}';g.fillRect(0,0,w,h);`+logo.replace(/g\.fillStyle='[^']*';g\.beginPath\(\);g\.arc\(w\/2,h\/2,w\/2,0,7\);g\.fill\(\);/,'')));
save('app-icon-192.png',await make(192,192,`g.fillStyle='${primary}';g.fillRect(0,0,w,h);`+logo.replace(/g\.fillStyle='[^']*';g\.beginPath\(\);g\.arc\(w\/2,h\/2,w\/2,0,7\);g\.fill\(\);/,'')));
save('app-icon-512.png',await make(512,512,`g.fillStyle='${primary}';g.fillRect(0,0,w,h);`+logo.replace(/g\.fillStyle='[^']*';g\.beginPath\(\);g\.arc\(w\/2,h\/2,w\/2,0,7\);g\.fill\(\);/,'')));
const scene=(label)=>`var gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'${primary}');gr.addColorStop(1,'#1b1b1b');g.fillStyle=gr;g.fillRect(0,0,w,h);g.fillStyle='${accent}';g.fillRect(0,h*0.78,w,h*0.04);g.fillStyle='rgba(255,255,255,.92)';g.textAlign='center';g.textBaseline='middle';g.font='900 '+(w*0.07)+'px Georgia,serif';g.fillText(${JSON.stringify(name)},w/2,h*0.42);g.font='700 '+(w*0.028)+'px sans-serif';g.fillText(${JSON.stringify(label)},w/2,h*0.55);`;
save('hero.jpg',await make(1100,796,scene('PLACEHOLDER PICTURE: replace with a photo of the storefront'),'image/jpeg'));
save('hero-wide.jpg',await make(1290,505,scene('PLACEHOLDER PICTURE'),'image/jpeg'));
save('dish.jpg',await make(600,450,`g.fillStyle='#2b2b2b';g.fillRect(0,0,w,h);g.fillStyle='${accent}';g.beginPath();g.arc(w/2,h*0.46,h*0.26,0,7);g.fill();g.fillStyle='#2b2b2b';g.beginPath();g.arc(w/2,h*0.46,h*0.2,0,7);g.fill();g.fillStyle='rgba(255,255,255,.9)';g.textAlign='center';g.font='700 '+(w*0.05)+'px sans-serif';g.fillText('Photo coming soon',w/2,h*0.86);`,'image/jpeg'));
save('loc-main.jpg',await make(480,192,scene('PLACEHOLDER PICTURE'),'image/jpeg'));
await b.close();console.log('placeholder pictures written to',out)})();
