# Writes the 8 ep 57 cast specs (face values are the ep 56 v6 ones).
import json, pathlib
here = pathlib.Path(__file__).parent; (here / 'specs').mkdir(exist_ok=True)
FACE = dict(headWide=1.1, headDeep=1.0, eyeLow=0.12, eyeGap=0.39, irisK=1.08, glintK=1.45, lashK=1.25, cheekK=1.1, cheekY=-0.46, cheekX=0.6,
            blush=1.1, noseY=-0.4, noseK=0.8, mouthY=-0.62, mouthK=0.95, restSmile=0.12, limbK=1.08, earK=1.12)


def p(name, height, headRatio, build, skin, hair, eyes, top, bottom, lips, cheek, hand, nose=None, brow=None, extra=None, freckles=None, **kw):
    colors = dict(skin=skin, noseSkin=nose or skin, hair=hair, brow=brow or hair, eyes=eyes, top=top, bottom=bottom, shoes=bottom, accent='#ffd23f', lips=lips, cheek=cheek, lash='#2b1a10')
    colors.update(extra or {})
    s = dict(name=name, label=name, height=height, headRatio=headRatio, build=build, hair='none', sleeves='long', **FACE)
    s.update(colors=colors, v2=dict(kind=name, freckles=freckles or [], handChub=hand), eyeSize=1.06)
    s.update(kw)
    return s


cast = [
    p('pip', 1.00, 0.375, 1.00, '#f6cfae', '#5a2f16', '#3a2012', '#e03a3c', '#f7f5ef', '#c8665c', '#f2867c', 1.5, nose='#eebf9c', extra=dict(hairL='#6e3c1e', hairD='#48240f')),
    p('teo', 0.90, 0.40, 1.14, '#9a6240', '#2a160c', '#2b1608', '#f9dc7a', '#3f9e4a', '#a85a50', '#d46e62', 1.5, nose='#8c5636', belly=[1.08, 1.02], lashK=0.8, cheekK=1.2, extra=dict(hairL='#3d2112', hairD='#1e0f08')),
    p('ama', 1.15, 0.35, 0.90, '#c98f62', '#1c100a', '#2a160c', '#13908c', '#5c4a78', '#b8655c', '#ee8a7c', 1.45, nose='#bd8156', extra=dict(hairL='#2c1a10', hairD='#120a05')),
    p('nico', 1.08, 0.36, 0.96, '#eebd96', '#8a4a1e', '#3a2414', '#58b4ee', '#35456e', '#c06a5e', '#ee8880', 1.45, nose='#e4b08a', brow='#6e3a18', lashK=0.75, eyeSize=1.04, extra=dict(hairL='#a05c28', hairD='#6e3814')),
    p('granny', 1.45, 0.27, 1.10, '#f0c4a2', '#cfd2da', '#4a5a78', '#b9a0e0', '#7d4f78', '#c46a68', '#ee8a84', 1.2, nose='#e8b694', brow='#9a96a0', belly=[1.10, 1.05], hipRatio=0.31, eyeSize=1.0, lashK=0.9),
    p('ono', 1.50, 0.26, 0.86, '#d9a577', '#c4c6cc', '#33241a', '#2c4586', '#6d6a74', '#a8645a', '#d98272', 1.2, nose='#cc9468', brow='#8e9098', hipRatio=0.31, eyeSize=1.0, lashK=0.6, limbK=1.04),
    p('bea', 1.60, 0.25, 0.90, '#7e4c30', '#22120a', '#2a1509', '#f7d354', '#2d6e68', '#a8544e', '#bc5e54', 1.2, nose='#714228', hipRatio=0.32, eyeSize=1.0, limbK=1.04, extra=dict(hairL='#33190d', hairD='#180c06')),
    p('santa', 1.40, 0.29, 1.50, '#f9d2ba', '#fbfbf6', '#3f78c4', '#d81f2c', '#d81f2c', '#b4534f', '#f28a8a', 1.15, nose='#f29a8c', brow='#e2e4ee', belly=[1.10, 1.12], hipRatio=0.27, eyeSize=0.90, eyeGap=0.34, eyeLow=0.06, noseY=-0.30, mouthY=-0.55, lashK=0.6, limbK=0.84, santa=True),
]
for s in cast:
    (here / 'specs' / (s['name'] + '.json')).write_text(json.dumps(s, indent=1), encoding='utf-8')
print(len(cast), 'specs')
