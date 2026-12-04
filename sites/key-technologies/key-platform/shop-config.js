/* Shop settings (Shane, 2026-12-04). PAYMENTS ARE OFF until a payment account is connected.
   When Shane gives the go-ahead and the Stripe account is ready:
   - the PUBLISHABLE key (starts pk_) may be put here; it is public by design.
   - the SECRET key (starts sk_) must NEVER be put in this repo or any page: it lives only on the small server part (a serverless function) that creates the Stripe Checkout session.
   - set STRIPE_MODE to 'live' and CHECKOUT_ENDPOINT to the server part's address (a new outside host: Shane's OK first). */
window.KTShopConfig = { STRIPE_MODE: 'off', STRIPE_PUBLISHABLE_KEY: '', CHECKOUT_ENDPOINT: '' };
