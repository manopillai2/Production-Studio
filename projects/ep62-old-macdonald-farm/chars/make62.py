# Writes the ep 62 specs: teo62 (ep 60 Teo + yellow rubber boots) and macdonald (new adult). Face numbers for Teo are the ep 60 ones.
import json, pathlib, copy
here = pathlib.Path(__file__).parent; (here / 'specs').mkdir(exist_ok=True)
ep60 = here.parent.parent / 'ep60-ringa-ringa-little-roses' / 'chars' / 'specs'
teo = json.load(open(ep60 / 'teo.json')); teo['name'] = teo['label'] = 'teo62'
teo['colors']['shoes'] = '#ffd21f'
json.dump(teo, open(here / 'specs' / 'teo62.json', 'w'), indent=1)

bea = json.load(open(ep60 / 'bea.json'))
m = copy.deepcopy(bea); m['name'] = m['label'] = 'macdonald'
m.update(height=1.60, headRatio=0.255, build=1.10, sleeves='short', belly=[1.22, 1.14], hipRatio=0.30, limbK=1.0, neckK=0.95,
         eyeSize=1.04, eyeW=1.0, eyeH=1.0, eyeGap=0.40, eyeLow=0.08, irisK=1.10, lashK=0.35, glintK=1.5,
         browThick=0.034, browArch=0.08, browLift=1.45, browLen=0.95, browTilt=0.04, browK=1.0,
         noseW=1.20, noseH=0.95, noseD=1.05, noseY=-0.38, mouthK=1.05, mouthY=-0.62, restSmileL=0.20, restSmileR=0.20,
         smileK=1.15, smileOpen=0.06, cheekK=1.35, blush=1.5, cheekY=-0.46, cheekX=0.62, appleCheeks=0.9, appleY=-0.40, earK=1.15)
m['head'] = dict(W=[0.97, 1.03, 1.04, 1.03, 0.97], D=[0.98, 1.0, 1.0, 1.0, 0.98], top=1.0, bot=1.02)
m['headWide'] = round(1.0 / 1.04, 4)
m['colors'].update(skin='#f2c3a0', noseSkin='#eea88a', hair='#f4f3ee', hairL='#ffffff', hairD='#d9d8d2', brow='#eeeeea', eyes='#7a9db8',
                   top='#fbf7ee', bottom='#2f5f9e', shoes='#2f8a4a', lips='#c4685e', cheek='#ee7f78')
m['v2'] = {'kind': 'macdonald', 'freckles': [], 'handChub': 1.25, 'freckleK': 0.0, 'cheekbone': 0}
m['legs'] = 'long'
json.dump(m, open(here / 'specs' / 'macdonald.json', 'w'), indent=1)
print('specs written')
