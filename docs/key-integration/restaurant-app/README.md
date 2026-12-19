# Restaurant rewards and ordering app (Key Technologies)

One engine, one folder per restaurant. Johnny Mac's was the first. The hard parts are built once and every restaurant gets them:

| Built once (in `template/`) | Different for each restaurant (in `brands/<slug>/`) |
|---|---|
| Sign up and sign in without a password, look-around-first (X on the pop-up), 18+ box, email and text consent | Name, city, phone, Instagram, tagline |
| Rewards math (percent back, to the penny), first-bill discount, spend rewards, order ahead, pickup location | The percentages, minimum age, receipt limits, "how rewards expire" sentence |
| Receipt photo checks (fresh, sharp, no repeats, daily limit, size limit) and take-it-back owner screen | Colors (one primary, one accent) |
| Johnny-style helper chat (hours, places, menu, rewards, text us, call us) | Helper name and mascot picture (or the logo) |
| Phone icon always in the bar, call and text buttons, live-person card | Phone numbers, locations, hours, pictures |
| Terms, Privacy, Accessibility pages | Operator name and address, state, county, effective date, the state privacy line |
| Home-screen install card, owner screen, guest CSV | Menu, popular items, reward items, daily specials, gallery |
| Reserve a table (guest sheet, owner Tables tab, helper answers, Terms and Privacy text) | `reservations` block in `brand.json` (party sizes, step, lead time, seats per time, hold minutes), `reserve:false` on a location; remove the block to switch reservations off |
| Optional blocks: claim banner, map card, weekly-specials picture, printed-menu picture, daily feature, free-starter campaign pages | Turn each on or off with one line in `brand.json` |

## Add a restaurant (about an hour once you have the facts)

1. `python3 docs/key-integration/restaurant-app/new_restaurant.py marios-pizza "Mario's Pizza" --primary "#1f7a4d" --accent "#8fd694"`
   (makes `brands/marios-pizza/`, draws placeholder pictures, builds `sites/key-technologies/marios-pizza-demo/rewards.html`).
2. Open `brands/marios-pizza/brand.json` and fill it in: name, city, phone, locations summary, percentages, legal block.
3. Fill `brands/marios-pizza/data/`: `menu.json` (categories and items, prices in cents), `locations.json` (addresses, hours), `rewards.json`, `popular.json`, `days.json` (specials by day).
4. Drop the real logo and photos into `brands/marios-pizza/img/` using the same file names as the placeholders (`logo.png`, and `logo-round.png`: the logo as a SQUARE picture, cut to a clean circle if it is round, so it is never squeezed in the top bar; `hero.jpg`, `app-icon-192.png`, ...), then `python3 docs/key-integration/restaurant-app/build.py marios-pizza`.
5. Read the warnings the build prints. Zero warnings means no picture is missing and no starter text is left.

Change the engine (a fix, a new feature): edit `template/*.html`, then `python3 docs/key-integration/restaurant-app/build.py --all`. Every restaurant is rebuilt.
`build.py` refuses to write a page that contains a word Shane banned (sell, problem, frustration, Claude).

## The files

- `build.py` builds a brand: fills the templates, changes the colors, checks the words, writes the pictures, prints warnings.
- `template/` the engine: `rewards.html` (the app), `owner.html`, `terms.html`, `privacy.html`, `accessibility.html`, `appetizers.html`, `photo-list.html`.
- `brands/johnnymacs/` Johnny Mac's (the live demo, `johnny-macs-demo/`). `brands/sample-pizzeria/` a made-up second restaurant that proves the engine (`sample-pizzeria-demo/`). `brands/_starter/` the copy-me starting point.
- `tools/make_placeholder_images.js` draws the placeholder pictures. `tools/_extract.py`, `_make_template*.py` are the one-time scripts that turned the finished Johnny Mac's files into the template (kept for the record).

## Colors

Give the brand a `primary` and an `accent` in `brand.json` (`theme`). Every green in the app is moved to the primary color's hue and every teal to the accent's hue, and lightness stays, so contrast stays about the same. If a color needs to be exact, add `"overrides": {"#0b3d1f": "#101820"}` (the old color on the left).
Run the contrast check after changing colors (the a11y script in the notes), and look at the screens.

## What a new restaurant still needs before real guests use it (not done by the engine)

1. **A lawyer in that state reviews Terms, Privacy and the consent wording.** The pages are drafts written by AI/SI. The state privacy line (`legal.stateRightsHtml`) is a placeholder until a lawyer writes it. Nothing here says it is "fully compliant". See `docs/key-integration/johnny-macs-compliance-register.md` for the list of things to watch (texting consent, email unsubscribe and postal address, accessibility, claims that need proof, alcohol and gaming rules, photo credits).
2. **Real photos and the logo** (the placeholders say "PLACEHOLDER" on purpose). Real food photos only.
3. **The live database and the receipt-reading service.** The engine runs as a demo that saves on the guest's own device. Going live is the same one-time Mac step as Johnny Mac's (see `johnny-macs-live-data-plan.md`). Nothing is live until Shane runs it.
4. **A texting number that can receive texts** and a person who answers; a texting service later (a new outside host needs Shane's OK).
5. **The facts**: menu and prices from the restaurant's own system, hours, addresses, what the owner approves (percentages, expiry, the first-bill offer).

## Face sign-in

On by default (`"faceLogin": false` in `brand.json` turns it off). After joining, a member is offered "Turn on face sign-in"; from then on the sign-in pop-up shows "Sign in with your face". It uses the phone's own face check through the browser's passkey feature (WebAuthn with user verification required): Face ID on iPhone (iOS 16 or newer), face or fingerprint unlock on Android. The app and Key Technologies never receive a picture or scan of a face; the phone only answers yes or no. Email sign-in stays as the fallback. The sign-in button only appears on phones that can do it.
**Demo vs live:** in the demo the phone's yes restores the saved member on that phone. A live restaurant keeps the passkey's public key on the server and checks the signature there (the same one-time Mac step as the live database), which is what makes it a real login rather than a phone unlock. A passkey belongs to the web address it was made on: if a restaurant later moves to its own domain, members turn it on again.

## Check everything with one command

`python3 docs/key-integration/restaurant-app/run_tests.py` builds every brand, serves the site on a spare port and runs 45 checks per restaurant: sign-up form starts empty, the X, guest browsing, same-size bar buttons, order math from the brand's own percentages, clear and blurry receipts, helper answers, reservations, the owner Tables tab, the waitlist (open and closed), no sideways scroll at 320, 390 and 768 px, Escape closes the sheets, legal pages load, no script errors. Run it after any change to the template. (Needs Playwright, already installed in the sessions.)

## Reservations (demo)

`brand.json` -> `"reservations": {...}` turns on "Reserve a table" (a button on the menu screen, an item in the drop-down, the helper). Times come from each location's opening hours; the last table is `lastSeatingMin` before closing. The owner screen gets a Tables tab (today, tomorrow, coming up; Seated / No show / Cancel). No deposit, no fee, nothing is sent: it is saved on the device like the receipts. Live use needs the real database and a way to confirm by message (a texting or email service is a new outside host: Shane's OK first). Ask each restaurant whether it takes reservations before launch; the switch is one block.

## Waitlist for walk-ins (demo)

`brand.json` -> `"waitlist": {...}` adds "Join the waitlist": the guest picks the party size, name and phone (and may tick a one-time "text me when my table is ready" box), sees their place in line and a guessed wait (base minutes plus minutes per party ahead, always "a guess, not a promise"), and sees "Your table is ready" when staff press Table ready. Only open while the location is open and not in the last `closeCutoffMin` minutes. The owner Tables tab shows the list in order with Table ready, Seated, No show, Remove, and lets staff add walk-ins at the host stand. Nothing is sent in the demo; the ready text needs a texting service (new outside host, Shane's OK) and the ticked consent is already saved on each entry. Reservations and the waitlist are separate switches.

## Team app for employees (demo)

`brand.json` -> `"team": {}` (or leave it out for no team app) builds `team.html` and an owner **Team** tab. The owner adds an employee (name and role) and gets a one-time 6-digit code; the employee opens **Team sign-in** (small link at the bottom of the guest app), enters the code, reads the employer notice, and chooses a PIN (stored as a salted hash; 5 wrong tries lock it for 5 minutes; 30 minutes idle locks the screen). Face sign-in can be turned on afterwards (same phone check as the guest app; PIN stays as the backup). Inside: Home (next shift, announcement), Chat (channels by role, managers can pin announcements and delete), Schedule (own and team week), Time clock (in, out, break, late flag, weekly hours, no pay worked out), Swaps (cover requests, trades, manager approval), Ideas (named or anonymous, likes, manager replies), Points (on-time, pickup, idea used, kudos, rewards the owner defines, never pay) and Manage (managers: approvals, add shifts, give points, fix time records). Defaults for roles, channels, point values, rewards and the notice live in `TEAM_DEFAULTS` in `build.py`; any key can be overridden inside `"team": {...}`. It works on ONE device (shared browser storage). A real internal network (chat across phones, server-checked sign-in) needs the live database step; notifications need a messaging service (a new outside host, so Shane's OK first). See register item 15.

## Gift cards, the Show and quick sign-in (demo)

- `"giftCards": {"prefix":"JM","amounts":[25,50,100],"min":10,"max":250,"staffBonusPct":0}` adds Gift cards (buy for me or someone else, redeem a code, print or save, owner list). Credit goes into the rewards balance. No payment is taken in the demo; the real thing needs a payment page (outside host, Shane's OK) and server-side checks.
- `"show": {"title":"The Johnny Mac Show"}` adds the video feed (menu item, button, sign-in pop-up link) and a Videos tab on the Team page where employees upload clips (Team only until a manager shows them to guests). The restaurant's own videos: `python3 tools/make_show_videos.py <slug> file1.mov file2.mp4`, then edit `data/show.json` and rebuild. The owner screen shows a reminder while there are none.
- Quick sign-in: face (optional, phone's own check) and/or a 6-digit PIN (optional), saved on the phone; email sign-in always works. The Team PIN is 6 digits too.

## Honest limits

- It is a website app (add to Home Screen), not an App Store app.
- Keep popular item names short (under about 20 characters): the page keeps the last three words together, so a very long name in a narrow card can break mid-word.
- The legal text is Nevada-shaped for Johnny Mac's. For another state change `legal.state`, `legal.county` and `legal.stateRightsHtml`, and have a lawyer check the rest.
- The helper is scripted from the restaurant's own data. It is not an AI model and says so.
- One rewards rule per brand (a single percent back, a single first-bill percent). Tiers, points for visits, and gift cards are not built.
