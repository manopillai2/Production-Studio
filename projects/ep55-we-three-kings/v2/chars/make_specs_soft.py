# Ep 55 v4 "soft faces" (user, 12 Dec 2026: faces too mature for a kids' show). Reads specs/, writes specs-soft/; the v2 cast is
# untouched. Run: python make_specs_soft.py   then: SPECS=specs-soft OUT_NAME=episode-55-cast-v3 bash run.sh all
import json, pathlib
here = pathlib.Path(__file__).parent
(here / "specs-soft").mkdir(exist_ok=True)

for path in sorted((here / "specs").glob("*.json")):
    s = json.loads(path.read_text(encoding="utf-8"))
    name, t = s["name"], s["targets"]
    kid = name in ("tobi", "lila")
    man = name in ("melchior", "caspar", "balthazar", "joseph")
    s["soft"] = dict(skin=0.6)
    s["eyelashes"] = []  # long lashes read grown-up; shortened ones broke up on the children
    both = lambda part, v: t.update({f"eyes/l-eye-{part}": v, f"eyes/r-eye-{part}": v})
    both("scale-incr", 1.45 if kid else 1.45)
    both("height2-incr", 0.6 if kid else 0.75)
    t["head/head-round"] = 0.8 if kid else 0.7
    t["head/head-age-decr"] = 1.0 if kid else (0.7 if name == "melchior" else 0.85)
    t["cheek/l-cheek-volume-incr"] = t["cheek/r-cheek-volume-incr"] = 0.3 if kid else 0.4
    t["nose/nose-scale-vert-decr"] = 0.2 if kid else 0.5
    t["nose/nose-scale-depth-decr"] = 0.15 if kid else 0.4
    t["nose/nose-point-up"] = 0.3 if kid else 0.35
    t["chin/chin-height-decr"] = 0.1 if kid else 0.35
    t["chin/chin-prominent-decr"] = 0.0 if kid else 0.25
    t["chin/chin-width-decr"] = 0.0 if kid else 0.15
    t["mouth/mouth-angles-up"] = 0.6 if not kid else 0.28
    if name == "lila":
        t["mouth/mouth-scale-horiz-incr"] = 0.25
        t["cheek/l-cheek-volume-incr"] = t["cheek/r-cheek-volume-incr"] = 0.12
        t["mouth/mouth-angles-up"] = 0.14
    s["stage"]["headRatio"] = round(s["stage"]["headRatio"] * 1.08, 3)
    s["eyes4"]["irisR"] = 200 if kid else 188
    s["blush"]["amount"] = {"tobi": 0.4, "lila": 0.42, "mary": 0.38}.get(name, 0.3)
    if name == "tobi":
        s["freckles"]["amount"] = 0.22
    # brows: light and thin, never a dark bar
    d = s["kings"]["dyes"]
    brow = {"caspar": "#57402e", "balthazar": "#33241a", "tobi": "#8a5a34", "lila": "#a87a50", "mary": "#6a4a32", "joseph": "#7a5434"}.get(name)
    if brow:
        d["eyebrows"] = brow
    (here / "specs-soft" / path.name).write_text(json.dumps(s, indent=1), encoding="utf-8")
    print("soft", name)
