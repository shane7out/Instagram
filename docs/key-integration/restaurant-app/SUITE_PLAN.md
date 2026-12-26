# The restaurant suite: what is built, what is next (Shane, 2026-12-26)

Shane: "this is a whole suite ... the front end, the checkout, the shopping cart, and in the back end we can communicate with everybody, watch the credit cards, the debit cards, the flow of money, have marketing built in, pay for ads, monitor the ads ... reservations for the people up front ... how many walked in, how many used the gift card ... analytics ... a whole different level."
One template (`restaurant-app/`) builds every restaurant. Software stays Key Technologies' (customers pay monthly, keep their own data).

## Built (demo, data on the device until the one-time database step)
| Part | Where |
|---|---|
| Front end: menu with pictures, cart and checkout, scheduled orders, rewards and sign-up, gift cards, reservations, waitlist, coupons, Play and Win, the Show | `rewards.html` |
| Host stand: Check a guest in (find by name, phone or code), Arrived, Seated, No show; walk-in waitlist | owner screen, Tables tab |
| Staff: schedule, chat, time clock | `team.html` |
| Orders and receipts, guest list | owner screen |
| Insights: guests through the door today, reservations arrived, walk-ins seated, no shows, last seven days, receipts, orders, gift cards bought and used, gift credit not used, members | owner screen, Insights tab |
| Business database (name, phone, email, Instagram, address), email, text and Instagram outreach by hand, launch offer | `database.html`, `mailqueue.html` |

## Next (in this order; each needs the one before)
1. **Real data instead of the device**: the one-time Mac database step (owner-only rules, `deploy-johnny-rules.sh`). Then every number above is shared by all staff phones.
2. **Walk-in count at the door**: a tap counter and "party size" at the host stand that also feeds Insights (today walk-ins are the waitlist only).
3. **Card and debit money flow**: needs the restaurant's payment system. Toast (API access from Johnny, plan B receipts only), or Stripe/Square if we run checkout. New outside host: Shane's OK first. Never a card number on our pages.
4. **Ads (Facebook, Instagram, YouTube/Google)**: show spend, clicks and results per ad inside Insights. Needs the restaurant's own ad accounts and a secure key kept on the server part only (never in the repo or a page). New outside hosts: Shane's OK first. Buying ads from our screen comes after reading them works.
5. **Marketing inside the suite**: launch offer and campaigns by email, text and Instagram message (built by hand today), then scheduled, with consent records and unsubscribe/STOP. Attorney first.
6. **Reports**: week and month summaries, busiest hours, repeat guests, gift card liability, print or email to the owner.
7. **Per restaurant**: new brand folder, real photos, real menu, then the same suite.

## Honest limits
- The demo reads what is saved on one device; it is not live money data.
- Watching card and debit money, and paying for or reading ads, cannot be built without the restaurant's own accounts and your approval of each outside connection.
- Compliance register (`johnny-macs-compliance-register.md`) lists what an attorney must review before launch.

## Toast, our own checkout, and what it costs (Shane, 2026-12-26)
Shane: waitstaff could check out in our screen if it is easier than Toast; Johnny might even get off Toast; what does Toast charge; what would this cost to build.

**What Toast charges (public sources, they disagree, confirm with Toast in writing):** about $69 a month for the base software on a flat plan (some sources list a free starter kit), card processing about 2.49% plus 15 cents per in-person card (higher on pay-as-you-go, roughly 3 to 3.7%), hardware about $600 to $1,000 or more per terminal, add-ons for online ordering, loyalty, gift cards and marketing, and a two-year contract with early-end fees. Sources: nerdwallet.com/business/software/reviews/toast-pos, owner.com/blog/toast-pricing, upmenu.com/blog/toast-pricing, frontdeskreview.com.
**What a build like ours costs (general market ranges, not a quote):** about 600 to 1,200 developer hours; $60,000 to $200,000 from an agency, $25,000 to $60,000 from a lighter freelancer; white-label restaurant apps run $100 to $500 or more a month per location.
**Can Johnny leave Toast?** Possible later, not first. To replace Toast we need: a payment processor and card readers (Stripe, Square or similar, so we never touch card numbers), receipt and tax handling, kitchen printers or a kitchen screen, offline mode for when the internet drops, end-of-day reports, and Johnny's agreement. Best order: (1) keep Toast and connect to it (menu sync, orders in, rewards out), (2) waitstaff screen that takes the order and sends it to Toast, (3) own checkout on a processor for restaurants that want to leave. Do not promise leaving Toast until step 3 is tested in a real restaurant.
**Waitstaff checkout (planned, not built):** staff sign in with a PIN, pick a table, add dishes with their choices, send to the kitchen, split a check, take cash or card (card through the processor's reader), print or text a receipt, tip, close the table. Same menu and prices as the guest app, so nothing is typed twice.

## What is still missing when you sell this to many restaurants
1. **A demo that shows THEIR restaurant in minutes:** type the name, logo, colors and paste the menu; the page builds their branded app to show them before they say yes (the template and `new_restaurant.py` are the start; needs a simple form and a private preview link).
2. **Onboarding checklist and a "go live" switch** per restaurant: photos, menu check, hours, locations, payment hookup, staff accounts, legal pages reviewed, test order.
3. **One place for you to manage all restaurants:** list of customers, which are live, their monthly fee, their data export.
4. **Billing and the agreement:** monthly fee, 3-year term idea (attorney), data stays theirs, software stays ours.
5. **Staff tools:** waitstaff checkout, kitchen screen, table map, 86 list (out of stock), tip pooling and payroll export.
6. **Online ordering and delivery:** pickup and delivery with their own driver or a delivery partner, order throttling when the kitchen is busy.
7. **Inventory and costs:** recipes (the "how it's made" text can feed this), food cost, waste, and alerts.
8. **Reviews and reputation:** ask for a review after a visit, answer reviews, one inbox for them.
9. **Reports an owner pays for:** sales by hour and dish, repeat guests, gift card balances, labor, a weekly email.
10. **Trust pages and support:** privacy, terms, accessibility (built for Johnny Mac's), a help button and a support phone line, uptime page, backups.

## Pointing the restaurant's own domain at our page (Shane, 2026-12-26)
Idea: Johnny's own domain (his wings site name) points to our server, so there is no new "Johnny Mac Rewards" account: guests go to his name and land on our page. It runs all day, every day, and we log in and control it. Toast can stay as a backup page. Facts: yes, a domain can point to our host (a DNS record at his registrar plus an https certificate, which our host gives for free); the pages are static so they stay up with no server to crash; the parts that need a live server are the database, payments and notifications. Before switching: get access to his domain account (he or the web company that runs johnnymacswings.com holds it; Local Internet Marketing may need to agree), keep his old site and email working (only the website address moves), set `seo.index` to true and add the new address in `brand.json` so the dish pages, location pages and sitemap go live with his name, and test an order end to end. Each restaurant gets its own address and its own copy of the pages.

## What Johnny is probably paying Toast (a guess, not his bill)
Three locations: base software about $69 each (about $207), plus Toast add-ons for online ordering, loyalty, gift cards and marketing (these vary by plan and by what he turned on), plus card processing: about 2.5% plus 15 cents on in-person cards. Processing is the big part: for example $40,000 of card sales a month at a location is about $1,000 to $1,100 a month in processing, so three locations can be a few thousand dollars a month in total. So yes, it is likely above $800 a month, but most of that is card processing, which every payment company charges. Leaving Toast saves the software, add-on and contract fees, not the card percentage; a different processor can be a bit cheaper or more expensive. Ask Johnny for one monthly Toast statement to see his real numbers.

## Reviews (Shane, 2026-12-26: Google, Yelp and Tripadvisor, five-star, in a tab, to build trust)
Not scraping (it breaks each site's terms and can get Johnny's listings in trouble). Three safe steps:
1. **Now:** a Reviews tab with three cards (Google, Yelp, Tripadvisor): the star rating and review count Johnny confirms, "Read reviews" and "Leave a review" buttons to his own pages, plus guest quotes that guests agree to show.
2. **Next:** the official connections: Google Places API (about 5 reviews), Yelp Places API (short excerpts), Tripadvisor Content API (about 5 reviews). Each needs Johnny's own account and a key kept on a small server part, shows the platform logo and a link back, and has limits on how long the data may be kept. New outside hosts: Shane's OK first.
3. **Later:** ask happy guests for a review right after a visit (a text or the app), send them to Google first, and answer reviews from one inbox.
Tripadvisor matters for Las Vegas visitors who plan trips ahead; put its badge and link high on the page.

## Key Rewards pool and the QR giveaway (Shane, 2026-12-26)
- Flow: guest scans a QR code on the owner's phone, joins in one screen, gets the restaurant's welcome reward plus keys, optionally takes a photo with the owner (shown only with the guest's OK).
- One pool: keys earned at one restaurant work at others; the restaurant's own rewards stay the restaurant's. Guests choose which to use.
- Control: Key Technologies runs the keys program and the software; each restaurant keeps its own guest data and menu. Needs a written agreement (the free 6 months end date, monthly service, data export) before the pool is shared.
- Consent: joining the pool and "hear from Key Technologies" are separate, clear checkboxes; no marketing to anyone who has not agreed. Attorney review before launch.

## Las Vegas Restaurant Rewards (Shane, 2026-12-26)
- One guest platform: a list of every restaurant on it, one wallet showing the credit from each, and which restaurants accept it. Johnny Mac's is the first on the list; others are added with the template (new_restaurant.py).
- Pieces: (a) directory page with each restaurant's card (photo, hours, Order / Join); (b) wallet page (credit per restaurant, keys, expiry or never-expires shown clearly); (c) one sign-in/PIN-free join with consent checkboxes; (d) owner view per restaurant of what its guests used elsewhere (counts only, no personal data from other restaurants).
- Needs the attorney before launch (shared credit is stored value) and each restaurant's written OK. Keys keep the expiry-or-never choice and have no cash value.
