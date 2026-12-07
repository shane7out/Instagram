// Share cards (800x600, used as the picture when a demo or video link is shared): the card stays whole, and a slim Key Technologies strip is added UNDER it
// (key + KeyTechnologies.si + the phone number). Originals stay in video/cards/ (copies in docs/key-integration/backup-cards/). Output: video/cards/<name>-kt.jpg (800x664).
// usage: NODE_PATH=$(npm root -g) node docs/key-integration/brand_cards.js   (site served on localhost:8190)
const { chromium } = require('playwright');
const NAMES = ['education', 'guest-security', 'restaurant', 'rewards-tour', 'sales-team'];
(async () => {
  const b = await chromium.launch();
  for (const n of NAMES) {
    const p = await b.newPage({ viewport: { width: 800, height: 664 } });
    await p.setContent('<link rel="stylesheet" href="http://localhost:8190/fonts/lato.css"><body style="margin:0;width:800px;height:664px;background:#0a1824;position:relative;overflow:hidden"><img src="http://localhost:8190/video/cards/' + n + '.jpg" style="position:absolute;left:0;top:0;width:800px;height:600px;display:block">'
      + '<div style="position:absolute;left:0;right:0;top:600px;height:64px;background:#0a1824;border-top:3px solid #00a8e1;display:flex;align-items:center;justify-content:center;gap:16px;color:#fff;font:700 24px/1 -apple-system,BlinkMacSystemFont,\'SF Pro Display\',\'Segoe UI\',system-ui,Roboto,Helvetica,Arial,sans-serif"><img src="http://localhost:8190/brand/key-bar.svg" style="width:50px;height:21px;display:block"><span><span style="color:#22c0f7">Key</span>Technologies<span style="color:#22c0f7">.si</span></span><span style="color:#4cc3f1">&middot;</span><span style="color:#cfe9f7">(702)&nbsp;430-2150</span></div></body>');
    await p.waitForTimeout(900);
    await p.screenshot({ path: '/home/user/Instagram/sites/key-technologies/video/cards/' + n + '-kt.jpg', type: 'jpeg', quality: 88 });
    await p.close(); console.log('ok', n);
  }
  await b.close();
})();
