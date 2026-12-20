# Writes the ep 65 cast specs (specs/<name>.json). Identity numbers come from the approved specs (ep 56 v6, ep 55 v8); the face
# follows the ep 57 v3 friendly rules (round open eyes, big iris, no teeth / moles / lid lines); heights follow PLAN.md 2.6.
import json, pathlib
here = pathlib.Path(__file__).parent
(here / 'specs').mkdir(exist_ok=True)
P = here.parent.parent
E56 = P / 'ep56-joy-to-the-world/v6/chars/specs'
E55 = P / 'ep55-we-three-kings/chars/specs-cute'
load = lambda d, n: json.loads((d / (n + '.json')).read_text(encoding='utf-8'))

# cute pass: face keys shared by everyone (ep 57 v3 "friendly"). restSmile / smileK keep the mouth corners inside 0.15 head half-heights
FACE = dict(eyeW=1.0, eyeH=1.0, eyeTop=1.0, eyeBot=1.0, eyeTilt=0.0, lashWing=0.0, wideK=1.0, squintK=1.0, teeth='none',
            restOpen=[0.0, 0.0], restSmileL=0.08, restSmileR=0.08, smileK=0.74, smileOpen=0.0, irisK=1.10, glintK=1.5,
            lashK=0.8, browK=1.0)
KID = dict(cheekPuff=True)


def spec(base, name, **kw):
    s = json.loads(json.dumps(base))
    s.update(FACE)
    colors = kw.pop('colors', {})
    v2 = kw.pop('v2', {})
    s.update(kw)
    s['name'] = s['label'] = name
    s['colors'].update(colors)
    s['v2'] = {**s.get('v2', {}), 'kind': name, **v2}
    s['hair'] = 'none'            # the outfit builds the hair
    for k in ('outfit', 'legs'):  # the body blobs always have long legs: the outfits replace or keep them
        s.pop(k, None)
    s['sleeves'] = 'long'
    return s


mira, kai = load(E56, 'mira'), load(E56, 'kai')
cast = [
    # MAMA NIA (new): rounded soft face, warm dark-brown skin like her children, hazel-amber iris, soft full low-contrast brows
    spec(mira, 'mama65', height=1.58, headRatio=0.262, build=0.98, hipRatio=0.31, shoulderK=1.04, limbK=1.04, earK=1.0,
         headWide=1.12, eyeSize=1.07, eyeGap=0.38, eyeLow=0.11, irisK=1.11, lashK=0.9, browThick=0.032, browArch=0.07, browLift=1.46,
         noseK=0.78, noseY=-0.38, mouthK=1.02, cheekK=1.15, blush=1.15,
         colors=dict(skin='#80502f', noseSkin='#74462a', hair='#22120a', brow='#4a2a18', eyes='#9a6420', lips='#a8534c', cheek='#cc6a5c', hairL='#3a1d0e', hairD='#140a04'),
         v2=dict(handChub=1.2, freckles=[])),
    spec(mira, 'mira65', height=0.98, eyeSize=1.12, browThick=0.026, browArch=0.06, **KID),
    spec(kai, 'kai65', height=0.90, build=1.10, eyeSize=1.13, eyeGap=0.38, cheekK=1.18, blush=1.25, browThick=0.026, browArch=0.07,
         belly=[1.10, 1.06], **KID),
    spec(load(E55, 'tobi'), 'tobi65', height=1.0, build=0.98, eyeSize=1.11, browThick=0.026, browArch=0.07, **KID),
    spec(load(E55, 'melchior'), 'melchior65', height=1.55, eyeSize=1.04, browThick=0.034),
    spec(load(E55, 'caspar'), 'caspar65', height=1.68, eyeSize=1.03),
    spec(load(E55, 'balthazar'), 'balthazar65', height=1.62, eyeSize=1.03),
    spec(load(E56, 'mary'), 'mary65', height=1.55, eyeSize=1.07, hipRatio=0.31),
    spec(load(E56, 'joseph'), 'joseph65', height=1.72, eyeSize=1.0),
]
for s in cast:
    (here / 'specs' / (s['name'] + '.json')).write_text(json.dumps(s, indent=1), encoding='utf-8')
print(len(cast), 'specs')
