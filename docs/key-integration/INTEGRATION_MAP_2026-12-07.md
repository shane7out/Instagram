# What already exists (read-only inventory, 2026-12-07)

Made for the KEY_AI_MASTER_BUILD_SPEC.md review. The spec file itself has NOT reached the session (no file by that name exists in the repo or the upload folders), so this is only the "what exists" half. The gap analysis and roadmap wait for the file. Nothing was changed, deployed or written to the database for this inventory.

## 1. Systems that are live or built
| Area | What exists | Where |
|---|---|---|
| Public website | Static site, about 83 root pages plus guides and 36 demo pages, on GitHub Pages (keytechnologies.si). Shared header, menu, footer; checks: site-check, chrome check | sites/key-technologies, .github/workflows/key-technologies-pages.yml, site-check.yml |
| Lead capture | Forms post to Firebase Realtime Database /key_leads/leads and to Formspree (email alert). Shared validation and thank-you pop-up | key-platform/lead-send.js |
| CRM (Key Technologies prospects) | Prospect CRM page with DM message tool, its own node /kt_crm, owner sign-in | .github/db-task/mac/kt-crm.html |
| DM room / outreach | One-business-at-a-time DM sender, follow-ups, daily goal, reads the Ads advertiser pool | sites/key-technologies/outreach.html and .github/db-task/mac/kt-outreach.html |
| LVR dashboard (restaurants, Ads tab) | Live on Firebase Hosting, owned on the Mac only. Not stored in the repo, only patched by scripts | patch-dashboard-*.js, deploy-dashboard-*.sh |
| Database | Firebase Realtime Database lvr-data-a60c1-default-rtdb. Top-level areas in the rules: ownerAuth, key_leads, key_pageviews, kt_crm, rr_ledger, key_giveaways, key_dine, key_visits, key_waitlist, key_ideas, key_settings, key_quest, key_content, key_rewards, lvr_points, lvr_rewards, lvr_instagram_index, lvr_coupons | .github/db-task/rules/*.json |
| Authentication | Firebase Auth: owner email and password, plus a 6-digit PIN that is turned into the password of a Treasury PIN account. Owner-only write rules. Member login for Key Rewards | .github/db-task/owner-auth, key-platform/rr-auth.js |
| Content and news | Draft, approve, publish flow with news.html; scheduled writers exist but are paused | content/, key-platform/kt-content.js |
| Rewards platform | Key Rewards (keys, spin, marketplace, treasury, check-in), Rewards for businesses (demo, tour video) | sites/key-technologies/key-*.html, rewards-software.html |
| Education | Level 1 and 2 previews, certificate generator, verify page, shop and checkout (no payments yet) | education.html, certification.html, kt-cert.js, shop.html |
| Analytics | Page views and visit tracking into the database, owner report | key-platform/pv.js, key-pageviews.html |
| Games, videos, guides | 5 games, video engine and covers, 20-plus guides | games.html, video-sources, guides/ |
| Contact pages (new today) | contact.html and professionals.html, call, text and note form | built by docs/key-integration/build_contact_pages.py |
| Older Python project | Las Vegas Food Curator, an Instagram Stories curator (SQLAlchemy, worker, dashboard). Separate from the Key Technologies site | main.py, bot_*.py, dashboard.py, database_models.py, Procfile, tests/ |

## 2. Infrastructure and how changes go live
- Website: push to the branch, GitHub Pages publishes.
- Live database and Firebase Hosting pages: only through Mac scripts (deploy-*.sh) that check, back up and verify. The sandbox cannot reach Firebase.
- Rules: staged JSON rule sets with undo scripts (undo-*.sh). Standing rule: nothing goes live in the database until Shane runs the Mac command.
- Secrets: never in the repo. Stripe: planned, not connected. No payment processor yet.
- Trust rules (CLAUDE.md): nothing installed or run from outside files, no new outside hosts, no packages without an OK.

## 3. Known open items that touch any new build
- The dashboard restaurant list hides after the data refreshes (diagnostic ready: dashboard-errbanner.sh, waiting on the Mac output).
- Mac deploys still waiting: DM room, CRM, dashboard (new first-hello with phone number).
- Certification tests and prices, the Rewards video re-render, the name font: on hold.

## 4. Reuse notes (what to build on, not replace)
- Leads and follow-up: key-platform/lead-send.js, /key_leads, kt-crm.html, outreach.html.
- Owner security: owner-auth snippet and owner-only rules.
- New pages: copy the shell from games.html or contact.html.
- Any new service goes in demos/list.json (single list), with the counts that the site check enforces.
