"""Take stray pauses out of a chosen take. usage: connect.py <jobs.json>   jobs: [{"in","out","marks"}]
A sentence spoken in one go should only stop where the script has a mark. In each take the longest `marks` silences are kept (at most 0.8 s each);
every other silence of 0.20 s or more is shortened to 0.10 s. Only silence is cut (0.10 s also covers the natural closure of a hard consonant); speech is never stretched, moved or re-pitched."""
import json, sys, numpy as np, soundfile as sf
for j in json.load(open(sys.argv[1], encoding="utf8")):
    x, sr = sf.read(j["in"], dtype="float32"); x = x if x.ndim == 1 else x.mean(axis=1)
    h = sr // 100; n = len(x) // h; e = np.sqrt((x[: n * h].reshape(n, h) ** 2).mean(axis=1) + 1e-12)
    quiet = e < max(10 ** (-46 / 20), e.max() * 10 ** (-32 / 20)); idx = np.where(~quiet)[0]
    runs, s = [], None
    for i in range(idx[0], idx[-1] + 1):
        if quiet[i] and s is None: s = i
        if not quiet[i] and s is not None:
            if i - s >= 20: runs.append((s, i))
            s = None
    keep = set(sorted(runs, key=lambda r: r[0] - r[1])[: j["marks"]]); out, at, cut = [], 0, []
    for a, b in runs:
        want = min(b - a, 80) if (a, b) in keep else 10
        if want == b - a: continue
        c0, c1 = (a + want // 2) * h, (b - (want - want // 2)) * h; f = int(0.005 * sr)
        seg = x[at:c0].copy(); seg[-f:] *= np.linspace(1, 0, f, dtype=np.float32); out.append(seg); x[c1:c1 + f] *= np.linspace(0, 1, f, dtype=np.float32); at = c1; cut.append(round((c1 - c0) / sr, 2))
    out.append(x[at:]); sf.write(j["out"], np.concatenate(out), sr); print(f"[connect] {j['in'].replace(chr(92), '/').split('/')[-1]}: marks {j['marks']}, pauses {len(runs)}, cut {cut}", flush=True)
