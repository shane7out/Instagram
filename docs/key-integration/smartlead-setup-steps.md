# Smartlead setup steps for the Johnny Mac's neighbor email (draft 2026-12-15)

Who does what: you (Shane) or Johnny Mac's sign up and pay; I write the copy and prepare the list. Nothing here is done yet. Signing up for Smartlead is a new outside service: your OK first, no keys or passwords in chat or in the repo.

Sources checked: Smartlead's own pages on DNS authentication and warm-up (smartlead.ai/faq/dns-authentication-tracking-domains, smartlead.ai/faq/warmup-settings-and-reputation, api.smartlead.ai/guides/email-warmup). I could not confirm the exact menu names for the unsubscribe setting or the daily sending limits, so those steps say "check Smartlead's help".

## Before you start (one time)
1. Johnny Mac's approves the email and the sender name (done: offer ends January 31, 2027, no purchase needed, dine-in or pickup).
2. Get the list from a source that allows email marketing (city records or a data company). Keep it private.

## Steps
1. Sending domain: buy a separate domain for outreach (not the restaurant's main site or main email), so a spam complaint never hurts their real email. Something close to the restaurant name works.
2. Mailboxes: make 2 or 3 mailboxes on that domain with Google Workspace or Microsoft 365 (paid per mailbox, check current price). Display name "Johnny Mac's". Make sure replies reach a person who reads them daily.
3. DNS records: set up SPF, DKIM and DMARC on the domain before anything else. Smartlead says wrong or missing records ruin delivery even if the mailbox is warmed up. Use Smartlead's built-in DNS check to confirm.
4. Smartlead account: sign up and connect the mailboxes. Turn on warm-up on every mailbox.
5. Wait for warm-up: about 2 to 3 weeks for a new mailbox on an established domain, 3 to 6 weeks for a brand-new domain (one guide's estimate). Smartlead's advice is to aim for a warm-up score around 90 percent or higher, and pause if it falls below about 75 to 80 percent.
6. Import the list: upload the CSV. Remove duplicates, remove bad addresses (use an email checker), and split out government and hospital staff (they get a plain hello without the cheesecake until the attorney checks the gift rules).
7. Build the campaign: paste the email from `johnny-macs-business-email-draft.md`. Use the first name or business name, keep the address footer, and turn on the unsubscribe option (check Smartlead's help for the exact setting). Test that clicking it works.
8. Test: send to 3 or 4 of your own addresses (Gmail, Outlook, iCloud). Check it arrives in the inbox, not spam, and that the links work.
9. Launch small: start with a few dozen emails a day per mailbox and grow slowly while the replies and bounces look healthy. Stop sending to a mailbox if its score drops.
10. Run the offer: staff at both locations know the cheesecake rules (show the email, one per person, no purchase needed, dine-in or pickup, ends January 31, 2027).
11. Opt-outs: honor every one within 10 days (the law), keep them on a list so nobody is emailed again.
12. Close out: stop sending after January 31, 2027, and tell me how many redeemed so we can see what worked.

## Rules that stay the same
- Real sender name, working reply address, honest subject line, business address in every message (CAN-SPAM).
- No free offers to government or hospital staff until the attorney checks.
- Never put the Smartlead password or any key in chat or in the repo.
