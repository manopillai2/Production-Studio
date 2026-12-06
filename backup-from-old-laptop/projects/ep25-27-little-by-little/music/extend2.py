# Version 2 soundtrack: identical cut points and lengths (so all timing stays), but no thin or silent additions. Where
# the vocal-free backing used by Version 1 falls away, the song's own full introduction plays instead (or underneath).
# usage: python -I extend2.py <song-44k.wav> <no_vocals.wav> <out.wav> <timing.json>
import json, sys
import numpy as np
import soundfile as sf

mix_p, back_p, out_p, tj = sys.argv[1:5]
mix, SR = sf.read(mix_p); back, _ = sf.read(back_p)
ins = json.load(open(tj, encoding="utf-8"))["inserts"]
F = int(0.045 * SR); ramp = np.linspace(0, 1, F)[:, None]
db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
floor = lambda x: min(db(x[i:i + SR // 2]) for i in range(0, len(x) - SR // 2, SR // 4))
ref = db(mix[int(1.5 * SR):int(11.5 * SR)])

def join(a, b):
    x = a[-F:] * np.cos(ramp * np.pi / 2) + b[:F] * np.sin(ramp * np.pi / 2)
    return np.concatenate([a[:-F], x, b[F:]])

def intro(n):
    """n samples of the instrumental introduction (1.4 s .. 11.8 s), looped with a long crossfade if needed"""
    a, b = int(1.4 * SR), int(11.75 * SR); seg = mix[a:b].copy()
    while len(seg) < n:
        k = SR // 2; r = np.linspace(0, 1, k)[:, None]; more = mix[a:b]
        seg = np.concatenate([seg[:-k], seg[-k:] * np.cos(r * np.pi / 2) + more[:k] * np.sin(r * np.pi / 2), more[k:]])
    return seg[:n]

out = None; pos = 0; report = []
for p in ins:
    i = int(p["at"] * SR); L = int(round(p["length"] * SR)); n = L + F
    old = (mix if p["why"] == "Daddy brings the tree in" else back)[i - L - F:i].copy()
    low = floor(old)
    if low < -34:
        new = intro(n) * 10 ** ((db(old[old.__abs__().max(axis=1) > 0.01]) - ref) / 40); how = "introduction instead"
    elif low < -24 and p["why"] != "Daddy brings the tree in":
        new = old + intro(n) * 0.45; new *= min(1, 0.97 / np.max(np.abs(new))); how = "introduction underneath"
    else:
        new = old; how = "as Version 1"
    head = mix[pos:i] if out is None else mix[pos - F:i]
    out = head.copy() if out is None else join(out, head)
    out = join(out, new); pos = i
    report.append({"at_new": p.get("new_start"), "why": p["why"], "floor_v1_dB": round(low, 1), "floor_v2_dB": round(floor(new), 1), "how": how})
out = join(out, mix[pos - F:])
sf.write(out_p, np.clip(out, -1, 1), SR, subtype="PCM_16")
for r in report:
    print(r)
print("duration", round(len(out) / SR, 3))
