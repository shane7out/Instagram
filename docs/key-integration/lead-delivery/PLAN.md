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
