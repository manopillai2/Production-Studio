# Sung pitch and vibrato on each lyric word (librosa pyin on the harmonic part of the full mix).
# usage: python -I pitch.py mono16k.wav words.json
import json, sys, warnings; warnings.filterwarnings("ignore")
import numpy as np, librosa
y, sr = librosa.load(sys.argv[1], sr=16000)
h = librosa.effects.harmonic(y, margin=2.0)
names = []
for w in json.load(open(sys.argv[2], encoding="utf-8"))["words"]:
    a, b = w["start"], w["end"]
    if w["p"] < 0.1 or b - a < 0.6: continue
    f, v, p = librosa.pyin(h[int(a*sr):int(b*sr)], fmin=110, fmax=800, sr=sr, frame_length=1024, hop_length=256)
    f = f[v]
    if not len(f): continue
    m = float(np.median(f))
    cents = 1200*np.log2(f/m); steady = cents[np.abs(cents) < 100]
    print(f'{a:7.2f} {w["w"]:12} {m:6.0f}Hz {librosa.hz_to_note(m):4} voiced {len(f)*0.016:4.1f}s wobble {steady.std() if len(steady) else 0:4.0f}c')
