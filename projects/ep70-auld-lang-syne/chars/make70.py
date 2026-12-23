# Ep 70 cast specs (PLAN.md section 2). Base = the ep 65 specs (friendly face rules CAST-08); every person gets own size, build, skin, eyes, hair, clothes.
import json, pathlib
here = pathlib.Path(__file__).parent; (here / 'specs').mkdir(exist_ok=True)
E65 = here.parent.parent / 'ep65-o-holy-night/chars/specs'
load = lambda n: json.loads((E65 / (n + '.json')).read_text(encoding='utf-8'))
def spec(base, name, **kw):
    s = load(base); col = kw.pop('colors', {}); v2 = kw.pop('v2', {}); s.update(kw); s['name'] = s['label'] = name
    s['colors'].update(col); s['v2'] = {**s['v2'], 'kind': name, 'freckles': [], **v2}; return s
F = [[0.28, -0.30, 0.022], [0.37, -0.27, 0.020], [0.34, -0.36, 0.018], [-0.28, -0.30, 0.022], [-0.37, -0.27, 0.020], [-0.34, -0.36, 0.018]]
cast = [
    spec('tobi65', 'isla70', height=1.12, headRatio=0.345, build=0.90, headWide=1.05, eyeSize=1.10, eyeGap=0.385, irisK=1.12, cheekK=1.15, blush=1.3, browThick=0.022, browArch=0.10, noseK=0.72, mouthK=1.0,
         colors=dict(skin='#f6cdae', noseSkin='#efb99a', hair='#b8512a', hairL='#d06a3a', hairD='#98401f', brow='#a5502c', eyes='#4f9a5a', lips='#d8736c', cheek='#f2857c', lash='#5a2e1c', top='#4f7fd0', bottom='#4f7fd0', shoes='#d32f35'), v2=dict(freckles=F)),
    spec('kai65', 'rafi70', height=1.03, headRatio=0.36, build=1.06, headWide=1.12, eyeSize=1.08, eyeGap=0.40, irisK=1.08, browThick=0.034, browArch=0.05, noseK=0.92, mouthK=1.06,
         colors=dict(skin='#6b4028', noseSkin='#5f3722', hair='#17100c', hairL='#2a1c14', hairD='#0f0a07', brow='#17100c', eyes='#3a2010', lips='#96504a', cheek='#b8584e', lash='#140c08', top='#f3ead6', bottom='#d9a02c', shoes='#f4c22b')),
    spec('kai65', 'pip70', height=0.90, headRatio=0.39, build=1.14, headWide=1.15, eyeSize=1.16, eyeGap=0.40, irisK=1.15, browThick=0.022, browArch=0.08, noseK=0.70, mouthK=0.88, cheekK=1.25, blush=1.35,
         colors=dict(skin='#c98d5e', noseSkin='#bd7f52', hair='#1b1512', hairL='#33281f', hairD='#100c0a', brow='#241a14', eyes='#8a6a2c', lips='#bb6258', cheek='#e07a68', lash='#1b120c', top='#b99ad8', bottom='#a9adb5', shoes='#4f9d54')),
    spec('mama65', 'mae70', smileK=0.40, height=1.52, headRatio=0.27, build=1.14, headWide=1.14, eyeSize=1.0, eyeGap=0.395, irisK=1.06, browThick=0.018, browArch=0.09, noseK=0.95, mouthK=1.08, cheekK=1.25, blush=1.35, belly=[1.10, 1.06], hipRatio=0.31, restSmileL=0.16, restSmileR=0.16,
         colors=dict(skin='#f3cbaa', noseSkin='#ecb898', hair='#c9ccd3', hairL='#e2e4ea', hairD='#b0b4be', brow='#a7a5ac', eyes='#5f82a6', lips='#cb716c', cheek='#ef8c84', lash='#6a5a50', top='#8fae8b', bottom='#7a5a8c', shoes='#6a4327')),
    spec('mama65', 'fern70', smileK=0.52, height=1.62, headRatio=0.25, build=0.88, headWide=1.04, eyeSize=0.99, eyeGap=0.38, irisK=1.05, browThick=0.022, browArch=0.11, noseK=0.92, mouthK=1.10, hipRatio=0.32, restSmileL=0.14, restSmileR=0.14,
         colors=dict(skin='#6e432b', noseSkin='#623a24', hair='#ece9e2', hairL='#fbf9f4', hairD='#d6d2c8', brow='#cfcac0', eyes='#3b2213', lips='#a0544c', cheek='#bd6156', lash='#1e120c', top='#e8b02e', bottom='#1f7f80', shoes='#28345f')),
]
for s in cast: (here / 'specs' / (s['name'] + '.json')).write_text(json.dumps(s, indent=1), encoding='utf-8')
# lib63.py: helper functions copied out of the ep 63 outfits (source unchanged)
src = (here.parent.parent / 'ep63-baa-baa-black-sheep/chars/outfit63.py').read_text(encoding='utf-8').split('\n')
want = ['thigh_w', 'strip_under60', 'short_sleeve60', 'shoe60', 'boots62', 'thigh_w_back']; out = ['# lib63.py: helpers copied from ep 63 outfit63.py by make70.py (source unchanged)']
for n in want:
    i = next(k for k, l in enumerate(src) if l.startswith(f'def {n}(')); j = i + 1
    while j < len(src) and (src[j].startswith((' ', '\t')) or not src[j].strip()): j += 1
    out += src[i:j]
(here / 'lib63.py').write_text('\n'.join(out) + '\n', encoding='utf-8'); print(len(cast), 'specs,', len(out), 'helper lines')
