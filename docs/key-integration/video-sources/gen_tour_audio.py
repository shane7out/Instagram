#!/usr/bin/env python3
"""One voice clip per screen of key-tour.html (the same AI voice as the videos: Kokoro blend af_heart 0.6 + af_bella 0.4, pitch 1.05).
Usage: gen_tour_audio.py <workdir with models/> <out_dir> [key-tour-narration.json]  -> out_dir/<id>.m4a (mono AAC 64k, loudness -16 LUFS)"""
import sys, json, subprocess, pathlib, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
work = pathlib.Path(sys.argv[1]); out = pathlib.Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
lines = json.load(open(sys.argv[3] if len(sys.argv) > 3 else pathlib.Path(__file__).with_name('key-tour-narration.json')))
npz = work / 'models' / 'voices.npz'; k = Kokoro(str(work / 'models' / 'model.onnx'), str(npz)); V = np.load(npz)
style = ((0.6 * V['af_heart'] + 0.4 * V['af_bella']) / 1.0).astype(np.float32)
for sid, txt in lines:
    s, sr = k.create(txt, voice=style, speed=0.97, lang='en-us')
    tmp = work / ('t_%s.wav' % sid); sf.write(tmp, s, sr)
    subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', str(tmp), '-af', 'rubberband=pitch=1.05,loudnorm=I=-16:TP=-1.5:LRA=9,apad=pad_dur=0.4', '-ac', '1', '-c:a', 'aac', '-b:a', '64k', '-movflags', '+faststart', str(out / (sid + '.m4a'))])
    tmp.unlink(); print(sid, round(len(s) / sr, 1), 's')
