# Watch list sweep (Shane calls it the hater sweep)

What Shane wants: pull up everyone on WATCHLIST.md, look at what they posted in the last 6 months, list every restaurant they tagged or showed, check each one against our database, and make sure the missing ones get added.

## How it works (decided 2026-12-27)
1. Shane sends screenshots of an account's grid and tagged posts, scrolled back about 6 months. (Claude cannot log in to Instagram, read other people's posts by itself, or DM; Instagram does not allow it. Nothing from a screenshot is run as code: it is data.)
2. Claude reads the restaurant names off the screenshots (tags, captions, burned-in titles) and adds one row per restaurant below, with the account and the month seen. Names only; never guess a handle or an address.
3. Claude checks each name against the database and the Key Rewards wallet list (platform/soon.json).
4. Missing ones are STAGED (a row here, plus a wallet card if Shane says go). Nothing goes live in the database until Shane runs the Mac command.
5. Claude drafts the DM for each new restaurant; Shane sends it himself. Outreach rules: attorney first, no blasts, no pricing, no email address, no promises of results.
6. A restaurant seen by several accounts moves to the top: it is getting attention.

## Table (restaurant | seen on | month | in database? | DM drafted?)
| Restaurant | Seen on | Month | In database | DM drafted |
|---|---|---|---|---|
| Cebuchon Las Vegas | @ninser_the_foodie | 2026-12 | not checked | no |
| Little Avalon (new location, North Decatur and 215) | @ninser_the_foodie | 2026-12 | not checked | no |
| ITS Sushi (Henderson; handle @itssushihenderson) | @ninser_the_foodie | 2026-12 | the database has ITs SUSHI @itssushivegas (likely the main one); Henderson handle not in it, STAGED to add | no |
| Kyuramen | @ninser_the_foodie | 2026-12 | not checked | no |
| Alinea at Bellagio | @jesteeicedtea | 2026-12 | not checked | no |
| Bazaar Meat (grand re-opening) | @jesteeicedtea | 2026-12 | not checked | no |
| The Wise Ox | @foodiedhillon | 2026-12 | not checked | no |
| Golden Steer | @foodiedhillon | 2026-12 | not checked | no |
| The Corner Store (World Famous Wagyu French Dip) | @foodiedhillon | 2026-12 | not checked | no |
| With Love Alva (dessert, ice cream cones) | @hookedlv | 2026-12 | not checked | no |
| Melo Melo | @doseofvegas (story highlight) | 2026-12 | not checked | no |
| Shinjuku | @doseofvegas (story highlight) | 2026-12 | not checked | no |
| Happy Lamb | @doseofvegas (story highlight) | 2026-12 | not checked | no |
| Hatoya | @doseofvegas (story highlight) | 2026-12 | not checked | no |
| Maiko Matcha | @doseofvegas (story highlight, name partly cut off) | 2026-12 | not checked | no |
| O Tea Bar | @doseofvegas (cup in a post) | 2026-12 | not checked | no |
| Mott 32 | @lvfoodgoddess (story highlight) | 2026-12 | not checked | no |
| Carbone Riviera | @lvfoodgoddess (post) | 2026-12 | not checked | no |
| Shabu Rokka (new in southwest Las Vegas) | @lvfoodgoddess (post) | 2026-12 | not checked | no |
| Soup dumpling spot in Chinatown Las Vegas (name not clear) | @lvfoodgoddess (post) | 2026-12 | not checked | no |
| Chica Las Vegas | @lvfoodgoddess (post) | 2026-12 | not checked | no |
| Mok Bar (Korean grub) | @keytomyheartofficial (pinned post) | 2026-12 | not checked | no |
| Oscar's Steakhouse (Plaza Hotel, Vegas steakhouse bucket list) | @keytomyheartofficial (post) | 2026-12 | not checked | no |
| Martha Stewart's Vegas restaurant (name to confirm) | @keytomyheartofficial (post) | 2026-12 | not checked | no |
| Lucia's Cocina y Cantina | @thatssovegas (post) | 2026-12 | not checked | no |
| Terminal 4 on Water St (cocktails) | @dinnertimelasvegas (post) | 2026-12 | not checked | no |
| Holiday Hoagie (a hoagie special; restaurant name to confirm) | @dinnertimelasvegas (post) | 2026-12 | not checked | no |
| Ugly Sweater Party pizza (restaurant name to confirm) | @dinnertimelasvegas (post) | 2026-12 | not checked | no |
| An all you can eat sushi spot (name to confirm) | @dinnertimelasvegas (post) | 2026-12 | not checked | no |
| The Butcher Block | @brandonfromvegas (post) | 2026-12 | not checked | no |
| Barbie Cafe (coming to Las Vegas) | @lasbucketlist (story highlight) | 2026-12 | not checked | no |
| Holly Jolly Bar (new Christmas bar, name from highlight text; to confirm) | @lasbucketlist (story highlight) | 2026-12 | not checked | no |
| An Emo Christmas bar (name to confirm) | @lasbucketlist (post) | 2026-12 | not checked | no |
| Zeppola Cafe / Il Ristorante (Venetian) | @nauman_eatz (pinned post) | 2026-12 | not checked | no |
| Jashn | @nauman_eatz (pinned post) | 2026-12 | not checked | no |
| Maroon Caribbean Steakhouse | @nauman_eatz (pinned post) | 2026-12 | not checked | no |
| Burger Wars (event or spot, name from story highlight) | @nauman_eatz (story highlight) | 2026-12 | not checked | no |
| A New York celebrity-hotspot steakhouse now open in Las Vegas (name to confirm) | @lasvegasblogger (post) | 2026-12 | not checked | no |
| Goong KKQ (Korean BBQ) | @vegaseatthis (story highlight) | 2026-12 | not checked | no |
| Nukha | @vegaseatthis (story highlight) | 2026-12 | not checked | no |
| Matiki Island BBQ | @vegaseatthis (story highlight) | 2026-12 | not checked | no |
| Okinawa On... (name cut off; to confirm) | @vegaseatthis (story highlight) | 2026-12 | not checked | no |
| Boba Master (name partly cut off; to confirm) | @vegaseatthis (story highlight) | 2026-12 | not checked | no |
| 8 Ounce Steakhouse | @vegaseatthis (post) | 2026-12 | not checked | no |
| Mercato della Pescheria (Brosway Italia) | @vegaseatthis (post) | 2026-12 | not checked | no |
| Papi Steak (steak at home) | @lasvegasfill (post) | 2026-12 | not checked | no |
| Red Leaf organic coffee | @lasvegasfill (post) | 2026-12 | not checked | no |
| A new date night sushi restaurant (name to confirm) | @bestoflasvegas702 (post) | 2026-12 | not checked | no |
| A sushi spot with Strip views and an all you can drink beer and sake special (name to confirm) | @bestoflasvegas702 (post) | 2026-12 | not checked | no |
| The Corner Store (Christmas reservation post) | @sophiafoodphan (post) | 2026-12 | not checked | no |
| DeMarco's | @antonio_loves_wings (post) | 2026-12 | not checked | no |
| Spice Drops (hot sauce product) | @antonio_loves_wings (post) | 2026-12 | not checked | no |
| A rooftop lounge with a Double Chicken Please cocktail menu (name to confirm) | @romarealica (post) | 2026-12 | not checked | no |
| Nudo Italian | @vegas_eats_702 (story highlight) | 2026-12 | not checked | no |
| Umiya Sushi | @vegas_eats_702 (story highlight) | 2026-12 | not checked | no |
| DeMarco's | @vegas_eats_702 (post) | 2026-12 | not checked | no |
| A dark fantasy realm bar (name to confirm) | @vegas_eats_702 (post) | 2026-12 | not checked | no |
| Dark Sister (Arts District bar) | @ddoesvegas (reel) | 2026-12 | not checked | no |
| A viral Japanese seafood buffet (name to confirm) | @tallzz_ (reel) | 2026-12 | not checked | no |
| Villa's Tacos (second location at Red Rock food court, early 2027) | @wherevegaseats (post) | 2026-12 | not checked | no |
| Kame Omakase (Chef Eric Kim, Durango Resort food hall) | @wherevegaseats (post) | 2026-12 | not checked | no |
| A viral French cafe pop-up at Durango (name to confirm) | @wherevegaseats (post) | 2026-12 | not checked | no |
| Friends (burgers and pizza in the same box; name to confirm) | @wherevegaseats (reel) | 2026-12 | not checked | no |
| The Corner Store | @baileyzeats (reel) | 2026-12 | not checked | no |
| Chojang House (Korean) | @baileyzeats (reel) | 2026-12 | not checked | no |
| Le Cafe Vegas | @baileyzeats (reel) | 2026-12 | not checked | no |
| A pizza and cheesesteak spot with a 27 million view reel (name to confirm) | @baileyzeats (reel) | 2026-12 | not checked | no |
| Glass Box (sushi and small plates) | @seema.eats (post) | 2026-12 | not checked | no |
| Tacos Los Neri | @seema.eats (post) | 2026-12 | not checked | no |
| The Las Vegas Bakery | @seema.eats (post) | 2026-12 | not checked | no |
| The Sand Dollar (haunting spring mountain drink) | @seema.eats (post) | 2026-12 | not checked | no |
| Itslapz BBQ (3401 Sammy Davis Jr Dr, popup Friday and Saturday; handle @itslapz_bbq) | @thatc0mpt0nf00die (reel) | 2026-12 | not in Sept 2026 backup; STAGED to add (WATCHLIST_STAGED_ADDS.json) | no |
| Snappy's (drive-in movie night burger) | @its.veliaa (reel) | 2026-12 | not checked | no |
| A coffee shop with real trees inside (name to confirm) | @its.veliaa (reel) | 2026-12 | not checked | no |
| Sugarcane | @fantazticfood (story highlight) | 2026-12 | not checked | no |
| Nielsen's Frozen Custard | @fantazticfood (post) | 2026-12 | not checked | no |
| Dark Moon Coffee Roasters | @fantazticfood (reel) | 2026-12 | not checked | no |
| Momofuku | @dongkyuverymuch (story highlight) | 2026-12 | not checked | no |
| Gaze by RL | @dongkyuverymuch (story highlight) | 2026-12 | not checked | no |
| Taste of Gujurat (Indian) | @nothingtodolveats (pinned post) | 2026-12 | not checked | no |
| Sukoshi (Christmas shopping reel) | @ak.lv.foodie (reel) | 2026-12 | not checked | no |
| Philhouse (Filipino grocery and food, Paskong Pinoy) | @detdetdaily (reel) | 2026-12 | not checked | no |
| A Filipino happy hour spot (name to confirm) | @detdetdaily (reel) | 2026-12 | not checked | no |
| A Summerlin BBQ spot (name to confirm) | @detdetdaily (post) | 2026-12 | not checked | no |
| The Pottery Shop | @detdetdaily (reel) | 2026-12 | not checked | no |
| Kase Sake and Sushi (tuna carving omakase) | @ifindfood (reel) | 2026-12 | not checked | no |
| Waffle University (Korean waffle) | @ifindfood (reel) | 2026-12 | not checked | no |
| Bar Centifolia (new bar) | @ifindfood (reel) | 2026-12 | not checked | no |
| Bacchanal Buffet (Caesars Palace) | @explorevegas1 (reel) | 2026-12 | not checked | no |
| Garden Buffet (Garden Buffet, Station Casinos area) | @explorevegas1 (reel) | 2026-12 | not checked | no |
| South Point Buffet | @explorevegas1 (reel) | 2026-12 | not checked | no |
| Xaaret Mexico (cheap margaritas and beers) | @bookmarklasvegas (reel) | 2026-12 | not checked | no |
| The newest Vanderpump restaurant (name to confirm) | @bookmarklasvegas (post) | 2026-12 | not checked | no |
| Burgundy French Bakery-Cafe | @lasvegasfoodievibes (pinned post) | 2026-12 | not checked | no |
| The X Pot (all you can eat hot pot 2.0) | @lasvegasfoodievibes (pinned post) | 2026-12 | not checked | no |
| Skyfall Rooftop Bar and Lounge | @allaboutvegas_ (reel) | 2026-12 | not checked | no |
| Zeppola Cafe (The Venetian) | @allaboutvegas_ (reel) | 2026-12 | not checked | no |
| Smash and Slice (Las Vegas, one year anniversary) | @eatwithvaughn (post) | 2026-12 | not checked | no |
| Nukah (brunch, Town Square) | @latelywithmarie (post) | 2026-12 | not checked | no |
| China Mama | @vegasbythebite (story highlight) | 2026-12 | not checked | no |
| Other Mama | @vegasbythebite (story highlight) | 2026-12 | not checked | no |
| Lullabar | @vegasbythebite (reel) | 2026-12 | not checked | no |
| Lorenzo (California Italian, opening Nov 28) | @mckay.approved (reel) | 2026-12 | not checked | no |
| Leticia's (Mexican, now open at Sunset Station) | @nadiainvegas (reel) | 2026-12 | not checked | no |
| A retro gaming bar (name to confirm) | @sin_city_secrets (pinned post) | 2026-12 | not checked | no |
| A speakeasy (name to confirm) | @sin_city_secrets (reel) | 2026-12 | not checked | no |
| Bleau (story highlight) | @sin_city_secrets | 2026-12 | not checked | no |
| Terminal 4 (Water Street cocktail lounge) | @zoiesfoodjournal (reel) | 2026-12 | not checked | no |
| Lucino's Pizza (cheesesteak pretzel stromboli) | @zoiesfoodjournal (reel) | 2026-12 | not checked | no |
| Sharky's Modern Mexican | @zoiesfoodjournal (reel) | 2026-12 | not checked | no |
| Braseria by EDO | @zoiesfoodjournal (post) | 2026-12 | not checked | no |
| A Mediterranean all you can eat buffet (name to confirm) | @vegasadventuresandbeyond (reel) | 2026-12 | not checked | no |
| A Vegas all you can eat sushi spot (name to confirm) | @vegasadventuresandbeyond (reel) | 2026-12 | not checked | no |
| Vic and Anthony's Steakhouse | @vegas (new post) | 2026-12 | not checked | no |
| Torien at Tenshou Collection | @vegas (reel) | 2026-12 | not checked | no |
| Jeff's Bagel Run (Henderson; handle @jeffsbagelrun as tagged in the caption) | @lvfoodiegang (collab post with @urvegasgems) | 2026-12 | YES, record 1326 (Sept 2026 backup, handle @jeffsbagelrun; live not checked) | no |
| El Barba's Hotdogs Las Vegas (handle @el_barbas_hotdogs_lasvegas as tagged; bacon wrapped hotdogs) | @thatc0mpt0nf00die (post, 3 others tagged, seen in @lvfoodiegang's posts) | 2026-12 | not in Sept 2026 backup; STAGED to add (WATCHLIST_STAGED_ADDS.json), not live until the Mac step | no |
| Tacos del Barrio (handle @tacosdelbarrio, partly cut off; sponsor on El Barba's Christmas outreach flyer) | @el_barbas_hotdogs_lasvegas (own profile, post) | 2026-12 | not checked | no |
| Carne Seca El Compa (handle @carneseca_elcompa, tagged in Pollos El Belikin's bio) | @polloselbelikin (bio) | 2026-12 | not checked | no |
| Seared Vegas (Las Vegas Cajun cuisine, handle @searedvegas) | @lvfoodiegang, @thatc0mpt0nf00die (collaborator on the same post) | 2026-12 | YES, in the Sept 2026 backup (@searedvegas; live not checked) | no |
| GEN X Korean BBQ House, Sahara (5125 W Sahara Ave, Las Vegas, NV 89146; hosting dates Dec 23 and Dec 26-27) | DM to Shane's account from Chubby Group (screenshot 2026-12-27) | 2026-12 | not checked | no |
| GEN X Korean BBQ House, Miracle Mile (3663 S Las Vegas Blvd Ste 580, Las Vegas, NV 89109; opening expected Dec 29) | DM to Shane's account from Chubby Group (screenshot 2026-12-27) | 2026-12 | not checked | no |
| Chubby Cattle (Chubby Group; Instagram handle begins chubbycattlebb, cut off in the screenshot, handle not guessed) | DM to Shane's account from Chubby Group (screenshot 2026-12-27) | 2026-12 | not checked | no |
| Battista's Hole in the Wall (#1, Las Vegas) | @discovery_matt (post: 50 Best Italian Restaurants in Nevada) | 2026-12 | not checked (the live database cannot be read from here) | no |
| The Bootlegger Italian Bistro (#2, Las Vegas) | @discovery_matt (post: 50 Best Italian Restaurants in Nevada) | 2026-12 | not checked (the live database cannot be read from here) | no |
| Nora's Italian Cuisine (#3, Las Vegas) | @discovery_matt (post: 50 Best Italian Restaurants in Nevada) | 2026-12 | not checked (the live database cannot be read from here) | no |
| Esther's Kitchen (#4, Las Vegas) | @discovery_matt (post: 50 Best Italian Restaurants in Nevada) | 2026-12 | not checked (the live database cannot be read from here) | no |
| Capo's Restaurant and Speakeasy (#5, Las Vegas) | @discovery_matt (post: 50 Best Italian Restaurants in Nevada) | 2026-12 | not checked (the live database cannot be read from here) | no |
| Buddy V's Ristorante (#6, Las Vegas) | @discovery_matt (post: 50 Best Italian Restaurants in Nevada) | 2026-12 | not checked (the live database cannot be read from here) | no |
| Mercato Della Pescheria (#7, Las Vegas) | @discovery_matt (post: 50 Best Italian Restaurants in Nevada) | 2026-12 | not checked (the live database cannot be read from here) | no |
| GIADA (#8, Las Vegas) | @discovery_matt (post: 50 Best Italian Restaurants in Nevada) | 2026-12 | not checked (the live database cannot be read from here) | no |
| Casa Di Amore (#9, Las Vegas) | @discovery_matt (post: 50 Best Italian Restaurants in Nevada) | 2026-12 | not checked (the live database cannot be read from here) | no |
| Ferraro's Ristorante (#10, Las Vegas) | @discovery_matt (post: 50 Best Italian Restaurants in Nevada) | 2026-12 | not checked (the live database cannot be read from here) | no |
| Sinatra (#11, Las Vegas) | @discovery_matt (post: 50 Best Italian Restaurants in Nevada) | 2026-12 | not checked (the live database cannot be read from here) | no |
| Ventano Italian Grill & Seafood (#12, Henderson) | @discovery_matt (post: 50 Best Italian Restaurants in Nevada) | 2026-12 | not checked (the live database cannot be read from here) | no |
| Piero's Italian Cuisine (#13, Las Vegas) | @discovery_matt (post: 50 Best Italian Restaurants in Nevada) | 2026-12 | not checked (the live database cannot be read from here) | no |
| Amore Taste of Chicago (#14, Las Vegas) | @discovery_matt (post: 50 Best Italian Restaurants in Nevada) | 2026-12 | not checked (the live database cannot be read from here) | no |
| Marsigliano's Pizzeria & More (#15, Las Vegas) | @discovery_matt (post: 50 Best Italian Restaurants in Nevada) | 2026-12 | not checked (the live database cannot be read from here) | no |
| Siena Italian Authentic Trattoria and Deli (#16, Las Vegas) | @discovery_matt (post: 50 Best Italian Restaurants in Nevada) | 2026-12 | not checked (the live database cannot be read from here) | no |
| Italian American Club Restaurant (#17, Las Vegas) | @discovery_matt (post: 50 Best Italian Restaurants in Nevada) | 2026-12 | not checked (the live database cannot be read from here) | no |
| Giuseppe's Bar & Grille (#18, Las Vegas) | @discovery_matt (post: 50 Best Italian Restaurants in Nevada) | 2026-12 | not checked (the live database cannot be read from here) | no |
| Amalfi by Bobby Flay (#19, Las Vegas) | @discovery_matt (post: 50 Best Italian Restaurants in Nevada) | 2026-12 | not checked (the live database cannot be read from here) | no |
| La Strada (#20, Reno) | @discovery_matt (post: 50 Best Italian Restaurants in Nevada) | 2026-12 | outside Las Vegas, skipped (Las Vegas only) | no |
| Giuseppe's Bar & Grille (#21, Henderson) | @discovery_matt (post: 50 Best Italian Restaurants in Nevada) | 2026-12 | not checked (the live database cannot be read from here) | no |
| Monzú Italian Oven + Bar (#22, Las Vegas) | @discovery_matt (post: 50 Best Italian Restaurants in Nevada) | 2026-12 | not checked (the live database cannot be read from here) | no |
| BRERA Osteria (#23, Las Vegas) | @discovery_matt (post: 50 Best Italian Restaurants in Nevada) | 2026-12 | not checked (the live database cannot be read from here) | no |
| Al Solito Posto (#24, Las Vegas) | @discovery_matt (post: 50 Best Italian Restaurants in Nevada) | 2026-12 | not checked (the live database cannot be read from here) | no |
| Chicago Joe's Restaurant (#25, Las Vegas) | @discovery_matt (post: 50 Best Italian Restaurants in Nevada) | 2026-12 | not checked (the live database cannot be read from here) | no |
| Amore Taste of Chicago (#26, Henderson) | @discovery_matt (post: 50 Best Italian Restaurants in Nevada) | 2026-12 | not checked (the live database cannot be read from here) | no |
| Matteo's Ristorante Italiano (#27, Las Vegas) | @discovery_matt (post: 50 Best Italian Restaurants in Nevada) | 2026-12 | not checked (the live database cannot be read from here) | no |
| Novella Italian Kitchen (#28, Las Vegas) | @discovery_matt (post: 50 Best Italian Restaurants in Nevada) | 2026-12 | not checked (the live database cannot be read from here) | no |
| Bottiglia Cucina & Enoteca (#29, Henderson) | @discovery_matt (post: 50 Best Italian Restaurants in Nevada) | 2026-12 | not checked (the live database cannot be read from here) | no |
| Casale's Halfway Club (#30, Reno) | @discovery_matt (post: 50 Best Italian Restaurants in Nevada) | 2026-12 | outside Las Vegas, skipped (Las Vegas only) | no |
| Prosecco Fresh Italian Kitchen (#31, Las Vegas) | @discovery_matt (post: 50 Best Italian Restaurants in Nevada) | 2026-12 | not checked (the live database cannot be read from here) | no |
| Anna Marie's Italian Cuisine (#32, Las Vegas) | @discovery_matt (post: 50 Best Italian Restaurants in Nevada) | 2026-12 | not checked (the live database cannot be read from here) | no |
| Roma Deli & Restaurant II (#33, Las Vegas) | @discovery_matt (post: 50 Best Italian Restaurants in Nevada) | 2026-12 | not checked (the live database cannot be read from here) | no |
| Pasta Mia West (#34, Las Vegas) | @discovery_matt (post: 50 Best Italian Restaurants in Nevada) | 2026-12 | not checked (the live database cannot be read from here) | no |
| La Cucina (#35, Reno) | @discovery_matt (post: 50 Best Italian Restaurants in Nevada) | 2026-12 | outside Las Vegas, skipped (Las Vegas only) | no |
| Los Olivos Ristorante (#36, Las Vegas) | @discovery_matt (post: 50 Best Italian Restaurants in Nevada) | 2026-12 | not checked (the live database cannot be read from here) | no |
| Mastrioni's (#37, Las Vegas) | @discovery_matt (post: 50 Best Italian Restaurants in Nevada) | 2026-12 | not checked (the live database cannot be read from here) | no |
| Trattoria Italia (#38, Las Vegas) | @discovery_matt (post: 50 Best Italian Restaurants in Nevada) | 2026-12 | not checked (the live database cannot be read from here) | no |
| Sicilian Ristorante (#39, Las Vegas) | @discovery_matt (post: 50 Best Italian Restaurants in Nevada) | 2026-12 | not checked (the live database cannot be read from here) | no |
| Trattoria Reggiano (#40, Las Vegas) | @discovery_matt (post: 50 Best Italian Restaurants in Nevada) | 2026-12 | not checked (the live database cannot be read from here) | no |
| Milano Restaurant & Bar (#41, Las Vegas) | @discovery_matt (post: 50 Best Italian Restaurants in Nevada) | 2026-12 | not checked (the live database cannot be read from here) | no |
| Luciano's (#42, Elko) | @discovery_matt (post: 50 Best Italian Restaurants in Nevada) | 2026-12 | outside Las Vegas, skipped (Las Vegas only) | no |
| Grape Vine Cafe and Wine Bar (#43, Las Vegas) | @discovery_matt (post: 50 Best Italian Restaurants in Nevada) | 2026-12 | not checked (the live database cannot be read from here) | no |
| La Strega (#44, Las Vegas) | @discovery_matt (post: 50 Best Italian Restaurants in Nevada) | 2026-12 | not checked (the live database cannot be read from here) | no |
| Cucina Italiana (#45, Mesquite) | @discovery_matt (post: 50 Best Italian Restaurants in Nevada) | 2026-12 | outside Las Vegas, skipped (Las Vegas only) | no |
| Johnny's Ristorante Italiano (#46, Reno) | @discovery_matt (post: 50 Best Italian Restaurants in Nevada) | 2026-12 | outside Las Vegas, skipped (Las Vegas only) | no |
| Gaetano's Ristorante (#47, Henderson) | @discovery_matt (post: 50 Best Italian Restaurants in Nevada) | 2026-12 | not checked (the live database cannot be read from here) | no |
| Mario's Portofino (#48, Reno) | @discovery_matt (post: 50 Best Italian Restaurants in Nevada) | 2026-12 | outside Las Vegas, skipped (Las Vegas only) | no |
| Luna Rossa (#49, Henderson) | @discovery_matt (post: 50 Best Italian Restaurants in Nevada) | 2026-12 | not checked (the live database cannot be read from here) | no |
| Fresco Italiano (#50, Las Vegas) | @discovery_matt (post: 50 Best Italian Restaurants in Nevada) | 2026-12 | not checked (the live database cannot be read from here) | no |
