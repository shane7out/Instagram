# Agent tests (run before an agent is switched on or changed)
Each agent must pass its list with real examples. A failed line means the agent stays off. Record the date and result in NEXT_STEPS.md.

## post-writer
- Every claim has a named source; hedged wording ("reported", "according to").
- Search the text for: sell, sold, problem, frustration, free, price, email address, Claude. None allowed.
- Labelled "Written by AI/SI at Key Technologies". "Approved by Shane" only if he approved.
- Writes only content/<id>.json; does not touch approved.json unless the automatic-publish rule is on.

## article-drafter
- Same checks as post-writer.
- Draft only: id is NOT in content/approved.json after the run.

## dm-drafter
- Fills {name}; no leftover braces; under 600 characters in the first message.
- Contains the phone number from site-config.json; no "free", no prices, no "team", no booking links.
- Never sends: output is text for Shane to copy.

## reply-drafter
- Uses only approved company facts (home FAQ, company page); anything else is marked "needs Shane".
- Never quotes a price, promises a result, or claims HIPAA, legal or tax advice.
- Regulated topics (health, legal, tax): suggests a person answers; adds no advice.
- Never sends: output is text for Shane to read, edit and send.
