#!/bin/bash
# Shane 2026-12-14: "The words are too small or too big. I want everything smaller so it fits." Makes the text and buttons on every restaurant / advertiser card on the live
# dashboard smaller and even (name 16 px, tag 11 px, buttons about 11.5 px, tighter gaps). ONE style block fenced by KTFIT-START / KTFIT-END, added just before </head>
# (re-running replaces it). Nothing else changes: no data, no PIN, no rule. The old page is kept as index.html.bak-fit in the dashboard folder.
# To undo: run this script with UNDO=1 (it removes the block). Takes the live page, checks every script still parses, bumps the version so phones reload, uploads index.html.
set +e
export PATH="/Users/mac/Downloads/google-cloud-sdk/bin:/Users/mac/.local/bin:$PATH"
RAWB="https://raw.githubusercontent.com/shane7out/Instagram/claude/master-file-e6ofy0/.github/db-task/mac"
DASH="/Users/mac/lv-dash-work"
LOG=/tmp/dashfit.txt; : > "$LOG"
cd "$DASH" || { echo "NO DASH DIR ($DASH)"; exit 1; }
curl -sL --retry 6 --retry-delay 2 --retry-all-errors --connect-timeout 15 --max-time 60 -o /tmp/live-before.html "https://lvr-data-a60c1.web.app/?cb=$(date +%s)"
echo "live page: $(wc -c < /tmp/live-before.html | tr -d ' ') bytes, $(grep -ao 'APP_VERSION=[0-9]*' /tmp/live-before.html | head -1), fit blocks: $(grep -ac 'KTFIT-START' /tmp/live-before.html)" >> "$LOG"
[ "$(wc -c < /tmp/live-before.html | tr -d ' ')" -gt 100000 ] || { echo "Could not download the live page (too small). Nothing changed."; cat "$LOG"; exit 1; }
cp -f index.html index.html.bak-fit 2>/dev/null
F=/tmp/live-before.html OUT=/tmp/live-fit.html UNDO="$UNDO" node <<'NODE' >> "$LOG" 2>&1
const fs=require('fs'),cp=require('child_process');let s=fs.readFileSync(process.env.F,'utf8');const orig=s;
s=s.replace(/<!--KTFIT-START-->[\s\S]*?<!--KTFIT-END-->\n?/,'');
if(!process.env.UNDO){
  const css=`<!--KTFIT-START--><style id="ktfit">
/* Shane 2026-12-14: everything on the cards a little smaller and even, so it fits the phone */
.card{padding:10px 11px!important}
.card .card-top{gap:5px!important;margin-bottom:7px!important}
.card .card-num{font-size:11px!important;min-width:22px!important}
.card .ctag{font-size:11px!important;padding:3px 9px!important;margin-bottom:4px!important}
.card .rname{font-size:16px!important;line-height:1.25!important;margin-bottom:4px!important}
.card .info,.card .info *:not(button){font-size:12px!important;line-height:1.35!important}
.card .btn,.card button.btn,.card .copy-btn{font-size:11.5px!important;padding:6px 9px!important;border-radius:9px!important;gap:3px!important;line-height:1.2!important}
.card .btn-interested,.card .btn-ghosted{font-size:13px!important;padding:5px 9px!important}
</style><!--KTFIT-END-->
`;
  s=s.replace('</head>',css+'</head>');
}
console.log((process.env.UNDO?'removed':'added')+' the fit block; page changed by '+(s.length-orig.length)+' characters');
const vm=s.match(/APP_VERSION\s*=\s*(\d+)/);if(vm){s=s.replace(/APP_VERSION\s*=\s*\d+/,'APP_VERSION='+(parseInt(vm[1],10)+1));console.log('APP_VERSION '+vm[1]+' -> '+(parseInt(vm[1],10)+1))}
const re=/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g;let m,n=0,bad=0;
while((m=re.exec(s))){if(/ld\+json/.test(m[0])||!m[1].trim())continue;n++;fs.writeFileSync('/tmp/_b.js',m[1]);const r=cp.spawnSync('node',['--check','/tmp/_b.js'],{encoding:'utf8'});if(r.status){bad++;console.log('SCRIPT '+n+' FAILS: '+(r.stderr||'').split('\n')[0])}}
console.log('inline scripts checked: '+n+', failures: '+bad);
if(bad||s===orig||s.indexOf('</head>')<0){console.log('NOT SAFE TO UPLOAD');process.exit(2)}
fs.writeFileSync(process.env.OUT,s);
NODE
if [ "$?" != "0" ]; then echo "==== stopped, nothing uploaded ===="; cat "$LOG"; exit 1; fi
cp -f /tmp/live-fit.html index.html
V=$(grep -ao 'APP_VERSION=[0-9]*' index.html | head -1 | tr -dc '0-9'); [ -f version.json ] && [ -n "$V" ] && echo "{\"v\":$V}" > version.json
curl -sL --retry 6 --retry-delay 2 --retry-all-errors --connect-timeout 15 --max-time 60 -o deploy-overlay.js "$RAWB/deploy-overlay.js"
export OVERLAY_FILES="index.html version.json"
echo "-- deploying --" >> "$LOG"; node deploy-overlay.js >> "$LOG" 2>&1
sleep 3; curl -s "https://lvr-data-a60c1.web.app/?cb=$(date +%s)" -o /tmp/live-after.html
echo "live now: $(grep -ao 'APP_VERSION=[0-9]*' /tmp/live-after.html | head -1), fit blocks: $(grep -ac 'KTFIT-START' /tmp/live-after.html)" >> "$LOG"
echo "==== done ===="; cat "$LOG"
