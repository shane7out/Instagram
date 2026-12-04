# Certification plan (Shane, 2026-12-04: "a whole really nice course, then a test, then they get certified")

## Built today (phase 1)
- certification.html: how it works (Learn, Test, Certificate), an 8-question PRACTICE test on the Lesson 1 basics (6 right passes, nothing saved), a printable PRACTICE certificate card (marked "not an official certificate"), the honest box (what it is and is not), and a "Join the certification list" form (source `certification-interest`, first/last/email/phone required). Linked from education.html, the home Everything list, sitemap, llms.txt.

## Honest limits (keep on every page about it)
- It is a certificate of COMPLETION from Key Technologies. Not a license, not accredited, not endorsed by any AI company or tool maker. No promise of a job, income or result. Do not use another company's name or logo on the certificate.
- A certificate anyone can print is not proof. Real certificates need a number checked against a record (below).

## Phase 2: the real thing (needs the database step and Shane's Mac command)
1. Sign-in for learners (the member sign-in), a lesson list with progress saved.
2. The real test: questions kept in the database (not in the page, so answers cannot be read), a pass mark, limits on retries (for example 3 per day), results saved with the date.
3. On a pass: a certificate record (name, course, date, random number, no sensitive data). A public check page, `verify.html?id=...`, shows only name, course and date for a valid number.
4. A certificate page that can be printed or saved as an image, plus a share card for Instagram.
5. Rules (owner-only write; a learner can read only their own results); a Mac step to deploy them.

## Phase 3: the course itself
- Build the course lesson by lesson (the first is the Claude overview). Each lesson: a video (our rules: credit first, end card, share, no black end), a one-page summary, 3 to 5 check questions. A final test draws from them.
- Keep the course honest: facts checked and sources named; the images and tools named only as examples; "15 minutes a day" is the pace we plan for, not a promise of results.
- Price: not on the site (standing rule). Decide with Shane; the credits plan applies (CREDITS_PLAN_PRIVATE.md).

## Questions for Shane
- Course name and number of lessons for the first certificate?
- Pass mark and retry limit?
- Does the certificate carry your name as signer (and a signature image)?
- Free to take the test, or part of the paid course?
- Attorney read: the word "certified" and the "not accredited" wording.

## Update 2026-12-04 (later): the certificate, the check page, and three honest limits
BUILT: key-platform/kt-cert.js draws the certificate (name, course, date, seal, one-of-a-kind code, QR code to verify.html?c=CODE, print-ready landscape, SAMPLE mark when it is a sample); certification.html shows it after the practice test; verify.html checks a code (the sample code KT-SAMP-0001 works now; real codes read `key_certificates/<code>` in the database and say "not switched on yet" until the rules are deployed).
RULES TO ADD (Mac step, not deployed): `key_certificates: { "$code": { ".read": true, ".write": owner-only, ".validate": name/course/date strings, short } }`, and no listing (read only one code at a time: do NOT give `.read` on the parent). Issuing a certificate = the owner (or the test service) writes the record.
THREE HONEST LIMITS (Shane asked for "blockchain, forever, like a college degree"):
1. BLOCKCHAIN: not built and not claimed. A record in our database that anyone can check by code is simple, cheap and enough. A public blockchain stamp (a fingerprint of each certificate) can be added later, but it needs an outside service (a new host: Shane's OK first) and the word must be true when we use it.
2. "FOREVER / FOR LIFE": we cannot promise it. The page says we keep the records and show them while we run the service. Plan: a yearly export of all records, and a written promise about what happens if we ever close (hand over or publish the list).
3. "COLLEGE / DEGREE": do not use the words college, university, degree, diploma or "accredited" (a private school may need state authorization; in Nevada this is regulated). The certificate says CERTIFICATE OF COMPLETION and "Key Technologies Education". Attorney first before any "college" wording, the word "certified", or an Academy name.
