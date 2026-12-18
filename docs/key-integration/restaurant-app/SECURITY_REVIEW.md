# Security review of the restaurant apps (Johnny Mac's and the template), 2026-12-18

Honest summary: the apps are a DEMO. They keep everything on the guest's own phone. That is fine for showing it, and it is NOT safe for real guests until the "Before it goes live" list below is done. Reviewed by AI/SI; an outside human review is still on Shane's list.

## What is already good
- No `eval`, no `document.write`, no inserted HTML built from guest text (the only `innerHTML` is a fixed play-button picture). Guest words are drawn with `textContent`.
- Strict policy in each page: `object-src 'none'`, `base-uri 'self'`, forms only to the same site, frames only from our own site and Google Maps, every outside link opens with `noopener`.
- No outside scripts or fonts (fonts are our own files). No keys, tokens or PINs in the repository (checked by the site check).
- Team PINs and invite codes are stored only as hashes on the phone; the owner PIN pages use the existing PIN accounts (never the PIN itself).
- Receipt photos are shrunk and checked in the browser (size, sharpness, age).
- Reviews and texts are drawn with `textContent`; the owner "AI draft" is plain text the owner edits before posting.

## Changed today
- Scripts: removed `'unsafe-inline'` from the script policy. Each inline script is now allowed only by its own SHA-256 fingerprint (build.py `harden_csp`), so a script someone manages to inject cannot run. Unused outside hosts (analytics, tag manager, form handlers, PageSpeed) were taken out of the policy of the restaurant apps.
- The page behind the welcome pop-up is now inert (keyboard and screen readers cannot reach it).

## Before it goes live (blockers)
1. Server-side truth. Points, coupons, wheel spins, gift cards, receipts and rewards are computed in the browser. A guest can change them. Live version: the database decides (Mac step, rules), the phone only asks.
2. Owner and team screens have no sign-in in the demo. Live: PIN checked by the server, lockout, log.
3. Personal data (name, phone, address, birthday, consent) sits in the phone's storage in the demo. Live: only on the server, with rules so one guest can never read another's.
4. Security headers. The current host (GitHub Pages) cannot send `X-Frame-Options` or `frame-ancestors`, and a policy inside the page ignores `frame-ancestors`, so another site could frame the app (clickjacking). Fix: a service in front of the site that adds headers (new outside company: Shane's OK).
5. Abuse limits: rate limits on sign-up, receipts, spins and messages (needs the server).
6. Text and email: consent records with date and wording must be written by the server; delivery needs a provider (new outside company).
7. Uploaded receipt photos and videos: scan type and size on the server, private storage, delete after the dispute window.
8. Secrets: any live key lives only on the server part, never in the page.
9. Logging and alerts for failed sign-ins and odd spins; a leak plan (see SHANE_TODO.md).
10. An outside penetration test before launch.

## Lower risk, fix when convenient
- The style policy still allows `'unsafe-inline'` (CSS only; scripts are now strict).
- `ipwho.is` receives the visitor's address for the city dots (disclosed in the Privacy Policy; Shane approved it).
- Google Maps embeds load Google code (disclosed).
- Team PIN hashes are unsalted SHA-256; fine on a demo phone, replace with server-side checks live.
