import numpy as np, json
S=np.load("spec.npy"); f=np.fft.rfftfreq(512,1/16000); n=len(S)
def sm(x,k): return np.convolve(x,np.ones(k)/k,'same')
def band(a,b): return np.sqrt((S[:,(f>=a)&(f<b)]**2).mean(1))
a=np.log(band(250,3500)+1e-2); b=np.log(band(2000,6000)+1e-3)
def z(x): 
    lo,hi=np.percentile(x[360:5100],[5,95]); return np.clip((x-lo)/(hi-lo),0,1.2)
v=sm(0.6*z(a)+0.4*z(b),5)
np.save("voice_env.npy",v)
T=json.load(open("timing.json"))
def valley(t0,lo,hi):
    i0,i1=int(lo*60),int(hi*60); seg=sm(v,7)[i0:i1]; return (i0+seg.argmin())/60, seg.min()
print("boundary: whisper end_i/start_i+1 -> valley time, depth")
L=T['lines']
for i in range(len(L)-1):
    e,s=L[i]['end'],L[i+1]['start']
    t,d=valley(0,min(e,s)-0.6,max(e,s)+0.6)
    print(i,round(e,2),round(s,2),"valley",round(t,2),round(d,2),"avg",round(sm(v,7)[int((L[i]['start']+0.3)*60):int((L[i]['end']-0.3)*60)].mean(),2))
