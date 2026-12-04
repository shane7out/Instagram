#!/usr/bin/env python3
"""Builds the narration track for the restaurant guest experience video and puts it into the video (Shane, 2026-12-02: "let's try with the free one first ... I can always upgrade the voice").
Voice engine: Kokoro-82M (open source, Apache-2.0) through the PyPI package kokoro-onnx, run OFFLINE here; nothing in this script touches the website or an outside service.
Setup (once, outside the repo): a venv with `pip install kokoro-onnx soundfile`, plus the model file model.onnx and the voice files from the HuggingFace repo onnx-community/Kokoro-82M-v1.0-ONNX
(voices/<name>.bin) in a models/ folder; the voices are packed into models/voices.npz by this script.
Usage:  python narrate_video.py <video_in.mp4> <video_out.mp4> [voice=af_heart] [workdir=.] [--pitch=1.05] [--speedup=1.06] [--fill=0.7] [--lines=file.json] [--only=1,2] [--sfx=clicks.wav] [--mix-only]
  voice may be a blend, e.g. "af_heart:0.6+af_bella:0.4" (brighter, more upbeat); --pitch lifts the voice by that factor without changing its speed (ffmpeg rubberband);
  --fill=0.7 makes each line last until 0.7 s before the next line starts (continuous talking, no long silences): the speaking speed of each line is adjusted by up to about 10% to land there; a line that cannot reach it is reported so its text can be edited.
  --speedup plays the WHOLE video (picture and sound together) that much faster: picture retimed losslessly with -itsscale (no re-encode), sound with atempo.
Input: guest-experience-narration-lines.json = [[start_seconds, "text"], ...] on the video's own timeline.
Each line is spoken at its start time; if it would run past the next line it is re-spoken faster (up to 1.25x) and any line that still does not fit is reported.
To upgrade the voice later (paid service or a recording), replace the per-line WAV files in <workdir>/lines/ (same names) and run this script with --mix-only."""
import sys, json, os, subprocess, numpy as np, soundfile as sf, pathlib
args = [a for a in sys.argv[1:] if not a.startswith('--')]; MIXONLY = '--mix-only' in sys.argv
opt = {x.split('=')[0]: x.split('=')[1] for x in sys.argv[1:] if x.startswith('--') and '=' in x}
SFX = opt.get('--sfx'); PITCH = float(opt.get('--pitch', 1.0)); SPEEDUP = float(opt.get('--speedup', 1.0)); FILL = float(opt.get('--fill', 0))
vin, vout = args[0], args[1]; voice = args[2] if len(args) > 2 else 'af_heart'; work = pathlib.Path(args[3] if len(args) > 3 else '.')
lines = json.load(open(opt['--lines'] if '--lines' in opt else pathlib.Path(__file__).with_name('guest-experience-narration-lines.json')))   # --lines=path: another video's lines file (e.g. guest-security-narration-lines.json)
SR = 24000; (work / 'lines').mkdir(exist_ok=True)
dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', vin]).decode().strip())
if not MIXONLY:
    from kokoro_onnx import Kokoro
    npz = work / 'models' / 'voices.npz'
    if not npz.exists():
        np.savez(npz, **{p.stem: np.fromfile(p, dtype=np.float32).reshape(-1, 1, 256) for p in (work / 'models').glob('*.bin')})
    k = Kokoro(str(work / 'models' / 'model.onnx'), str(npz))
    def style_of(spec):
        parts = [p.split(':') for p in spec.split('+')]
        return sum(float(p[1] if len(p) > 1 else 1) * np.load(npz)[p[0]] for p in parts) / sum(float(p[1] if len(p) > 1 else 1) for p in parts)
    vstyle = style_of(voice).astype(np.float32)
    ONLY = set(int(x) for x in opt['--only'].split(',')) if '--only' in opt else None   # --only=3,7: re-speak just these line numbers (0-based), keep the other WAV files
    for i, (t, txt) in enumerate(lines):
        if ONLY is not None and i not in ONLY: continue
        nxt = lines[i + 1][0] if i + 1 < len(lines) else dur
        slot = max(2.5, nxt - t - 0.5)
        sp = 1.0
        if FILL:   # continuous talking: aim for slot-(gap) seconds, speed adjusted within a natural range
            target = nxt - t - FILL
            for _ in range(4):
                s, sr = k.create(txt, voice=vstyle, speed=sp, lang='en-us'); d = len(s) / sr
                if abs(d - target) < 0.15: break
                sp = min(1.12, max(0.92, sp * d / target))
        else:
            for _ in range(3):
                s, sr = k.create(txt, voice=vstyle, speed=sp, lang='en-us')
                d = len(s) / sr
                if d <= slot or sp >= 1.25: break
                sp = min(1.25, sp * d / slot * 1.02)
        sf.write(work / 'lines' / ('%02d.wav' % i), s, sr)
        if PITCH != 1.0:   # lift the pitch (a brighter, more upbeat voice) without changing the speaking speed
            subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', str(work / 'lines' / ('%02d.wav' % i)), '-af', 'rubberband=pitch=%f' % PITCH, '-ar', str(SR), str(work / 'lines' / 'tmp.wav')])
            os.replace(work / 'lines' / 'tmp.wav', work / 'lines' / ('%02d.wav' % i))
            s, sr = sf.read(work / 'lines' / ('%02d.wav' % i)); d = len(s) / sr
        gapafter = (nxt - t) - d
        print('line %2d  start %6.1fs  speaks %5.1fs  silence after %4.1fs  speed %.2f %s' % (i, t, d, gapafter, sp, '  <-- TOO LONG, shorten the text' if gapafter < 0.2 else ('  <-- gap over 1 s, add words' if gapafter > 1.0 else '')))
mix = np.zeros(int(SR * dur), dtype=np.float32)
for i, (t, txt) in enumerate(lines):
    s, sr = sf.read(work / 'lines' / ('%02d.wav' % i), dtype='float32')
    if s.ndim > 1: s = s.mean(axis=1)
    if sr != SR: raise SystemExit('line %d is %d Hz, expected %d' % (i, sr, SR))
    f = int(0.02 * SR); s = s.copy(); s[:f] *= np.linspace(0, 1, f); s[-f:] *= np.linspace(1, 0, f)
    a = int(t * SR); b = min(len(mix), a + len(s)); mix[a:b] += s[:b - a]
sf.write(work / 'narration_raw.wav', mix, SR)
subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', str(work / 'narration_raw.wav'), '-af', 'highpass=f=70,loudnorm=I=-16:TP=-1.5:LRA=9', '-ar', '44100', str(work / 'narration.wav')])
# room tone: a very faint pink-noise bed (about -60 dBFS, inaudible on a phone) so the track is never digital silence; some phones treat long total silence in a video's audio oddly
# --sfx=file.wav (optional): sound effects on the same timeline (44100 Hz, mono), e.g. the clicks of the date wheels in the rewards video; mixed under the voice
subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', str(work / 'narration.wav'), '-f', 'lavfi', '-i', 'anoisesrc=color=pink:amplitude=0.001:sample_rate=44100:duration=%f' % dur] + (['-i', SFX] if SFX else []) +
                      ['-filter_complex', ('[0:a][1:a][2:a]amix=inputs=3:duration=first:normalize=0[a]' if SFX else '[0:a][1:a]amix=inputs=2:duration=first:normalize=0[a]'), '-map', '[a]', str(work / 'narration_tone.wav')])
subprocess.check_call(['ffmpeg', '-v', 'error', '-y'] + (['-itsscale', '%.10f' % (1 / SPEEDUP)] if SPEEDUP != 1.0 else []) + ['-i', vin, '-i', str(work / 'narration_tone.wav'), '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy'] + (['-af', 'atempo=%f' % SPEEDUP] if SPEEDUP != 1.0 else []) + ['-c:a', 'aac', '-b:a', '96k', '-ac', '1', '-shortest', '-movflags', '+faststart', vout])
print('wrote', vout)
