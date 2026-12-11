#!/bin/bash
# RUN ON THE MAC (Shane 2026-12-11: "after I send a DM I want to see who hasn't had a DM yet" under Key Technologies; and the Ads list "skips and jumps" when scrolling).
# Adds "Key Tech: need DM" and "Key Tech: DM'd" lists (own Key Technologies stamp) and makes the Ads list scroll smoothly (no window of guessed-height cards, no rebuild when nothing changed).
# Marker-fenced (DMKT03), inserted as one script before the end of the page. No data, PIN or rules change. Takes the LIVE page, checks every script parses, bumps the version, uploads index.html.
# Old page kept as index.html.bak-ktlist.
set +e
export PATH="/Users/mac/Downloads/google-cloud-sdk/bin:/Users/mac/.local/bin:$PATH"
RAWB="https://raw.githubusercontent.com/shane7out/Instagram/claude/master-file-e6ofy0/.github/db-task/mac"
DASH="/Users/mac/lv-dash-work"
LOG=/tmp/ktlist.txt; : > "$LOG"
cd "$DASH" || { echo "NO DASH DIR ($DASH)"; exit 1; }
curl -sL --retry 6 --retry-delay 2 --retry-all-errors --connect-timeout 15 --max-time 60 -o /tmp/live-before.html "https://lvr-data-a60c1.web.app/?cb=$(date +%s)"
curl -sL --retry 6 --retry-delay 2 --retry-all-errors --connect-timeout 15 --max-time 60 -o /tmp/ktdm-snippet.js "$RAWB/ktdm-list.snippet.js?$(date +%s)"
node --check /tmp/ktdm-snippet.js || { echo "The button code did not download correctly - nothing changed."; exit 1; }
echo "live page: $(wc -c < /tmp/live-before.html | tr -d ' ') bytes, $(grep -ao 'APP_VERSION=[0-9]*' /tmp/live-before.html | head -1), DMKT03 already: $(grep -ac 'DMKT03' /tmp/live-before.html), new first-hello wording (ADSTXT11) live: $(grep -ac 'ADSTXT11' /tmp/live-before.html), has _advDMTextFor: $(grep -ac '_advDMTextFor' /tmp/live-before.html)" >> "$LOG"
[ "$(wc -c < /tmp/live-before.html | tr -d ' ')" -gt 100000 ] || { echo "Could not download the live page (too small). Nothing changed."; cat "$LOG"; exit 1; }
cp -f index.html index.html.bak-ktlist 2>/dev/null
F=/tmp/live-before.html OUT=/tmp/live-ktlist.html SNIP=/tmp/ktdm-snippet.js node <<'NODE' >> "$LOG" 2>&1
const fs=require('fs'),cp=require('child_process');let s=fs.readFileSync(process.env.F,'utf8');
if(s.includes('DMKT03')){console.log('already patched');process.exit(2)}
if(!s.includes('advKtDmMap')){console.log('The Key Technologies DM button is not on the live page yet. Run dashboard-ktdm-others.sh first. Nothing changed.');process.exit(2)}
const sn=fs.readFileSync(process.env.SNIP,'utf8');
if(sn.includes('</script')){console.log('bad snippet');process.exit(2)}
const i=s.lastIndexOf('</body>');if(i<0){console.log('no </body> found, nothing changed');process.exit(2)}
s=s.slice(0,i)+'<script>/* DMKT03 */\n'+sn+'\n</script>\n'+s.slice(i);
const vm=s.match(/APP_VERSION\s*=\s*(\d+)/);if(vm){s=s.replace(/APP_VERSION\s*=\s*\d+/,'APP_VERSION='+(parseInt(vm[1],10)+1));console.log('APP_VERSION '+vm[1]+' -> '+(parseInt(vm[1],10)+1))}
const re=/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g;let m,k=0,bad=0;
while((m=re.exec(s))){if(/ld\+json/.test(m[0])||!m[1].trim())continue;k++;fs.writeFileSync('/tmp/_b.js',m[1]);const r=cp.spawnSync('node',['--check','/tmp/_b.js'],{encoding:'utf8'});if(r.status){bad++;console.log('SCRIPT '+k+' FAILED')}}
console.log('inline scripts checked: '+k+', failures: '+bad);
if(bad){console.log('NOT SAFE TO UPLOAD');process.exit(2)}
fs.writeFileSync(process.env.OUT,s);
NODE
if [ "$?" != "0" ]; then echo "==== stopped, nothing uploaded ===="; cat "$LOG"; exit 1; fi
cp -f /tmp/live-ktlist.html index.html
V=$(grep -ao 'APP_VERSION=[0-9]*' index.html | head -1 | tr -dc '0-9'); [ -f version.json ] && [ -n "$V" ] && echo "{\"v\":$V}" > version.json
curl -sL --retry 6 --retry-delay 2 --retry-all-errors --connect-timeout 15 --max-time 60 -o deploy-overlay.js "$RAWB/deploy-overlay.js"
export OVERLAY_FILES="index.html version.json"
echo "-- deploying --" >> "$LOG"; node deploy-overlay.js >> "$LOG" 2>&1
sleep 3; curl -s "https://lvr-data-a60c1.web.app/?cb=$(date +%s)" -o /tmp/live-after.html
echo "live now: $(grep -ao 'APP_VERSION=[0-9]*' /tmp/live-after.html | head -1), DMKT03 marks: $(grep -ac 'DMKT03' /tmp/live-after.html)" >> "$LOG"
echo "==== done ===="; cat "$LOG"
