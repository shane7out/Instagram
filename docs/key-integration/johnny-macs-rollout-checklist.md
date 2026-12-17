# Johnny Mac's rollout checklist (2026-12-17, Shane: keep it simple, focus on rolling out)

The app is the website (installable on the home screen). No store app for now. No username, no password.

## A. Already approved (Shane has talked to Johnny Mac about everything; whatever Shane says, we do. No approval step is needed.)
1. Welcome offer for app sign-ups: 5% off the first bill.
2. Rewards: 10% back, to the penny, rounded up; spend as dollars at Johnny Mac's; never expire; no cash value.
3. The wings claim: "We serve more wings than anyone else west of the Mississippi River" (keep the Toast report on file).
4. Free appetizer for the city people, ends January 31, 2027.
5. Still open only because Shane has not said it yet: does Johnny Mac's do catering? (Johnny says "call us and ask" until Shane says yes.)
6. To get: real appetizer photos (15 of 17 missing; the shot list is johnny-macs-demo/photo-list.html, wiring script docs/key-integration/wire_appetizer_photos.py) and any photo credits.

## B. Shane's Mac steps (once)
1. Firebase console: turn on email sign-in, authorize keytechnologies.si (see johnny-macs-email-signin.md). Then switch the link to a 6-digit code.
2. The database step so guests are real members (nothing live in the database until Shane runs the Mac command).

## C. Still to build for real use
1. Receipt photo: upload, read the total, Johnny Mac's checks it, no duplicates (needs a receipt-reading service = new outside host, Shane's OK first).
2. Owner screen for Johnny Mac's: members, receipts to approve, rewards balances.
3. Messages: email and text sending (consent is already collected; needs a sending service = new outside host).

## D. Before going public
1. Attorney: privacy notice, consent wording (email/text), age 13+, birth year and address, "reward dollars" wording, 5% offer terms.
2. QR code for tables, receipts and pickup bags that opens the app.
3. Tell staff how to ring in the 5% code.
4. Then the neighbor email (list provider, see business-list-spec.md and smartlead-setup-steps.md).
