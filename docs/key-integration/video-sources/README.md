# Guest experience video sources

- guest-experience-video.html: the whole 174 s video as a deterministic HTML animation (setT(seconds) draws any moment); needs /fonts/lato.css served beside it.
- render-video-frames.js: Playwright script, arguments = first and last frame (30 fps, 720x1280); run 4 copies in parallel.
- guest-experience-music.py: synthesizes the music bed and sound cues (numpy only); then ffmpeg aecho + compressor + limiter to about -10.7 LUFS.
- Encode: libx264 -preset slow -crf 31 -pix_fmt yuv420p, AAC 128k, +faststart. The old third-party-looking intro files were removed; this video is entirely our own.
