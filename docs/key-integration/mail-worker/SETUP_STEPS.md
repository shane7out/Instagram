# Turn on sending from the Email queue (about 30 minutes, on a computer)

You need two free accounts and one sending address. Never paste a key into chat or the repo: type it only into the service's own settings page.

## 1. Pick the sending address
Best: an address on Johnny Mac's own domain (for example hello@their-domain). You must be able to edit that domain's DNS records (whoever runs their website or domain). Emails sent from a domain you control, with the right records, reach inboxes far more often than ones from a free mail account.

## 2. Resend (sends the email)
1. Make an account at resend.com. Domains > Add domain > type the domain.
2. Resend shows a few DNS records (SPF and DKIM). Add each one where the domain's DNS is managed. Wait until the domain says Verified.
3. API Keys > Create > permission "Sending access" > copy the key once (you will paste it into Cloudflare in step 3, nowhere else).

## 3. Cloudflare (the small server part)
1. Make an account at cloudflare.com. Workers & Pages > Create > Worker > Deploy (the hello-world one), then Edit code.
2. Delete what is there and paste the whole file docs/key-integration/mail-worker/worker.js from the repo. Deploy.
3. Worker > Settings > Variables and Secrets. Add these text variables:
   - FROM = Johnny Mac's <hello@their-domain>
   - REPLY_TO = the address that should get the replies
   - PROJECT_ID = lvr-data-a60c1
   - ALLOWED_UIDS = the User UID of the PIN account (Firebase console > Authentication > Users > the treasurer account, copy its User UID)
   - DAILY_CAP = 2 (raise it as you warm up)
   Add this as a SECRET: RESEND_KEY = the key from step 2.
4. Storage & Databases > KV > Create namespace (name it mail). Worker > Settings > Bindings > Add > KV namespace > variable name MAIL_KV > pick it. (This is what makes the daily cap and the no-repeat check work.)
5. Copy the Worker's address (it ends in workers.dev). It is not a secret.

## 4. Tell me the Worker address
I add it to Johnny Mac's settings (brand.json mailqueue.sendEndpoint), the approved-hosts list and the page's security policy, rebuild and push. From then on the Send button sends from the page and marks it sent, after a PIN sign-in.

## What it protects
Only your signed-in PIN account can use it (anyone else gets "sign in"); it stops at the daily cap; it will not email the same address twice in a day; every email carries an unsubscribe header; the message text is not stored. Test it with your own address first.
