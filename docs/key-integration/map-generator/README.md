# Johnny Mac's "wings west of the Mississippi" map picture (rebuild kit, 2026-12-17)

Run in this folder (needs Python 3 and the Playwright already on this machine; the local site served at http://localhost:8741):

    python3 opt.py            # makes optA.svg from map.py
    python3 patch.py 2        # makes three_v.py: variant 1 = mint pins, 2 = white pins (live), 3 = lollipop pins
    python3 three_v.py        # makes map-d.svg
    node render.js map-d.svg out.jpg      # render.js now draws at 2x (2160x2580) so the small words and pins stay sharp on phones; then: python3 casefix.py map-d.svg map-low.svg

Pins have their tip exactly on the real place (Henderson, Cedar City). State borders are approximate (about 0.3 degrees, hand built in states.py), fine for a picture, not for navigation. Nevada's outline was checked against real coordinates.
Copy the finished picture into brands/johnnymacs/img/ under a NEW file name (phones cache the old one) and point brand.json "map.img" at it.
