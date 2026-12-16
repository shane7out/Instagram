const {chromium}=require('playwright');const fs=require('fs');
const IMG='/home/user/Instagram/sites/key-technologies/johnny-macs-demo/img/';
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const p=await b.newPage();await p.setContent('<canvas id=c></canvas>');
const data='data:image/jpeg;base64,'+fs.readFileSync('store-full.pre-awning.jpg').toString('base64');
const out=await p.evaluate(async(data)=>{
 const img=new Image();img.src=data;await img.decode();const c=document.getElementById('c');c.width=img.width;c.height=img.height;const g=c.getContext('2d');g.drawImage(img,0,0);
 const TXT='FAMOUS WINGS';
 const cx=862,cy=809,capH=29;
 let fs=capH/0.66;g.font='700 '+fs+'px "Liberation Serif"';
 g.textAlign='center';g.textBaseline='alphabetic';
 let w=g.measureText(TXT).width;const maxW=285;if(w>maxW){fs*=maxW/w;g.font='700 '+fs+'px "Liberation Serif"';w=g.measureText(TXT).width}
 if(g.letterSpacing!==undefined)g.letterSpacing='1px';
 w=g.measureText(TXT).width;
 const base=cy+capH/2;
 // shamrock
 function shamrock(x,y,s){g.save();g.translate(x,y);g.scale(s,s);g.beginPath();const r=7;[[0,-8],[-8,0],[8,0]].forEach(([dx,dy])=>{g.moveTo(dx+r,dy);g.arc(dx,dy,r,0,6.2832)});g.fill();g.beginPath();g.moveTo(-1.6,3);g.quadraticCurveTo(-1,13,-4,18);g.lineTo(4,18);g.quadraticCurveTo(1,13,1.6,3);g.closePath();g.fill();g.restore()}
 g.save();
 g.fillStyle='rgba(236,228,196,0.94)';g.shadowColor='rgba(0,30,15,.55)';g.shadowBlur=1.2;g.shadowOffsetX=0.6;g.shadowOffsetY=1.2;
 g.fillText(TXT,cx,base);
 const half=w/2;shamrock(cx-half-32,cy-6,1.15);shamrock(cx+half+32,cy-6,1.15);
 g.restore();
 return {png:c.toDataURL("image/jpeg",0.94),w,fs}},data);
fs.writeFileSync(IMG+'store-full.jpg',Buffer.from(out.png.split(',')[1],'base64'));console.log('text width',Math.round(out.w),'font',Math.round(out.fs));await b.close()})();
