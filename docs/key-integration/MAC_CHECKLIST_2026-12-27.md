# Mac checklist (Shane, 2026-12-27: "I'll get on my Mac so we can make all kinds of changes")

Every step is its own one-line Terminal command. Each saves a backup first and undoes itself if a check fails. Nothing here runs by itself. Do them in this order; stop any time.

**Done 2026-12-29: `deploy-ig-viewers.sh` (LVR2 now saves in the database). Next: `import-lvr-dms.sh`** brings the old LVR dashboard's DM history (and Bad IG flags) into LVR2 so restaurants DM'd there never come up again. It only reads LVR and only adds to LVR2; it asks for YES before writing.

**Most important for LVR2 (2026-12-29): the `deploy-ig-viewers.sh` step.** Until it is run, who Shane has sent a DM to is saved only on his phone (and now also in a second copy in the phone's browser). That step puts it in the database too, so it can never be lost.

## 1. Dashboard fixes (ready now)
Two fixes in one deploy: the DM button shows its click time right away and keeps it (fixes "it doesn't show a timestamp"), and the DM wording always ends with your cell number.
```
curl -sL -o /tmp/dmfixes.sh https://raw.githubusercontent.com/shane7out/Instagram/claude/master-file-e6ofy0/.github/db-task/mac/deploy-dashboard-dmfixes.sh && bash /tmp/dmfixes.sh
```
Afterwards: tap DM on a restaurant: a "DM clicked <time>" line shows under the buttons; copy the DM and check the last line says Cell: (949) 899-3059.

## 2. Owner login and the tighter database rules (the security fix)
First the Firebase console click (Authentication, Sign-in method, Email/Password, Enable). Then:
```
curl -sL --retry 8 --retry-delay 1 --connect-timeout 15 --speed-limit 3000 --speed-time 6 --max-time 150 "https://raw.githubusercontent.com/shane7out/Instagram/claude/master-file-e6ofy0/.github/db-task/mac/owner-login.sh?$(date +%s)" -o /tmp/owner-login.sh && bash /tmp/owner-login.sh
```
This creates your owner login and installs the owner-only rules, including the new tighter ones (restaurants, directory, offers, Instagram sign-up list). After it, sign in on the Points admin page before editing restaurants or offers. Details: DB_RULES_TIGHTER_2026-12-27.md.

## 3. After step 2: add the restaurants staged from the hater-list sweep
They are waiting in `docs/key-integration/WATCHLIST_STAGED_ADDS.json` (Mariscos El Ancla, Sin City Munchies, La Luna Tea and Dessert Bar, Biscuits and Bourbon, Camachos Tacos, Above The Crust Pizza, Sonic The Hedgehog Speed Cafe, Taste Budz LV, Pho Ga Bac Bac, MrFunnelCakeLV, The Butcher Block LV, Bronze Cafe, The Taco Stand, Moxie Ultra Lounge & Restaurant, Mofos Pizza and Pasta, Scrambled, Marsigliano's Pizzeria & More, The Madhouse Coffee, Poke Heaven, Honesty Wings LV, Hatoya Las Vegas, DAON. table, El Barba's Hotdogs, Itslapz BBQ, Piapan Bread, Pier88 North Las Vegas, Saint Louis Que, Pollos El Belikin, ITs SUSHI Henderson, Pop Café, Kravee Kitchenz), plus Key'z Kitchen, Monroe's Kitchen, Moms Refrigerator, Amena Cafe, Backstage Deli at Luxor, Beer Zombies, Bell's BBQ, Bleu Bird Kitchen LV, The Court Cafe LV, Bouchon Bistro and Tony Gemignani's pizza group Carl's Donuts, Best Burger Las Vegas, Corsa Coffee and Mia Ava East Coast Pizza (city to confirm) Pizza Baby! (store closed, trailer only) Win Kee HK BBQ, Cookies By Design, Ely's Restaurant, Fiesta Mex, Heavenly Pies, Island Sushi and Grill, Jong-Ro Chicken, Little Ding's, Lucille's BBQ (Las Vegas location to confirm) and Mg Patisserie, Nittaya's Secret Kitchen, Oden Spicy Hot Pot Las Vegas, Pho Aimie Vietnamese Cuisine, RAKKAN Ramen, Izzy's Pizza, Ramen Tatsu LV, Ramen Sora Las Vegas, Roy Family BBQ and Catering, Sen of Japan, Shey's Kitchen, Trap Hibachi, Soup Dumpling Las Vegas, Grand Tiki, Sushi & Joy, Crave Cookies, Yaw Farm Coffee Roaster, Yoshiya Japanese Kitchen, Zabb Thai Spice Kitchen, Big Dan Xian Taste, Lunakin Café, Baba's Hot Chicken, BLVD BAR BQ & WINGS, Café Calavera, Cakes Las Vegas, Cin City Cuisine Catering, Tacos 4 Moran, Seared Vegas, Taqueria La Casa del Pastor, El Pa Mariscos y Botanas, Vegas Street Dogs, Big Man's Sno-Balls, Dark Moon Coffee Roasters, Hawthorne Craft Bar & Kitchen, Cajun Crackin, Detroit Cornedbeef LV, One Bite Pizza Fest (event), Lip Smacking Foodie Tours, Hayworth Steakhouse, Milos (chef), Giuseppes Bar & Grille, Charm Thai Kitchen, Balazo's Tacos (catering) (added 2026-12-29). Adding needs the owner login from step 2, so the add script comes after it; tell me and I will write it. Before adding: check Pier88 and ITs SUSHI against the existing records (the database may already have another location). Also staged 2026-12-31 (new restaurants found in the news): Grey Witch, Social Station Kitchen & Cocktails, The Hat Restaurant, Herbs & Rye, In Shawn's Kitchen.

## 4. Per-restaurant sign-in, pilot Vanilla Rice (later)
Plan: RESTAURANT_SIGN_IN_PLAN.md. Step 1 (the new rules, tested) is in progress; it needs step 2 first.

## 5. Still needs a decision from you
- The real nearby-businesses list for Johnny Mac's needs a data source (a new outside host).
- Milkcow's second address (for the Key Rewards tour).
- Vanilla Rice ZIP 89121 (my best knowledge) and its phone.
- A lawyer's review of the Johnny Mac's terms, privacy and text and email consent wording.

## Nearby businesses database (added 2026-12-27)
Run once (needs owner-login.sh done first). Adds the jm_crm lists, changes nothing else, backs out by itself if a check fails:
curl -sL --retry 8 --retry-delay 1 --connect-timeout 15 --speed-limit 3000 --speed-time 6 --max-time 150 "https://raw.githubusercontent.com/shane7out/Instagram/claude/master-file-e6ofy0/.github/db-task/mac/deploy-johnny-rules.sh?cb=$(date +%s)" -o /tmp/dj.sh && bash /tmp/dj.sh

## Added 2026-12-28: Key Rewards redeems show up on the Treasury by themselves
- Run on the Mac (after owner-login is done and you say go): `curl -fsSL "https://raw.githubusercontent.com/shane7out/Instagram/claude/master-file-e6ofy0/.github/db-task/mac/deploy-kr-redeems.sh?cb=$(date +%s)" | bash`
- It adds one small section (kr_redeems): anyone can add a redeem record (6 digit code, amount, business, time; no name or email), only you can read them. It checks itself and puts your old rules back if anything fails.
- After that, each time a signed-in guest taps Redeem, the Treasury page (PIN) shows the business wallet totals and the latest redeems.

## Added 2026-12-28: Stories and reels list (people who follow you or watch your stories and reels)
- The page is https://keytechnologies.si/story-viewers.html (PIN). It is linked in your control center (key-owner) as "Stories and reels". Until the Mac step it saves on your phone only.
- Mac command (after owner-login is done and you say go): `curl -sL -o /tmp/igv.sh "https://raw.githubusercontent.com/shane7out/Instagram/claude/master-file-e6ofy0/.github/db-task/mac/deploy-ig-viewers.sh?cb=$(date +%s)" && bash /tmp/igv.sh`
- It adds one section (ig_viewers) that only you can read or write. The names are never put in the public repo.

- 2026-12-28: re-run deploy-ig-viewers.sh (the Stories and reels rules gained the fields fo, fg, po, t, s, w: numbers, type, days seen, follow date). Until then those extras stay on the phone only.

- 2026-12-29 (LVR2 DM tomorrow and clean up): two new record fields (lt = put at the back of the line, sn = checked in clean-up). Re-run the same rules step: `curl -sL -o /tmp/igv.sh "https://raw.githubusercontent.com/shane7out/Instagram/<commit>/.github/db-task/mac/deploy-ig-viewers.sh" && bash /tmp/igv.sh`. Until it is run, those two marks live only on the phone (the page still works).
- 2026-12-30 (hot list follow-up note and date): two new record fields (hn = follow-up note, hd = follow-up date). Re-run the same rules step (deploy-ig-viewers.sh) at the commit that has this line. Until then a note saves on the phone only (the database keeps the basic fields).
- 2026-12-30 (influencer follower counts): one more record field (fc = followers Shane types in; cb = the "can't message yet" wait time; em, es = the Emails to send list; iv, ivn = the Investigate list; cbn = the note on a person you cannot DM yet). Same rules step (deploy-ig-viewers.sh) at the commit that has this line. Until then a number he types saves on his phone only. The starting numbers come from the watch list text ("about N followers") and are labelled "about".


## Added 2026-12-31: hotels and law firms lists in the database
Adds two owner-only lists (dashboard_hotels_crec, dashboard_law_crec), saves your rules first, checks, undoes itself if a check fails, then loads the staged lists (93 hotels, 42 law firms) only into empty lists. It asks for the owner email and password like the earlier steps.
```
curl -sL --retry 8 --retry-delay 1 --connect-timeout 15 --speed-limit 3000 --speed-time 6 --max-time 150 "https://raw.githubusercontent.com/shane7out/Instagram/claude/master-file-e6ofy0/.github/db-task/mac/deploy-hotels-law-db.sh?cb=$(date +%s)" -o /tmp/hl.sh && bash /tmp/hl.sh
```
