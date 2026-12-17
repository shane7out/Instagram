# Johnny Mac's: owner screen and receipt reading, from demo to live (2026-12-17)

Shane: "We already built that code. Look at the LVR database and everything else. If you need to rebuild it, go ahead."

## What already exists (found in the repo)
- LVR Points program (lvr-rewards.html, lvr-points-admin.html, lvr-restaurant-portal.html, lvr-invoice.html under .github/db-task/mac/): guests upload a receipt PHOTO, an admin APPROVES it by hand, approved receipts are stored with the photo (lvr_points/receipts, lvr_points/receipt_photos), the restaurant sees what was verified, rules block editing or deleting receipts (rules/lvr-rules-fragment.json, 104 emulator checks). So: upload + human approval + evidence trail = BUILT.
- NOT built: automatic READING of the total from the photo. LVR-PROJECT-STATUS says it is on hold: it needs the Firebase Blaze plan (a small server function) and Shane's own Anthropic API key kept on that server. No key and no server exist yet.

## Built today for Johnny Mac's (demo, same flow as the LVR points program)
- Guest app (rewards.html): receipt card = take photo, type the total, SEND. The photo is shrunk in the browser (720 px). It goes to "Johnny Mac's is checking", not straight to rewards. Rewards are added only after approval (10% back, to the penny, rounded up, on the APPROVED total).
- Owner screen (owner.html): Receipts (photo, what the guest typed, the owner fixes the total, Approve / Not a match with a reason), Guests (name, email, phone, address, birthday with age, consent, balance, CSV download), Today (guests, receipts, rewards given), Settings (check every receipt, or approve automatically; sample data).
- Demo storage: the browser (localStorage key jm_owner_demo_v1). The two screens talk through it, so approving on owner.html adds the rewards in the app on the same device.

## To make it live (needs Shane's Mac step; nothing live in the database until he runs it)
1. Paths (same style as LVR): jm_members/<uid> (profile + consent), jm_receipts/<id> (uid, claimed total, status pending/approved/rejected, approved total, earn), jm_receipt_photos/<id> (the shrunk photo), jm_ledger/<uid>/<id> (earn / spend entries; balance = sum of the ledger, never an editable number), jm_orders/<id>.
2. Rules (owner-only approve, guests can only create their own pending receipt and read their own data, receipts and ledger entries cannot be edited or deleted) tested in the emulator like rules/lvr-rules-fragment.json, then installed by a deploy-jm-rules.sh Mac script that backs up and can undo.
3. Owner sign-in: PIN only (Shane's rule), the same way the other owner pages work.
4. Guest sign-in: email, then a 6-digit code (no password), Firebase console step in johnny-macs-email-signin.md.
5. Switch rewards.html and owner.html from localStorage to those paths (same code shape).

## Reading the total from the photo (the one new piece)
- Option 1 (safe, free): the owner reads each photo (what the owner screen does now).
- Option 2 (automatic): an AI vision reading step on a small server function. Needs: the Blaze plan (new outside host), an API key stored only on that server (never in the repo or chat), Shane's explicit OK. Even with it, Johnny Mac's can keep the approve button for anything the reading is unsure about.

## UPDATE 2026-12-17 (Shane): NOBODY APPROVES. Receipts are approved automatically.
Shane: "I don't want anybody to approve anything. As soon as they take a picture of the receipt, it gets approved, as long as the receipt is legit: you can read the date and time and all that, it has to be a full picture, not an old receipt."
- BUILT (demo): automatic approval in the app. A receipt is approved at once when: the picture was taken in the last 15 minutes (the file's own time), it is big enough, it is sharp (variance of a Laplacian), it is not a repeat (16x16 picture hash plus the same total), at most 3 a day, total under $500. Otherwise the guest sees a plain reason and can retake it. The owner screen is now a record: every receipt with its photo, "Approved automatically", and a "Take this one back" button (the guest balance goes down). No approve button anywhere.
- NOT POSSIBLE WITHOUT THE READER: reading the printed date, time and total from the photo, so an OLD paper receipt photographed just now still passes the picture checks, and the total is the one the guest typed. The slot is in the code (RECEIPT_READER = null). Until the reader is on, do not hand out real rewards at scale.
- The reader = an AI vision step on a small server (Firebase Blaze plan + Shane's own API key kept only on that server). It would read date, time, restaurant name and total, accept only today's receipts from Johnny Mac's, use the receipt number to block repeats, and fill in the total (no typing).
