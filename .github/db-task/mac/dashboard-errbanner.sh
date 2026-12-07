#!/bin/bash
# RUN ON THE MAC (Shane, 2026-12-07: the 1,700 restaurant list shows, then hides after the refresh).
# Adds a tiny marker-fenced "page error" box to the LIVE dashboard (KTERR). If anything on the page breaks, a small red box at the bottom shows the exact error text,
# so the next screenshot tells Claude what is wrong. It also prints a short report of what is on the live page. No data, no PIN, no rule changes.
# Takes the LIVE page, checks every script still parses, bumps the version so phones reload, uploads index.html. Remove the box later with: dashboard-errbanner.sh remove
set +e
export PATH="/Users/mac/Downloads/google-cloud-sdk/bin:/Users/mac/.local/bin:$PATH"
RAWB="https://raw.githubusercontent.com/shane7out/Instagram/claude/master-file-e6ofy0/.github/db-task/mac"
DASH="/Users/mac/lv-dash-work"
MODE="${1:-add}"
LOG=/tmp/errbanner.txt; : > "$LOG"
cd "$DASH" || { echo "NO DASH DIR ($DASH)"; exit 1; }
curl -sL --retry 6 --retry-delay 2 --retry-all-errors --connect-timeout 15 --max-time 60 -o /tmp/live-before.html "https://lvr-data-a60c1.web.app/?cb=$(date +%s)"
SZ=$(wc -c < /tmp/live-before.html | tr -d ' ')
echo "live page: $SZ bytes, $(grep -ao 'APP_VERSION=[0-9]*' /tmp/live-before.html | head -1)" >> "$LOG"
[ "$SZ" -gt 100000 ] || { echo "Could not download the live page (too small). Nothing changed."; cat "$LOG"; exit 1; }
cp -f index.html index.html.bak-errbanner 2>/dev/null
MODE="$MODE" F=/tmp/live-before.html OUT=/tmp/live-errbanner.html node <<'NODE' >> "$LOG" 2>&1
const fs=require('fs'),cp=require('child_process');let s=fs.readFileSync(process.env.F,'utf8');const mode=process.env.MODE;
const BLOCK='<!--KTERR-START--><script>(function(){var box=null,n=0;function show(t){try{n++;if(!box){box=document.createElement("div");box.style.cssText="position:fixed;left:6px;right:6px;bottom:6px;z-index:2147483600;background:#7a1010;color:#fff;font:12px/1.35 monospace;padding:8px 30px 8px 10px;border-radius:8px;max-height:40vh;overflow:auto;white-space:pre-wrap;word-break:break-word";var x=document.createElement("b");x.textContent="x";x.style.cssText="position:absolute;right:10px;top:6px;font-size:16px;cursor:pointer";x.onclick=function(){box.style.display="none"};box.appendChild(x);var m=document.createElement("div");m.id="kterr-msg";box.appendChild(m);(document.body||document.documentElement).appendChild(box)}box.style.display="block";var m=document.getElementById("kterr-msg");m.textContent=("PAGE ERROR x"+n+"\\n"+t+"\\n\\n"+m.textContent).slice(0,1800)}catch(e){}}window.addEventListener("error",function(e){show((e.message||"error")+" ["+String(e.filename||"").split("/").pop()+":"+(e.lineno||"?")+":"+(e.colno||"?")+"]"+(e.error&&e.error.stack?"\\n"+String(e.error.stack).split("\\n").slice(0,3).join("\\n"):""))});var ce=console.error;console.error=function(){try{show("console.error: "+[].slice.call(arguments).map(function(x){return x&&x.message?x.message:String(x)}).join(" ").slice(0,300))}catch(e){}try{ce.apply(console,arguments)}catch(e){}};window.addEventListener("unhandledrejection",function(e){var r=e.reason;show("promise: "+(r&&r.message?r.message:String(r)))});})();</script><!--KTERR-END-->';
const before=s.length;s=s.replace(/<!--KTERR-START-->[\s\S]*?<!--KTERR-END-->/,'');
if(mode!=='remove'){const m=s.match(/<head[^>]*>/i);if(!m){console.log('NO <head> FOUND');process.exit(2)}s=s.replace(m[0],m[0]+BLOCK)}
const vm=s.match(/APP_VERSION\s*=\s*(\d+)/);if(vm){s=s.replace(/APP_VERSION\s*=\s*\d+/,'APP_VERSION='+(parseInt(vm[1],10)+1));console.log('APP_VERSION '+vm[1]+' -> '+(parseInt(vm[1],10)+1))}
const re=/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g;let q,n=0,bad=0;
while((q=re.exec(s))){if(/ld\+json/.test(q[0])||!q[1].trim())continue;n++;fs.writeFileSync('/tmp/_e.js',q[1]);const r=cp.spawnSync('node',['--check','/tmp/_e.js'],{encoding:'utf8'});if(r.status){bad++;console.log('SCRIPT '+n+' SYNTAX ERROR: '+(r.stderr||'').split('\n').slice(0,3).join(' | ').slice(0,260))}}
console.log('inline scripts: '+n+', syntax errors: '+bad);
const ks=Math.max(0,s.indexOf('advDmMap=rec.dm'));console.log('load code: '+s.slice(Math.max(0,ks-120),ks+200).replace(/\s+/g,' '));
for(const k of ['KTBAR01','KTPIN01','ADSMSG02','ADSTXT','DMKT01','FACEID01','KTERR']){console.log('marker '+k+': '+(s.split(k).length-1))}
fs.writeFileSync(process.env.OUT,s);
NODE
if [ "$?" != "0" ]; then echo "==== stopped, nothing uploaded ===="; cat "$LOG"; exit 1; fi
cp -f /tmp/live-errbanner.html index.html
V=$(grep -ao 'APP_VERSION=[0-9]*' index.html | head -1 | tr -dc '0-9'); [ -f version.json ] && [ -n "$V" ] && echo "{\"v\":$V}" > version.json
curl -sL --retry 6 --retry-delay 2 --retry-all-errors --connect-timeout 15 --max-time 60 -o deploy-overlay.js "$RAWB/deploy-overlay.js"
export OVERLAY_FILES="index.html version.json"
echo "-- deploying --" >> "$LOG"; node deploy-overlay.js >> "$LOG" 2>&1
sleep 3; curl -s "https://lvr-data-a60c1.web.app/?cb=$(date +%s)" -o /tmp/live-after.html
echo "live now: $(grep -ao 'APP_VERSION=[0-9]*' /tmp/live-after.html | head -1), error box on the page: $(grep -ac 'KTERR-START' /tmp/live-after.html)" >> "$LOG"
echo "==== done ===="; cat "$LOG" | cut -c1-400
