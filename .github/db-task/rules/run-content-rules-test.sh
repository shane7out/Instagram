#!/bin/bash
# Test the key_content rules (approved ads and articles) in the Firebase Realtime Database emulator. Nothing touches the real database.
set -e
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
WORK=/tmp/rules-content-test
rm -rf "$WORK"; mkdir -p "$WORK"; cd "$WORK"
cp "$HERE/key-rules-owner.json" "$HERE/test-content-rules.js" .
node -e '
const fs=require("fs");
const k=JSON.parse(fs.readFileSync("key-rules-owner.json","utf8").split("__OWNER_UID__").join("TESTOWNER").split("__VIEWER_UID__").join("TESTVIEWER").split("__TREASURER_UID__").join("TESTTREASURER"));
fs.writeFileSync("database.rules.json",JSON.stringify({rules:{key_content:k.key_content}},null,1));'
cat > firebase.json <<'JSON'
{ "database": { "rules": "database.rules.json" }, "emulators": { "database": { "port": 9000 }, "ui": { "enabled": false } } }
JSON
npm init -y >/dev/null 2>&1
if [ -d /tmp/rules-owner-test/node_modules ]; then ln -s /tmp/rules-owner-test/node_modules node_modules; else npm i firebase-tools --no-audit --no-fund --loglevel=error 2>&1 | tail -2; fi
set +e
npx firebase emulators:exec --only database --project demo-lvr "node test-content-rules.js" 2>&1 | grep -E "^(PASS|FAIL)|passed|Error|rules"
exit ${PIPESTATUS[0]}
