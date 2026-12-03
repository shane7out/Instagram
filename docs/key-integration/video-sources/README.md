# Guest experience video sources

- guest-experience-video.html: the whole video (2026-12-03: 208 s of animation, 19 scenes; it plays 20% slower, KS=1.2, and the voice version is a further 6% faster) as a deterministic HTML animation (setT(seconds) draws any moment); needs /fonts/lato.css served beside it.
- render-video-frames.js: Playwright script, arguments = first and last frame (30 fps, 720x1280); run 4 copies in parallel.
- guest-experience-music.py: synthesizes the music bed and sound cues (numpy only); then ffmpeg aecho + compressor + limiter to about -10.7 LUFS.
- Encode: libx264 -preset slow -crf 31 -pix_fmt yuv420p, AAC 128k, +faststart. The old third-party-looking intro files were removed; this video is entirely our own.

2026-12-03 (v16, 4:02): four scenes added after the 3:24 version: Step 4 "Redeemed at the counter" (sA), Step 10 "The guest stays in control" (sB, STOP), "You choose the offers" (sC), "Not just for restaurants" (sD, examples only). Steps renumbered 1-11.
Rebuild: serve this folder with the HTML copied as v6.html and /fonts -> sites/key-technologies/fonts on port 8140; run render-video-frames.js in 4 parallel ranges over 0..7488 (frames/ folder);
encode `-c:v libx264 -preset slow -crf 34 -tune animation -g 90 -keyint_min 90 -pix_fmt yuv420p -an`; add a 7 s still of the last frame with the same settings (concat -c copy); then narrate_video.py with
voice "af_heart:0.6+af_bella:0.4" --pitch=1.05 --speedup=1.06 --fill=0.7 (needs the kokoro-onnx venv and models, see narrate_video.py). Line times in guest-experience-narration-lines.json are on the pre-speed-up timeline.
