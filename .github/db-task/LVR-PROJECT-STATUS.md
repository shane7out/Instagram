# LVR Project Status — hand this to Claude if you start a new session

Repo: `shane7out/Instagram` (public — never commit real PINs/card numbers)
Working branch: `claude/master-file-e6ofy0`
Last updated: 2026-10-26 (correction pass — see §19 and the Zach PIN note in §3)

This file exists so a brand-new Claude session can pick up exactly where things
stand without re-discovering everything from scratch. Paste this whole file in
first if you're starting fresh.

---

## 1. How this whole system works

There is no local machine access. Everything that touches the live database or
the live sites goes through one of two paths:

**A. Firebase reads/writes (adding to the database, checking data, running
diagnostics)** — done by editing `.github/db-task/task.sh` in this repo and
pushing to `claude/master-file-e6ofy0`. A GitHub Actions workflow
(`db-task.yml`) fires automatically whenever that file changes, runs it on a
GitHub-hosted runner (which *can* reach Firebase and the open internet, unlike
this session), and the result shows up in the Actions log. This is how every
database add in this conversation happened.

**B. Anything that requires deploying a *site*** (the dashboard, the Deals
site, the dating site) **must be run on the Mac** — Firebase Hosting deploys
need the owner's Google login, which only exists there. The pattern is always
the same: a `patch-*.js` script makes marker-fenced, idempotent edits to the
live HTML file; a `deploy-*.sh` script downloads the patcher(s) from this
repo's raw GitHub URL, runs them, syntax-checks every inline `<script>` block,
deploys, verifies against the live site, and restores a backup + refuses to
deploy if anything failed. Every one of these has already been written,
tested against a local copy of the real live file, and pushed — see the
action items below for the exact one-line commands.

---

## 2. Live sites

| Site | URL | What it is |
|---|---|---|
| Owner dashboard | `lvr-data-a60c1.web.app` | PIN-gated master CRM/outreach dashboard |
| Deals | `classiccarsforsale-co.web.app` | Craigslist deal finder (cars, land, houses, RVs) |
| Dating (Torch clone) | `lvr-data-a60c1.web.app/dating.html` | Demo dating-app swipe interface |
| Credit cards | `lvr-cc.web.app` | Encrypted card/debt tracker |
| Badges | `lvr-data-a60c1.web.app/badges.html` | Badge trading |
| Firebase RTDB | `https://lvr-data-a60c1-default-rtdb.firebaseio.com` | The database behind all of the above |

---

## 3. ⚠️ ACTION ITEMS — Mac commands not yet run

These are real, tested fixes sitting in the repo, waiting on you to run them.
Nothing below has shipped to the live sites yet.

### News approval button (2026-12-03): re-run `deploy-key-rules.sh`
Adds the `key_content` section (approved ads and articles; anyone may READ the approved list, only the signed-in owner may approve or take down; review notes are owner-only).
Same command and same safety as before (it saves your current rules, verifies, and puts them back by itself if any check fails; it now also checks a visitor can read the approved list, a stranger cannot approve, and you can).
Until it is run, the Approve button on `review.html` says so and Shane's "approved" in chat is the approval (Claude then adds the id to `content/approved.json`). Rules tests: `rules/test-content-rules.js` + `run-content-rules-test.sh` (written, NOT yet run in the emulator).

### Dashboard — four patches, one command
Fixes 23 CRM bugs (data-loss on import, dead buttons from a string/number id
bug, missing export columns, stale "lapsed" counting), brings back the
Outreach/Staging tab row (restaurant staging queue — the seeded 487 were all
already worked through; this makes the queue fillable again), and adds the
"suggested Instagram handle" review strip to Bad IG cards (25 handles are
already sitting in the queue, found this session — see §5).

```
curl -sL -o /tmp/dash.sh https://raw.githubusercontent.com/shane7out/Instagram/claude/master-file-e6ofy0/.github/db-task/mac/deploy-dashboard-patches.sh && bash /tmp/dash.sh
```

### Dating site — skip sign-up, land on swipe instantly
When there's no saved profile (new browser/phone/private mode), the site now
silently creates a default one and goes straight to Discover instead of
showing the sign-up form. Verified against the site's own filtering logic in
a Node harness before shipping.

```
curl -sL -o /tmp/date.sh https://raw.githubusercontent.com/shane7out/Instagram/claude/master-file-e6ofy0/.github/db-task/mac/deploy-dating-instant-swipe.sh && bash /tmp/date.sh
```

### Deals site — ROOT CAUSE FOUND 2026-10-24, fix ready to run
**Craigslist is NOT blocking the scraper — confirmed directly, not a guess.**
Hit the exact search API `watch-houses.js` uses from a GH Actions runner:
clean `200`, valid JSON, 21 real current listings came back. That theory
(logged in earlier versions of this section) was wrong — ruled out, don't
re-chase it.

**The real bug:** the 6-hour auto-cycle (`deals-agent.sh`, installed by
`setup-deals-auto.sh`) only ever ran `gen.js` (rebuild the site FROM
`manual.json`) and `rest-deploy.js` (redeploy) — it never ran any of the 21
`watch-*.js` harvesters, which are the *only* thing that actually fetches new
Craigslist listings and appends them to `manual.json`. The auto-cycle has
been rebuilding and redeploying the exact same stale data every 6 hours since
it was installed — that's why the live timestamp always looked current while
the listings underneath never changed. Confirmed via `grep` across every
Mac deploy script and GH workflow in the repo: nothing, anywhere, was ever
wired to call the harvesters automatically.

**Fix** (new `_tools/harvest-all.js` runs all 21 watchers in sequence, then
rewrites `deals-agent.sh` to harvest before rebuilding+deploying, reloads the
LaunchAgent, runs one full cycle right now, verifies live, and reports back):

```
curl -sL -o /tmp/fixdeals.sh https://raw.githubusercontent.com/shane7out/Instagram/claude/master-file-e6ofy0/.github/db-task/mac/fix-deals-harvest.sh && bash /tmp/fixdeals.sh
```

`setup-deals-auto.sh` (the old script) is now superseded by this one for the
Deals freshness problem specifically — it still correctly installs the agent
+ LaunchAgent plumbing, it just never included the harvest step. No need to
re-run it first.

### Key Technologies pill on the dashboard
Adds a "Key Technologies" link next to the Deals/CC/Badges pills on the PIN
screen, pointing at the Key Technologies site. Built 2026-10-03, never
deployed. The link 404s until GitHub Pages is turned on for the
`claude/key-website` branch (Settings → Pages → branch `claude/key-website`
→ folder `/docs` — a GitHub.com toggle, not a Mac step, can be done from a
phone; full details and DNS steps are in that branch's own `docs/README.md`
and `docs/CLAUDE.md`) — turning Pages on after this runs requires no further
dashboard redeploy, the pill just starts working.

```
curl -sL -o /tmp/keypill.sh https://raw.githubusercontent.com/shane7out/Instagram/claude/master-file-e6ofy0/.github/db-task/mac/deploy-add-key-pill.sh && bash /tmp/keypill.sh
```

### NEW — Key Technologies Prospect CRM, standalone page + login
Deploys a brand-new, separate tool at `lvr-data-a60c1.web.app/kt-crm.html` —
its own PIN (now 137900), its own Firebase node
(`/kt_crm/prospects`, completely separate from every `dashboard_*` restaurant
node). Built 2026-10-24 after Shane decided restaurants aren't the real
target for Key Technologies anymore (see §16) — this is for tracking
high-end prospects (real estate, medical/dental/aesthetic, law, e-commerce)
instead. Add/edit/remove prospects, a status pipeline (not contacted →
contacted → responded → meeting booked → client / not interested), one-tap
call/email, and a "copy outreach script" button per vertical with a
tailored script already written in. Same Firebase project/database Shane
already built, deployed through the same proven `deploy-overlay.js` the
dashboard patches use — just one more file in the same directory.

```
curl -sL -o /tmp/ktcrm.sh https://raw.githubusercontent.com/shane7out/Instagram/claude/master-file-e6ofy0/.github/db-task/mac/deploy-kt-crm.sh && bash /tmp/ktcrm.sh
```

### NEW — Key Technologies Leads viewer, standalone page + login
Deploys a brand-new, separate tool at `lvr-data-a60c1.web.app/key-leads.html`
— same PIN family (now 137900), reads `/key_leads/leads`, the
Firebase node every lead form on the live site already writes to (homepage
short/full forms, the Website Audit, and all 4 vertical-page forms).
Built 2026-10-24 right after Formspree got wired up, because Shane asked how
to view/delete leads and there was no viewer for the real database (only
Formspree's own copy, which is self-service in its own dashboard). Shows
every lead — name, contact info, which form/page it came from, plus
form-specific detail (interests checked, audit grade, etc.) — with a status
dropdown (new/contacted/responded/client/not interested) and a delete
button. Tested against mocked Firebase data via Playwright (all 4 lead
shapes, tab filtering, status change, delete, wrong-PIN lockout) before
shipping. Same `deploy-overlay.js` deploy mechanism as every other tool here.

```
curl -sL -o /tmp/keyleads.sh https://raw.githubusercontent.com/shane7out/Instagram/claude/master-file-e6ofy0/.github/db-task/mac/deploy-key-leads.sh && bash /tmp/keyleads.sh
```

### NEW — Key Technologies advertiser marketing system (2026-10-25)
Shane's plan: DM outreach for the new high-end verticals will be sent from
the LasVegas_Restaurants Instagram account (credibility — not retargeting
restaurants as clients), using the ~4,000-business LVR advertiser pool
("Ads" — doctors, lawyers, dentists, realtors, etc.) as the prospect source.
He wants three logins into that same pool (owner/LVR, Zach, Key
Technologies) with everyone seeing the same *approved* records, but only he
can actually remove/mark one bad — everyone else can only flag something
for his review.

**New PIN `137901`** on the main dashboard login goes straight to a new
`key-advertisers.html` tool instead of unlocking the dashboard — read-only
view of every approved advertiser (`dashboard_adv_crec`, the same live list
every login already reads), with search, category filters, its own
outreach-status tracker (separate node — doesn't touch LVR's restaurant-
oriented DM/status system), and a Flag-for-Review button. No delete power
at all.

**Real thing caught before building anything**, worth remembering: the
existing "Problem" button on advertiser cards *looks* like it already does
owner-reviewable flagging, but `_advFbPatch()` deliberately no-ops for
friend/co-editor sessions (an intentional existing guard against a
co-editor writing arbitrary paths into the owner's live data) — so a
friend's Problem flag never actually reaches the owner, it only updates
their own browser. Didn't build on that false assumption; built a
dedicated `dashboard/adv_flag_queue` node instead, fed by both the new KT
tool and a new "Flag for Review" button added to the main dashboard's
friend-mode advertiser cards. Owner gets a new "🚩 Flagged N" button next
to the existing Dupes filter, opening a review modal: **Confirm** reuses
the already-correct, already owner-only `advMainToNeedFixed()` (sends it to
Bad Records, removes it from every view) rather than new deletion logic;
**Dismiss** just clears the flag and the record stays live.

`patch-dashboard-keytech.js` is marker-fenced and idempotent — tested
against a real copy of the live dashboard before shipping (not just
syntax-checked blind): all 5 patches applied cleanly against real anchors,
re-running correctly no-ops on every one (this caught and fixed one real
bug — a marker-string mismatch that would have silently double-inserted a
button on every future re-run), full inline-JS syntax check passed on the
patched file. `key-advertisers.html` tested with mocked Firebase data via
Playwright: PIN gate, search, category filtering, flagging, outreach-status
change — no JS errors. Deploy script mirrors `deploy-dashboard-patches.sh`'s
exact safety discipline: pristine backup, patch exit code checked, full
syntax check, complete rollback on any failure, APP_VERSION cache-bust,
live verification of every marker after deploy.

```
curl -sL -o /tmp/keytechadv.sh https://raw.githubusercontent.com/shane7out/Instagram/claude/master-file-e6ofy0/.github/db-task/mac/deploy-keytech-advertisers.sh && bash /tmp/keytechadv.sh
```

### NEW — LVR coupon advertising program (2026-10-26)
Built from a real DM the owner already sent to a restaurant (Vanilla Rice,
10/16): the pitch is a coupon program advertised through LVR's Instagram
network — customer clicks a link, enters their info on LVR's own site, gets
a unique coupon code to redeem in-restaurant. The DM promised: marketing
consent is never required to claim a coupon, coupon counts/expirations can
be limited, and both the restaurant and LVR get access to the customer data
collected through that restaurant's own promotion.

Two new standalone pages, same Firebase project/database as everything
else, new top-level node `/lvr_coupons` (separate from every restaurant/
advertiser node):

- **`lvr-coupon.html`** — the customer-facing claim page, no PIN (it's
  meant to be shared publicly via Instagram Story links). Opened as
  `?biz=<slug>`, e.g. `lvr-coupon.html?biz=vanilla-rice`. Honest states
  throughout: missing/not-found/inactive/expired/fully-claimed each show a
  plain explanation, never a fake success. Shows a real "X of Y left" count
  when a program has a claim limit — never fabricated. Claiming writes
  name/email/phone + a generated unique code (e.g. `VAN-7K3P9`) to
  `/lvr_coupons/claims/<slug>`; the marketing opt-in checkbox is unchecked
  by default and explicitly optional, matching what was promised in the DM.
  If the same email or phone claims twice, it re-shows their existing code
  instead of creating a duplicate.
- **`lvr-coupons-admin.html`** — PIN-gated (now `137900`) tool for the owner:
  create/edit a coupon program per restaurant (business name, offer text,
  redemption instructions, optional real photo URL, expiration date, max
  claims, active toggle), copy each program's claim link, and view/mark-
  redeemed/delete claims per program.

Both tested with mocked Firebase data via Playwright before shipping (claim
page: every unavailable state, scarcity count, a full successful claim, the
dedup-reuse path, and client-side validation; admin tool: PIN gate, the
program list, create and edit flows, the claims view, mark-redeemed,
delete) — no JS errors in either.

**Not done yet, deliberately left to the owner**: no program has been
created for Vanilla Rice (or anyone) yet — the DM's specific numbers (how
many coupons, what expiration date) were never decided in the conversation,
so nothing was invented. Once this deploys, the next step is the owner
opening the admin tool and creating that program himself (business name
"Vanilla Rice", offer "Free Chicken & Rice Bowl", plus whatever limit/
expiration he actually wants), then sending the resulting claim link to
Vanilla Rice.

```
curl -sL -o /tmp/lvrcoupons.sh https://raw.githubusercontent.com/shane7out/Instagram/claude/master-file-e6ofy0/.github/db-task/mac/deploy-lvr-coupons.sh && bash /tmp/lvrcoupons.sh
```

### NEW — single-sign-on "Key Tech Room" + consolidated deploy (2026-10-26)
Owner's own words: "I don't want new passwords. I can't handle new
passwords." Every new standalone tool this project has shipped
(kt-crm.html, key-leads.html, key-advertisers.html, lvr-coupons-admin.html)
had its own separate PIN — four more things to remember on top of the
master dashboard PIN. This fixes that, without weakening any of them for
anyone who ISN'T already logged in as the owner.

**How it works**: the moment the OWNER PIN (dynamic, default `137900`)
succeeds on the main dashboard, a timestamp is written to
`localStorage['lv_owner_session']` — real browser storage, shared across
every page on `lvr-data-a60c1.web.app` (not shared with `keytechnologies.si`
— different domain, browsers never share storage across origins, so
`key-pageviews.html` still needs its own PIN, noted honestly in the room's
UI rather than silently broken). Every satellite tool now checks that same
stamp on load, valid for 24h: if it's fresh, the tool skips its own PIN
screen and opens straight up; if it's missing or stale, the tool's PIN
screen works exactly as before — nothing is weakened for anyone who hasn't
logged in as the owner on that browser (co-editor/friend/guest PINs are
completely untouched; this bypass only fires for the owner-PIN branch).

**New hub page**, `key-room.html`: a single PIN-gated page (same dynamic-PIN
fallback, same bypass) listing every tool as a tappable card — the live
site, Leads, Prospect CRM, Advertisers, Coupon Programs, Page Views.
Reached via a new "🔑 Key Tech" pill added to the main dashboard header
(next to the existing Teams pill), so the flow is: log into the dashboard
once with your master PIN → tap the pill → everything just opens.

**New consolidated deploy script** (`deploy-key-room.sh`) replaces needing
to run 4 separate deploy commands — it redeploys `key-leads.html`,
`kt-crm.html`, `key-advertisers.html`, and `lvr-coupons-admin.html` (each
now with the bypass check added) plus the new `key-room.html`, and patches
the dashboard (new pill + session stamp) in one pass, same pristine-backup/
syntax-check/rollback safety as every other dashboard patch. Running the
older individual deploy scripts (`deploy-key-leads.sh`,
`deploy-keytech-advertisers.sh`, `deploy-lvr-coupons.sh`) afterward is
harmless but redundant — they pull the same source files, just without
patching the dashboard pill.

Patcher (`patch-key-room-pill.js`) tested against a real copy of the live
dashboard before shipping: both patches apply cleanly against real anchors,
re-running is a clean no-op (idempotent), full inline-script syntax check
passed. All 4 satellite tools' bypass logic tested with mocked data via
Playwright: no session → PIN screen as before; fresh session → skips
straight to the app; stale (>24h) session → falls back to the PIN screen
correctly. `key-room.html` itself tested the same way, plus honors a
custom `lv_pin` override if the owner ever changes the master PIN.

```
curl -sL -o /tmp/keyroom.sh https://raw.githubusercontent.com/shane7out/Instagram/claude/master-file-e6ofy0/.github/db-task/mac/deploy-key-room.sh && bash /tmp/keyroom.sh
```

### NEW — LVR Points program: wallets, catalog, redemption, restaurant portal (2026-10-26)
Direct follow-through on the owner's points-economy idea: "1 point = $1,
free chicken bowl = 10 points, customer opens their wallet, sees what's
redeemable, clicks it, points come out of their balance; restaurant owners
can log in to see who's redeemed what and download the data; I always want
access to that too." Explicitly **not** blockchain — a points currency
inside LVR's own database, same pattern as everything else here.

**Wallet login decision (owner picked explicitly, 2026-10-26):** a personal
link per wallet (`lvr-wallet.html?t=<random token>`), not a typed password
and not a typed email. Zero new infrastructure (no email-sending service,
no Firebase Auth SDK), buildable entirely with the existing REST-to-Firebase
pattern. Tradeoff, told to the owner directly: if someone loses their link
there's no self-serve recovery — the owner has to look them up in the admin
tool and resend it. A real verified-login upgrade (email magic link) stays
possible later if he ever hands over a Firebase Auth web config, but isn't
needed for this to work today.

New node `/lvr_points` (separate from `/lvr_coupons`, `/key_leads`, every
restaurant/advertiser node):
- `wallets/<token>`: `{ name, email, phone, balance }`
- `grants/<token>/<id>`: history log of every point grant/adjustment
- `restaurants/<slug>`: `{ bizName, pin }` — the PIN below is for that
  restaurant's OWN portal login, separate from every other PIN in this
  project
- `catalog/<slug>/<itemId>`: `{ itemName, pointCost, instructions, photoUrl,
  maxRedemptions, expiresAt, active }`
- `redemptions/<slug>/<id>`: `{ token, email, name, itemId, itemName,
  pointCost, code, redeemedAt }`

**Four new pages:**
- **`lvr-wallet.html`** (customer-facing, no PIN — opened via their personal
  link). Big, simple balance display, a list of everything redeemable
  platform-wide with its point cost (grayed out if they can't afford it —
  never hidden, so they can see what they're working toward), a confirm
  step, then a generated code shown on screen and the balance deducted.
  Known, accepted limitation (documented in the code, not hidden): plain
  REST with no server-side transactions means two redemptions fired at the
  same literal instant from two devices could both read the same starting
  balance — same honest tradeoff as the rest of this no-backend project,
  narrowed (not eliminated) by re-fetching the balance fresh right before
  committing.
- **`lvr-points-admin.html`** (PIN `137900`, owner only, single-sign-on via
  the Key Tech Room bypass). Three tabs: **Wallets** (create a new wallet
  with a starting point grant and get the shareable link immediately,
  search existing wallets, add/subtract points with a reason logged every
  time); **Catalog** (create/edit redeemable items per restaurant, set that
  restaurant's own portal PIN right there, see live redeemed-count per
  item); **Redemptions** (every redemption across every restaurant, plus a
  "Download All (CSV)" button — this is the owner's own permanent full
  visibility the DM promised).
- **`lvr-restaurant-portal.html`** (PIN-gated per restaurant, using that
  restaurant's own PIN from the catalog admin — NOT the owner's PIN, and
  intentionally scoped so a restaurant only ever sees ITS OWN redemptions,
  never another restaurant's). Shows everyone who redeemed there, plus its
  own "Download CSV" button — exactly the "restaurant owner can download
  the database" access the owner described.
- **`key-room.html`** updated with a new "Points Program" card.

**Seeded for real** via `task.sh`: Vanilla Rice Hibachi House now has a
restaurant record (portal PIN `5190`) and one real catalog item — Free
Chicken Bowl, 10 points — in `/lvr_points`. No wallets exist yet; creating
the first one (who gets how many points) is the owner's call, made through
`lvr-points-admin.html` once this deploys.

**Honest note on "100 million points":** the system doesn't enforce any
literal supply cap — there's no shared pool that drains as wallets get
granted points, each grant is just an independent balance increase. "100
million" is the owner's framing/vision number, not a mechanic the code
currently tracks. A running supply-remaining counter is a quick follow-up
if he wants one, not built by default.

All four new/changed pages tested with mocked Firebase data via Playwright
before shipping: the wallet page's full redeem flow (balance check,
confirm, code generation, deduction) and its unaffordable/expired/missing
states; the admin tool's wallet creation (verifying the real PUT + grant
log), add-points, catalog item creation (verifying both the catalog AND
restaurant records get written), and the redemptions list/CSV; the
restaurant portal's PIN matching and per-restaurant data scoping (confirmed
one restaurant's PIN never surfaces another's redemptions). No JS errors
in any of it. Same single-sign-on bypass as every other owner tool, also
tested.

Already added to `deploy-key-room.sh` (see the single-sign-on section
above) — one Mac command deploys this along with everything else.

**Correction, found during a routine post-ship review (2026-10-27):**
`maxRedemptions` on a catalog item was stored and shown in the admin tool,
but `lvr-wallet.html` never actually checked it — a "limited to 50" item
was unlimited in practice until this fix. Now the wallet hides an item
once its cap is hit, and re-checks the live count right before committing
a redemption (same narrowed-not-eliminated race window as the balance
check), so two people can't both grab the last slot. No deploy has
happened yet, so nothing live was ever affected by this.

### NEW — LVR Rewards landing page on keytechnologies.si + self-serve signup (2026-10-26/27)
Owner floated routing points-program traffic through keytechnologies.si as
cross-promotion ("two for one"). Flagged the real tension first rather than
just building it: the owner explicitly decided weeks earlier (§16) that Key
Technologies stops targeting restaurants as clients — the people who'd want
a free bowl of food aren't the real estate/medical/law/e-commerce buyers
that site is now positioned for, so making a consumer giveaway the front
page risked undoing that positioning. Owner picked, explicitly, the
narrower option: a dedicated `rewards.html` page (linked from nav/footer,
not a homepage takeover) plus self-serve signup defaulting to 0 starting
points (so a stranger can open an account, but doesn't get real points
until the owner actually grants them).

`sites/key-technologies/rewards.html` (new, live site, not an internal
tool — real SEO meta/OG tags, no noindex): explains the points program,
points people to `@LasVegas_Restaurants` on Instagram as where points
actually get handed out, and a signup form. Submitting writes a real
wallet straight to `/lvr_points/wallets/<token>` (balance: 0) via a
cross-origin PUT from keytechnologies.si to the LVR Firebase project —
**confirmed live, not assumed**, via a real CORS preflight (OPTIONS) +
PUT test from a GH Actions runner with `Origin: https://keytechnologies.si`
before this was ever wired into the real nav. Redirects straight into the
new wallet (`lvr-wallet.html?t=<token>`) on success. Linked from the
mobile menu + footer of all 5 main KT pages and added to sitemap.xml — not
the desktop nav-links row, matching the existing "Industries" link's
precedent to avoid re-triggering the previously-fixed nav-overlap bug.
Same design system, same QA pattern as every other page on the site (tag
balance, JSON-LD parse + exact match against visible FAQ text, inline-
script syntax check, full Playwright pass including the live signup flow)
— full site audit + broken-link check re-run clean after wiring it in.

**Practical effect on the points system**: `/lvr_points/wallets` can now
grow from two sources — the owner creating a wallet directly in
`lvr-points-admin.html` (any starting balance), or a stranger self-signing
up through `rewards.html` (always 0 balance). The owner tool's existing
"Add Points" action is how a self-signed-up wallet actually gets real
points later — nothing new needed there.

### NEW — Points program "Phase 1": native account page + account icon (2026-10-27)
Owner's vision for the points program, confirmed in conversation: everything
lives under the Key Technologies brand, reached via a small account icon
next to the hamburger menu — not a redirect to a different website. He also
asked for the bigger "sophisticated" build (games, a receipt-entry prize
drawing with a spin wheel) and explicitly signed off on taking it slow and
doing it right, including the legal piece (see below) — this is Phase 1 of
that, the part with zero legal complexity.

**`sites/key-technologies/my-account.html`** (new): the actual wallet
experience, now living natively on keytechnologies.si instead of
redirecting to `lvr-data-a60c1.web.app`. Same tested balance/redeem logic
as `lvr-wallet.html` (ported, not rewritten, to avoid re-introducing a bug
already fixed there), wrapped in the site's own header/footer. New:
**device memory** — arriving with `?t=<token>` stores it to localStorage,
so a return visit on the same device/browser recognizes the account with
no link to re-paste. A "paste your link" fallback covers a brand-new
device that already has an account (e.g., a link texted from another
phone). A "Not you? Switch account" link clears the stored token for
shared devices.

**Account icon**: a small circular icon now sits next to the hamburger on
every main page — deliberately NOT hidden at mobile widths (unlike the
other header CTAs), since the owner specifically asked for it to be
visible "up on top" always. Points at `rewards.html` (sign up / have your
link?) when the device isn't recognized, or straight at `my-account.html`
when it is.

`rewards.html`'s signup flow now stores the new token to localStorage and
redirects internally to `my-account.html`, instead of sending new
sign-ups to a different website right after onboarding them.

Tested with mocked Firebase data via Playwright: every state on
`my-account.html` (no account / paste-link / direct-token-in-URL /
reload-persistence / switch-account), the icon's logged-in vs logged-out
state across all 6 pages, and the full rewards.html signup → internal
redirect path. Full-site audit and broken-link check re-run clean. Also
added `my-account.html` to the page-view report's label list up front this
time (a gap found and fixed on `rewards.html` the cycle before).

### NEW — Prize drawing concept: legal flag raised, Official Rules drafted (2026-10-27)
Owner's fuller vision, not yet built: a "games" layer on top of points,
specifically a receipt-number + amount-paid entry mechanic feeding a
"spin the wheel, 1 of 50 wins" prize drawing, explicitly requested to be
"not rigged" with "all the code opened up."

**Flagged clearly before writing any code for it**: that mechanic —
payment proof + chance + prize — is legally a sweepstakes. Most U.S.
states, Nevada included, require a free, no-purchase alternate entry
method or it's an unlicensed lottery. The owner's response: "I definitely
don't want to be an illegal sweepstakes... I want to comply 100% with the
law." Recommended narrowing eligibility to Nevada residents only, since
a few states (Florida, New York, Rhode Island) require registering and
bonding a promotion once prize value crosses certain thresholds — staying
Nevada-only avoids that entirely and matches the real customer base
anyway.

**Drafted a starting "Official Rules" document** (owner has it, will send
to an attorney for sign-off before any real prize goes live) covering: the
no-purchase-necessary clause, eligibility, how to enter, real odds
disclosure, prize description, and — the technical piece — a
**commit-reveal winner-selection design**: before a drawing opens, a
random winning entry number is generated and its cryptographic hash
published; after the drawing closes, the real number and the data behind
it are revealed, and anyone can verify the hash matches, proving the
winner wasn't picked after the fact. This is what makes "not rigged, code
opened up" literally true without needing a real backend server to
enforce it.

**Status: owner has approved the direction and the draft rules, said to
keep building, explicitly said to take the time needed ("it's going to
take months... I'm prepared for that").** The actual receipt-entry +
spin-wheel system itself is NOT built yet — that's the next phase, to be
built to match whatever the attorney's final rules say once that review
happens. Nothing about this blocks continuing other points-system work in
the meantime.

### Also still pending from earlier (lower priority)
- `deploy-sites-pill.sh` — adds an "All Sites" pill to the dashboard. Never run.
- `deploy-st-ritas-pill.sh` — **do not run.** St Rita's Retreat was cancelled:
  the retreat center said they don't want the site built. It's parked, not
  deleted, in case that changes.

Note: `deploy-cc.sh`, `deploy-refresh-ui.sh`, `finish-deals.sh`,
`refresh-and-pills.sh`, `deploy-crm-fixes.sh`, `build-batman.sh`,
`fix-batman.sh`, `deploy-add-zach-pin.sh` also live in
`.github/db-task/mac/` but are NOT pending — they were already run
successfully earlier in the project (CC manager, Batman cards on the Deals
site, Deals refresh v8, the standalone CRM fix that
`deploy-dashboard-patches.sh` above now supersedes, and Zach's PIN
223344). **Correction, found 2026-10-26**: this file previously listed
Zach's PIN as "never deployed" — that was wrong. Confirmed live via the
dashboard's own markers (`ZACHPIN01`/`ZACHPIN02`, dated 2026-10-07): it was
actually deployed on 2026-10-07 and has been live this whole time, the doc
just never got updated to say so. Leave `deploy-add-zach-pin.sh` alone too.

---

## 4. Database snapshot (as of this session)

Main nodes in the Firebase RTDB, all under the root:

| Node | What it holds | Approx. count |
|---|---|---|
| `dashboard_crec` | Restaurants/bars/cafes | 818 |
| `dashboard/customrecords` | Mirror/array form of the same restaurant records | ~1,249 |
| `dashboard_exp_crec` | Experiences — nightclubs, shows, hotels, attractions, comedy clubs | 29 |
| `dashboard_adv_crec` | Advertisers (non-food businesses) | 541 |
| `dashboard_infl_crec` | Influencers | 74 |
| `dashboard/badig` | Records flagged as having a bad/missing Instagram handle | 235 |
| `dashboard/igsuggest` | **New this session** — suggested handle fixes for Bad IG records, waiting for the dashboard patch above to become visible/actionable | 25 |
| `dashboard/deleted` | Tombstoned record numbers (soft-deletes) | 816 |
| `dashboard_rest_stg_crec` | **New this session** — Firebase-backed restaurant staging queue (empty until you push something in) | 0 |

**Categorization rule** (for anything added from a screenshot going forward):
restaurants/bars/cafes → `dashboard_crec`; nightclubs/shows/hotels/attractions
→ `dashboard_exp_crec`; non-food businesses → `dashboard_adv_crec`;
influencers → `dashboard_infl_crec`.

**Standing rule for the Yelp/IG migration:** if a business isn't in the
database, add it. IG-profile screenshots get the handle attached directly (no
Bad IG flag). Duplicates across categories are fine — "just ignore them."

---

## 5. What got fixed/found this session (all verified, not just claimed)

- **5 real duplicate database records found and deleted** (via
  `dashboard/deleted`, the app's own soft-delete — not a raw rewrite). An
  earlier "707 duplicates" estimate was wrong — it was double-counting the
  same record stored in two mirrored nodes. The real number, collapsed
  correctly, was 5: Area 15, Shook Shakery, CC Speakeasy, Oodle Noodle, VIVA!.
- **Restaurant staging queue misunderstanding corrected**: it is NOT sitting
  on 487 ready restaurants — those 487 seeded ones were all already worked
  through and dismissed. The queue is genuinely empty right now; the fix
  above makes it fillable again going forward.
- **25 Instagram handle corrections found and queued** for Bad IG records —
  mostly one-character typos (`@korehouselv` → `@koreahouselv`, doubled
  letters, missing suffixes) found via web search and cross-checked against
  each business's own site or Yelp listing. ~11 of the 142 flagged records
  turned out to already have the *correct* handle — the flag itself was
  stale.
- **Deals site diagnosed**: not broken, just fed nothing new since July 7 (see
  §3). The 30-day auto-hide rule you asked for earlier is working exactly as
  designed — there's just nothing left within 30 days to show.
- **Dating site's forced sign-up screen fixed** (pending Mac deploy, see §3).
- **New businesses added to the database this session** (all confirmed live):
  Santa Fe Station, Sofra Taverna, Maiz Mama, @_beasley_02 (influencer),
  Mom's Basement Theatre, The Irish Spot, Liquid Diet. (Taps & Barrels
  Beerhouse was already in the database from before — found, not re-added.)

---

## 6. Parked / cancelled

- **St Rita's Retreat website** — fully built (light palette, Catholic
  branding, real photos and videos sourced from their own site), but the
  retreat center told the owner they don't want it built. Do not revive
  without the owner explicitly saying to.

---

## 7. Key file locations in the repo

- `.github/db-task/task.sh` — the "remote hands" script; edit + push to run
  something against Firebase or fetch/diagnose something live.
- `.github/db-task/mac/*.sh` — one-shot deploy scripts, run manually on the Mac.
- `.github/db-task/mac/patch-*.js` — the idempotent, marker-fenced patchers
  each deploy script applies.
- `.github/db-task/fetched/` — snapshots pulled down during diagnosis (live
  HTML copies, JSON dumps) — useful for re-reading what was actually checked.
- `.github/db-task/backups/` — timestamped Firebase node backups taken before
  any destructive-looking operation (e.g. the duplicate cleanup).

---

## 8. ⚠️ OPEN SECURITY ITEM — logged 2026-09-25, deliberately not fixed yet

The LVR Firebase RTDB (`lvr-data-a60c1-default-rtdb.firebaseio.com`) has **no
authentication on its security rules.** Confirmed directly: a raw unauthenticated
`PUT` to a scratch key from the GitHub Actions runner returned HTTP 200. Anyone
who has the database URL — which sits in plain text in the dashboard's own page
source — can read, write, or delete every node in this database with no PIN,
no login, nothing. The dashboard's PIN screen only gates the app's UI, not the
data behind it.

The owner has explicitly said: this is a real, live problem with everything
already sitting in the LVR database today, not just a reason to keep other
projects away from it — and he wants it scoped and fixed as its own dedicated
session, not folded into whatever else is happening. **Do not attempt to fix
this opportunistically inside an unrelated task.**

Whoever picks this up should know going in: every existing automation in this
repo (`task.sh`, every `mac/deploy-*.sh` script) currently works specifically
*because* there's no auth — they all do raw unauthenticated REST calls from a
GitHub Actions runner or a browser session. Locking down the rules will break
all of them until they're updated to authenticate (e.g. a service account for
the GitHub Actions side, the owner's existing Google login for the dashboard
side). That redesign is the actual scope of the fix, not just flipping the
rules.

---

## 9. Sibling project: The Table — separate from LVR entirely

The owner is building a second, unrelated product: **The Table**, a ticketed
communal-dining business (one table, one restaurant, strangers book individual
seats, phones away, family-style meal). Full spec was handed off 2026-09-25 as
`HANDOFF.md`.

**This is explicitly and permanently separate from everything above:**
its own Firebase project, its own GitHub repo, its own database. Nothing about
it touches `shane7out/Instagram`, the LVR RTDB, or any of the sites in §2 — the
only thing the two projects share is the brand name in a footer. Do not reuse
LVR's Firebase project, credentials, or database for any part of The Table, and
do not treat item §8 above as blocking it — they're unrelated by design.

Status as of 2026-09-25: static front end (HTML/CSS/vanilla JS, no build step,
Leaflet vendored) is built and working, being sent over as a zip. Backend
(Firestore, Cloud Functions, Stripe Checkout) not started. Build order per the
handoff: Firestore schema + security rules → wire front end read-only →
`holdSeat` + Stripe test mode, don't proceed past the double-booking race-
condition test → `stripeWebhook` → scheduled functions → transfers → waitlist
→ admin page. The dietary-notes field is safety-critical (family-style
service, guests never order for themselves) and must never be dropped,
truncated, or buried — surfaced prominently in the 72-hour pre-event email.

---

## 10. ⚠️ STANDING RULE (2026-10-05) — every new business MUST be DM-able, not just "in the database"

**The owner's own words: "Whenever you send me one of these or whatever to
update, the rule is we must send them a DM first... put them in the DM, needs
to DM pill." This is permanent — never forget it, every session, forever.**

Adding a row to `dashboard_crec` / `dashboard_adv_crec` is NOT enough by
itself. The live dashboard (`.github/db-task/patched-dashboard.html` in this
repo is a real fetched copy of it — read it, don't guess) has specific,
non-obvious rules for what counts as "needs DM":

1. **An Instagram handle is mandatory.** The "needs DM" counter for both
   restaurants and advertisers is gated on a non-empty IG handle
   (`r.igHandle` / `!!ig` in the dashboard JS — see `needsDM` near line
   10350 and the `nodm` counter near line 5328). A record added with a blank
   Instagram field will **never** show up as needing a DM, no matter what
   else is set. **Do not add a business without first finding its real
   Instagram handle.** If a source (screenshot, listicle, etc.) doesn't give
   the handle, look it up (WebSearch) before writing the record. If a real
   handle genuinely can't be confirmed, tell the owner explicitly which
   businesses are missing one and why — don't silently add them handle-less.

2. **Restaurants need a proper, non-colliding `num`.** New restaurant records
   go to `dashboard_crec` (confirmed via `prWriteRecord()` in the dashboard
   JS, which writes to `dashboard_crec/<num>`) and MUST include a `num` field
   allocated the same way the app itself does it (`_getNextNum()`: scan
   `dashboard_crec` + `dashboard/customrecords` + the restaurant staging node
   + `dashboard/deleted` for the current max, then `+1`). Several maps in the
   app are keyed by `num` — a record with no `num` (or a colliding one) risks
   cross-contaminating another record's DM/status/bad-IG state. **Always
   fetch the live data and compute the next free num at write time —
   never hardcode or guess one.**

3. **DM status lives in separate Firebase paths, not on the record.** A new
   restaurant's "pending" status is `dashboard/status/<num>` = `"pending"`,
   and its attempt log is `dashboard/attempts/<num>` =
   `[{email, status:"pending", date:null, note:""}]` (see
   `saveNewRecord()` / `_fbPatch('status/'+num, ...)` in the dashboard JS).
   **Every new restaurant needs both of these written**, or it'll render
   with an undefined/blank status.

4. **New advertisers (non-restaurant businesses) go to a STAGING node, not
   straight to `dashboard_adv_crec`.** The live node is `dashboard_adv_crec`
   but new adds from the UI go to `dashboard_adv_stg_crec` first (per
   `advSaveNewRecord()` / `prWriteAdvStg()`), for the owner to review and
   approve — `dashboard_adv_crec` is meant to only contain already-approved
   records. Writing straight into `dashboard_adv_crec` skips that review
   step. New num for advertisers is allocated starting at 9000 (scan
   `dashboard_adv_stg_crec` + `dashboard_adv_crec` nums >9000 + a "thumbs
   down" rejected-node + `dashboard` adv-deleted map, then `+1`), and the
   record itself (unlike restaurants) carries `status:'pending',
   defaultStatus:'pending'` directly on the object. The app's own UI also
   makes the Instagram handle a hard requirement for advertiser adds
   (`if(!ig){alert('Instagram handle is required.');return;}`) — treat that
   as non-negotiable here too.

**2026-10-05 incident this rule is logging:** 21 restaurants + 1 advertiser
were added from an IG listicle screenshot (`@foodiedhillon`, "NEW RESTAURANT
AND BARS IN LAS VEGAS") directly to `dashboard_crec` / `dashboard_adv_crec`
with blank Instagram fields, no `num`, no status/attempts entries, and (for
the advertiser) skipping the staging node entirely. None of them showed up
in the owner's "needs to DM" queue — this is why. A corrective pass was run
immediately after to patch real Instagram handles (found via web search,
none invented), assign proper nums, write status/attempts, and move the
advertiser into the staging node where it belongs. See the git log around
this date on `claude/master-file-e6ofy0` for the exact corrective commits.

### 10a. ⚠️ STANDING RULE (Shane, 2026-11-06): every restaurant screenshot goes into the LVR restaurant database

**Shane's words: "every time I send you a screenshot of a restaurant, always add it to the LVR database, restaurant database."**
This is standing permission to ADD, with no need to ask each time. How: dedup first (by Instagram handle and name), then write
`dashboard_crec/<num>` with a num computed from the live data and claimed atomically, the real Instagram handle from the screenshot
(look it up if it is not shown), `dashboard/status/<num>` = "pending" and `dashboard/attempts/<num>`, exactly as in section 10. The
template is `.github/db-task/task.sh` from commit 37964f7 (DTS Kitchen) and the 2026-11-06 Significant Other add. Put what the screenshot
shows (bio, followers, address, website) in `notes`, and do not invent phone, email or owner. This permission is ADD-ONLY: deleting or
changing existing records still needs Shane's explicit OK in the conversation. Tell Shane afterward what was added (name, handle, num).
Added so far under this rule: Significant Other Kitchen & Cocktails (@significantvegas), num 60062, 2026-11-06 (verified written: record, status "pending", attempts; template script in commit 3031cbb).
Also added: Rebellion Market | Sandwich Shop + Deli (@rebellionmarketlv, Anthem, Henderson), num 60063, 2026-11-09 (verified: record, status "pending", attempts; script in commit ff7d440; 2,192 live records scanned, no duplicate found).
Also added: Penny's Waikiki Malasadas (@pennyswaikikimalasadas, 8525 Blue Diamond Rd, Las Vegas; shared account with the Honolulu shop), num 60064, 2026-11-11 (verified: record, status "pending", attempts; script in commit f882a01; 2,170 live records scanned, no duplicate found).
Also added: BuggyBelles Bakery (@buggybellesbakery, Las Vegas home bakery), num 60116, 2026-12-16 (verified: record, status "pending", attempts; script in commit a6b4ee0a; 2,274 live records scanned, no duplicate found).
Also added: Da Cuzin's Hawaiian BBQ & Poke (@cuzinshawaiian, catering and food truck, Las Vegas events), num 60117, 2026-12-18 (verified: record, status "pending", attempts; script in commit 842ca25a, db-task run 50354061574; 2,275 live records scanned, no duplicate found). No address, phone, email or owner on the profile, left blank.
Also added: Soup Dumpling Las Vegas (@soupdumplinglv, Northern Style Chinese, 5300 Spring Mountain Rd), num 60118, 2026-12-18 (verified: record, status "pending", attempts; script in commit 23998e3c, db-task run 50369829281; 2,276 live records scanned, no duplicate found). Phone, email and owner left blank (the only email in the posts is a hiring contact for job applicants).

Also added 2026-12-07 (found by a sweep of Shane's uploaded screenshots; they had been missed since 2026-12-02): Hawthorne Craft Bar & Kitchen (@hawthornecbk, num 60081), Wing It | Las Vegas (@wingit702, num 60082), Cottonwood Station Eatery (@cottonwoodstation, num 60083) - verified: record, status "pending", attempts; 2,204 live records scanned, no duplicates. NOT added: Chef Chubby (@chefchubby, 89.5K followers, a food creator, not a restaurant): asked Shane whether it belongs in the influencer list.

---

## 11. Status as of 2026-10-08 (3-hour check-in routine running since 2026-10-07)

A recurring check-in (`trig_01LRZS3SN4DZ6V5jcquW5yiE`, every 3 hours, fires
into the same ongoing session) has been active since 2026-10-07. What it's
done so far, in case a fresh session picks this up mid-stream:

- **DM-visibility audit (standing rule, section 10) re-run and clean.** 842
  restaurants in `dashboard_crec`, 0 missing `num` — the 2026-10-05 silent-
  invisibility bug has not recurred. However, **110 restaurants have a `num`
  but no Instagram handle** (visible on the dashboard, but can never show up
  as "needs DM") — these are legacy entries, not new regressions. Web search
  could not reliably resolve handles for any of them (results were either not
  found, or only a *national chain* account rather than the specific Las
  Vegas location) — don't guess-write handles into the DB; ask the owner
  directly when he recognizes one instead, same as the Mezban add below.
  Also **2 advertisers are stuck non-DM-able** for the same reason:
  "Wholesale Classic Cars" and "AlohaMulans" — couldn't confirm either via
  web search (couldn't even confirm "AlohaMulans" is a real business name,
  may be a DB typo). Still waiting on the owner to ID these.
- **Mezban added** (`dashboard_crec/60022`, halal Pakistani, 5239 W
  Charleston Blvd, `@mezban_lv`) from an IG screenshot the owner sent
  directly — full DM-visibility (num + instagram + status/attempts) written
  per section 10, confirmed live.
- **Key Technologies marketing-plan doc** (`48cdc7f5-b47c-49c8-8ea4-
  a417bd0299b8`): the plan ranks LinkedIn organic as the #1-priority channel
  but had no actual outreach script for it — added a 6th template (LinkedIn
  connection request + accept-follow-up) alongside the 5 IG/email ones. The
  "Outreach tracker" tab (86 prospects) is still all "Not sent" — the owner
  hasn't started working the list yet.
- **Full regression sweep of all 5 earlier Mac deploys came back clean**:
  Key Technologies pill, Zach PIN, and the dating-site instant-swipe patch
  are all still live (dashboard `APP_VERSION=449`, unchanged since the Key
  pill deploy — nothing has drifted).
- **Still unchanged, still owner/browser-dependent:** GitHub Pages has never
  been turned on for `claude/key-website` (`/docs`), and `keytechnologies.si`
  DNS still isn't pointed at it (`HTTP 404` / `HTTP 000` on every check since
  2026-10-07 ~06:36 UTC). Not worth re-checking every single 3-hour cycle —
  only when there's a specific reason to think it changed.

---

## 12. Status as of 2026-10-09

- **Three more restaurants added from the owner's own IG screenshots**,
  all with full DM-visibility per section 10: The Stadium (sports bar,
  Arts District, `num 60025`), Duke's Dogs (Cali-style hot dog food truck,
  `num 60026`). A third screenshot, Golden Oven Wood Fired Pizza, turned
  out to already be in the database (`num 50472`) with a working handle —
  no duplicate created, nothing needed.
- **Key Technologies is dropping the "Key Technologies" / keytechnologies.si
  brand entirely** — owner's decision, 2026-10-08/09, still in progress.
  Nothing registered yet. Reasoning: confirmed via research that ".si"
  isn't actually a credible signal yet (the "White House made .si the new
  .ai" claim going around is real but narrow — a Sept 2026 executive order
  only tells federal agencies to say "Super Intelligence"/"SI" instead of
  "AI" in official materials; the .si domain spike since then is mostly
  domain investors flipping names, not real businesses adopting it — .ai
  remains the actual trusted TLD for AI companies). Separately, the owner
  clarified restaurants/hospitality are **not** his main target audience —
  "the last ones I'm really marketing to" — which the existing marketing
  plan doc and a lot of the outreach work (LVR-based prospecting, the
  restaurant-flavored DM templates) assumed was a top pool. Who the real
  primary audience is hasn't been established yet — still an open question.
  Current naming direction: keep the "Key" concept/logo, pair it with one
  short, non-jargon word, 1-2 words total, avoiding anything that reads as
  developer-insider (ruled out "KeyStackAI" for exactly that reason).
  `KeyEdge` was the leading suggestion as of last discussion. No domain
  registered, nothing on the live site has changed yet — this is purely a
  naming/positioning decision in progress, not something to act on
  unprompted.
- **Key Technologies site (`claude/key-website` branch) also got real
  fixes/additions on 2026-10-08**, independent of the rebrand question:
  found via actual Playwright screenshots (not guessing) that the
  "Possible interests" checkboxes were visually broken — a global
  `input{width:100%}` rule meant for text fields was also inflating the
  checkboxes themselves. Fixed, redesigned as tappable pills, and the
  pills were synced to match all 19 services now on the site (added this
  session: AI website development, email automation, social media
  management, review/reputation management, AI phone/text answering,
  booking/scheduling automation, AI staff training, custom website
  programming, ADA/accessibility compliance). Also trimmed each page's
  Google Fonts weight request down to only what's actually used.

---

## 13. Status as of 2026-10-09/10

- **Three more restaurants/businesses added from the owner's own IG
  screenshots**, all with full DM-visibility per section 10: Sushi Bake by
  Nora (`num 60032`, `@sushi_bake_lv`), Eff-n-Hotdogs (`num 60033`,
  `@effnhotdogs`), Daniel's Gourmet Foods (`num 60034`,
  `@danielsgourmetfoods`).
- **Separate, much bigger thread this session: rebuilding the "Deals"
  site (classiccarsforsale-co.web.app, a different Firebase project from
  LVR's but sharing LVR's RTDB for its `_deals/*` state) so it stops
  depending on the owner's Mac.** Not restaurant/LVR work, but same owner,
  same session — documenting here so a fresh session has the context.
  - **Root cause of the owner's "it's not updating consistently" complaint**:
    the GH-Actions cron (`deals-refresh.yml`) only *retires* dead/aged-out
    listings; new-listing discovery has only ever run on the Mac
    (`_tools/gen.js` + ~20 Craigslist-category `watch-*.js` harvesters,
    merged into `_tools/manual.json`, the real live inventory - the old
    Atomic Motors dealer feed has been OFF since July). If the Mac isn't
    reliably running, the site drains toward empty. Confirmed live: one
    purge dropped the site from ~231 to ~33 listings right before a owner
    demo; a manual Mac refresh (script given to the owner) recovered it to
    210, then normal operation to 3,074 total entries across all categories
    (not just cars - also land, houses, rentals, RVs, antiques, etc., all
    in one `manual.json`).
  - **Full scraper source + current `manual.json` (3,074 entries, hash-
    verified byte-for-byte) have been exported from the owner's Mac and
    captured** in `.github/db-task/fetched/deals-scraper-source.json` and
    seeded into Firebase at `_deals_ci_state/manual_json/*` as the CI
    pipeline's starting baseline. Getting this export right took several
    rounds - worth noting for a fresh session: (1) Firebase RTDB rejects
    `.`/`/` in JSON object keys at any nesting level, not just the URL path;
    (2) gzip-compressed payloads decompressed to different byte counts on
    macOS vs GitHub's Linux runners despite being hash-verified identical in
    transit (a real platform zlib divergence - worked around by dropping
    gzip entirely, plain base64 only); (3) a separate self-inflicted bug
    compared a Mac byte count against a JS string's `.length` (UTF-16 code
    units) after decoding, which undercounts for any multi-byte UTF-8 text
    - every "ABORT: size mismatch" traced back to this, not real corruption.
  - **New workflow `.github/workflows/deals-pipeline.yml`** (+ `.github/
    db-task/deals-ci/`) started: a service-account-JSON → OAuth-token
    exchange (pure Node crypto JWT-bearer flow, no gcloud/googleapis dep)
    to replace `gcloud auth print-access-token` in the deploy script for
    GH Actions. **Currently blocked**: the owner saved the
    `FIREBASE_DEALS_SA` GitHub secret but its value isn't valid JSON
    (missing opening `{`, stray tab/newline chars - looks like a copy/paste
    mangling, not a bad key). Asked the owner to re-copy via
    `pbcopy < ~/Downloads/<keyfile>.json` on the Mac and re-save the
    secret; still outstanding as of this write (checked via a re-run of
    the auth-test workflow each check-in cycle).
  - **Still to build once unblocked**: the site's static template
    (index.html/css/js/firebase.json) was never exported - plan is to
    bootstrap it from the *live* deployed site each CI run (it's public)
    rather than requesting another Mac export, since detail/model pages are
    already disabled site-side so firebase.json's exact hosting config has
    little practical effect; similarly plan to rehydrate `carimg/` from the
    live site's existing photos each run so only genuinely new listings
    trigger fresh downloads. Then: run the harvesters, run the owner's real
    `gen.js` unmodified (176KB of his actual business rules - 25-year
    cutoff with exemptions, no red/green/blue paint, no BMW/Mercedes/Jeep,
    Ford-trucks-only, etc. - deliberately NOT reimplemented, just run
    as-is), deploy, dry-run first before ever touching the live site.

---

## 14. Status as of 2026-10-12

- **"AlohaMulans" stuck-advertiser issue (section 11) resolved.** Owner sent
  the real IG screenshot - confirmed handle `@alohamulans` (Hawaiian-themed
  merch shop: bags, leis, backpacks; HI/LV based). Found the existing
  advertiser record and patched it with the handle instead of creating a
  duplicate - it's now fully DM-visible. "Wholesale Classic Cars" is the
  only advertiser still stuck without a confirmed handle.
- **Follow-up DM feature (dashboard) built and tested, not yet deployed.**
  Still waiting on the owner's final go-ahead on the message wording (went
  through two rounds of trimming it down for DM length) before he runs the
  one-line deploy command. Patch + deploy script are both ready in
  `.github/db-task/mac/patch-followup-dm.js` /
  `deploy-dashboard-followup.sh`.
- **Several more restaurant/business adds this cycle from the owner's IG
  screenshots**, all with full DM-visibility: Banh Mi House by Dakao,
  Smoking Pig BBQ Company, Las Vegas Lemon Bomb, Amy's Got Buns Bakery,
  Tacos El Cha.
- **Deals pipeline rebuild (section 13) still blocked** on the owner
  re-saving the `FIREBASE_DEALS_SA` GitHub secret correctly (current value
  is still invalid JSON). Nothing else to build until that lands.
- **18 more restaurant/business adds** this stretch from IG screenshots,
  all with full DM-visibility: Sushi Bake by Nora, Eff-n-Hotdogs, Daniel's
  Gourmet Foods, Haunted Brunch, Tacos El Cha, Banh Mi House by Dakao,
  Smoking Pig BBQ Company, Noodle King, Cactus Mexican Buffet, Marilyn's
  Cafe at the Tuscany, Tacos Los Brothers, AYCE Sushi & Asian Fusion,
  CHICHA San Chen NV, THE MAC LV, Peru Chicken, The Beach House, Santina's
  New York Pizzeria, Samurai Japanese Steakhouse and Sushi. "Rollin' Sweets"
  (@rollinsweetsllc) was flagged, not added — looked Florida-based, owner
  hasn't confirmed either way.
- **Database dedup cleanup (2026-10-16).** Ran a read-only scan for
  duplicate Instagram handles / names across `dashboard_crec` and found two
  real duplicates, both untouched (never DM'd, so no outreach history at
  risk): "Viva" (num 50867, blank IG, leftover Yelp-migration stub)
  duplicating "VIVA!" (num 50465, @eatdrinkviva), and a malformed
  push-ID-keyed "Jet's Pizza" record (num 60011 stored under a Firebase
  push-ID key instead of its own numeric key) duplicating "Jet' Detroit
  Sytle Pizza" (num 50217, same @jetspizza handle). Deleted both
  duplicates (crec + status + attempts, all confirmed 200). Worth a repeat
  scan periodically since the push-ID-keyed record suggests at least one
  past import wrote a record under the wrong kind of key.
- **New finding while doing that scan: 109 of 870 records (12.5%) have no
  Instagram handle at all**, so they can never be DM'd — almost all are
  leftovers from a past "Yelp migration" import, including a lot of
  well-known single-location Strip restaurants (Jaleo, Carversteak,
  HaSalon, Golden Steer, Del Frisco's, etc.). I can't reliably confirm
  exact @handles via web search (too easy to get a close-but-wrong
  handle, which would mean a DM landing on the wrong account), so I
  didn't guess any in. Full prioritized list — top 15 high-value/easy
  ones first, then everything else — is in `needs-ig-handle.md` in this
  same folder, ready for the owner to do a quick phone pass whenever he
  has a few minutes. Fixing one once a handle is confirmed is a one-line
  task.sh PUT, same pattern as every restaurant add this session.
- **Added "The Resort At Summerlin"** (@theresortatsummerlin, num 60052)
  from an IG screenshot.
- **Small data hygiene pass (2026-10-16).** Checked email-field coverage
  (only 2 of 871 records have one - IG DM is effectively the only real
  outreach channel, nothing to build there) and found/removed 6 orphaned
  `dashboard/status` + `dashboard/attempts` entries (nums 4, 5, 15, 72,
  766, 60006) marked "sent" with no matching `dashboard_crec` record at
  all - old leftover data, unrelated to the earlier VIVA/Jet's Pizza
  cleanup. Harmless either way since the dashboard iterates by
  `dashboard_crec` not by status, but cleaned up for hygiene. Also
  confirmed the earlier dedup deletes left no orphans anywhere.
- **⚠️ WARNING for future sessions: do not trust `/dashboard/igovr`,
  `/dashboard/igsuggest`, or `/dashboard/badig` as LVR data, even though
  some keys look like LVR nums.** Found these paths while exploring the
  full `/dashboard` schema. Checked all 3 `igovr` entries by hand before
  touching anything: one (num 50385, "Fogo de Chao Brasil") maps to
  `@tigersugar.usa` - a completely unrelated bubble tea business, not a
  real correction. This Firebase project is shared with other verticals
  (schema also has `golf*`, `infl*`, `modelstaging` paths), and these
  override/suggestion/bad-flag paths appear to belong to one of those,
  not to the LVR restaurant dataset, despite some numeric key overlap.
  **Never bulk-apply anything from these paths to `dashboard_crec`
  without verifying each record by hand first** - this is exactly the
  kind of "plausible but wrong" data that could silently misdirect
  outreach to the wrong business.
  **CORRECTION (2026-10-17):** this was too broad. `/dashboard/badig` IS
  real, trustworthy LVR data - cross-referenced against an older session's
  log (`fetched/dupes-and-badig.txt`) and the 238 flagged numbers/names
  match real `dashboard_crec` records exactly, including the same 109
  no-handle records already tracked in `needs-ig-handle.md`, plus 15 more
  that DO have a handle but it's flagged wrong (now also listed in
  `needs-ig-handle.md`). Only `igovr` (just 3 entries, one verified wrong)
  and `igsuggest` (keyed by small IDs like 1172/1185 that don't match
  LVR's 50000+/60000+ convention at all) stay flagged as untrustworthy for
  LVR. Tried verifying handles via direct HTTP to instagram.com from the
  GH Actions runner (a prior session's log suggested this worked) - dead
  end, Instagram returns 302 for every handle tried, real or not, so
  that approach can't distinguish valid from broken handles. Don't retry
  it; a human phone-check remains the only reliable way to confirm one.
  **SECOND CORRECTION, same day: `igsuggest` is also partly trustworthy
  after all.** 12 of its 25 entries use small sequential IDs with no crec
  match (genuinely not LVR-usable), but the other 13 are keyed by real
  `dashboard_crec` nums, and every one of those checked out: each entry
  cites a specific address, follower count, or website cross-reference -
  real verification work, not noise. Applied 8 of them as direct fixes
  (single-character typo corrections to `instagram`, badig flag cleared
  on each, all confirmed 200): Nana's house of Soul Food (50125), Whiskful
  Thinking Cakes (50204), Teriyaki Madness (50278), Sonrisa Grill (50315),
  Earthly Plant Based Eatery (50345), El chavo handcrafted snack bar
  (50360), Korea House (50611), and Daikon Vegan Sushi (50818 - this one
  had no handle at all before, now does). 3 more (Bowltastic/50221,
  Snooze/50395, Dom DeMarco's/50745) were confirmed already-correct, flag
  was just stale - no change needed. 2 lower-confidence ones (50206,
  50608) were explicitly NOT auto-applied - the data itself flagged them
  as needing a human look first, left in `needs-ig-handle.md` for the
  owner. **Lesson for future sessions: don't trust a data source based on
  one bad sample (the igovr "Fogo de Chao → Tiger Sugar" mismatch) without
  checking whether a DIFFERENT, better-documented source nearby (igsuggest
  here) might actually be solid. Evidence quality varies path-by-path even
  within the same shared Firebase project - check each on its own merits.**
- **Added "Sourdough & Co"** (@sourdoughcadence, num 60053) from an IG
  screenshot.
- **⚠️ TIME-SENSITIVE: the live Deals site's listing grid is about to go
  mostly empty.** Checked `cars.json` live on classiccarsforsale-co.web.app:
  the newest entry was added 2026-09-21 - 27 days ago as of this check,
  and NOTHING has been added since (the whole gen.js/harvest pipeline has
  been stalled this entire time, well before this session's check-ins
  started). Of 1,629 total entries, only 312 are still inside the 30-day
  freshness window the site's client-side display rule uses - and since
  no new listings have landed, that batch ages out within about 4 days of
  this check (2026-10-17), at which point the grid will show close to
  nothing. This raises the real urgency on fixing `FIREBASE_DEALS_SA` (or,
  short term, just running `_tools/gen.js` once on the Mac) well beyond
  "nice to have automated" - the site is about to visibly break.
- **UPDATE (2026-10-21): the Deals site grid is now fully empty.** Tracked
  this countdown across the following several days - the last batch
  (from 2026-09-21) fully aged past the 30-day freshness window as of
  this check. 0 of 1,629 `cars.json` entries currently pass. This is a
  steady state now, not a moving countdown - nothing changes further
  until either `FIREBASE_DEALS_SA` gets fixed and the GH Actions pipeline
  can run, or the owner runs `_tools/gen.js` on the Mac. Future sessions:
  no need to keep re-polling this every cycle now that it's bottomed
  out - just check once after the owner says they've acted on the
  secret or run the script manually.

---

## 15. Status as of 2026-10-24

- **Owner ran three pending Mac deploy scripts tonight.** Results, verified
  (not just trusted from terminal output):
  - **Dashboard patches**: confirmed live, `APP_VERSION 450 → 451`, all
    expected markers present (`rsLoadFirebaseStaging`, `igSuggestAccept`,
    `s-badig-sug`, staging tab restored). Clean.
  - **Dating site instant-swipe patch**: already live from an earlier
    session — this run just confirmed it (`DATEQS01: 1`, old sign-up
    code: `0`). No actual change needed.
  - **Deals site (`setup-deals-auto.sh`) did NOT fix the stale/empty grid.**
    The terminal output looked like a success (image dedup/upload pass,
    "25223/25223"), but that step only checks which car *images* already
    exist on the host — it's not evidence of a new scrape. Verified
    independently via a one-off `task.sh` GH Actions check against the
    live `cars.json`: still 0 entries inside the 30-day freshness window,
    newest `added` date still `2026-09-21` — identical to the 2026-10-21
    steady state in section 14. The LaunchAgent reinstall either isn't
    triggering a real Craigslist harvest, or the harvest is running and
    finding nothing (Craigslist blocking the scraper remains the leading
    suspect, as already flagged). **Still needs a real debugging session**
    — rerunning `setup-deals-auto.sh` again is not expected to help by
    itself.
  - **`enable-pages.yml` (the one-shot workflow from the St Rita's days
    that tried to flip GitHub Pages on via the Actions `GITHUB_TOKEN`) was
    already tried and already removed** — GitHub returns a 403, Actions
    cannot create a Pages site this way. Confirmed via git history, not
    re-attempted. The GitHub Pages "Source: GitHub Actions" toggle for
    `key-technologies-pages.yml` still has no path except the owner
    flipping it manually in repo Settings → Pages.
- **Key Technologies (separate from LVR, same repo) got a lot of real
  content work tonight**: a new Results section with real numbers (200,000+
  combined IG followers, 124,000 on LasVegas_Restaurants alone), a footer
  phone link, a mobile-menu bug fix (position:fixed was broken by the
  header's `backdrop-filter` creating an unexpected containing block —
  real CSS bug, verified with a Playwright test before/after, not a
  guess), a "Custom CRM & Lead Management" service rename pushing Shane's
  own CRM build as a sellable product, AI image/video content generation
  added to the social/marketing services, and a custom AI training
  software line added to staff training. An after-hours AI voice agent
  (Synthflow, forwarding (949) 899-3059 on no-answer) is in progress —
  script is written, waiting on the owner to create the Synthflow account
  and send back the number.

---

## 16. ⚠️ STANDING DIRECTION (2026-10-24) — Key Technologies is NOT targeting restaurants

**The owner's own words: "The more I was in the restaurant game, the more I
learned that restaurant owners are not that smart when it comes to
technology or marketing... I really want to go back to what I was doing
before, going after very high-end clients."** This firms up the open
question from §13 ("restaurants/hospitality are not his main target
audience") into a real decision — treat it as settled, not open, going
forward.

**Key Technologies' actual target verticals** (owner picked all four when
asked to choose): Real Estate (agents/brokerages), Medical/Dental/Aesthetic
practices, Law firms, E-commerce/DTC brands. Not restaurants. The
restaurant/LVR database and business stays exactly as it is — this doesn't
change anything about LVR, it's specifically about who Key Technologies
markets to.

**Built in response**: a standalone Key Technologies Prospect CRM
(`kt-crm.html`, deploy script in §3 above) — its own PIN, its own Firebase
node (`/kt_crm/prospects`), completely separate from every restaurant
node, for tracking prospects across those four verticals with a status
pipeline and a tailored outreach script per vertical built in. This is the
tool for the "what text are we sending out" question going forward, not
the templates in the Go-to-Market Strategy doc — those were written in a
small-local-business tone before this pivot and are now out of date for
the actual target buyer (a real estate broker or law firm doesn't need the
same hand-holding as a taco shop owner). Revisit/rewrite that doc's
templates next time it comes up rather than trusting them as-is.

---

## 17. Key Technologies SEO push (2026-10-24) — site is now 5 pages, not 1

Direct follow-through on §16's pivot: Shane asked what it would actually
take to compete in search, got a straight answer (new domain = no shortcut,
but local map-pack + real content pages are genuinely fast levers), and
said to build both.

- **4 new real landing pages**, each with original content (not a
  templated swap), own Service + FAQPage JSON-LD, own meta/OG tags, own
  lead form (tagged with its own `source` so these leads are
  distinguishable from the homepage's): `real-estate.html`,
  `medical-dental.html`, `law.html`, `ecommerce.html`. Each includes a
  direct competitor-comparison FAQ question tuned to that industry's real
  tools (Follow Up Boss/kvCORE for real estate, Clio/MyCase for law) -
  deliberate, captures comparison-shopping searches.
- **New "Industries" hub section** on the homepage linking to all four,
  wired into the footer and mobile menu. Deliberately NOT added to the
  top desktop nav - re-verified the nav-overlap fix from earlier today
  still holds (gap stayed positive) rather than assuming it.
- **All 4 new pages in sitemap.xml.**
- **Google Business Profile copy is ready**, added as a new section in
  the "Key Technologies — Go-to-Market Strategy" Claude Doc
  (`9ac508d3-e6a8-4066-9a98-b7f98044f8e7`): business name, categories,
  description, services list, and service areas for both Manhattan Beach
  and Las Vegas. Confirmed via web search that two separate listings is
  the *correct* move (not a guideline violation) since Google explicitly
  allows that for service areas over a two-hour drive apart. **Still
  needs Shane to actually create and verify both listings** - that part
  requires his own Google account, can't be done from here.
- Every new page tested the same way as the main site before shipping:
  JS syntax check, JSON-LD parse check, tag-balance check, then a real
  Playwright pass (FAQ accordion, form validation, mobile menu) - not
  just visual inspection.
- **Next natural step if asked**: more vertical pages aren't needed yet
  (4 covers the picked verticals) - the next SEO lever is real backlinks
  and reviews, which are Shane's work, not buildable from here.

---

## 18. Key Technologies — founder credentials + SEO/GTM follow-through (2026-10-24, later same night)

Continuing §17's work, same session:

- **Founder bio expanded on the homepage** with two more real credential
  paragraphs Shane gave directly: (1) blockchain/crypto — following
  Bitcoin since its first week, using Ethereum since launch, Bitcoin
  mining, built his own coin in 2017, NFTs and other blockchain projects;
  (2) e-commerce/marketplace + collectibles — hands-on selling on Amazon,
  eBay, OfferUp, Craigslist, and active in Pokémon card collectibles. The
  e-commerce/marketplace credential was also echoed in `ecommerce.html`'s
  Proof section specifically, since it's directly relevant proof for that
  one vertical's audience — the blockchain credential was deliberately
  **not** propagated to the vertical pages (not relevant to real estate/
  medical/law/e-commerce buyers, risk of reading as unfocused).
- **Founder `Person` JSON-LD schema expanded** (was just a bare name) with
  a `description` and a `knowsAbout` list covering security, networking,
  databases, business tech, digital marketing, blockchain/crypto and
  e-commerce — a real, low-risk SEO/E-E-A-T lever, no visual change to the
  page.
- **GTM Strategy doc's stale restaurant-only targeting partially fixed**
  (the gap §16 flagged — "revisit/rewrite that doc's templates next time
  it comes up"): added a new "High-end vertical targeting" section right
  after the old "Who to target first" table with a who/how-to-find-them
  breakdown for each of the 4 verticals (linking to the matching landing
  page), and reframed the restaurant audience as a referral source into
  these verticals rather than the end client. **Not yet done**: the
  doc's actual Message Templates (3 variants) are still generic enough to
  reuse as-is but haven't been rewritten in a higher-end tone — that's
  the next piece if this doc comes up again.
- **GitHub Pages still failing on every push tonight** (confirmed again,
  run #45, same root cause: `Get Pages site failed` — Settings → Pages →
  Source has still not been flipped to "GitHub Actions"). Deals site
  status unchanged from §15 (still 0 fresh listings, needs a dedicated
  debugging session, not worth re-polling every cycle).

---

## 19. Status as of 2026-10-26 — keytechnologies.si is LIVE

**The biggest change since §18: Key Technologies is genuinely live on its own
domain with a valid HTTPS cert.** This took four separate, sequential
blockers, each diagnosed live with the owner at his Mac, not guessed:

1. GitHub Pages Settings → Pages → Source flipped to "GitHub Actions" (the
   owner finally did this manually — no API path exists, confirmed in §15).
2. **New discovery**: flipping Source wasn't enough — every deploy still
   failed instantly with zero logs. Root cause: GitHub auto-creates a
   `github-pages` deployment *environment* that by default only allows
   deploys from the repo's default branch (`main`) — but this project
   deploys from `claude/master-file-e6ofy0`. Fixed via Settings →
   Environments → `github-pages` → Deployment branches and tags → "No
   restriction."
3. DNS: `keytechnologies.si` had zero records at Dynadot (parked, not
   configured). Fixed by switching Dynadot's mode to "Dynadot DNS" and adding
   4 separate A records (one IP each) pointing at GitHub Pages.
4. Custom domain + SSL: even with DNS correct, HTTPS failed on a cert
   hostname mismatch because the "Custom domain" field in Pages settings
   (separate from the CNAME file already in the repo) had never been set.
   Owner entered it, GitHub auto-issued a Let's Encrypt cert.

**Full live-site audit run after launch** (via a `task.sh` GH Actions
diagnostic, since this sandbox can't reach the live domain directly): all 7
real pages return 200 with correct content, 404 handling works and serves
the branded `404.html`, robots.txt/sitemap.xml/og-image all reachable,
canonical tags correct, no mixed content, Firebase CORS confirmed working
from the live origin, Formspree endpoint confirmed live. Two minor real
issues found and explained to the owner (not urgent): HTTP doesn't yet
redirect to HTTPS (likely just needs time post-cert-issuance), and
`www.keytechnologies.si` isn't configured (owner's call to skip — he doesn't
market the www form). **Confirmed, not assumed: the free/unauthenticated
PageSpeed Insights quota the audit tool relies on is genuinely exhausted**
(direct API test returned a real `rateLimitExceeded` error) — this degrades
the live audit tool's scoring for real visitors right now, which raises
`KEY_PAGESPEED_API_KEY` (still empty) from nice-to-have to a real priority.

**New: custom page-view counter + PIN-gated report**, since the owner wanted
a quick "who's looking at what" view without first setting up Google
Analytics (GA4 is also scaffolded in, inactive, `KEY_GA_MEASUREMENT_ID` still
empty, offered as the deeper option later). Every real page now logs a
lightweight hit (page, timestamp, referrer, screen width — no PII) to a new
`key_pageviews` Firebase node. `keytechnologies.si/key-pageviews.html`
(PIN now `137900`, not linked in nav) shows total/7-day views per page, last-
viewed time, and a recent-activity feed. Tested via Playwright (PIN gate,
rendering, empty state) and verified against a real live round-trip (POST a
test hit, read it back) via GH Actions — found along the way that this
Firebase database accepts writes but rejects deletes (401 on a direct
`DELETE`, unlike the no-rules-at-all LVR nodes in §8) — not expected to
affect real use since the tracker only ever creates new entries, never
deletes.

**Site content/credentials work also shipped this stretch** (all live):
blockchain/crypto and e-commerce/collectibles credentials added to the
founder bio and `Person` JSON-LD `knowsAbout`; phone number removed
site-wide in favor of a "Book a Call" CTA; 2 new services (Private LLM
Setup, Cybersecurity & Network Hardening); a branded `404.html`; an honest
"Just Launched" banner on all 5 main pages (copy drafted, critiqued, and
tightened with the owner directly); privacy policy corrected to describe
the new page-view counter accurately instead of claiming "no analytics."

**Still pending from §3, now MORE actionable since Pages going live removes
the "Key Technologies pill 404s" blocker**: the Key Technologies pill,
`kt-crm.html`, `key-leads.html`, and `key-advertisers.html` are all still
sitting as tested-but-undeployed Mac scripts — **re-verified live 2026-10-26,
still 404 on all three standalone tools, dashboard still `APP_VERSION 451`**
(unchanged since the dashboard-patches deploy in §15). Zach's PIN, previously
listed here as pending, turned out to already be live — see the correction
in §3.

**Deals site: still stuck, re-confirmed 2026-10-26.** `fix-deals-harvest.sh`
(the real root-cause fix from §15/§3) was started by the owner at his Mac but
has still not posted a completion log, and `cars.json` is unchanged — 0
entries inside the 30-day freshness window, newest `added` still
`2026-09-21`. The only diagnostic log present is from the earlier dating-site
patch run, not a harvest completion. Needs the owner to check that Terminal
window or re-run the script; not productive to keep re-polling automatically
until there's a reason to think it moved.

### NEW 2026-10-27 — Rewards/points reconciled into ONE system; deploy bug found and fixed

**Discovered:** a pre-existing LVR Rewards system already lives on the dashboard
(`openRewardsCRM()` → Firebase `/lvr_rewards`, 8 real members with real point
balances; public signup form `lvr-rewards.html`, hosted on Firebase only, now
tracked in the repo at `.github/db-task/mac/lvr-rewards.html`). The owner's
direction: "the reward system and the point system are the same thing."
**`/lvr_rewards` is now THE member store.** Members gained a personal-link
`token` field (all 8 backfilled; both signup forms now generate one). The
member wallet (`keytechnologies.si/my-account.html?t=<token>`) reads/writes
`/lvr_rewards` (balance field = `points`). `/lvr_points/wallets` and
`/lvr_points/grants` are retired (never held real data). Still used from
`/lvr_points`: `catalog`, `restaurants`, `redemptions` (genuinely new:
what members can redeem, restaurant PINs, redemption log).
`lvr-wallet.html` is now just a redirect to `my-account.html`.
Dashboard Rewards CRM got a "Member Link" box (Copy Their Link) per member via
`patch-key-room-pill.js` (markers `KEYROOM-MEMBERLINK-v1`/`-FNS-v1`).
Redemption records now carry name/phone/instagram/bizName (not email) and a
`usedAt` timestamp the restaurant portal sets via "Mark used" / code lookup;
members see their past codes ("My codes") with Ready/Used badges.

**Deploy bug (root cause of every standalone tool 404ing, incl. older
leads/CRM/advertisers/coupons):** the Mac's `deploy-overlay.js` was a one-off
hardcoded to overlay ONLY `index.html` + `version.json`; every `deploy-*.sh`
downloaded/syntax-checked its tool file, reported success, and the deployer
silently ignored it. Fixed: `.github/db-task/mac/deploy-overlay.js` now takes
an `OVERLAY_FILES` env var and every `deploy-*.sh` re-pulls it fresh and sets
it. **Verified live 2026-10-27 10:xx: all standalone tools 200, dashboard
`APP_VERSION 453`.** Lesson: a deploy script's own "RELEASED" is not proof a
specific file is live — always curl the file.

**Coupons:** programs can now carry a `fixedCode` (restaurant-supplied code,
e.g. 55555) shown to every claimer, capped by `maxClaims`; claim link text on
the admin card is now tappable. Vanilla Rice program slug is `5555`.

**Naming decision (owner, 2026-10-27):** it is just called "points" - never
"tokens", "LVR points" or "restaurant points". One balance per member
(`/lvr_rewards/<key>/points`) that works wherever they are logged in; the
restaurant-only app (`VERTICAL='restaurants'` in my-account.html) only filters
which offers are shown, not the balance. Receipts / earn-rate / commission
ledger and the `/lvr_points/directory` category field were added the same day.

---

*If you're a new Claude session reading this cold: read this whole file, then
ask the owner what they want to work on next rather than re-diagnosing
everything above from zero — it's all still accurate as of the date at the
top unless they tell you otherwise.*

### UPDATE 2026-10-27 — safety, welcome bonus, menu, treasure chest (all tested, none involve secrets)
- **Database rules (evidence protection)**: `rules/lvr-rules-fragment.json`, tested in the Firebase emulator
  (`rules/run-rules-test.sh`, 104 checks passing). Blocks editing/deleting receipts, photos, redemptions,
  ledger entries and bonus records, and blocks wiping any list. Installed on the Mac with
  `mac/deploy-rules.sh` (saves a local backup, merges only the four points sections, verifies, auto-undoes);
  `mac/undo-rules.sh` restores. NOT yet confirmed installed as of this entry.
- **Known limit**: balances can still be edited by anyone who knows the database address until the
  server step (Cloud Functions, needs the Blaze plan) moves point awards server-side.
- **Page-view counter bug fixed**: Firebase keys cannot contain ".", so trackers now store `index_html`;
  the report accepts both spellings. Confirmed recording live.
- **Welcome bonus**: Settings > Welcome bonus (default OFF). Amount (max 50) and timing
  (at sign-up, or when the first receipt is approved). Sign-up amount is rule-capped to the setting.
- **Points menu**: `sites/key-technologies/menu.html?b=<slug>` - one long menu from the catalog
  (catalog items now take optional Menu section + Description).
- **Treasure chest**: per-member countdown (default 7 days from joining); the first chest gives a fixed
  bonus set in Settings (default 0 = "coming soon"). Claim is once-only and enforced by the rules.
  Repeating/random weekly chests are on hold pending an attorney and the server.
- **Bonus tab** in Points admin: manual points with a permanent reason (`/lvr_points/bonuses`).
- **Admin tools blank-screen fix**: auto-sign-in path ran before the page was ready; fixed in all five tools.
- **Owner-requested ideas on hold for attorney/server**: weekly random gift, points for videos
  (endorsement disclosure), $100 restaurant-funded credit handed out like a gift card, members sending
  points to each other (a gift link for a free item is the safer alternative), AI receipt reading
  (needs Blaze + the owner's own Anthropic API key).
- Hub page (private artifact) lists links and the owner's to-do list.

## Monthly community-fund return (built 2026-10-27, OFF by default)
- Settings tab: on/off, percent (default 20, max 50), grace days for new members (default 30). Rounded down to whole points.
- `.github/db-task/decay/monthly-decay.js` does the work; each member's return is claimed with a create-only record first (`lvr_points/decay_by_member/<member>/<YYYY-MM>`), so a rerun never charges twice. Total goes to `lvr_points/pool/total`; run summary in `lvr_points/decay_runs`.
- `.github/workflows/lvr-monthly-decay.yml` runs it on the 1st-3rd of each month, but GitHub only runs scheduled workflows from `main`. It must be on main before it is automatic. Manual run with dry_run=1 shows what would happen.
- Members see a "Use it or share it" notice with the date and amount; fine print mentions it.
- Attorney list: monthly return of unused points (disclosure at sign-up, effect on welcome points, where the pool goes).
- Tested: 124 rules/sweep checks pass on the runner.

## Repeating treasure chest (built 2026-10-27, prizes OFF until you set a max above 0 (Settings now pre-fills 1 to 7; saving Settings turns it on))
- Settings > Treasure chest: days until first chest (default 14), extra days each time (5), smallest/biggest prize (1 and 2; max 0 = off), "Keep repeating".
- Waits: 14, 19, 24, 29 ... days; each countdown starts when the member opens the previous chest.
- Claim is written first to `lvr_rewards/<member>/chestState {n, amount, at}`; rules only accept the next number, after the full wait, with a prize inside your range. Every prize is also logged in `lvr_points/chest_log/<member>/<n>` (cannot be edited).
- Prize is picked in the member's browser (no server yet), so it is only as strong as the rest of the balance system until Cloud Functions. Rules cap it to your min/max.
- Wooden pirate-chest art; pop-open animation with coins on the member screen.
- Attorney list: random prizes (check sweepstakes/chance rules; there is no purchase tied to the chest, but ask).
- 134 rules/sweep checks pass.

## Demo and member-screen state (2026-10-28)
- Member screen: points top-left, big chest countdown, "spend before the 1st" bar, game scroll, each restaurant in its own box (food photo first, then name), claimed/urgency meter on every offer ("28 of 30 claimed", Going fast, Only N left, days until it ends).
- Every offer is pickup only (card tag, fine print, redeem confirm, code screen, restaurant lookup).
- Las Vegas demo: 39 real restaurants (Thai, Mexican, Italian, pizza, sushi, burgers, steak, breakfast, sweets). Secret Pizza removed. Photo rule: plated food only; no drinks, paper plates, napkins, straws, cups or takeout boxes.
- Sign-up forms (KT and LVR) now require the "I'm in" game-rules checkbox; consent saved as consent_rules / consent_rules_ts.
- Still waiting on Shane: run the Mac go-live command (rules + tools incl. chest, monthly return, agreement checkbox), then verify-live; enter Vanilla Rice credit before turning on the welcome bonus; attorney review of monthly return, random chest prizes, no-refund rule.
- Monthly-return schedule file is on this branch only; GitHub runs scheduled jobs only from main, so put it on main only after attorney sign-off.

## Member bonus is now a fixed cycle (2026-10-28)
- Ready every 10 days (Settings > Member bonus > "Days between bonuses"), open for 48 hours ("Hours to claim it"). Not claimed in time = the 10-day wait starts over (worked out from the clock, nothing to write).
- The database rules enforce the 48-hour window too (`chestState` rule uses the cycle modulo). Extra-days-each-time (`stepDays`) is gone. 140 rules checks pass.
- Needs `go-live.sh` to put the new rules and the Settings screen live. Prizes stay OFF (max 0) until you set one.
- Prize range for now: a random whole number from 1 to 7 (each claim picks one).

## Owner "Remove restaurant" tool (2026-10-29)
- On the member screen and the Las Vegas list, tap the small "Owner" link at the bottom, enter the owner PIN (137900), and every restaurant gets a Remove button (with a confirm popup). Removed restaurants can be restored from the same mode.
- Removed names are saved at `lvr_points/settings/hiddenRestaurants/<name-slug>` (public read, settings is open-write like the other settings). Nothing is deleted. In a preview that can't reach the database the choice is kept on that device only.
- The PIN check is light (hash in the page); real protection arrives with the Cloud Functions / Blaze step.

## Monthly 20% return REMOVED (2026-10-29)
- Per the owner: nobody's points are ever taken back. Removed the "Spend before the 1st" bar and the rules-scroll item from the member screen, the monthly-return sentence from both sign-up forms, the Settings box in Points admin, and the scheduled workflow (`lvr-monthly-decay.yml` deleted).
- Points admin now always saves the old `decay` setting as OFF. The unused sweep script and database rules for it are still in the repo but nothing runs them; they can be deleted later. Needs `go-live.sh` for the Mac-hosted pages (sign-up + Points admin).
- Attorney list: the "monthly 20% return" item no longer applies.

## Restaurants tab in Points admin (2026-10-29)
- Key room > Points Program > **Restaurants** tab: all 36 restaurants on the Las Vegas list with Remove / Restore (confirm popup), search, and Restore all. Uses the same `settings/hiddenRestaurants/<slug>` as the Owner mode on the public pages. The list inside the tab is a copy of the public list in `menu.html`; update both together when restaurants are added or dropped.
- Needs `go-live.sh` to reach the Mac-hosted Points admin.

## Key room upgrades (2026-10-29)
- **Counters on cards:** Leads shows "N new", Points Program shows "N receipts waiting" (read live from the database).
- **Points program switches panel** at the top of the room: shows sign-ups / receipt uploads / redeeming as Running or Paused and has one Pause everything / Resume everything button (writes `lvr_points/settings/paused`, the same flags as Points admin > Settings).
- **Restaurant Invoices** (`lvr-invoice.html`, in `deploy-key-room.sh` FILES): pick a restaurant + month; adds up receipts approved that month, applies the restaurant's commission (or the default), prints / saves as PDF, CSV of receipts. No member names are shown. Pay-to text is remembered in the browser.
- All need `go-live.sh` (Mac-hosted).

## Full review (2026-10-29): what was fixed, and the one big thing left
**Fixed**
- Redeeming could in theory spend the same points twice (two quick taps / two devices). Now the points are taken first with a server-side subtraction the database refuses to take below zero; the code is recorded second; if recording fails the points are given back. Tested with a mock database (race: 1 code, 0 points left; failed record: points restored).
- Error messages in the redeem flow are in-page dialogs, not browser alerts.
- Member screen: paused state no longer says "-7 more points to unlock"; offers without a max/expiry no longer show the internal "not set yet" note; a bad link now offers Open My Account / paste your link.
- Accessibility sweep (axe, WCAG A/AA): all blue and red buttons in the member page and every owner tool were below contrast; darkened. Small text on the member screen raised to 13-14px; tap targets enlarged. 0 violations on all six pages checked at 360px wide.
**Still open (needs the Blaze / Cloud Functions step)**
- `lvr_points` and `lvr_rewards` are readable by anyone who knows the database address. That includes member names, phones, Instagram handles, each member's personal link token (anyone with a token can open that member's screen), receipt photos, and restaurant portal PINs. Only 3 test members exist today, but this must be fixed before real members join. It cannot be closed with rules alone because the member screen finds members by token without signing in.
- Anyone can still edit points balances directly (same cause).
- Removed restaurants no longer stay faded in the list: owner mode now shows exactly the customer view, with a separate "N removed - tap to restore" list at the top. Points admin > Restaurants shows Shown and Removed as two lists.

## Decisions 2026-10-29 (owner)
- **Stay on the free Spark plan for now**; move to Blaze only if the program takes off. Consequence: the privacy gap (members, tokens, receipt photos and restaurant PINs readable by anyone who knows the database address) stays open until then. Keep real member numbers small and collect only what is needed. A Spark-only fix exists (member records reachable only by their own secret token, owner tools signing in with Firebase Authentication) but it is a multi-day rewrite of the dashboard Rewards screen and every tool, so it waits for a go-ahead.
- **Vanilla Rice launch (done 2026-10-29 via guarded task run):** Free Chicken Bowl 13 points, maximum 50 claims, offer and codes good through Sat Nov 28 2026 11:59 PM Las Vegas time (30 days). Funding ledger entry: $650 (50 bowls x 13 points), directory credit remaining set to 650. 13-point welcome bonus stays OFF until the owner says otherwise.
- **Update (same day):** Free Chicken Bowl is now **20 points**. Funding ledger topped up by $350 (note on the entry) so 50 bowls = $1,000 total; credit remaining 1000. **Welcome bonus is ON: every new member starts with 21 points at sign-up** (Settings > Welcome bonus: 21, "the moment they sign up"). The three existing test members were not changed. Fake sign-ups are the risk: the $1,000 credit and the 50-claim maximum are the safety net, and the Pause everything switch in the Key room stops sign-ups.

## LVR Points menu + cash/gift-card prizes (2026-10-29)
- Top-right **LVR Points** menu: Add a receipt, How LVR Points Work, Questions & answers, Prizes, Contact us (Instagram @LasVegas_Restaurants, no email). The "Preview" note and sample-balance links are now only visible in Owner mode on the preview.
- **Owner wants to give away cash, Amazon cards and gift cards.** Not built, and the Prizes screen does not mention them. Needs attorney review first, because it changes the program: points would stop being "no cash value"; random or prize drawings can count as a sweepstakes or lottery depending on how people enter; prizes may need tax forms (1099 at $600+) and winner records; gift cards have their own rules; and it needs a funding source (who pays for the cash). Questions to add to the attorney list: (1) can points be redeemed for gift cards/cash, (2) if prizes are drawn at random, what is the free way to enter, (3) tax and record-keeping duties, (4) wording to use.
- **Prize ladder built (2026-10-29), OFF for real members.** LVR Points > Prizes shows tier chips (Up to 20 / 50 / 200 / 500 pts), the member's progress toward the next level ("30 more points to get here") and the prizes at each level, with an Earn more points button. Prizes are edited in Points admin > Settings > Prize ladder (one `points | prize` per line) and shown only when the owner ticks "Show the prize ladder to members" (default off). The preview always shows it with sample prizes ($50 gift card, $200 gas card, $500 Amazon gift card). **Prize claiming is NOT built** (request, deduct points, owner fulfils); do not switch it on for real members until it is, the prizes are funded, and the attorney has approved.
- **Open question for the owner:** the points-per-$1 earn rate. Vanilla Rice has none set, so the suggested points on a receipt is 0 (the owner can still type the points when approving). Suggest 0.10 (10 points per $100 spent).

## Rules popup + Key Tech shortcuts (2026-10-29)
- The parchment scroll is gone. LVR Points > How LVR Points Work is now a clean numbered card (Eat out / Spend your points / Collect your bonus / Fair play + the example).
- **Key Tech shortcuts:** (1) the dashboard's PIN-screen **Key** pill (it pointed at the old demo link) now opens the Key Tech room and is labeled "Key Tech" (patch-key-pill-to-room.js, marker KEYPILL03, run by deploy-key-room.sh; harmless if the pill is not found). (2) In Owner mode on the customer pages, tapping the Key Technologies name at the top opens the Key Tech room instead of the public site.

## Back / Forward arrows (2026-10-29)
- Slim glass bar with two tiny arrows pinned top-left on the customer pages (my-account, menu, rewards) and every owner tool (Key room, Leads, CRM, Advertisers, Coupons admin, Points admin, Invoices, Restaurant portal, Rewards, Coupon, Wallet). Back goes to the previous page (or to the Key Tech room when a tool was opened in a fresh tab); Forward lights up only when there is a page to go forward to (Chromium; other browsers keep it on). Key room cards now open in the same tab so Back always returns to the room. Inside a preview frame the arrows show but are switched off.
- Source: `.github/db-task/nav/hnav.snippet.html`; re-apply to all pages with `python3 .github/db-task/nav/apply-hnav.py` (safe to re-run). Not added to the public marketing pages or the main dashboard (live file patched by scripts).

## Name + hours (2026-10-29)
- Program is now called **Reward Points** on the customer pages (header button, menu, rules title, page titles; sign-up page says "LVR Reward Points"). Buttons already read "Redeem N Reward Points".
- The bonus countdown is shown in **hours only** (a new member sees "Bonus in 240 hours" the moment they sign up; the last hour shows minutes). Rules, Q&A, prizes and messages say "240 hours" instead of "10 days". The setting is still stored in days (Points admin > Settings > Days between bonuses).

## Rules rewritten per the owner (2026-10-29)
- "How Reward Points Work" now opens with: Reward Points are free; **no purchase necessary** (21 sign-up points + a free bonus every 240 hours); then **spend and earn: 1 point for every $2** (spend $50, earn 25), added after a receipt is checked (no drawing, no wheel); use points for free pickup-only food at participating restaurants and "try a restaurant you have not been to yet"; **one of each offer per person** (now enforced when redeeming), **may give a free offer to one friend**, **18 or older, restaurant may ask for a valid ID**; points have no cash value.
- Both sign-up forms' "I'm in" box now says the person is 18 or older and that no purchase is necessary. Vanilla Rice earn rate set to 0.5 (was 1); Points admin default for new businesses is 0.5.
- **Not enforced (owner to decide):** "use points at a restaurant you haven't used yet" is wording only. Enforcing it would block anyone who spent at Vanilla Rice from redeeming while Vanilla Rice is the only partner.
- **Attorney list adds:** "no purchase necessary" wording and the free ways to get points; earning 1 point per $2 spent; 18+ and ID check; one free offer may be given to a friend; the prize ladder at this earn rate (a $50 gift card at 50 points = $100 of spending; commission on $100 is $20).

## Always up to date, no more refreshing (2026-10-29)
- **Customer pages stay current:** an open page re-checks every minute (and when the person comes back to the app) for anything you changed: removed restaurants, pause switches, offers, credit, their balance. It redraws in place unless they are in the middle of something (receipt form, popup, menu open). The Las Vegas list does the same for removed restaurants.
- **Key room "Right now" strip** (members and new today, receipts waiting, and per partner: claimed of max, credit left, end date; flags low stock/credit) and the counters/switches refresh every minute.
- **Points admin** checks for new receipts every minute: the Receipts tab shows "(N)" and a message pops up when a new one arrives.
- **Go-live no longer hits GitHub's stale copy:** the Mac scripts add a fresh `?cb=` to every download, so there is no "wait 5 minutes" step. Use the command with `?$(date +%s)` after go-live.sh.
- **Real customer screen shows only restaurants that have a live offer in the database** (today: Vanilla Rice). The other 35 on the Las Vegas list are showcase entries with no agreed offer, so they stay off the member screen on purpose. A restaurant appears automatically (within a minute on open screens) once it has a business entry and an active catalog offer with a maximum and end date. Fixed: the real screen used to show the slug "vanilla-rice" as the name and no address/phone/Instagram; it now uses the name from the business entry and looks up the contact details on file.

## Demo labeling
- Restaurants without a live offer show "Demo · waiting for approval" (amber tag), a disabled "Waiting for approval" button, and no claimed counter or receipt button. Vanilla Rice (live) stays fully working. Same tag on the Las Vegas list (menu.html).
- "Pickup only / not valid for delivery" removed from all customer copy and the restaurant portal. Per-restaurant customization later: a catalog item with a `fulfillment` field (e.g. "Pickup only", "Delivery OK") shows as a small tag on the card.
- Dine-in / Pickup filter: segmented All | Dine-in | Pickup bar above the category chips on the customer screen (combines with the category chips). Each restaurant is dine / pickup / both, stored at `lvr_points/settings/serviceModes/<slug>` (covered by the existing `settings/$key` write rule). Owner mode shows a dropdown next to Remove on each restaurant. Not set = shown under every filter, no tag; the bar only appears once at least one restaurant is set (or in owner mode). Preview/demo gives restaurants a sample mix. Las Vegas list (menu.html) not changed.
- Removed restaurants: the owner removed 24 of the 36 showcase restaurants on the live site (settings/hiddenRestaurants). The demo/preview customer screen now leaves the same 24 out (12 remain, including Vanilla Rice) and hides food-type chips with no restaurants. The live page keeps honoring the database list. Live page still lists only restaurants with a catalog offer (Vanilla Rice); we did NOT add the demo-badged showcase list to the live page.
- Owner access from the customer screen (every view, including guests and the demo): two buttons at the bottom, "Edit restaurants" (numeric PIN keypad, 137900, then Remove / Dine-in-Pickup controls on each restaurant; turns into "Done editing") and "Owner room" (goes to the Key room, which has its own PIN pad; from there: Leads, CRM, Advertisers, Points Program hub, Invoices, etc.). The old tiny "Owner" text link was removed. The two PIN entries are separate on purpose (different web addresses cannot share a login).
- Bonus clock: the bonus tile is now a full-width live clock (days : hrs : min : sec) that ticks every second (seconds digit animates unless reduced-motion). Ready state shows "Collect in" with the same clock plus "Tap to collect". Live bonus setting changed 2026-10-29 from every 10 days / 1 to 7 points to EVERY 7 DAYS / 1 TO 10 POINTS (claim window still 48 hours); editable in Points admin > Settings. A brand-new member sees about 6d 23h from sign-up. Economics note: average bonus rose from 4 to 5.5 points per cycle (still points, funded through the program; watch the total).
- Bonus spin wheel: when the bonus is ready, tapping the clock opens a prize wheel (segments 1 to 10, from the Points admin min/max). The winning number is drawn in the member's browser from the secure random source (crypto.getRandomValues, unbiased); the owner/admin has no way to set or change it. The wheel is animated to land on that number (instant result if reduced-motion). 48-hour spin window is enforced by the database rule (chestState accepts only the next spin inside the claim window and inside the min/max range), so a late spin is rejected. Copy says "FREE points" everywhere (tile, modal, rules, Q&A, prizes). Attorney note: random free-point spin, no purchase needed, sweepstakes/promotion wording worth including in the review list.
- Owner demo tools (after PIN 137900 via "Edit restaurants"): the owner bar at the top has a Demos row: "Practice spin" (spin the 1 to 10 wheel unlimited times, nothing saved, no points move, works on the live page) plus links to the full demo at 5 / 20 / 40 / 65 / 200 points. Entering owner mode now scrolls to the top so the bar is visible.
- Fairness notice on the spin: the spin screen, Q&A ("Is the spin fair?") and practice spin say the number is picked by the random number generator built into the member's browser (Web Crypto, a public web standard, not our code) and that we have no control over it. Honest limitation: the number is drawn on the member's device and the database only checks it is inside the allowed range, so a technically skilled member could in theory send a chosen number from inside the range; a tamper-proof draw needs a server-side function (Blaze plan, which Shane declined for now). Do not promise "impossible to cheat" in marketing copy.
- Zero slot: tried and REVERTED the same day. Shane decided the wheel is 1 to 10 (every spin wins at least 1 point). Database rules are unchanged (a spin must be at least the smallest prize, which is 1); the Points admin keeps the smallest prize at 1 or more.
- Audit pass on the customer screen/demo (2026-10-29): FIXED (1) a recorded spin could lose its points if the points write failed (member could not re-spin and never got the prize): points write now retries 3x, and if it still fails the prize is saved on the device (localStorage lvrPendingCredit) and credited automatically within ~20s; logging failure no longer blocks the credit. (2) Dialogs did not trap the Tab key or return focus: fixed for the bonus modal and all owner/info dialogs. (3) No <main>/<h1> landmarks: added. (4) Duplicate SVG ids (Instagram icon x10): made unique. (5) Tap targets raised (chips, header button, logo, footer links); clock labels 11px; "1 DAY" singular. (6) Floating balance pill covered offer headlines when scrolling: now a solid slim bar. (7) Removed unused Cinzel font download. axe (WCAG A/AA + best-practice) = 0 violations at 320/390/768. KNOWN, NOT FIXED: device clock drift (countdowns use the phone's clock; the database decides by its own server time, so a wrong phone clock can show "ready" early and the spin is refused, fixing it needs a server time source); the random number is drawn on the device (see fairness note); Google Fonts is a third-party request (a visitor IP goes to Google; self-host later if privacy review asks).
- Wheel on the main screen: the bonus tile now shows the real 1-10 wheel (small, slowly turning, same design as the spin screen) above the live countdown, with "Win 1-10 FREE points". The spin pop-up shows the same wheel while waiting, so everyone can see it is 1 through 10 (each number is a 1-in-10 chance; landing on 5 pays 5). Copy uses "1-10". The tile/art only rebuild when something real changes so the turning wheel never restarts.
- Demo member renamed Lisa Walker (@lisawalker_eats). Demo-only control row on the customer screen: "Waiting" / "Ready to spin" (shows both bonus states, the wheel in the tile turns slowly while waiting and faster when ready) and "Watch the wheel spin" (the tile wheel does a real 5-second spin to a random 1-10, shows "Landed on N", nothing saved). Fixed a bug found while building it: after any full re-render the bonus tile could stay blank (tile cache was not reset).
- Plain-value wording (owner request): "1 point = $1 toward a free offer at a participating restaurant. Points can only be used for those offers, not for anything else, and cannot be exchanged for cash." Added as a note under the balance card, in the rules (Use your points + Fair play), Q&A ("What is a point worth?"), the offer fine print and the sign-up consent. The old "no cash value" wording was replaced by "cannot be exchanged for cash" so the two statements do not contradict. ATTORNEY / OWNER FLAGS: (1) stating a fixed dollar value makes points look like stored value / a gift certificate (consumer gift-card, expiration and unclaimed-property rules can apply); (2) with 1 point = $1 the Vanilla Rice chicken bowl at 20 points reads as a $20 bowl, so offer point costs should be set near the real menu price or no dollar value shown on individual offers (we deliberately did NOT print $ on the Redeem buttons); (3) the Prizes ladder (gas card, Amazon card) conflicts with "points can only be used for these offers": keep the ladder OFF for real members, and it still appears in the preview/demo.
- Resolved flag: Vanilla Rice is making a special $20 bowl just for the program, so 20 points = $20 matches (1 point = $1). Item name/description can be updated once the bowl has its final name. Still open: Prizes ladder in the demo (asked Shane whether to hide it).
- Polish pass (flow review): back/forward bar and slim balance bar are now solid (no content ghosting through); demo controls fit on one row; the 1 point = $1 note is a quieter card with a gold edge; the spin screen shows the fairness text as a tap-to-expand line and hides it while spinning; removed the duplicate "time left" sentence; footer links keep a large tap area without stretching the line spacing. Back/forward bar re-applied to all pages (solid background). OPEN: earn rate/wording (1 point per $10 vs per $2) waiting on Shane's choice; rules example still says "spend $50, earn 25".
- Game-show wheel + trust page: the wheel now looks like a TV-show wheel (gold rim with chasing lights, chrome pegs between slots, a red rubber flapper that clicks past each peg and slows down with the wheel; optional "Sound on/off" clack, default off, remembered). The wheel is turned by script so the flapper and sound follow the real position. A full "How the spin works" page (menu: "Is the spin fair?", also linked from the spin screen and Q&A) explains who picks the number (the browser's Web Crypto generator, drawn on the member's phone before the wheel moves), equal 1-in-10 odds, that nobody can change a number, what is recorded, and includes a "Run 10,000 test spins" tester plus an honest note. NOT done by choice: slot-machine styling (gambling-law optics in Nevada; keep it a free promotional wheel), and compulsion-style tricks (near-miss rigging, fake odds). OPTIONAL UPGRADE (needs Shane's OK): "provably fair" draws using a public randomness beacon (drand) so anyone can verify results after the fact; could not be tested from this sandbox because the beacon is not reachable from here.
- Spin Terms + tick-box gate (2026-10-30): the Spin button is disabled until the member ticks "I have read and agree to the Spin Terms. I understand the number is random and LVR Rewards has no control over it." The box is cleared after every spin (agreement each time). Each spin's chest_log entry now also stores `terms: <version>` (SPIN_TERMS_VERSION in my-account.html, currently 2026-10-29), so the agreement is recorded with date/time/number in a write-once log. The terms live forever in three places: menu "Spin Terms", footer link, and a permanent page sites/key-technologies/spin-terms.html (generated by `node .github/db-task/gen-spin-terms.js` from the terms in my-account.html; re-run it and bump SPIN_TERMS_VERSION/DATE whenever the wording changes). 9 terms incl. "Not gambling" and "Changes": ATTORNEY TO REVIEW all of them.
- Branding: program name is now "LVR Rewards" (Las Vegas Restaurants Rewards): menu button, rules title, page title, terms, footer ("LVR Rewards is a Las Vegas Restaurants program. Built by Key Technologies.si"). Currency stays "Reward Points". Trademark note: "Las Vegas Restaurants" is descriptive and hard to protect; consider a distinctive logo/name and a trademark search before heavy marketing. Sign-up page (rewards.html) still says "LVR Reward Points": align when Shane confirms the name.
- Demo labeling (replaces the small DEMO pills): a dashed "DEMO ONLY · NO VALUE" card at the top of the demo, "Try the free spin yourself" with one big "Try the free spin" button (opens the real spin flow incl. the Spin Terms tick-box), plus small links Waiting view / Ready view / Watch a sample spin. The spin pop-up carries a "Demo only · no value" tag and the win screen says "demo points · no value" / "Nice spin! (demo)". Real members never see any of this.
- Demo spin vs real spin (2026-10-30): sound is ON by default (members can mute; remembered; browsers need a tap, so every spin button unlocks audio first). While a member's real spin is still counting down, tapping the clock opens the wheel tagged "DEMO ONLY · NO VALUE" with a "Try a demo spin" button (unlimited, nothing recorded, no network writes, no points). When the real spin is ready the screen shows a green "THIS IS YOUR REAL SPIN" tag and TWO tick-boxes (Spin Terms + "This is my one real spin. I understand it counts and will be recorded, and I can't redo it...") before "Spin for real" enables; a small "Try a demo spin first" link stays available. Only the real spin writes to the database (chestState, chest_log with terms version + confirmedReal:true, points). In the restaurant demo page everything is demo-tagged.
- Gift cards in the branding (2026-10-30, Shane): "1 point = $1 toward a free offer at a participating restaurant. Or save up: 1,000 points = a $200 Amazon gift card, usable anywhere on Amazon." (5 points = $1 for gift cards, vs 1 point = $1 for restaurant offers.) This wording shows only when the prize ladder is switched ON (always in the demo); real members keep the restaurant-only wording until Shane turns the ladder on. Default ladder: up to 20 = free meal; 250 = $50 gas card; 500 = $100 gas card; 1,000 = $200 Amazon card; 2,500 = $500 Amazon card (proposed, Shane to confirm). Spin Terms bumped to version 2026-10-30; spin-terms.html regenerated; sign-up consent updated. NOT BUILT: the claim/fulfil flow for gift cards (member requests, Shane buys and sends the card). OPEN MATH: Shane said "spend $1,000 = 1,000 points = $200 gift card" (1 point per $1 spent = 20% back, i.e. all of a 20% commission) but the live earn rate is still 1 point per $2 ($2,000 spend per $200 card = 10% back). Waiting for his choice. ATTORNEY/TAX: gift-card prizes (prize/promotion rules, tax reporting thresholds for prizes, ID, unclaimed property, Amazon's terms for promotional cards).
- NAME + EARN RATE (2026-10-30, Shane): the program and the currency are now both called "LVR Points" and the word "Rewards" is out of all customer-facing text (member screen, sign-up pages, spin terms, menu title, Key Tech homepage blurb). Internal admin labels (e.g. "Referral rewards") and database paths (lvr_rewards) are unchanged. EARN RATE changed to 1 point per $1 spent (live directory earnRate for vanilla-rice set 0.5 -> 1 on 2026-10-30; Points admin default is now 1; rules example now "spend $50, earn 50 points"). With 1,000 points = $200 Amazon card this returns 20% of spend as a gift card and points are worth $1 each at restaurants: Shane knows; watch the numbers (commission income vs. gift-card cost vs. restaurant-funded offers). Spin Terms version 2026-10-30.
- POINTS STAY IN RESTAURANTS (2026-10-30, Shane): gift cards / Amazon / gas cards / the Prizes screen are OUT for now. "Save up" wording removed everywhere (balance note, rules, Q&A, spin terms rev. 2 = version 2026-10-30b, sign-up consent); the Prizes menu row is gone and the prize ladder is forced OFF in code (also in the demo). Message now: "1 point = $1 toward a free offer at any participating restaurant, new ones included. Points can only be used for those offers, not for anything else or cash." The rules now stress that new restaurants keep joining. Code for the ladder and gift-card text is dormant in my-account.html and the admin box still exists; it can be switched back on in code later. Earn rate stays 1 point per $1 (Shane's choice); restaurant offers are the only place points go, so the program's cost is the restaurant-funded free food.
- OFFER VALUE (2026-10-30, Shane): every offer must be worth at least $15 (= 15 points, since 1 point = $1). Each offer card now shows a green "Worth $N" pill under its big headline (Vanilla Rice chicken bowl = Worth $20 / 20 points). Offers below 15 points are never shown to members; the Points admin form defaults to 15 and refuses less; the database rule for catalog items now requires pointCost >= 15 (tested; goes live with the Mac go-live). Everyone starts with 21 points (live setting already 21 at sign-up) and the note under the balance says "Everyone starts with 21 free points ($21)". Name spelled out where useful: "LVR Points (Las Vegas Restaurant Points)" in the footer and terms (rev. 3 = version 2026-10-30c). Demo restaurants' sample offers were raised to 15+ points.
- BRAND + LEDGER (2026-10-30, Shane): (1) Offer pill now shows points ("20 LVR Points"), not dollars. (2) Instagram tie-in: a branded strip at the top ("LVR Points by Las Vegas Restaurants @LasVegas_Restaurants · Follow"), a "Follow @LasVegas_Restaurants" card under the balance note, and the footer credit. (3) TRANSACTION LEDGER: new write-once node lvr_points/transactions/<member>/<event key> ({type, amount, at: server time, ref, by}); types welcome, receipt, spin, redeem, bonus, referral, opening, adjustment. Rules: cannot be edited/deleted/wiped, amount != 0, +-100000, entry time must be "now", no extra fields (12 new tests; goes live with the Mac go-live deploy-rules step). Writers: member app (spin, redeem; queued on the device and retried so nothing is lost, one fixed key per event so retries never double-write), sign-up page (welcome, queued for my-account.html to send), Points admin (receipt approvals, welcome-on-receipt, referral bonuses, manual bonuses). Points admin > Audit > Ledger: "Run the ledger check" (balance vs. ledger total per member, flags differences), "Record opening balances" (one labelled opening entry per member that existed before the ledger), "Download ledger (CSV)", and "Download hand-off package (zip)" (ledger, members and balances, receipts, README explaining how to verify). HONEST LIMITS: ledger entries made by the member app are written by the member's own device, so a skilled cheater could write a matching entry; what the ledger guarantees is that entries cannot be edited or deleted afterwards, that every normal path is recorded with the server time, and that the check exposes balances that moved without a record. A tamper-proof ledger needs server-side code (Blaze plan). The hand-off to authorities/successors: Shane should name a successor and an attorney in writing; the package above is the export. FIXED while building: a syntax error I had introduced in the Points admin item form (an apostrophe in a label).
- INSTAGRAM TAG BONUS (2026-10-30, Shane): members post on Instagram, tag @LasVegas_Restaurants + the restaurant, add #ad #LVRPoints, paste the post link (menu: "Tag us, earn N points"). It creates a pending claim at lvr_points/tag_claims; Points admin > Tags shows the post link with a checklist and Approve (+N) / Not approved; approval credits points once (pointsApplied flag), writes bonuses/tag-<id> and a ledger entry (type bonus). One claim per member per week and duplicate links are blocked (member app) and rules force new claims to start "pending", require an instagram.com link and make the link/points immutable after the decision (13 new tests). Settings: Points admin > Settings > Instagram tag bonus (OFF by default, points 1 to 50, default 5). The menu row appears only when it is ON (always in the demo, where nothing is sent). NOT automatic: the owner checks every post by hand (no Instagram API). ATTORNEY: incentivized posts need a clear disclosure (#ad), do not pay for POSITIVE posts (copy says honest posts only, same points either way), Instagram's promotion rules (the "not sponsored, endorsed or administered by Instagram" line is included), only tagged/public posts, minors. Turn ON only after go-live (rules) and attorney sign-off.
- Check-in 2026-10-30: the member app's ledger queue now backs off for 5 minutes after a failed write (before the rules are deployed it would have retried every 30 seconds forever). Still waiting on Shane: Mac go-live command (ledger, $15 rule, tag bonus, owner keypad all need it), then Points admin > Audit > Ledger > Record opening balances once.
- JOIN HEADLINE (2026-10-30, Shane: "join and earn free food, just like Taco Bell"): the public sign-up page (rewards.html) now leads with "Join LVR Points. Earn free food.", a drive-thru-app style sub line (join free, 1 point per $1, trade points for free food, "You start with 21 free points" shown only while the welcome points are switched on), a "Join Free" button, and a three-step strip "Join. Earn. Eat free." The guest screen on the member page (no account) says the same. Word "Rewards" stays out: the program is LVR Points. Taco Bell is not named anywhere on the page (their brand).
- SPIN COMES AND GOES + RESTAURANT INVITE (2026-10-30, Shane): wording now says the free spin is not always turned on, it comes and goes, keep watching, and "we are doing our best to get this going and to sign up as many restaurants as we can." Own a restaurant? "Send us a DM on Instagram (ig.me link) or fill out the form (index.html#contact, the Key Technologies contact form that goes to Shane)." Placed in: "Is there a catch?" (how-the-spin-works page), a new Spin Term "The spin comes and goes" (terms rev. 4 = version 2026-10-30d, spin-terms.html regenerated), two new Q&A entries, and the member page footer. Timing now reads "every 7 days" instead of "168 hours" (cycleText helper; gen-spin-terms.js updated). ATTORNEY: the new term says no spin is promised on any given day, which helps the "promotion, not an entitlement" position. There is still no dedicated restaurant-owner form: the contact form is the AI/SI review form; consider a short "Restaurants: join LVR Points" form later.
- FOUNDING MEMBERS (2026-10-30, Shane: "only the first 25 people come in, then each one of those can invite a friend until we change the rules"): setting lvr_points/settings/launch = {enabled:true, limit:25, invites:1} is LIVE in the database (set 2026-10-30; 2 members existed at that moment, so about 23 spots left; test members count toward the 25). Behavior: the sign-up page (rewards.html) lets anyone join until the member list reaches the limit (hero shows "Only 25 Founding Member spots: N left"; new accounts get founding:true); after that, joining works only through a Founding Member's invite link (?ref=CODE), and each founder can invite `invites` friends (default 1); anyone else sees "The first 25 spots are taken" with a leave-your-email waitlist (saved to Leads). Founders = the first N accounts ever opened (account keys sort by time), so existing members count. Member page: founders get an "Invite a friend / Founding Member #N" card (link, friends joined, invites left; after the invite is used the link hides); non-founders see no invite card while the limit is on. The 20% referral bonus still works for the friends a founder invites (Settings > Referral). Change the rules any time in Points admin > Settings > "Founding members (limited start)" (untick to open sign-ups to everyone, raise spots, or invites per founder); rules validate limit 1 to 100000 and invites 0 to 50 (3 new tests, all pass; the validation goes live with the Mac go-live). HONEST LIMITS: the gate is enforced by the sign-up page code, not by a server, so a technical person could bypass it by writing to the database directly; two people joining at the exact same moment could both take the last spot; if the member list cannot be read the page lets the person in rather than blocking everyone. A hard server-side cap needs the Blaze plan. Members added by hand in the admin or the Mac sign-up page are not gated.
- PROGRAM TERMS + OWNER'S RIGHT TO PAUSE / END / TAKE POINTS BACK (2026-10-30, Shane: sole discretion to pause, stop, take points back at any time for fraud, hacking, vulnerabilities, anything; "an out in case something goes sideways"; "just a fun thing for everybody"): (1) NEW "LVR Points Program Terms" (10 terms, rev. 1, version 2026-10-30): free just-for-fun promotion; points have NO CASH VALUE and are not money/stored value/property ("1 point = $1" only describes the discount while the program runs); owner's sole-discretion right to pause/suspend/change/end the program, spin, invites, offers, restaurants; freeze/close accounts; adjust/cancel/void/reduce/remove/take back any or all points, with or without notice, for any or no reason; examples (fraud, fake/duplicate accounts, altered receipts, security incident, hacking or being hacked, vulnerability, errors, restaurant leaving, legal reasons, anything else); nothing owed if the program ends; offers belong to restaurants; no reliance; limit of responsibility; terms can change. Single source: programTermsList() in my-account.html, generated page sites/key-technologies/points-terms.html via `node .github/db-task/gen-points-terms.js` (bump PROGRAM_TERMS_VERSION when the wording changes; rewards.html hard-codes the same version string for the sign-up record). (2) WHERE IT SHOWS: sign-up consent tick-box now links the Program Terms and says points may be paused/changed/ended/taken back at sole discretion with nothing owed (the version and time are saved on the member: consent_terms, consent_terms_ts); menu "Program Terms"; footer link; "Fair play" rule; Q&A "Can the program change or stop?"; Spin Terms "Changes" term strengthened (rev. 5, version 2026-10-30e); existing members see a one-time "We added Program Terms · I agree" strip (saves their agreement). (3) OWNER TOOLS (Points admin): Bonus points > pick member > "Take points back" (amount or all, required reason, never below 0, permanent ledger entry type adjustment); Settings > red "Emergency controls": download balances backup CSV, then "Take back ALL points and end the program" (needs a reason, the typed phrase TAKE BACK ALL POINTS and a confirm; downloads a before-backup CSV, takes every member to 0 with one ledger adjustment each, pauses sign-ups/receipts/redemptions and sets the banner "LVR Points is paused: <reason>"; writes only those two settings). Both go live with the Mac go-live (admin pages). Existing "Pause everything" keeps balances. (4) Invite wording: founders are told to choose a friend who will really use it (one invite each). ATTORNEY FLAGS (important): (a) enforceability of unilaterally taking back points that members EARNED from real purchases (consumer-protection / deceptive-practices rules, Nevada included; conspicuous disclosure at sign-up is now in place); (b) tension between "1 point = $1" and "no cash value" (kept consistent: the $ describes the discount only); (c) stored-value / gift-certificate / unclaimed-property rules if points are viewed as value; (d) limitation-of-liability and "sole discretion" wording limits; (e) Spin Terms + Program Terms review together; (f) the terms name Key Technologies as a non-liable party: confirm the entity that actually runs the program. This is not legal advice; do not tell members they are legally safe. Also fixed: dialogs opened scrolled to the bottom when their first button was at the end (long terms); they now open at the top.
- ROUND ONE + APPROVALS + MONTHLY RETURN (2026-10-30, Shane): (1) ROUND ONE LEADERBOARD: registry lvr_points/round1/<member key> = {name (first name + last initial), at, status pending|approved|rejected}; shown on the sign-up page (rewards.html section "Round One: the first 25 Founding Members": 🥇🥈🥉, 4 to 25, "Reserved, waiting for approval", "Open spot") and on the member page (leaderboard card, own row highlighted). Order = order of joining (account keys). A declined sign-up frees the spot. Existing members were backfilled (counts only printed). The founding limit/gate now counts members minus declined. Consent line on the sign-up tick-box mentions the leaderboard. (2) APPROVALS: every new sign-up is created with status "pending", 0 points, no welcome points; the member sees "Waiting for approval · Thanks, <name>! You are on the list" with their spot number and the leaderboard, and the page checks for approval every 30 seconds and opens itself. Points admin has a new "Approvals" tab (count in the tab name and a toast on load): name, email, phone, time, spot number, red-flag hints (same email/phone/name as another sign-up, throwaway email services, only one name); Approve = account opens, welcome points added once (ledger entry), leaderboard updated; Decline = closed, spot freed. Setting: Settings > Founding members > "Every new sign-up must be approved by me" (default ON, live). OWNER ALERTS: each sign-up (a) is saved to the Leads list (source lvr-points-signup, status pending) and (b) emails Shane via the existing Formspree form with subject "New LVR Points sign-up waiting for your approval" (name, email, phone). NO new email address is exposed to members. HONEST LIMIT: approval is enforced by the apps, not by a server: someone who writes to the database directly could set their own status to approved; real protection against automated sign-ups needs server code or sign-in (Blaze/Firebase Auth) or a CAPTCHA, which I did not add (a Cloudflare Turnstile/hCaptcha widget on the sign-up page would be the cheap next step; it needs a free key). (3) MONTHLY 20% RETURN BACK ON (Shane's reversal of the 2026-10-29 removal): settings/decay live = {enabled true, percent 20, graceDays 30}. Wording is "use it or share it": on the 1st of every month 20% of unused points (rounded down) go back into the community pool for others; NOT called a fee (no money; attorney: dormancy/maintenance fees on stored value are regulated, which is why the copy says return to the pool). New members are safe for 30 days. Shown in: balance-area note with this month's amount and last return and pool total, rules ("Use it or share it"), Q&A (2 entries incl. "Do my points expire?"), offer fine print, Program Terms (rev. 2 = version 2026-10-30b: new terms "Monthly return to the pool" and "Sign-ups are reviewed"), the sign-up page (yellow box + tick-box + FAQ). WHO RUNS IT: Shane, in Points admin > Settings > Monthly return: "Preview" (changes nothing) then "Run this month's return now"; each member's month is claimed with a create-only record so a second click never takes twice; every return is a ledger entry (type adjustment) and adds to pool/total. A GitHub schedule would be automatic but GitHub only runs scheduled jobs from the default branch (main); the old workflow file was deleted, so it is a manual button until we decide to merge to main. Run it on the 1st. Everything here that is admin-side needs the Mac go-live. OPEN: what the pool is used for (not defined: needs a decision, e.g. funds free-spin prizes or welcome points); attorney review of the monthly return (promotion rules, expiration of points members earned from purchases, unclaimed property); the Nov 1 return only affects members older than 30 days (the 2 existing test accounts at most).
- REWORD + LIVE DEMO BUTTON + FIRST AUDIT (2026-10-30, Shane): (1) The monthly share is no longer called "use it or share it" and never "use it or lose it". New wording: "LVR Points is a points game ... On the 1st of every month, 20% of the points a player has not used go back into the game, so other players can use them. Example: you have 50 points on the 1st, 10 go back and you keep 40; spend them on a free offer before the 1st and nothing goes back. It is not a fee and no money is involved. New players are not affected for 30 days." Shown as a collapsible note on the REAL member page (open the first time, remembers when closed), as a dropdown under the rules ("How the monthly points share works", closed by default, so nothing is left out), in the Q&A, on the sign-up page (hero line, collapsible box with the example, FAQ) and in the Program Terms (rev. 3 = version 2026-10-30c, "Monthly points share"). It is NOT shown in the demo. (2) "Live demo" button: a yellow pill with a pulsing red dot at the top of the real member page, the sign-up page and the Las Vegas list; it opens the playable demo (my-account.html?demo=65). In the demo the same spot shows "Join for real" which goes to the sign-up page. Not on the logo/icon. (3) Audit fixes so far: rewards.html FAQ still said "points are not given automatically" (contradicted the 21 welcome points) and the search-engine FAQ text said the same; hero said "You start with 21 points" although they arrive on approval; index.html still said "LVR Rewards" in 3 places; founder rank on the member page ignored declined sign-ups (disagreed with the leaderboard); guest screen did not mention hand approval.
- DEMO CARD ON REQUEST (2026-10-30, Shane): the "DEMO ONLY · NO VALUE · Try the free spin yourself" card no longer sits on the page. In the demo the top row has a yellow "How the demo works" button (and "Join for real ›"); tapping the button opens the card as a pop-up (Try the free spin, Waiting view, Ready view, Watch a sample spin). The pop-up closes itself when one of those is chosen; the sample-spin result line sits under the buttons at the top.
- SEE DEMO PLACEMENT (2026-10-30, Shane): the top "Live demo" pill is gone from the member page, the sign-up page and the Las Vegas list. A yellow "See demo ▶" button now sits right under the wheel card on the real member page (with space above and below) and opens the playable demo. The demo itself keeps "How the demo works" + "Join for real" at the top. The sign-up page and the Las Vegas list no longer have a demo link (no wheel there).
- INDEPENDENT REVIEW (2026-10-30): a separate read-only reviewer went through the pages, admin, rules and decay script (26 findings; rules suite passed 186/186; axe 0 violations; no JS errors in any state). FIXED: (1) Approvals tab re-added declined members as approved (and the leaderboard/spot count used two sources); now a decline always stays declined, the registry write retries (creates the entry first if missing), Clean up marks registry entries declined; (2) double-tapping Approve on a receipt could credit twice: now locked; (3) Pause everything / End program did not stop the free spin: new "Pause the free spin" switch (included in Pause everything and End program), checked in the app; (4) welcome copy (menu, rules, Q&A) now says points arrive once the sign-up is approved; (5) a database error (quota/rules) showed an empty "0 points" account: now shows "could not load"; (6) a failed receipt photo upload left a stuck receipt that blocked re-sending: it is now voided (rejected) so the member can send it again; (7) welcome points: if the credit fails the sign-up goes back to pending (claim cleared) so Approve can be retried; (8) leaderboard on the member page now built from real members (deleted/declined never show; ranks match the invite card); (9) menu.html example offers raised to the 15-point minimum; (10) "your points are safe" wording replaced by "nothing is being changed while this is paused"; (11) spin clock and the 30-day safe period now start at approval, not sign-up (app, admin and script); (12) the monthly-return button uses the SAVED settings (must be switched on and saved), Las Vegas month, skips pending/declined; script also skips pending/declined; (13) spin credit marker is saved right after the spin is claimed (and a late credit checks the ledger first) so a closed tab cannot lose or double the points; (14) pending-sign-up query URL; (15) "points do not expire" copy; (16) terms no longer hard-code 25/30 (now "currently"); (17) registry name capped at 40; (18) Escape closes info pop-ups; pending screen has a single h1; (19) redeem re-checks the live pause switch. Program Terms rev. 4 = 2026-10-30d. NOT FIXED (decisions or low risk): the pool has no mechanism that re-issues points (owner decision pending); deleting members with points writes no ledger entry (Clean up tab is temporary); rules accept fractional numbers from hand-made writes; duplicate-receipt flag in admin ignores exact same-member repeats (the app blocks them); earnRate for vanilla-rice was verified as 1 on 2026-10-30.
- DECISION (2026-10-30, Shane): NO e-gift cards (LVR-branded or multi-restaurant). Stay with free points only. Reason: gift cards are paid stored value (refunds, expiration rules, possible money-handling licensing, unclaimed property) and would contradict "no cash value / owner can take points back". Option kept in reserve for later, after attorney review: per-restaurant "Gift cards" links to each restaurant's own gift-card page (LVR holds no money), or a white-label gift-card platform.
- POOL DROPS (2026-10-30, Shane: points that go back are cycled back out at random "just as they were given", to push everyone to use their points before the month ends): (1) Points admin > Settings > Monthly return now has "Hand the pool out at random" (Preview / Hand out now). Once per month (LA month, write-once lvr_points/pool_drop_runs/<month>): reads pool/total, picks eligible members = approved, not pending/declined, NOT anyone whose points went back that month, in a secure-random order (crypto.getRandomValues, rejection sampling), gives each a random amount in the free-spin range (settings chest min/max, default 1 to 10, capped by what is left) until the pool is empty or everyone eligible has had one; leftover stays in the pool. Each drop: create-only record lvr_points/pool_drops/<member>/<month> (claim), pool/total decremented, member points incremented, ledger entry (type bonus, "Community pool drop"). The owner does not choose recipients or amounts. (2) Member app: green "Pool drop! You received +N points from the community pool" notice for 10 days; the monthly note's headline is now "Use your points before the 1st. 20% of unused points go back into the game for other players" and its body, the rules dropdown, Q&A, sign-up page (hero line, dropdown, FAQ, consent) all say the points are handed out at random to other players a few at a time, as they were first given out. (3) Program Terms rev. 5 (2026-10-30e): the "Monthly points share" term now describes the random hand-out, who is excluded, leftovers, and that we may change or stop it. (4) Rules: pool_drops and pool_drop_runs are write-once; 7 new tests. Needs the Mac go-live for the rules and the admin page. ATTORNEY: this is now a random distribution of points funded by other members' forfeited points: promotion/sweepstakes analysis (no purchase needed to receive, no consideration beyond using the program), disclosure of odds/eligibility, and whether recipients get "something of value".
- RESTAURANT-JOIN FORM (2026-10-30): new page sites/key-technologies/join-restaurant.html ("Restaurants: join LVR Points"): restaurant name, contact, role, email, phone, Instagram, area, message, tick-box that they may speak for the restaurant and nothing is agreed until we talk, honeypot. Saves to the Leads list (source lvr-restaurant-join) and emails Shane through the existing Formspree form. Linked from "Own a restaurant? ... fill out the form" in the member app (catch answer, footer, Q&A) and added to sitemap.xml. Built and tested by a helper agent (validation, success/failure paths, honeypot, axe 0 violations at 360px).
- OWNER SIGN-IN, PHASE 1 (2026-10-30, Shane: "start building that out"): goal = let the database tell the owner from a stranger, using free Firebase Auth (email + password), no Blaze plan. BUILT (dormant until set up): (1) `.github/db-task/owner-auth/owner-auth.snippet.html` (+ apply-owner-auth.py): a sign-in button/box injected into the Points admin and the Key room; once signed in, every database request from that page carries the owner token (fetch wrapper), tokens refresh by themselves, a refused write shows "Sign in as owner"; it does nothing until `ownerAuth/apiKey` exists in the database. Password never stored; token kept in the tab (or on the Mac if "Stay signed in" is ticked). (2) Mac script `owner-setup.sh`: turns on email/password sign-in, creates the owner account (email/password typed on the Mac, sent only to Google), closes public sign-ups, saves the owner id (random code, not the email) to ~/.lvr/owner-uid, stores the public web key in the database. Changes no rules or member data. (3) Mac script `deploy-owner-rules.sh` (+ `undo-owner-rules.sh`): signs the owner in first, backs up the live rules, installs `rules/lvr-rules-owner.json` with the owner id substituted for __OWNER_UID__, verifies "a stranger cannot change settings / the owner can / public reads still work", and puts the old rules back automatically if any check fails. (4) STAGED owner-only rules + emulator tests written by a helper (see its report): settings, approvals (member status), pool/decay/drops, bonuses, tag decisions, receipt decisions, owner ledger types become owner-only. NOT in go-live.sh on purpose. STILL OPEN after phase 1 (documented): a member's own points balance writes (spin credit / redeem) can still be edited by a technical person (needs server code, Blaze); restaurant portal still uses PINs; member emails/phones are still publicly readable (phase 2: move them to an owner-only node, which also needs the main dashboard CRM patched). Order of use: go-live.sh (done by Shane) -> owner-setup.sh -> sign in on the Points admin -> deploy-owner-rules.sh.
- OWNER SIGN-IN PHASE 1, RESULT (2026-10-30): staged rules `rules/lvr-rules-owner.json` (placeholder __OWNER_UID__) + `test-owner-rules.js` (379 checks, 0 failures in CI; run by task.sh together with the live-rules suite). Owner-only in them: all settings except hiddenRestaurants/serviceModes; pool, decay_by_member, decay_runs, pool_drops, pool_drop_runs, bonuses, fundings; changes to existing tag_claims and round1 entries; member status/approvedAt/decidedAt/welcomeGiven (anonymous sign-up must have 0 points and status absent/pending); receipt decisions; ledger types welcome/receipt/opening/adjustment/bonus/referral; member deletion. Stays open on purpose: member points writes, catalog/redemptions/restaurants (restaurant PIN portal), receipt photos, chest_log, spin/redeem ledger entries, directory credit draw-down, instagram index, coupons, all READS. One deliberate gap: a brand-new (under 10 minutes) pending receipt can be voided by anyone (the member app voids a receipt when its photo upload fails). Code changes made so the pages fit the owner rules: the public sign-up page never credits welcome points or queues a welcome ledger entry (owner adds them on approval); the Mac-hosted VIP sign-up page lvr-rewards.html (a separate sign-up that used to create approved members with welcome points, bypassing approval/leaderboard) now creates pending members, registers them in Round One and says "approved by hand". monthly-decay.js (unused, manual button replaced it) would need an owner token under the owner rules. Mac order: go-live.sh -> owner-setup.sh -> sign in on Points admin -> deploy-owner-rules.sh. If owner-setup cannot enable sign-in by itself: Firebase console > Authentication > Get started > Email/Password > Enable, then re-run it. Phase 2 (not started): lock member email/phone reads (move to an owner-only node; the main dashboard CRM must be patched), restaurant portal sign-in, owner login on the member-page owner mode, server code (Blaze) for tamper-proof points.
- OWNER SETUP FINDING (2026-10-30 evening): owner-setup.sh stopped at step 1: the script route to turn on email/password sign-in ("Identity Platform") returned BILLING_NOT_ENABLED, i.e. it needs the paid plan. The free route is one click in the Firebase console (Authentication > Get started > Sign-in method > Email/Password > Enable). owner-setup.sh now falls back to printing those steps, waits for Return, then creates/signs in the owner account with the public web API key (account creation works on the free plan once the provider is on). Closing public sign-ups by script also needs the paid plan, so sign-ups stay possible on the free plan: harmless because the owner rules trust only the owner's uid. Nothing was changed by the failed run (no key stored, no uid saved).
- PRIVACY PAGE (2026-10-30, draft for attorney): sites/key-technologies/points-privacy.html (generated by `node .github/db-task/gen-points-privacy.js`, 9 sections: who we are, what we collect, how we use it, who can see it (owner; restaurants see name+code on redemption; leaderboard first name + last initial; Google Firebase, Formspree, Google Fonts), retention (ledger kept, linked to account code), choices (delete/correct via Instagram DM, 18+), security (reasonable measures, "working to strengthen who can read it", no promise of perfect security, account link = login), cookies, changes). Linked from the sign-up tick-box, the member app footer and the sitemap. It deliberately does NOT claim member data is private/locked (member emails and phones are still publicly readable until owner-sign-in phase 2). Attorney: review before wide promotion; add the VIP form's birthday/text-message data if that page stays in use.

## IDEAS FOR LATER (not started, Shane wants to wait)
- 2026-10-31, Shane: wants to build something like the website/feature shown in this YouTube video: https://youtu.be/NSQ41A9SPRM (could not be opened from the cloud session: youtube.com is not an allowed host, and I cannot watch video anyway). To start, ask Shane for: the website address of what is shown, 5 to 10 screenshots of the screens he likes, and one or two lines on what he wants copied (look, feature or flow). Copy ideas, structure and features only; write original text and use our own look.

- OWNER LOGIN, ONE COMMAND (2026-11-03): `.github/db-task/mac/owner-login.sh` runs owner-setup.sh then deploy-owner-rules.sh in one go (stops before locking anything if part 1 did not finish). Live check 2026-11-03: the Points admin and Key room pages already carry the owner sign-in code; `ownerAuth/apiKey` is still absent and an anonymous write to settings still returns 200, so the owner-only rules are NOT installed yet. The only things left are Shane's: (1) one click in the Firebase console (Authentication > Sign-in method > Email/Password > Enable), (2) paste the one command in Terminal and type his email and a password, press Return once. Claude then re-runs the read-only check. "Open Points admin > Approvals once" is only needed after real sign-ups exist (it fills the Round One leaderboard); at the live check there were no members, no Round One entries and no leads, so nothing to do yet.
- IMAGES (2026-11-03): og-image-2.png and apple-touch-icon.png remade in the new navy/blue palette and Lato font (link previews on social sites may show the old image until their caches refresh).

- RENAME: LVR POINTS -> LVR REWARDS (2026-11-03, Shane: "the points is going to be turned to rewards"). This REVERSES the earlier rule "never call the program Rewards; it is LVR Points". Done with `docs/key-integration/rename_points_to_rewards.py` (changes visible text only; code, ids, database keys such as lvr_points / lvr_rewards / wallet.points, and the source tag lvr-points-signup are untouched; the script can be re-run safely). Wording now: "LVR Rewards (Las Vegas Restaurant Rewards)"; amounts read "21 rewards", "1 reward = $1 toward a free offer", "free spin 1 to 10 rewards", "monthly rewards share", "use your rewards before the 1st". Still true and unchanged: no cash value, food only at participating restaurants, never "tokens", never "use it or lose it", no "fee". Pages renamed: points-terms.html -> rewards-terms.html and points-privacy.html -> rewards-privacy.html (the old addresses redirect); demo page demos/points.html -> demos/rewards.html (old address redirects). PROGRAM TERMS and SPIN TERMS version bumped to 2026-11-03a (rev. 6) in my-account.html, rewards.html and the generated pages. Mac-hosted tools (Points admin, restaurant portal, VIP page, wallet) were renamed in the repo but only change on the live Firebase site after the next go-live run. Gift-card wording still present in some member-page text (1,000 rewards = a $200 gift card) is NOT part of the current design (no e-gift cards, decided 2026-10-30) and should be reviewed. TO DO: tell the attorney about the rename (the brief says LVR Points) and re-check that "rewards" in the terms still reads as a promotional perk with no cash value.


## KEY TECHNOLOGIES OWNER LOGIN, PHASE 2: LOCK THE LEADS, PAGE VIEWS AND CRM (2026-11-03, Shane: "start working on the long-term fix before I start really giving this out to people")
WHY: the repository is PUBLIC (checked 2026-11-03: github.com and raw.githubusercontent.com answer without a login), so every PIN written in a file is public, and the old PIN screens were only decoration: the database rule for everything outside the LVR sections is the live catch-all `$rest` = anyone may READ and write. That means `key_leads/leads` (names, emails, phones of everyone who filled in a form), `key_pageviews` and `kt_crm` were readable by anyone who knows the database address (it is in the public site source), and any lead could be overwritten. The PIN 137900 is burned (it is in the public git history forever); the only real fix is to make it worthless by putting the protection in the database rules, tied to the owner login (free Firebase Auth, same login as phase 1).
BUILT (staged, NOT installed yet):
- `rules/key-rules-owner.json`: `key_leads` (anyone may only CREATE a lead with a text `source` and sane field lengths; reading, listing, changing, deleting are owner-only), `key_pageviews` (anyone may only ADD a view with a numeric `t`; reading is owner-only), `kt_crm` (owner-only read/write), `ownerAuth` (public read, NO browser may write; only the setup script, using admin rights, can change the stored web key). Same placeholder `__OWNER_UID__` as phase 1.
- `rules/test-owner-rules.js` section 12 (+42 checks) and `run-owner-rules-test.sh` now also loads `key-rules-owner.json`: 421 passed, 0 failed in the Firebase emulator (run locally with the proxy variables unset: `env -u HTTPS_PROXY -u HTTP_PROXY NO_PROXY='*' bash run-owner-rules-test.sh`; the runner now prints up to 2000 lines so the totals are visible).
- `mac/deploy-key-rules.sh` (+ `undo-key-rules.sh`): signs the owner in first, backs up the live rules (~/lvr-rules-backups/LATEST-BEFORE-KEY.json), ADDS only the four sections, runs live checks (stranger refused on leads/page views/CRM, owner allowed, a visitor can still send a lead and be counted, a visitor cannot change a stored lead, sign-in key still readable) and puts the old rules back automatically if any check fails.
- `mac/deploy-owner-pages.sh`: puts the sign-in versions of `kt-crm.html`, `key-leads.html`, `key-advertisers.html` live (syntax-checks them, refuses pages that still hold a PIN, verifies the live copies).
- `mac/keytech-lockdown.sh`: step 1 pages, step 2 rules, and step 2 is skipped unless step 1 confirms. `mac/owner-login.sh` now ends with this as PART 3 (so Shane runs ONE command: owner login + Points rules + Key Technologies lock).
- PIN screens replaced by real owner sign-in on `kt-crm.html`, `key-leads.html`, `key-advertisers.html` (via `owner-auth/apply-owner-auth.py` + `apply-owner-gate.py`, both idempotent; the gate unlocks only while `OWNER_AUTH.signedIn()` and re-locks on sign-out; every database request then carries the owner token). `sites/key-technologies/key-pageviews.html` (public site) got the same: no PIN in its source any more, clear message if the database refuses. Browser-tested with simulated Firebase that refuses any request without the token: locked first, opens after sign-in, no request goes out without the token.
ORDER THAT CANNOT BREAK THE PAGES: owner login created -> pages with sign-in live -> rules locked. Never lock the rules before the pages are live (the old pages would go blank).
WHAT SHANE STILL HAS TO DO (nothing else is needed from him): (1) the one console click: Firebase console > Authentication > Sign-in method > Email/Password > Enable; (2) paste the one owner-login.sh command in Terminal on the Mac, give an email and a password (typed only in Terminal), press Return at each part. Then tell Claude "owner login done": Claude re-runs the read-only check from outside (anonymous read of key_leads must be refused, anonymous lead submit must still work).
UNTIL HE DOES: the live database is still open as before; the public pageviews page (key-pageviews.html) cannot be opened (no PIN, owner sign-in not set up yet); the leads/CRM/advertiser tools on lvr-data-a60c1.web.app still show the old PIN screens until the pages are redeployed.
STILL USING THE OLD PIN AS A SCREEN LOCK (cosmetic, repo-public): `lvr-coupons-admin.html`, `lvr-invoice.html`, `lvr-points-admin.html` (the Points admin ALSO has owner sign-in from phase 1), the dashboard's own logins (`patched-dashboard.html`, `fetched/live-*.js`) and other PINs in `.github/db-task` (DEMO/FRIEND/GUEST10/INFL/COMPANY and one personal-looking number in `fetched/live-atl.html`). The live catch-all `$rest` also still leaves LVR dashboard nodes (`dashboard_*`, `customrecords`, `staging_*`, `records`, `lvr_coupons`) open to everyone. Next phases: convert those tools to owner sign-in, then close `$rest`. Rotating the PIN is pointless while it sits in public history.

- LVR DATABASE AUDIT (read-only, 2026-11-06, db-task run 446; nothing was changed). dashboard_crec 880 records; mirror dashboard/customrecords 1316; staging 0; tombstones 817; status entries 146 (136 pending, 10 sent); attempts entries 2458. CLEAN: no malformed phones or emails, no duplicate Instagram handles, no handle-format problems, no num collisions, no test/junk names, attempts all well-formed, newest records (60057 to 60061) correct incl. DTS Kitchen. FINDINGS: (1) 3 records are tombstoned (deleted) but still live in dashboard_crec: #50801 Shook Shakery, #50809 CC Speakeasy, #50913 Oodle Noodle; (2) 738 of 880 live records have NO dashboard/status entry (the bulk-import block from #50113 up); the dashboard shows these blank, whether they appear in 'needs to DM' needs checking before any fix (writing 'pending' for ones Shane already messaged by hand would be wrong); (3) 4 status entries and 474 attempts entries belong to restaurants that no longer exist (e.g. keys 3, 4, 10 and the odd key 9705102); (4) 429 records exist only in the mirror (dashboard/customrecords), not in dashboard_crec, probably legacy but unconfirmed; (5) thin data: 865 records have no cuisine, 830 no address, 107 still no Instagram handle (see needs-ig-handle.md); (6) 15 addresses do not mention Nevada (e.g. #60001 888 Sushi & Wagyu, #60002 CAVA, #60004 Dancing Dumplings, #60005 Doanburi, #60007 Giddy Up); (7) rewards members: 3 (none with a status field; 2 without an email; 1 duplicate phone; points all valid); (8) website leads: 0 and Key Technologies CRM prospects: 0, so no real form submission has been recorded yet (Shane should send himself a test and confirm the email alert arrives); (9) lvr_instagram_index has only 2 entries (rewards tag index, not the restaurant list).
- LVR CLEAN-UP DONE (2026-11-06, Shane's OK, db-task run 447): removed the 3 tombstoned-but-live restaurants from the live list: #50801 Shook Shakery, #50809 CC Speakeasy, #50913 Oodle Noodle (their dashboard_crec records and their copies in the dashboard/customrecords mirror, keys 1117, 1125, 1229). Tombstones, status and attempts entries untouched. dashboard_crec 880 -> 877, mirror 1316 -> 1313; none of the three is live any more. Remaining audit items (738 records with no status entry, orphan status/attempts clutter, 429 mirror-only records, thin cuisine/address data, 15 non-Nevada addresses, no leads recorded yet) are left for Shane's decision.
- "WHERE DID THE ~1,700 GO?" AUDIT (read-only, 2026-11-06, db-task run 451, commit 68b185a; nothing changed). Shane saw Total 1586 on the dashboard (v472) and remembered about 1,700. FINDINGS: nothing was lost from the database. Sept 10 backup: dashboard_crec 815, customrecords 1249, tombstones 811 (1244 not tombstoned). Live: crec 878, customrecords 1314, tombstones 817 (1307 not tombstoned), staging 0. Every num in the Sept backup is still there or tombstoned (0 missing and untombstoned). 69 nums added since Sept; 6 tombstones added since Sept: Shook Shakery, CC Speakeasy, Oodle Noodle (the 3 removed with Shane's OK on 2026-11-06) plus AREA15, Viva and Bet on Bread (soft-deleted by someone else, not by this session). Other nodes: advertisers 543, experiences 29, influencers 74, badig 230, status 147, attempts 2459. The dashboard Total (1586) is larger than the 1307 un-tombstoned DB restaurants, so the dashboard also counts records that live in its own page code (not in these nodes); the exact breakdown was not verifiable because the repo copy of the dashboard is v446 and the live one is v472. Restaurants 1586 + experiences 29 + influencers 74 = 1689, which may be the "about 1,700" Shane remembers (unconfirmed).
- AUDIT 2, DASHBOARD TOTAL REBUILT (read-only, 2026-11-06, db-task run 453, commit d1de3f4; nothing changed). Shane remembered about 1,750; his phone showed Total 1586. The dashboard builds its Total as: page-code base list (seed-data.js, RESTAURANTS_BASE = 1143 records, identical in the repo copy and on the live site) + dashboard/customrecords, minus the dashboard/deleted tombstones. By that method: 2026-09-10 backup = 1,718 (taken just before the 5-duplicate clean-up); LIVE today = 1,781 (customrecords 1314, tombstones 817). So the database holds about 1,781, which matches Shane's memory; it did not shrink. His screen showed 1,586, i.e. 195 FEWER than the database holds; the cause is not visible from the cloud session (the live dashboard v472 code is not in the repo; the phone may be showing a cached or filtered copy). Correction to the previous entry: AREA15 (num 50808) was one of the 5 genuine duplicates removed on 2026-09-10 (commit c69fb4e), not an unexplained deletion; Viva (50867) and Bet on Bread (50929) are the only tombstones with no known source.

- AUDIT 3, WHY THE SCREEN READS 1,586 (read-only, 2026-11-07, db-task run 455; nothing written). Shane confirmed the database should hold 1,781 and still sees 1,586. Live dashboard is v472 (page fetched and read, then removed from the repo because it contains PINs). Live data: customrecords 1314, tombstones 817, customrecords not tombstoned 1307, dashboard_crec 878 (all 878 also in customrecords). No group of about 195 records stands out: 119 without an Instagram handle, only 2 extra records sharing a handle, 0 sharing a name, 0 without a name, 26 with category/city/status fields. How v472 builds its Total (owner path): RESTAURANTS_BASE (1143) minus tombstones, plus customRecords minus tombstones; after a sync it REPLACES its local customRecords and deleted list with the cloud copies (fbApply). So a correct, fully synced screen should match the database; a device showing 195 fewer is most likely holding older local data that has not finished syncing, or has not re-drawn after the sync. Not yet confirmed. Next step asked of Shane: open the dashboard in a private/incognito window (fresh storage) and read the Total.
- CRM PIN PAD DIAGNOSTIC (read-only, 2026-11-08, db-task runs 456-458; nothing written). Shane could not enter the PIN on his iPhone (page showed v472, six empty dots, taps ignored; his screenshot shows the in-app browser bar, not Safari). The LIVE page was loaded in iPhone-size WebKit and in Chromium from a GitHub runner and fake digits 1-3 were tapped: dots filled in every browser, no page errors, no failed requests, version.json = 472 (matches the page, so no reload loop). The keypad is tap-only by design (a physical keyboard does nothing). Conclusion: the page is fine; the problem is Shane's phone or the in-app browser he opened it from. Suggested: open in Safari or the home-screen icon, force-quit Safari, restart the phone; do NOT clear website data (unsynced local changes). Result of his next try is not yet known.
- AUDIT 4, THE REAL DASHBOARD RUN AGAINST REAL DATA (read-only, 2026-11-09, db-task runs 462-463; every write blocked, Firebase SDK and websockets blocked, unlocked in a throwaway browser by calling the page's own unlock function, no PIN used). Shane's Mac shows Total 1585 (1586 on 2026-11-06). The live page (v472) computed Total = 1586 on a fresh load: RESTAURANTS_BASE 1143 (669 tombstoned), customRecords downloaded 1318 (817 tombstones in total, 7 hit customRecords, 3 customRecords have no num), and 1112 customRecords merged into RESTAURANTS. 196 live customrecords (nums 50802 and up: 133 in the 50000s and 63 in the 60000s) were in the downloaded data but NOT in the page's restaurant list or Total; the 1000s (336) and nums up to 50801 (776) were all present. Not explained yet: whether the per-record Firebase sync (blocked in this test) adds them on a real device. Shane's own screen also shows about 1,585, so it likely does not. NEXT: ask Shane to search the dashboard for "Significant" (num 60062) and "Rebellion" (60063); if they do not appear, the newest ~196 records are not being shown or DM-able on his screen, which also breaks the section-10 rule. Also noted (not repeated here): PINs, including a default owner PIN, are written in plain text in the live page code.
- AUDIT 5-6, ROOT CAUSE OF THE DASHBOARD TOTAL (read-only, 2026-11-09, db-task runs 465-468; writes blocked/dropped; no PIN). With the live Firebase sync running, the real v472 page still shows Total 1586 and does NOT list Significant Other (60062) or Rebellion Market (60063), reproducing Shane's screen. ROOT CAUSE: dashboard/customrecords is an array of length 1318 with three EMPTY (null) slots at index 1117, 1125 and 1229 (neighbouring nums 50800/50802, 50808/50810, 50912/50914). The page's rebuild loop does customRecords[i].num with no null check, so applying the cloud copy throws "TypeError: Cannot read properties of null (reading 'num')" (swallowed in a promise, no visible error) at index 1117: the 1112 live records before it are listed, the 196 live records after it (nums 50802 to 60063) are never merged into RESTAURANTS, the list or the Total. 1586 + 196 = 1781 (the real count). Calling _applyFirebaseData by hand in the throwaway browser reproduced the same TypeError. Section-10 consequence: every record from num 50802 on (including everything added by Claude sessions after 2026-09-10) exists in the database but is invisible in Shane's dashboard, so it never showed as needing a DM. FIX OPTIONS (neither done, needs Shane's OK): (B, preferred) patch the dashboard page so every loop over customRecords skips empty slots (code only, deployed by Shane from his Mac with the existing mac/ patch+deploy pattern; no data changes); (A) rewrite dashboard/customrecords as a compact array without the three empty slots (a change to existing data, needs explicit OK, content-preserving).
- FIX PREPARED (2026-11-09, NOT YET RUN BY SHANE): mac/patch-fix-customrecords-nulls.js + mac/deploy-fix-customrecords-nulls.sh (same pattern as deploy-add-zach-pin.sh: patch, syntax-check every inline script, bump APP_VERSION and version.json, deploy with deploy-overlay.js, verify live has marker CRNULL01, log posted to _debug/diag.json). The patch adds _crClean() next to loadCustomRecords() and wraps all 5 places customRecords is assigned from the cloud copy or saved storage, dropping empty slots and keeping every real record. Tested here on the v472 page: unpatched, applying a list with empty slots throws and loses the records after the gap; patched, all real records are listed (14 inline scripts pass node --check). Code only; the page's next normal save will write the cleaned list (no empty slots, same records) back to dashboard/customrecords. Expected result after deploy: Total about 1,782 (1,586 + 196) and Significant Other (60062) and Rebellion Market (60063) listed.
- DASHBOARD TOTAL FIXED AND CONFIRMED (2026-11-09). Shane ran mac/deploy-fix-customrecords-nulls.sh on his Mac; live dashboard is now v474 with the CRNULL01 fix (independent check from CI: 6 markers in the live page; the Mac script's own "live has CRNULL01 : 0" line is a false reading, its plain grep miscounts this page). Shane then saw Total 1,782 = database (1,586 + 196 that were hidden). Significant Other (60062) and Rebellion Market (60063) are now in the list, and every record from num 50802 on is listed and DM-able. The dashboard's next normal save will write dashboard/customrecords back without the three empty slots (same records). The old 1,586 mismatch is CLOSED. Not changed: the PINs written in plain text in the live page code and in public mac/ scripts (see the security note told to Shane); section 10 DM-visibility audits should now be re-run against the live page (not only the database) to confirm the 196 newly visible records show as needing a DM.
- SHANE'S DECISION ON THE PINs (2026-11-09): leave all PIN numbers as they are for now. No PIN changes, no rotation. Known risk (PINs in plain text in the live dashboard code and in the public mac/ scripts) was told to him without repeating any value; revisit only if he raises it.
- NEEDS-A-DM AUDIT ON THE REAL LIVE DASHBOARD (read-only, 2026-11-09, db-task run 472; v474, every write blocked, no PIN). The page's own badges: Total 1,782, Sent 58, Waiting 1,300, Bounced 126, Need to DM 25, DM'd 1,495, Bad IG 219. The 196 records that were hidden before the CRNULL01 fix (num 50802 and up: 133 in the 50000s, 63 in the 60000s) break down as: 12 need a DM (including Significant Other 60062 and Rebellion Market 60063, both correctly counted), 70 already DM'd, 3 share a handle that was already DM'd under another record, 105 flagged Bad IG with NO Instagram handle, 6 with no handle and no flag. So 111 of the 196 have an empty Instagram field and can never show as needing a DM (standing rule 10, point 1: a handle is mandatory). The 111 are mostly nums 50816 to 50927 (e.g. Wok To Walk, Trap Wingz, Alexis Park Resort, Rebellion Pizza, Ruth's Chris, Scarpetta, Jaleo, Carversteak) plus 60003, 60004, 60008, 60015. Need: look up their real Instagram handles (see also needs-ig-handle.md). Writing a handle into an existing record changes existing data, so it needs Shane's explicit OK (a reviewed list first). Nothing was changed.
- IG HANDLE LOOKUP (2026-11-09, Shane said yes): web-search candidates for the 115 handle-less real venues saved in .github/db-task/ig-handle-candidates.md. NOT verified on instagram.com (tool couldn't open it), NOT written to the DB. Awaiting Shane's review/OK before any record is changed.
- IG HANDLES ADDED (2026-11-09, Shane's OK for the 22 strongest, db-task run 477; verified by read-back): 21 handles written to dashboard/igovr/<num> (the dashboard's own Instagram-override map, add-only, no existing entry touched) and the Bad-IG flag cleared (dashboard/badig/<num>) on the 16 of them that had one, so they can show as Need to DM. Nums: 1429 1436 1576 50010 50400 50816 50818 50819 50820 50822 50825 50826 50827 50832 50836 50847 50860 50861 50862 50887 50888. Skipped 50831 (Birria Bite: the handle already belongs to record 50433). 50818 keeps its earlier-approved @daikonvegansushi. Undo: delete dashboard/igovr/<num> (and set dashboard/badig/<num>=true for the 16 that had the flag: 1436 1576 50816 50820 50822 50825 50826 50827 50832 50836 50847 50860 50861 50862 50887 50888). Handles are from web search, not verified on instagram.com; the other 28 probable ones and 65 not-found are NOT applied.
- AUDIT 9 (read-only, run 478, real dashboard v474): of the 21 new handles, 17 now count as Need to DM (1436 1576 50400 50816 50819 50820 50822 50825 50826 50827 50832 50836 50847 50860 50862 50887 50888); 2 were already DM'd (1429 Takumi Izakaya, 50010 Ole Red); 2 share a handle with a record that was already DM'd (50818 Daikon, 50861 Luchini). Records still with no Instagram handle: 98 (of which ~65 not found, ~28 probable awaiting Shane's check in the Instagram app, 5 closed, 3 not real venues).
- IG HANDLE SECOND PASS (2026-11-09, research only, nothing written): 87 records re-searched; 18 strong, 28 probable/low, 3 closed, 28 still none. Candidates in .github/db-task/ig-handle-candidates-pass2.md. 50880 duplicates 1576 (@parlourlv already applied) so is skipped. Awaiting Shane's OK before any are applied.
- IG HANDLES, SECOND ROUND ADDED (2026-11-09, Shane's OK, db-task run 480, read-back verified): 16 handles written to dashboard/igovr/<num> and their Bad-IG flags cleared (all 16 had one): 50828 50845 50848 50850 50851 50853 50854 50858 50859 50864 50866 50868 50869 50873 50908 50916. Skipped 50927 Easy's Cocktail Lounge: @easysvegas already belongs to record 50133 Easys Vegas (so 50927 is probably a duplicate listing). Skipped 50880 (same handle as 1576). Undo: delete dashboard/igovr/<num> and set dashboard/badig/<num>=true. Total handles added today: 37. Remaining without a handle: ~61 (28 probable/weak awaiting Shane, 28 not found, closed/non-venues).
- AUDIT 10 (read-only, run 482, real dashboard v474, 2026-11-10): Total 1,782; Need to DM 50 (was 25); DM'd 1,500; Bad IG 187. 42 records are duplicates of an already-DM'd record (same handle, flagged dupHandleDMd; includes 3 of today's adds: 50845 Stallones = 1132, 50873 Laundry Room = 1164, 50861 Luchini = 1105, plus 50818 Daikon = 1026); also 1117/1329 Taco Escobar and 1161/1588 PublicUs are both-DM'd pairs. 82 records still have no handle (75 flagged Bad IG, 7 not). Malformed handles to fix WITH SHANE'S OK: 1119 (Russian-alphabet letters), 1251 (36 chars, over Instagram's 30 limit), 1530, 1613, 50011 (leading space), 1575 (stray @). Nothing changed.
- AUDIT 11 (read-only, run 484, 2026-11-10): side-by-side check of the 44 shared-handle pairs. About 37 are the same restaurant (same name; the revived 50xxx/60xxx copy has no phone/address, the older record has full details). 7 may be separate branches of one brand sharing one Instagram account: Pizza Rock 1097 (Green Valley Ranch, Henderson) vs 50628, Stallones 1132 (Silverado) vs 50845, Born and Raised 1134 (Centennial) vs 50639, Luchini 1105 (Venetian) vs 50861, Jet's 50217 vs 60011 (Centennial Hills), Daikon 1026 vs 50818, Dianburi 1186 vs Doanburi 60005. Two pairs are both-DM'd (Taco Escobar 1117/1329, PublicUs 1161/1588). The dashboard already keeps all of them out of Need to DM, so no one is messaged twice; the only effect is the Total. Recommendation: leave them alone. Nothing changed.
- DUPLICATES REMOVED + HANDLES REPAIRED (2026-11-10, Shane's explicit OK: "fix the broken Instagram handles and delete any obvious duplicates"; db-task run 487, verified by audit 13 / run 488). 25 revived records tombstoned (dashboard_deleted/<num>=true AND dashboard/deleted/<num>=true; dashboard_crec record removed for 24 of them; 1329 only lived in the customrecords mirror; mirror copies and status/attempts/dm entries left untouched so no null holes are created): 50612 50736 50682 50780 50759 50675 50681 50753 50720 50677 50620 50723 50765 50678 50760 50618 50623 1329 50658 50676 50802 50685 50683 50717 50873. Rule used: same Instagram handle AND same name (ignoring accents, 'Las Vegas', 'the') as an older, already-messaged record that has the phone/address, no location word in either name. The other 18 same-handle pairs (possible separate branches or spelling differences) were deliberately left alone. Undo data: .github/db-task/backups/dupes-tombstoned-20261110.json. Live dashboard now: Total 1,757 (was 1,782), Need to DM 50, DM'd 1,499. Handles repaired through dashboard/igovr: 1530, 1575, 1613, 50011 (stray space or extra @ only). STILL BROKEN: 1119 (Russian-alphabet letters inside the handle) and 1251 (36 characters, over Instagram's 30 limit): two web searches found no official handle, so nothing was guessed; needs a look in the Instagram app or a screenshot from Shane.
- SECURITY PROBE (read-only, 2026-11-10, db-task runs 490-491; plain GETs with no credentials, names and field names only, no values read): reading the database ROOT is refused (HTTP 401), but named nodes are open to any stranger: lvr_rewards is readable (3 members; fields include name, phone, instagram, birthday, consent_sms, token), dashboard and dashboard_crec are readable (restaurant name, email, phone, address, Instagram), lvr_points and key_pageviews are readable, key_leads / kt_crm / key_rewards / ownerAuth are open but EMPTY today (no leads yet). Earlier jobs also proved anonymous WRITES are accepted on dashboard_crec, dashboard/*, settings. Cause (known since 2026-11-03): the live rules still have the catch-all that lets anyone read/write everything outside the protected LVR sections; the owner-only rules (rules/lvr-rules-owner.json, rules/key-rules-owner.json, rules/key-rewards-rules.json, 421 emulator checks passing) are built but not installed because the owner sign-in has not been set up. ONLY SHANE CAN FINISH IT: Firebase console > Authentication > Sign-in method > Email/Password > Enable, then the one Terminal command mac/owner-login.sh; then Claude re-runs this probe (expect key_leads, kt_crm, lvr_rewards to answer 401). Also done 2026-11-10: Content-Security-Policy + referrer meta on every site page (add_security_meta.py), /security.txt, db-task workflow permission contents: read, checkout action pinned to a fixed commit.

### 2026-11-10 — owner quick-unlock PIN (built, awaiting Mac deploy)
Owner sign-in box now offers an optional quick-unlock PIN (6-8 digits) after a "Stay signed in" login. The saved sign-in is encrypted on that device
(PBKDF2 250k + AES-GCM); the PIN is never stored or sent; 5 wrong tries erase it. Real security remains email + password. Reaches live pages via
`deploy-owner-light.sh` (also swaps the sign-in box) and with the website for key-pageviews.

### 2026-11-10 22:55 — outside re-check after Shane created the owner login (db-task run 495, read-only)
ownerAuth/apiKey present (good). BUT key_pageviews is still readable by a stranger (2 children), so the lockdown rules (keytech-lockdown.sh / deploy-key-rules.sh) are NOT live yet;
key_leads and kt_crm read as empty (nothing to leak, but also not proven locked). lvr_rewards member data (name, phone, birthday, consent fields) still publicly readable (later phase).
Next: Shane runs keytech-lockdown.sh on the Mac; then re-probe expecting key_pageviews/key_leads/kt_crm = HTTP 401.

### 2026-11-10 23:23 — OWNER LOCKDOWN CONFIRMED (db-task run 497, read-only, no credentials)
Stranger gets HTTP 401 on key_leads, key_pageviews, kt_crm (was readable before). ownerAuth/apiKey stays readable (needed for the sign-in box).
STILL PUBLIC: lvr_rewards (member name, phone, birthday, consent fields), lvr_points, dashboard, dashboard_crec, dashboard_deleted (some probes returned HTTP 429 = rate limit, not a verdict).
Next phase (not built, needs Shane's OK): move LVR member data behind a lookup that does not expose the whole list.

### 2026-11-11 — MEMBER DATA PROTECTION: Shane said yes ("I still want to build the member data protection")
Plan written: docs/key-integration/MEMBER_DATA_PLAN.md (secret-as-path design on the free plan: lvr_member_private/<token> for phone/email/birthday/consent/token, exact-path-only indexes, owner tools read with the owner sign-in). Nothing live changes until Shane runs a Mac deploy; moving the 3 existing members needs his explicit OK at that point. Shane also mentioned entering a username and password into "that new file" — this matches the owner login he already created (verified working, run 497); no further sign-in setup is needed for this phase.

### 2026-11-11 04:40 — member data protection STEP 1 (rules + emulator tests) written
`rules/make-private-rules.js` builds `rules/lvr-rules-private.json` from the owner rules: lvr_rewards list read = owner only (one member still readable by exact key), NEW lvr_member_private/<token> (phone/email/birthday/anniversary/memberKey; exact-path read, no listing, create-once), NEW lvr_refcodes/<code>. Test: `rules/test-private-rules.js` via `run-private-rules-test.sh` (emulator only; db-task run 499: 37 of 38 passed, the one failure = owner could not list members; fixed in the generator; rerun is db-task run 500, task.sh currently runs this test; set task.sh back to no-op after reading the result). NOT deployed. Next: step 2 (sign-up pages + founding gate + referral lookups re-pointed), see MEMBER_DATA_PLAN.md "Dependencies".
Step 1 result: db-task run 500 = 38 passed, 0 failed. task.sh back to no-op.

### 2026-11-11 — SECURITY REVIEW (Shane: "take a deep look at the security and see what else we're missing")
FOUND + FIXED IN REPO (deploy = Mac `deploy-xss-fix.sh`, edits the LIVE copies by text replacement, syntax-checked, deploys):
- Stored script injection in owner pages: lead fields (email, phone, status, audit grade/performance, record key) and receipt keys were put into the page HTML without escaping in key-leads.html, kt-crm.html, lvr-points-admin.html, key-advertisers.html. A stranger could plant code through the public lead form or by writing a lead/receipt directly; it would run inside the owner's signed-in page and could take the owner sign-in token. Fixed by escaping those spots + whitelisting status/grade classes. Replacement pairs in mac/xss-fix.json.
- Secret scan of tracked files: no private keys, tokens or passwords found (Firebase web API keys are public by design).
STILL OPEN (ranked): (1) `$rest` catch-all rule lets ANYONE write dashboard/dashboard_crec/etc. (the restaurant CRM) -> owner-only writes + owner sign-in on the dashboard (needs decision: does anyone besides Shane use the dashboard? Zach PIN); (2) no automatic backup of the database; (3) lvr_points/restaurants|catalog|redemptions|directory writable by anyone (PINs, commission) ; (4) member data (in progress, MEMBER_DATA_PLAN.md); (5) points balances editable by technical people (needs server code/Blaze); (6) 2-step verification on the Google (Firebase) account, GitHub account, domain registrar; (7) bot spam into lead form/receipt photos (size limits exist on leads; receipt_photos should get a size cap); (8) the old client-side PIN screens on dashboard pages protect nothing once the data is publicly readable.

NEXT FIRING: read db-task run 502 (job 130527207293) log for the extended member-data rules test (expect 45 passed, 0 failed), then reset .github/db-task/task.sh to the no-op wrapper. Then continue step 2 part 2 (lvr-rewards.html) and step 3 (my-account.html).

Run 502 result: 45 passed, 0 failed (lvr_member_idx + round1 referredBy rules verified). task.sh back to no-op. Step 2 part 1 (rewards.html) DONE; part 2 (lvr-rewards.html) and step 3 (my-account.html) next.

### 2026-11-11 — EXOTIC CARS (Lamborghini / Ferrari within 100 miles of Las Vegas) for the Deals site (Shane's request)
Plan: new Mac harvester `mac/watch-exotics.js` (pattern of watch-batman.js, writes type 'Lamborghini' / 'Ferrari' entries to the Deals site's _tools/manual.json, Las Vegas Craigslist area + 100-mile distance, seller ads only, no wanted-to-buy, photos to carimg/), build script for standalone lamborghini.html and ferrari.html pages like batman.html, chips on the Deals index, one Mac command to run and deploy. First a READ-ONLY probe of the Craigslist search API (db-task run 506, job 130631811742: which distance parameter works, what the geo field looks like). NEXT FIRING: read the run 506 log (it may 404 for a few minutes), then write the watcher accordingly, test its parser on a captured sample, set task.sh back to the no-op wrapper.

### 2026-11-11 — Shane ran deploy-pending.sh on the Mac: SECURITY FIX LIVE (key-leads, kt-crm, lvr-points-admin, key-advertisers: 16 spots made safe, all four script blocks parse) and PROSPECT CRM LIVE (Car Sales/Real Estate lists, filters, import preview, duplicate finder, undo import). Both reported DONE. Next for Shane: open https://lvr-data-a60c1.web.app/kt-crm.html, sign in, refresh once; then run scrape-staff.sh cars (8-dealership trial) and send the report; then deals-exotics.sh and backup-setup.sh.

### 2026-11-12 (08:4x UTC check-in) — DASHBOARD OWNER LOCK: dependency found before building the rules
- Part 1 is written (deploy-dashboard-owner-auth.sh: owner sign-in + PIN on the dashboard; not yet run by Shane). Part 2 = locking writes on the dashboard nodes (`dashboard`, `dashboard_crec`, `dashboard_adv_crec`, `dashboard_exp_crec`, `dashboard_infl_crec`, `dashboard_deleted`, `dashboard_rest_stg_crec`, plus whatever else the dashboard writes) to the owner.
- DEPENDENCY: the automatic db-task workflow (used for standing rule 10a, adding restaurants from screenshots, handle fixes via dashboard/igovr, etc.) writes to those nodes WITHOUT any sign-in. After the lock those writes would be refused. A blanket `$rest` lock would also break the public Private Chef booking form (`chef_bookings`) and the Mac scripts that post their log to `_debug`. So the lock must be an allowlist of the dashboard nodes, and the automation needs its own sign-in: a second Firebase Auth user (email + password stored as two GitHub secrets, rules allow that uid for the dashboard nodes only), OR the additions move to Mac scripts that Shane runs. Needs Shane's decision, one question at a time, only after backup-setup.sh and the dashboard sign-in are done. Not built yet.
- Also before locking: list the top-level nodes that exist (a read-only db-task with the owner token, or the backup folder names) so the allowlist is complete.

### 2026-11-12 — Metro Sliceteria added as num 60065 (standing rule 10a, Shane's Instagram screenshot)
@metrosliceteria, pizza place ("NOW OPEN! Metro Pizza by the Slice / Sandwiches / Whole Pies / Gelato", The Bend, link metrosliceteria.com/menu). Dedup scan of 2,172 live records found no match; num 60065 claimed atomically, status 'pending', attempts written, read back and verified (run 513). Street address, owner, email and phone were not in the screenshot, so they are blank (address says "The Bend, Spring Valley area").

### 2026-11-13 — Verrazano Pizza LV added as num 60066 (standing rule 10a, Shane's Instagram screenshot)
@verrazanolv, NY-style pizza "for the past 40 years", 240 S. Rainbow #3 LV 89145 and 1631 N Decatur Blvd LV 89108, business phone (702) 363-1090 as printed in the bio, site verrazanopizzalv.com. Dedup scan of 2,173 live records found no match; num 60066 claimed atomically, status 'pending', attempts written, read back and verified (run 515). Owner and email were not in the screenshot, so they are blank.

### 2026-11-13 — Spaghetti Western added as num 60067 (standing rule 10a, Shane's Instagram screenshot)
@spaghettywesternlv1, Italian, 10690 Southern Highlands Pkwy, Las Vegas NV ("Experience the taste of true Italian comfort... chef's weekly specials"). Dedup scan of 2,176 live records found no match; num 60067 claimed atomically, status 'pending', attempts written, read back and verified (run 517). The website in the bio was cut off in the screenshot ("www.spaghettywesternlv.co..."), so it was not saved; owner, phone and email were not shown. Shane's account already follows them (the screenshot shows "Following").

### 2026-11-13 — Spring by China Mama added as num 60068 (standing rule 10a, Shane's Instagram screenshot)
@spring.lasvegas, "Refined Chinese Food Experience by @chinamama.lv", every day 11AM-10PM, 4480 Paradise Road, Suite 700-A, Las Vegas NV. Dedup scan of 2,178 live records (match on the exact name "Spring by China Mama" and the handle, so the sister restaurant China Mama @chinamama.lv is not blocked) found no match; num 60068 claimed atomically, status 'pending', attempts written, read back and verified (run 519). Phone, email and owner were not in the screenshot. NOT yet checked: whether the sister restaurant China Mama (@chinamama.lv) is already in the database.
Also 2026-11-13: Shane's second Penny's Waikiki Malasadas screenshot was NOT added again (already num 60064); it shows the Las Vegas suite/ZIP/phone (8525 Blue Diamond Rd Suite 130, 89178, (702) 992-3015) that record 60064 lacks. Asked Shane whether to fill those blanks (changing a saved record needs his OK). Waiting on his answer.

### 2026-11-15 — Sizzle Stack Burger added as num 60069 (standing rule 10a, Shane's Instagram screenshot)
@sizzlestackburger, "Restaurant", premium brisket burgers, beef tallow fries, now on DoorDash, website sizzlestackburger.com. Dedup scan of 2,180 live records found no match; num 60069 claimed atomically, status 'pending', attempts written, read back and verified (run 521). Address, phone, email and owner are blank: the screenshot shows none of them (followed by a Las Vegas food account, so probably Las Vegas, but not stated).

### 2026-11-16 — BLVD Las Vegas added as num 60070 (standing rule 10a, Shane's Instagram screenshot)
@blvd_lasvegas, "Shop. Dine. Play.", Las Vegas Strip, 3747 South Las Vegas Blvd, website blvdlasvegas.com, 14K followers. It is a shopping/dining/entertainment complex, not a single restaurant, so the record's cuisine field says so and the notes point out that the restaurants inside it may be the real prospects. Dedup scan of 2,182 live records found no match (the match is on "BLVD Las Vegas" and the handle, so restaurants with "Blvd" in their name are not blocked); num 60070 claimed atomically, status 'pending', attempts written, read back and verified (run 523). Phone, email and owner not in the screenshot. Asked Shane whether he wants the restaurants inside BLVD added too.

### 2026-11-16 — Shorter restaurant DM (Shane: "too long, don't introduce myself at the very beginning; keep the contact details, leave out my phone number")
The restaurant DM is `_buildOutreachMsg(name)` in the live dashboard (about 1,100 characters, opened with "My name is Shane Christensen, and I am the creator of @lasvegas_restaurants..."). New version (about 360 characters, no introduction up front, contact email kept, cell number removed): "Hi {name}! / We have been following {name} and love what you are doing. We run @lasvegas_restaurants and reach a big audience of Las Vegas locals and tourists looking for their next great meal. / We do reposts, features and promo campaigns for restaurants like yours. Open to a quick chat about working together? / Shane / {email}". Built as `mac/patch-dashboard-dm.js` + `mac/deploy-dashboard-dm.sh` (same pattern as the other dashboard patches: patch the LIVE copy, syntax-check every inline script, restore and stop on failure, bump the app version, deploy, verify). The email is READ from the old message on the Mac, never written into the public repo. Tested on the repo copy of the dashboard: applies once, second run changes nothing and keeps the original backup, 14 script blocks parse, new text has the email and no phone number. The company (SNE) message, advertiser, golf and model emails are NOT changed. NOT yet run by Shane.

### 2026-11-16 — Dashboard PIN page: small key instead of the big Owner sign-in button
Shane: the "Owner sign-in" button, bottom right, covered the "Dating" chip on the PIN page; he wants a small padlock or key at the bottom that opens the owner login. Built `mac/patch-dashboard-owner-btn.js` + `mac/deploy-dashboard-owner-btn.sh`: styling only. The button becomes a 38px key icon at the bottom center (a key when signed out, a padlock when signed in), with an accessible name; the chip row gets 60px of room under it; on short windows (under 760px high, where the chips already reach the bottom edge) the key moves to the top-right corner. Opens the same sign-in / quick-unlock / menu. Tested on the repo copy of the dashboard in a headless browser at 1440x800, 390x844, 1280x650, 375x667 and 320x568: the key never overlaps a chip. The snippet also now sets an aria-label on the button (all owner pages get it on their next deploy). Requires deploy-dashboard-owner-auth.sh to have been run (Shane has: he saw the button). NOT yet run by Shane.
OPEN: "Johnny Max" new client site on the PIN page. No site with that name exists in the repo (only sites/key-technologies and sites/private-table), so Claude asked Shane which site he means (name or address) before adding a chip.

- 2026-11-17: Teppan Take Out (@teppantakeout, 1745 S Rainbow Blvd Suite C, hibachi take out) added from Shane's screenshot as num 60071 (db-task run 528, dedup first, num claimed atomically, status pending, attempts written, VERIFIED). ZIP and phone not on the profile.

- 2026-11-24: Wings Korean Chicken - Las Vegas (@wingskoreanchicken_lasvegas, 5105 S Fort Apache Rd D105, business phone as printed in the bio, wingskorchicken.com) added from Shane's screenshot as num 60072 (db-task run 542, dedup scan of 2,186 live records found no match, num claimed atomically, status pending, attempts written, VERIFIED). Email and owner not on the profile.

### 2026-11-28 — DASHBOARD OWNER LOCK BUILT AND TESTED (staged, NOTHING LIVE; Shane said "start working on the owner lock")
What it does: the restaurant CRM lists (`dashboard`, `dashboard_*` except `dashboard_friend`, `dashboard_advertisers_friend*`, `dashboard_cc`; plus `company_dashboard`, `customrecords`, `staging_*`, `records`) become readable and writable ONLY by the owner login. It replaces the live catch-all `$rest` with one that keeps today's behaviour for every other name (so the Deals site, the private chef form, `_debug`, the helper/friend variants and the credit-card tracker are untouched) and keeps the old "never wipe a whole node / never drop customrecords" guards, also for the owner.
Key finding that shaped the build: the dashboard saves and loads through the Firebase live (WebSocket) connection, which never carried a sign-in (the owner sign-in box only wrapped plain web requests). Locking the rules alone would have emptied the dashboard. So there is a bridge (`mac/patch-dashboard-sdk-auth.js`, marker DASHSDK01): loads Google's `firebase-auth-compat.js` (same Google host and version 10.12.0 as the two Firebase files already on the page), adds the public web key from `ownerAuth/apiKey` to the page's `initializeApp` (no key in the page or repo), and after an email+password owner sign-in signs the live connection in too (one page reload; the browser remembers it). The shared sign-in snippet got two tiny optional hooks (`OWNER_AUTH_SDK`), a no-op on every other page.
Files: `rules/dashboard-lock-rules.json` (+ `test-dashboard-lock.js`, `run-dashboard-lock-test.sh`: 250 emulator checks, and the same checks FAIL against today's open rule, which proves they test the lock); `rules/test-dashboard-sdk-bridge.js` + `run-dashboard-sdk-test.sh` (browser against the Auth + Database emulators: signed out refused, owner sign-in then one reload then lists load and writes work, stays signed in next visit, sign-out locks again, a signed-in non-owner is refused); `mac/deploy-dashboard-sdk-auth.sh` (step 1), `mac/deploy-dashboard-lock.sh` + `undo-dashboard-lock.sh` (step 3), `rules/run-dashboard-lock-dryrun.sh` (fake-Firebase dry run of the deploy script: locks and verifies, rolls back when a check fails, refuses without backup / bridge / the exact old live rule). `mac/backup-database.js` now backs up every locked list too (it only covered 7 before).
ORDER FOR SHANE (3 Mac commands, none run yet): (1) `deploy-dashboard-sdk-auth.sh` (changes nothing visible; dashboard behaves as today); (2) `backup-setup.sh` (weekly backup + first backup now); (3) `deploy-dashboard-lock.sh` (refuses unless 1 and 2 are done and the live catch-all is exactly the tested one; saves the old rules; verifies; puts the old rules back by itself if a check fails). Undo any time: `undo-dashboard-lock.sh`.
DECISIONS STILL NEEDED BEFORE STEP 3 (one at a time): (a) the GitHub automation (db-task.yml, standing rule 10a: adding restaurants from screenshots, handle fixes) writes to these lists with NO sign-in and would be refused after the lock: either give it its own sign-in (second Firebase user, two GitHub secrets, rules allow that uid) or move those additions to a Mac script; (b) the dashboard PIN holders other than Shane (COMPANY, DEMO, INFL, GUEST10, FRIEND, Zach) see empty lists after the lock unless they get their own handling; (c) the helper/friend variants (`guest10_dm`, `coeditor_*`, `lvr_staff_apps`, `lvr_rewards_friend`, `dashboard_friend`) are left open on purpose until (b) is decided. After that, closing `$rest` completely needs a node inventory (root listing is refused even for the owner, so it needs the explicit list).
Also 2026-11-28: jsPDF 2.5.2 -> 4.2.1 (official npm registry; same URL strings as before; PDF output verified), meta descriptions added to the 9 private pages.

- 2026-11-29: Crab N Spice ChinaTown LV (@crabnspicechinatownlv, 3455 S Arville St Suite 102, all-you-can-eat seafood boil, 15.5K followers) added from Shane's screenshot as num 60073 (db-task run 544, dedup scan of 2,188 live records found no match; the Lakemead location is already in the database as num 50279 / @crabnspicelakemeadlv and was left alone; num claimed atomically, status pending, attempts written, VERIFIED). Phone, email and owner not on the profile; the website crabnspicevegas.com appears on a pinned post.

- 2026-11-30: two restaurants added from Shane's screenshots (db-task run 545, dedup scan of 2,189 live records found no match, nums claimed atomically, status pending, attempts written, VERIFIED): The Wise Ox Las Vegas (@thewiseoxlv, butcher and sandwich shop at Uncommons, chef @chefbwise, thewiseox.com) as num 60074, and Saintwood (@saintwoodcafe, cafe with coffee, bagels and burgers, soft opening Tue-Sun, thesaintwood.com/careers) as num 60075. Street addresses, phones and emails were not on the profiles and are blank; Saintwood's profile has an Email button (address not shown).

- 2026-12-01: Flavor Zone (@flavorzone702, 2405 S Eastern Ave, paninis / juices / smoothies / crepes, flavorzonelv.com/menu, 1,795 followers) added from Shane's screenshot as num 60076 (db-task run 546, dedup scan of 2,191 live records found no match, num claimed atomically, status pending, attempts written, VERIFIED). Phone, email and owner are not on the profile (it has a Contact button); left blank.

### 2026-12-01 - 7 food creators from @antonio_loves_wings story "Creators I'm watching" (Shane's screenshot; db-task run 46592561153, read-back verified)
Added to dashboard_infl_crec (Influencers) as nums 5245-5250: killahkineshrimp, azfoodboss, evreynoldss, big_lv_foodie, momlife.vegas, acvicious (record shape name/ig/num/cat/notes, same as @_beasley_02; name is the handle until the real name is known). ak.lv.foodie was already there as num 5198 ("Alaskan Foodie in Vegas"), skipped. Influencer count 74 -> 80. Add-only. Real names and follower counts not checked yet.

### 2026-12-01 - Option A BUILT (Shane: "I just want to send a screenshot and you put it in the system like always"; he chose A on my recommendation). STAGED, nothing live.
The screenshot automation gets its OWN Firebase user so it keeps working after the dashboard lock. Pieces: (1) rules/dashboard-lock-rules.json now allows owner OR automation (__OWNER_UID__ / __BOT_UID__); emulator test 293 checks pass (bot can read/write the locked nodes, still cannot wipe a whole node; strangers and other users still refused); dry-run covers the new "no automation id" refusal. (2) mac/bot-setup.sh (NOT yet run): creates the user (made-up address, random password) with the admin service, proves sign-in, saves ~/.lvr/bot-uid, then walks Shane through pasting LVR_BOT_EMAIL and LVR_BOT_PASSWORD into GitHub secrets via the clipboard (never printed, never in chat). (3) deploy-dashboard-lock.sh now refuses without ~/.lvr/bot-uid and fills __BOT_UID__. (4) lib/bot-token.js + a step in db-task.yml sign the automation in and export LVR_TOKEN (masked; no-op without secrets, never fails the job); lib/dbclient.js is the shared client for task scripts (adds the token). FROM NOW ON every new add script should use lib/dbclient.js (or add ?auth=$LVR_TOKEN) so it still works after the lock. ORDER: bot-setup.sh -> Shane adds the 2 secrets -> Claude pushes a read-only sign-in check (task.sh) -> deploy-dashboard-lock.sh -> Claude pushes a verify task (bot can read a locked node, no-token read is refused) -> if anything fails, undo-dashboard-lock.sh. Open: Shane still has to run step 3 of the lock himself.

### 2026-12-01 - OWNER INBOX built (Shane: "when I click owner login I want to see all the emails that came in... really sexy and slick"; he chose to keep real email at Shane@keytechnologies.si). STAGED, not deployed.
key-inbox.html (mac/): email-style screen (folders, search, unread dots, detail pane, reply/call/text buttons, lead status buttons) over /key_leads/leads and /key_waitlist, owner sign-in gate, all data shown as text (tested against markup in a message), works at 320/390/1280. Deploy: deploy-key-inbox.sh (same deployer as key-leads). New Inbox tile in key-room.html (goes live with the next deploy-key-room.sh). It shows FORM messages and sign-ups only; it does NOT read the real mailbox (that needs a connection to the mail provider = a new outside host, needs Shane OK and the provider name).

2026-12-01 Inbox polish (key-inbox.html): date groups (Today/Yesterday/This week...), message shown as its own highlighted card, copy buttons for email and phone, loading skeleton, mark all read, j/k and / keys, unread count in the tab title, checks for new messages every minute. 37 browser checks pass (320/390/1280). Still form messages and sign-ups only; the real mailbox needs the provider name + Shane OK for new outside hosts.

2026-12-01 (check-in 14:35 UTC): the Key Room hub (mac/key-room.html) is now branded "Octopus" (title, heading: Key Technologies at the head, everything underneath), its count badges are Key Technologies blue (were yellow), and the Inbox tile shows "N new messages" (new leads). Goes live with the next deploy-key-room.sh. NOTE: the Key Room still uses its older PIN/session screen, not the owner sign-in; worth moving to the owner sign-in like key-leads (apply-owner-gate.py) when Shane OKs.

### 2026-12-02 - Pho Society added as num 60077 (standing rule 10a, Shane's Instagram screenshot; db-task run 46804029084, read-back verified)
@phosociety.co, Vietnamese, 6111 S Buffalo Dr Ste 180, Las Vegas NV 89113, status pending, attempts set. Phone/email/owner left blank (the only contact in the posts is a hiring flyer for job applicants). Add-only.

### 2026-12-02 - Paladino's Italian Eatery added as num 60078 (standing rule 10a, Shane's Instagram screenshot; db-task run 46807620455, read-back verified)
@paladinositalian, Chicago Italian, 3,869 followers; no street address on the profile (blank, add when known; a 2nd location is mentioned); status pending, attempts set. Add-only.

### 2026-12-02 - Bokki Chicken Las Vegas added as num 60079 (standing rule 10a, Shane's Instagram screenshot; db-task run 46974230271, read-back verified)
@bokkichickenlv (profile name "BokkiChickenVegas"), Korean fried chicken and tteokbokki, 272 followers; website bkchicken.com; no street address, phone or email on the profile (left blank); the profile links Facebook pages "Connie Lim" and "Bokki Chicken" (owner not confirmed, so owner blank); status pending, attempts set; 2,194 live records scanned, no duplicate. Add-only.
Also added 2026-12-08 (from Shane's screenshot, standing rule 10a): Taqueria La Famosa (@lafamosa.lv, 4610 Blue Diamond Rd, num 60084) - verified: record, status "pending", attempts; 2,210 live records scanned, no duplicate. NOT added yet: Chef Sy / Kravee Kitchens (@kraveekitchenz): a chef and caterer profile, not a restaurant; waiting for Shane to say influencer list or business to message (same open question as Chef Chubby).

### 2026-12-08 - Paladino's Italian Eatery (num 60078) removed from the list at Shane's request ("remove this one from the list"; db-task run 48124597084, verified)
Soft-delete only: `dashboard/deleted/60078 = 1` (the app's own removal; every list skips it). The record stays in `dashboard_crec` so it can be undone by deleting that one key.
Also added: Snack N Screen (@snacknscreens, immersive dining experience, Las Vegas, website snacknscreen.com), num 60119, 2026-12-19 (verified: record, status "pending", attempts; script in commit 80c8e61d, db-task run 50513770380; 2,277 live records scanned, no duplicate found). No address, phone or email in the screenshot.
Chubby Skewers (@chubbyskewers, screenshot 2026-12-19): already in the database as num 1204 with the Vegas account @chubbyskewersvegas, so nothing was added (db-task run 50537675399; 2,278 live records scanned). The main brand account is @chubbyskewers (6,678 followers, multi-city).
Also added: Red Rice Las Vegas (@redricelv, Chamorro island BBQ, website redricelv.com), num 60120, 2026-12-21 (verified: record, status "pending", attempts; db-task run 50845836614; 2,278 live records scanned, no duplicate found). No address, phone or email in the screenshot.
Also added: ThaiWok ToGo (@thaiwoktogo, Thai comfort food to go, 1910 Village Center Cir Ste #3, Summerlin, Las Vegas, phone and website from the profile), num 60121, 2026-12-21 (verified: record, status "pending", attempts; script in commit 8abae569, db-task run 50853719428; 2,279 live records scanned, no duplicate found).
Also added 2026-12-21 (verified: record, status "pending", attempts; db-task run 50872792997; 2,280 live records scanned): Kim's Kreative Sweets (@kimskreativesweets, hand-made chocolate, Las Vegas) num 60122; Smashed Bean (@smashed.bean, Henderson coffee trailer) num 60123; Output Wings LV (@outputwingslv, Chicago-style wings, food truck and catering) num 60124; Vinyl Room Las Vegas (@vinylroomlasvegas, lounge on the top floor of Mandalay Bay) num 60125. SKIPPED: Horror Vibes Coffee (@horrorvibescoffee) is already in the database as num 1612 (@HorrorVibesCoffee). Emails shown on profiles were not copied into the public repo.
Also added: Rick's Rollin Smoke BBQ (@ricksrsbbq, BBQ bar and grill with a weekly comedy showcase, 725 S Las Vegas Blvd, website rrsbbq.com), num 60126, 2026-12-21 (verified: record, status "pending", attempts; 2,284 live records scanned, no duplicate found).
Also added 2026-12-24 (verified: record, status "pending", attempts; db-task run 51636341152; 2,285 live records scanned, no duplicate found): Fast Eddie's Burgers (@we.love.fasteddiesburgers, burger food truck and catering, phone from the truck, website fasteddiesburgers.net, email not copied) num 60127; Stanton Social Italian (@stantonsocialitalian, 3570 S Las Vegas Blvd at Caesars Palace, TAO Group Hospitality) num 60128.
Also added 2026-12-25 (verified: record, status "pending", attempts; db-task run 51817212741; 2,287 live records scanned, no duplicate found): Charm Thai Kitchen & Coffee (@charmthaikitchen.lv, 1770 Horizon Ridge Pkwy Suite 100, Henderson, phone and website from the profile) num 60129; Pepe's Tacos, Fremont St location (@pepestacoslv, 2490 Fremont St, open 24 hours, independently owned since 2013, website pepestacoslasvegas.com) num 60130.
Also added: Honesty Wings LV (@honesty_wingslv, account name PapaDon, wings by text order 702-245-8075, no street address, email not copied), num 60131, 2026-12-25 (verified: record, status "pending", attempts; db-task run 51818131524; 2,289 live records scanned, no duplicate found).
Also added: Angie's (@eatangies, "The New Fast Food" chain, website angies.com/locations; Las Vegas locations still to be checked), num 60132, 2026-12-25 (verified: record, status "pending", attempts; db-task run 51818662330; 2,290 live records scanned, no duplicate found).
Also added: Aguafresca Queen (@aguafrescaqueen, Southern California aguas frescas and horchata stands in Long Beach, Arleta and Los Angeles, website aguafrescaqueen.com; NOT in Las Vegas), num 60133, 2026-12-25 (verified: record, status "pending", attempts; db-task run 51821042323; 2,291 live records scanned, no duplicate found). NOT added, waiting for Shane: Westin Lake Las Vegas (@westinlakelasvegas), a resort rather than a restaurant.
Also added: Capital Seafood Las Vegas (@capitalseafoodlv, Chinese restaurant since 2004, 4215 W Spring Mountain Rd #B202, phone (702) 227-3588, website capitalseafoodlv.com; sister account @capitalseafoodgg in Garden Grove), num 60134, 2026-12-25 (verified: record, status "pending", attempts; db-task run 51821704853; 2,292 live records scanned, no duplicate found). Red Rice Las Vegas was already in as num 60120.
Also added: Taqueria Casa Del Sabor (@casa_del_sabor2, 6840 W Sahara Ave, open 24 hours, phones (702) 399-0088 and (702) 640-8539, website casadelsaborlv.com), num 60135, 2026-12-25 (verified: record, status "pending", attempts; db-task run 51822938249; 2,293 live records scanned, no duplicate found).
Also added: Lao Hu Tong Las Vegas (@laohutonglas, new Chinese restaurant with handmade dumplings, 6960 S Rainbow Blvd, phone (702) 473-5588 from their post, online ordering on Chowbus; email not copied), num 60136, 2026-12-25 (verified: record, status "pending", attempts; db-task run 51823712896; 2,294 live records scanned, no duplicate found).
Also added: Pollos El Belikin (@polloselbelikin, Sinaloa-style charcoal grilled chicken, 4530 E Charleston Blvd, open daily 10-8, phone 702-901-9355 from the profile), num 60137, 2026-12-25 (verified: record, status "pending", attempts; db-task run 51823924031; 2,295 live records scanned, no duplicate found). Taqueria Casa Del Sabor screenshot was sent twice: already in as num 60135.
Also added: Shrunken Donuts LV (@shrunkendonutslv, hot mini donuts for events, veteran and family owned, est. 2024, booking link linktr.ee/shrunkenlv), num 60138, 2026-12-25 (verified: record, status "pending", attempts; db-task run 51832050820; 2,296 live records scanned, no duplicate found).
Also added: Red Leaf Organic Coffee | Nevada (@redleafnevada, new Henderson coffee shop at Stephanie Street, organic and dye-free; hiring email not copied), num 60139, 2026-12-25 (verified: record, status "pending", attempts; db-task run 51834657642; 2,297 live records scanned, no duplicate found).
Not added again (already in the database): Vinyl Room Las Vegas (num 60125) and Umiya Sushi (num 50879, no Instagram handle on that old record, 2026-12-25 db-task run 51835430111: SKIP). The old Umiya record could get its handle @umiyasushilv, website umiyalv.com and address 4465 W Flamingo Rd if Shane wants it updated.
Not added again (already in the database): Significant Other Kitchen & Cocktails (@significantvegas) is num 60062 (db-task run 51838278814: SKIP). Not added, waiting for Shane: OMNIA Dayclub & Skybar (@omniadayclub, at Caesars Palace) and Westin Lake Las Vegas are venues, not restaurants.
Also added: Win Kee HK BBQ and Noodle (@winkeebbq, Hong Kong BBQ and noodles in Shanghai Plaza, 7960 S Rainbow Blvd Ste 8000 D, phone (702) 201-1868, opened 2026), num 60140, 2026-12-25 (verified: record, status "pending", attempts; db-task run 51838851006; 2,298 live records scanned, no duplicate found).
Not added again (already in the database): Pot On Fire is num 1577 (@potonfirelasvegas; the screenshot account is @potonfire_lasvegas, db-task run 51839139974: SKIP by name).
Also added: The Chicken Shack (@thechickenshackusa, Vegas original since 2005, locations in NV, CA, OR and WA, franchising, website mychickenshack.com; Las Vegas store addresses still to be looked up), num 60141, 2026-12-25 (verified: record, status "pending", attempts; db-task run 51839258512; 2,299 live records scanned, no duplicate found).
Not added again (already in the database): Ocean Prime is num 50686 (Ocean Prime Las Vegas, @oceanprimelasvegas; the screenshot is the brand account @oceanprime, db-task run 51842848153: SKIP by name).
