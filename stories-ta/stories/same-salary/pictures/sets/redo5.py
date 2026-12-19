# Redraw 16 Dec 2026 (author's review): close pictures of one person whose face had a beard / chin hair. Three candidates each; the best is chosen after looking.
import os, sys, json, time, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build as B

NOBODY = {(8, 'other-costs'), (4, 'wedding-feast')}
NIGHT = {(10, 'k-on-sofa'), (10, 'calls-pile'), (1, 'night-s-answers')}
FIX = {
 (4, 'wedding-feast'): ('C', 'A banana leaf laid on a low wooden table with a full South Indian wedding feast: rice, sambar, two vegetable curries, payasam in a small cup, papad and a sweet, seen from above at a slight angle. Only the food and the leaf: no people, no hands, no arms.'),
 (8, 'other-costs'): (None, 'A low wooden table in the large living room with a grocery bag with vegetables, a small electricity meter, a red petrol can, a milk packet and a baby toy bear. The room is completely empty of people.'),
 (12, 'y-asks'): ('S C', 'Close shot of {S} glancing sideways with a curious grin, plain pale cream background, nothing else, no vehicle.'),
 (12, 'k-recall'): ('K C', 'Close shot of {K} laughing and shaking his head, plain pale cream background, nothing else, no vehicle.'),
 (10, 'calls-pile'): (None, 'Night: close shot of {S} sitting at a wooden table looking at a glowing phone in front of him, serious and worried; behind him a dark living room with a big window. Nobody else, no screen showing a person.'),
 (10, 'k-on-sofa'): (None, 'Night: {K} sits hunched on the sofa with tired eyes and dark circles under them, his chin and cheeks clean and smooth. The television screen is plain dark glass. No writing anywhere.'),
}
IDS = {1: ['open-hero', 'night-s-answers'], 3: ['plan', 'water-plant'], 4: ['wedding-feast'], 6: ['y-hurt'], 7: ['list-shock'], 8: ['other-costs'], 10: ['k-on-sofa', 'calls-pile'],
       11: ['y-smile'], 12: ['y-asks', 'k-recall'], 14: ['glad']}

def extras(n, x):
    e = ' Clean smooth flat colours with soft even shading.'
    key = (n, x['id'])
    if key in NOBODY: return e + ' The picture contains no people at all.' + ' No logos, badges or lettering anywhere.'
    refs = set(x['refs'])
    if refs & {'S', 'Y', 'K'}: e += ' Every person named appears exactly once and nobody else appears.'
    if 'S' in refs: e += ' The man in the olive green shirt has ONLY a neat black moustache; his chin, jaw and cheeks are completely smooth, bare skin like a clean-shaven man. No goatee, no stubble, no beard.'
    if 'Y' in refs: e += ' The young man in the olive green T-shirt has only a thin moustache; his chin, jaw and cheeks are completely smooth, bare skin. No goatee, no stubble, no beard.'
    if 'K' in refs: e += ' The man in the light blue shirt is completely clean-shaven with no moustache.'
    if key in NIGHT: e += ' Soft cool blue evening light, simple smooth shading, a plain uncluttered wall with no pattern.'
    return e + ' No logos, badges or lettering anywhere.'

jobs = []
for n, ids in IDS.items():
    for i, x in enumerate(B.PLAN[n]):
        if x.get('id') in ids:
            x = dict(x); fx = FIX.get((n, x['id']))
            if fx:
                refs, d = fx
                if refs: x['refs'] = refs.split()
                x['d'] = d
            for off in (9100, 9200, 9300):
                jobs.append((n, {'name': x['id'], 'seed': n * 1000 + i + off, 'images': [B.REF[r] for r in x['refs']], 'prompt': B.prompt_for(x) + extras(n, x)}))
print(len(jobs), 'pictures to redraw', flush=True)
done = os.path.join(B.HERE, 'work', 'redo5-done.json')
finished = set(json.load(open(done))) if os.path.exists(done) else set()
todo = [(n, j) for n, j in jobs if f'{n}/{j["name"]}/{j["seed"]}' not in finished]
for n in sorted({n for n, _ in todo}):
    out = os.path.join(B.PICS, f'scene-{n:02d}', 'work'); mine = [j for m, j in todo if m == n]
    for a in range(0, len(mine), 6):
        part = mine[a:a + 6]
        while B.free_gpu() < 13000: print(time.strftime('%T'), 'waiting for the graphics card', flush=True); time.sleep(60)
        f = os.path.join(out, 'redo5-jobs.json'); json.dump({'jobs': part}, open(f, 'w', encoding='utf-8'), indent=1)
        r = subprocess.run(['node', os.path.join(B.REPO, 'tools', 'local-ai', 'refedit.mjs'), f, out])
        if r.returncode: print(time.strftime('%T'), 'batch failed', r.returncode, flush=True); sys.exit(1)
        finished |= {f'{n}/{j["name"]}/{j["seed"]}' for j in part}; json.dump(sorted(finished), open(done, 'w'))
    print(time.strftime('%T'), 'scene', n, 'redrawn', flush=True)
print('REDO5 DONE', flush=True)
