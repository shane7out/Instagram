# Email for keytechnologies.si: plan (2026-12-02, Shane: "how can I compose an email ... fully functional ... what do you need from my domain")

Status: PLAN ONLY. Nothing built, nothing live. Needs Shane's decisions (see "Decisions"). Standing rules apply: no email address on the public site,
no key/token/password in the repo or in chat (secure form only), no new outside host without Shane's OK, nothing live until Shane runs the Mac command.

## What exists today
- Inbox page (lvr-data-a60c1.web.app/key-inbox.html, owner sign-in): shows website form messages (/key_leads/leads) and sign-ups (/key_waitlist) from the database.
  It has Reply / Call / Text buttons. It is NOT a mailbox: no mail is received at an @keytechnologies.si address and none can be sent from it.
- The public site is static (GitHub Pages). Firebase project is on the free plan; Cloud Functions need Blaze (already an open item).

## Why a real mail interface needs more than a page
1. RECEIVING: the domain's DNS needs MX records pointing at a mail provider. Those records are set where the domain's DNS is managed (registrar or DNS host).
2. SENDING: needs a provider account + API key kept on a SERVER (never in a web page: a key in a page is public and gets used to spam from the domain),
   plus SPF, DKIM and DMARC records so Gmail/Outlook/Apple deliver the mail instead of junking it.
3. A small server piece: receives the provider's "new mail" call and writes it to the database, and sends when the owner presses Send
   (it checks the owner sign-in first). Options: Cloudflare Worker (free tier) or Firebase Cloud Function (needs Blaze).

## Path A (simplest, fully working now): a real mailbox host for the domain
Google Workspace (about $7-8 per user per month, check current price) or a similar mailbox host. shane@keytechnologies.si becomes a real mailbox with
compose, reply, attachments, search, phone app. The setup wizard gives the exact DNS records. No code, no keys, no server piece.
The Inbox keeps doing what it does (website forms and sign-ups); its Reply button opens the mailbox. Optional later: show a link to the mailbox in the Inbox.

## Path B (built into the Inbox): receive and send through the Inbox page
Email service with inbound + outbound API (e.g. Resend or Postmark) + a Cloudflare Worker (or Firebase Function) + DNS records (MX, SPF, DKIM, DMARC).
Phase 1: Mail folder shows incoming mail; Compose and Reply send plain-text mail; sent mail is saved; owner-only. Phase 2: threads, attachments, drafts,
signature, templates. More work and ongoing duty (deliverability, spam, abuse). Mail to customers must follow the same care as texts: person-to-person replies,
a real postal address and an unsubscribe line on anything marketing-like, no bulk sending from this screen.

## What I need from the domain (Shane does the clicking; never send me a password)
1. Where keytechnologies.si is registered and who runs its DNS (registrar name, or "Cloudflare", etc.). I will tell Shane the exact records to add.
2. Whether any email works at that domain today (adding MX records replaces it).
3. Permission to add DNS records (MX, TXT for SPF/DMARC, CNAME or TXT for DKIM). The website records (GitHub Pages) stay untouched.
4. Path B only: an account at the chosen email service and (if Cloudflare Worker) a Cloudflare account; the API key goes in through the secure credential form only.
5. Path B only: Shane's OK to add the new outside hosts (email service API, Worker host) to the site check's trusted list with reasons.

## Decisions for Shane
- Path A or Path B (recommendation: A first for real mail now; B later if the built-in screen is still wanted).
- Which address(es): e.g. shane@ (and optionally a shared hello@ that forwards to it). Never shown on the public site.
