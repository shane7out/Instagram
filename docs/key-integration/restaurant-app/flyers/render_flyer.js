// Prints each flyer HTML to a Letter PDF (2 pages) and a preview picture of each side. Usage: node render_flyer.js <out-dir>
const {chromium}=require('playwright');const fs=require('fs');const dir=process.argv[2];
(async()=>{const b=await chromium.launch();for(const f of fs.readdirSync(dir).filter(x=>x.endsWith('.html'))){const base=f.replace('.html','');const p=await b.newPage({viewport:{width:816,height:1056},deviceScaleFactor:1.5});
 await p.goto('file://'+dir+'/'+f);await p.waitForTimeout(800);
 await p.pdf({path:dir+'/'+base+'.pdf',width:'8.5in',height:'11in',printBackground:true,margin:{top:0,right:0,bottom:0,left:0}});
 for(const s of ['front','back']){const e=await p.$('#'+s);await e.screenshot({path:dir+'/'+base+'-'+s+'.png'})}
 await p.close()}
await b.close();console.log('flyers done')})();
