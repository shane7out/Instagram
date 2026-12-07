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
