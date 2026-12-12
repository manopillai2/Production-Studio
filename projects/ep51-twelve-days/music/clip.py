import sys, json
from faster_whisper import WhisperModel
song=sys.argv[1]; a=float(sys.argv[2]); b=float(sys.argv[3]); prompt=sys.argv[4] if len(sys.argv)>4 else None
m=WhisperModel("small.en",device="cpu",compute_type="int8")
segs,_=m.transcribe(song,language="en",word_timestamps=True,beam_size=5,initial_prompt=prompt,condition_on_previous_text=False,temperature=0.0,clip_timestamps=[a,b])
for s in segs:
    print(f"[{s.start:.1f}-{s.end:.1f}]"," ".join(f"{w.word.strip()}({w.start:.1f})" for w in s.words or []))
