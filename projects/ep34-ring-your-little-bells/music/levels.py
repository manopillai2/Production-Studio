# Loudness over time (vocal stem, instrument stem, full mix): finds phrases, pauses and the ending.
import subprocess, numpy as np
SR=16000
def load(p): return np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",p,"-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True,check=True).stdout,dtype=np.float32).astype(float)
d="stems/htdemucs/Ring Your Little Bells/"
v=load(d+"vocals.wav"); n=load(d+"no_vocals.wav"); m=load("../../../assets/songs/Ring Your Little Bells.mp3")
H=800
def db(x): return 20*np.log10(np.sqrt(np.mean(x.reshape(-1,H)**2,axis=1))+1e-9) if True else None
V,N,M=(db(x[:len(x)//H*H]) for x in (v,n,m))
on=V>V.max()-28
# vocal segments, gaps under 0.2 s merged
seg=[]; i=0
while i<len(on):
    if on[i]:
        j=i
        while j<len(on) and on[j]: j+=1
        if seg and i*0.05-seg[-1][1]<0.2: seg[-1][1]=j*0.05
        else: seg.append([i*0.05,j*0.05])
        i=j
    else: i+=1
for a,b in seg:
    if b-a>0.12: print(f"V {a:6.2f}-{b:6.2f} ({b-a:4.2f}) {V[int(a*20):int(b*20)].mean():5.1f}dB")
print("end of file, per 0.25 s: t  mix  inst  voc")
for k in range(int(132*20),len(M),5): print(f"{k*0.05:6.2f} {M[k:k+5].mean():6.1f} {N[k:k+5].mean():6.1f} {V[k:k+5].mean():6.1f}")
print("start:",[round(float(x)) for x in M[:40:4]])
