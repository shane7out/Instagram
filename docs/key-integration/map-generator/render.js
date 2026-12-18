const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const f=process.argv[2],o=process.argv[3];const b=await chromium.launch({args:['--no-sandbox']});const p=await b.newPage({viewport:{width:1080,height:1290},deviceScaleFactor:2});
const svg=fs.readFileSync(f,'utf8');await p.goto('http://localhost:8741/johnny-macs-demo/rewards.html');
await p.setContent('<link rel="stylesheet" href="http://localhost:8741/fonts/lato.css"><body style="margin:0;background:#06240f">'+svg+'</body>');await p.waitForTimeout(800);
await p.screenshot({path:o,type:'jpeg',quality:84,clip:{x:0,y:0,width:1080,height:1290}});await b.close()})()
