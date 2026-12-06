# Bell-like notes in the instrument stem: sudden onsets of a sharp, ringing tone between 600 and 4000 Hz.
import json, subprocess, numpy as np
SR=16000; N=2048; H=256
x=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i","stems/htdemucs/Ring Your Little Bells/no_vocals.wav","-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True,check=True).stdout,dtype=np.float32).astype(float)
x=np.concatenate([np.zeros(N//2),x,np.zeros(N)])
S=np.array([np.abs(np.fft.rfft(x[i:i+N]*np.hanning(N))) for i in range(0,len(x)-N,H)]); fr=np.fft.rfftfreq(N,1/SR)
band=(fr>=600)&(fr<=4000); B=S[:,band]; bf=fr[band]
notes=[]; last={}
for t in range(4,len(B)-12):
    k=int(np.argmax(B[t+4])); m=B[t+4,k]
    before=B[max(0,t-6):t-1,max(0,k-1):k+2].max()+1e-6
    sharp=m/(np.median(B[t+4])+1e-6)
    hold=np.median(B[t+4:t+14,max(0,k-1):k+2].max(1))
    if m>before*3 and sharp>14 and m>1.5 and hold>m*0.3:
        time=t*H/SR+0.03; f=bf[k]
        a,b,c=np.log(B[t+4,k-1:k+2]+1e-9) if 0<k<len(bf)-1 else (0,1,0); f+=0.5*(a-c)/(a-2*b+c+1e-9)*(SR/N)
        key=round(12*np.log2(f/440))
        if time-last.get(key,-9)>0.35 and (not notes or time-notes[-1]["t"]>0.12):
            n=["A","A#","B","C","C#","D","D#","E","F","F#","G","G#"][key%12]+str((key+57)//12)
            notes.append({"t":round(time,2),"f":round(float(f)),"note":n,"mag":round(float(m),1)})
        last[key]=time
json.dump(notes,open("bells.json","w"))
print(len(notes))
for a,b in [(0,7),(16.9,21.7),(28,29.4),(39.6,47.4),(57.8,68),(90.8,93.4),(103.2,123.3),(137,139.7)]:
    print(f"{a}-{b}:"," ".join(f'{n["t"]}:{n["note"]}({n["mag"]:.0f})' for n in notes if a<=n["t"]<b))
