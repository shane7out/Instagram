const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});
for(const [f,w,h] of [['promo',1080,640],['map',1080,1000]])for(const k of ['a','b','c']){const p=await b.newPage({viewport:{width:w,height:h}});await p.setContent('<link rel="stylesheet" href="http://localhost:8231/fonts/lato.css"><body style="margin:0;background:#000">'+fs.readFileSync(f+'-'+k+'.svg','utf8')+'</body>');await p.waitForTimeout(700);await p.screenshot({path:f+'-'+k+'.png',clip:{x:0,y:0,width:w,height:h}});await p.close()}
await b.close();console.log('rendered')})();
