# Johnny Mac's app plan (2026-12-17, Shane: "number 1 for now, whatever is easiest; if it is too hard, I do not want to do it")

Rule from Shane: NO username and NO password, ever. Guests sign in with their email only and stay signed in on that phone.

1. NOW (done): the website is installable. "Add to Home Screen" puts Johnny Mac's on the phone like an app (own icon, opens full screen). Built: manifest.webmanifest, app icons (192, 512, Apple touch icon), the "Put it on your phone" steps card in My Rewards, and Johnny answers "how do I get the app". Free, no store review, no new outside host. No service worker on purpose (a stale copy of the app on a phone is a risk).
2. NEXT (easy, needs Shane's Mac/console step): sign-in by a 6-digit CODE typed from the email instead of a link, because on iPhone a link in an email opens Safari, not the installed app. Same Firebase email setup as the link (johnny-macs-email-signin.md). Then Face ID / fingerprint to get back in (no password).
3. LATER, ONLY IF WANTED (harder, costs money and time): real App Store / Google Play apps wrapped around the same website (Apple developer fee about $99 a year, Google about $25 once, review times, store rules). Skip unless Shane asks.
