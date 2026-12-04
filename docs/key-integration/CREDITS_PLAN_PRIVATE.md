# Platform credits: how we take in money (Shane, 2026-12-04: "we're going to sell credits to use the platform ... take a page out of your playbook, look just like this")
WORDING RULE: never "sell" on the site or in marketing (we show, offer, "get credits", "top up"). No prices on the public site until Shane lifts that rule.
NOT the keys: Key Rewards keys (the Las Vegas community program) can NEVER be bought or traded for money. Platform credits are a separate thing: prepaid usage for our tools (texts, emails, AI replies, videos, reports).
## Model (like a usage-based AI platform)
- A business gets credits (a prepaid balance). Each action uses credits: a text, an email, an AI reply, a receipt read, a video, a report. A usage page shows balance, what used what, and a "top up" button. Optional auto top-up when low. Credits expire after a stated period or never (attorney decides); refunds only as the terms say.
- A monthly plan can include a bundle of credits; extras are topped up. Plans in PRICING_BREAKDOWN_PRIVATE.md still apply as the base.
- Sales reps get credit for referrals per the commission draft there.
## Needs before building
1. A payment company with hosted checkout (new outside host: Shane's explicit OK, account in his name, key only via environment secrets).
2. Balance stored per business in the database (data separation, Mac step) with owner-only writes and a server-side check that credits are not negative; a static site cannot safely keep a balance by itself.
3. Terms: what credits are, expiry, refunds, taxes (accountant + attorney).
4. Shane's reference: he said "I want it to look just like this" but no picture arrived. Send the screenshot (the usage and credits page he means) and I will match it.
