# Ep 55 v6 (user, 12 Dec 2026: "less the maturity in reality ... slightly more cartoony, but not extreme like v1"). About level 3.5 of
# 10. Reads specs-soft/, writes specs-toon/. Run: python make_specs_toon.py ; SPECS=specs-toon OUT_NAME=episode-55-cast-v4 bash run.sh all
import json, pathlib
here = pathlib.Path(__file__).parent
(here / "specs-toon").mkdir(exist_ok=True)
RATIO = {"tobi": 0.31, "lila": 0.335, "melchior": 0.235, "caspar": 0.22, "balthazar": 0.228, "mary": 0.232, "joseph": 0.22}
for path in sorted((here / "specs-soft").glob("*.json")):
    s = json.loads(path.read_text(encoding="utf-8"))
    name, t = s["name"], s["targets"]
    kid = name in ("tobi", "lila")
    s["soft"] = dict(skin=0.9)
    s["stage"]["headRatio"] = RATIO[name]
    s["toon"] = dict(eyes=1.14 if kid else 1.24)
    s["eyes4"]["irisR"] = 176 if kid else 164  # more white round the iris
    t["nose/nose-scale-vert-decr"] = 0.15 if kid else 0.45
    t["nose/nose-scale-depth-decr"] = 0.1 if kid else 0.35
    t["nose/nose-scale-horiz-decr"] = 0.05 if kid else 0.15
    t["head/head-round"] = 0.95 if kid else 0.9
    for side in "lr":  # no creases round the bigger eyes; relaxed, higher brows
        t[f"eyes/{side}-eye-bag-decr"] = 1.0
        t[f"eyes/{side}-eye-scale-incr"] = 1.2 if kid else 1.1
    t["eyebrows/eyebrows-trans-up"] = 0.45
    if not kid:  # a thin neck under a bigger head reads as a doll
        t.update({"neck/neck-scale-horiz-incr": 0.5, "neck/neck-scale-depth-incr": 0.4, "neck/neck-scale-vert-decr": 0.35})
    (here / "specs-toon" / path.name).write_text(json.dumps(s, indent=1), encoding="utf-8")
    print("toon", name)
