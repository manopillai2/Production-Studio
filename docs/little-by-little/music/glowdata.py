# Data the stage engine needs: line and word times of the extended song with who REALLY sings (PLAN.md), and the
# loudness of the separated vocals (with the same inserts as silence) to drive the mouths.
# usage: python -I glowdata.py <vocals.wav> <timing.json> <out.json>
import json, sys
import numpy as np, soundfile as sf
voc, tj, out = sys.argv[1:4]
v, SR = sf.read(voc); v = v.mean(axis=1)
T = json.load(open(tj, encoding="utf-8"))
parts, pos, cuts = [], 0, []
for p in T.get("inserts", []):
    i = int(p["at"] * SR); parts += [v[pos:i], np.zeros(int(p["length"] * SR))]; pos = i
parts.append(v[pos:]); v = np.concatenate(parts)
n = int(len(v) / SR * 60)
env = np.array([np.sqrt(np.mean(v[int(k * SR / 60):int((k + 1.5) * SR / 60)] ** 2)) for k in range(n)])
env = np.clip(env / np.percentile(env[env > 0.01], 92), 0, 1)
two = ["girl", "boy"]; all4 = ["daddy", "mommy", "girl", "boy"]
who = {"daddy": ["daddy"], "mommy": ["mommy"], "toddlers": two, "toddler1": ["girl"], "toddler2": ["boy"], "baby": ["baby"], "chorus": all4, "family": all4}
# measured: no low voice on the high "Daddy" lines (21, 29, 30), so Mommy sings them and Daddy acts them
# Version 2 (the user hears a young girl at line 1; no low voice anywhere; voices2.py puts the other "Daddy" lines with
# the same voice or Mommy's): the girl sings 1, 12, 16, 21, 31, 36 and Mommy 29, 30; Daddy never mouths a solo line.
override = {0: ["girl"], 11: ["girl"], 15: ["girl"], 20: ["girl"], 28: ["mommy"], 29: ["mommy"], 30: ["girl"], 35: ["girl"]}
lines = [{"i": l["i"], "text": l["text"], "start": l["start"], "end": l["end"], "who": override.get(l["i"], who[l["who"]]), "words": l["words"]} for l in T["lines"]]
json.dump({"duration": T["duration"], "lines": lines, "inserts": T.get("inserts", []), "env": [round(float(x), 3) for x in env]}, open(out, "w"), separators=(",", ":"))
for l in lines:
    print(l["i"] + 1, l["start"], l["end"], l["text"][:30], " ".join(f'{w["w"]}@{w["start"]}' for w in l["words"]) if l["i"] in (6, 8, 9, 10, 20, 21, 22, 31) else "")
print("duration", T["duration"])
