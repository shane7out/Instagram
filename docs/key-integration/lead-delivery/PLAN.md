# Lead delivery to customers, starting with Zach / Vanilla Rice (Shane 2026-12-31)

Shane is a lead provider: he finds active local people (influencers and accounts) for a business and delivers them as leads (the customer uses them; Shane keeps the data and the tools).

## Rule from Shane
- When the customer (Zach) taps Bad IG or Delete on a lead, it leaves THEIR list and THEIR count, and it is not billed. On Shane's side it is NOT deleted: it stays, flagged, so he can check what was wrong.

## Built now (inside LVR2, Shane's phone only)
- "Zach's Vanilla Rice" dropdown on top: "My view" (everyone, flagged ones marked gold "Flagged by Zach, not billed", Put back) and "Zach's view" (what Zach would see: only unflagged leads, with Bad IG and Delete buttons). Counts: delivered, flagged, count (billable), active.
- Flags are kept on Shane's phone (localStorage ig_zf_v1) and can be seeded with the seed key `zflag` {handle: {t, k}} (k = bad or del).

## NOT built yet (needs Shane's OK and steps)
1. A page Zach opens himself (private link, no sign-in he can lose, noindex). His taps must reach Shane: needs the database step (Mac command, rules) because the site is static. Nothing live in the database until Shane runs it.
2. Attorney first: lead terms (what a bad lead is, refund or credit rule, what the customer may do with the handles), privacy, and the lease/lead wording. Public handles only; no phone or email of people.
3. Billing stays outside the repo; no prices on any page.

## Update 2026-12-31 (later)
- Zach's view now works like Shane's tools: five people at a time (not all 100), tap one to open DM, Bad IG, Delete (X) and Open profile. Delete and Bad IG move the person to his Deleted tab (off his count; Shane keeps them flagged). Batch line: "Batch 1, 100 delivered, N deleted, N sent". Tabs To do / Sent / Deleted.
- DM opens a popup with the 10% off offer: type the one time code, the message is built ("Hi, Vanilla Rice's Hibachi House here. Save 10% using code (code). In store use only. One time use code. Reply STOP to unsubscribe."), copy and open Instagram, then Yes, I sent it. The code is never stored in the repo.
- A slick card (turns over, scratch to reveal the code) and a poster, side by side: sites/key-technologies/suite/vanilla-rice-offer.html (private, noindex). Brand colors of Vanilla Rice (burgundy and cream), no gold.
- Same tools for every customer later: the board is built per customer folder; the only thing the customer does not have is the recording-to-list step, which Shane does by sending recordings (nothing is scraped; Instagram's terms and account safety rule that out).
- Still needed before a customer opens it themselves: the database step, the attorney check, Shane's OK. The 10% is the diner's offer from the restaurant, not our fee.

## Update 2027-01-02: customer email login (Shane: "they'll just log in with an email, and they confirm with the email; I have access at all times to see where they stand")
- Name on screen is now "Vanilla Rice" (no person's name).
- Shape: each customer (Vanilla Rice first) signs in with their email. A confirmation link goes to that email; tapping it signs them in (passwordless "email link" sign-in). No password to lose. Shane's own PIN sign-in stays as is and he can open any customer's view at any time (owner side, "My view").
- Uses the same sign-in service the site already talks to (identitytoolkit.googleapis.com), so no new outside host, but it needs these one-time steps from Shane, none done yet:
  1. Turn on "Email link" sign-in for the project and add keytechnologies.si as an allowed domain (his Firebase console).
  2. The Mac database step (deploy-ig-viewers.sh) with new rules: a customer can read and write only their own folder (their credits, list, sent, deleted, flags); the owner can read everything.
  3. A private allow-list of customer emails kept in the database (never in this public repo, no email address in any page).
- Then built in this order: (a) sign-in screen with "Send me the link"; (b) customer data moves from the phone to the database under their own id; (c) an owner "Customers" list showing credits, sent, deleted and flagged for each, live.
- Still before any customer uses it: attorney check of the lead terms, the credit terms and privacy; Shane's OK. No prices on pages.
- Minimum purchase (Shane 2027-01-02): one pack of 100 credits is the smallest order; the cart already works that way (starts at 100, steps of 100). The money amounts live in chat and later in Stripe, never in this public repo or on a page.
