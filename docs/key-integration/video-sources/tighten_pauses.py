#!/usr/bin/env python3
"""Shortens the long silent stretches of a finished video so the talking flows (Shane, 2026-12-05: "almost continuous talking... one big flow").
Finds silences of at least MIN seconds in the video's own sound and squeezes each to GAP seconds: the sound there is silent anyway, and the picture
in that stretch simply plays faster, so nothing is cut out of the middle of a sentence and the picture never jumps.
Usage: python3 tighten_pauses.py in.mp4 out.mp4 out.m4a [--min=1.5] [--gap=0.9] [--db=-38]
Prints the old->new time map for the squeezed stretches (use it to move any end-card time, chapter or transcript time on the page)."""
import sys, subprocess, re, json
args = [a for a in sys.argv[1:] if not a.startswith('--')]
opt = {x.split('=')[0]: x.split('=')[1] for x in sys.argv[1:] if x.startswith('--') and '=' in x}
vin, vout, aout = args[:3]; MIN = float(opt.get('--min', 1.5)); GAP = float(opt.get('--gap', 0.9)); DB = opt.get('--db', '-38')
dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', vin]).decode())
log = subprocess.run(['ffmpeg', '-hide_banner', '-i', vin, '-af', 'silencedetect=noise=%sdB:d=%s' % (DB.replace('dB', ''), MIN), '-f', 'null', '-'], capture_output=True, text=True).stderr
st = [float(x) for x in re.findall(r'silence_start: ([0-9.]+)', log)]; du = [float(x) for x in re.findall(r'silence_duration: ([0-9.]+)', log)]
gaps = [(s, d) for s, d in zip(st, du) if d > GAP + 0.3 and s + d < dur - 0.2]
segs = []; pos = 0.0
for s, d in gaps:
    segs.append(('n', pos, s)); segs.append(('g', s, s + d)); pos = s + d
segs.append(('n', pos, dur))
import os, tempfile
tmp = tempfile.mkdtemp(prefix='tp_'); vl = []; al = []
def run(cmd): subprocess.check_call(['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error'] + cmd)
for i, (k, a, b) in enumerate(segs):   # one small piece at a time (a single big filter graph runs out of memory)
    vp = '%s/v%03d.mp4' % (tmp, i); ap = '%s/a%03d.wav' % (tmp, i); d = b - a
    if k == 'n':
        run(['-ss', '%.3f' % a, '-t', '%.3f' % d, '-i', vin, '-an', '-r', '30', '-c:v', 'libx264', '-crf', '31', '-preset', 'medium', '-g', '90', '-pix_fmt', 'yuv420p', vp])
        run(['-ss', '%.3f' % a, '-t', '%.3f' % d, '-i', vin, '-vn', '-ac', '1', '-ar', '44100', '-c:a', 'pcm_s16le', ap])
    else:
        run(['-ss', '%.3f' % a, '-t', '%.3f' % d, '-i', vin, '-an', '-vf', 'setpts=(PTS-STARTPTS)*%.5f,fps=30' % (GAP / d), '-r', '30', '-c:v', 'libx264', '-crf', '31', '-preset', 'medium', '-g', '90', '-pix_fmt', 'yuv420p', vp])
        run(['-ss', '%.3f' % a, '-t', '%.3f' % GAP, '-i', vin, '-vn', '-ac', '1', '-ar', '44100', '-af', 'afade=t=in:d=0.02,afade=t=out:st=%.3f:d=0.02' % (GAP - 0.02), '-c:a', 'pcm_s16le', ap])
    vl.append(vp); al.append(ap)
open(tmp + '/v.txt', 'w').write(''.join("file '%s'\n" % p for p in vl)); open(tmp + '/a.txt', 'w').write(''.join("file '%s'\n" % p for p in al))
run(['-f', 'concat', '-safe', '0', '-i', tmp + '/v.txt', '-f', 'concat', '-safe', '0', '-i', tmp + '/a.txt', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', vout])
run(['-i', vout, '-vn', '-c:a', 'aac', '-b:a', '64k', '-movflags', '+faststart', aout])
import shutil; shutil.rmtree(tmp, ignore_errors=True)
newdur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', vout]).decode())
saved = 0.0; mp = []
for s, d in gaps:
    mp.append([round(s, 2), round(s - saved, 2)]); saved += d - GAP
print(json.dumps({'old': round(dur, 2), 'new': round(newdur, 2), 'squeezed': len(gaps), 'saved': round(saved, 2), 'map_old_to_new_at_gap_start': mp}))
