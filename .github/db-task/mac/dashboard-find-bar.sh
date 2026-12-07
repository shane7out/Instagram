#!/bin/bash
# READ-ONLY (Shane 2026-12-07): finds where the Key Technologies top bar and the Staging/Outreach list switch come from in the LIVE dashboard page.
# Downloads the live page and prints short code snippets (no data, no PIN). Changes nothing, uploads nothing.
set +e
curl -sL --retry 6 --retry-delay 2 --retry-all-errors --connect-timeout 15 --max-time 60 -o /tmp/live-find.html "https://lvr-data-a60c1.web.app/?cb=$(date +%s)"
echo "live page: $(wc -c < /tmp/live-find.html | tr -d ' ') bytes, $(grep -ao 'APP_VERSION=[0-9]*' /tmp/live-find.html | head -1)"
F=/tmp/live-find.html node <<'NODE'
const s=require('fs').readFileSync(process.env.F,'utf8');
function show(label,re,max){let m,n=0,out=[];const g=new RegExp(re.source,'g');while((m=g.exec(s))&&n<max){n++;const a=Math.max(0,m.index-60),b=Math.min(s.length,m.index+140);out.push('   ...'+s.slice(a,b).replace(/\s+/g,' ')+'...');}
 console.log(label+': '+(s.match(new RegExp(re.source,'g'))||[]).length+' found');out.forEach(x=>console.log(x));}
show('KeyTechnologies text',/KeyTechnologies/,3);
show('ktbb id',/ktbb/,2);
show('top bar script src',/<script[^>]+src=["'][^"']*(brandbar|ktbar|key-platform)[^"']*/,3);
show('rsShowMain',/function rsShowMain/,1);
show('hides main list',/dash-scroller[^;]{0,40}display\s*=\s*['"]none/,4);
show('no-results text set',/No staging restaurants/,2);
show('sticky or fixed top bars',/position:\s*(sticky|fixed)[^}]{0,60}top:\s*0/,5);
NODE
echo "==== done ===="
