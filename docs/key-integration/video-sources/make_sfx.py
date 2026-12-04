#!/usr/bin/env python3
"""Clicks for the date wheels of the rewards video: one soft click each time a wheel item passes the middle (same easing as the picture: 1-(1-u)^3), a firmer click when the date is saved.
Usage: make_sfx.py scenes.json out.wav duration_seconds   (scenes.json = {"sc":[[id,start,dur],..],"wheels":[{"scene":..,"cols":[{t0,t1,i0,i1}..]}]}, written by the page; the video runs KS=1.2 slower than the animation clock)."""
import json, sys, numpy as np, wave
KS = 1.2; SR = 44100
cfg = json.load(open(sys.argv[1])); out = sys.argv[2]; dur = float(sys.argv[3])
starts = {x[0]: x[1] for x in cfg['sc']}
y = np.zeros(int(SR * dur), dtype=np.float32); rng = np.random.default_rng(5)
def click(freq, amp, ln=0.016):
    n = int(ln * SR); t = np.arange(n) / SR
    hp = np.diff(rng.standard_normal(n), prepend=0.0)
    ev = np.exp(-t / 0.0016); body = np.sin(2 * np.pi * freq * t) * np.exp(-t / 0.0030)
    s = 0.5 * hp * ev + 0.7 * body; return (s / (np.abs(s).max() + 1e-9) * amp).astype(np.float32)
def thunk(amp):
    n = int(0.12 * SR); t = np.arange(n) / SR
    s = np.sin(2 * np.pi * 620 * t) * np.exp(-t / 0.028) * 0.8 + np.sin(2 * np.pi * 1850 * t) * np.exp(-t / 0.012) * 0.35
    s[:int(.004*SR)] *= np.linspace(0, 1, int(.004*SR)); return (s / np.abs(s).max() * amp).astype(np.float32)
def put(sound, tsec):
    i = int(tsec * SR)
    if i < 0 or i >= len(y): return
    j = min(len(y), i + len(sound)); y[i:j] += sound[:j - i]
FREQ = [2500, 3300, 2900]; n = 0
for w in cfg['wheels']:
    s0 = starts[w['scene']]; end = 0
    for ci, c in enumerate(w['cols']):
        prev = int(np.floor(c['i0'] + 0.5)); end = max(end, c['t1'])
        for l in np.arange(c['t0'], c['t1'] + 1e-9, 0.0005):
            u = min(1, max(0, (l - c['t0']) / (c['t1'] - c['t0']))); p = c['i0'] + (c['i1'] - c['i0']) * (1 - (1 - u) ** 3)
            k = int(np.floor(p + 0.5))
            if k != prev:
                prev = k; put(click(FREQ[ci] * rng.uniform(.94, 1.06), 0.42 * rng.uniform(.85, 1.0)), KS * (s0 + l)); n += 1
        put(click(FREQ[ci] * 0.8, 0.55, 0.02), KS * (s0 + c['t1'] + 0.02))   # the column settles
    put(thunk(0.55), KS * (s0 + end + 0.5))   # the date is saved
y = np.clip(y, -1, 1)
with wave.open(out, 'wb') as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((y * 32767).astype('<i2').tobytes())
print('wrote', out, n, 'clicks')
