# Mac commands waiting for Shane (kept in order; give them ONE AT A TIME, each as a fenced block)

Every command is `curl -sL --retry 8 --retry-delay 1 --connect-timeout 15 --speed-limit 3000 --speed-time 6 --max-time 150 "https://raw.githubusercontent.com/shane7out/Instagram/claude/master-file-e6ofy0/.github/db-task/mac/<script>?cb=$(date +%s)" | bash` (the dashboard ones use the form `-o /tmp/x.sh && bash /tmp/x.sh [arg]`, see their headers).

DONE: deploy-key-rules.sh (2026-12-07, ALL CHECKS PASSED: PIN can read the leads); dashboard-errbanner.sh remove (red error box gone); deploy-key-inbox.sh (first version, swipe).

TO RUN, in this order:
1. deploy-key-inbox.sh   - Inbox with Trash, swipe, no sliding pills, the current top bar, Instagram button, Inter name font.
2. deploy-owner-pages.sh - Prospect CRM, Leads, Advertisers: current top bar, back/forward strip hidden, headers under the bar, Inter name font.
3. deploy-kt-outreach.sh and deploy-key-room.sh - Outreach and DM room: same bar fixes.
4. deploy-dashboard-topbar.sh - the live CRM dashboard bar (marker KTBAR01).
5. dashboard-ktdm-others.sh and dashboard-dmtext.sh - the DM wording and the other-brand DMs.
6. deploy-key-lb.sh - games leaderboard rules (key_lb, with the PIN account allowed to remove and block players), the test player, rollback on failure.

After each: tell Claude what it printed. Never paste the owner email or password in chat (the rules and leaderboard scripts ask for them in Terminal).
