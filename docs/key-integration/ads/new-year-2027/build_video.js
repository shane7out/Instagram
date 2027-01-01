// 2026 to 2027 Las Vegas restaurants: a 34 second vertical video for Shane's Instagram (@lasvegas_restaurants).
// Facts: only the holiday hours each restaurant posted on its own Instagram (seen in Shane's screenshots, Dec 31 2026).
// No photos or logos of other people, no prices, no music, no narration. Key Technologies blues and white, no gold, no pills, no shouting.
// Run: NODE_PATH=$(npm root -g) node build_video.js   (needs playwright with chromium, and ffmpeg). Writes new-year-2027.mp4 and poster.jpg here.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const HERE = __dirname, W = 720, H = 1280, FPS = 24, DUR = 34;
const OPEN = [["Lao Hu Tong", "11 am to 10 pm"], ["Kogi Vegas", "11:30 am to 1 am"], ["Shinjuku Ramen", "open 24 hours"],
  ["Boba Cucue", "12 pm to 8 pm"], ["Tacos Los Barrios", "regular hours"], ["Abuela's Tacos", "open Jan 1"]];
const CLOSED = ["Greek Chicken", "closed Jan 1 to 3"];
const html = `<!doctype html><meta charset=utf-8><style>
*{box-sizing:border-box;margin:0}
html,body{width:${W}px;height:${H}px;overflow:hidden;background:linear-gradient(180deg,#0f171e,#142a3a);font-family:Inter,'Inter Display',system-ui,sans-serif;color:#fff}
#brand{position:absolute;left:60px;top:58px;font-size:26px;font-weight:600;color:#b0c4d2}
#rule{position:absolute;left:60px;right:60px;top:112px;height:2px;background:#2a4a60}
.c{position:absolute;left:0;right:0;text-align:center}
.t1{font-size:48px;font-weight:800}.blue{color:#22c0f7}.soft{color:#b0c4d2}
#h{position:absolute;left:60px;top:160px;font-size:46px;font-weight:800;white-space:nowrap}
.row{position:absolute;left:60px;right:60px;height:96px;border-radius:16px;border:2px solid #22c0f7;background:rgba(34,192,247,.13);display:flex;align-items:center;justify-content:space-between;padding:0 30px}
.row.cl{border-color:#b0c4d2;background:none}
.row b{font-size:32px;font-weight:700;white-space:nowrap}.row span{font-size:30px;font-weight:500;color:#22c0f7;white-space:nowrap}.row.cl span{color:#b0c4d2}
#note{position:absolute;left:0;right:0;top:1146px;text-align:center;font-size:25px;line-height:36px;color:#b0c4d2}
#made{position:absolute;left:0;right:0;top:1156px;text-align:center;font-size:24px;color:#b0c4d2}
</style>
<div id=brand>Las Vegas Restaurants</div><div id=rule></div>
<div class=c id=s1a style="top:440px"><div class=t1>Saying goodbye to 2026</div><div class="t1 blue" style="margin-top:14px">and hello to 2027</div></div>
<div class="c soft" id=s1b style="top:650px;font-size:36px;font-weight:500">Las Vegas restaurants</div>
<div id=h>Open on New Year's Day</div>
<div id=rows></div>
<div id=note>Hours as each restaurant posted on Instagram<br>on Dec 31, 2026. Check before you go.</div>
<div class=c id=e1 style="top:450px;font-size:70px;font-weight:800;line-height:96px">Happy New Year,<br><span class=blue>from Las Vegas</span></div>
<div class="c soft" id=e2 style="top:690px;font-size:36px;font-weight:500">@lasvegas_restaurants</div>
<div id=made>Made with AI/SI tools.</div>
<script>
const OPEN=${JSON.stringify(OPEN)},CLOSED=${JSON.stringify(CLOSED)};
const ease=x=>{x=Math.max(0,Math.min(1,x));return 1-Math.pow(1-x,3)},fade=(t,a,b=.5)=>ease((t-a)/b);
const rows=document.getElementById('rows'),R=[];
[...OPEN.map(r=>[...r,0]),[...CLOSED,1]].forEach((r,i)=>{const d=document.createElement('div');d.className='row'+(r[2]?' cl':'');d.innerHTML='<b>'+r[0].replace("'","&#39;")+'</b><span>'+r[1]+'</span>';rows.appendChild(d);R.push(d)});
const $=id=>document.getElementById(id);
window.render=function(t){
  const a1=fade(t,.2,.6)*(1-fade(t,3.8,.6));
  $('s1a').style.opacity=a1;$('s1a').style.transform='translateY('+(1-fade(t,.2,.6))*30+'px)';
  $('s1b').style.opacity=fade(t,1.4,.6)*(1-fade(t,3.8,.6));
  const out=1-fade(t,27.6,.6),ha=t<4.4?0:fade(t,4.4,.6)*out;
  $('h').style.opacity=ha;
  R.forEach((d,i)=>{const closed=i===OPEN.length,ts=closed?5.4+OPEN.length*1.7+.6:5.4+i*1.7,p=fade(t,ts,.55)*out;
    d.style.opacity=p;d.style.top=(252+i*112+(1-p)*26)+'px'});
  $('note').style.opacity=fade(t,19.6,.6)*out;
  const e=fade(t,28,.7);$('e1').style.opacity=e;$('e1').style.transform='translateY('+(1-e)*24+'px)';
  $('e2').style.opacity=fade(t,29.2,.7);$('made').style.opacity=fade(t,30.2,.7)*.8;
};
</script>`;
(async () => {
  const tmp = path.join(HERE, '_frames'); fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp);
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  await p.setContent(html); await p.evaluate(() => document.fonts.ready);
  const n = DUR * FPS;
  for (let i = 0; i < n; i++) { await p.evaluate(t => render(t), i / FPS); await p.screenshot({ path: path.join(tmp, 'f' + String(i).padStart(4, '0') + '.png') }); }
  await p.evaluate(t => render(t), DUR - 0.5); await p.screenshot({ path: path.join(HERE, 'poster.jpg'), type: 'jpeg', quality: 88 });
  await b.close();
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(tmp, 'f%04d.png'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '24', '-preset', 'medium', '-movflags', '+faststart', path.join(HERE, 'new-year-2027.mp4')]);
  fs.rmSync(tmp, { recursive: true, force: true }); console.log('done', n, 'frames');
})();
