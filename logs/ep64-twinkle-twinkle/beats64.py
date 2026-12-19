import numpy as np, scipy.io.wavfile as w, scipy.signal as s, json
sr,x=w.read('logs/ep64-twinkle-twinkle/song16k.wav'); x=x.astype(float)/32768
hop=160; n=len(x)//hop
f,t,S=s.stft(x,sr,nperseg=512,noverlap=512-hop)
mag=np.abs(S); flux=np.maximum(0,np.diff(np.log1p(mag*50),axis=1)).sum(0)
flux=flux/ (flux.max()+1e-9); env=flux
def tempo(a,b):
    e=env[int(a*100):int(b*100)]; e=e-e.mean()
    ac=np.correlate(e,e,'full')[len(e)-1:]
    lo,hi=int(0.5*100),int(1.6*100); k=lo+np.argmax(ac[lo:hi]); return k/100
for a,b in [(0,11),(20,90),(100,150),(160,198),(198,236),(237,251)]:
    print(a,b,'beat period',tempo(a,b))
# onsets in outro
e=env[int(237*100):int(251.7*100)]; pk,_=s.find_peaks(e,height=e.max()*0.35,distance=30)
print('outro onsets',[round(237+p/100,2) for p in pk])
