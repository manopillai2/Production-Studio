# Second redraw (15 Dec 2026): the first redo's blanket "olive shirt, no beard" line put olive men into empty places and did not remove beards.
# Now the prompt only mentions the people who are really in the picture, and describes the face positively.
import os, sys, json, time, subprocess, ast, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build as B

src = open(os.path.join(B.HERE, 'redo.py'), encoding='utf-8').read()
FIX1 = ast.literal_eval(re.search(r'FIX = (\{.*?\n\})', src, re.S).group(1))

REDO2 = {
 3: ['y-jokes'], 7: ['see-k'], 12: ['k-respect'], 13: ['debts-shrink'], 14: ['two-men'], 15: ['new-ncar', 'asks-invest'],
}
NOBODY = {(4, 'grand-hall'), (4, 'drone'), (4, 'empty-hall'), (5, 'flat-detail'), (13, 'debts-shrink'), (13, 'today'), (15, 'new-ncar')}
NIGHT = {(10, 'phone-k'), (10, 'grabs-keys'), (10, 'k-breaks'), (10, 'no-blame'), (10, 'memory-tease'), (10, 'night-study')}
FIX2 = {
 (3, 'y-jokes'): ('Y K C', 'Exactly two men on a plain cream background: {Y} holds an old small phone to his ear playfully while {K} stands beside him rolling his eyes, smiling.'),
 (7, 'see-k'): ('S K C', 'Exactly two men on a plain cream background: {S} and {K} stand facing each other, each carrying a stack of cardboard boxes.'),
 (12, 'k-respect'): ('K S C', 'Two men stand side by side on a plain cream background: {K} looks at {S} with warm respect.'),
 (13, 'debts-shrink'): (None, 'A simple flat infographic: three grey bars getting shorter from left to right, with a small green sprout growing taller beside them, on a plain cream background. Only these shapes.'),
 (14, 'two-men'): ('S K C', 'Two men stand side by side on a plain cream background, facing the viewer: {S} on the left and {K} on the right.'),
 (15, 'new-ncar'): (None, 'Only the silver hatchback car with a flower garland on its bonnet, parked in front of a house. There is no person, no child, no hand and no arm anywhere.'),
 (15, 'asks-invest'): (None, 'Exactly two men sit across a small table with tea cups: {S} on the left and {K} on the right asks with curiosity.'),
 (10, 'memory-tease'): ('K S GUESTS', 'A memory at a family gathering: {K} stands and teases {S}, who sits and smiles politely; three relatives sit behind them looking on. Soft faded colours.'),
 (5, 'p-child'): ('P B C', 'Exactly two people on a plain background: {P} sits on the floor smiling and playing with {B}, who holds a toy.'),
 (13, 'debts-shrink'): (None, 'Simple flat icon picture: three stacks of grey stone blocks, getting smaller from left to right, beside a small growing green sprout, on a plain cream background. Objects only, no creatures, no faces.'),
 (15, 'new-ncar'): (None, '{NCAR} stands in front of the house with a flower garland on its bonnet. Only the car, the garland and the houses: no people, no hands, no arms.'),
 (14, 'mama-hand'): (None, '{MAMA} puts a warm hand on the shoulder of {S}; exactly these two men, standing side by side on a plain cream background, nothing else.'),
 (1, 'mama-asks'): (None, 'Medium shot of two people standing side by side facing the viewer, both full-sized: {MAMA} on the left raises one hand with raised eyebrows as if asking a question, {S} on the right listens with a polite small smile.'),
 (2, 'showroom'): (None, '{K} eagerly pulls {Y} by the hand into the bright showroom full of shiny red and black motorcycles on round platforms; both men are fully visible.'),
 (4, 'family-news'): (None, 'Exactly two young men stand shyly side by side in front of seated smiling relatives: {Y} in the olive green T-shirt on the left and {K} in the light blue shirt on the right.'),
 (4, 'grand-hall'): (None, 'The grand wedding stage and the rows of chairs, completely empty of people.'),
 (4, 'drone'): (None, 'The grand wedding stage with a small camera drone flying in the air above the red carpet; the hall is completely empty of people.'),
 (4, 'empty-hall'): (None, 'The grand wedding hall after the function: scattered flower petals on the red carpet and chairs in disorder; completely empty of people.'),
 (4, 'simple-wedding'): (None, 'Wedding moment, drawn clearly and cleanly: exactly two people, {Y} in an olive green silk shirt and white veshti and {M} in a teal silk saree, stand side by side facing the viewer on a small flower stage wearing jasmine garlands, radiant.'),
 (5, 'flat-detail'): (None, 'The empty large apartment living room: the big television, the cream sofa, the glass table and the dining table. There is nobody in the room.'),
 (5, 'k-youtube'): ('K FLAT', 'Evening: {K} in his light blue shirt lies back on the sofa watching videos on his phone, relaxed.'),
 (5, 'p-child'): (None, 'Exactly two people seen from the front: {P} sits on the floor smiling and playing with {B}, who holds a toy. Nobody else.'),
 (6, 'babies'): (None, 'Exactly three people: {S} lifts their laughing baby up in the air while {M} stands beside them smiling; a warm family moment.'),
 (6, 'outside-view'): ('S SC STREET', 'Street scene: two neighbours stand in the foreground at the roadside whispering to each other while {S} rides {SC} past in the middle distance. Everyone is solid and fully opaque.'),
 (12, 'plans-rest'): (None, 'Exactly two people: {K} in his light blue shirt and {P} in lavender sit side by side on the sofa arranging rupee notes into three small envelopes.'),
 (12, 'k-asks-ride'): (None, 'Exactly two people: {K} in his light blue shirt asks with a sheepish smile while {S} in his olive shirt stands at the gate.'),
 (12, 'k-respect'): ('K S STREET', 'Two men stand side by side on the street: {K} looks at {S} with warm respect. There is no vehicle in the picture.'),
 (13, 'debts-shrink'): (None, 'Three stacks of grey blocks getting smaller from left to right beside a growing small green plant, on a plain cream background. Only the blocks and the plant.'),
 (13, 'future'): (None, 'A hopeful picture ten years ahead: exactly three people stand smiling before a modest house: {K} in his light blue shirt, {P} in lavender, and a teenage boy in a pale shirt.'),
 (13, 'today'): (None, 'A small green sprout just breaking out of the soil in bright morning light, on a plain cream background. Only the sprout and the soil.'),
 (15, 'new-ncar'): (None, '{NCAR} stands in front of the house with a flower garland on its bonnet. The street and the house are completely empty of people.'),
 (15, 'no-envy'): ('S SC STREET', '{S} rides {SC} on the left and smiles peacefully; a separate big dark red sedan drives past on the road far behind him, clearly apart from the scooter, with no badges or logos.'),
}

def extras(n, x):
    e = ' Clean smooth flat colours with soft even shading.'
    key = (n, x['id'])
    if key in NOBODY:
        return e + ' The picture contains no people at all, not even small in the background.'
    refs = set(x['refs'])
    people = refs & {'S', 'Y', 'K', 'M', 'P', 'D', 'B', 'MAMA', 'ATHAI'}
    if people: e += ' Every person named appears exactly once and nobody else appears.'
    if 'S' in refs: e += ' The man in the olive green shirt has ONLY a neat black moustache; his chin and cheeks are completely smooth and bare, exactly like a clean-shaven man.'
    if 'Y' in refs: e += ' The young man in the olive green T-shirt has a thin moustache and a smooth hairless chin.'
    if 'K' in refs: e += ' The man in the light blue shirt is completely clean-shaven.'
    if key in NIGHT: e += ' Soft cool blue evening light, simple smooth shading, a plain uncluttered wall with no pattern.'
    return e + ' No logos, badges or lettering anywhere.'

jobs = []
for n, ids in REDO2.items():
    for i, x in enumerate(B.PLAN[n]):
        if x.get('id') in ids:
            x = dict(x); key = (n, x['id'])
            fx = FIX2.get(key) or FIX1.get(key)
            if fx:
                refs, d = fx
                if refs: x['refs'] = refs.split()
                x['d'] = d
            for off in (5500, 6500, 7500, 8500):
                jobs.append((n, {'name': x['id'], 'seed': n * 1000 + i + off, 'images': [B.REF[r] for r in x['refs']], 'prompt': B.prompt_for(x) + extras(n, x)}))
assert len(jobs) == 4 * sum(len(v) for v in REDO2.values())
print(len(jobs), 'pictures to redraw', flush=True)
batch = int(sys.argv[1]) if len(sys.argv) > 1 else 8
done = os.path.join(B.HERE, 'work', 'redo4-done.json')
finished = set(json.load(open(done))) if os.path.exists(done) else set()
todo = [(n, j) for n, j in jobs if f'{n}/{j["name"]}/{j["seed"]}' not in finished]
for n in sorted({n for n, _ in todo}):
    out = os.path.join(B.PICS, f'scene-{n:02d}', 'work'); mine = [j for m, j in todo if m == n]
    for a in range(0, len(mine), batch):
        part = mine[a:a + batch]
        while B.free_gpu() < 13000: print(time.strftime('%T'), 'waiting for the graphics card', flush=True); time.sleep(60)
        f = os.path.join(out, 'redo4-jobs.json'); json.dump({'jobs': part}, open(f, 'w', encoding='utf-8'), indent=1)
        r = subprocess.run(['node', os.path.join(B.REPO, 'tools', 'local-ai', 'refedit.mjs'), f, out])
        if r.returncode: print(time.strftime('%T'), 'batch failed', r.returncode, flush=True); sys.exit(1)
        finished |= {f'{n}/{j["name"]}/{j["seed"]}' for j in part}; json.dump(sorted(finished), open(done, 'w'))
    print(time.strftime('%T'), 'scene', n, 'redrawn', flush=True)
print('REDO4 DONE', flush=True)
