# Writes the 8 ep 57 v2 cast specs. Heights, head ratios, builds and colours are v1; every face has its own numbers.
import json, pathlib
here = pathlib.Path(__file__).parent; (here / 'specs').mkdir(exist_ok=True)
FACE = dict(headDeep=1.0, eyeLow=0.12, eyeGap=0.39, irisK=1.0, glintK=1.45, lashK=1.0, cheekK=1.1, cheekY=-0.46, cheekX=0.6,
            blush=1.1, noseY=-0.4, noseK=0.8, mouthY=-0.62, mouthK=0.95, limbK=1.08, earK=1.0)


def p(name, height, headRatio, build, aspect, head, skin, hair, eyes, top, bottom, lips, cheek, hand, nose=None, brow=None, extra=None, v2=None, **kw):
    colors = dict(skin=skin, noseSkin=nose or skin, hair=hair, brow=brow or hair, eyes=eyes, top=top, bottom=bottom, shoes=bottom, accent='#ffd23f', lips=lips, cheek=cheek, lash='#2b1a10')
    colors.update(extra or {})
    s = dict(name=name, label=name, height=height, headRatio=headRatio, build=build, hair='none', sleeves='long', **FACE)
    s['head'] = head
    s['headWide'] = round(aspect / max(head['W']), 4)     # aspect = head width / chin-to-crown height, seen from the front
    s.update(colors=colors, v2={**dict(kind=name, freckles=[], handChub=hand), **(v2 or {})}, eyeSize=1.0)
    s.update(kw)
    return s


cast = [
    # PIP: apple head, big round eyes, row of teeth
    p('pip', 1.00, 0.375, 1.00, 0.99, dict(W=[0.90, 1.08, 1.04, 0.97, 0.90], D=[0.98, 1.02, 1.0, 1.0, 0.97], top=1.0, bot=0.95),
      '#f6cfae', '#5a2f16', '#8a5a2b', '#e03a3c', '#f7f5ef', '#c8665c', '#f2867c', 1.5, nose='#eebf9c', extra=dict(hairL='#6e3c1e', hairD='#48240f'),
      eyeSize=1.15, eyeW=1.06, eyeH=0.95, eyeGap=0.41, eyeLow=0.12, irisK=1.0, glintK=1.5, lashK=1.0,
      browThick=0.030, browArch=0.07, browLift=1.40, browLen=0.80, browTilt=0.02,
      noseW=1.0, noseH=1.0, noseD=1.0, mouthK=1.05, restSmileL=0.16, restSmileR=0.16, restOpen=[0.0, 0.028], teeth='row', smileK=1.25, smileOpen=0.05,
      cheekK=1.15, blush=1.15, cheekY=-0.46, earK=1.0, squintK=0.45, wideK=1.2, browK=1.2),
    # TEO: bun head (wide, flat crown, jowls), small tall bean eyes set low and close, sticking-out ears
    p('teo', 0.90, 0.40, 1.14, 1.24, dict(W=[1.10, 1.14, 1.02, 0.92, 0.82], D=[1.02, 1.04, 1.0, 0.98, 0.95], top=0.90, bot=0.98),
      '#9a6240', '#2a160c', '#3a2010', '#f9dc7a', '#3f9e4a', '#a85a50', '#d46e62', 1.5, nose='#8c5636', belly=[1.08, 1.02], extra=dict(hairL='#3d2112', hairD='#1e0f08'),
      eyeSize=0.96, eyeW=1.04, eyeH=1.05, eyeGap=0.31, eyeLow=0.19, irisK=1.20, pupilK=1.22, glintK=1.6, lashK=0.7,
      browThick=0.034, browArch=0.03, browLift=1.55, browLen=0.55, browTilt=0.06,
      noseW=1.30, noseH=0.80, noseD=0.85, noseY=-0.44, mouthK=0.70, mouthY=-0.65, restSmileL=0.10, restSmileR=0.10, restOpen=[0.012, 0.045], teeth='none', smileK=1.1, smileOpen=0.06,
      cheekK=1.20, blush=1.30, cheekY=-0.52, cheekX=0.60, earK=1.35, earOut=14, squintK=0.55, wideK=1.35, browK=1.0),
    # AMA: tall egg head, almond eyes tilted up, straight level brows, beauty spot, gap tooth
    p('ama', 1.15, 0.35, 0.90, 0.86, dict(W=[0.78, 0.95, 1.01, 0.98, 0.90], D=[0.94, 0.99, 1.0, 1.0, 0.97], top=1.08, bot=1.06),
      '#c98f62', '#1c100a', '#4a2c18', '#13908c', '#5c4a78', '#b8655c', '#ee8a7c', 1.45, nose='#bd8156', extra=dict(hairL='#2c1a10', hairD='#120a05'),
      eyeSize=1.04, eyeW=1.11, eyeH=0.84, eyeTop=1.0, eyeBot=0.76, eyeTilt=0.16, eyeGap=0.39, eyeLow=0.08, irisK=0.96, glintK=1.3, lashK=1.05,
      browThick=0.028, browArch=0.035, browLift=1.46, browLen=0.95, browTilt=0.0,
      noseW=0.78, noseH=1.30, noseD=1.0, noseY=-0.36, mouthK=0.82, restSmileL=0.10, restSmileR=0.10, teeth='gap', smileK=1.0, smileOpen=0.08,
      cheekK=0.9, blush=0.6, mole=[0.46, -0.30, 0.030], earK=0.90, squintK=0.40, wideK=0.9, browK=0.8, shoulderK=0.95),
    # NICO: rounded square head, soft half-moon eyes, lopsided smile, bunny teeth, freckles
    p('nico', 1.08, 0.36, 0.96, 1.06, dict(W=[0.99, 1.07, 1.05, 1.05, 0.99], D=[0.96, 0.98, 0.97, 0.97, 0.96], top=0.98, bot=1.0),
      '#eebd96', '#8a4a1e', '#5f7d4e', '#58b4ee', '#35456e', '#c06a5e', '#ee8880', 1.45, nose='#e4b08a', brow='#6e3a18', extra=dict(hairL='#a05c28', hairD='#6e3814'),
      v2=dict(freckles=[[-0.20, -0.30, 0.045], [0.20, -0.30, 0.045], [-0.34, -0.35, 0.04], [0.34, -0.35, 0.04], [-0.14, -0.41, 0.036], [0.14, -0.41, 0.036], [-0.45, -0.27, 0.034], [0.45, -0.27, 0.034], [0.0, -0.29, 0.03]], freckleK=0.75),
      freckleDots=[[-0.30, -0.30, 0.020], [-0.42, -0.34, 0.017], [-0.53, -0.29, 0.018], [-0.22, -0.36, 0.015], [-0.40, -0.26, 0.015], [0.30, -0.30, 0.020], [0.42, -0.34, 0.017], [0.53, -0.29, 0.018], [0.22, -0.36, 0.015], [0.40, -0.26, 0.015]],
      eyeSize=1.0, eyeW=1.0, eyeH=1.02, eyeTop=0.68, eyeBot=1.0, eyeTilt=-0.03, eyeGap=0.39, eyeLow=0.10, irisK=0.95, glintK=1.35, lashK=1.2,
      browThick=0.020, browArch=0.03, browLift=1.55, browLen=0.85, browTilt=0.10,
      noseW=0.90, noseH=0.85, noseD=1.15, noseY=-0.38, mouthK=0.76, restSmileL=0.15, restSmileR=0.02, restOpen=[0.0, 0.030], teeth='two', smileK=1.0, smileOpen=0.04,
      cheekK=1.0, blush=0.9, earK=1.15, earOut=14, squintK=0.40, wideK=1.1, browK=1.1),
    # GRANNY ROSE: full-moon head, crescent smiling eyes, thin high brows, apple cheeks
    p('granny', 1.45, 0.27, 1.10, 1.17, dict(W=[0.98, 1.09, 1.07, 1.00, 0.92], D=[1.0, 1.02, 1.0, 1.0, 0.98], top=0.94, bot=0.90),
      '#f0c4a2', '#cfd2da', '#5a78a0', '#b9a0e0', '#7d4f78', '#c46a68', '#ee8a84', 1.2, nose='#e8b694', brow='#9a96a0', belly=[1.10, 1.05], hipRatio=0.31,
      eyeSize=0.98, eyeW=1.06, eyeH=0.82, eyeTop=1.0, eyeBot=0.45, eyeTilt=-0.08, eyeGap=0.40, eyeLow=0.06, irisK=0.95, glintK=1.3, lashK=1.0,
      browThick=0.017, browArch=0.10, browLift=1.70, browLen=0.90, browTilt=0.04,
      noseW=1.22, noseH=1.05, noseD=1.15, mouthK=1.14, lipThin=0.9, restSmileL=0.20, restSmileR=0.20, teeth='small', smileK=1.1, smileOpen=0.03,
      appleCheeks=0.55, appleY=-0.36, cheekK=1.2, blush=1.3, cheekY=-0.38, earK=1.05, squintK=0.50, wideK=1.0, browK=1.0, hipK=1.10, neckK=0.85),
    # MR ONO: long bean head, small drooping bead eyes, bushy brows, long nose, long ears, laugh lines
    p('ono', 1.50, 0.26, 0.86, 0.82, dict(W=[0.90, 0.98, 0.99, 0.99, 0.94], D=[0.98, 1.0, 1.0, 1.0, 0.98], top=1.10, bot=1.08),
      '#d9a577', '#c4c6cc', '#3b2a1e', '#2c4586', '#6d6a74', '#a8645a', '#d98272', 1.2, nose='#cc9468', brow='#c4c6cc', hipRatio=0.31, limbK=1.04,
      eyeSize=0.90, eyeW=0.80, eyeH=0.88, eyeBot=0.90, eyeTilt=-0.16, eyeGap=0.40, eyeLow=0.04, irisK=1.08, glintK=1.35, lashK=0.55,
      browThick=0.052, browArch=0.04, browLift=1.62, browLen=1.10, browTilt=0.05,
      noseW=0.95, noseH=1.62, noseD=1.28, noseY=-0.30, mouthK=0.95, mouthY=-0.64, lipThin=0.7, restSmileL=0.10, restSmileR=0.10, teeth='row', smileK=1.2, smileOpen=0.02,
      crinkle=1.0, rimR=0.20, cheekK=0.8, blush=0.7, earK=1.25, earLong=1.25, squintK=0.45, wideK=0.9, browK=1.15, shoulderK=0.90),
    # AUNTIE BEA: heart head, wide almond eyes with a little wing, bold arches, dimples, the widest smile
    p('bea', 1.60, 0.25, 0.90, 0.93, dict(W=[0.66, 0.88, 1.05, 1.03, 0.96], D=[0.94, 0.99, 1.0, 1.0, 0.98], top=1.04, bot=1.02),
      '#7e4c30', '#22120a', '#7a4820', '#f7d354', '#2d6e68', '#a8544e', '#bc5e54', 1.2, nose='#714228', hipRatio=0.32, limbK=1.04, extra=dict(hairL='#33190d', hairD='#180c06'),
      v2=dict(cheekbone=1),
      eyeSize=1.04, eyeW=1.20, eyeH=0.92, eyeTop=1.05, eyeBot=0.82, eyeTilt=0.07, eyeGap=0.43, eyeLow=0.10, irisK=1.0, glintK=1.5, lashK=1.45, lashWing=0.12,
      browThick=0.030, browArch=0.10, browLift=1.50, browLen=0.95, browTilt=0.02,
      noseW=1.48, noseH=0.95, noseD=0.95, mouthK=1.22, restSmileL=0.22, restSmileR=0.22, restOpen=[0.012, 0.055], teeth='row', smileK=1.2, smileOpen=0.08,
      dimples=[[-0.44, -0.58, 0.034], [0.44, -0.58, 0.034]], cheekK=0.9, blush=0.8, earK=0.95, squintK=0.45, wideK=1.15, browK=1.25, neckK=1.12),
    # SANTA: pear head (narrow temples, wide jowls), small twinkly eyes
    p('santa', 1.40, 0.29, 1.50, 0.97, dict(W=[1.14, 1.12, 1.0, 0.90, 0.82], D=[1.0, 1.02, 1.0, 0.98, 0.96], top=0.96, bot=1.02),
      '#f9d2ba', '#fbfbf6', '#3f78c4', '#d81f2c', '#d81f2c', '#b4534f', '#f28a8a', 1.15, nose='#f29a8c', brow='#e2e4ee', belly=[1.10, 1.12], hipRatio=0.27,
      eyeSize=0.94, eyeW=0.92, eyeH=0.92, eyeBot=0.72, eyeTilt=-0.04, eyeGap=0.34, eyeLow=0.06, irisK=0.95, glintK=1.7, lashK=0.6,
      noseY=-0.30, mouthY=-0.55, mouthK=0.85, restSmileL=0.14, restSmileR=0.14, teeth='row', smileK=1.1, smileOpen=0.06,
      appleCheeks=1.0, appleY=-0.31, cheekY=-0.46, earK=1.0, squintK=0.55, wideK=1.0, browK=1.0, limbK=0.84, santa=True),
]
# ---------------------------------------------------------------- v3 faces (user on v2: "the faces looks scary")
# v2 made each person unique through narrow, lidded, tilted eyes, a gap tooth, a mole, dimples and laugh lines: at 640x360 they
# read as half-shut, sly or glaring eyes, a fang and a blemish. v3 goes back to v1's eye (round, open, big iris with little
# white, no lid line) and keeps the people apart only through gentle things: eye size, iris colour, brows, head and cheeks, hair.
ROUND = dict(eyeW=1.0, eyeH=1.0, eyeTop=1.0, eyeBot=1.0, eyeTilt=0.0, lashWing=0.0, wideK=1.0, squintK=1.0, teeth='none',
             restOpen=[0.0, 0.0], mole=None, dimples=[], crinkle=0)
V3 = {
    'pip':    dict(eyeSize=1.12, irisK=1.10, lashK=1.0, eyes='#6a3f1e'),
    'teo':    dict(eyeSize=1.02, eyeGap=0.33, eyeLow=0.16, irisK=1.12, pupilK=1.08, lashK=0.8, browLen=0.70, browThick=0.030, browTilt=0.03, eyes='#3a2010'),
    'ama':    dict(eyeSize=1.08, eyeLow=0.10, irisK=1.10, lashK=1.0, browArch=0.06, eyes='#5a3420'),
    'nico':   dict(eyeSize=1.04, irisK=1.10, lashK=0.85, browTilt=0.03, restSmileL=0.14, restSmileR=0.10, eyes='#4f7a52'),
    'granny': dict(eyeSize=1.00, eyeLow=0.08, irisK=1.08, lashK=0.85, eyes='#4f6a92'),
    'ono':    dict(eyeSize=0.98, eyeLow=0.06, irisK=1.10, lashK=0.7, browThick=0.040, browArch=0.06, rimR=None, eyes='#3b2a1e'),   # round eyes need the normal rim
    'bea':    dict(eyeSize=1.04, eyeW=1.04, irisK=1.10, lashK=1.05, eyes='#6a3c1a'),
    'santa':  dict(eyeSize=0.96, irisK=1.08, lashK=0.6, eyes='#3f78c4'),
}
for s in cast:
    v = {**ROUND, **V3[s['name']]}
    s['colors']['eyes'] = v.pop('eyes')
    s.update(v)
    hd = s['head']    # softer head shapes: 65% of the v2 difference from a round head (still one shape per person)
    s['head'] = {**hd, 'W': [round(1 + 0.65 * (w - 1), 3) for w in hd['W']], 'D': [round(1 + 0.65 * (d - 1), 3) for d in hd['D']]}
    s['headWide'] = round(s['headWide'] * max(hd['W']) / max(s['head']['W']), 4)
    s['v2'] = {**s['v2'], 'freckleK': min(s['v2'].get('freckleK', 0.55), 0.45)}
# ---------------------------------------------------------------- ep 60 spring outfits (same faces, heads, builds, heights as ep 57 v4)
SPRING = {   # colours of the hidden base blobs follow the outer garment; short sleeves everywhere; bare legs where the outfit shows them
    'pip':    dict(top='#fbf7ee', bottom='#e03a3c', shoes='#f6c31c', sleeves='short', legs='shorts', legStart=0.08),
    'teo':    dict(top='#f9dc7a', bottom='#3f9e4a', shoes='#f5871f', sleeves='short', legs='shorts', legStart=0.08),
    'ama':    dict(top='#13908c', bottom='#b893e6', shoes='#f2867c', sleeves='short'),
    'nico':   dict(top='#5db4ee', bottom='#2c3f78', shoes='#f7f5ef', sleeves='short', legs='shorts', legStart=0.08),
    'granny': dict(top='#fbf1dc', bottom='#fbf1dc', shoes='#7d4f78', sleeves='short', legs='shorts', legStart=0.08),
    'bea':    dict(top='#f7d354', bottom='#f7d354', shoes='#2f9a58', sleeves='short'),
}
cast = [s for s in cast if s['name'] in SPRING]
for s in cast:
    sp = dict(SPRING[s['name']])
    for k in ('top', 'bottom', 'shoes'): s['colors'][k] = sp.pop(k)
    s.update(sp)
for s in cast:
    (here / 'specs' / (s['name'] + '.json')).write_text(json.dumps(s, indent=1), encoding='utf-8')
print(len(cast), 'specs')
