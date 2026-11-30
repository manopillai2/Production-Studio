# Second voice check, independent of pitch: vocal-tract formants (LPC) and timbre similarity (MFCC) per line.
# Longer vocal tract (man) = lower formants; child = higher. usage: python -I timbre.py <vocals.wav> <singers.json> <out.json>
import json, subprocess, sys
import numpy as np

wav, singers, out = sys.argv[1:4]
SR = 11025
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", wav, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
x = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
x = np.append(x[0], x[1:] - 0.95 * x[:-1])
W, HOP, ORD = 330, 110, 12
S = json.load(open(singers, encoding="utf-8"))
f0 = np.array(S["f0_100hz"])

def formants(f):
    f = f * np.hamming(W)
    r = np.correlate(f, f, "full")[W - 1:W + ORD]
    if r[0] <= 0:
        return None
    R = np.array([[r[abs(i - j)] for j in range(ORD)] for i in range(ORD)]) + np.eye(ORD) * r[0] * 1e-6
    a = np.linalg.solve(R, r[1:])
    z = np.roots(np.concatenate([[1], -a])); z = z[np.imag(z) > 0]
    fr = np.angle(z) * SR / (2 * np.pi); bw = -SR / np.pi * np.log(np.abs(z))
    fr = np.sort(fr[(bw < 500) & (fr > 200)])
    return fr[:3] if len(fr) >= 3 else None

n = 512; freqs = np.fft.rfftfreq(n, 1 / SR)
mel = lambda h: 2595 * np.log10(1 + h / 700)
pts = 700 * (10 ** (np.linspace(mel(100), mel(5400), 28) / 2595) - 1)
bank = np.array([np.maximum(0, np.minimum((freqs - a) / (b - a), (c - freqs) / (c - b))) for a, b, c in zip(pts, pts[1:], pts[2:])])
dct = np.cos(np.pi / 26 * (np.arange(26) + 0.5)[None, :] * np.arange(1, 14)[:, None])

rows, vecs = [], []
for l in S["lines"]:
    a, b = int(l["start"] * SR), int(l["end"] * SR)
    F, C, E = [], [], []
    starts = range(a, b - W, HOP)
    rms = np.array([np.sqrt(np.mean(x[s:s + W] ** 2)) for s in starts])
    for s, e in zip(starts, rms):
        if e < np.percentile(rms, 45) or f0[min(len(f0) - 1, int(s / SR * 100))] <= 0:
            continue
        fm = formants(x[s:s + W])
        if fm is not None:
            F.append(fm)
        m = np.abs(np.fft.rfft(x[s:s + W] * np.hamming(W), n)) ** 2
        C.append(dct @ np.log(bank @ m + 1e-9))
    F = np.array(F)
    med = np.median(F, axis=0) if len(F) else [0, 0, 0]
    C = np.array(C); vecs.append(np.concatenate([C.mean(0), C.std(0)]))
    rows.append({"i": l["i"], "tag": l["tag"], "F1": round(float(med[0])), "F2": round(float(med[1])), "F3": round(float(med[2])), "frames": len(F)})
V = np.array(vecs); V = (V - V.mean(0)) / (V.std(0) + 1e-9); V /= np.linalg.norm(V, axis=1, keepdims=True)
sim = V @ V.T
by = {}
for r in rows:
    by.setdefault(r["tag"], []).append(r["i"])
    print(f'{r["i"] + 1:2d} {r["tag"]:<9} F1 {r["F1"]:4d} F2 {r["F2"]:4d} F3 {r["F3"]:4d} n{r["frames"]}')
print("mean F3 by tag:", {k: round(float(np.mean([rows[i]["F3"] for i in v]))) for k, v in by.items()})
keys = ["daddy", "mommy", "toddlers", "toddler1", "toddler2", "chorus", "baby", "family"]
print("timbre similarity between tag groups (own group excludes self):")
for a in keys:
    print(f"{a:<9}", " ".join(f'{np.mean([sim[i, j] for i in by[a] for j in by[b] if i != j]):5.2f}' for b in keys))
json.dump({"lines": rows, "similarity": np.round(sim, 3).tolist()}, open(out, "w"))
