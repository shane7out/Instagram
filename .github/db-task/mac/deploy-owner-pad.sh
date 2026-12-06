#!/bin/bash
# One-shot (run on the Mac): puts the SIMPLE PIN screen live on the owner tools (Shane, 2026-12-06):
# no photo, no greeting, the Key Technologies key (no circle) and the same blue colors. Nothing else in the pages changes.
# Pages: Prospect CRM, Outreach, Leads, Inbox, Key Room, Rewards (Points) admin. Each page is downloaded and checked first;
# a page that fails a check is skipped, and nothing is uploaded if none passes. Same deployer as every other page deploy.
set +e
export PATH="/Users/mac/Downloads/google-cloud-sdk/bin:/Users/mac/.local/bin:$PATH"
RAWB="https://raw.githubusercontent.com/shane7out/Instagram/claude/master-file-e6ofy0/.github/db-task/mac"
DASH="/Users/mac/lv-dash-work"
LOG=/tmp/ownerpaddeploy.txt
: > "$LOG"
cd "$DASH" || { echo "NO DASH DIR ($DASH)"; exit 1; }
GOOD=""
for P in kt-crm.html kt-outreach.html key-leads.html key-inbox.html key-room.html lvr-points-admin.html; do
  curl -sL --retry 6 --retry-delay 2 --retry-all-errors --connect-timeout 15 --max-time 90 -o "_new_$P" "$RAWB/$P?$(date +%s)"
  SZ=$(wc -c < "_new_$P" 2>/dev/null | tr -d ' ')
  if [ "${SZ:-0}" -lt 20000 ]; then echo "$P: download too small ($SZ bytes) - skipped" >> "$LOG"; rm -f "_new_$P"; continue; fi
  if ! grep -q "Type your 6-digit PIN" "_new_$P" || grep -q "shane-christensen-face" "_new_$P"; then echo "$P: not the new sign-in screen - skipped" >> "$LOG"; rm -f "_new_$P"; continue; fi
  node -e '
const s=require("fs").readFileSync(process.argv[1],"utf8");let bad=0;
for(const m of s.matchAll(/<script>([\s\S]*?)<\/script>/g)){try{new Function(m[1])}catch(e){bad++;console.log(e.message)}}
process.exit(bad?2:0)' "_new_$P" >> "$LOG" 2>&1
  if [ "$?" != "0" ]; then echo "$P: script check failed - skipped" >> "$LOG"; rm -f "_new_$P"; continue; fi
  mv -f "_new_$P" "$P"; echo "$P: checked OK ($SZ bytes)" >> "$LOG"; GOOD="$GOOD $P"
done
if [ -z "$GOOD" ]; then echo "NOTHING PASSED THE CHECKS - nothing deployed" >> "$LOG"; echo "==== stopped ===="; cat "$LOG"; exit 1; fi
curl -sL --retry 6 --retry-delay 2 --retry-all-errors --connect-timeout 15 --max-time 90 -o deploy-overlay.js "$RAWB/deploy-overlay.js"
export OVERLAY_FILES="$(echo $GOOD)"
echo "-- deploying:$GOOD --" >> "$LOG"
node deploy-overlay.js >> "$LOG" 2>&1
sleep 3
for P in $GOOD; do
  curl -s -m 30 -o /tmp/_live_pad.html "https://lvr-data-a60c1.web.app/$P?cb=$(date +%s)"
  echo "live $P: new screen $(grep -c 'Type your 6-digit PIN' /tmp/_live_pad.html), old photo $(grep -c 'shane-christensen-face' /tmp/_live_pad.html)" >> "$LOG"
done
echo "==== done ===="; cat "$LOG"
