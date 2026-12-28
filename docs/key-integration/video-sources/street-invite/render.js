const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file://'+process.cwd()+'/'+(process.argv[2]||'video.html'));await p.waitForTimeout(500);
const OUT=process.argv[3]||'frames';fs.mkdirSync(OUT,{recursive:true});const FPS=24,DUR=36;
for(let i=0;i<FPS*DUR;i++){const t=i/FPS;await p.evaluate(t=>window.setT(t),t);await p.screenshot({path:OUT+'/f'+String(i).padStart(4,'0')+'.jpg',type:'jpeg',quality:92});}
await b.close();})();
