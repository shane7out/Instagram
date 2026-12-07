#!/bin/bash
# RUN ON THE MAC (Shane 2026-12-07: the restaurant list shows, then hides after the refresh).
# Cause found: the Staging screen drawer (rsRender) hides the main list, and "back to Outreach" (rsShowMain) never un-hides it.
# This marker-fenced fix (LISTFIX01) (1) makes rsRender do nothing unless the Staging screen is really open, and (2) makes "back to Outreach" show the list again.
# No data, no PIN, no rules change. It takes the LIVE page, checks every script parses, bumps the version, uploads index.html. Old page kept as index.html.bak-listfix.
set +e
export PATH="/Users/mac/Downloads/google-cloud-sdk/bin:/Users/mac/.local/bin:$PATH"
RAWB="https://raw.githubusercontent.com/shane7out/Instagram/claude/master-file-e6ofy0/.github/db-task/mac"
DASH="/Users/mac/lv-dash-work"
LOG=/tmp/listfix.txt; : > "$LOG"
cd "$DASH" || { echo "NO DASH DIR ($DASH)"; exit 1; }
curl -sL --retry 6 --retry-delay 2 --retry-all-errors --connect-timeout 15 --max-time 60 -o /tmp/live-before.html "https://lvr-data-a60c1.web.app/?cb=$(date +%s)"
echo "live page: $(wc -c < /tmp/live-before.html | tr -d ' ') bytes, $(grep -ao 'APP_VERSION=[0-9]*' /tmp/live-before.html | head -1), LISTFIX01 already: $(grep -ac 'LISTFIX01' /tmp/live-before.html)" >> "$LOG"
[ "$(wc -c < /tmp/live-before.html | tr -d ' ')" -gt 100000 ] || { echo "Could not download the live page (too small). Nothing changed."; cat "$LOG"; exit 1; }
cp -f index.html index.html.bak-listfix 2>/dev/null
F=/tmp/live-before.html OUT=/tmp/live-listfix.html node <<'NODE' >> "$LOG" 2>&1
const fs=require('fs'),cp=require('child_process');let s=fs.readFileSync(process.env.F,'utf8');
if(s.includes('LISTFIX01')){console.log('already patched');process.exit(2)}
const a=/function rsRender\(\)\s*\{/g, b=/function rsShowMain\(\)\s*\{\s*_rsUnregisterStaging\(\);\s*_rsIsStaging = false;/g;
const na=(s.match(a)||[]).length, nb=(s.match(b)||[]).length;
console.log('rsRender found '+na+', rsShowMain found '+nb);
if(na!==1||nb!==1){console.log('PATTERN NOT FOUND EXACTLY ONCE, nothing changed');process.exit(2)}
s=s.replace(a,m=>m+" if (!_rsIsStaging) return; /* LISTFIX01 */");
s=s.replace(b,m=>m+" { var _lfs=document.getElementById('dash-scroller'); if(_lfs) _lfs.style.display=''; var _lfn=document.getElementById('no-results'); if(_lfn) _lfn.style.display='none'; } /* LISTFIX01 */");
const vm=s.match(/APP_VERSION\s*=\s*(\d+)/);if(vm){s=s.replace(/APP_VERSION\s*=\s*\d+/,'APP_VERSION='+(parseInt(vm[1],10)+1));console.log('APP_VERSION '+vm[1]+' -> '+(parseInt(vm[1],10)+1))}
const re=/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g;let m,n=0,bad=0;
while((m=re.exec(s))){if(/ld\+json/.test(m[0])||!m[1].trim())continue;n++;fs.writeFileSync('/tmp/_b.js',m[1]);const r=cp.spawnSync('node',['--check','/tmp/_b.js'],{encoding:'utf8'});if(r.status){bad++;console.log('SCRIPT '+n+' FAILED')}}
console.log('inline scripts checked: '+n+', failures: '+bad);
if(bad){console.log('NOT SAFE TO UPLOAD');process.exit(2)}
fs.writeFileSync(process.env.OUT,s);
NODE
if [ "$?" != "0" ]; then echo "==== stopped, nothing uploaded ===="; cat "$LOG"; exit 1; fi
cp -f /tmp/live-listfix.html index.html
V=$(grep -ao 'APP_VERSION=[0-9]*' index.html | head -1 | tr -dc '0-9'); [ -f version.json ] && [ -n "$V" ] && echo "{\"v\":$V}" > version.json
curl -sL --retry 6 --retry-delay 2 --retry-all-errors --connect-timeout 15 --max-time 60 -o deploy-overlay.js "$RAWB/deploy-overlay.js"
export OVERLAY_FILES="index.html version.json"
echo "-- deploying --" >> "$LOG"; node deploy-overlay.js >> "$LOG" 2>&1
sleep 3; curl -s "https://lvr-data-a60c1.web.app/?cb=$(date +%s)" -o /tmp/live-after.html
echo "live now: $(grep -ao 'APP_VERSION=[0-9]*' /tmp/live-after.html | head -1), LISTFIX01 marks: $(grep -ac 'LISTFIX01' /tmp/live-after.html)" >> "$LOG"
echo "==== done ===="; cat "$LOG"
