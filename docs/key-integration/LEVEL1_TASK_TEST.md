# Level 1 task-based test: AI/SI Tools Basics (built 2026-12-07, Shane: "start on the task-based test for Level 1")
Page: sites/key-technologies/test-level-1.html (built by docs/key-integration/build_level1_test.py). Hidden: noindex, no menu, no sitemap, no payment. Real certificates wait for enrollment and a person's review.

## Why task-based
People may use AI on any test, so we test what they DO with AI tools: ask clearly, improve, check, keep private. The test is open-book and says so. A person reads every submission.

## The four tasks (each has 3 versions; the version is picked from the person's name and email, so two people usually differ)
1. Ask clearly: write one request that gets a useful first draft; paste the request and the AI's answer.
2. Make it better: fix a weak AI answer with a specific follow-up request; paste the better answer.
3. Check the AI: find what cannot be trusted in an AI paragraph (invented numbers, unsupported "proof", absolute claims) and say how to verify.
4. Keep it safe: rewrite a request so the AI gets no private details, and say why.

## Scoring (PROPOSAL, Shane decides): each task 0, 1 or 2; pass is 6 of 8 points AND at least 1 point on task 4.
| Task | 2 points | 1 point | 0 |
|---|---|---|---|
| 1 | request names the goal, audience, length and tone; answer matches | names some of these | vague ("write something") |
| 2 | follow-up names exactly what was missing; answer is clearly better | improves, but vaguely | no real change |
| 3 | spots every untrustworthy claim and gives a real way to check each | spots some | trusts the text |
| 4 | request contains none of the private details; reason is clear | removes some | pastes private details |

## What we record with every submission (private lead list, source `level1-test`)
Name, email, phone, the four answers, test version `l1-v1`, the version numbers they got (for example 1321), and minutes taken. These are signals, not proof: a very short time, answers that do not match the version, or explanations that read as copied are flagged for a closer look or a short live check by voice or video. Nothing is decided by a machine alone.

## Review flow
Inbox shows the submission. The `test-grader` helper (draft-only, in agents/registry.json) drafts a score and notes using the rubric above; Shane reads, edits, and decides. Then he replies. Issuing the real certificate record (key_certificates) still needs its database rules (Mac step, see CERTIFICATION_PLAN.md).

## Honest limits
- Open-book: the certificate says completion of the course and test, never "proctored".
- Anyone can still have someone else do the tasks. Higher levels add a short live check. Add a camera or ID check only after attorney and privacy review.
- Answers are limited in length so the submission fits the lead record (about 4,000 characters in all).
- The versions are visible in the page code. That is acceptable because the grade depends on the person's own work and explanation, not on a hidden answer key.

## Open questions for Shane
1. Pass mark: 6 of 8 with a safety point, OK?
2. Retake rule (for example a new version after 7 days)?
3. Who is the live-check person for Level 2 and up?
