# Security basics (written 2026-12-07, from spec section 17). Plain words; nothing here is live until Shane runs the Mac step.

## 1. Backups and restore check
- Weekly backup already exists: `backup-setup.sh` / `backup-database.js` write one zipped file per data area to ~/lvr-backups on Shane's Mac (newest 12 weeks, never uploaded).
- NEW `backup-verify.js` (read-only): unzips every file of the newest week, counts records, and flags a damaged file or an area that lost 20% or more since the week before. Run: `node ~/.lvr/backup-verify.js`. Exit code 0 = healthy.
- Restore is never automatic: Shane tells Claude the area and date, Claude writes a one-area restore command he approves first.
- Monthly habit: run verify once a month and read the last line.

## 2. Owner activity log (`key_audit`)
- Rules built and tested in the emulator (15 tests, plus the 577 owner tests still pass): only the owner can read; only the owner can ADD an entry; entries can never be changed or deleted; the time is set by the server; only the fields actor, action, target, detail (500 characters), at.
- Not live: needs Shane's Mac step `deploy-key-rules.sh`. After that, owner pages write one line per action (approve or take down a post, export, delete, restore). Details never hold passwords, card numbers or full message text.

## 3. Roles (design, not built)
- Today: owner and treasurer (database rules), visitors can only submit forms.
- Next: manager and staff roles, each with a written list of what they can read and write; no role can grant itself more; tenants (each customer business) get their own folder so one business can never read another. Tests in the emulator first, same as above.

## 4. Sign-in
- Owner PIN pad exists. MFA: not yet; add when we move owner sign-in to a provider that supports it.

## 5. Incident and access revocation (steps)
1. Stop the damage: tell Claude; take posts down (remove id from content/approved.json), pause tasks.
2. Revoke the owner's access: change the owner password in Firebase, delete ~/.lvr/owner-refresh on the Mac, run backup-setup.sh again to sign in fresh.
3. Check the activity log and the latest backup verify.
4. Restore only the damaged area from the last good week.
5. Write what happened and what changed in NEXT_STEPS.md.

## 6. Privacy in logs, retention
- Logs and notes keep counts and ids, not message text, IDs, tax forms or card data. No raw card data ever on our pages.
- Retention proposal (needs attorney review): leads and DM history 24 months unless the person asks for deletion; backups 12 weeks; audit log kept as long as the business exists.

## 7. Still missing (needs decisions or providers)
Server-side rate limits, upload malware scanning, vendor reviews, tenant isolation tests, MFA. Listed in PLATFORM_GAP_ANALYSIS_2026-12-07.md section Q.
