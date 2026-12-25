# Sending the emails from the page itself, and automatic follow-ups (plan; Shane 2026-12-25)

Shane: no copying, no opening an email app: one "Send" in the Email queue, a follow-up 2 to 3 days later, and eventually all of it automatic.

## What is built now (mailqueue.html)
- The queue shows one email at a time with the full message and a big Send button (and a "Send the follow-up" button when a follow-up is due).
- A follow-up comes due 3 days after the first email (brand.json mailqueue.followDays) if the business has not replied; the owner decides each one ("They replied", "Skip", "Do not contact"). First emails and follow-ups together stop at 10 a day.
- Today the Send button falls back to opening the email app (a page cannot send email by itself). The moment a sending endpoint is set (brand.json mailqueue.sendEndpoint), the same button sends from the page and marks it sent, with nothing to copy.

## What a page cannot do alone (why a sending service is needed)
A web page has no mail server. Sending to other people needs (1) an email-sending service with an account and a key, (2) a small server part that holds the key (a key can never sit in the page or this public repo), and (3) a sending domain set up properly (SPF, DKIM, DMARC) so the emails reach inboxes. All three are new outside parts: Shane's OK first, and the keys go in through the secure form, never in chat.

## The endpoint contract (what the page sends)
POST {to, subject, text, followUp} as JSON, answer {ok:true}. The server part MUST: (a) check that the caller is the signed-in owner (the PIN account), or anyone could use it to send spam in the restaurant's name; (b) cap sending (10 a day per restaurant, refuse a business on the do-not-contact list); (c) send from the restaurant's own address with its postal address in the footer and the owner's reply-to; (d) keep a log; (e) never store keys in the page.

## Options (cheapest to start first)
1. A transactional email service (for example Resend, Postmark or SendGrid) plus one small function on the host we already use for the database (Firebase Cloud Functions, which needs the paid Blaze plan) or on a separate edge host (for example Cloudflare Workers). New outside hosts either way.
2. Later, "eventually automate everything": the same function run by a daily schedule sends the day's 10 (first emails and follow-ups) by itself, with the owner able to pause it. Automatic sending is the riskiest part: do it only after the first weeks of by-hand sending show the wording, the replies and the opt-outs are handled well, and the attorney has agreed.

## Rules that stay
Businesses only. Real name and postal address, honest subject, a working way to say no and every no honored (add a one-click unsubscribe link once there is a server part to record it). No offers or gifts in the message without the attorney. Compliance register item 31.

## Needs from Shane
OK to open an email-sending account and a small server part; which sending domain (Johnny Mac's own, or ours); the owner creating the accounts; the attorney's review before the first real send.
