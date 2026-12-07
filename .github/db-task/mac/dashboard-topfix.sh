#!/bin/bash
# RUN ON THE MAC (Shane 2026-12-07: the top of the dashboard, with the 1,700, is tucked under the header after the page loads).
# Cause: the top-bar script nudges the dashboard's own sticky header down 58 px half a second after load. The dashboard scrolls inside its own frame (body is fixed), so that nudge
# makes the header cover the first row of numbers. Fix: (TOPFIX01) no nudge when the page body is fixed, and (TOPFIX02) every screen starts below the bar, so no row is hidden under it. No data, PIN or rules change.
# Takes the LIVE page, checks every script parses, bumps the version, uploads index.html. Old page kept as index.html.bak-topfix.
set +e
export PATH="/Users/mac/Downloads/google-cloud-sdk/bin:/Users/mac/.local/bin:$PATH"
RAWB="https://raw.githubusercontent.com/shane7out/Instagram/claude/master-file-e6ofy0/.github/db-task/mac"
DASH="/Users/mac/lv-dash-work"
LOG=/tmp/topfix.txt; : > "$LOG"
cd "$DASH" || { echo "NO DASH DIR ($DASH)"; exit 1; }
curl -sL --retry 6 --retry-delay 2 --retry-all-errors --connect-timeout 15 --max-time 60 -o /tmp/live-before.html "https://lvr-data-a60c1.web.app/?cb=$(date +%s)"
echo "live page: $(wc -c < /tmp/live-before.html | tr -d ' ') bytes, $(grep -ao 'APP_VERSION=[0-9]*' /tmp/live-before.html | head -1), TOPFIX01: $(grep -ac 'TOPFIX01' /tmp/live-before.html), TOPFIX02: $(grep -ac 'TOPFIX02' /tmp/live-before.html)" >> "$LOG"
[ "$(wc -c < /tmp/live-before.html | tr -d ' ')" -gt 100000 ] || { echo "Could not download the live page (too small). Nothing changed."; cat "$LOG"; exit 1; }
cp -f index.html index.html.bak-topfix 2>/dev/null
F=/tmp/live-before.html OUT=/tmp/live-topfix.html node <<'NODE' >> "$LOG" 2>&1
const fs=require('fs'),cp=require('child_process');let s=fs.readFileSync(process.env.F,'utf8');let did=0;
// TOPFIX01: stop nudging sticky headers down 58 px when the page body is fixed
const a=/c\.bottom === 'auto'\) el\.style\.top = '58px';/g, n1=(s.match(a)||[]).length;
console.log('nudge lines to fix: '+n1);
if(n1>=1&&n1<=3){s=s.replace(a,"c.bottom === 'auto' && getComputedStyle(document.body).position !== 'fixed') el.style.top = '58px'; /* TOPFIX01 */");did++}
// TOPFIX02: screens laid over the whole phone start below the bar
const old="var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);";
const n2=s.split(old).length-1, have2=s.includes('TOPFIX02');
console.log('bar style lines: '+n2+', TOPFIX02 already: '+have2);
if(n2>=1&&n2<=3&&!have2){s=s.split(old).join(old+"\n    /* TOPFIX02 */ try { if (getComputedStyle(document.body).position === 'fixed') { var fx = document.createElement('style'); fx.id = 'ktbFix'; fx.textContent = '.view{top:58px!important}'; document.head.appendChild(fx); } } catch (e) {}");did++}
if(!did){console.log('nothing to change (already fixed, or patterns not found)');process.exit(2)}
const vm=s.match(/APP_VERSION\s*=\s*(\d+)/);if(vm){s=s.replace(/APP_VERSION\s*=\s*\d+/,'APP_VERSION='+(parseInt(vm[1],10)+1));console.log('APP_VERSION '+vm[1]+' -> '+(parseInt(vm[1],10)+1))}
const re=/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g;let m,k=0,bad=0;
while((m=re.exec(s))){if(/ld\+json/.test(m[0])||!m[1].trim())continue;k++;fs.writeFileSync('/tmp/_b.js',m[1]);const r=cp.spawnSync('node',['--check','/tmp/_b.js'],{encoding:'utf8'});if(r.status){bad++;console.log('SCRIPT '+k+' FAILED')}}
console.log('inline scripts checked: '+k+', failures: '+bad);
if(bad){console.log('NOT SAFE TO UPLOAD');process.exit(2)}
fs.writeFileSync(process.env.OUT,s);
NODE
if [ "$?" != "0" ]; then echo "==== stopped, nothing uploaded ===="; cat "$LOG"; exit 1; fi
cp -f /tmp/live-topfix.html index.html
V=$(grep -ao 'APP_VERSION=[0-9]*' index.html | head -1 | tr -dc '0-9'); [ -f version.json ] && [ -n "$V" ] && echo "{\"v\":$V}" > version.json
curl -sL --retry 6 --retry-delay 2 --retry-all-errors --connect-timeout 15 --max-time 60 -o deploy-overlay.js "$RAWB/deploy-overlay.js"
export OVERLAY_FILES="index.html version.json"
echo "-- deploying --" >> "$LOG"; node deploy-overlay.js >> "$LOG" 2>&1
sleep 3; curl -s "https://lvr-data-a60c1.web.app/?cb=$(date +%s)" -o /tmp/live-after.html
echo "live now: $(grep -ao 'APP_VERSION=[0-9]*' /tmp/live-after.html | head -1), TOPFIX01 marks: $(grep -ac 'TOPFIX01' /tmp/live-after.html), TOPFIX02 marks: $(grep -ac 'TOPFIX02' /tmp/live-after.html)" >> "$LOG"
echo "==== done ===="; cat "$LOG"
