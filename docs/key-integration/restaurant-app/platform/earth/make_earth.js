// Draws the Earth texture (equirectangular 2048x1024) and a cloud mask from Natural Earth country outlines
// (public domain, via the world-atlas 2.0.2 data file, read here as DATA only). Output: two JPEG files.
// Usage: NODE_PATH=$(npm root -g) node make_earth.js <countries-50m.json> <out-dir>
const {chromium}=require('playwright');const fs=require('fs');
const [,, src, outDir]=process.argv;const topo=JSON.parse(fs.readFileSync(src,'utf8'));
(async()=>{const b=await chromium.launch();const p=await b.newPage();
const res=await p.evaluate(async (topo)=>{
 const W=2048,H=1024,X=lon=>(lon+180)/360*W,Y=lat=>(90-lat)/180*H;
 // topojson decode
 const sc=topo.transform.scale,tr=topo.transform.translate;
 const arcs=topo.arcs.map(a=>{let x=0,y=0;return a.map(pt=>{x+=pt[0];y+=pt[1];return[x*sc[0]+tr[0],y*sc[1]+tr[1]]})});
 function ring(idx){let out=[];idx.forEach(i=>{let a=i<0?arcs[~i].slice().reverse():arcs[i];out=out.concat(out.length?a.slice(1):a)});return out}
 const polys=[];topo.objects.countries.geometries.forEach(g=>{const parts=g.type==='Polygon'?[g.arcs]:g.arcs;parts.forEach(pp=>polys.push(pp.map(ring)))});
 function unwrap(r){const out=[];let off=0,prev=null;r.forEach(pt=>{let lon=pt[0]+off;if(prev!==null){while(lon-prev>180){off-=360;lon-=360}while(lon-prev<-180){off+=360;lon+=360}}out.push([lon,pt[1]]);prev=lon});
  const a=out[0],z=out[out.length-1];if(Math.abs(z[0]-a[0])>180){const s=Math.sign(a[0]-z[0]);const pole=(out.reduce((m,p)=>m+p[1],0)/out.length)<0?-90.5:90.5;out.push([z[0],pole]);out.push([a[0],pole])}return out}
 function path(c,rings){c.beginPath();rings.forEach(r0=>{const r=unwrap(r0);[-360,0,360].forEach(sh=>{r.forEach((pt,i)=>{const x=X(pt[0]+sh),y=Y(pt[1]);i?c.lineTo(x,y):c.moveTo(x,y)});c.closePath()})})}
 let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
 function mk(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
 // land mask
 const land=mk(W,H),lc=land.getContext('2d');lc.fillStyle='#4f7b3b';polys.forEach(r=>{path(lc,r);lc.fill('evenodd')});
 const ov=mk(W,H),oc=ov.getContext('2d');
 function blob(lon,lat,rx,ry,col,al,rot){oc.save();oc.translate(X(lon),Y(lat));oc.rotate(rot||0);oc.scale(rx/360*W,ry/180*H);const g=oc.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,col.replace('A',al));g.addColorStop(.6,col.replace('A',al*.55));g.addColorStop(1,col.replace('A',0));oc.fillStyle=g;oc.beginPath();oc.arc(0,0,1,0,7);oc.fill();oc.restore()}
 const T='rgba(196,164,98,A)',D='rgba(24,84,40,A)',G='rgba(86,120,60,A)',M='rgba(120,100,78,A)',O='rgba(150,150,110,A)',Sn='rgba(246,248,250,A)',Y2='rgba(176,150,82,A)';
 // humid tropics and forests
 [[-62,-4,13,6,D,.75],[-70,-10,9,6,D,.6],[20,0,10,5,D,.75],[110,0,8,4,D,.7],[100,15,7,6,D,.55],[-85,10,6,3,D,.5],[135,-4,5,3,D,.6],[-95,50,22,9,'rgba(40,96,52,A)',.55],[90,60,40,8,'rgba(40,96,52,A)',.6],[20,62,12,5,'rgba(40,96,52,A)',.55],[-120,56,10,7,'rgba(40,96,52,A)',.5],[78,22,7,5,G,.5],[110,30,10,6,G,.4],[-50,-20,8,7,G,.5],[-60,-34,8,5,G,.55],[15,48,12,4,G,.5],[-90,38,12,6,G,.5],[30,-12,10,6,'rgba(110,128,62,A)',.5]].forEach(a=>blob(...a));
 // deserts and dry lands
 [[10,23,23,8,T,.9],[-5,22,14,6,T,.8],[28,25,10,6,T,.8],[45,24,10,7,T,.85],[55,32,10,6,Y2,.65],[65,40,10,6,Y2,.55],[105,42,12,5,T,.7],[125,-25,13,7,T,.9],[17,-24,6,5,T,.8],[22,-25,6,4,Y2,.6],[-110,34,8,5,T,.7],[-106,29,5,4,T,.6],[-70,-25,3,8,T,.75],[-68,-45,7,5,Y2,.5],[40,14,4,4,Y2,.55],[70,28,7,4,Y2,.6],[80,38,10,4,Y2,.55],[-117,38,5,4,Y2,.6],[135,-30,8,5,Y2,.5],[0,35,9,3,Y2,.5]].forEach(a=>blob(...a));
 // mountains
 [[85,30,12,3,M,.75],[-72,-15,3,22,M,.5],[-72,-40,2,10,M,.6],[-112,44,6,7,M,.45],[-108,36,5,5,M,.35],[10,46,6,2,M,.55],[65,38,6,3,M,.55],[45,38,6,3,M,.5],[100,28,5,4,M,.5],[-5,32,3,2,M,.5],[35,5,3,5,M,.4],[145,-6,6,2,M,.5],[-106,40,4,5,M,.4]].forEach(a=>blob(...a));
 // tundra and ice
 [[-100,70,40,7,O,.7],[100,72,60,6,O,.7],[40,68,12,4,O,.55],[-42,74,14,14,Sn,1],[-40,68,10,8,Sn,1],[-38,80,10,4,Sn,1],[0,-82,200,12,Sn,1],[0,-75,200,7,Sn,1],[-60,-72,40,6,Sn,.9],[170,-80,60,10,Sn,1],[-100,80,50,6,Sn,.9],[90,80,80,5,Sn,.8]].forEach(a=>blob(...a));
 oc.fillStyle=Sn.replace('A',.97);oc.fillRect(0,Y(-62),W,H-Y(-62));oc.fillStyle=Sn.replace('A',.96);oc.fillRect(X(-73),Y(84),X(-25)-X(-73),Y(60)-Y(84));oc.fillRect(X(-25),Y(84),X(-11)-X(-25),Y(68)-Y(84));
 // speckle texture on land
 for(let i=0;i<9000;i++){const x=rnd()*W,y=rnd()*H,r=.8+rnd()*3;oc.fillStyle=rnd()>.5?'rgba(255,255,230,'+(.02+rnd()*.04)+')':'rgba(20,35,15,'+(.04+rnd()*.05)+')';oc.beginPath();oc.arc(x,y,r,0,7);oc.fill()}
 lc.globalCompositeOperation='source-atop';lc.drawImage(ov,0,0);lc.globalCompositeOperation='source-over';
 // ocean
 const oce=mk(W,H),ec=oce.getContext('2d');const gr=ec.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#0e3a66');gr.addColorStop(.5,'#0a3560');gr.addColorStop(1,'#0e3a66');ec.fillStyle=gr;ec.fillRect(0,0,W,H);
 for(let i=0;i<500;i++){const x=rnd()*W,y=rnd()*H,r=20+rnd()*90;const g=ec.createRadialGradient(x,y,0,x,y,r);const dark=rnd()>.5;g.addColorStop(0,dark?'rgba(4,22,48,.18)':'rgba(30,110,170,.10)');g.addColorStop(1,'rgba(0,0,0,0)');ec.fillStyle=g;ec.beginPath();ec.arc(x,y,r,0,7);ec.fill()}
 ec.save();ec.shadowColor='rgba(40,140,190,.6)';ec.shadowBlur=10;ec.fillStyle='#2a7fb0';polys.forEach(r=>{path(ec,r);ec.fill('evenodd')});ec.restore();
 ec.save();ec.shadowColor='rgba(80,190,215,.4)';ec.shadowBlur=3;ec.fillStyle='#4fb0d0';polys.forEach(r=>{path(ec,r);ec.fill('evenodd')});ec.restore();
 ec.drawImage(land,0,0);
 // borders + coasts
 ec.lineJoin='round';ec.strokeStyle='rgba(255,255,255,.34)';ec.lineWidth=.7;polys.forEach(r=>{path(ec,r);ec.stroke()});
 ec.strokeStyle='rgba(20,60,40,.35)';ec.lineWidth=.5;polys.forEach(r=>{path(ec,r);ec.stroke()});
 const earth=oce.toDataURL('image/jpeg',.86);
 // clouds (grey mask)
 const CW=1024,CH=512,cl=mk(CW,CH),cc=cl.getContext('2d');cc.fillStyle='#000';cc.fillRect(0,0,CW,CH);
 for(let i=0;i<260;i++){const x=rnd()*CW,y=(.12+rnd()*.76)*CH,rx=20+rnd()*70,ry=6+rnd()*18;cc.save();cc.translate(x,y);cc.rotate((rnd()-.5)*.6);cc.scale(rx,ry);const g=cc.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba(255,255,255,'+(.35+rnd()*.4)+')');g.addColorStop(1,'rgba(255,255,255,0)');cc.fillStyle=g;cc.beginPath();cc.arc(0,0,1,0,7);cc.fill();cc.restore()}
 const clouds=cl.toDataURL('image/jpeg',.8);
 return{earth,clouds}},topo);
fs.writeFileSync(outDir+'/earth-2048.jpg',Buffer.from(res.earth.split(',')[1],'base64'));fs.writeFileSync(outDir+'/earth-clouds.jpg',Buffer.from(res.clouds.split(',')[1],'base64'));
await b.close();console.log('done')})();
