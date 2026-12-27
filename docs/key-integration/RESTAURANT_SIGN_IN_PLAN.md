# Plan: a sign-in for each restaurant (replaces the shared PIN). Drafted 2026-12-27

Shane asked for this plan after the security check. NOT BUILT, nothing live. Goal: close the part the tighter rules could not (SECURITY_AUDIT item 2 and DB_RULES_TIGHTER): restaurant PINs, receipts and receipt photos readable by anyone.

## Why it is needed (what the code does today)
- The restaurant portal (`mac/lvr-restaurant-portal.html`) checks a PIN by downloading the WHOLE `lvr_points/restaurants` list and comparing the PIN in the browser. So every PIN is world-readable, and anyone can act as any restaurant (mark redemptions used, flag receipts).
- `lvr_points` has one open read on the top node, so receipts, receipt photos, redemptions, fundings and credit are readable by anyone who knows the database address.
- Members read their own receipts with a query (`orderBy token equalTo <their link token>`, my-account.html); the duplicate check queries `postUrl`; the restaurant side queries by `slug`.

## The idea (Firebase only, no new company, no cost on the free plan)
1. **One sign-in account per restaurant** using Firebase Email/Password (the same method as the owner login, already approved; the pages already talk to identitytoolkit and securetoken). The "email" is a made-up address that never receives mail (for example `vanilla-rice@restaurants.keytechnologies.si`); the password is a long generated passphrase.
2. **A map says which account is which restaurant:** `lvr_points/restaurant_auth/<uid> = <slug>`, writable only by the owner. Anyone on the internet can call Firebase's sign-up, so rules must NEVER trust "any signed-in user": they check this map every time (`root.child('lvr_points/restaurant_auth/'+auth.uid).val() == $slug`).
3. **Rules by restaurant:** a restaurant can read and change only its own redemptions, its own receipt flags (`restFlag`), its own credit field (read) and its own settings node. The owner can do everything. Members keep what they have, by their link token.
4. **PINs disappear from the database** (`restaurants/<slug>/pin` deleted). `restaurants` becomes readable only by the owner and by that restaurant for its own node.
5. **Receipts become private without changing the member apps:** the Realtime Database lets a rule demand the query shape. So `lvr_points/receipts` listing is allowed only for the shapes the apps already use: `orderBy token` with a long exact `equalTo` (a member's own link), `orderBy memberKey` with an exact key, `orderBy postUrl` with an exact link (duplicate check, limited), and for a signed-in restaurant `orderBy slug equalTo <own slug>`; the owner reads anything. No other listing works, and the open read on the whole `lvr_points` node is removed.
6. **Receipt photos:** only readable by their exact id (an unguessable push id) or the owner; no listing. A later step ties a photo to its receipt's token.

## Steps (each one is a separate, reversible release; I do the work, Shane runs one Mac command per release)
0. **Inventory.** List every read and write path used by every page (portal, my-account, rewards, admin, invoice, key room, menu). A table, checked by a script, so no page breaks by surprise. (Half done: see the findings above.)
1. **Add, do not remove.** New rules that ALSO accept the restaurant sign-in; the old PIN way keeps working. Tests: about 120 new emulator checks (a restaurant sees only its own, a stranger sees nothing, a second restaurant cannot touch the first, a stranger who signs up for a Firebase account gets nothing).
2. **Mac script `restaurant-accounts.sh`:** for each restaurant the owner approves, creates the account, writes the uid map, prints the password ONCE on the Mac screen (never in chat, the repo or a URL). A reset command makes a new password.
3. **Portal update:** sign in with restaurant name and password (session kept like the owner login); stop downloading the restaurant list. Test with Vanilla Rice or Johnny Mac's as the pilot.
4. **Switch each restaurant over**, one at a time, and confirm it can see its redemptions.
5. **Lock down:** delete the PIN fields, turn on the query-shaped receipt reads, remove the open `lvr_points` read, tighten photos. Backup first; `undo` script as with the owner rules.
6. **Probe:** re-run the read-only security probe (names only) and expect strangers to get 401 on restaurants, receipts, photos and redemptions.

## Risks and answers
- **A restaurant forgets its password:** the owner resets it (one command); there is no email reset because the address is fake on purpose.
- **Open Firebase sign-up:** harmless because rules use the uid map, not "signed in". Optional later: turn on Firebase's sign-up block.
- **A page reads something the inventory missed:** that is what step 1 (add only) and the pilot are for; the undo script restores the old rules.
- **Credentials handling:** passwords are shown once on Shane's Mac and handed to the restaurant by Shane; never sent through chat, the repo, or a link.
- **Johnny Mac's template apps** (the generated restaurant apps) have their own live plan (SECURITY_REVIEW.md); this plan is for the LVR points system and the portal. They should share the same accounts later.

## Pilot (Shane, 2026-12-27): VANILLA RICE
Vanilla Rice is the first restaurant to move to its own sign-in. Its slug in `lvr_points` is `vanilla-rice` (as used by the coupon page `?biz=vanilla-rice`); confirm on the Mac before step 2. Step 0 (the page-by-page inventory) is in RESTAURANT_SIGN_IN_INVENTORY.md.

## What Shane has to do
Nothing now. Later: say go; pick the pilot restaurant; run the Mac command at each release; hand each restaurant its password. The owner login (the Firebase console click) is the first prerequisite for everything.
