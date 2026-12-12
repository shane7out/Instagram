# Mac commands waiting for Shane (kept in order; give them ONE AT A TIME, each as a fenced block)

Every command is `curl -sL --retry 8 --retry-delay 1 --connect-timeout 15 --speed-limit 3000 --speed-time 6 --max-time 150 "https://raw.githubusercontent.com/shane7out/Instagram/claude/master-file-e6ofy0/.github/db-task/mac/<script>?cb=$(date +%s)" | bash` (the dashboard ones use the form `-o /tmp/x.sh && bash /tmp/x.sh [arg]`, see their headers).

DONE: deploy-key-rules.sh (2026-12-07, ALL CHECKS PASSED: PIN can read the leads); dashboard-errbanner.sh remove (red error box gone); deploy-key-inbox.sh (first version, swipe).

TO RUN, in this order:
1. deploy-key-inbox.sh   - Inbox with Trash, swipe, no sliding pills, the current top bar, Instagram button, Inter name font.
2. deploy-owner-pages.sh - Prospect CRM, Leads, Advertisers: current top bar, back/forward strip hidden, headers under the bar, Inter name font.
3. deploy-kt-outreach.sh, deploy-kt-crm.sh and deploy-key-room.sh - Outreach, the Prospect CRM and the DM room: same bar fixes, and kt-crm/kt-outreach also pick up the current Key Technologies DM wording (company-first, no feature list, 364 characters - this is the one Shane saw as the old "one big block" message with no phone number).
4. deploy-dashboard-topbar.sh - the live CRM dashboard bar (marker KTBAR01).
5. dashboard-ktdm-others.sh and dashboard-dmtext.sh - the same current DM wording on the dashboard's blue "DM Key Technologies" button (Golf/Models/Influencers cards too), and the other-brand DMs. (2026-12-11: dashboard-dmtext.sh must be re-run once: the Ads message left a literal {name} in the second sentence; fixed as ADSTXT26, first hello led by profit services (email, text, new clients, ads) and a matching follow-up.)
6. dashboard-ktdm-list.sh (2026-12-11) - "Key Tech: need DM" and "Key Tech: DM'd" lists in the Ads tab, and smooth scrolling in the Ads list. Run AFTER dashboard-ktdm-others.sh and dashboard-dmtext.sh.
7. DONE 2026-12-12 (ALL CHECKS PASSED): deploy-key-rules.sh (2026-12-12) - adds the visit-replay rules (key_pageviews/replay: the site may add a chunk, only you can read). It asks for your owner email and password in Terminal, tests itself live (a stranger cannot read replays, you can) and puts the old rules back if any check fails. Until it runs, replays are simply not recorded (the site stops quietly after one refused write).
6. deploy-key-lb.sh - games leaderboard rules (key_lb, with the PIN account allowed to remove and block players), the test player, rollback on failure.

After each: tell Claude what it printed. Never paste the owner email or password in chat (the rules and leaderboard scripts ask for them in Terminal).
