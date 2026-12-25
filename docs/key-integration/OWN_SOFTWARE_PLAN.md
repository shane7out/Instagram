# Our own marketing software, offered as plugins (DRAFT for Shane, 2026-12-25)

Why: Shane wants Key Technologies to make software and have other people offer it to their customers. A creator video he sent (a "marketing team" of AI plugins) showed the kinds of jobs people want done. We do NOT use, install or copy anything from that video (trust rule); this plan is our own design. Internal notes only: never on the public site as written (no prices, no "sell", no percentage).

## The five jobs (what each plugin would do)
1. Finding businesses: a list of local businesses near an address, with a short reason each one could use help. Uses public business listings only. (We already have the restaurant list and the outreach tool as a start.)
2. Writing messages and posts: drafts a short message or post in the owner's own voice. A person approves every one before it goes out. (We already run this flow: review page, Approve / Not approve.)
3. Social posts: drafts a week of posts and pictures for Instagram, Facebook and others. The owner posts, or approves a scheduled post. (We already write posts and ads the same way.)
4. Search visibility: checks a website for the basics (titles, descriptions, schema, speed, whether AI search tools can read it) and gives a short ordered to-do list. (We already have a site check and an SEO plan.)
5. Ads checks: reads an ad account export and flags obvious waste (missing tracking, wrong audience, broken links). Read-only at first.

## What we already have that these can reuse
CRM and lead inbox, outreach tool, review and approve page, daily post writer, static site check, the video engine, the restaurant app template. So these are mostly new screens on top of tools we run.

## Rules that stay (non-negotiable)
- A person approves anything sent to the public or to a customer. No unattended sending in version 1.
- No promised results (rankings, income, sales). Say what holds up and what needs care.
- No scraping behind logins, no fake accounts, no automation that breaks a platform's terms (LinkedIn and Instagram forbid bot posting and bot messaging: drafts only, the person clicks send).
- Email needs unsubscribe and a postal address; texting needs recorded consent; keep a stop list.
- Customer data stays in their own account; nothing about a customer's list goes to another customer.
- Words: we show and offer (never sell), tools not magic, no pricing on the public site, no email address on the site.

## How other people offer it
- A partner (agency, consultant, rep) shows the tools to their own customers under their own name or ours. Terms (percentage, support, who owns the customer relationship) are for the attorney and Shane; NOT published.
- Each plugin is a service page plus a short demo, in the order: demo first, one button (Talk to us).

## Order I would build (smallest useful first)
1. Search visibility check (the site check we already run, made into a page a visitor can try). No private data.
2. Social post drafts with approval (reuses the review page).
3. Find local businesses list (needs your OK on the data source, same as the 5-mile CRM idea).
4. Ads check (read-only).
5. Message drafts and follow-up (needs consent rules and the attorney first).

## Needs from Shane
- OK on this scope and order, or tell me what to drop.
- Which one first (I suggest 1).
- Attorney review before any partner terms; no new outside host or paid service without your OK.

## Business finder: where the list comes from (looked at 2026-12-25; decision needed)
Earlier notes: restaurant-app/CRM_PLAN.md (5-mile CRM, sample crm.html exists) and business-list-spec.md (what to ask a list company).
Options, from least to most new:
A. CSV import (no new outside host, can be built now). The owner brings a list (an export they already have, a purchased list, or a public-records list such as the Henderson business-license request). The tool filters by type and distance, tracks status and notes, makes the message text, and keeps it on their device. We supply no data.
B. OpenStreetMap map data (new outside host, free, public, patchy: many shops and restaurants, few phone numbers or emails; needs Shane's OK and a CSP line). Gives name, type, address, sometimes website and phone, within a radius of an address.
C. A paid places service (best data, costs money, needs a key kept on a small server part; new host and an account; Shane's OK and budget first).
Rules for all: businesses and organizations only, never private people; no scraped emails; sending is manual (copy and open, the owner presses send); email needs postal address and opt-out; texts need consent; keep a do-not-contact list.
Recommendation: build A first (useful on day one, no risk), then add B only if Shane approves the host.
