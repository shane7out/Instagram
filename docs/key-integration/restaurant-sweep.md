# Restaurant sweep (Shane, 2026-12-31: find the active restaurants we are missing, with addresses, 500 at a time)

Method: web search of Instagram profile pages by neighborhood and cuisine, then compare with the LVR list and LVR2 (by handle). New ones are staged in WATCHLIST_STAGED_ADDS.json and added to LVR2 (LVR restaurants folder). Addresses are what the profile snippet shows; many show only a street or none.

- Round 1 (16 searches: Chinatown, Korean, Japanese, Chinese, Vietnamese, Thai, Henderson, North Las Vegas, Summerlin, Mexican, Italian, brunch, burgers, Mediterranean, seafood, bars): 109 candidates found, 31 already in LVR, 78 new added (48 with a street address).
