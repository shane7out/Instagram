const {chromium}=require('playwright');const fs=require('fs');
const IMG='/home/user/Instagram/sites/key-technologies/johnny-macs-demo/img/';
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const p=await b.newPage();await p.setContent('<canvas id=c></canvas>');
const data='data:image/jpeg;base64,'+fs.readFileSync('store-full.pre-awning.jpg').toString('base64');
const out=await p.evaluate(async(data)=>{
 const img=new Image();img.src=data;await img.decode();const c=document.getElementById('c');c.width=img.width;c.height=img.height;const g=c.getContext('2d');g.drawImage(img,0,0);
 const TXT='FAMOUS WINGS';
 const cx=862,cy=713,capH=28;
 let fs=capH/0.66;g.font='italic 700 '+fs+'px "Liberation Serif"';
 g.textAlign='center';g.textBaseline='alphabetic';
 let w=g.measureText(TXT).width;const maxW=285;if(w>maxW){fs*=maxW/w;g.font='italic 700 '+fs+'px "Liberation Serif"';w=g.measureText(TXT).width}
 if(g.letterSpacing!==undefined)g.letterSpacing='1px';
 w=g.measureText(TXT).width;
 const base=cy+capH/2;
 // shamrock
 const SX=418,SY=700,SW=40,SH=34;const sp=g.getImageData(SX,SY,SW,SH);const sd=sp.data;const cv=document.createElement('canvas');cv.width=SW;cv.height=SH;const cg=cv.getContext('2d');const o=cg.createImageData(SW,SH);
 for(let i=0;i<SW*SH;i++){const l=0.3*sd[4*i]+0.59*sd[4*i+1]+0.11*sd[4*i+2];const al=Math.max(0,Math.min(1,(l-120)/60));o.data[4*i]=243;o.data[4*i+1]=236;o.data[4*i+2]=206;o.data[4*i+3]=255*al}
 cg.putImageData(o,0,0);
 function shamrock(x,y){g.drawImage(cv,Math.round(x-SW/2),Math.round(y-SH/2))}
 g.save();
 g.fillStyle='rgba(243,236,206,1)';g.strokeStyle='rgba(243,236,206,1)';g.lineWidth=1.3;g.lineJoin='round';g.shadowColor='rgba(0,30,15,.55)';g.shadowBlur=1.2;g.shadowOffsetX=0.6;g.shadowOffsetY=1.2;
 g.strokeText(TXT,cx,base);g.fillText(TXT,cx,base);
 const half=w/2;shamrock(cx-half-32,cy+2);shamrock(cx+half+32,cy+2);
 g.restore();
 return {png:c.toDataURL("image/jpeg",0.94),w,fs}},data);
fs.writeFileSync(IMG+'store-full.jpg',Buffer.from(out.png.split(',')[1],'base64'));console.log('text width',Math.round(out.w),'font',Math.round(out.fs));await b.close()})();
