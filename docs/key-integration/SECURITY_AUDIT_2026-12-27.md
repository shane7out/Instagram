# Security check: Johnny Mac's, Las Vegas Restaurants (LVR and Key Rewards), Key Technologies (2026-12-27)

Shane asked for a complete check. Done by Claude from the repo (code, rules, workflows, pages). HONEST LIMITS: this sandbox cannot reach the live database, cannot read the live Firebase rules, and the GitHub command line token here is not valid, so nothing live was tested today. The last live probe was 2026-11-10 (LVR-PROJECT-STATUS.md, line "SECURITY PROBE"). This is a code and rules review, not a penetration test; an outside test is still advised before real guests use Johnny Mac's.

## HIGH (need Shane or a decision)
1. **Live database rules (LVR, dashboard, Key Rewards).** The 2026-11-10 probe found strangers could READ lvr_rewards (member name, phone, Instagram, birthday, text consent, personal link token), dashboard and dashboard_crec (restaurant emails, phones, addresses), lvr_points and key_pageviews, and could WRITE dashboard_crec, dashboard and settings. Cause: the live rules still have the open catch-all. The owner-only rules are built and tested (421 emulator checks) but not installed because owner sign-in is not set up. Fix (only Shane can do it): Firebase console, Authentication, Email/Password, Enable; then the one Terminal command `mac/owner-login.sh`; then Claude re-runs the probe. Status today: UNVERIFIED, assume still open.
2. **The staged rules still leave gaps.** Even `rules/lvr-rules-owner.json` and `lvr-rules-private.json`: (a) `lvr_points` is readable by anyone (that includes receipts, receipt photos, redemptions); (b) `lvr_points/restaurants`, `lvr_points/catalog`, `lvr_points/directory` and `lvr_instagram_index` are writable by anyone. Tighten before installing: owner-only writes there, and receipts and photos readable only by the owner or by the member's own token.
3. **The database automation power.** The `db-task` workflow runs `.github/db-task/task.sh` on every push to the working branch, with the database sign-in secret available. Whoever can push to that branch (or a hijacked session) can run any code with database write power. Fix: protect the branch, move the secret to a GitHub Environment that needs your approval, keep the token as narrow as the rules allow.

## MEDIUM
4. **A PIN screen in the page is not security.** The PIN gates (pingate.js, owner and team screens) can be bypassed by anyone who edits the page. They only keep honest people out. Real protection must be the database rules (item 1) and, for the restaurant apps, a server that checks the PIN (SECURITY_REVIEW.md, blocker 2).
5. **Clickjacking.** GitHub Pages cannot send `X-Frame-Options` or `frame-ancestors`; the meta version is ignored. Someone could frame an owner page. Fix later: a host that sends headers (for example Cloudflare in front), or a small "break out of frames" script on every owner and private page.
6. **Scripts may be inline (`'unsafe-inline'`).** The content security policy therefore cannot stop an injected script. This is mitigated because the apps draw text with textContent (checked today: 8 innerHTML uses in the restaurant apps and the wallet, all fixed pictures or labels). Fix later: move inline scripts to files and use hashes.
7. **Private pages and personal names sit in a PUBLIC repo.** `noindex` is a request to search engines, not a lock. The watch list page and WATCHLIST*.md name real Instagram accounts; Maddie's page names a child (Shane asked for it). Anyone with the link, or reading the repo, can see them. Decide: keep names minimal, or move personal lists to a private place.
8. **Workflow actions are pinned by tag, not by commit**, in four workflows (checkout, setup-node, pages actions; first party only). Pin them to commits like the other two.

## LOW / ALREADY GOOD
- No secrets in the repo (scanned for live keys, private keys, tokens, webhook secrets, cloud keys: none).
- CSP and referrer meta on 417 of 418 pages (the one exception is a private work-in-progress page, work/plexaderm-trial).
- No eval, new Function or document.write in site code; every `target=_blank` link has noopener; no message listeners; the only redirects are same-host http to https.
- No card-number fields anywhere (payments will go to Stripe's own page).
- Outside scripts: only the approved hosts (site check passes). Vendor libraries are current (jsPDF 4.2.1).
- security.txt is published.
- Key Blaster (new): the camera starts only after a tap, nothing is recorded or sent, only the best score is kept on the phone, the offline worker is limited to its own folder, no outside hosts.
- Johnny Mac's nearby-businesses page: Instagram links are encoded, texts use digits only, and email addresses are now stripped of characters that could add hidden mail fields (fixed today).

## Still open from SECURITY_REVIEW.md (Johnny Mac's before real guests)
Server-side truth for points, coupons, spins and receipts; server-checked PINs with lockout; personal data only on the server; abuse limits; consent records written by the server; private receipt storage; an outside penetration test; a lawyer's review.
