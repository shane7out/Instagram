#!/bin/bash
# READ-ONLY check (run on the Mac): looks at the LIVE dashboard page and prints a short report. It changes and uploads nothing.
# Shane, 2026-12-07: "I should be able to see the 1,700, and as soon as it refreshes, it hides itself."
set +e
export PATH="/Users/mac/Downloads/google-cloud-sdk/bin:/Users/mac/.local/bin:$PATH"
F=/tmp/live-dashboard.html
curl -sL --retry 6 --retry-delay 2 --retry-all-errors --connect-timeout 15 --max-time 60 -o "$F" "https://lvr-data-a60c1.web.app/?cb=$(date +%s)"
echo "live dashboard: $(wc -c < $F | tr -d ' ') bytes, $(grep -ao 'APP_VERSION=[0-9]*' $F | head -1)"
for M in KTBAR01 KTPIN01 OWNER-AUTH-START ADSMSG02 ADSTXT14 ADSTXT12 ADSTXT10 ADSTXT09 ADSTXT08 ADSTXT07 ADSTXT06 ADSTXT05 DMKT01 FACEID01; do printf "%s:%s " $M $(grep -ac "$M" $F); done; echo
F="$F" node <<'NODE'
const fs=require('fs'),cp=require('child_process');const s=fs.readFileSync(process.env.F,'utf8');
const re=/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g;let m,n=0,bad=0;
while((m=re.exec(s))){if(/ld\+json/.test(m[0])||!m[1].trim())continue;n++;fs.writeFileSync('/tmp/_d.js',m[1]);const r=cp.spawnSync('node',['--check','/tmp/_d.js'],{encoding:'utf8'});if(r.status){bad++;console.log('SCRIPT '+n+' HAS A SYNTAX ERROR: '+(r.stderr||'').split('\n').slice(0,4).join(' | ').slice(0,300))}}
console.log('inline scripts: '+n+', with errors: '+bad);
const i=s.indexOf('advDmMap=rec.dm');console.log('load code: '+(i<0?'NOT FOUND':s.slice(Math.max(0,i-160),i+260).replace(/\s+/g,' ')));
const j=s.indexOf('function advRender');console.log('advRender: '+(j<0?'NOT FOUND':s.slice(j,j+420).replace(/\s+/g,' ')));
NODE
echo "---- end of report ----"
