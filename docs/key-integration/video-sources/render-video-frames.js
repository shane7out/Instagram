// Renders frames [first, last) of the guest experience video at 30 fps, 720x1280, to ./frames/f_00000.png ...
// The animation runs KS = 1.2 times slower than its own clock (Shane, 2026-12-02: "it is going too fast"), so frame i shows setT(i / 30 / KS).
// Serve this folder (with the video HTML as v6.html and /fonts -> sites/key-technologies/fonts) on http://localhost:8140 , then run 4 copies in parallel over equal ranges.
// Total frames = round(TOTAL * KS * 30), TOTAL = window.TOTAL in the page (208 s of animation = 7488 frames, 249.6 s before the 1.06 speed-up).
const {chromium}=require('playwright');
const [a,b]=[+process.argv[2],+process.argv[3]];const KS=1.2;
(async()=>{const br=await chromium.launch();const p=await br.newPage({viewport:{width:720,height:1280}});await p.goto('http://localhost:8140/v6.html');await p.waitForTimeout(1000);
for(let i=a;i<b;i++){await p.evaluate(t=>setT(t),i/30/KS);await p.screenshot({path:'frames/f_'+String(i).padStart(5,'0')+'.png'})}
await br.close()})();
