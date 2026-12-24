# Online card payments for the restaurant app (plan, not built yet)

Status 2026-12-23: the app lets a guest choose Cash, Card, or split between up to 3 payments. NOTHING is charged in the app and there is no card-number field. This file is what is needed to take cards for real.

## What the guest already has
- "How will you pay?" with Cash, Credit card, Split in 2 or 3. The amounts always add up to the total.
- The owner screen (Orders tab) shows how each guest said they will pay. Staff take the money at pickup or at the table.

## What is needed to turn on real card payments
1. A payment company account in the restaurant's name (Stripe or Toast Pay are the usual choices). Shane decides which. This is a NEW outside host: Shane's explicit OK first, then the host goes into the page CSP and `.github/site-check/trusted-hosts.txt`.
2. The card is typed ONLY on the payment company's own secure page or form (their hosted checkout). Our pages never see a card number.
3. A small server part (a serverless function) that creates the checkout session. The SECRET key lives only there. Never in the repo, a page, chat or a URL. Only the publishable key (pk_) may go in a config file.
4. Split payments: one session per card line; cash lines are marked "pay at the restaurant". The order becomes "paid" only when the payment company confirms (webhook), never from the browser.
5. Tax: the app shows prices before tax; the processor needs the final amount. Decide tax handling (add tax in the app, or charge the subtotal and the register adds tax).
6. Terms/Privacy: refunds, receipts, who is the seller of record, card data handled by the processor. Attorney review before launch.
7. Tips, refunds and "order cancelled after paid" flows.

## Rules that stay
- No card fields on our pages. No secret keys in the public repo. Do not say "pay with Stripe" as if it works until it does.
- Nothing live in the database until Shane runs the Mac command.
