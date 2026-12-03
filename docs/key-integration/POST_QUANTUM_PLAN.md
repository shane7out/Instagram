# Post-Quantum Security: how to build the offer (Shane's game plan, 2026-12-03)

Shane's plan: offer Post-Quantum Security as service number 1, team up with other businesses (partners) and build our own infrastructure, step by step.
Honest rules: no promise that any system is "quantum-proof"; no prices on the site; do not claim our own site or anything else is post-quantum protected until it is checked; attorney-first wording where law or contracts are involved.

## What exists (done)
- Service page + interactive "what to protect first" check: key-platform/demos/post-quantum.html (service 1 on the home list).
- FAQ covering what post-quantum means, harvest now / decrypt later, the NIST standards (FIPS 203, 204, 205, published 13 Aug 2024), what a small business should do first, who does the work.

## Step 1: know the field (this week)
- Read NIST's post-quantum page (csrc.nist.gov/projects/post-quantum-cryptography) and the NIST transition report (IR 8547) for dates and what is deprecated when.
- Learn the three standards by their jobs: ML-KEM (key exchange), ML-DSA and SLH-DSA (digital signatures).
- Free tools to learn on: OpenSSL 3.5 or newer has ML-KEM, ML-DSA and SLH-DSA built in; OpenSSH 10 uses a hybrid post-quantum key exchange by default; current Chrome, Firefox and Edge already use a hybrid (X25519 + ML-KEM) key exchange when the server supports it. Check these against the vendors' own release notes before saying them to a client.

## Step 2: a small lab of our own (weeks 2-6)
- One cheap test server we control (a small cloud server is enough) running a current web server with hybrid post-quantum key exchange turned on, and a test page. Goal: SEE it working with a browser's security details and with openssl 3.5+ (`openssl s_client -groups X25519MLKEM768`).
- A tiny test of signing: create and verify a post-quantum signature with OpenSSL 3.5+.
- Write down what worked, what broke and which versions were needed. This becomes the how-to behind the paid review.
- NOTE: keytechnologies.si itself is on GitHub Pages; whether its connections use a hybrid key exchange is not ours to change, and has NOT been verified. Test it from a normal browser (the browser's security panel shows the key-exchange group) before ever saying anything about it. Do not claim it.

## Step 3: the product (the readiness review)
1. Inventory: where the client uses encryption (website and certificates, VPN, email, remote access, devices, backups, signed documents, the software and vendors behind them).
2. Sort by shelf life: long-lived secrets first (medical, legal, tax, contracts, designs).
3. Vendor questions: a short standard questionnaire (does your product support the NIST post-quantum standards, since which version, what is the date for the rest).
4. A plan: update / replace / can wait, in order, with hybrid (old + new) where tools allow, test, switch, keep current.
5. A one-page summary the client can show their insurer or board. No guarantees in it.

## Step 4: partners (build the network)
- Who to line up: a managed IT or security provider that can do hands-on changes; a certificate / PKI specialist; a hardware-security (HSM) or key-management vendor; a compliance consultant; an attorney for contract and privacy wording.
- Rules: a short written agreement saying who does what, who talks to the client, who is liable for what; Key Technologies leads the review and plan; the client is told before any work who the partner is.
- Do NOT list partner names on the site until each has agreed in writing.

## Step 5: our own infrastructure (what to build, in order)
1. The lab from Step 2.
2. A standard inventory spreadsheet / small tool that produces the priority table the demo shows.
3. A vendor-question tracker (which vendor said what, when).
4. A repeatable test kit: the commands and a checklist to test a client's web server, VPN and email in the same way every time.
5. Only later, hosting or managed services for clients, after attorney review of terms and insurance.

## Step 6: first customers (small pilot)
- Offer the review to one or two friendly businesses with long-lived data (law, medical, accounting) as a pilot; collect their feedback; fix the process; THEN advertise.
- Needs: attorney-reviewed engagement terms; no promises; clear scope; a person checks everything that matters.

## Do not
- Say "quantum-proof", "unbreakable", "future-proof forever", or that data cannot be stolen.
- Say any named product is post-quantum safe unless its vendor says so in writing and we have checked the version.
- Put prices, partner names or client names on the site without Shane's explicit OK.
