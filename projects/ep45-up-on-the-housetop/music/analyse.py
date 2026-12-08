# Beats, energy, vocal activity and rough pitch from the untouched song. usage: python analyse.py <song> <out.json>
import json, sys, numpy as np, librosa
y, sr = librosa.load(sys.argv[1], sr=22050, mono=True)
tempo, beats = librosa.beat.beat_track(y=y, sr=sr, units='time')
H, P = librosa.effects.hpss(y)
hop = 512
rms = librosa.feature.rms(y=y, hop_length=hop)[0]
t = librosa.times_like(rms, sr=sr, hop_length=hop)
f0, vf, vp = librosa.pyin(H, fmin=70, fmax=700, sr=sr, hop_length=hop, frame_length=2048)
secs = []
for s in range(0, int(len(y) / sr) + 1, 2):
    m = (t >= s) & (t < s + 2)
    if not m.any(): continue
    fm = f0[m[:len(f0)]]; fm = fm[~np.isnan(fm)]
    secs.append({"t": s, "rms": round(float(rms[m].mean()), 3), "f0": int(np.median(fm)) if len(fm) else 0, "voiced": round(float(len(fm) / m.sum()), 2)})
env = librosa.feature.rms(y=y, hop_length=sr // 60)[0]
env = np.clip(env / np.percentile(env, 98), 0, 1)
json.dump({"duration": round(len(y) / sr, 3), "tempo": float(np.atleast_1d(tempo)[0]), "beats": [round(float(b), 3) for b in beats], "sec2": secs, "env60": [round(float(v), 2) for v in env]}, open(sys.argv[2], "w"))
print("duration", len(y) / sr, "tempo", tempo, "beats", len(beats))
for s in secs: print(s)
