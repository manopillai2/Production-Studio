# Second opinion on the sung words: medium.en on short windows, with and without the user's lyrics as a hint.
import sys, subprocess, numpy as np
from faster_whisper import WhisperModel
song = sys.argv[1]
m = WhisperModel("medium.en", device="cpu", compute_type="int8")
hint = "May your Christmas be full of cheer. With laughter and love. Come and ring the Christmas bells. Let's share some Christmas cookies. Let's all sing and dance together under Christmas lights."
x = np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",song,"-ac","1","-ar","16000","-f","f32le","-"],capture_output=True,check=True).stdout, dtype=np.float32)
for a, b in [(16,34),(34,51),(59,76),(76,93),(93,101),(101,118),(118,134),(134,152),(150,175)]:
    for name, p in [("free", None), ("hint", hint)]:
        segs, _ = m.transcribe(x[a*16000:b*16000], language="en", beam_size=5, initial_prompt=p, condition_on_previous_text=False)
        print(a, b, name, " | ".join(s.text.strip() for s in segs), flush=True)
