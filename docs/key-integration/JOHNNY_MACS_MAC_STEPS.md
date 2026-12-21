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

## Step 2. The database step (one Terminal command, written by Claude first)
What it will do: create the private places for Johnny Mac's members, orders, receipts, reviews, reservations and the wheel, with rules so a guest can only read and write their own, and only you (owner PIN) can see everyone. Add-only, with a backup first and an automatic rollback.
STATUS: NOT BUILT YET. The rules, the one-command script and the switch of the app from the guest's own phone to the database still have to be written and tested here first (Claude builds it, runs the rule tests, then gives you the single command to paste). Nothing is live in the database until you run it. Say "build the database step" and Claude starts.

## Step 3. After step 2 (each needs your OK, each is a new outside service)
- Email and text sender (alerts to your email, guest messages inside the 12 to 5 and 12 to 2 windows).
- Payment page for gift cards (the guest pays on the payment company's own page, never on ours).
- Receipt reader (a small server plan and your own key kept on that server only).

## Before the public sees it
- A lawyer reads the Terms, Privacy, consent wording, gift cards, the $2 welcome credit and Send my credit.
- Johnny's videos and the 15 appetizer photos; which Google and Yelp link goes with which location; catering yes or no. (The year is settled: 1983, Shane confirmed 2026-12-21.)
- QR code for tables, bags and receipts; a short staff walkthrough of the 5% code.
