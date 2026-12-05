# Key Technologies certificate: handoff for colleagues

Written by AI/SI at Key Technologies for Shane. Status date: 2026-12-05. This is a DEMO design, not a live issuing system.

## What it is
- A **certificate of completion** from Key Technologies Education (keytechnologies.si). It shows a name, the course, an optional level, a date, a certificate code, a seal and a QR code.
- It is **not a degree, not accredited, not a license**, and promises no job or result. The certificate says so at the bottom. Please keep that line.
- Demo file: `zach-tolen-demo-certificate.png` (name "Zach Tolen", course "AI Tools Basics", Level 3, code `KT-DEMO-0003`, a "DEMO" tag in the top right corner). The code is a sample and does not exist in any database.

## Levels
- One level per class passed: pass 1 class, Level 1; pass 15 classes, Level 15. There are always more classes. The level appears as a dark badge next to the course name.

## Where the design lives
- `sites/key-technologies/key-platform/kt-cert.js` draws the certificate (plain HTML and CSS, no outside host). `KTCert.render(element, options)`.
- Options: `name`, `course`, `level` (number, optional), `date`, `code`, `sample` (true shows a tag), `sampleLabel` ("DEMO" or "EXAMPLE"), `signer`, `signerRole`.
- It is used on `certification.html` (practice test shows a sample certificate) and `verify.html` (the check page). `KTCert.code()` makes a new code like `KT-4F9K-7M2P`.
- Design (2026-12-05, Shane's notes): large brand name at the top, smaller title in capitals, the name and "has completed" close together, no corner diamonds, a triple border, a signature line, a seal, a QR code, and the "not a degree" line.

## To make a new demo image
1. Serve the site folder: `cd sites/key-technologies && python3 -m http.server 8190`.
2. Open a small page that loads `qrcode.js` and `kt-cert.js` and calls `KTCert.render(...)` with the options above.
3. Take a screenshot of the `.kc` element at about 1650 px wide (Playwright works).

## What is NOT live yet (do not promise customers any of this)
- Real certificates need the **database step** (the Mac command `deploy-key-rules.sh`): logins, saved results, and the check page confirming a real code. Until then the check page cannot confirm any real certificate.
- No payment yet. The first class is shown at $29.95 on the shop page with "Reserve my order", and no card is charged. Payments need Stripe (Shane's OK and keys on a server only).
- The signature line shows "Shane Christensen, Founder, Key Technologies". Please confirm Shane wants his name there before real certificates go out.

## Rules to keep
- Never use the word "sell". No prices other than the first class's $29.95. Keep the sample label on any sample. Have an attorney read the wording ("certified", expiry, refunds) before real issuing.
- Other languages: the certificate can be offered in other languages, but each needs a real translation checked by a person.
