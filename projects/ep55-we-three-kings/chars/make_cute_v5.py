# Ep 55 v8 (user, 12 Dec 2026: "Kids faces looks scary", then "New faces looks great, also do the similar changes for all
# characters"): everyone goes back to the preview-1 face builder (smooth skin, round eyes with lids, rosy cheeks), with smaller heads
# and eyes than preview 1. Reads specs/, writes specs-cute/. Run: python make_cute_v5.py ; bash run_cute.sh
import json, pathlib
here = pathlib.Path(__file__).parent
(here / "specs-cute").mkdir(exist_ok=True)
# headRatio is repeated in client/src/engine/Kings1.js (CUTE_HEAD)
SOFTER = {"tobi": dict(headRatio=0.37, eyeSize=1.08), "lila": dict(headRatio=0.385, eyeSize=1.12),
          "melchior": dict(headRatio=0.27, eyeSize=1.0), "caspar": dict(headRatio=0.245, eyeSize=1.0),
          "balthazar": dict(headRatio=0.255, eyeSize=1.0), "mary": dict(headRatio=0.255, eyeSize=1.04),
          "joseph": dict(headRatio=0.245, eyeSize=0.96)}
for name, own in SOFTER.items():
    s = json.loads((here / "specs" / f"{name}.json").read_text(encoding="utf-8"))
    s.update(own, lashK=1.25, irisK=1.08, blush=1.1, cheekK=1.2 if name == "melchior" else 1.1)
    (here / "specs-cute" / f"{name}.json").write_text(json.dumps(s, indent=1), encoding="utf-8")
    print("cute", name)
