# Las Vegas attorneys database (started 2026-12-31, Shane)

Goal: a list of Las Vegas attorneys and law firms, kept like the LVR restaurant database, so Shane can DM them (Happy New Year first, then Key Technologies tools for law firms).

## What exists now
- `ATTORNEYS_STAGED.json`: 42 law firms with an Instagram profile and a Las Vegas or Nevada location on the profile (name, handle, practice area, source). Public business info only. NO phones, NO emails, no personal data in this public repo.
- LVR2 folder "Law firms" (same 42, none messaged) so they can be DM'd one at a time. Page: https://keytechnologies.si/suite/attorneys.html (private, noindex), built by `build_attorneys_page.py`.
- Nothing is in the live database yet. Planned node: `dashboard_law_crec`, the same shape as `dashboard_crec` (num, name, instagram, practice, address, website, notes), plus its own status and attempts nodes. Needs owner-only write rules and the Mac step (same rule as everything else: nothing live until Shane runs the Mac command).

## Honest limits
- "All attorneys in Las Vegas" is several thousand people. Instagram search finds firms that post, not everyone. The State Bar of Nevada directory is the full list, but its terms and the sandbox (no access to the site) mean I cannot copy it from here. Options: Shane sends profile screenshots (each one is added right away), or Shane exports what the Bar allows, or we add practice areas one batch at a time (injury, criminal, family, estate, immigration, bankruptcy, business, real estate, employment, tax, patent).
- Not checked: that each person is currently licensed. Look up any attorney in the State Bar directory before relying on a listing.
- Outreach: attorney first for any email or text; one-at-a-time DMs by hand only. No phone numbers or email addresses are stored here.
