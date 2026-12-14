# Writes the seven ep 55 specs. Run: python make.py   then: bash run.sh <name>|all
import json, pathlib
here = pathlib.Path(__file__).parent
CUTE = dict(headWide=1.10, headDeep=1.0, eyeLow=0.12, eyeGap=0.39, irisK=1.12, glintK=1.45, lashK=1.6, cheekK=1.2, cheekY=-0.46, cheekX=0.60, blush=1.35, noseY=-0.40, noseK=0.8, mouthY=-0.62, mouthK=0.95, restSmile=0.12, limbK=1.08, earK=1.12)
def p(name, height, headRatio, build, hair, skin, haircol, eyes, lips, cheek, nose, base, hand, **kw):
    colors = dict(skin=skin, noseSkin=nose, hair=haircol, brow=kw.pop('brow', haircol), eyes=eyes, top=base, bottom=base, shoes=base, accent='#ffd23f', lips=lips, cheek=cheek, lash=kw.pop('lash', '#2b1a10'))
    s = dict(name=name, label=name.capitalize(), height=height, headRatio=headRatio, build=build, hair=hair, sleeves='long', **CUTE)
    s['colors'] = colors; s['v2'] = dict(kind=name, freckles=kw.pop('freckles', []), handChub=hand); s.update(kw); return s
freck = [[0.30, -0.30, 0.03], [0.40, -0.26, 0.025], [0.36, -0.36, 0.025], [-0.30, -0.30, 0.03], [-0.40, -0.26, 0.025], [-0.36, -0.36, 0.025]]
cast = [
  p('melchior', 1.55, 0.30, 1.28, 'curly', '#f3c7a6', '#f7f6f2', '#2f5f9a', '#c8665c', '#f07f78', '#eeab92', '#d2232f', 1.35, brow='#e9e6e0', lash='#6a4a3a', hipRatio=0.29, belly=[1.16, 1.18], eyeSize=1.12, cheekK=1.35),
  p('caspar', 1.68, 0.27, 0.84, 'short', '#c98f64', '#1d130e', '#3a2414', '#b4584f', '#e27b6a', '#bd8058', '#0f9a96', 1.20, hipRatio=0.33, eyeSize=1.12),
  p('balthazar', 1.62, 0.28, 1.14, 'short', '#7a4a30', '#17100c', '#2b1608', '#8e4a44', '#a8503f', '#6c3e27', '#7a2a78', 1.30, lash='#120a06', hipRatio=0.31, eyeSize=1.12),
  p('tobi', 1.00, 0.43, 1.06, 'curly', '#e9b48c', '#5a3119', '#5a3618', '#c8665c', '#ee7f72', '#e0a07c', '#f2ad12', 1.50, legs='shorts', eyeSize=1.24, freckles=freck),
  p('lila', 0.92, 0.45, 1.00, 'pigtails', '#f8d3bd', '#8a4f22', '#3f7a4a', '#d4706c', '#ff8a92', '#f0b8a4', '#55b4ee', 1.50, outfit='dress', eyeSize=1.30),
  p('mary', 1.50, 0.28, 0.86, 'long', '#e3ab84', '#33200f', '#4a2a14', '#c25f5c', '#ec8076', '#d79a74', '#fbf8f1', 1.15, hipRatio=0.31, eyeSize=1.16),
  p('joseph', 1.64, 0.27, 1.04, 'short', '#d29a70', '#5b3318', '#4a3020', '#b4635a', '#e08070', '#c48a62', '#d9bd8a', 1.28, hipRatio=0.31, eyeSize=1.06),
]
(here / 'specs').mkdir(exist_ok=True)
for s in cast: (here / 'specs' / (s['name'] + '.json')).write_text(json.dumps(s, indent=1), encoding='utf-8')
print(len(cast), 'specs')
