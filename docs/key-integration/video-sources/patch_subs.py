#!/usr/bin/env python3
"""patch_subs.py video.html lines.json index new.wav : re-times ONLY the subtitle chunks of one narration line (same chunking as build_subs.py)."""
import sys, json, re, soundfile as sf
html, lp, idx, wav = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4]
lines = json.load(open(lp))
def chunks(text):
    out = []
    for sent in re.split(r'(?<=[.?!])\s+', text.strip()):
        words = sent.split()
        if len(words) <= 9: out.append(sent); continue
        parts = re.split(r'(?<=,)\s+', sent); cur = ''
        for p in parts:
            if cur and len((cur + ' ' + p).split()) > 9: out.append(cur); cur = p
            else: cur = (cur + ' ' + p).strip()
        if cur: out.append(cur)
    res = []
    for c in out:
        w = c.split()
        if len(w) > 11: m = len(w) // 2; res += [' '.join(w[:m]), ' '.join(w[m:])]
        else: res.append(c)
    return res
t, txt = lines[idx]; nxt = lines[idx + 1][0] if idx + 1 < len(lines) else 1e9
s, sr = sf.read(wav); d = len(s) / sr; ch = chunks(txt); tot = sum(len(c) for c in ch); at = t; new = []
for c in ch:
    dd = d * len(c) / tot; new.append([round(at, 2), round(at + dd, 2), c]); at += dd
src = open(html, encoding='utf-8').read()
m = re.search(r'/\*SUBS\*/window\.SUBS=(\[.*?\]);/\*ENDSUBS\*/', src, re.S)
subs = json.loads(m.group(1))
keep = [x for x in subs if not (t - 0.05 <= x[0] < nxt - 0.05)]
subs = sorted(keep + new, key=lambda x: x[0])
block = '/*SUBS*/window.SUBS=' + json.dumps(subs, ensure_ascii=False) + ';/*ENDSUBS*/'
open(html, 'w', encoding='utf-8').write(src[:m.start()] + block + src[m.end():])
print('line %d: %d old chunks replaced by %d, speaking %.2f s from %.2f' % (idx, len(subs) - len(keep) - len(new) + 0, len(new), d, t))
