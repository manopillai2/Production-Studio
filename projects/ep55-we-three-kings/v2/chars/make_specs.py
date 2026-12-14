# Writes the seven v2 specs (REALISM-PLAN section 3). Run: python make_specs.py   then: bash run.sh <name>|all
import json, pathlib
here = pathlib.Path(__file__).parent

def spec(name, seed, height, ratio, macro, eye, eyeh, iris, skin, tint, kid=False, extra_targets=None, blush=0.25, eyetint=None, **kw):
    g, age, weight, race = macro
    head = 0.5 if kid else 0.35
    cheek = 0.45 if kid else 0.3
    targets = {
        "head/head-round": head,
        "cheek/l-cheek-volume-incr": cheek, "cheek/r-cheek-volume-incr": cheek,
        "mouth/mouth-angles-up": 0.5,
        "nose/nose-point-up": 0.45 if kid else 0.3,
        "head/head-age-decr": 0.3,
        "eyes/l-eye-scale-incr": eye, "eyes/r-eye-scale-incr": eye,
        "eyes/l-eye-height2-incr": eyeh, "eyes/r-eye-height2-incr": eyeh,
    }
    targets.update(extra_targets or {})
    s = dict(name=name, seed=seed,
             eyes="high-poly/high-poly.mhclo", teeth="teeth_base/teeth_base.mhclo",
             eyelashes="eyelashes01/eyelashes01.mhclo", eyebrows="eyebrow012/eyebrow012.mhclo",
             macro=dict(gender=g, age=age, height=0.5, muscle=0.4, weight=weight, proportions=0.55, race=race),
             targets=targets, skin=f"{skin}/{skin}.mhmat",
             stage=dict(height=height, headRatio=ratio),
             eyes4=dict(colour=iris, irisR=195 if kid else 178, **({"tint": eyetint} if eyetint else {})),
             handCurl=0.6, kings=dict(who=name, **kw.pop("kings", {})))
    if tint:
        s["skinTint"] = tint
    s["blush"] = dict(colour="#d86a60", amount=blush, nose=False)
    s.update(kw)
    if name == "melchior":
        s["eyebrows"] = "eyebrow009/eyebrow009.mhclo"
    if name == "lila":
        s["targets"]["mouth/mouth-angles-up"] = 0.28
        s["targets"]["mouth/mouth-scale-horiz-incr"] = 0.25
        s["targets"]["cheek/l-cheek-volume-incr"] = s["targets"]["cheek/r-cheek-volume-incr"] = 0.3
    if name == "tobi":
        s["targets"]["mouth/mouth-angles-up"] = 0.35
    if kid:  # a thicker, slightly shorter neck: a thin one under a big head reads as a doll
        s["targets"].update({"neck/neck-scale-horiz-incr": 0.7, "neck/neck-scale-depth-incr": 0.6, "neck/neck-scale-vert-decr": 0.45})
    return s

def R(caucasian=0.0, asian=0.0, african=0.0):
    return dict(caucasian=caucasian, asian=asian, african=african)

dy = lambda brow: dict(dyes=dict(eyebrows=brow, eyelashes="#4a3228"))
cast = [
    spec("melchior", 3, 1.55, 0.17, (1, 0.80, 0.75, R(caucasian=1)), 0.70, 0.18, "deepblue", "middleage_caucasian_male", "#fdf0ea",
         extra_targets={"head/head-age-decr": 0.45}, blush=0.26, kings=dict(dyes=dict(eyebrows=["#eceae2", 0.85, 0.5], eyelashes="#6a4a3a"))),
    spec("caspar", 4, 1.68, 0.16, (1, 0.45, 0.35, R(asian=0.5, caucasian=0.5)), 0.65, 0.15, "brown", "young_asian_male", "#e2c0a8",
         kings=dy("#2a1a10")),
    spec("balthazar", 5, 1.62, 0.165, (1, 0.55, 0.65, R(african=1)), 0.65, 0.15, "brown", "young_african_male", None,
         kings=dy("#1e120b")),
    spec("tobi", 6, 1.00, 0.235, (1, 0.10, 0.35, R(caucasian=0.6, asian=0.4)), 1.25, 0.40, "brown", "young_caucasian_male", "#efd2bc", kid=True,
         blush=0.45, freckles=dict(count=40, colour="#b86a3c", amount=0.35, radius=0.0022), kings=dict(dyes=dict(eyebrows="#5c3418", eyelashes="#7a543e"))),
    spec("lila", 7, 0.92, 0.26, (0, 0.06, 0.35, R(caucasian=1)), 1.35, 0.45, "green", "young_caucasian_female", "#f7d5c0", kid=True,
         blush=0.65, kings=dict(dyes=dict(eyebrows="#86512a", eyelashes="#8a6450"))),
    spec("mary", 8, 1.50, 0.17, (0, 0.40, 0.40, R(caucasian=0.6, african=0.2, asian=0.2)), 0.80, 0.25, "brown", "young_caucasian_female", "#e8c6ac",
         blush=0.3, kings=dy("#38200f")),
    spec("joseph", 9, 1.64, 0.16, (1, 0.50, 0.45, R(caucasian=0.7, african=0.3)), 0.65, 0.15, "brown", "young_caucasian_male", "#e2c4b0",
         extra_targets={"eyebrows/eyebrows-trans-up": 0.15}, kings=dy("#46280f")),
]
(here / "specs").mkdir(exist_ok=True)
for s in cast:
    (here / "specs" / (s["name"] + ".json")).write_text(json.dumps(s, indent=1), encoding="utf-8")
print(len(cast), "specs")
