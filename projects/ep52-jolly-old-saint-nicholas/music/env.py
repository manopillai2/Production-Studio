import subprocess, numpy as np, json, sys
song="../../../storage/media/songs/Jolly Old Saint Nicholas.mp3"
raw=subprocess.run(["ffmpeg","-v","error","-i",song,"-t","90","-af","highpass=f=200,lowpass=f=3500","-ac","1","-ar","16000","-f","f32le","-"],capture_output=True).stdout
y=np.frombuffer(raw,dtype=np.float32); sr=16000
n=int(len(y)/sr*60)
e=np.zeros(n)
for i in range(n):
    c=int(i/60*sr); s=y[max(0,c-200):c+200]  # 25 ms window
    e[i]=np.sqrt(np.mean(s**2)) if len(s) else 0
np.save("env_raw.npy",e)
print(len(e))
