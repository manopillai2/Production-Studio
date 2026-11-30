# Voice identity per line with a speaker-embedding model (Resemblyzer, GE2E) on the separated vocal stem.
# Anchors: line 1 (the user hears a young girl), the baby's two calls, the solo toddler lines, and Mommy's solo lines.
# Prints each line's similarity to every anchor group (its own line left out). usage: python -I voices2.py <vocals.wav> <timing-original.json> <out.json>
import json, sys
import numpy as np
from resemblyzer import VoiceEncoder, preprocess_wav

voc, tj, out = sys.argv[1:4]
from pathlib import Path
wav = preprocess_wav(Path(voc)) if False else None
import librosa
y, sr = librosa.load(voc, sr=16000, mono=True)
T = json.load(open(tj, encoding="utf-8"))["lines"]
enc = VoiceEncoder("cpu", verbose=False)
emb = []
for l in T:
    seg = y[int(max(0, l["start"] - 0.05) * sr): int((l["end"] + 0.1) * sr)]
    seg = seg / (np.max(np.abs(seg)) + 1e-9) * 0.7
    if len(seg) < sr * 1.7:
        seg = np.tile(seg, int(np.ceil(sr * 1.7 / max(1, len(seg)))))
    emb.append(enc.embed_utterance(seg))
E = np.array(emb)
groups = {"girl (line 1, user)": [1], "baby": [24, 33], "toddler solos": [9, 10, 13, 14], "mommy lines": [2, 4, 11, 15, 26, 27, 35], "daddy-tagged": [12, 16, 21, 29, 30, 31, 36]}
rows = []
for i, l in enumerate(T, 1):
    s = {g: float(np.mean([E[i - 1] @ E[j - 1] for j in v if j != i])) if any(j != i for j in v) else None for g, v in groups.items()}
    rows.append({"line": i, "text": l["text"], "tag": l["who"], "similarity": s})
    print(f"{i:2d} {l['who']:<9}", " ".join(f"{g.split()[0]}={v:.2f}" for g, v in s.items() if v is not None), "|", l["text"][:34])
json.dump({"rows": rows, "matrix": np.round(E @ E.T, 3).tolist()}, open(out, "w"), indent=0)
