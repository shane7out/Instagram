#!/bin/bash
# Test the STAGED locked-down per-restaurant sign-in rules (lvr-rules-restaurant-locked.json) in the Firebase emulator.
# Nothing touches the real database. The placeholder __OWNER_UID__ becomes TESTOWNER (the uid the test tokens carry).
set -e
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
WORK=/tmp/rules-restaurant-test
rm -rf "$WORK"; mkdir -p "$WORK"; cd "$WORK"
node "$HERE/make-restaurant-locked-rules.js" >/dev/null
cp "$HERE/lvr-rules-restaurant-locked.json" "$HERE/test-restaurant-rules.js" .
node -e '
const fs=require("fs");
const raw=fs.readFileSync("lvr-rules-restaurant-locked.json","utf8");
if(!raw.includes("__OWNER_UID__")){console.error("placeholder not found");process.exit(3);}
fs.writeFileSync("database.rules.json",JSON.stringify({rules:JSON.parse(raw.split("__OWNER_UID__").join("TESTOWNER"))},null,1));
'
cat > firebase.json <<'JSON'
{ "database": { "rules": "database.rules.json" }, "emulators": { "database": { "port": 9000 }, "ui": { "enabled": false } } }
JSON
npm init -y >/dev/null 2>&1
npm i ${FIREBASE_TOOLS_PKG:-firebase-tools} --no-audit --no-fund --loglevel=error 2>&1 | tail -2
set +e
npx firebase emulators:exec --only database --project demo-lvr "node test-restaurant-rules.js" > out.txt 2>&1
CODE=$?
grep -E "^(PASS|FAIL)|passed|Error|rules" out.txt | head -2000
echo "exit code: $CODE"
exit $CODE
