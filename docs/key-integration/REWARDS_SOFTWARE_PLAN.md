# Rewards software for businesses: plan for the four hard parts (2026-12-03)

Shane's idea: offer the Key Rewards / points software to businesses anywhere, in any language, as a monthly subscription (he floated 29.95 a month).
Decided so far: build the page first WITHOUT a price (done: sites/key-technologies/rewards-software.html). Go after businesses big or small, not only restaurants.
Restaurants (LasVegas_Restaurants, Key Rewards for diners) and Key Technologies (tools for any business) are two separate businesses; the home page talks about the second.
Standing rules that still apply: no pricing on the site, nobody can "sell" in our wording, nothing live in the database until Shane runs the Mac command, rewards have no cash value, attorney review before the program terms go live, no new outside host without Shane's OK.

## 1. Taking payments (needs Shane)
- Need a payment company (a hosted checkout, so card numbers never touch our site or database). That is a NEW outside host: needs Shane's explicit OK, an account in his name, and the key saved through the environment secrets (laptop, never in chat).
- Needs billing terms, a refund and cancel policy, and tax handling for software subscriptions (varies by country and state): attorney and accountant.
- What I can do now: nothing connected. Next build when Shane says go: an "interest list" form on the rewards software page (uses the same lead form, no payment), then a billing page that links to the provider's hosted checkout.

## 2. Rules by country (needs the attorney)
- Questions for the attorney (bring this list): promotion and sweepstakes rules for rewards (by country and US state), stored-value and gift-card rules (our rewards have no cash value, expire rules by place), consumer privacy (GDPR, UK, Canada, California, Nevada), text-message rules (US consent and quiet hours, other countries), tax on software, terms of service for a business customer, what we promise about uptime and data.
- Practical start: launch in the US only, in English and Spanish, then add countries one at a time after review.
- What I can do now: keep every page honest (done), keep the "have your attorney review" line on all program pages, write the terms draft for the attorney to edit.

## 3. Keeping each business's data apart (I can build, Shane runs the Mac step)
- Today the rewards data was built for one program (rr_ledger and the member data). A paid product for many businesses needs a tenant id on everything: business, location, members, rewards, offers, events, receipts, reports.
- Design: one section per business in the database (for example rr_biz/<businessId>/...), owner-only write per business, a separate sign-in for each business owner, members reach only their own wallet by their private link, and the platform owner (Shane) reads everything. Test in the emulator before any deploy (45+ checks like the existing suites), then one Mac command with automatic rollback, like deploy-key-rules.sh.
- Needs decisions: one shared balance across businesses or each business has its own (both are possible), and who may see member contact details.
- Next build when Shane says go: the rules section, the tests, a business sign-up and owner screen. Nothing goes live until he runs the Mac command.

## 4. Languages (I can build the text; a person checks it)
- The site already says we can work in virtually any language (languages.html). For the product: move every screen and message into a language file, translate with AI, then have a native speaker check the main ones and any legal text.
- Order: English, Spanish, then the next three by demand. Right-to-left languages (Arabic, Hebrew) need layout work.
- Text-message wording and consent lines must follow each country's rules (see item 2).
- Next build when Shane says go: extract the strings from the member screens (my-account, rewards sign-up) into a language file, add a language switch, add Spanish first.

## Order I recommend
1. Attorney review (item 2) and decide the first customers and countries (US, English and Spanish).
2. Data separation (item 3), built and tested while the attorney works.
3. Languages (item 4), Spanish first.
4. Payments (item 1) last, once the first customers and the terms are known. Until then: an interest list, no price on the site.

## Added 2026-12-03 (evening): master dashboard, price draft, video length, and the "shares" idea

### Master dashboard and the revenue share (design, not built)
- Same technology as today (static site + the database with owner-only rules). Needs the data separation in item 3 first: every receipt, reward and restaurant carries a business id.
- Each participating restaurant has an agreed percentage (example 25%). The master dashboard (Shane only, signed in as owner) shows, per restaurant and per month: approved receipt totals, the agreed percentage, the amount owed, and a printable or CSV statement.
- The restaurant sees only its own numbers. Receipt photos are visible to that restaurant and to Shane.
- Keep this separate in wording from the software subscription: the share is the restaurant side (Key Rewards for diners), the subscription is the software for other businesses. Needs the written agreement and attorney review before any money is collected.
- Needs the total to be READ from the photo (the video and demo already show it). Confirm the live app does this; otherwise the customer enters the total until it does.

### Price draft (PRIVATE, not on the site; the standing rule is no pricing on the site until Shane lifts it)
| Plan | Price per month | Emails | Texts | Notes |
|---|---|---|---|---|
| Starter | 29.99 | up to 500 | none | updates and new features included |
| Starter + texting | 39.99 | up to 500 | 500 | texting is +10 |
| Growth | 49.00 | 1,000 | 1,000 | vs two Starter+texting plans at 79.98: saves about 39% |
| Scale (suggested) | 99.00 | 3,000 | 3,000 | vs three Growth plans at 147: saves about 33% |
- Texting is limited to the United States and a few other countries; email works worldwide (already on the site).
- COST WARNING: texts cost real money (commonly around one to two cents each in the US plus carrier and registration fees; Shane must confirm with the provider). At that cost 500 texts for 10 and 1,000 texts for 49 leave very little after card fees and support. Check real costs before publishing any price.
- Money questions: card fees, tax on software by place, refunds and cancelling, what happens past the monthly limit (stop, or buy a bigger plan), and who answers support. Attorney and accountant.
- Pricing tied to a stock price: NOT recommended (see below).

### Video length
- No fixed limit. The restaurant video stays at 5:00 (guest side). A separate software video can run 6 to 7 minutes if it is in clear chapters: (1) what the software is, (2) the customer side with the receipt photo, (3) the business dashboard, (4) the master dashboard and the monthly statement, (5) languages and email and text reach, (6) how to start. No prices in the video (standing rule). Each chapter gets its own transcript entry so people can jump to it.

### The "shares" idea (NOT BUILT, NOT MARKETED; attorney first)
- Giving away shares or units valued by another company's stock price can be treated as securities, a promotion or a sweepstakes depending on the place; it conflicts with our own standing rules (rewards have no cash value; no staking or prize schemes before an attorney approves).
- Using another company's name and share price in our promotion suggests a connection or endorsement that does not exist and may need that company's permission.
- Do not repeat claims that other people give away shares; we cannot verify them.
- Safer ideas to ask the attorney about: a fixed-value founding-member bonus with no stock reference.
