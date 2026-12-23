# voice loudness at 60/s from the isolated voice (demucs vocals stem, 44.1 kHz) -> music/env60.json
import numpy as np, json, sys
v=np.load(sys.argv[1]); v=(v if v.ndim==1 else v.mean(0 if v.shape[0]<v.shape[1] else 1)).astype('f8'); sr=44100; n=int(len(v)/sr*60)
c=np.concatenate([[0],np.cumsum(v*v)]); e=[]
for k in range(n):
    m=int(k/60*sr); a,b=max(0,m-551),min(len(v),m+551); e.append(((c[b]-c[a])/max(1,b-a))**.5)
e=np.array(e); hi=np.percentile(e,95); e=np.where(e<0.05*hi,0,e)/hi
json.dump([round(float(x),3) for x in e],open(sys.argv[2],'w')); print(n,'frames; intro 0-13.4 s max',e[:804].max().round(3))
