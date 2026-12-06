# Lyric lines timed from the recording (word times from faster-whisper, edges from the voiced regions of the stem),
# plus voice identity per sung phrase. Writes timing.json and the engine data file.
import json, numpy as np
CH=["Where is Santa? Where, oh where?","Can you spot him over there?","Ho, ho, ho! The bells are near,","Look who’s coming! Santa’s here!"]
V=[["Footprints in the fluffy snow,","Which way do those footsteps go?"],["Red hat, black boots, what a show,","Santa waves a big hello!"],["Two long ears peek round the sleigh,","Santa’s reindeer munching hay!"],["See that mitten, soft and red?","Santa pats a reindeer’s head."]]
T=[("Chorus 1",CH,[(8.2,10.66),(10.66,12.84),(13.04,14.76),(15.0,17.7)]),("Verse 1",V[0],[(19.75,22.8),(23.44,26.9)]),("Chorus 2",CH,[(27.45,29.85),(29.9,31.9),(32.15,33.82),(33.92,36.75)]),("Verse 2",V[1],[(38.0,41.75),(42.35,45.9)]),("Chorus 3",CH,[(46.75,48.95),(48.95,50.86),(51.05,52.8),(53.05,55.7)]),("Verse 3",V[2],[(57.2,60.96),(60.98,65.15)]),("Chorus 4",CH,[(65.2,67.62),(67.62,69.82),(70.02,71.74),(71.76,74.68)]),("Verse 4",V[3],[(76.0,79.54),(80.23,83.9)]),("Chorus 5",CH,[(83.94,86.5),(86.5,88.84),(89.05,90.84),(90.98,93.96)]),("Final chorus",CH,[(112.12,114.2),(114.2,116.26),(116.4,118.24),(118.24,124.2)])]
W=json.load(open("words-vocals.json"))["words"]
lines=[]
for sec,text,times in T:
    for tx,(a,b) in zip(text,times):
        ws=[{"w":"".join(c for c in w["w"].lower() if c.isalpha()),"start":w["start"],"end":w["end"]} for w in W if a-0.5<=(w["start"]+w["end"])/2<=b+0.1]
        lines.append({"i":len(lines),"section":sec,"text":tx,"start":a,"end":b,"words":ws})
import librosa
from resemblyzer import VoiceEncoder
y,sr=librosa.load("stems/htdemucs/Where Is Santa_/vocals.wav",sr=16000,mono=True)
enc=VoiceEncoder("cpu",verbose=False)
def emb(a,b):
    s=y[int(a*sr):int(b*sr)]; s=s/(np.abs(s).max()+1e-9)*0.7
    if len(s)<sr*1.7: s=np.tile(s,int(np.ceil(sr*1.7/len(s))))
    return enc.embed_utterance(s)
E=np.array([emb(l["start"],l["end"]) for l in lines]); M=E@E.T; np.fill_diagonal(M,np.nan)
for l,row in zip(lines,M):
    l["sameVoice"]=round(float(np.nanmean(row)),3)
    k=(lambda s:s)(y[int(l["start"]*sr):int(l["end"]*sr)])
    f=librosa.yin(k,fmin=90,fmax=600,sr=sr,frame_length=1024); r=librosa.feature.rms(y=k,frame_length=1024,hop_length=256)[0]; n=min(len(f),len(r)); v=f[:n][r[:n]>r.max()*0.15]
    l["f0"]=int(np.median(v)); print(f'{l["i"]+1:2d} {l["start"]:6.2f} {l["end"]:6.2f} sim {l["sameVoice"]:.3f} f0 {l["f0"]} {l["text"]}')
# parts that might be a different voice: short windows inside each chorus
for a,b,n in [(9.88,10.66,"echo1"),(28.96,29.72,"echo2"),(48.0,48.68,"echo3"),(66.48,67.62,"echo4"),(85.52,86.46,"echo5"),(113.4,114.1,"echo6"),(13.04,13.76,"ho1"),(32.18,32.84,"ho2"),(51.06,51.72,"ho3"),(70.04,70.72,"ho4"),(89.12,89.76,"ho5"),(116.26,117.18,"ho6"),(95.3,106.4,"wordless"),(124.3,127.5,"outro-voice")]:
    e=emb(a,b); k=y[int(a*sr):int(b*sr)]; f=librosa.yin(k,fmin=70,fmax=600,sr=sr,frame_length=1024); r=librosa.feature.rms(y=k,frame_length=1024,hop_length=256)[0]; m=min(len(f),len(r)); v=f[:m][r[:m]>r.max()*0.2]
    print(n,a,b,"sim-to-lines",round(float((E@e).mean()),3),"f0",int(np.median(v)),int(np.percentile(v,10)),int(np.percentile(v,90)))
json.dump({"duration":144.16,"lines":lines},open("timing.json","w"),indent=0)
eng={"duration":144.16,"lines":[{k:l[k] for k in ("i","text","start","end","words","section")} for l in lines],"env":json.load(open("env60.json"))}
json.dump(eng,open("../../../client/src/engine/santa-data.json","w"),separators=(",",":"))
