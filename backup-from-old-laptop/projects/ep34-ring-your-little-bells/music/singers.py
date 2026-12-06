# Who is really singing? Per lyric line, measure the voice on the separated vocal stem: pitch (YIN), how that pitch
# is spread, and vocal-tract brightness (spectral centroid of voiced frames; children sit higher than adults).
# usage: python -I singers.py <vocals.wav> <timing.json> <out.json>
import json, subprocess, sys
import numpy as np

wav, timing, out = sys.argv[1:4]
SR = 16000
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", wav, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
x = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
HOP, W = 160, 1024
LO, HI = SR // 600, SR // 70

def yin(f):
    n = W - HI
    d = np.array([np.sum((f[:n] - f[t:t + n]) ** 2) for t in range(HI)])
    c = np.ones(HI)
    c[1:] = d[1:] * np.arange(1, HI) / np.maximum(np.cumsum(d[1:]), 1e-12)
    for t in range(LO, HI - 1):
        if c[t] < 0.15:
            while t + 1 < HI - 1 and c[t + 1] < c[t]:
                t += 1
            a, b, e = c[t - 1], c[t], c[t + 1]
            return SR / (t + 0.5 * (a - e) / (a - 2 * b + e + 1e-12))
    return 0.0

starts = np.arange(0, len(x) - W, HOP)
rms = np.array([np.sqrt(np.mean(x[s:s + W] ** 2)) for s in starts])
gate = np.percentile(rms, 95) * 0.08
f0 = np.zeros(len(starts)); cen = np.zeros(len(starts))
freqs = np.fft.rfftfreq(W, 1 / SR)
for i, s in enumerate(starts):
    if rms[i] < gate:
        continue
    f = x[s:s + W]
    f0[i] = yin(f)
    if f0[i]:
        m = np.abs(np.fft.rfft(f * np.hanning(W))); band = (freqs > 150) & (freqs < 5000)
        cen[i] = np.sum(freqs[band] * m[band]) / max(np.sum(m[band]), 1e-9)
t = (starts + W / 2) / SR

def stats(a, b):
    k = (t >= a) & (t <= b) & (f0 > 0)
    if k.sum() < 5:
        return None
    v = f0[k]
    return {"frames": int(k.sum()), "f0": round(float(np.median(v))), "p15": round(float(np.percentile(v, 15))),
            "p85": round(float(np.percentile(v, 85))), "centroid": round(float(np.median(cen[k]))),
            "low_share": round(float(np.mean(v < 180)), 2), "high_share": round(float(np.mean(v > 300)), 2)}

lines = json.load(open(timing, encoding="utf-8"))["lines"]
res = []
for l in lines:
    s = stats(l["start"], l["end"])
    res.append({"i": l["i"], "text": l["text"], "tag": l["who"], "start": l["start"], "end": l["end"], "voice": s})
    print(f'{l["i"] + 1:2d} {l["start"]:7.2f} {l["who"]:<10} ' + (f'f0 {s["f0"]:3d} ({s["p15"]}-{s["p85"]}) cen {s["centroid"]:4d} low {s["low_share"]:.2f} high {s["high_share"]:.2f}' if s else 'no voice') + f'  {l["text"]}')
env = [round(float(v), 4) for v in rms[::5]]
json.dump({"lines": res, "vocal_rms_20hz": env, "f0_100hz": [round(float(v)) for v in f0]}, open(out, "w"), indent=0)
