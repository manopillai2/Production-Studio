# Transcribe each phrase on its own (whole-song runs hallucinate repeats). No lyric prompt.
import subprocess, numpy as np, json
from faster_whisper import WhisperModel
SR=16000; d="stems/htdemucs/Ring Your Little Bells/"
def load(p): return np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",p,"-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True,check=True).stdout,dtype=np.float32).copy()
v=load(d+"vocals.wav"); m=load("../../../assets/songs/Ring Your Little Bells.mp3")
M=WhisperModel("small.en",device="cpu",compute_type="int8")
cuts=[(0,6.6),(6.5,17.2),(17.0,21.8),(21.6,28.2),(29.4,39.9),(39.7,47.2),(47.4,58.1),(58.1,68.0),(67.9,75.4),(75.2,85.6),(85.4,91.4),(93.2,103.5),(103.4,114),(113.5,123.2),(123.0,134.9),(132.0,139.68)]
out=[]
for src,x in (("voc",v),("mix",m)):
  for a,b in cuts:
    s,_=M.transcribe(x[int(a*SR):int(b*SR)],language="en",word_timestamps=True,beam_size=5,condition_on_previous_text=False,temperature=0.0,no_repeat_ngram_size=0)
    ws=[(w.word.strip(),round(w.start+a,2),round(w.end+a,2),round(w.probability,2)) for g in s for w in (g.words or [])]
    out.append({"src":src,"a":a,"b":b,"words":ws})
    print(src,a,b,"|"," ".join(f"{w}@{s_:.2f}" for w,s_,e,p in ws)[:420],flush=True)
json.dump(out,open("words-segments.json","w"))
