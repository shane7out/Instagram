const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:720,height:1280}});await p.goto('http://localhost:8123/_intro.html');await p.waitForTimeout(800);
const N=360;for(let i=0;i<N;i++){await p.evaluate(t=>setT(t),i/30);await p.screenshot({path:'frames/f_'+String(i).padStart(4,'0')+'.png'});}
await b.close()})();
