// Puts the Key Technologies brand bar (gold key + KeyTechnologies.si) on top of every 9:16 video cover so no cover is "naked" (Shane, 2026-12-06).
// usage: NODE_PATH=$(npm root -g) node docs/key-integration/brand_posters.js   (needs the site served on localhost:8190)
// The bar sits on the empty top strip of each cover (the sales-rep cover, whose content starts higher, is moved down 96 px instead), so the play button never lands on the title. Output: video/<name>-kt.jpg, then point the pages at it.
const { chromium } = require('playwright');
const SRC = {
  'rewards-software-tour-poster-v3': 'RENDER:/home/user/Instagram/docs/key-integration/video-sources/rewards-software-poster.html',
  'key-rewards-and-software-poster-v4': 'video/key-rewards-and-software-poster-v4.jpg',
  'guest-data-security-poster-v3': 'video/guest-data-security-poster-v3.jpg',
  'restaurant-guest-journey-poster-v10': 'video/restaurant-guest-journey-poster-v10.jpg',
  'sales-rep-howto-poster': 'video/sales-rep-howto-poster.jpg',
  'education-level-1-poster-v2': 'video/education-level-1-poster-v2.jpg',
  'education-level-2-poster-v2': 'video/education-level-2-poster-v2.jpg'
};
const BAR = `<div style="position:absolute;left:0;right:0;top:0;height:88px;background:#0a1824;border-bottom:3px solid #00a8e1;box-shadow:0 6px 26px rgba(0,168,225,.35);display:flex;align-items:center;justify-content:center;gap:16px;z-index:5">
<img src="http://localhost:8190/brand/key-bar.svg" style="width:68px;height:29px;display:block"><div style="font:700 40px/1 -apple-system,BlinkMacSystemFont,'SF Pro Display','Segoe UI',system-ui,Roboto,Helvetica,Arial,sans-serif;letter-spacing:-.01em;color:#fff"><span style="color:#22c0f7">Key</span>Technologies<span style="color:#22c0f7">.si</span></div></div>`;
const PHONE_STRIP = `<div style="position:absolute;left:0;right:0;bottom:0;height:78px;background:#0a1824;border-top:3px solid #00a8e1;box-shadow:0 -6px 26px rgba(0,168,225,.35);display:flex;align-items:center;justify-content:center;font:700 30px/1 -apple-system,BlinkMacSystemFont,'SF Pro Display','Segoe UI',system-ui,Roboto,Helvetica,Arial,sans-serif;color:#fff;letter-spacing:.01em;z-index:5">Call or text&nbsp;<span style="color:#22c0f7">(702)&nbsp;430-2150</span></div>`;
(async () => {
  const b = await chromium.launch();
  for (const [name, src] of Object.entries(SRC)) {
    if (process.argv[2] && name !== process.argv[2]) continue;   // optional: only this cover
    const p = await b.newPage({ viewport: { width: 720, height: 1280 } });
    let bg;
    if (src.startsWith('RENDER:')) {
      const fs = require('fs'); const html = fs.readFileSync(src.slice(7), 'utf8');
      await p.setContent('<base href="http://localhost:8190/">' + html); await p.waitForTimeout(800);
      bg = 'data:image/png;base64,' + (await p.screenshot()).toString('base64');
    } else bg = 'http://localhost:8190/' + src;
    await p.setContent('<body style="margin:0;width:720px;height:1280px;overflow:hidden;background:#03070c;position:relative"><img src="' + bg + '" style="position:absolute;left:0;top:'+(name==='sales-rep-howto-poster'?96:0)+'px;width:720px;height:1280px">' + BAR + PHONE_STRIP + '</body>');
    await p.waitForTimeout(800);
    await p.screenshot({ path: '/home/user/Instagram/sites/key-technologies/video/' + name + '-kt.jpg', type: 'jpeg', quality: 86 });
    await p.close(); console.log('ok', name);
  }
  await b.close();
})();
