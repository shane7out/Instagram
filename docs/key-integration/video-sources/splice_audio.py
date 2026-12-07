#!/usr/bin/env python3
"""splice_audio.py orig_video new_line.wav line_start cut_seconds out.wav [--head] [--orig_ref_start=a --orig_ref_end=b]
Replaces the audio of the ORIGINAL video before/after `cut` with the new narration line (loudness matched to the original line's region).
--head : new line goes at the start (keep orig audio from `cut` on). Without it: keep orig audio before `cut`, new line + room tone after."""
import sys, subprocess, numpy as np, soundfile as sf, re, os
a=[x for x in sys.argv[1:] if not x.startswith('--')]; opt={x.split('=')[0]:x.split('=')[1] for x in sys.argv[1:] if '=' in x and x.startswith('--')}
vid,newwav,start,cut,out=a[0],a[1],float(a[2]),float(a[3]),a[4]; HEAD='--head' in sys.argv
rs,re_=float(opt['--ref_start']),float(opt['--ref_end'])
SR=44100
subprocess.check_call(['ffmpeg','-v','error','-y','-i',vid,'-vn','-ac','1','-ar',str(SR),'/tmp/vw/_orig.wav'])
orig,_=sf.read('/tmp/vw/_orig.wav',dtype='float32'); dur=len(orig)/SR
subprocess.check_call(['ffmpeg','-v','error','-y','-i',newwav,'-ac','1','-ar',str(SR),'/tmp/vw/_new.wav'])
new,_=sf.read('/tmp/vw/_new.wav',dtype='float32')
f=int(0.02*SR); new=new.copy(); new[:f]*=np.linspace(0,1,f); new[-f:]*=np.linspace(1,0,f)
def lufs(path,ss,to):
    r=subprocess.run(['ffmpeg','-hide_banner','-nostats','-ss',str(ss),'-to',str(to),'-i',path,'-af','highpass=f=70,ebur128=peak=none','-f','null','-'],capture_output=True,text=True).stderr
    m=re.findall(r'I:\s+(-?[\d.]+) LUFS',r); return float(m[-1])
sf.write('/tmp/vw/_newpad.wav',np.concatenate([np.zeros(int(0.0*SR),dtype='float32'),new]),SR)
l_old=lufs('/tmp/vw/_orig.wav',rs,re_); l_new=lufs('/tmp/vw/_newpad.wav',0,len(new)/SR)
gain=10**((l_old-l_new)/20); print('orig region %.1f LUFS, new line %.1f LUFS -> gain %.2f (%.1f dB)'%(l_old,l_new,gain,l_old-l_new))
new=new*gain
res=orig.copy()
a0=int(start*SR); c=int(cut*SR)
if HEAD:
    seg=np.zeros(c,dtype='float32'); seg[a0:a0+len(new)]+=new[:max(0,c-a0)]
    # keep the original room tone under it: tile the noise-only part of the original just after the old line
    res[:c]=seg+ (orig[int((cut-0.3)*SR):c] if False else 0)
else:
    seg=np.zeros(len(orig)-c,dtype='float32'); o=a0-c; seg[o:o+len(new)]+=new[:len(seg)-o]
    res[c:]=seg
# faint pink room tone where we replaced the track (same as the original: about -60 dBFS)
subprocess.check_call(['ffmpeg','-v','error','-y','-f','lavfi','-i','anoisesrc=color=pink:amplitude=0.001:sample_rate=%d:duration=%f'%(SR,dur),'/tmp/vw/_noise.wav'])
nz,_=sf.read('/tmp/vw/_noise.wav',dtype='float32'); nz=nz[:len(res)]
if HEAD: res[:c]+=nz[:c]
else: res[c:]+=nz[c:]
# 10 ms crossfade at the seam (both sides are quiet)
x=int(0.01*SR); 
res[c-x:c]=orig[c-x:c]*np.linspace(1,0,x)+res[c-x:c]*np.linspace(0,1,x) if not HEAD else res[c-x:c]*np.linspace(1,0,x)+orig[c-x:c]*np.linspace(0,1,x)
sf.write(out,res,SR); print('wrote',out,'%.2f s'%(len(res)/SR))
