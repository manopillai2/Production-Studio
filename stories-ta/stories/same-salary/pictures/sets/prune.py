# Removes plan entries whose spoken anchor no longer exists in the cut script (and reuses of removed pictures). Backup: plan.v1-41min.mjs.bak
import json, re, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); SD = os.path.dirname(os.path.dirname(HERE))
bare = lambda t: re.sub(r'[^஀-௿0-9]', '', t).replace('ஃ', '')
takes = json.load(open(os.path.join(SD, 'script', 'v2', 'takes.json'), encoding='utf-8'))
src = open(os.path.join(HERE, 'plan.mjs'), encoding='utf-8').read().split('\n')
scene = None; at = 0; spoken = []; out = []; dropped = []; ids = {}
ent = re.compile(r"^\s*(s|card|k)\('([^']*)',\s*'([^']*)'")
for ln in src:
    m = re.match(r'^(\d+): \[', ln)
    if m:
        scene = int(m.group(1)); spoken = [bare(w) for l in takes[str(scene)] for w in l['text'].split() if bare(w)]; at = 0
    e = ent.match(ln) if scene else None
    if e:
        kind, anchor, name = e.groups()
        want = [bare(t) for t in anchor.split() if bare(t)]
        if want:
            hit = next((i for i in range(at, len(spoken) - len(want) + 1) if all(spoken[i + k].startswith(t) for k, t in enumerate(want))), None)
            if hit is None: dropped.append((scene, name, anchor)); continue
            at = hit + 1
        if kind == 'k':
            ref = name
            if ref not in ids: dropped.append((scene, name, anchor + ' (reuse of a removed picture)')); continue
        else:
            ids[f'{scene:02d}/{name}'] = 1
        if kind == 'k': pass
    out.append(ln)
open(os.path.join(HERE, 'plan.mjs'), 'w', encoding='utf-8').write('\n'.join(out))
print('dropped', len(dropped)); [print(d) for d in dropped[:5]]
