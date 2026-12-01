#!/bin/bash
# One-shot (run on the Mac): deploy the Key Technologies Inbox (a slick email-style screen of every website form message and every
# sign-up) as a standalone page at lvr-data-a60c1.web.app/key-inbox.html. Opens only for the signed-in owner (same owner sign-in as the other
# owner tools); it reads /key_leads/leads and /key_waitlist and can mark a lead's status. Same deployer as every other tool, with a syntax check first.
set +e
export PATH="/Users/mac/Downloads/google-cloud-sdk/bin:/Users/mac/.local/bin:$PATH"
DB="https://lvr-data-a60c1-default-rtdb.firebaseio.com"
RAWB="https://raw.githubusercontent.com/shane7out/Instagram/claude/master-file-e6ofy0/.github/db-task/mac"
DASH="/Users/mac/lv-dash-work"
LOG=/tmp/keyinboxdeploy.txt
: > "$LOG"

cd "$DASH" || { echo "NO DASH DIR ($DASH)"; exit 1; }

curl -sL --retry 8 --retry-delay 1 --connect-timeout 15 --speed-limit 3000 --speed-time 6 --max-time 150 -o key-inbox.html "$RAWB/key-inbox.html"
echo "key-inbox.html: $(wc -c < key-inbox.html) bytes" >> "$LOG"

# sanity: every inline script block must parse before anything ships
node <<'NODE' >> "$LOG" 2>&1
const fs = require('fs'), cp = require('child_process');
const s = fs.readFileSync('key-inbox.html', 'utf8');
const scripts = [...s.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (!scripts.length) { console.log('NO SCRIPT BLOCK FOUND'); process.exit(2); }
fs.writeFileSync('/tmp/_keyinbox_block.js', scripts.join('\n;\n'));
const r = cp.spawnSync('node', ['--check', '/tmp/_keyinbox_block.js'], { encoding: 'utf8' });
if (r.status) { console.log('SYNTAX CHECK FAILED:\n' + (r.stderr || '')); process.exit(2); }
console.log('syntax check: OK');
NODE
if [ "$?" != "0" ]; then
  echo "SYNTAX CHECK FAILED — not deploying, removing the bad file" >> "$LOG"
  rm -f key-inbox.html
  node -e 'const fs=require("fs");fetch("'"$DB"'/_debug/diag.json",{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(fs.readFileSync("/tmp/keyinboxdeploy.txt","utf8").slice(-5000))}).then(()=>console.log("LOG SENT")).catch(function(){})'
  echo "==== stopped ===="; cat "$LOG"; exit 1
fi

# ---------------------------------------------------------------------------
# deploy + verify (same deployer the dashboard patches already use)
# ---------------------------------------------------------------------------
curl -sL --retry 8 --retry-delay 1 --connect-timeout 15 --speed-limit 3000 --speed-time 6 --max-time 150 -o deploy-overlay.js "$RAWB/deploy-overlay.js"
DEP="deploy-overlay.js"
export OVERLAY_FILES="key-inbox.html"
if [ -n "$DEP" ]; then
  echo "-- deploying ($DEP) --" >> "$LOG"
  node "$DEP" >> "$LOG" 2>&1
else
  echo "NO DASHBOARD DEPLOYER FOUND in $DASH" >> "$LOG"
fi

sleep 3
echo "-- live check --" >> "$LOG"
echo "live /key-inbox.html status: $(curl -s -o /tmp/keyinbox-live.html -w '%{http_code}' https://lvr-data-a60c1.web.app/key-inbox.html)" >> "$LOG"
echo "live bytes: $(wc -c < /tmp/keyinbox-live.html 2>/dev/null || echo 0)" >> "$LOG"
echo "live has sign-in gate: $(grep -c 'id=\"gate\"' /tmp/keyinbox-live.html 2>/dev/null || echo 0)" >> "$LOG"
echo "live has the Inbox title: $(grep -c 'Key Technologies — Inbox' /tmp/keyinbox-live.html 2>/dev/null || echo 0)" >> "$LOG"

echo "" >> "$LOG"
echo "URL: https://lvr-data-a60c1.web.app/key-inbox.html" >> "$LOG"
echo "Opens with the owner sign-in (no PIN). Run keytech-lockdown.sh if you have not yet." >> "$LOG"

node -e 'const fs=require("fs");fetch("'"$DB"'/_debug/diag.json",{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(fs.readFileSync("/tmp/keyinboxdeploy.txt","utf8").slice(-5000))}).then(()=>console.log("LOG SENT — tell Claude done")).catch(e=>console.log("send failed "+e.message))'
echo "==== done ===="; cat "$LOG"
