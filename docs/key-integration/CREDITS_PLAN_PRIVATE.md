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

## Draft credits screen (2026-12-04, from Shane's reference screenshot)
credits-demo.html (private: noindex, not linked, not in the sitemap, so the no-prices-on-the-site rule holds). Layout idea only, in our blue look, our own wording: centered brand, card icon, "Need more credits?", four amounts (20 / 100 most popular / 250 / 1,000 best value) with a struck-through list price, the discounted price and "Save 10/20/30%" in green, a "1 credit = $1 of platform usage" box, a Continue button that shows the chosen price, a "what does a credit do" list with sample rates. NO payments connected: the button says so. Check before real use: the 30% discount at 1,000 credits is only safe if usage rates are about 2x our cost or more (texts 0.03 vs cost about 0.013 = 2.3x; emails are far above cost); expiry (12 months in the draft) and refunds are the attorney's call; credits are NOT keys. The word "sell" is never used; the screen says "top up".
