const {chromium}=require('playwright');
const [a,b]=[+process.argv[2],+process.argv[3]];
(async()=>{const br=await chromium.launch();const p=await br.newPage({viewport:{width:720,height:1280}});await p.goto('http://localhost:8140/v5.html');await p.waitForTimeout(1000);
for(let i=a;i<b;i++){await p.evaluate(t=>setT(t),i/30);await p.screenshot({path:'frames/f_'+String(i).padStart(5,'0')+'.png'})}
await br.close()})();
