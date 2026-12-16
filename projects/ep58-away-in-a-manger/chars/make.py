# Writes the 2 ep 58 cast specs (Mary, Joseph). Identity (height, headRatio, build, skin, hair, eyes) from ep 56 v6; face = ep 57 v3 drawn face.
import json, pathlib
here = pathlib.Path(__file__).parent; (here / 'specs').mkdir(exist_ok=True)
FACE = dict(headDeep=1.0, eyeLow=0.12, eyeGap=0.39, irisK=1.0, glintK=1.45, lashK=1.0, cheekK=1.1, cheekY=-0.46, cheekX=0.6,
            blush=1.1, noseY=-0.4, noseK=0.8, mouthY=-0.62, mouthK=0.95, limbK=1.08, earK=1.0)
ROUND = dict(eyeW=1.0, eyeH=1.0, eyeTop=1.0, eyeBot=1.0, eyeTilt=0.0, lashWing=0.0, wideK=1.0, squintK=1.0, teeth='none', restOpen=[0.0, 0.0], mole=None, dimples=[], crinkle=0)

def person(name, height, headRatio, build, aspect, head, colors, v2, **kw):
    s = dict(name=name, label=name, height=height, headRatio=headRatio, build=build, hair='none', sleeves='long', **FACE)
    s.update(ROUND)
    s['head'] = {**head, 'W': [round(1 + 0.65 * (w - 1), 3) for w in head['W']], 'D': [round(1 + 0.65 * (d - 1), 3) for d in head['D']]}
    s['headWide'] = round(aspect / max(head['W']), 4) * max(head['W']) / max(s['head']['W'])
    s['headWide'] = round(s['headWide'], 4)
    base = dict(noseSkin=colors['skin'], brow=colors['hair'], shoes=colors['bottom'], accent='#ffd23f', lash='#2b1a10')
    s['colors'] = {**base, **colors}
    s['v2'] = {'kind': name, 'freckles': [], 'freckleK': 0.0, **v2}
    s['eyeSize'] = 1.0
    s.update(kw)
    return s

cast = [
    # MARY: soft oval face, round warm-brown eyes, gentle closed smile
    person('mary', 1.50, 0.255, 0.86, 0.96, dict(W=[0.86, 1.00, 1.04, 0.99, 0.90], D=[0.97, 1.0, 1.0, 1.0, 0.97], top=1.0, bot=0.98),
           dict(skin='#e3ab84', noseSkin='#d79a74', hair='#2e1b0e', brow='#2e1b0e', eyes='#6a3f1e', top='#6f8fb2', bottom='#f1e6cf', lips='#c25f5c', cheek='#ec8076'),
           dict(handChub=1.15), hipRatio=0.31, eyeSize=1.06, irisK=1.10, lashK=1.1, eyeLow=0.11,
           browThick=0.024, browArch=0.07, browLift=1.5, browLen=0.85, browTilt=0.03, noseW=0.92, noseH=0.95, noseD=0.95, mouthK=0.92,
           restSmileL=0.17, restSmileR=0.17, smileK=1.1, smileOpen=0.04, cheekK=1.1, blush=1.15, earK=1.0, browK=1.0, neckK=1.0),
    # JOSEPH: broad kind face, gentle round eyes, soft brows, short brown hair and beard
    person('joseph', 1.66, 0.245, 1.04, 1.02, dict(W=[0.96, 1.05, 1.06, 1.0, 0.94], D=[0.99, 1.01, 1.0, 1.0, 0.98], top=1.0, bot=1.0),
           dict(skin='#d29a70', noseSkin='#c48a62', hair='#4a2a14', brow='#4a2a14', eyes='#4a3020', top='#d8c196', bottom='#6b4a2c', lips='#b4635a', cheek='#e08070'),
           dict(handChub=1.28), hipRatio=0.31, eyeSize=1.0, irisK=1.10, lashK=0.8, eyeLow=0.10,
           browThick=0.032, browArch=0.05, browLift=1.52, browLen=0.9, browTilt=0.04, noseW=1.05, noseH=1.02, noseD=1.05, mouthK=0.95,
           restSmileL=0.13, restSmileR=0.13, smileK=1.05, smileOpen=0.04, cheekK=1.0, blush=0.9, earK=1.05, browK=1.0, neckK=1.0),
]
for s in cast: (here / 'specs' / (s['name'] + '.json')).write_text(json.dumps(s, indent=1), encoding='utf-8')
print(len(cast), 'specs')
