import subprocess, numpy as np, json, sys
raw=subprocess.run(["ffmpeg","-v","error","-i",sys.argv[1],"-ac","1","-ar","16000","-f","f32le","-"],capture_output=True,check=True).stdout
x=np.frombuffer(raw,dtype=np.float32); sr=16000
# vocal-band (300-3400 Hz) energy per 0.5 s via FFT
out=[]
for i in range(0,len(x)-sr//2,sr//2):
    seg=x[i:i+sr//2]*np.hanning(sr//2); sp=np.abs(np.fft.rfft(seg)); f=np.fft.rfftfreq(len(seg),1/sr)
    out.append([round(i/sr,1), round(float(np.sqrt((x[i:i+sr//2]**2).mean())),3), round(float(sp[(f>300)&(f<3400)].sum()/ (sp.sum()+1e-9)),2)])
json.dump(out,open("env05.json","w"))
for a,r,v in out:
    if 66<=a<=84 or 244<=a<=262 or a>286: print(a,r,v)
