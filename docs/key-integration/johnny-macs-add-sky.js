const {chromium}=require('playwright');const fs=require('fs');
const IMG='/home/user/Instagram/sites/key-technologies/johnny-macs-demo/img/';
// poles (x ranges to repair) per image, measured on the 1100 and 1290 wide versions
const JOBS=[['store-full.pre-sky.jpg','store-full.jpg',160,{src:[[384,152]]}],['store-hero.pre-sky.jpg','store-hero.jpg',150,{src:[[0,200]]}]];
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const p=await b.newPage();await p.setContent('<canvas id=c></canvas>');
for(const [src,dst,EXT,cfg] of JOBS){
 const data='data:image/jpeg;base64,'+fs.readFileSync(src).toString('base64');
 const out=await p.evaluate(async([data,EXT,cfg])=>{
  const img=new Image();img.src=data;await img.decode();const W=img.width,H=img.height;
  const c=document.getElementById('c');c.width=W;c.height=H+EXT;const g=c.getContext('2d',{willReadFrequently:true});
  g.drawImage(img,0,EXT);
  // sky built from real cloud texture: vertical mirror of clean sky patches, tiled with flips so every join is continuous
  const SRC=cfg.src; // [[x0,w],[x0,w]] clean sky patches (no poles or flags) in the top EXT rows
  const strip=document.createElement('canvas');strip.width=W;strip.height=EXT;const sg=strip.getContext('2d');
  let x=0,i=0;const tiles=[];
  while(x<W){const [sx,sw]=SRC[0];tiles.push([sx,sw,i%2===1]);x+=sw;i++}
  x=0;tiles.forEach(([sx,sw,flip],k)=>{sg.save();sg.translate(x+(flip?sw:0),EXT);sg.scale(flip?-1:1,-1);sg.drawImage(img,sx,0,sw,EXT,0,0,sw,EXT);sg.restore();x+=sw});
  g.drawImage(strip,0,0);
  // deeper blue toward the very top, softly
  const gr=g.createLinearGradient(0,0,0,EXT);gr.addColorStop(0,'rgba(20,80,200,.38)');gr.addColorStop(1,'rgba(20,80,200,0)');g.fillStyle=gr;g.fillRect(0,0,W,EXT);
  // soften the join with the real picture
  const sb=g.getImageData(0,EXT-16,W,16);const s2=sb.data;const row=g.getImageData(0,EXT,W,1).data;
  for(let y=0;y<16;y++){const f=(y+1)/17;for(let xx=0;xx<W;xx++){const ii=4*(y*W+xx);for(let k=0;k<3;k++)s2[ii+k]=s2[ii+k]*(1-f)+row[4*xx+k]*f}}
  g.putImageData(sb,0,EXT-16);
  return c.toDataURL('image/jpeg',0.93)},[data,EXT,cfg]);
 fs.writeFileSync(IMG+dst,Buffer.from(out.split(',')[1],'base64'));console.log('sky added',dst)}
await b.close()})();
