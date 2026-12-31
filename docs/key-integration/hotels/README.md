# Hotels database (started 2026-12-31, Shane)

- `HOTELS_STAGED.json`: every hotel and casino found so far (93 with a confirmed Instagram profile, 5 with a handle seen only in another bio, 13 with no account found): name, area, handle, about how many followers, status, DM status. Public business info only: no phones, no emails.
- LVR2 folder "Las Vegas hotels" holds the same hotels for one-at-a-time DMs. Page to browse: https://keytechnologies.si/suite/hotels.html (private, grouped by area).
- Not live yet. Planned node `dashboard_hotels_crec`, same shape as `dashboard_crec` (num, name, instagram, area, website, notes) plus status and attempts. A new node needs owner-only write rules and the Mac step (nothing live until Shane runs it).
- How to grow it: send a hotel profile screenshot and it is added at once; or ask for a neighborhood (Henderson, North Las Vegas, Convention Center) and I search again. Instagram posting activity is not checked.
