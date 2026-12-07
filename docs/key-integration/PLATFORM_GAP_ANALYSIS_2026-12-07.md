# Gap analysis and staged roadmap for KEY_AI_MASTER_BUILD_SPEC.md v1.1 (read-only, 2026-12-07)

Status: PLAN ONLY. Nothing was changed, deployed or written to the database for this report. It builds on INTEGRATION_MAP_2026-12-07.md.
The spec text received so far ends after section 3 ("Required initial deliverables"). Its feature sections are not in the session yet, so the matrix below follows the list of areas named in section 1 (communications, CRM, AI agents, sales, employee operations, customer engagement, billing, reporting, integrations). When the rest arrives, this is re-checked line by line.

## 1. Decisions needed from Shane before any build (spec versus what you already decided)
1. **Brand.** The spec says KEY TECHNOLOGIES.SI in capitals with no key icon in the header. Your standing rules say KeyTechnologies.si in mixed case, the gold key at the left, "Key" and ".si" blue, "Technologies" white (final 2026-12-07). Which wins for the new platform?
2. **Colors.** The spec forbids green, purple, orange and brown. The current system uses green on the DM-room "sent" button and several dashboard chips, and gold in Key Rewards. Does the rule apply only to the new platform screens?
3. **Who the platform is for.** The spec pilots with 5 to 10 businesses (multi-tenant). Everything built so far is single-owner (you). Tenant separation is new work, not an extension of a switch.
4. **Phone and texting provider.** The spec mentions a TextNow number. Nothing in the repo uses TextNow, and a consumer number has no voice or text API, so it cannot run an AI receptionist. Your current number (702) 430-2150 is on an app; its provider is not in the repo. A business provider with an API is needed (decision and account are yours).
5. **Cloudflare versus Firebase.** The spec mentions Cloudflare. The repo uses GitHub Pages and Firebase; Cloudflare appears only in EMAIL_PLAN.md as an option. Any server code (calls, texts, mail, payments) needs either Firebase Blaze or a Cloudflare Worker. A new outside host needs your explicit OK.
6. **Regulated customers.** If doctors or attorneys are in the pilot, recording, texting rules, and health or legal data need an attorney's review first.

## 2. Feature matrix (what exists)
| Area | Status | What exists | Reuse |
|---|---|---|---|
| CRM | Working, single owner | Prospect CRM (kt-crm.html, node /kt_crm), leads (/key_leads), DM room, owner sign-in | Keep. Do not rebuild. |
| Lead capture | Working | Shared forms, database plus email alert, thank-you pop-up, contact.html, professionals.html | Reuse lead-send.js |
| Unified inbox | Partial | key-inbox.html shows website form messages and sign-ups. No real mailbox | Extend, see EMAIL_PLAN.md |
| Email send and receive | Missing (plan only) | EMAIL_PLAN.md, nothing built | Needs provider, DNS, a server function |
| Voice and texting | Prototype | Phone and text demos with made-up data; call and text links only | Needs provider API, consent and registration rules |
| AI agents | Prototype | Demo pages (agents, private LLM, receptionist) with sample data. Old Python Instagram bot is a separate project | Reuse the draft-then-approve pattern from the news flow |
| Sales | Prototype | Sales rep screen, partner interest form | Reuse as the starting point |
| Employee operations | Unknown | The LVR dashboard (Mac only, not in the repo) has Staff, Time, Teams, To-Do tabs | Needs a read-only look at the live dashboard |
| Customer engagement | Working | Key Rewards, spin, marketplace, check-in; Rewards demo and tour | Reuse |
| Billing | Partial | shop and checkout without payments, credits plan (private), invoice tool for restaurant sponsorships | Stripe needs your OK and the secure key form; commissions need legal review |
| Reporting | Partial | Page views report, dashboard stats, demos | Extend |
| Authentication and roles | Partial | Firebase Auth owner email and password, PIN-derived account, owner-only write rules, member login for Key Rewards | Extend with per-tenant roles |
| Tenant isolation | Missing | Rules are per area, owner-only. No tenant id anywhere | New design, tested in the existing rules emulator first |
| Integrations | Partial | Formspree, Firebase. Gmail only for mail-merge files. No calendar, accounting or telephony | Per provider |

## 3. Risks and dependencies
- **Data leakage between businesses** (highest): needs tenant-scoped rules and tests before any second business is added.
- **Server functions:** Firebase free plan cannot run them; a paid plan or a Cloudflare Worker is a cost and a new host.
- **Texting and calls:** carrier registration for business texting, consent, quiet hours and recording laws. Attorney first.
- **Health and legal data:** no claim of compliance without a lawyer's review.
- **Secrets:** keys only through the secure credential form, never in the repo.
- **Known open issues that touch the CRM:** the dashboard restaurant list hides after refresh (diagnostic waiting on the Mac); Mac deploys for the DM room, CRM and dashboard are pending.
- **Single point:** the live dashboard exists only on your Mac, so it cannot be diffed or tested here.

## 4. Proposed stages (each needs your approval before it starts)
0. **Decisions** (section 1) and the rest of the spec. No code.
1. **Read-only look at the live dashboard** (one Mac command that prints the structure) so the Staff, Time, Teams and Ads areas can be mapped.
2. **Tenant design:** data model, roles and rules written and tested in the emulator only. Complexity: high. Depends on 1 and decision 3.
3. **Unified inbox on top of key-inbox:** website messages, DMs and notes in one list, no new database. Complexity: low to medium.
4. **Email** (EMAIL_PLAN.md): provider, DNS, one server function. Complexity: medium. Needs decisions 4 and 5.
5. **Voice and texting:** provider API, consent, registration. Complexity: high. Needs decision 4 and legal review.
6. **AI agents, draft-only:** agents propose, a person approves, same pattern as the news flow. Complexity: medium.
7. **Billing:** Stripe Checkout (no card fields on our pages), invoices; commissions only after legal review. Complexity: medium to high.
8. **Employee operations and reporting.** Complexity: medium.

Nothing in stages 2 to 8 starts without a separate approval.
