# Which voices are heard: harmonic-sum pitch per sung word on the full mix (100-900 Hz), side/mid ratio (choir is wide), high-band energy.
import json,sys,wave,subprocess
import numpy as np
raw=subprocess.run(['ffmpeg','-v','error','-i','song-original.mp3','-f','s16le','-ac','2','-ar','16000','-'],capture_output=True).stdout
x=np.frombuffer(raw,np.int16).reshape(-1,2)/32768; sr=16000; mid=x.mean(1); side=(x[:,0]-x[:,1])/2
W=json.load(open('words-medium.json',encoding='utf8'))['words']; N=2048; han=np.hanning(N); fr=np.fft.rfftfreq(4*N,1/sr); c=np.arange(100,900,2.)
def f0(a):
    s=np.abs(np.fft.rfft(mid[a:a+N]*han,4*N)); s=s/(s.max()+1e-9)
    H=sum(np.interp(c*h,fr,s)*.84**(h-1) for h in range(1,9)); return c[H.argmax()]
lines=[];cur=[]
for w in W:
    if cur and (w['start']-cur[-1]['end']>.7 or w['w'][:1].isupper() and w['w'] not in('Auld','Lang','Syne,','Syne','I\'ll')): lines.append(cur);cur=[]
    cur.append(w)
lines.append(cur)
for L in lines:
    a,b=L[0]['start'],L[-1]['end']; ps=[f0(i) for w in L for i in range(int(w['start']*sr),max(int(w['start']*sr)+1,int(w['end']*sr)-N),800) if i+N<len(mid)]
    s=slice(int(a*sr),int(b*sr)); r=np.sqrt((side[s]**2).mean()/(mid[s]**2).mean())
    print(f"{a:7.2f}-{b:7.2f} f0 med {np.median(ps):4.0f} p25 {np.percentile(ps,25):4.0f} p75 {np.percentile(ps,75):4.0f} side/mid {r:.2f} | "+' '.join(w['w'] for w in L))
print('words'); print(' '.join(f"{w['w']}@{w['start']:.2f}" for w in W))
