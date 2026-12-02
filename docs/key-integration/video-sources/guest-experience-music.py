import numpy as np, wave, sys
SR=48000; DUR=174.0; N=int(SR*DUR)
L=np.zeros(N,np.float32); R=np.zeros(N,np.float32)
rng=np.random.default_rng(11)
def hz(m): return 440.0*2**((m-69)/12)
def add(sig,t0,pan=0.0,g=1.0):
    i=int(t0*SR)
    if i>=N: return
    j=min(N,i+len(sig)); s=sig[:j-i]*g
    L[i:j]+=s*(1-max(0,pan)); R[i:j]+=s*(1+min(0,pan))
def tone(f,dur,att,rel,harm=((1,1.0),(2,.25),(3,.08)),det=0.0,decay=None):
    t=np.arange(int((dur+rel)*SR))/SR
    y=np.zeros_like(t)
    for h,a in harm:
        y+=a*np.sin(2*np.pi*f*h*(1+det)*t)
    env=np.minimum(1,t/max(att,1e-3))
    if decay: env=env*np.exp(-t/decay)
    else: env=env*np.where(t<dur,1,np.clip(1-(t-dur)/rel,0,1))
    return (y*env).astype(np.float32)
def bell(f,dur=1.6,g=1.0):
    t=np.arange(int(dur*SR))/SR
    y=np.sin(2*np.pi*f*t)*np.exp(-t/0.55)+0.45*np.sin(2*np.pi*f*2.76*t)*np.exp(-t/0.28)+0.25*np.sin(2*np.pi*f*5.4*t)*np.exp(-t/0.14)
    y*=np.minimum(1,t/0.004)
    return (y*0.5*g).astype(np.float32)
def pop(f=880,dur=0.12,g=1.0):
    t=np.arange(int(dur*SR))/SR
    return (np.sin(2*np.pi*(f+f*0.5*np.exp(-t/0.02))*t)*np.exp(-t/0.03)*g).astype(np.float32)
def kick(g=1.0):
    t=np.arange(int(0.30*SR))/SR
    return (np.sin(2*np.pi*(46+90*np.exp(-t/0.05))*t)*np.exp(-t/0.11)*g).astype(np.float32)
# --- music ---
BPM=84; beat=60/BPM; bar=4*beat
chords=[(57,[57,60,64,67]),(53,[53,57,60,64]),(48,[48,52,55,59]),(55,[55,59,62,64])]   # Am7 Fmaj7 Cmaj7 G6
chlen=2*bar   # 8 beats each
nch=int(DUR/chlen)+1
# gain curve over time (dynamics): intro medium, middle softer, birthday/anniversary warmest, close swell
def dyn(t):
    pts=[(0,.55),(7,.8),(18,.6),(36,.7),(65,.6),(97,.95),(135,.8),(154,.75),(166,1.0),(172,.5),(174,.0)]
    xs=[p[0] for p in pts]; ys=[p[1] for p in pts]; return float(np.interp(t,xs,ys))
for k in range(nch):
    t0=k*chlen; 
    if t0>=DUR: break
    root,notes=chords[k%4]
    g=dyn(t0+chlen/2)
    for n in notes:
        for d in (-0.003,0.0,0.003):
            add(tone(hz(n),chlen+0.4,1.4,1.6,det=d),t0-0.4 if t0>0.4 else t0,pan=(n%5-2)*0.12,g=0.10*g)
    for n in notes[1:]:   # upper shimmer octave in the warm scenes
        if 97<=t0<135 or t0>=160:
            add(tone(hz(n+12),chlen+0.3,1.6,1.6,harm=((1,1.0),(2,.15))),t0,pan=-(n%3-1)*0.3,g=0.045*g)
    # bass
    for b in (0,4):
        add(tone(hz(root-12),beat*3.4,0.03,0.9,harm=((1,1.0),(2,.35))),t0+b*beat,g=0.22*g)
    # arpeggio plucks (8ths), pattern through chord tones
    pat=[0,2,1,3,2,3,1,2]
    for s in range(16):
        tt=t0+s*beat/2
        if tt<2.0: continue
        n=notes[pat[s%8]]+12*(1 if s%4==3 else 0)+12
        add(tone(hz(n),0.05,0.004,0.01,harm=((1,1.0),(2,.2)),decay=0.32)[:int(0.9*SR)],tt,pan=((s%2)*2-1)*0.45,g=0.075*g)
# soft pulse from 7 s on, fades out at the end
for b in range(int(7/beat),int((DUR-4)/beat)):
    t=b*beat
    if b%2==0: add(kick(),t,g=0.20*min(1,(t-7)/6)*dyn(t))
    else: add(pop(1700,0.05,0.3)[:int(0.05*SR)],t,g=0.03*dyn(t),pan=0.3)
# --- events (match the picture) ---
pent=[72,74,76,79,81,84]
starts=[0,7,18,27,36,45,58,65,87,97,117,135,145,154,166]
for i,s in enumerate(starts):
    add(bell(hz(pent[i%6]-12),2.2,.9),s+0.25,pan=.2,g=0.30)
ev_pops={65:[1.3,3.0,8.2,10.4],97:[6.2,9.2,12.4],117:[3,6.4,10],135:[1.4,5.2]}
for s,l in ev_pops.items():
    for x in l: add(pop(900),s+x,g=0.22,pan=-.2)
add(pop(1100,0.1),36+5.6,g=0.25)                       # tap yes
for k,x in enumerate([10.2]): add(bell(hz(79),1.0),45+x,g=0.28); add(bell(hz(84),1.2),45+x+0.12,g=0.28)  # consent tick
for k in range(3): add(bell(hz(84+k*2),1.0),58+2.6+k*0.12,g=0.25,pan=(k-1)*.4)             # code reveal
for k in range(5): add(bell(hz(72+[0,2,4,7,9][k]+12),1.1),87+1.8+k*0.5,g=0.22,pan=(k-2)*.3)  # stars
for k in range(7): add(pop(520+k*40,0.09),97+2.2+k*0.6,g=0.22)                        # countdown ticks
for k,n in enumerate([76,79,83,88,91,95]): add(bell(hz(n),1.6),97+6.2+k*0.09,g=0.26,pan=(k%2)*.8-.4)  # birthday sparkle
for k,n in enumerate([72,76,79,84,88]): add(bell(hz(n),1.8),117+1.2+k*0.11,g=0.26,pan=(k%2)*.8-.4)    # anniversary sparkle
for k in range(5): add(pop(700+k*60,0.1),154+2+k*0.8,g=0.2)                              # owner rows
# fade in / out
fi=int(1.2*SR); L[:fi]*=np.linspace(0,1,fi); R[:fi]*=np.linspace(0,1,fi)
fo=int(3.0*SR); L[-fo:]*=np.linspace(1,0,fo); R[-fo:]*=np.linspace(1,0,fo)
# gentle stereo + soft clip
m=max(np.abs(L).max(),np.abs(R).max()); L/=m; R/=m
L=np.tanh(L*1.4)/np.tanh(1.4); R=np.tanh(R*1.4)/np.tanh(1.4)
st=(np.stack([L,R],1)*0.9*32767).astype(np.int16)
w=wave.open('music_dry.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes()); w.close()
print('ok',DUR)
