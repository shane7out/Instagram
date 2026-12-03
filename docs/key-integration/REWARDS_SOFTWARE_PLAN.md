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
