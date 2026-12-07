#!/bin/bash
# PLAN B (run on the Mac only if Claude says so): takes the Key Technologies top bar OFF the live dashboard, to test whether the bar is what hides the restaurant list.
# It takes the LIVE page, removes only the marker-fenced bar block (KTBAR), checks every script still parses, bumps the version so phones reload, and uploads index.html.
# Nothing else changes: no data, no PIN, no rule. The old page is kept as index.html.bak-baroff in the dashboard folder. Put the bar back later with deploy-dashboard-topbar.sh.
set +e
export PATH="/Users/mac/Downloads/google-cloud-sdk/bin:/Users/mac/.local/bin:$PATH"
RAWB="https://raw.githubusercontent.com/shane7out/Instagram/claude/master-file-e6ofy0/.github/db-task/mac"
DASH="/Users/mac/lv-dash-work"
LOG=/tmp/baroff.txt; : > "$LOG"
cd "$DASH" || { echo "NO DASH DIR ($DASH)"; exit 1; }
curl -sL --retry 6 --retry-delay 2 --retry-all-errors --connect-timeout 15 --max-time 60 -o /tmp/live-before.html "https://lvr-data-a60c1.web.app/?cb=$(date +%s)"
echo "live page: $(wc -c < /tmp/live-before.html | tr -d ' ') bytes, $(grep -ao 'APP_VERSION=[0-9]*' /tmp/live-before.html | head -1), bar blocks: $(grep -ac 'KTBAR-START' /tmp/live-before.html)" >> "$LOG"
[ "$(wc -c < /tmp/live-before.html | tr -d ' ')" -gt 100000 ] || { echo "Could not download the live page (too small). Nothing changed."; cat "$LOG"; exit 1; }
cp -f index.html index.html.bak-baroff 2>/dev/null
F=/tmp/live-before.html OUT=/tmp/live-baroff.html node <<'NODE' >> "$LOG" 2>&1
const fs=require('fs'),cp=require('child_process');let s=fs.readFileSync(process.env.F,'utf8');
const before=s.length;s=s.replace(/<!--KTBAR-START-->[\s\S]*?<!--KTBAR-END-->/,'');
console.log('removed '+(before-s.length)+' characters (the top bar block)');
const vm=s.match(/APP_VERSION\s*=\s*(\d+)/);if(vm){s=s.replace(/APP_VERSION\s*=\s*\d+/,'APP_VERSION='+(parseInt(vm[1],10)+1));console.log('APP_VERSION '+vm[1]+' -> '+(parseInt(vm[1],10)+1))}
const re=/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g;let m,n=0,bad=0;
while((m=re.exec(s))){if(/ld\+json/.test(m[0])||!m[1].trim())continue;n++;fs.writeFileSync('/tmp/_b.js',m[1]);const r=cp.spawnSync('node',['--check','/tmp/_b.js'],{encoding:'utf8'});if(r.status){bad++;console.log('SCRIPT '+n+' FAILED')}}
console.log('inline scripts checked: '+n+', failures: '+bad);
if(bad||before===s.length){console.log('NOT SAFE TO UPLOAD');process.exit(2)}
fs.writeFileSync(process.env.OUT,s);
NODE
if [ "$?" != "0" ]; then echo "==== stopped, nothing uploaded ===="; cat "$LOG"; exit 1; fi
cp -f /tmp/live-baroff.html index.html
V=$(grep -ao 'APP_VERSION=[0-9]*' index.html | head -1 | tr -dc '0-9'); [ -f version.json ] && [ -n "$V" ] && echo "{\"v\":$V}" > version.json
curl -sL --retry 6 --retry-delay 2 --retry-all-errors --connect-timeout 15 --max-time 60 -o deploy-overlay.js "$RAWB/deploy-overlay.js"
export OVERLAY_FILES="index.html version.json"
echo "-- deploying --" >> "$LOG"; node deploy-overlay.js >> "$LOG" 2>&1
sleep 3; curl -s "https://lvr-data-a60c1.web.app/?cb=$(date +%s)" -o /tmp/live-after.html
echo "live now: $(grep -ao 'APP_VERSION=[0-9]*' /tmp/live-after.html | head -1), bar blocks: $(grep -ac 'KTBAR-START' /tmp/live-after.html)" >> "$LOG"
echo "==== done ===="; cat "$LOG"
