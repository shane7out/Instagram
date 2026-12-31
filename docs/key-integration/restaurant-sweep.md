# Restaurant sweep (Shane, 2026-12-31: find the active restaurants we are missing, with addresses, 500 at a time)

Method: web search of Instagram profile pages by neighborhood and cuisine, then compare with the LVR list and LVR2 (by handle). New ones are staged in WATCHLIST_STAGED_ADDS.json and added to LVR2 (LVR restaurants folder). Addresses are what the profile snippet shows; many show only a street or none.

- Round 1 (16 searches: Chinatown, Korean, Japanese, Chinese, Vietnamese, Thai, Henderson, North Las Vegas, Summerlin, Mexican, Italian, brunch, burgers, Mediterranean, seafood, bars): 109 candidates found, 31 already in LVR, 78 new added (48 with a street address).
- Round 2 (5 helpers, about 110 searches: Latin and Caribbean, Asian, American and casual, by area and street, bars and European): 455 candidates, 272 new added (about 106 with a street address). Total new so far: 350.
- DM reach (Shane, 2026-12-31): he can only message restaurants that already reply to him, or accounts in Vegas; accounts outside Vegas or weak or new accounts often cannot be reached. So keep the sweep to Las Vegas valley accounts and expect some "Failed to send".
- Round 3 (3 helpers, about 85 searches: Italian/pizza/bakeries/cafes, Mexican/seafood/steak/BBQ/Korean, bars/coffee/breweries): new ones added; staged list now sums all rounds (see WATCHLIST_STAGED_ADDS.json).
- Round 4 (2 helpers, about 60 searches: streets and neighborhoods, cuisines not yet covered): added. Running total of new restaurants from the sweep is in the commit message and WATCHLIST_STAGED_ADDS.json (notes say 'restaurant sweep').
- Round 5 (2 helpers, about 60 searches: food halls, locals casino restaurants, markets, chains with their own valley accounts, specialty shops): added. Yield is falling: about 50 new per helper.
