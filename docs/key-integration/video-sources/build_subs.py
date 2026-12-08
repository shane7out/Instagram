#!/usr/bin/env python3
"""Subtitles = the narration itself (Shane 2026-12-04: 'make sure all the words on the bottom match what she is saying').
Usage: build_subs.py video.html lines.json lines_wav_dir   (run in the kokoro venv: needs soundfile)
Splits each narration line into short on-screen chunks (about 8 words) and times them across the real length of that line's WAV,
then writes `window.SUBS=[[start,end,"text"],...]` between the markers /*SUBS*/ ... /*ENDSUBS*/ in the video html (real seconds)."""
import sys, json, re, soundfile as sf
html, lines_p, wavdir = sys.argv[1:4]
lines = json.load(open(lines_p))
lines = [[t, re.sub(r'\b([A-Z]) ([A-Z]) ([A-Z])\b', r'\1\2\3', x)] for t, x in lines]   # letters spelled out for the voice (U S B) are shown as the real word (USB)
def chunks(text):
    out = []
    for sent in re.split(r'(?<=[.?!])\s+', text.strip()):
        words = sent.split()
        if len(words) <= 9: out.append(sent); continue
        # split long sentences at commas / "and" near the middle into pieces of <= 9 words
        parts = re.split(r'(?<=,)\s+', sent)
        cur = ''
        for p in parts:
            if cur and len((cur + ' ' + p).split()) > 9: out.append(cur); cur = p
            else: cur = (cur + ' ' + p).strip()
        if cur: out.append(cur)
    # break any piece still longer than 11 words in half
    res = []
    for c in out:
        w = c.split()
        if len(w) > 11:
            m = len(w) // 2; res += [' '.join(w[:m]), ' '.join(w[m:])]
        else: res.append(c)
    return res
subs = []
for i, (t, txt) in enumerate(lines):
    s, sr = sf.read('%s/%02d.wav' % (wavdir, i)); d = len(s) / sr
    ch = chunks(txt); tot = sum(len(c) for c in ch); at = t
    for c in ch:
        dd = d * len(c) / tot
        subs.append([round(at, 2), round(at + dd, 2), c]); at += dd
src = open(html, encoding='utf-8').read()
block = '/*SUBS*/window.SUBS=' + json.dumps(subs, ensure_ascii=False) + ';/*ENDSUBS*/'
if '/*SUBS*/' in src: src = re.sub(r'/\*SUBS\*/.*?/\*ENDSUBS\*/', lambda m: block, src, flags=re.S)
else: src = src.replace('/* ---- engine ---- */', block + '\n/* ---- engine ---- */', 1)
open(html, 'w', encoding='utf-8').write(src)
print(len(subs), 'subtitle chunks; longest', max(len(c[2].split()) for c in subs), 'words')
