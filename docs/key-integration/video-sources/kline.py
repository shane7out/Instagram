#!/usr/bin/env python3
"""Speaks ONE narration line exactly like narrate_video.py does (same voice blend, fill speed, pitch), for patching a finished video.
usage: kline.py lines.json index out.wav [voice] [--pitch=1.05] [--fill=0.7] [--dur=total_seconds_of_video]"""
import sys, json, subprocess, numpy as np, soundfile as sf, pathlib, os
args=[a for a in sys.argv[1:] if not a.startswith('--')]; opt={x.split('=')[0]:x.split('=')[1] for x in sys.argv[1:] if x.startswith('--') and '=' in x}
lp,idx,out=args[0],int(args[1]),args[2]; voice=args[3] if len(args)>3 else 'af_heart:0.6+af_bella:0.4'
PITCH=float(opt.get('--pitch',1.05)); FILL=float(opt.get('--fill',0.7)); DUR=float(opt.get('--dur',0))
lines=json.load(open(lp)); work=pathlib.Path('/tmp/claude-0/-home-user-Instagram/6bde34d7-67bf-5700-8233-771caa70603f/scratchpad/tts')
from kokoro_onnx import Kokoro
npz=work/'models'/'voices.npz'; k=Kokoro(str(work/'models'/'model.onnx'),str(npz))
def style_of(spec):
    parts=[p.split(':') for p in spec.split('+')]
    return sum(float(p[1] if len(p)>1 else 1)*np.load(npz)[p[0]] for p in parts)/sum(float(p[1] if len(p)>1 else 1) for p in parts)
vstyle=style_of(voice).astype(np.float32)
t,txt=lines[idx]; nxt=lines[idx+1][0] if idx+1<len(lines) else DUR
sp=1.0
if FILL and nxt>t:
    target=nxt-t-FILL
    for _ in range(4):
        s,sr=k.create(txt,voice=vstyle,speed=sp,lang='en-us'); d=len(s)/sr
        if abs(d-target)<0.15: break
        sp=min(1.12,max(0.92,sp*d/target))
else:
    s,sr=k.create(txt,voice=vstyle,speed=1.0,lang='en-us'); d=len(s)/sr
tmp=out+'.raw.wav'; sf.write(tmp,s,sr)
if PITCH!=1.0:
    subprocess.check_call(['ffmpeg','-v','error','-y','-i',tmp,'-af','rubberband=pitch=%f'%PITCH,'-ar','24000',out])
else: os.replace(tmp,out)
if os.path.exists(tmp): os.remove(tmp)
s,sr=sf.read(out); print('line %d start %.2f speaks %.2fs speed %.2f -> %s'%(idx,t,len(s)/sr,sp,out))
