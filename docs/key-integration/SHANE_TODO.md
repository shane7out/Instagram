# Shane's to-do list (2026-12-04). One place for what is waiting. Tell Claude "work the list" and it starts at the top.

## Waiting on Shane
1. Donation link for the "free donation" idea (Venmo, Cash App or PayPal) and OK for the new outside host if it is a payment page. Each donor must say OK before their name or amount goes on the LasVegas_Restaurants page.
2. Mac command `deploy-key-rules.sh` (logins, real certificate checks, the Approve button, resume photos visible to you).
3. Creator handle for the AI Security Check-Up video (or decide to publish without credit).
4. Stripe account and OK for the new hosts (payments).
5. Attorney reads: certificates ("certified"), expiry rules, gift cards, credits, keys, advance payment and financing wording, hiring wording.
6. List of the other text-message countries.
7. Decide: credits-demo.html (private draft with prices and was/now figures): remove, or keep private?
8. Stop or rewrite the old 2-hour check-in scheduled task (its prompt is out of date).
9. The Hawthorne Craft Bar and Kitchen screenshot: say "add it" if it should go into the restaurant list.

## Later (Shane said not yet)
- 5 to 8 REAL always-on agents (scheduled tasks), counted honestly, for example: news posts (already 2), security watch, SEO check, site audit, competitor and AI-news scout, broken-link and speed check. Each run costs credits. Do NOT claim "50 agents 24/7" until it is true.
- Your own paid LLM front end (logins, payment, chat connected to Claude and other models, with a markup): needs a server part, logins, a payment processor, and a read of each provider's terms about resale and markup.
- Home page and guides in the magazine look; polish list items; Square connection; money dashboard; re-render capsule shapes baked into the restaurant and security videos.
- Small audit leftovers: h1 to h3 heading skips on checkout, verify, guest-data-security, my-account; the back/forward bar on three pages; restaurant-confirm, treasury and sign-agreement have no full brand bar.

## Mac steps from 2026-12-05 (each is one command; nothing changes live until you run it)
1. Dashboard (real CRM and database): bar with the gold key + Key Technologies PIN pad colors + tap sounds + pull-to-refresh:
   curl -sL "https://raw.githubusercontent.com/shane7out/Instagram/claude/master-file-e6ofy0/.github/db-task/mac/deploy-dashboard-topbar.sh?$(date +%s)" -o /tmp/deploy-dashboard-topbar.sh && bash /tmp/deploy-dashboard-topbar.sh
2. Inbox (website messages): small padlock circle bottom right that locks it and brings back the PIN, no green, bar on top, sounds, pull-to-refresh:
   curl -sL "https://raw.githubusercontent.com/shane7out/Instagram/claude/master-file-e6ofy0/.github/db-task/mac/deploy-key-inbox.sh?$(date +%s)" -o /tmp/deploy-key-inbox.sh && bash /tmp/deploy-key-inbox.sh
3. Other owner pages (prospect list, leads, outreach, advertisers, room, coupons, points admin): re-run their deploy scripts the same way (deploy-kt-crm.sh, deploy-key-leads.sh, deploy-kt-outreach.sh, deploy-key-room.sh) to get the same padlock and bar.

- TWO DM BUTTONS (2026-12-05, patch-dashboard-dmkt.js, run by deploy-dashboard-keypad.sh): every Ads-tab card gets "DM Las Vegas Restaurants" (green, the old button, always the Las Vegas Restaurants wording) and "DM Key Technologies" (blue, its own stamp "Key Tech DM'd <date>"). Sending one never marks or unmarks the other. Mac step: re-run the same deploy-dashboard-keypad.sh command you used before (it also refreshes the Ads-tab wording, ADSTXT05). Nothing changes in your data: a new empty field "ktdm" appears in the Ads record only when you tap the blue button.
