# Is there more than one singer? Compare stereo position and spectral envelope (cepstrum) per phrase on the vocal stem.
import json, subprocess, numpy as np
SR=16000; d="stems/htdemucs/Ring Your Little Bells/"
x=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",d+"vocals.wav","-ac","2","-ar",str(SR),"-f","f32le","-"],capture_output=True,check=True).stdout,dtype=np.float32).reshape(-1,2).astype(float)
L=json.load(open("phrases.json"))["lines"]
N=512; nb=30
mel=lambda f:2595*np.log10(1+f/700); inv=lambda m:700*(10**(m/2595)-1)
edges=inv(np.linspace(mel(120),mel(7000),nb+2)); fr=np.fft.rfftfreq(N,1/SR)
F=np.array([np.maximum(0,np.minimum((fr-edges[i])/(edges[i+1]-edges[i]),(edges[i+2]-fr)/(edges[i+2]-edges[i+1]))) for i in range(nb)])
D=np.cos(np.pi/nb*(np.arange(nb)+.5)[None,:]*np.arange(1,14)[:,None])
res=[]
for l in L:
    s=x[int(l["start"]*SR):int(l["end"]*SR)]; m=s.mean(1); side=(s[:,0]-s[:,1])/2
    fs=np.array([m[i:i+N] for i in range(0,len(m)-N,160)]); e=np.sqrt((fs**2).mean(1)); fs=fs[e>np.percentile(e,95)*0.2]
    P=np.abs(np.fft.rfft(fs*np.hanning(N),axis=1))**2; c=(D@np.log(F@P.T+1e-9)).T
    lr=20*np.log10((np.sqrt((s[:,0]**2).mean())+1e-9)/(np.sqrt((s[:,1]**2).mean())+1e-9))
    res.append((l["text"],l["start"],lr,np.sqrt((side**2).mean()/(m**2).mean()),c.mean(0)))
C=np.array([r[4] for r in res]); C=(C-C.mean(0))/C.std(0)
for k,r in enumerate(res): print(f"{r[1]:6.2f} LR{r[2]:+5.1f}dB width{r[3]:.2f} prev-dist {np.linalg.norm(C[k]-C[k-1]) if k else 0:4.1f}  {r[0]}")
for a in range(0,len(res)):
    if res[a][0].endswith("(2)"): pass
pair=[np.linalg.norm(C[k]-C[k-1]) for k,r in enumerate(res) if r[0].endswith("(2)")]
same=[np.linalg.norm(C[k]-C[j]) for k,r in enumerate(res) for j,q in enumerate(res) if j<k and r[0]==q[0]]
print("echo pair distance median",round(float(np.median(pair)),1),"| same words, different passes median",round(float(np.median(same)),1))
