# Growth plan: content agents, capacity waiting list, sales dashboard (Shane, 2026-12-04)

Shane: "build out 5 agents to be making me videos and give me options that I can post every day on Instagram stories and reels ... I'm going to be ready to take in a lot of business. The ones we can't handle go on the waiting list. And I'm going to build a dashboard for my sales agents to log into, and I assign them so many leads."

## 1. Five content agents (daily video options for stories and reels)
- What exists: the animated-video engine (scene HTML stepped by setT, 720x1280, 30 fps), the AI voice (Kokoro, "the lady's voice"), music/clicks, poster and share-card makers, and the approval flow (private review page, Shane presses Approve; every item says "Written by AI/SI at Key Technologies"). Shane posts; we cannot post to Instagram.
- Proposed five agents (each is a scheduled task that only writes DRAFTS to the review page, never posts, never approves):
  1. Story agent: 3 to 5 short story frames a day (15 s each: a tip, a demo moment, a question), image or short video.
  2. Reel agent: one 20 to 40 s animated reel a day from a demo or guide, with voice and captions.
  3. Clip agent: cuts 15 to 30 s vertical clips from our long videos (rewards tour, restaurant video) with a hook line.
  4. News agent: reacts to big AI/SI news in plain words (reuses the daily big-news check; sources named).
  5. Education agent: turns each Education lesson into a teaser story/reel and a caption.
- Every draft: a hook in the first 2 seconds, one idea, "Link in bio", AI/SI label, no pricing, never the word "sell", Las Vegas only, credit any creator first, facts checked and sources named.
- Cost: each run uses credits; five daily agents add up. Start with 2 (Reel + Story), measure what Shane actually posts, then add the rest.
- Shane's part: pick from the options, post, and say which ones worked. A weekly look at what he posted tells us which agent to keep.

## 2. Capacity and the waiting list
- Idea: when the weekly capacity is full, new leads go to a waiting list instead of being turned away; we tell them honestly when they are likely to be contacted.
- Build: a "capacity" setting (owner only), a lead status "waiting list", an automatic honest reply ("We are at capacity this month; you are number N on the list"), and the home form message switching when full. Never promise a start date.
- Needs: the lead list is in the database with owner-only rules; changes to status are owner writes (the same Mac step as other rules work).

## 3. Sales agents dashboard
- Need: a login for each sales agent, a lead list per agent, and Shane assigning N leads to an agent from the master list.
- Build (after data separation, see REWARDS_SOFTWARE_PLAN.md item 3): per-agent sign-in (separate accounts, not Shane's owner login), rules so an agent reads only leads assigned to them and can add notes and change status, Shane sees everything; assignment screen ("give Dana 25 new leads"), a daily due-today list, contact history, do-not-contact check, and a simple activity report.
- Never give agents the owner sign-in or the whole CRM. The people lists rule applies: only business-published information, never personal data in the public repo.
- Nothing live in the database until Shane runs the Mac command.

## Order I recommend
1. Two content agents (Reel, Story) writing drafts to the review page: fast, no database change.
2. Capacity setting plus waiting-list status (small rules change).
3. Sales agents dashboard (largest; needs agent accounts and rules).
