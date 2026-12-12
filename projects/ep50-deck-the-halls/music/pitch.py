import librosa, numpy as np, sys
y,sr=librosa.load(sys.argv[1],sr=22050,mono=True)
f0,vf,vp=librosa.pyin(y,fmin=130,fmax=900,sr=sr,hop_length=512,frame_length=2048)
t=librosa.times_like(f0,sr=sr,hop_length=512)
for a,b in [(17,25),(26,35),(35,48),(61,70),(70,88),(110,118),(118,127),(127,140),(140,152),(154,162)]:
    m=(t>=a)&(t<b)&~np.isnan(f0); print(a,b,int(np.median(f0[m])) if m.any() else 0, round(m.sum()/((t>=a)&(t<b)).sum(),2))
