# Johnny Mac Rewards: the side-by-side site (audit and SEO plan, 2026-12-23)

Shane: Johnny Mac keeps his real website. This site becomes a second, side-by-side site called "Johnny Mac Rewards", also built to be found on Google. Nothing here is switched on yet: the whole folder is still noindex.

## Audit of every page in johnny-macs-demo (what I would change)
1. Demo wording is still in public text: the meta description says "Sample person and sample numbers", the "Demo:" notes, the demo banner. All must go before launch (keep them in a private copy).
2. Pages that should not live on the public address at all: crm.html (nearby businesses, internal), photo-list.html (private list), owner.html and team.html (login screens are fine, but not in search), and the old demos app.html, cards.html, wallet.html, rewards-v1.html. noindex only hides them from search, it does not stop a person who has the link. Move internal ones off the public folder.
3. No structured data (schema), no canonical on any page except the home page, no sitemap entry, robots noindex,nofollow on all 14 pages.
4. Speed: index.html is 336 KB and the picture folder is 9.4 MB (menu.jpg 496 KB, storefront photos about 350 KB each). Convert to WebP and right-size; lazy-load below the fold.
5. The printed menu is a picture, so Google cannot read it. Add the menu as real text (names, descriptions, prices) on its own page.
6. Missing: drinks, 15 real appetizer photos, a Google and Yelp link per location, catering yes or no. The printed menu picture says "Three locations: Las Vegas, Henderson, Summerlin" but the app shows two Henderson and Cedar City: confirm.
7. Name: change the visible name from "Johnny Mac's Rewards" to "Johnny Mac Rewards" (titles, header, schema, manifest, terms/privacy, share card) in one pass when we launch.
8. Small tap targets: only on crm.html (internal). The public pages pass.

## What the SEO site needs (build order)
1. A decision on the address (see question to Shane): its own domain is best so the two sites are separate businesses on the web; a folder on keytechnologies.si works too but mixes with Key Technologies.
2. One page per location (Boulder Highway, Water Street, Cedar City): name, address, phone, hours, storefront photo, map, directions, parking and happy hour, review links. JSON-LD Restaurant with address, geo, phone, openingHoursSpecification, sameAs (Google, Instagram).
3. Menu as text pages (pizza, wings, pasta, appetizers, drinks) with prices, plus the picture.
4. Rewards page that explains the program in plain words, with the sign-up.
5. A few real articles/guides (wings, pizza, happy hour, live music at Water Street Tavern, Cedar City), each different from the text on Johnny Mac's own site so the two sites do not copy each other. Facts checked; claims with proof only.
6. Technical: indexable, sitemap.xml, robots, canonical, Open Graph images, llms.txt, WebP, same name, address and phone everywhere (match Google Business Profile exactly), links between the two sites.

## Gate before we switch indexing on
Real photos in, demo wording out, lawyer review of Terms/Privacy/claims (compliance register), the database step run on Shane's Mac, wings claim report on file, Shane approves the name and the address. Then remove noindex on the public pages only.

## Shane's list, 2026-12-24
- STATS: the visit counter (pv.js) was already on Johnny Mac's home page; the privacy page already says so. The KeyTechnologies visitor report (key-pageviews.html, Shane's PIN) now has a "Which website" box: Both, KeyTechnologies.si, Johnny Mac's, and Johnny Mac pages show by name ("Johnny Mac's: Home"). Only the home page is counted today; the legal pages are not. Data lives in the same database under the page address, so nothing new is needed on the Mac.
- TIME CLOCK: already built in the Team app (team.html: Time clock tab, plus Schedule, Swaps, Chat, Ideas, Points). Employees sign in with their own code (the footer "Team sign-in" link). Owner sees it on the owner screen Team tab. Nothing to build; it needs the database step to be shared between phones.
- MERCH: not built. Needs Shane: the product list (shirts, hats, etc.), real photos, sizes, whether prices show, and how payment works (until the payment company exists: "Reserve" with no payment, like the class order on keytechnologies.si).
- SEO: see above.
- Also worth adding (ideas): catering request form, jobs/hiring page, events and live music calendar (Water Street Tavern), a Google Business Profile post kit, an email and text sign-up list with consent, in-store poster with the rewards QR, Apple/Google Wallet pass.
- 2027-01-01 (Shane): Johnny Mac's menu has NO food pictures for now (brand.json "menuPictures": false): text rows only, so people can just order. Set it to true (or remove the line) and rebuild when the Toast photos arrive; the pictures stay in brands/johnnymacs/img.
