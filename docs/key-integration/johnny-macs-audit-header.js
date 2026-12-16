const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--no-sandbox']});
for(const w of [320,390,768]){const p=await b.newPage({viewport:{width:w,height:900}});await p.goto('http://localhost:8231/johnny-macs-demo/rewards.html');await p.waitForTimeout(400);await p.click('#goBtn');await p.click('#openLink');await p.waitForTimeout(500);
const r=await p.evaluate(()=>{const R=s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return {l:Math.round(r.left),r:Math.round(r.right),t:Math.round(r.top),b:Math.round(r.bottom),h:Math.round(r.height)}};
 const top=R('.top'),logo=R('.top img'),title=R('.top b'),call=R('.callb:not(.out)'),x=R('#out'),hero=R('.hero'),tagl=R('.tagl'),tabs=R('.tabs2'),promo=R('#promo');
 return {top,logo,title,call,x,hero,tagl,tabs,promo,
  gaps:{logo_title:title.l-logo.r,call_x:x.l-call.r,x_right:innerWidth-x.r,logo_left:logo.l,vcenter_call:Math.round((call.t+call.b)/2-(top.t+top.b)/2),vcenter_title:Math.round((title.t+title.b)/2-(top.t+top.b)/2),vcenter_logo:Math.round((logo.t+logo.b)/2-(top.t+top.b)/2),hero_to_tagl:tagl.t-hero.b,tagl_to_tabs:tabs.t-tagl.b,tabs_to_promo:promo.t-tabs.b,call_size:[call.r-call.l,call.h],x_size:[x.r-x.l,x.h]}}});
console.log(w,JSON.stringify(r.gaps));await p.close()}
await b.close()})();
