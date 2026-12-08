#!/usr/bin/env python3
"""Fails (exit 1) if any site video has more than one H.264 parameter set (SPS). Why (Shane 2026-12-08): the pair video v4, made by splicing a re-encoded
first scene onto copied video, had two (level 3.1 and level 5.0). It played on a computer but STUCK ON THE FIRST FRAME on his iPhone while the sound went on.
After any splice or concat with -c copy, re-encode the whole picture in one pass. Needs ffmpeg. Usage: python3 docs/key-integration/check_video_sps.py"""
import glob, re, subprocess, sys
bad = 0
for f in sorted(glob.glob('sites/key-technologies/video/*.mp4')):
    out = subprocess.run(['ffmpeg', '-loglevel', 'debug', '-i', f, '-c', 'copy', '-bsf:v', 'trace_headers', '-f', 'null', '-'], capture_output=True, text=True, timeout=300).stderr
    lv = set(re.findall(r'level_idc\s+\S+ = (\d+)', out)); fr = set(re.findall(r'max_num_ref_frames\s+\S+ = (\d+)', out)); lg = set(re.findall(r'log2_max_frame_num_minus4\s+\S+ = (\d+)', out))
    ok = len(lv) <= 1 and len(fr) <= 1 and len(lg) <= 1
    print(('OK   ' if ok else 'BAD  ') + f.split('/')[-1], sorted(lv), sorted(fr), sorted(lg))
    bad += 0 if ok else 1
sys.exit(1 if bad else 0)
