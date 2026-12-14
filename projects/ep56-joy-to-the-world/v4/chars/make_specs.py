# Writes the ep 56 v2 cast specs ("level 5 of 10" realism: natural proportions, real skin, hair and cloth, still friendly for small children).
import json, pathlib
here = pathlib.Path(__file__).parent
SK = lambda n: f'{n}/{n}.mhmat'
def base(name, gender, age, height, weight, race, skin, stage, head, eye, seed, **kw):
    child = age < 0.3
    targets = {'head/head-round': 0.5 if child else 0.2, 'cheek/l-cheek-volume-incr': 0.4 if child else 0.15, 'cheek/r-cheek-volume-incr': 0.4 if child else 0.15,
               'eyes/l-eye-scale-incr': 0.8 if child else 0.45, 'eyes/r-eye-scale-incr': 0.8 if child else 0.45, 'mouth/mouth-angles-up': 0.45,
               'nose/nose-point-up': 0.25 if child else 0.1}
    targets.update(kw.pop('targets', {}))
    s = dict(name=name, seed=seed, fingers=True, eyes='high-poly/high-poly.mhclo', teeth='teeth_base/teeth_base.mhclo',
             eyebrows=kw.pop('brow', 'eyebrow001') , eyelashes='eyelashes01/eyelashes01.mhclo',
             macro=dict(gender=gender, age=age, height=height, muscle=0.35, weight=weight, proportions=0.6 if child else 0.55, race=race),
             targets=targets, skin=SK(skin), stage=dict(height=stage, headScale=head), eyes4=dict(colour=eye, irisR=152), handCurl=0.7,
             blush=dict(colour='#e8766a' if race.get('african', 0) > 0.6 else '#ff918c', amount=0.22 if child else 0.14))
    s['eyebrows'] = f"{s['eyebrows']}/{s['eyebrows']}.mhclo"
    hair = kw.pop('hair', None)
    if hair: s['hair'] = f'{hair}/{hair}.mhclo'
    s.update(kw); return s
def R(c=0.0, a=0.0, f=0.0): return dict(caucasian=c, asian=a, african=f)
def cloth(colour, kind='knit', **kw): return dict(colour=colour, kind=kind, sheen=kw.pop('sheen', 0.35), **kw)
def shoes(colour, **kw): return dict(colour=colour, kind='leather', rough=0.45, sheen=0, **kw)

cast = [
 base('mira', 0.0, 0.09, 0.62, 0.48, R(0.02, 0.0, 0.98), 'young_african_female', 1.00, 1.12, 'brown', 21,
      scarf=dict(colour='#1f9e94', r=0.014),
      w4=dict(coat=cloth('#F2B820', 'weave', thick=0.012, smooth=24, skirt=dict(drop=0.55, flare=0.045), buttons=dict(colour='#7a5418', rough=0.4, count=4, gap=0.055),
                         collar=dict(colour='#FFE08A', kind='knit'), cuff=dict(colour='#FFE08A', kind='knit')),
              tights=cloth('#F4F1EA', sheen=0.2), shoes=shoes('#B81E28', up=0.035, thick=0.013, soleGrow=0.01),
              curls=dict(colour='#1d100b', rough=0.62, sheen=0.25, sheenColour='#6a4a3a', off=0.03, r=0.0095, count=620, hairline=0.046, voxel=0.0032, fluff=0.0014, sideLow=0.02, napeLow=0.05, kind='curl'),
              dyes=dict(eyebrows='#1c1009'), accessories=dict(flower=dict(side=1, petal=dict(colour='#FFD23F', sheen=0.3, rough=0.7), centre=dict(colour='#F08C2E', rough=0.6, sheen=0))))),
 base('kai', 1.0, 0.075, 0.6, 0.55, R(0.25, 0.05, 0.7), 'young_african_male', 0.92, 1.14, 'brown', 33, hair='short02',
      targets={'head/head-round': 0.7},
      w4=dict(top=cloth('#3E8E4E', thick=0.009, smooth=18, lo=0.0, cuff=dict(colour='#2f6f3c', kind='knit'), collar=dict(colour='#2f6f3c', kind='knit')),
              legs=cloth('#2B3F7A', 'weave', thick=0.0105, loose=0.008, overBoot=0.02, turnup=dict(colour='#4a62a8', kind='weave')),
              boots=shoes('#C58B2E', bootTop=0.45, thick=0.013, soleGrow=0.012),
              hat=dict(colour='#C8252F', kind='weave', brim=0.047, crown=0.024, sheen=0.2, trim=dict(colour='#8f1a22', kind='weave')),
              dyes=dict(hair='#1a0e08', eyebrows='#1c1009'))),
 base('ren', 1.0, 0.12, 0.68, 0.32, R(0.02, 0.98, 0.0), 'young_asian_male', 1.14, 1.08, 'brownlight', 41, hair='bob01', hairClear=0.034,
      glasses=dict(colour='#2b3f7a', r=0.022),
      w4=dict(coat=cloth('#2C3E72', 'weave', thick=0.012, smooth=24, skirt=dict(drop=0.35, flare=0.02), buttons=dict(colour='#d9d4c8', rough=0.4, count=4, gap=0.06),
                         collar=dict(colour='#F4F4EF', kind='weave')),
              legs=cloth('#6E7682', 'weave', thick=0.0105, loose=0.008, overBoot=0.02),
              shoes=shoes('#3a3330', up=0.035, thick=0.013, soleGrow=0.012),
              dyes=dict(hair='#141014', eyebrows='#171114'))),
 base('anaya', 0.0, 0.105, 0.65, 0.36, R(0.45, 0.3, 0.25), 'young_caucasian_female', 1.05, 1.09, 'brown', 13, hair='ponytail01', skinTint='#dbb596',
      scarf=dict(colour='#F2E6CE', r=0.012),
      w4=dict(dress=cloth('#E2634F', 'weave', thick=0.011, drop=0.95, flare=0.065, trim=dict(colour='#1F9E94', kind='knit', sheen=0.3), belt=dict(colour='#1F9E94', kind='weave')),
              tights=cloth('#EFE4CC', sheen=0.2), shoes=shoes('#6b3f22', up=0.032, thick=0.013, soleGrow=0.01, strap=dict(colour='#6b3f22', rough=0.4, sheen=0)),
              dyes=dict(hair='#1c100a', eyebrows='#1c100a'), accessories=dict(scrunchie=dict(colour='#1F9E94', kind='weave')))),
 base('lumi', 0.0, 0.05, 0.62, 0.52, R(1.0), 'young_caucasian_female', 0.86, 1.16, 'blue', 9, skinTint='#f7d3c0',
      targets={'head/head-round': 0.8, 'legs/upperlegs-height-decr': 0.3, 'legs/lowerlegs-height-decr': 0.3},
      scarf=dict(colour='#E2508F', r=0.013),
      w4=dict(coat=cloth('#F08CB4', 'knit', thick=0.011, smooth=24, skirt=dict(drop=0.45, flare=0.035), buttons=dict(colour='#fbfaf5', rough=0.4, count=3, gap=0.055),
                         cuff=dict(colour='#ffffff', kind='knit'), collar=dict(colour='#ffffff', kind='knit')),
              tights=cloth('#C46A8A', sheen=0.2), boots=shoes('#E9B93C', bootTop=0.42, thick=0.012, soleGrow=0.01),
              hat=dict(colour='#5F8FE0', kind='knit', sheen=0.45, brim=0.046, crown=0.03, trim=dict(colour='#8fb2ee', kind='knit', sheen=0.5), pom=dict(colour='#FFFFFF', kind='knit', r=0.034)),
              curls=dict(colour='#E2BE6E', rough=0.75, sheen=0.2, sheenColour='#fff0c0', off=0.012, r=0.0085, count=420, hairline=0.04, voxel=0.003, fluff=0.0018, sideLow=0.0, napeLow=0.04, zmax=0.045, kind='curl'),
              dyes=dict(eyebrows='#C99A4A'))),
 base('mary', 0.0, 0.5, 0.55, 0.42, R(0.75, 0.2, 0.05), 'young_caucasian_female', 1.58, 1.04, 'brown', 51, hair='short01', skinTint='#e6bc9c',
      veil=dict(colour='#A9CBF2'),
      w4=dict(dress=cloth('#4A74C4', 'weave', thick=0.012, drop=1.82, flare=0.085, folds=0.05, trim=dict(colour='#F4F1EA', kind='weave', sheen=0.3), belt=dict(colour='#E9DFC8', kind='weave')),
              shoes=shoes('#8a6038', up=0.032, thick=0.012, soleGrow=0.01), dyes=dict(hair='#3a2214', eyebrows='#2f1c10'))),
 base('joseph', 1.0, 0.55, 0.62, 0.5, R(0.6, 0.15, 0.25), 'young_caucasian_male', 1.74, 1.03, 'brown', 61, hair='short04', skinTint='#dfbaa0', brow='eyebrow003',
      beard=dict(soft=False, length=0.018, count=2200, colours=['#3a2416', '#4a2e1c', '#2e1c11']),
      scarf=dict(colour='#6F8A3F', grow=0.022, r=0.015),
      w4=dict(dress=cloth('#C9B083', 'weave', thick=0.013, drop=1.6, flare=0.05, folds=0.04, trim=dict(colour='#8a6a42', kind='weave', sheen=0.2), belt=dict(colour='#5a3c26', kind='leather', sheen=0)),
              boots=shoes('#5C3A21', bootTop=0.45, thick=0.013, soleGrow=0.012), dyes=dict(hair='#2a190e', eyebrows='#2a190e'))),
 base('baby', 0.5, 0.0, 0.5, 0.65, R(0.6, 0.2, 0.2), 'young_caucasian_male', 0.56, 1.05, 'brown', 71, skinTint='#e8bda0',
      targets={'head/head-round': 0.9, 'cheek/l-cheek-volume-incr': 0.8, 'cheek/r-cheek-volume-incr': 0.8}),
]
# v4 (user: "suttle down the maturity in everyone face and improve the expression as these are for kids")
for s in cast:
    n = s['name']; grown = n in ('mary', 'joseph'); baby = n == 'baby'
    k = 0.6 if grown else 1.0
    t = s['targets']
    soft = {'head/head-round': 0.85, 'head/head-age-decr': 0.7, 'cheek/l-cheek-volume-incr': 0.4, 'cheek/r-cheek-volume-incr': 0.4,
            'chin/chin-height-decr': 0.55, 'chin/chin-prominent-decr': 0.45, 'chin/chin-width-decr': 0.2,
            'nose/nose-scale-vert-decr': 0.5, 'nose/nose-scale-horiz-decr': 0.25, 'nose/nose-scale-depth-decr': 0.3, 'nose/nose-point-up': 0.45,
            'forehead/forehead-scale-vert-incr': 0.35, 'mouth/mouth-angles-up': 0.6, 'mouth/mouth-scale-horiz-incr': 0.18}
    for key, v in soft.items():
        t[key] = max(t.get(key, 0.0), round(v * k, 3))
    for side in ('l', 'r'):   # full cheeks read as pouches around a small mouth
        t[f'cheek/{side}-cheek-volume-incr'] = 0.14 if not grown else 0.2
    t['mouth/mouth-angles-up'] = 0.6
    if not baby:
        s['stage']['headScale'] = round(s['stage']['headScale'] * (1.07 if grown else 1.11), 3)
        s['toon'] = dict(eyes=1.08 if grown else 1.17)
        s['eyes4'] = dict(s['eyes4'], irisR=168 if grown else 180)
    s['skinSoft'] = 0.5 if grown else 0.75
    s['blush'] = dict(colour=s['blush']['colour'], amount=0.18 if grown else 0.3)
    if not baby: s['browSoft'] = [0.55, 0.006 if not grown else 0.004]
    if n in ('kai', 'ren', 'joseph'): s['eyelashes'] = []
    brown = dict(mira='#4a3120', kai='#4a3120', ren='#3a2c28', anaya='#4a2e1e', mary='#6a4428', joseph='#5a3a24')
    if n in brown: s['w4'].setdefault('dyes', {})['eyebrows'] = brown[n]
    if n == 'kai': s['skin'] = SK('young_african_female')      # the male skin maps carry a beard shadow
    if n == 'ren': s['skin'] = SK('young_asian_female')
    if n == 'joseph': s['beard'].update(length=0.012, count=1700, colours=['#5a3a24', '#6b472c', '#4a2f1e'])
for s in cast:
    old = json.loads((here.parents[1] / 'v2' / 'chars' / 'specs' / (s['name'] + '.json')).read_text(encoding='utf-8'))
    for key in ('w4', 'scarf', 'veil', 'glasses', 'hairClear'):   # the v2 clothing fixes live in its JSON
        if key in old:
            if key == 'w4': old[key].setdefault('dyes', {}).update(s.get('w4', {}).get('dyes', {}))
            s[key] = old[key]
    (here / 'specs' / (s['name'] + '.json')).write_text(json.dumps(s, indent=1), encoding='utf-8')
print(len(cast), 'specs')
