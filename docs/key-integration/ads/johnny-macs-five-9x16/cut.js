const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const p=await b.newPage();
const src='data:image/jpeg;base64,'+fs.readFileSync('/home/user/Instagram/docs/key-integration/backup-johnny-macs-menu/menu-original-two-buffalos.jpg').toString('base64');
await p.setContent('<canvas id=c></canvas>');
const out=await p.evaluate(async(src)=>{
 const img=new Image();img.src=src;await img.decode();
 const X0=890,Y0=8,CW=200,CH=122,S=1;
 const c=document.getElementById('c');c.width=CW;c.height=CH;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,X0,Y0,CW,CH,0,0,CW,CH);
 const d=g.getImageData(0,0,CW,CH),px=d.data,N=CW*CH,m=new Uint8Array(N);
 for(let i=0;i<N;i++){const r=px[4*i],gg=px[4*i+1],bb=px[4*i+2];
  const blue=(bb>120&&r<70&&gg<85&&bb-r>80);const red=(r>170&&gg<100&&bb<100);
  m[i]=(blue||red)?1:0}
 // keep largest connected component
 const lab=new Int32Array(N);let best=0,bestL=0,L=0;
 for(let s=0;s<N;s++){if(!m[s]||lab[s])continue;L++;let q=[s],n=0;lab[s]=L;while(q.length){const v=q.pop();n++;const x=v%CW,y=(v/CW)|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=CW||ny>=CH)continue;const u=ny*CW+nx;if(m[u]&&!lab[u]){lab[u]=L;q.push(u)}}}if(n>best){best=n;bestL=L}}
 const cnt={};for(let i=0;i<N;i++)if(lab[i])cnt[lab[i]]=(cnt[lab[i]]||0)+1;const k=new Uint8Array(N);for(let i=0;i<N;i++)k[i]=(lab[i]&&cnt[lab[i]]>=120)?1:0;
 // close small gaps (dilate then erode) and fill holes
 function dil(a,r){const o=new Uint8Array(N);for(let y=0;y<CH;y++)for(let x=0;x<CW;x++){let v=0;for(let dy=-r;dy<=r&&!v;dy++)for(let dx=-r;dx<=r;dx++){const nx=x+dx,ny=y+dy;if(nx>=0&&ny>=0&&nx<CW&&ny<CH&&a[ny*CW+nx]){v=1;break}}o[y*CW+x]=v}return o}
 function ero(a,r){const o=new Uint8Array(N);for(let y=0;y<CH;y++)for(let x=0;x<CW;x++){let v=1;for(let dy=-r;dy<=r&&v;dy++)for(let dx=-r;dx<=r;dx++){const nx=x+dx,ny=y+dy;if(!(nx>=0&&ny>=0&&nx<CW&&ny<CH&&a[ny*CW+nx])){v=0;break}}o[y*CW+x]=v}return o}
 let cl=ero(dil(k,2),2);
 // fill holes: flood outside from border
 const out=new Uint8Array(N);let q=[];for(let x=0;x<CW;x++){q.push(x);q.push((CH-1)*CW+x)}for(let y=0;y<CH;y++){q.push(y*CW);q.push(y*CW+CW-1)}
 while(q.length){const v=q.pop();if(out[v]||cl[v])continue;out[v]=1;const x=v%CW,y=(v/CW)|0;if(x>0)q.push(v-1);if(x<CW-1)q.push(v+1);if(y>0)q.push(v-CW);if(y<CH-1)q.push(v+CW)}
 const filled=new Uint8Array(N);for(let i=0;i<N;i++)filled[i]=out[i]?0:1;
 // white outline = dilation of filled by 3px
 const ring=dil(filled,3);
 const o=g.createImageData(CW,CH);let minx=CW,miny=CH,maxx=0,maxy=0;
 for(let i=0;i<N;i++){if(ring[i]){const x=i%CW,y=(i/CW)|0;minx=Math.min(minx,x);maxx=Math.max(maxx,x);miny=Math.min(miny,y);maxy=Math.max(maxy,y);
  if(filled[i]){o.data[4*i]=px[4*i];o.data[4*i+1]=px[4*i+1];o.data[4*i+2]=px[4*i+2]}else{o.data[4*i]=o.data[4*i+1]=o.data[4*i+2]=255}
  o.data[4*i+3]=255}}
 const w=maxx-minx+1,h=maxy-miny+1;
 const c2=document.createElement('canvas');c2.width=CW;c2.height=CH;c2.getContext('2d').putImageData(o,0,0);
 const c3=document.createElement('canvas');c3.width=w;c3.height=h;c3.getContext('2d').drawImage(c2,minx,miny,w,h,0,0,w,h);
 return {w,h,png:c3.toDataURL('image/png')}},src);
fs.writeFileSync('src/bills-cutout.png',Buffer.from(out.png.split(',')[1],'base64'));
console.log(out.w,out.h,(out.w/out.h).toFixed(4));await b.close()})();
