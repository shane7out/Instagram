# Johnny Mac's: your steps to make it real (written 2026-12-21, for after Monday)

Plain words. Nothing here is live until you do it. Never type a password or key into chat.

## Step 1. Turn on email sign-in (about 5 minutes, in a browser, no Terminal)
1. Open console.firebase.google.com and choose the project lvr-data-a60c1.
2. Left menu: Build > Authentication > Sign-in method.
3. Click Email/Password. Turn on the first switch (Email/Password) and the second switch (Email link, passwordless sign-in). Save.
4. Authentication > Settings > Authorized domains. keytechnologies.si must be in the list. If it is not, Add domain and type keytechnologies.si.
5. Test on your phone: open https://keytechnologies.si/johnny-macs-demo/rewards.html?live=1 , sign up with your own email, open the email Firebase sends, tap the link. If you land back in the app signed in, it works.
6. Tell Claude "email sign-in works". Claude then switches the live flag on.
Good to know: the email comes from Firebase with the project's name (Authentication > Templates changes the wording). The free plan has a daily limit on sign-in emails. For a real launch a separate Firebase project just for Johnny Mac's guests is cleaner (Claude can set that up; it is one more project and one more key).

## Step 2. The database step (one command in Terminal)
Do Step 1 first. You need the owner login you already use for the other deploy scripts (if you have never made one, run owner-login.sh first; Claude can walk you through it).
1. Open Terminal on the Mac. Paste this one line and press Return:
   curl -sL --retry 8 --retry-delay 1 --connect-timeout 15 --speed-limit 3000 --speed-time 6 --max-time 150 "https://raw.githubusercontent.com/shane7out/Instagram/claude/master-file-e6ofy0/.github/db-task/mac/deploy-johnny-rules.sh?cb=$(date +%s)" -o /tmp/dj.sh && bash /tmp/dj.sh
2. It asks for the owner email and the owner password. Type them on the keyboard (the password stays hidden). Never paste them into chat.
3. It saves a copy of your current rules first (~/lvr-rules-backups/LATEST-BEFORE-JM.json), adds only nine new private places (jm_members, jm_ledger, jm_receipts, jm_receipt_photos, jm_orders, jm_reviews, jm_reservations, jm_waitlist, jm_settings), then checks 22 things (a stranger is locked out, you are in, a guest can still place an order and leave a review, nobody can give themselves credit).
4. If you see ALL CHECKS PASSED, it worked. If any check fails it puts your old rules back by itself and says so. To undo later by hand: the same style of line with undo-johnny-rules.sh.
5. Tell Claude "database step worked".
What this does NOT do yet: the app still saves on each guest's own phone. Step 2b (Claude, after you say it worked) switches sign-up, orders, reviews, reservations, waitlist and receipts over to these places and the owner screen to read them. Not in the database at all yet, on purpose: the weekly wheel (a server must pick winners, or a guest could write their own win), gift cards (need the payment page) and the receipt reader.
Tested: 67 checks in the Firebase emulator (.github/db-task/rules/test-jm-rules.js), none touching the real database.

## Step 3. After step 2 (each needs your OK, each is a new outside service)
- Email and text sender (alerts to your email, guest messages inside the 12 to 5 and 12 to 2 windows).
- Payment page for gift cards (the guest pays on the payment company's own page, never on ours).
- Receipt reader (a small server plan and your own key kept on that server only).

## Before the public sees it
- A lawyer reads the Terms, Privacy, consent wording, gift cards, the $2 welcome credit and Send my credit.
- Johnny's videos and the 15 appetizer photos; which Google and Yelp link goes with which location; catering yes or no. (The year is settled: 1983, Shane confirmed 2026-12-21.)
- QR code for tables, bags and receipts; a short staff walkthrough of the 5% code.
