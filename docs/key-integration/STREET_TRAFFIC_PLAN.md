# Street traffic service for restaurants: the company-name version (plan, 2026-12-26)
Shane's idea: a car parked on a busy street counts the traffic and notes the businesses whose commercial vehicles pass; the restaurant gets a list of nearby companies and we send them a lunch offer.
Status: PLAN ONLY. Not built. Attorney review before the first real run. No pricing on the public site.

## What it is, in one line
"We show you which businesses are driving past your door, and we invite them to lunch."

## What we capture (and what we never capture)
- YES: the company name, logo and phone number printed on vans, trucks and work cars; the time and the street; a simple vehicle count by hour.
- NEVER: license plates, faces, people, drivers, passengers, or anything inside a vehicle. No plate lookups, no motor vehicle records, no owner names behind plates.
- Video stays off. Use still photos or short frames, kept only long enough to read the lettering, then deleted. If a plate or face appears in a frame it is blurred or the frame is thrown away.
- Private cars with no business lettering are counted only, never identified.

## Phases
0. Hand pilot (one afternoon, one restaurant): someone sits in a parked car with a phone, photographs company-lettered vehicles from the sidewalk side, and types the company name, phone and the time into a simple page (an owner screen like the database page). Count passing vehicles by hour with a tally. Goal: prove the list is useful and see how many businesses come out of one lunch rush.
1. Reading help: AI reads the lettering from the still photos (a new outside AI host and Shane's OK first); a person checks each name before it goes on the list.
2. Mounted camera version: only after the attorney clears it, the city allows it, and Phase 0 shows it pays.

## What the restaurant gets
- A weekly one-page report: traffic count by hour, the busiest hours, the number of company vehicles seen, and the list of nearby businesses (name, kind of business, public phone, public address).
- A ready lunch offer for those businesses (see below), sent from the restaurant's own name through our mail queue.

## How the outreach works (business to business)
- We find each company's public business email or contact form (their website or a public listing). We never guess personal emails.
- Email through the existing mail queue (docs: mailqueue.html in the restaurant suite): real sender name, the restaurant's postal address, a plain unsubscribe link, one email at a time at first, no purchased lists. No texts without consent.
- Message: "Your team drives past {restaurant} every day. Lunch for the crew: {offer}." The offer is the restaurant's, with its own expiry (the restaurant chooses an end date or never).
- A business that says no is never contacted again (the do-not-contact list that already exists in the mail queue).

## Data we keep
company name, business phone, public email or site, street, date and hour seen, count. Nothing about people. Kept in the restaurant's own list; the restaurant owns its data and can export it; the software stays ours. Delete frames after the name is read.

## Legal checklist (for the attorney)
1. No license plate capture or lookup at all (federal Driver's Privacy Protection Act and state license plate reader laws).
2. Recording in public: still photos of vehicles from a public street are generally allowed, but check Nevada and city rules, and any rule on audio (no audio).
3. Parking a vehicle on the street for long periods and showing a camera: city parking and signage rules.
4. B2B email rules (CAN-SPAM): honest sender, postal address, unsubscribe honored quickly; no deceptive subject lines.
5. Wording: say "businesses near you", never "your customers" or "people who will eat here".
6. Data: how long we keep photos (short), where, and who can read them.

## Honest limits
- A passing van does not prove anyone wants lunch; expect a small share to answer. Do not promise results or income.
- Lettering is not always readable; some vehicles will not be listed.
- A hand pilot is the cheapest way to learn the real response rate before spending on equipment.

## Build steps when Shane says go
1. Owner page "Street traffic" in the restaurant suite (PIN screen like database.html): tally by hour, add a company (name, phone, public site, street, time), list, export.
2. Weekly report page and a one-page printout for the restaurant.
3. "Invite to lunch" button that queues the B2B email in the existing mail queue (one at a time, manual send).
4. Compliance register entry and terms line for the restaurant.
5. Phase 1 AI reading only after Shane approves the new host.
