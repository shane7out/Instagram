# Nearby-business CRM for a restaurant (plan, not built; Shane 2026-12-17)

Shane: "show me a database of all the businesses within a 5-mile radius. We're going to make them a CRM where they can send out messages, DMs, just like I did with the LVR database."

## What it is
A private owner-only screen in the restaurant app (and the template for every restaurant): a list of businesses within 5 miles of each location (name, type, address, phone, website, Instagram handle if found), with a status (new, messaged, replied, partner, not interested), notes, and ready-made message templates. The owner copies a message and sends it from their own phone (Instagram DM, text, or email). The CRM records what was sent and when.

## What it needs (decisions for Shane)
1. DATA SOURCE for "all businesses within 5 miles". Every option is a NEW OUTSIDE HOST, so Shane's OK first (CLAUDE.md trust rule): a places database (for example OpenStreetMap, free, patchy; or a paid places service, better data), or a list Shane already has (the LVR database export), or a list the restaurant types in. Scraping Instagram or Google pages is not allowed here.
2. WHERE IT LIVES: the same Firebase project as the LVR CRM, in a separate path per restaurant (like /kt_crm/prospects), created only after Shane runs the Mac command. Until then: a demo with made-up sample businesses on one device.
3. SENDING: no automatic sending. Instagram forbids automated DMs, and texts to business cell phones fall under US text rules (consent, STOP). The tool copies a message and opens the app; the owner presses send. Email needs the sender's postal address and a working opt-out (CAN-SPAM). Keep a do-not-contact list and honour it.
4. COORDINATES: each location needs latitude and longitude to draw the 5-mile circle.

## Build order when approved
list and filters, add and edit a business, statuses and notes, message templates (with the restaurant's name and coupons), copy-and-open buttons, "sent" log, CSV import (the LVR export), do-not-contact list, then the live database step.

## What can and cannot go in the list (decided 2026-12-17, after Shane asked for "personal people, schools, colleges, businesses, hundreds")
- Businesses, schools and colleges within 5 miles: yes, from public map data, once Shane approves the data source. Hundreds are realistic.
- Private individuals: NO scraping and no cold messages to people found by scraping. It breaks privacy and anti-spam rules and Instagram's rules, and gets the Johnny Mac's account limited or banned. People are reached by opt-in: rewards sign-ups, followers who message first, QR codes at the table, and giveaways with clear entry rules.
- Sending is manual and slow on purpose (a few dozen a day from the real account). The tool copies the words and opens the profile.
