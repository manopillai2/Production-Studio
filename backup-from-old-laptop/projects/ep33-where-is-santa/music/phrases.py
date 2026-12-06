# Voiced regions on the vocal stem (accurate onsets/offsets, gaps, breaths) and per-region pitch / brightness.
import subprocess, numpy as np, json
SR=16000
def load(p): return np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",p,"-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True,check=True).stdout,dtype=np.float32).astype(float)
x=load("stems/htdemucs/Where Is Santa_/vocals.wav"); m=load("stems/htdemucs/Where Is Santa_/no_vocals.wav")
H=160;W=640
r=np.array([np.sqrt(np.mean(x[s:s+W]**2)) for s in range(0,len(x)-W,H)])
db=20*np.log10(r+1e-6); top=np.percentile(db,97); on=db>top-28
segs=[];i=0
while i<len(on):
    if on[i]:
        j=i
        while j<len(on) and (on[j] or on[j:j+18].any()): j+=1
        if (j-i)*H/SR>0.1: segs.append((round(i*H/SR,2),round(j*H/SR,2),round(float(np.max(db[i:j])-top),1)))
        i=j
    else: i+=1
def f0(a,b):
    s=x[int(a*SR):int(b*SR)];out=[];cen=[]
    for k in range(0,len(s)-1024,320):
        f=s[k:k+1024]
        if np.sqrt(np.mean(f**2))<10**((top-24)/20): continue
        f=f-f.mean(); ac=np.correlate(f,f,"full")[1023:]; lo,hi=SR//600,SR//90
        t=lo+np.argmax(ac[lo:hi])
        if ac[t]>0.45*ac[0]:
            while t>2*lo and ac[t//2-1:t//2+2].max()>0.85*ac[t]: t=t//2
            out.append(SR/t)
        mg=np.abs(np.fft.rfft(f*np.hanning(1024)));fr=np.fft.rfftfreq(1024,1/SR);bd=(fr>150)&(fr<5000);cen.append((fr[bd]*mg[bd]).sum()/mg[bd].sum())
    return (round(float(np.median(out))) if out else 0, round(float(np.median(cen))) if cen else 0)
res=[{"a":a,"b":b,"db":d,"f0":f0(a,b)[0],"cen":f0(a,b)[1]} for a,b,d in segs]
json.dump(res,open("phrases.json","w"))
for s in res: print(f'{s["a"]:7.2f} {s["b"]:7.2f} {s["db"]:6.1f}dB f0 {s["f0"]:3d} cen {s["cen"]}')
env=[round(float(v),4) for v in r]
# 60 Hz mouth envelope (0..1)
n=int(len(x)/SR*60); e=np.array([np.sqrt(np.mean(x[int(k*SR/60):int((k+1)*SR/60)+1]**2)) for k in range(n)])
lo,hi=np.percentile(e,30),np.percentile(e,97); json.dump([round(float(v),3) for v in np.clip((e-lo)/(hi-lo),0,1)],open("env60.json","w"))
# accents of the backing (bells): strong high-band onsets
hp=np.diff(m,prepend=0); q=np.array([np.sqrt(np.mean(hp[s:s+800]**2)) for s in range(0,len(hp)-800,800)]); d=np.maximum(0,np.diff(q,prepend=q[0]))
th=np.percentile(d,97.5); acc=[round(k*0.05,2) for k in range(1,len(d)-1) if d[k]>th and d[k]>=d[k-1] and d[k]>=d[k+1]]
json.dump(acc,open("accents.json","w")); print("accents",len(acc),[a for a in acc if a>90])
