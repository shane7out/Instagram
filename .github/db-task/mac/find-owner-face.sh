#!/bin/bash
# Run on the Mac. READ-ONLY: it changes nothing. It looks for the owner PIN screen that shows "Good morning, Shane" with a photo,
# and prints only the file names and the first few words around the photo (so the photo can be removed with a safe patch).
#   curl -sL -o /tmp/findface.sh https://raw.githubusercontent.com/shane7out/Instagram/claude/master-file-e6ofy0/.github/db-task/mac/find-owner-face.sh && bash /tmp/findface.sh
set +e
echo "Looking for the owner PIN screen with a greeting (this can take a minute)..."
for D in "$HOME/lv-dash-work" "$HOME/Downloads" "$HOME/Desktop" "$HOME/Documents" "$HOME"; do
  [ -d "$D" ] || continue
  grep -rIl --include=*.html --include=*.js "Type your 6-digit PIN to open the owner tools" "$D" 2>/dev/null | head -40
done | sort -u > /tmp/face-files.txt
echo "Pages with the owner PIN screen: $(wc -l < /tmp/face-files.txt | tr -d ' ')"
while read -r F; do
  N=$(grep -c "Good morning\|Good afternoon\|Good evening\|'Good '" "$F" 2>/dev/null)
  if [ "$N" != "0" ]; then
    echo "== HAS A GREETING: $F"
    grep -n -o ".\{0,60\}\(Good morning\|Good afternoon\|Good evening\|'Good '\).\{0,80\}" "$F" | head -3 | cut -c1-200
    grep -n -o "<img[^>]\{0,160\}\|\.src *= *['\"][^'\"]\{0,90\}" "$F" | grep -i -v "key-bar\|logo" | head -4 | cut -c1-200
  fi
done < /tmp/face-files.txt
echo "== done. Copy the lines above and send them to Claude (they contain no secrets: file names and short snippets only)."
