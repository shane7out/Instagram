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

---
# Update: spec sections 4 to 10 received (read-only)

The spec now covers architecture, Command Center, communications, AI voice inbound and outbound, the agent registry and the Intelligence Suite. Sections 11 and later (if any) have not been received.

## A. Phone number audit (the spec asks for exact locations before any edit)
(702) 430-2150 is already on the public site. I added it on 2026-12-07 before the spec arrived, so this is the exact map, for your review:
- **92 pages:** footer line "Call or text (702) 430-2150" (a tel: link), typed into each page.
- **Home page:** contact strip with Call and Text us buttons; home schema telephone.
- **contact.html and professionals.html:** Call and Text buttons, page text, schema telephone, form error message.
- **company.html:** line and schema telephone. **llms.txt:** contact line.
- **Pictures:** the seven video covers (bottom strip), the link-preview picture og-image-9.jpg, five share cards (video/cards/*-kt.jpg, not on a page yet).
- **DM messages:** the first hello and follow-up (outreach.html live; kt-outreach, kt-crm and the dashboard Ads patch wait for Mac deploys).
- **Documents:** GOOGLE_BUSINESS_PROFILE.md.
- **What the site does NOT say:** nothing on the site says calls forward to a personal cell or that an AI answers. The earlier chat advice about forwarding was general and is not on any page.
- **Gap against the spec:** the number is hard-coded in all of the above. The spec wants it in one central configuration. Proposed: one small config file read by the page generator, so a change is made once. Pictures need a re-render.
- **TextNow:** per the spec the number lives in the TextNow app. The repo has no TextNow code. Calls and texts through the app work for people; software cannot answer them.

## B. Sections 4 and 5: architecture and Command Center
| Requirement | Status | Notes |
|---|---|---|
| One authoritative data source (reuse CRM and master database) | Partial | Firebase Realtime Database is the single store today (leads, kt_crm, key_*, lvr_*). No tenant id. |
| Tenant-aware records, server-side authorization | Missing | Authorization today is database rules, owner-only write. No server code exists. |
| Shared identity and roles (owner, manager, employee, sales rep, platform admin) | Partial | Owner (email and PIN), Key Rewards members, restaurant portal and a co-editor in the dashboard. No manager, employee or sales-rep roles in the repo. |
| Modular services by subscription | Missing | Services are pages and demos, not entitlements. |
| Provider adapters (telephony, SMS, email, payments, e-sign, calendars, POS, payroll) | Missing | Only Formspree and Firebase are wired. EMAIL_PLAN.md is a plan. Stripe is not connected. |
| Signed webhooks, retries, dead-letter, alerts | Missing | No server-side code to host them. |
| Backups and restore procedure | Partial | Deploy scripts keep backups and undo scripts exist for rules. No tested restore for the database. |
| Command Center | Partial | The LVR dashboard header and stat chips, key-pageviews, key-inbox. Not unified. The dashboard itself is on the Mac only. |
| Live Activity Center, Daily Briefing | Missing | Possible later from database events once tenants and events exist. |
| Demo numbers marked as demo | Working habit | Existing demos label made-up data. Keep. |

## C. Section 6: Shared Communications Engine
- **Working:** website messages and sign-ups (key-inbox), Instagram DM sending with a timeline of sent messages per business (DM room, kt-crm), opt-out handling is manual.
- **Missing:** voice, SMS, email send and receive, internal messages, a single conversation timeline, delivery status, do-not-contact list, quiet hours.
- **Reuse:** lead-send.js, key-inbox, the DM room's history per lead, the draft-then-approve pattern.

## D. Section 7: AI receptionist (inbound)
- **Exists:** a browser demo (key-platform/voice) with four sample businesses and scripted answers. No calls, no recording, no telephony.
- **Blocking facts:** a TextNow number has no supported API or SIP, so the "two rings then KEY AI" flow cannot be built on it. It needs the public number (or a number that the business forwards to after no answer) to live at a telephony provider with an API. Whether TextNow numbers can be moved to such a provider must be checked with TextNow. Do not tell anyone it is active until tested.
- **Needed before any build:** provider choice, tenant routing by dialed number, recording notice and retention rules (attorney review), no card data in transcripts, a fallback when the AI or provider is down.

## E. Section 8: outbound AI sales
- **Exists:** the DM room (human-sent Instagram messages with a daily goal and pacing), the prospect CRM, a sales call coach demo with scripted objection handling, a sales rep screen and a partner interest form.
- **Missing:** lead assignment with the 5-lead cap and concurrency safety, calling, do-not-call screening, permitted hours, AI disclosure, proposals and e-signature, payments.
- **Rule from the spec that matches yours:** no bulk outreach just because records exist. Today's DM room already sends one at a time, by you.

## F. Sections 9 and 10: agent registry and Intelligence Suite
| Module | Status | Reuse |
|---|---|---|
| 9 Agent registry, 50-agent demo | Missing (demo pages exist: AI agents, private LLM) | Demo pages as visuals, clearly marked sample |
| 1 Orchestration | Missing | |
| 2 Knowledge Brain | Prototype (private LLM demo answers from a document) | |
| 3 Receptionist intelligence | Prototype (voice demo) | |
| 4 Sales intelligence | Prototype (sales call coach) | |
| 5 Conversation memory | Missing | CRM notes and history per lead |
| 6 Analytics | Partial (page views, DM counts) | |
| 7 Training center | Missing | |
| 8 Objection library | Prototype (coach demo scripts) | |
| 9 Lead scoring | Missing (CRM has manual flags) | |
| 10 Call quality evaluator | Missing | |
| 11 Human takeover center | Missing | |
| 12 Onboarding automation | Missing | |
| 13 Campaign simulator | Prototype (coach demo) | |
| 14 Permission center | Missing | |
| 15 Multi-business management | Missing | |

## G. Updated decisions for Shane (adds to section 1 above)
7. Which phone provider will carry the real AI calls, and do you want to move your number there or use a new one for the AI line?
8. Where should server code run (Firebase paid plan or a Cloudflare Worker)? Both are new costs and a new outside service that you must approve.
9. Does the pilot include doctors or attorneys (health and legal rules) or restaurants and general businesses?
10. Should the number be centralized now (small, safe change) or only when the platform work starts?

## H. Revised staged roadmap (no stage starts without your approval)
0. Decisions 1 to 10 and any remaining spec sections. No code.
1. Read-only look at the live dashboard (Mac command that prints its structure) and the open list bug.
2. Central configuration (phone number and brand constants), a small safe change that touches the generator and pages only.
3. Tenant and role design, written and tested in the rules emulator only.
4. Unified inbox over key-inbox, DM history and notes.
5. Email (EMAIL_PLAN.md), then provider-based voice and texting.
6. Draft-only agents with human approval and the human takeover queue.
7. Permissions center, knowledge versions, training and simulator (reusing the coach demo).
8. Billing and onboarding automation (Stripe, legal review for commissions).
9. Outbound AI sales only after compliance controls and attorney review.

---

## Update: spec sections 11 to 16 (read-only audit, nothing changed)

### I. KEY Workforce (section 11)
| Area | Status today | Note |
|---|---|---|
| Hiring application with resume photo | Live (hiring.html, private lead list) | No job, pay or equal-opportunity claims (attorney first) |
| Staff, time, teams, to-do tabs | Exist only on the LVR dashboard (Mac only, not in repo) | Needs a read-only look first (stage 1) |
| Scheduling, time clock, shift exchange, overtime, PTO, onboarding documents, performance | Missing | |
| Payroll prep | Missing | Prepare hours only; a payroll provider runs real payroll |
Risks to settle before building: wage and hour law (overtime, breaks, minors), GPS and photo clock-in privacy and consent, storing IDs and tax forms (use a provider, not our database), and who may see pay data. Attorney review first.

### J. CRM and Customer 360 (section 12)
| Area | Status today |
|---|---|
| Lead list, notes, follow-up flags | Live: kt-crm, key-inbox, DM room |
| One timeline per customer (calls, texts, email, DMs, proposals, invoices) | Missing |
| Deals, tasks, segments, duplicate merge | Missing |
Plan: extend the existing CRM, add a "customer" id that links today's records, no migration until you approve the written plan and a backup.

### K. Sales, proposals, partner portal (section 13)
| Area | Status today |
|---|---|
| Sales rep screen and demo | Prototype (sample data) |
| Proposals, e-sign, partner portal, referral tracking | Missing |
| Commissions | NOT finalized (wording exists on a few Mac pages only; none public) |
Rule: no commission rate, price or promise is shown or coded until you and an attorney set it. Build tracking only (who referred whom), not payouts.

### L. Billing, subscriptions, KEY Credits (section 14)
| Area | Status today |
|---|---|
| Shop and checkout | Built without payments (reserve only) |
| Credits | Private plan (CREDITS_PLAN_PRIVATE.md) and a private sample page (credits-demo.html, noindex) |
| Planning tiers in the spec ($99, $199, $399, plus an inbound-line idea) | Private planning only. They must stay off the public site (standing rule). PRICING_BREAKDOWN_PRIVATE.md shows costs; the texting cost is the margin risk |
| Metering, webhooks, idempotency, balance ledger | Missing; must run on a server, never in the browser |
Needs your OK: Stripe (new outside host), a server place to run code (decision 8). Never raw card data on our pages.

### M. Automation Studio (section 15)
Missing. Reusable idea already built: the draft, approve, publish flow (review.html and content/*.json). Start with a small set of approved recipes (new lead, missed call, review request) that only create drafts for a person to approve.

### N. Service catalog (section 16): honest status of the 36 listed services
- Live and usable now: Website Audit report card, content and news approval flow, Key Rewards trial game, hiring form, contact and professionals forms, education preview (demo only).
- Prototype (a working demo with made-up data): the other service demos, the rewards demo, sales rep demo, credits demo.
- Planned (nothing built): AI receptionist for real calls, texting and email at scale, workforce tools, Customer 360, billing, automation studio, partner portal.
- Unavailable until you decide: anything needing a phone provider, payment processor, or regulated-field review.
Wording rule: a service is called "live" only if a customer can really use it today. Demos are labeled "demo" and sample numbers stay labeled "example".

### O. New decisions for Shane (adds to 1 to 10)
11. Workforce first or later? It carries the most legal risk (wages, privacy).
12. Commissions: wait for the attorney before any partner portal?
13. Planning prices stay private notes only. OK?

### P. Roadmap change
Stages 0 to 9 above stay. Workforce goes after stage 7, partner portal after stage 8, Automation Studio with stage 6. Still no stage starts without your approval.

---

## Update: spec sections 17 to 21 (read-only audit, nothing changed)

### Q. Security, privacy, governance (section 17): what exists today
| Requirement | Status today |
|---|---|
| Tenant isolation enforced server-side | Missing. Today there is one owner (Firebase rules, owner-only write). No tenants yet |
| Roles, least privilege | Partial: owner vs visitor in database rules. No staff or manager roles |
| Secure sign-in, sessions | Partial: owner PIN pad (ownerAuth). MFA not present |
| Secrets server-side only | Followed: no keys in the repo. No server place to hold them yet (decision 8) |
| Audit logs | Missing (only per-feature records) |
| Rate limiting, abuse prevention | Partial: form validation and Formspree/Firebase limits. No own limits |
| Input validation, output encoding | Followed on the site (textContent only for content, shared lead validator) |
| Secure uploads, malware scan | Partial: resume photo is shrunk in the browser and kept in the private list. No scanner |
| Backups, restore, retention, deletion | Missing as a written policy and test |
| Privacy-aware logging | Followed so far (no secrets in logs); needs a written rule |
| Vendor review, incident response | Missing; write once providers are chosen |
AI governance: explicit agent permissions, no self-granted permissions, test before publish, prompt-change audit, confidence thresholds and human takeover are all Missing. They are designed in the agent registry (section F). The existing rules already match two items: no invented facts, no promised results.

### R. Development workflow (section 18)
Already how this repository works: separate branch, small commits, site checks before shipping, no secrets, Mac-gated deploys. Gaps to add: automated tests for new server code (none yet), written migration and rollback notes per task, and a standard "after each task" report (files, tests, config variable names, rollback, deployed: no). I will use that report format from now on for platform work.

### S. Roadmap (section 19) compared with ours
Their stage order matches ours except: Workforce is their stage 6 (we put it later because of wage and privacy law, decision 11), and Billing is stage 7 (ours 8). Stage 1 (foundation) must add: audit log, roles, central config, backup and restore test, provider adapter pattern. Nothing starts without approval.

### T. Open decisions (section 20): status
1 database and hosting: Firebase Realtime Database today; server hosting open. 2 auth/tenant: owner only today. 3 production-ready: see section N. 4 phone provider: open, TextNow unverified (no API found). 5 to 10 providers (SMS, email, POS, payment, e-sign, payroll): all open. 11 to 13 pricing, $30 line, commissions: private notes only. 14 recording retention: open, attorney. 15 pilot businesses: open. 16 optional modules: later.

### U. Acceptance standard (section 21)
Adopted as the definition of done: role and tenant access, real data flow, failure paths, audit trail, phone and desktop, tests, no change to the existing CRM or site, no deploy without approval. A demo screen is never called "done" or "live".

### V. Taxes (Shane, 2026-12-07)
Shane confirmed a licensed tax professional will be involved. Page plan: education on how people can find savings and what to ask a professional, plus a request to talk with the licensed professional. Needs before build: the professional's name, license type and state shown on the page, and their approval of every word; no promised savings, no tax advice from AI, no pricing, no unsecured upload of tax documents or IDs.
