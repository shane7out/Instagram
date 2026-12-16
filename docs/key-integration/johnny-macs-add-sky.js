const {chromium}=require('playwright');const fs=require('fs');
const IMG='/home/user/Instagram/sites/key-technologies/johnny-macs-demo/img/';
// poles (x ranges to repair) per image, measured on the 1100 and 1290 wide versions
const JOBS=[['store-full.pre-sky.jpg','store-full.jpg',64,{src:[[10,150],[384,152],[648,126],[960,138]]}],['store-hero.pre-sky.jpg','store-hero.jpg',58,{src:[[10,190],[450,150],[700,170],[1000,230],[470,130],[720,150],[1040,220]]}]];
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const p=await b.newPage();await p.setContent('<canvas id=c></canvas>');
for(const [src,dst,EXT,cfg] of JOBS){
 const data='data:image/jpeg;base64,'+fs.readFileSync(src).toString('base64');
 const out=await p.evaluate(async([data,EXT,cfg])=>{
  const img=new Image();img.src=data;await img.decode();const W=img.width,H=img.height;
  const c=document.getElementById('c');c.width=W;c.height=H+EXT;const g=c.getContext('2d',{willReadFrequently:true});
  g.drawImage(img,0,EXT);
  // sky from real cloud patches (vertical flip only, so the join with the picture is continuous), crossfaded side by side
  const SRC=cfg.src;const strip=document.createElement('canvas');strip.width=W;strip.height=EXT;const sg=strip.getContext('2d');
  const OV=36;let x=0,i=0;
  while(x<W){const [sx,sw]=SRC[i%SRC.length];const tile=document.createElement('canvas');tile.width=sw;tile.height=EXT;const tg=tile.getContext('2d');tg.save();tg.translate(0,EXT);tg.scale(1,-1);tg.drawImage(img,sx,4,sw,EXT,0,0,sw,EXT);tg.restore();
   if(i>0){const gr=tg.createLinearGradient(0,0,OV,0);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,1)');tg.globalCompositeOperation='destination-in';tg.fillStyle=gr;tg.fillRect(0,0,sw,EXT)}
   sg.drawImage(tile,i>0?x-OV:x,0);x+=i>0?sw-OV:sw;i++}
  {const sd=sg.getImageData(0,0,W,EXT);const d=sd.data;const rr=g.getImageData(0,EXT+2,W,1).data;for(const [a,b] of (W>1200?[[385,415],[633,663],[912,942]]:[[330,362],[538,574],[774,808]])){for(let xx=a;xx<=b;xx++){const t=(xx-a)/(b-a);for(let k=0;k<3;k++)rr[4*xx+k]=rr[4*(a-1)+k]*(1-t)+rr[4*(b+1)+k]*t}}
   const bl=(arr,get)=>{const o=new Float32Array(W);const R=24;for(let xx=0;xx<W;xx++){let a=0,n=0;for(let k=-R;k<=R;k++){const q=Math.min(W-1,Math.max(0,xx+k));a+=get(q);n++}o[xx]=a/n}return o};
   for(let k=0;k<3;k++){const T=bl(0,q=>rr[4*q+k]);const P=bl(0,q=>d[4*((EXT-1)*W+q)+k]);
    for(let y=0;y<EXT;y++){const w=Math.pow((y+1)/EXT,1.5);for(let xx=0;xx<W;xx++){const ii=4*(y*W+xx)+k;d[ii]=Math.max(0,Math.min(255,d[ii]+(T[xx]-P[xx])*w))}}}
   sg.putImageData(sd,0,0)}
  g.drawImage(img,0,4,img.width,1,0,EXT,img.width,4);
  g.drawImage(strip,0,0);
  g.save();g.filter='blur(0.5px)';g.drawImage(strip,0,0);g.restore();
  const gr2=g.createLinearGradient(0,0,0,EXT);gr2.addColorStop(0,'rgba(24,84,200,.22)');gr2.addColorStop(1,'rgba(24,84,200,0)');g.fillStyle=gr2;g.fillRect(0,0,W,EXT);
  const sb=g.getImageData(0,EXT-12,W,12);const s2=sb.data;const row=g.getImageData(0,EXT,W,1).data;
  for(let y=0;y<12;y++){const f=(y+1)/13;for(let xx=0;xx<W;xx++){const ii=4*(y*W+xx);for(let k=0;k<3;k++)s2[ii+k]=s2[ii+k]*(1-f)+row[4*xx+k]*f}}
  
  return c.toDataURL('image/jpeg',0.93)},[data,EXT,cfg]);
 fs.writeFileSync(IMG+dst,Buffer.from(out.split(',')[1],'base64'));console.log('sky added',dst)}
await b.close()})();
