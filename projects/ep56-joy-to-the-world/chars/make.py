# Writes the ep 56 cast specs and adds two accessories (veil, knit) to this project's copy of the builder.
import json, pathlib
here = pathlib.Path(__file__).parent
b = (here / 'build_cartoon.py').read_text(encoding='utf-8')
if "'veil'" not in b:
    mark = "# ---------------------------------------------------------------- ep 45 extensions"
    add = """if 'veil' in acc:   # ep 56: a soft headscarf that falls to the shoulders
    vm = mat('veil', COL.get('veil', '#a9cdf5'), 0.85)
    hair_cap('veil', vm, 0.60, -0.55, -0.75, puff=1.17)
    drape = blob('veilback', vm, [('e', (0, head_c[1] - hy * 0.72, head_c[2] - hz * 0.55), (hx * 1.10, hy * 0.86, hz * 0.46))], V)
    skin(drape, ['Head', 'Neck', 'Spine2'], power=4)
if 'knit' in acc:   # ep 56: a knit hat with a white pompom
    km = mat('knit', COL.get('knit', '#6c9bea'), 0.95)
    hair_cap('knit', km, 0.66, 0.30, 0.05, puff=1.15)
    ball('pompom', mat('pom', '#ffffff', 0.98), (0, head_c[1] + hy * 1.24, head_c[2]), (hx * 0.24, hy * 0.20, hz * 0.24))

"""
    (here / 'build_cartoon.py').write_text(b.replace(mark, add + mark), encoding='utf-8')
def p(name, height, headRatio, build, hair, skin, haircol, eyes, top, bottom, shoes, accent, lips, cheek, **kw):
    colors = dict(skin=skin, noseSkin=kw.pop('nose', skin), hair=haircol, brow=haircol, eyes=eyes, top=top, bottom=bottom, shoes=shoes, accent=accent, lips=lips, cheek=cheek)
    colors.update(kw.pop('extra', {}))
    s = dict(name=name, label=name, height=height, headRatio=headRatio, build=build, hair=hair, sleeves='long', eyeSize=kw.pop('eyeSize', 1.15), colors=colors)
    s.update(kw); return s
cast = [
  p('mira', 0.98, 0.45, 1.10, 'curly', '#7a4a2c', '#241208', '#2b1608', '#ffd23f', '#f7f4ee', '#d4202f', '#ffd23f', '#a0524a', '#c4625a', nose='#6e4128', accessories=['bow'], bowX=0.55, bowLift=0.10, bowScale=1.45, eyeSize=1.22, xmas=dict(scarf='#1f9e94', hem=True, cuffs=True, trimColour='#ffe27a')),
  p('kai', 0.90, 0.47, 1.22, 'short', '#8a5634', '#2a160c', '#2b1608', '#4fae5a', '#2b3f7a', '#f2b90f', '#d4202f', '#a85a50', '#cc6a60', nose='#7c4a2c', accessories=['cap'], eyeSize=1.24, xmas=dict(hem=True, trimColour='#3a8f46', buttons='#ffe27a')),
  p('anaya', 1.02, 0.43, 0.94, 'ponytail', '#c98f62', '#1c100a', '#2a160c', '#ff7a66', '#1f9e94', '#f3ead8', '#f7e7c6', '#b8655c', '#ee8a7c', nose='#bd8156', outfit='dress', xmas=dict(scarf='#f6efdc', hem=True, trimColour='#1f9e94')),
  p('ren', 1.10, 0.40, 0.90, 'bobfringe', '#f1c9a4', '#141014', '#241812', '#2b3f7a', '#7d8794', '#f7f7f2', '#7d8794', '#c8756c', '#f59a8c', nose='#e6ba94', accessories=['glasses'], fringe=0.52, eyeSize=1.05, xmas=dict(hem=True, trimColour='#22325f', collar=True)),
  p('lumi', 0.84, 0.49, 1.24, 'pigtails', '#fbe0d0', '#f3dc9a', '#3f78b8', '#f6efdc', '#ff9fc2', '#c46a8a', '#ffd23f', '#dd8a80', '#ff9d9d', nose='#f4c4b2', accessories=['knit'], eyeSize=1.26, extra=dict(knit='#6c9bea'), xmas=dict(scarf='#ff86b9', hem=True, trimColour='#ffffff')),
  p('mary', 1.55, 0.27, 0.92, 'long', '#d8a27a', '#3a2214', '#3a2214', '#4f7fd0', '#f7f7f2', '#a9805a', '#f7f7f2', '#b8655c', '#e8917f', nose='#cc946c', outfit='dress', accessories=['veil'], eyeSize=1.0, extra=dict(veil='#b9d8fb'), xmas=dict(cuffs=True, collar=True, hem=True, trimColour='#f7f7f2')),
  p('joseph', 1.72, 0.25, 1.12, 'short', '#b97f55', '#3a2214', '#2a160c', '#d9c49a', '#d9c49a', '#6a4630', '#6f8a3f', '#9a5a4a', '#cc7a68', nose='#ad744c', outfit='dress', eyeSize=0.95, xmas=dict(scarf='#6f8a3f', hem=True, trimColour='#6f8a3f')),
]
pip = json.loads((here.parent.parent / 'ep52-jolly-old-saint-nicholas/chars/specs/puppy.json').read_text(encoding='utf-8'))
pip.update(name='pip', label='Pip', height=0.46)
pip['colors'].update(skin='#f4e6cc', top='#f4e6cc', bottom='#f4e6cc', tail='#f4e6cc', ears='#d9b98a', brow='#b89468', muzzle='#fffaf0', shoes='#fffaf0')
for s in cast + [pip]:
    (here / 'specs' / (s['name'] + '.json')).write_text(json.dumps(s), encoding='utf-8')
print(len(cast) + 1, 'specs')
