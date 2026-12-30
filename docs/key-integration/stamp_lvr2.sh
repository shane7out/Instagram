#!/bin/bash
# Sets the "Page updated ..." line on LVR2 (story-viewers.html) to the current Las Vegas time.
# Run this before every commit that changes story-viewers.html.
f="$(dirname "$0")/../../sites/key-technologies/story-viewers.html"
t=$(TZ=America/Los_Angeles date +"%b %-d, %-I:%M %p")
python3 - "$f" "$t" <<'PY'
import re,sys
f,t=sys.argv[1],sys.argv[2]
s=open(f).read()
s2=re.sub(r'Updated [A-Z][a-z]{2} \d+, \d+:\d\d [AP]M Las Vegas time\.','Updated '+t+' Las Vegas time.',s)
open(f,'w').write(s2)
print('stamped:',t, 'changed' if s!=s2 else 'unchanged')
PY
python3 "$(dirname "$0")/lvr2_csp.py" "$f"
