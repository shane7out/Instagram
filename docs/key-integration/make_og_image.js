// Makes the link-preview picture (og-image-9.jpg, 1200x630): the key + KeyTechnologies.si, the headline, the blue ring frame. No dots.
// usage: NODE_PATH=$(npm root -g) node docs/key-integration/make_og_image.js   (site served on localhost:8190)
const { chromium } = require('playwright');
const HTML = `<body style="margin:0;width:1200px;height:630px;background:#0f171e;position:relative;overflow:hidden;font-family:Lato,-apple-system,'Segoe UI',Arial,sans-serif;color:#fff">
<link rel="stylesheet" href="http://localhost:8190/fonts/lato.css">
<div style="position:absolute;inset:0;background:radial-gradient(ellipse 70% 60% at 50% 40%,rgba(0,168,225,.30),transparent 70%),linear-gradient(#0b1b2a,#0a141d)"></div>
<div style="position:absolute;left:34px;top:34px;right:34px;bottom:34px;border:4px solid #4cc3f1;border-radius:30px;box-shadow:0 0 38px rgba(0,168,225,.45),0 0 0 2px rgba(76,195,241,.15) inset"></div>
<div style="position:absolute;left:0;right:0;top:92px;display:flex;align-items:center;justify-content:center;gap:26px">
 <img src="http://localhost:8190/brand/key-bar.svg" style="width:150px;height:64px;display:block">
 <div style="font:700 66px/1 -apple-system,BlinkMacSystemFont,'SF Pro Display','Segoe UI',system-ui,Roboto,Helvetica,Arial,sans-serif;letter-spacing:-.01em"><span style="color:#22c0f7">Key</span>Technologies<span style="color:#22c0f7">.si</span></div></div>
<div style="position:absolute;left:90px;right:90px;top:232px;text-align:center;font-weight:900;font-size:68px;line-height:1.14;letter-spacing:-.01em;text-wrap:balance">We use AI/SI tools to help your business become <span style="color:#4cc3f1">more profitable.</span></div>
<div style="position:absolute;left:0;right:0;bottom:78px;text-align:center;font-weight:700;font-size:32px;color:#b9d6ea;letter-spacing:.02em">Las Vegas, Nevada &nbsp;&middot;&nbsp; Call or text (702)&nbsp;430-2150</div></body>`;
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await p.setContent(HTML); await p.waitForTimeout(1200);
  await p.screenshot({ path: '/home/user/Instagram/sites/key-technologies/og-image-9.jpg', type: 'jpeg', quality: 90 }); await b.close(); console.log('ok'); })();
