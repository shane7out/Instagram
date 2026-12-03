# Guest experience video sources

- guest-experience-video.html: the whole video (2026-12-03: 208 s of animation, 19 scenes; it plays 20% slower, KS=1.2, and the voice version is a further 6% faster) as a deterministic HTML animation (setT(seconds) draws any moment); needs /fonts/lato.css served beside it.
- render-video-frames.js: Playwright script, arguments = first and last frame (30 fps, 720x1280); run 4 copies in parallel.
- guest-experience-music.py: synthesizes the music bed and sound cues (numpy only); then ffmpeg aecho + compressor + limiter to about -10.7 LUFS.
- Encode: libx264 -preset slow -crf 31 -pix_fmt yuv420p, AAC 128k, +faststart. The old third-party-looking intro files were removed; this video is entirely our own.

2026-12-03 (v16, 4:02): four scenes added after the 3:24 version: Step 4 "Redeemed at the counter" (sA), Step 10 "The guest stays in control" (sB, STOP), "You choose the offers" (sC), "Not just for restaurants" (sD, examples only). Steps renumbered 1-11.
Rebuild: serve this folder with the HTML copied as v6.html and /fonts -> sites/key-technologies/fonts on port 8140; run render-video-frames.js in 4 parallel ranges over 0..7488 (frames/ folder);
encode `-c:v libx264 -preset slow -crf 34 -tune animation -g 90 -keyint_min 90 -pix_fmt yuv420p -an`; add a 7 s still of the last frame with the same settings (concat -c copy); then narrate_video.py with
voice "af_heart:0.6+af_bella:0.4" --pitch=1.05 --speedup=1.06 --fill=0.7 (needs the kokoro-onnx venv and models, see narrate_video.py). Line times in guest-experience-narration-lines.json are on the pre-speed-up timeline.

2026-12-03 (v19, 5:12): 26 scenes, 270 s of animation. New: "No username. No password." (sN), rewards block (sR1 every visit earns rewards, sR2 spend them your way + milestones, sR3 events and giveaways, sR4 two programs one scan), "Any size / strong database" (sX), six any-business examples (sD), closing chips with Rewards and Any business; opening says "Shown at a restaurant. Built for any business." Closing picture is laid out so the headline sits in the top 58% and the contact panel covers only the bottom. Nothing about phone-level security is mentioned (Shane: nobody needs to know).
Second video, same engine, look and voice: guest-security-video.html (13 scenes, 121 s of animation, 2:23) with guest-security-narration-lines.json; render with a copy of render-video-frames.js pointed at it (4340 frames), same encode, then narrate_video.py --lines=guest-security-narration-lines.json (its own work folder with models symlinked). narrate_video.py also has --only=3,7 to re-speak single lines.
