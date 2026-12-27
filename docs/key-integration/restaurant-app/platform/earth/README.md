# Earth picture for the Key Rewards page (2026-12-27)
- `make_earth.js` draws `sites/key-technologies/brand/earth-2048.jpg` (an equirectangular Earth) from Natural Earth country outlines (public domain), read from the world-atlas 2.0.2 data file as DATA only. The file was downloaded once (cdn.jsdelivr.net, approved by Shane for that one job and removed again) and is not kept in the repo.
- The page draws the spinning Earth from that one picture on its own canvas. No outside host is used when the page runs. No clouds (Shane 2026-12-27).
- To redraw: get the data file again with Shane's OK, then `NODE_PATH=$(npm root -g) node make_earth.js <countries-50m.json> <out-dir>`.
