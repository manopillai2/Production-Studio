# Lengthen the song ONLY with music, only where the direction needs time (PLAN.md). At each point t0 the preceding N bars
# of backing (vocal-free stem; the original mix in the intro) are played again before the song carries on, so the vocals
# are never touched or repeated. The exact loop length is matched on the waveform, so beat and bar position continue.
# usage: python -I extend.py <song-44k.wav> <no_vocals.wav> <vocals.wav> <out.wav> <timing-original.json> <timing.json>
import json, sys
import numpy as np
import soundfile as sf

mix_p, back_p, voc_p, out_p, tin, tout = sys.argv[1:7]
mix, SR = sf.read(mix_p); back, _ = sf.read(back_p); voc, _ = sf.read(voc_p)
BAR = 4 * 60 / 95.7
# (original seconds, bars, backing source, moment it holds)
POINTS = [(11.96, 3, "mix", "Daddy brings the tree in"), (53.675, 1, "back", "family admires the decorations"),
          (65.35, 2, "back", "Daddy goes to the switch"), (77.84, 1, "back", "baby wonder"),
          (88.15, 3, "back", "cradle, lift and hug"), (97.10, 2, "back", "rising to the top"),
          (111.85, 3, "back", "joy and hugs"), (137.55, 2, "back", "quiet together"), (142.14, 5, "back", "slow warm ending")]
vm = np.abs(voc).mean(axis=1); mono = back.mean(axis=1)
rms = lambda a, b: float(np.sqrt(np.mean(vm[int(a * SR):int(b * SR)] ** 2) + 1e-12))

# onset-strength envelope (about 5.8 ms steps): matches beats even when the notes differ from bar to bar
H = 256
fr = np.lib.stride_tricks.sliding_window_view(mono, 1024)[::H] * np.hanning(1024)
mg = np.log1p(np.abs(np.fft.rfft(fr, axis=1)) * 10)
onset = np.concatenate([[0], np.maximum(0, np.diff(mg, axis=0)).sum(axis=1)])
del fr, mg

def loop_len(t0, bars):
    n = int(round(bars * BAR * SR / H)); i = int(t0 * SR / H); w = int(4 * SR / H)
    a = onset[i - w:i + w]; a = a - a.mean(); best, bl = -2, n
    for lag in range(n - 14, n + 15):
        if i - lag - w < 0:
            continue
        b = onset[i - lag - w:i - lag + w]; b = b - b.mean()
        c = float(np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b) + 1e-12))
        if c > best:
            best, bl = c, lag
    return bl * H, best

F = int(0.045 * SR); ramp = np.linspace(0, 1, F)[:, None]
out = mix[:0].copy(); pos = 0; inserts = []
def join(a, b):
    """equal-power crossfade of b onto the end of a over F samples (b starts F samples early)"""
    x = a[-F:] * np.cos(ramp * np.pi / 2) + b[:F] * np.sin(ramp * np.pi / 2)
    return np.concatenate([a[:-F], x, b[F:]])

for t, bars, src, why in POINTS:
    t0 = t; i = int(t0 * SR); L, corr = loop_len(t0, bars)
    L = min(L, i - F)
    s = (mix if src == "mix" else back)
    head = mix[pos:i] if len(out) == 0 else mix[pos - F:i]
    out = head.copy() if len(out) == 0 else join(out, head)
    out = join(out, s[i - L - F:i])
    inserts.append({"at": round(t0, 3), "length": round(L / SR, 4), "bars": bars, "why": why, "match": round(corr, 3),
                    "new_start": round((len(out) - L) / SR, 3), "vocal_rms_at_cut": round(rms(t0 - 0.03, t0 + 0.03), 4)})
    pos = i
out = join(out, mix[pos - F:])
sf.write(out_p, np.clip(out, -1, 1), SR, subtype="PCM_16")

def shift(t):
    return None if t is None else round(t + sum(p["length"] for p in inserts if p["at"] <= t + 0.001), 3)
T = json.load(open(tin, encoding="utf-8"))
for l in T["lines"]:
    # a line that begins just after a cut belongs after the inserted music
    a = l["start"]; k = sum(p["length"] for p in inserts if p["at"] <= a + 0.25)
    l["start"] = round(a + k, 3); l["end"] = round(l["end"] + k, 3)
    for w in l["words"]:
        for key in ("start", "end"):
            if w[key] is not None:
                w[key] = round(w[key] + k, 3)
T["duration"] = round(len(out) / SR, 3); T["inserts"] = inserts
json.dump(T, open(tout, "w", encoding="utf-8"), indent=1)
for p in inserts:
    print(p)
print("new duration", T["duration"])
