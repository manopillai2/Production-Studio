# sets the v6 cute knobs in specs/*.json (idempotent; headRatio/eyeSize are absolute v6 values)
import json
COMMON = dict(headWide=1.12, headDeep=1.0, eyeLow=0.14, eyeGap=0.40, irisK=1.10, glintK=1.45, lashK=1.6, cheekK=1.25, cheekY=-0.50, cheekX=0.60,
              blush=1.5, noseY=-0.42, noseK=0.8, mouthY=-0.64, mouthK=0.85, restSmile=0.10, limbK=1.1, earK=1.15)
KIDS = {'posy': (0.47, 1.28), 'susy': (0.44, 1.24), 'nelly': (0.42, 1.16), 'johnny': (0.40, 1.14)}
for n, (hr, es) in KIDS.items():
    d = json.load(open(f'specs/{n}.json')); d.update(COMMON); d['headRatio'] = hr; d['eyeSize'] = es; d['v2']['handChub'] = 1.45
    json.dump(d, open(f'specs/{n}.json', 'w'), indent=1)
# folk
OLDMEN = dict(COMMON, eyeLow=0.07, eyeGap=0.38, noseY=-0.33, mouthY=-0.56, cheekY=-0.44, cheekK=1.15, limbK=1.08, irisK=1.05)
FOLK = {'mrbun': (0.36, 1.0, OLDMEN), 'tom': (0.36, 0.98, OLDMEN), 'pip': (0.38, 1.22, COMMON), 'rose': (0.38, 1.22, COMMON),
        'baby': (0.52, 1.30, dict(COMMON, eyeLow=0.16, cheekK=1.4, cheekY=-0.54, mouthY=-0.66, noseK=0.7))}
for n, (hr, es, cm) in FOLK.items():
    d = json.load(open(f'specs/{n}.json')); d.update(cm); d['headRatio'] = hr; d['eyeSize'] = es; d['v2']['handChub'] = 1.45
    json.dump(d, open(f'specs/{n}.json', 'w'), indent=1)
# santa
d = json.load(open('specs/santa.json'))
d.update(headRatio=0.35, headWide=1.10, eyeSize=1.18, eyeLow=0.08, irisK=1.1, glintK=1.5, lashK=1.3, cheekK=1.3, cheekY=-0.37, cheekX=0.58, restSmile=0.09, mouthK=1.1, beardFwd=0.06)
d['colors'].update(noseSkin='#ee6a62', cheek='#f27878')
json.dump(d, open('specs/santa.json', 'w'), indent=1)
