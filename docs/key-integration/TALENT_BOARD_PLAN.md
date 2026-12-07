# Talent board: match certified people with businesses that hire (Shane's idea, 2026-12-07). BUILT 2026-12-07 as a hidden page; goes public when the first person is listed.

SHANE'S DECISION (2026-12-07): go straight to a PUBLIC board so people can find and hire certified people. BUILT: sites/key-technologies/talent.html (built by docs/key-integration/build_talent_page.py; noindex, not in the menu, sitemap or llms.txt until the first person is listed), database rules `key_talent` (public read of profiles only, owner-only write, no email or phone field possible; 18 emulator tests pass), and in the Inbox (key-inbox.html) a Check certificate code / List on the board / Remove button for 'talent-listing-request' leads. Flow: person sends a listing request with their certificate code, Shane checks the code on verify.html, taps List on the board; a business taps Contact on a card and the note reaches Shane as a 'talent-contact' lead. Needs Mac: deploy-key-rules.sh and deploy-key-inbox.sh. To go public when the first person is listed: remove the noindex line, add talent.html to sync_menus.py, sitemap, llms.txt and the footer.


Idea (Shane): depending on a person's level, match them with people who are hiring. Post it for people to see, so businesses can contact certified people for freelance work.

## How it would work
1. A student passes a class and gets a certificate (code, level). They can OPT IN to be listed: first name or chosen display name, level, classes passed, a short line about what they can do, and how they want to be contacted.
2. A business opens "Find a certified person", filters by level, and sends a request. Contact goes through Key Technologies (a relay): no email or phone is shown publicly.
3. Level is checked live against the certificate code (verify.html), so a listed level is always real.
4. Businesses can also post a short "we need help with" note. Shane (or later a rule) matches by level; nothing is automatic at the start.

## Rules for this feature
- Opt-in only, and a person can remove themselves at any time (one tap, same day).
- Public profile shows the minimum: display name, level, classes passed, one line. No email, phone, address, photo unless the person adds it.
- We say what a level means (they passed our classes and tests). We do NOT say anyone is hired, qualified for a job, licensed, or guaranteed work, income or results. Key Technologies is not their employer and does not guarantee a business's behavior; each deal is between the two of them.
- No fees, prices or commissions shown until Shane and an attorney decide them. No "free". No "sell".
- Attorney first on: staffing or employment-agency rules, worker classification (freelancer vs employee), job-posting rules, minors, and any fee on a match.
- Anti-abuse: businesses are checked (name, website) before contacting anyone; report button; Shane can remove anyone or any request.
- Posting wording uses "freelance work", never "jobs guaranteed". Credit nothing to other companies.

## Stages (each needs Shane's OK; none before the first paid class exists)
0. Decisions below. No code.
1. Add an optional "list me later" checkbox to the interest list and the certificate step (stores consent only, private).
2. Private directory for Shane only: certified people who opted in, with level and code. He introduces people by hand.
3. Public board with opt-in profiles, relay contact form, removal button, tested rules (same emulator method as key_audit). Needs the owner-only database step on the Mac.
4. Businesses post needs; matching suggestions drafted by the AI helper, approved by Shane (draft-only agent, see agents/registry.json).
5. Reviews/ratings only after attorney review.

## Decisions for Shane
1. Start with Shane introducing people by hand (stage 2), or go straight to a public board?
2. Is Key Technologies only the introducer, or does it also manage the work and payment (a much bigger legal step)?
3. Any fee? (Planning only; nothing shown publicly.)
