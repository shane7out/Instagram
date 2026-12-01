# Backed up: service "Free Website Tools & Lead Generators" (was service 32)

Taken off the live site on 2026-12-01 at Shane's request ("remove that one, just back it up for right now"). Nothing is deleted: everything needed to put it back is here.

Files
- S_row.txt: the row for the S table in docs/key-integration/build_service_demos.py (put it just before the 'rewards' row; also add '32': 'Marketing & Content' to the CAT map).
- apply_demo_seo_row.txt, demo_seo_more_entry.txt: the entries for apply_demo_seo.py and demo_seo_more.py.
- demo_widget_T.freetools.js: the demo widget (put it before the "28 Text Message Marketing" block in sites/key-technologies/key-platform/demo-widgets.js).
- thumb.jpg: the tile picture (key-platform/demos/thumbs/free-tools.jpg); make_demo_thumbs.js step: 'free-tools': click '#fcg'.
- demo_page.html: the generated demo page as it was live.
- briefing_page_preview_example_credit.html: the second video briefing (G18 in build_guides.py) rendered with a FAKE example creator, for layout only. It is still held: it needs the real creator (KT_G18_CREDIT).
To restore: put the pieces back, run the generator chain in NEXT_STEPS (build_service_demos, sync_service_count, apply_demo_seo, ... add_light_look), fix the neighbor links (payment-recovery next, rewards prev), add the sitemap and llms.txt lines, regenerate the thumb.
