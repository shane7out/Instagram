# Guest journey walk-through (interactive demo), backed up 2026-12-02

Shane: "I don't want the journey part on there ... this is what I want people to see is that video."
The interactive 7-step walk-through (scan, welcome offer, code, menu helper, feedback, reminders, bring a friend) was taken off the page
`/key-platform/demos/guest-journey.html`, which is now the video only, named Restaurant Guest Experience.

To bring it back: paste `guestjourney.widget.js` back into `sites/key-technologies/key-platform/demo-widgets.js` (before the Text Message Marketing block),
set the widget field of the 'guest-journey' row in `docs/key-integration/build_service_demos.py` back to 'guestjourney',
and regenerate that page (targeted regeneration, see NEXT_STEPS).
