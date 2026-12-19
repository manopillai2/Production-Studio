# Writes the ep 63 people specs (face and body numbers = ep 60 / ep 57 cast, unchanged): teo63, ama63, nico63, granny63 and the hat-on head variants.
import json, pathlib
here = pathlib.Path(__file__).parent; (here / 'specs').mkdir(exist_ok=True)
ep60 = here.parent.parent / 'ep60-ringa-ringa-little-roses' / 'chars' / 'specs'
HAT = {'red': '#d8323c', 'blue': '#2f6fd0', 'yellow': '#f6c21c'}
def out(src, name, col=None, **extra):
    s = json.load(open(ep60 / (src + '.json'))); s['name'] = s['label'] = name
    if col: s['colors'].update(col)
    if src == 'nico': s['v2']['freckleK'] = 0.75
    s.update(extra); json.dump(s, open(here / 'specs' / (name + '.json'), 'w'), indent=1); print('spec', name)
TEO = {'skin': '#d29a68', 'noseSkin': '#c48858', 'hair': '#a8501e', 'brow': '#7a3512', 'hairL': '#c9692c', 'hairD': '#7a3512', 'cheek': '#e07b62'}
AMA = {'skin': '#7a4a2e', 'noseSkin': '#6e4128', 'hair': '#120a08', 'brow': '#120a08', 'hairL': '#2a1d2e', 'hairD': '#08050a', 'lips': '#8a4038', 'cheek': '#d8705a'}
NIC = {'skin': '#f6d4b8', 'noseSkin': '#efc7a8', 'hair': '#d4a24a', 'brow': '#a87a2c', 'hairL': '#e8bf6a', 'hairD': '#a87a2c'}
out('teo', 'teo63', TEO); out('teo', 'teo63_hat', TEO, hat='red')
out('ama', 'ama63', AMA); out('ama', 'ama63_hat', AMA, hat='blue')
out('nico', 'nico63', NIC); out('nico', 'nico63_hat', NIC, hat='blue')
out('granny', 'granny63')
