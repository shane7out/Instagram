# Tighter database rules (staged, NOT installed). 2026-12-27

Shane said yes to "write those tighter database rules". Files: `.github/db-task/rules/lvr-rules-owner.json` (edited) and `lvr-rules-private.json` (regenerated from it with `make-private-rules.js`), tests in `test-owner-rules.js`. Tested in the Firebase emulator on this machine: owner rules 604 checks passed, 0 failed (it was 588 before); private rules 55 passed, 0 failed. Nothing is live until Shane runs the Mac command.

## What changed (all under the LVR points section)
- `lvr_points/restaurants/<slug>` (business name, PIN, commission): writable only by the signed-in owner (was anyone). Validation added: name length, PIN 4 to 12 characters, commission 0 to 100. A stranger can no longer change or delete a restaurant or its PIN.
- `lvr_points/directory/<slug>` (credit, earn rate): writable only by the owner. The one exception: `creditRemaining` can be lowered by anyone (the member app does this when a reward is redeemed) but never raised, set or removed by a stranger.
- `lvr_points/catalog/<slug>/<item>` (offers): writable only by the owner. Kept: 15 point minimum; added a 1,000,000 ceiling and a name length limit.
- `lvr_instagram_index/<handle>`: anyone can CREATE an entry (the sign-up duplicate check, value must be `true`) but only the owner can overwrite or delete.

## Why this is safe for the apps (checked in the code)
The restaurant portal only reads restaurants and directory and writes receipt flags and redemptions: unchanged. The member app (my-account.html) only lowers `creditRemaining`: allowed. The points admin writes the rest, and it already has an owner sign-in button (dormant until the owner login exists). So the one prerequisite is the owner login.

## To install (Shane, on the Mac)
1. Run the owner login command (first the Firebase console click: Authentication, Sign-in method, Email/Password, Enable): `owner-login.sh`.
2. It then installs these rules with `deploy-owner-rules.sh`, which saves your current rules first, reads the result back, and puts the old ones back by itself if a check fails. Undo by hand: `undo-owner-rules.sh`.
3. After installing, sign in on the Points admin page (the sign-in button) before changing restaurants, offers or credit.

## What this does NOT fix (needs app changes, bigger job)
- `lvr_points` is still readable by anyone. That includes the restaurant PINs (the portal checks a PIN by reading it), receipts and receipt photos. A rule cannot hide a child under a readable parent, and the portal and member screens read these paths directly. Fix path: give each restaurant its own sign-in (Firebase Auth account) so the portal stops reading PINs, move receipt and photo reads to the member's own token or the owner, then remove the open read.
- The earlier items in SECURITY_AUDIT_2026-12-27.md (live rules not installed, the db-task secret) are unchanged.
