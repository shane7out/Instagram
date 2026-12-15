# Johnny Mac's app: real email sign-in link (built 2026-12-15, OFF until the console step)

How it works: the guest types first name + email. The app asks Firebase Auth (identitytoolkit.googleapis.com, already an approved host) to email a one-time sign-in link; the public web key is read from the database at ownerAuth/apiKey (no key in the repo). The link brings the guest back to rewards.html?...&oobCode=...; the app completes sign-in and opens the menu. No password, no outside mail service, no new host.

Switch it on (Shane, one time, in the Firebase console, project lvr-data-a60c1):
1. Authentication > Sign-in method > Email/Password > turn on, and turn on "Email link (passwordless sign-in)".
2. Authentication > Settings > Authorized domains: keytechnologies.si must be listed.
3. Test: open https://keytechnologies.si/johnny-macs-demo/rewards.html?live=1 and sign in with your own email. When it works, tell Claude to set JM_LIVE=true in rewards.html.

Good to know:
- The email comes from Firebase with the project's name. Subject and wording can be changed in Authentication > Templates.
- Free plan has a daily limit on sign-in emails; check it before a real launch.
- Turning on Email/Password also lets strangers create junk accounts in that project (the database rules still keep data private). A separate Firebase project for the client's customers is cleaner before a real launch.
- Points and orders are still saved on the guest's own phone until the database step (nothing live in the database until Shane runs the Mac command).
- Not testable from the cloud sandbox (host blocked); the code was tested with the Firebase calls simulated.
