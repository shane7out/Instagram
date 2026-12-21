# Shane's list (a living list; never finished, and that is fine)

How it works: say "add to my list: ..." in chat and it goes here. Tick things off by telling me. Newest ideas go in the "Newly added" box at the top. Nothing private (no keys, PINs, prices or numbers) is ever written in this file: this repository is public.

## Newly added
- [ ] (empty: tell me what to add)

## 1. Before Johnny Mac's goes live (these block the launch)
- [ ] A lawyer reads the Terms, Privacy Policy and Accessibility statement (they are drafted by AI/SI and must be reviewed). Ask about: text consent (including offers from other businesses), email rules (postal address, unsubscribe), gift cards, coupons, the weekly wheel (is "send a receipt to keep spinning" still a free promotion?), the reviews rules, the time clock and schedule, Nevada and Utah privacy laws.
- [ ] Mac step: the database and its rules, so points, coupons, spins, gift cards and receipts are checked by the server and not by the guest's phone (right now the demo keeps them on the phone, so a guest could change them).
- [ ] Real sign-in for the owner screen and the team screen (PIN checked by the server, lockout after wrong tries, a log of who did what). The demo screens have no sign-in.
- [ ] Choose the text-message service (a new outside company: your OK first). Carriers require registering the business and the campaign before texts are delivered; that can take days or weeks, so start early.
- [ ] Choose the email service and set up the sender address properly (SPF, DKIM, DMARC), with the restaurant's postal address and an unsubscribe link in every email.
- [ ] Payment processor for gift cards (a new outside company: your OK first). Ask the lawyer about unclaimed-property and expiry rules for paid gift cards.
- [ ] Hosting that can send security headers. The current host cannot, so another website could put our page inside a hidden frame (clickjacking). A service placed in front of the site fixes it (also a new outside company: your OK first).
- [ ] Real food photos for every picture (the stand-ins are marked temporary), checked menu items and prices, checked hours, addresses and phone numbers for all three locations.
- [ ] Johnny Mac confirms, in writing: opened in 1983 (Shane confirmed 2026-12-21, keep 1983; still get it from Johnny in writing); every location really is non-smoking; the "more wings than anyone west of the Mississippi" claim (we need proof such as supplier records, or we soften the line); the coupon rules ($7 off, free cheesecake, free appetizer); the staff gift-card bonus; the points rule (1 point per dollar).
- [ ] Google review link for each location (one link is in for all three, and a Yelp link). Decide whether to keep the Yelp button (Yelp asks businesses not to ask for reviews).
- [ ] Johnny Mac videos for the Johnny Mac Show (please send them in chat).
- [ ] A high-resolution or vector copy of the Johnny Mac's logo (the one we have is only 360 pixels wide, so it cannot look as sharp as it should on the biggest screens).
- [ ] A short written agreement with Johnny Mac's: who owns the member list (you said only Key Technologies and Johnny Mac's hold it), what happens if either side stops, who pays for texts and email, who answers guests' privacy requests.
- [ ] Test the app with a real screen reader on a real phone (VoiceOver on iPhone, TalkBack on Android), plus text at the largest size.
- [ ] Test on real phones: old iPhone, a small Android, Instagram's own browser, Safari, Chrome.
- [ ] A one-page guide for staff: how to sign in, how to approve a receipt, what to do with a bad review, how to turn off texts for someone.
- [ ] Decide who watches the owner Inbox and the "needs you" reviews every day, and how fast bad reviews get an answer.

## 2. Security (we want it really tight before roll-out)
- [ ] Turn on two-step sign-in everywhere: GitHub, the domain registrar, Firebase, Google, Instagram, email.
- [ ] A password manager for every account, and write down who can reach what.
- [ ] Rotate any key or password that was ever pasted anywhere (never in chat or the repository).
- [ ] Backups: where the member data lives, how often it is copied, and one real test of restoring it.
- [ ] An outside security review or penetration test before launch (budget for it), and a place for people to report a weakness.
- [ ] A one-page plan for a data leak: who is told, in what order, and the Nevada and Utah deadlines for telling guests and the state.
- [ ] Keep the receipt photos private and delete them after the dispute window.
- [ ] Limit what each staff member can see (a server should not see members' addresses and birthdays).
- [ ] Decide how long to keep guest data and what happens when a guest asks to delete it.
- [ ] Insurance for Key Technologies (cyber and errors-and-omissions) before real guest data is collected.

## 3. Key Technologies
- [ ] The owner PIN screen on your phone: tell me what it says under the pad after the sixth digit, so I can find why it will not open from Instagram's browser.
- [ ] Free look-alike font for the KeyTechnologies.si name (a file with a free licence, kept with its licence text).
- [ ] Certification classes: tests for each level and a proposed price for each (waiting for your word to start).
- [ ] The scheduled news posts are paused to save credits: decide when to turn them back on.
- [ ] Stripe or another processor for the class: a new outside company, your OK first.
- [ ] A customer agreement and a refund wording that match "payment is due up front" (lawyer).
- [ ] Trademark check for "KeyTechnologies.si" and "Key Rewards".
- [ ] The business license, entity and tax questions (an accountant): software services, gift cards, sales tax.
- [ ] Domain renewals and who else can recover the domain if you are away.

## 4. Bringing in more restaurants and businesses
- [ ] After Johnny Mac's launches and he agrees: a short case study with his words, and a photo.
- [ ] A one-page onboarding checklist for a new restaurant (new_restaurant.py makes the starting files; still needs real photos, menu, lawyer, Mac step).
- [ ] Decide how a new restaurant is charged (private, never on the public site).
- [ ] Decide the daily routine for adding restaurants from screenshots (it works now: tell me, I add).
- [ ] The list of nearby businesses for Johnny Mac's: OK on the data source (public map data), and rules about schools and private people.

## 5. Things to think about (no rush)
- [ ] What happens when the guest does not spend: the wheel needs a receipt or order to keep spinning. Watch whether guests understand it.
- [ ] Texting windows are Pacific time: Cedar City, Utah is on Mountain time. Decide whether to text by each guest's own time zone.
- [ ] Alcohol and gaming: no wheel, coupon or points offer may reward drinking or gambling. Keep it that way.
- [ ] Staff time clock, breaks and schedules touch wage-and-hour law: have the lawyer look.
- [ ] Do guests under 18 ever order? Right now members must be 18 or older.
- [ ] Language: Spanish version of the app and the Terms?
- [ ] Johnny Mac Show rules: who may appear in videos, written okay from everyone shown, no music we do not own.
- [ ] A status page or a simple way to tell guests when something is down.
- [ ] Decide what "done" means for version 1, and what waits for version 2.
- [ ] AFTER MONDAY (credits reset; Shane plans to add $20 of credits now): make Johnny Mac's real. Run the one-time Mac command for the live database, then pick an email service so sign-ups, orders, reviews and reservations reach his email and his owner screen. A new email service is a new outside host: his OK first. Until then it is a demo and nothing is sent.
