# Measures the song (the planner cannot hear it): loudness, pitch, pauses and pulse. numpy only.
# usage: python -I analyze.py mono16k.wav analysis.json
import json, sys, wave
import numpy as np

with wave.open(sys.argv[1], "rb") as w:
    sr = w.getframerate()
    x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0

hop, win = int(0.05 * sr), int(0.064 * sr)
n = (len(x) - win) // hop
rms = np.zeros(n)
f0 = np.zeros(n)
spec_prev = None
flux = np.zeros(n)
lo, hi = int(sr / 900), int(sr / 90)
han = np.hanning(win)
for i in range(n):
    fr = x[i * hop : i * hop + win]
    rms[i] = np.sqrt(np.mean(fr * fr))
    y = fr - fr.mean()
    F = np.fft.rfft(y, 2 * win)
    ac = np.fft.irfft(F * np.conj(F))[:win]
    if ac[0] > 1e-6:
        seg = ac[lo:hi]
        k = int(np.argmax(seg))
        if seg[k] / ac[0] > 0.45:
            f0[i] = sr / (lo + k)
    mag = np.log1p(np.abs(np.fft.rfft(fr * han)))
    if spec_prev is not None:
        flux[i] = np.sum(np.maximum(mag - spec_prev, 0))
    spec_prev = mag

# pulse from onset flux autocorrelation
o = flux - np.convolve(flux, np.ones(20) / 20, mode="same")
o = np.maximum(o, 0)
ac = np.correlate(o, o, mode="full")[len(o) - 1 :]
lags = np.arange(6, 41)  # 0.3 s .. 2 s
best = sorted(lags, key=lambda k: -ac[k])[:5]

def block(a, b):
    s = slice(int(a / 0.05), int(b / 0.05))
    v = f0[s][f0[s] > 0]
    return {
        "t": a,
        "rms": round(float(rms[s].mean()), 4),
        "peak": round(float(rms[s].max()), 4),
        "f0_med": round(float(np.median(v))) if len(v) else 0,
        "f0_p90": round(float(np.percentile(v, 90))) if len(v) else 0,
    }

dur = len(x) / sr
blocks = [block(a, min(a + 5, dur)) for a in range(0, int(dur), 5)]
# quiet gaps: frames well under the local level for at least 0.35 s
thr = np.percentile(rms, 60) * 0.45
quiet, start = [], None
for i, v in enumerate(rms):
    if v < thr and start is None:
        start = i
    elif v >= thr and start is not None:
        if (i - start) * 0.05 >= 0.35:
            quiet.append([round(start * 0.05, 2), round(i * 0.05, 2)])
        start = None

json.dump(
    {"duration": dur, "pulse_candidates_s": [round(float(k) * 0.05, 2) for k in best], "blocks_5s": blocks, "quiet_gaps": quiet,
     "rms_50ms": [round(float(v), 4) for v in rms], "f0_50ms": [round(float(v)) for v in f0]},
    open(sys.argv[2], "w"),
)
print("duration", round(dur, 2), "pulse", [round(float(k) * 0.05, 2) for k in best])
for b in blocks:
    print(b["t"], b["rms"], b["peak"], b["f0_med"], b["f0_p90"])
print("gaps", quiet)
