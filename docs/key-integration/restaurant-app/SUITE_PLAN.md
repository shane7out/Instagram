# The restaurant suite: what is built, what is next (Shane, 2026-12-26)

Shane: "this is a whole suite ... the front end, the checkout, the shopping cart, and in the back end we can communicate with everybody, watch the credit cards, the debit cards, the flow of money, have marketing built in, pay for ads, monitor the ads ... reservations for the people up front ... how many walked in, how many used the gift card ... analytics ... a whole different level."
One template (`restaurant-app/`) builds every restaurant. Software stays Key Technologies' (customers pay monthly, keep their own data).

## Built (demo, data on the device until the one-time database step)
| Part | Where |
|---|---|
| Front end: menu with pictures, cart and checkout, scheduled orders, rewards and sign-up, gift cards, reservations, waitlist, coupons, Play and Win, the Show | `rewards.html` |
| Host stand: Check a guest in (find by name, phone or code), Arrived, Seated, No show; walk-in waitlist | owner screen, Tables tab |
| Staff: schedule, chat, time clock | `team.html` |
| Orders and receipts, guest list | owner screen |
| Insights: guests through the door today, reservations arrived, walk-ins seated, no shows, last seven days, receipts, orders, gift cards bought and used, gift credit not used, members | owner screen, Insights tab |
| Business database (name, phone, email, Instagram, address), email, text and Instagram outreach by hand, launch offer | `database.html`, `mailqueue.html` |

## Next (in this order; each needs the one before)
1. **Real data instead of the device**: the one-time Mac database step (owner-only rules, `deploy-johnny-rules.sh`). Then every number above is shared by all staff phones.
2. **Walk-in count at the door**: a tap counter and "party size" at the host stand that also feeds Insights (today walk-ins are the waitlist only).
3. **Card and debit money flow**: needs the restaurant's payment system. Toast (API access from Johnny, plan B receipts only), or Stripe/Square if we run checkout. New outside host: Shane's OK first. Never a card number on our pages.
4. **Ads (Facebook, Instagram, YouTube/Google)**: show spend, clicks and results per ad inside Insights. Needs the restaurant's own ad accounts and a secure key kept on the server part only (never in the repo or a page). New outside hosts: Shane's OK first. Buying ads from our screen comes after reading them works.
5. **Marketing inside the suite**: launch offer and campaigns by email, text and Instagram message (built by hand today), then scheduled, with consent records and unsubscribe/STOP. Attorney first.
6. **Reports**: week and month summaries, busiest hours, repeat guests, gift card liability, print or email to the owner.
7. **Per restaurant**: new brand folder, real photos, real menu, then the same suite.

## Honest limits
- The demo reads what is saved on one device; it is not live money data.
- Watching card and debit money, and paying for or reading ads, cannot be built without the restaurant's own accounts and your approval of each outside connection.
- Compliance register (`johnny-macs-compliance-register.md`) lists what an attorney must review before launch.
