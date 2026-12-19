# Redraws the pictures that failed the check of 15 Dec 2026 (beards on Saravanan, noise in night shots, extra or ghost people, wrong props).
# refedit writes a new -vN file next to the old one; build.py always uses the newest. Local model only. Run: python redo.py [batchsize]
import os, sys, json, glob, time, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build as B

SUFFIX = (' Clean smooth flat colours only: no grain, no speckle, no noise, no mosaic, no confetti dots, no transparent or ghost figures. '
          'Any man in an olive green shirt has only a moustache and a clean-shaven chin: no beard, no goatee, no stubble. '
          'Every person named appears exactly once and nobody else appears. No logos, badges or lettering on any vehicle.')

REDO = {
 1: ['two-colleagues', 'mama-asks', 'night-s-answers', 'night-s-worried'],
 2: ['showroom', 'relative-praise', 'k-showing'],
 3: ['promotion', 'y-jokes'],
 4: ['family-news', 'grand-hall', 'drone', 'empty-hall', 'simple-wedding', 'celebrate-ok'],
 5: ['k-moves', 'flat-detail', 'k-youtube', 'p-child', 'family-safe'],
 6: ['babies', 'mama-to-k', 'they-laugh', 'outside-view'],
 7: ['friday', 'see-k', 'you-too', 'holds-hand'],
 8: ['other-costs'],
 10: ['phone-k', 'grabs-keys', 'k-on-sofa', 'sits-beside', 'calls-pile', 'k-breaks', 'no-blame', 'quiet-room', 'memory-tease', 'night-study'],
 11: ['bring-papers', 'three-sit', 'y-lead', 'car-question', 'k-worry', 'not-defeat', 'k-asks-angry'],
 12: ['plans-rest', 'k-asks-ride', 'y-asks', 'k-recall', 'free-laugh', 'k-respect'],
 13: ['debts-shrink', 'late-line', 'future', 'today'],
 14: ['wedding-again', 'mama-hand', 'glad', 'two-men'],
 15: ['new-ncar', 'asks-invest', 'no-envy', 'helping-hand'],
 17: ['start-same', 'keep-tomorrow'],
}
# the prompt itself caused these faults: fixed wording and references (id -> (refs or None, description))
FIX = {
 (1, 'two-colleagues'): (None, 'Exactly two men: {S} and {K} walk side by side toward the office glass doors carrying laptop bags, both relaxed. Nobody else.'),
 (2, 'showroom'): (None, '{K} eagerly pulls {Y} by the hand into the bright bike showroom; both full figures and both faces are clearly visible.'),
 (2, 'relative-praise'): (None, 'Exactly two people: {ATHAI} claps her hands in admiration beside {K}, who smiles proudly. Nobody else.'),
 (2, 'k-showing'): (None, '{K} stands alone and proudly raises his wrist to show off a new wrist watch. Nobody else in the picture.'),
 (3, 'y-jokes'): (None, 'Exactly two men: {Y} holds an old small phone to his ear playfully and {K} stands beside him rolling his eyes, smiling. {K} appears only once.'),
 (4, 'family-news'): (None, 'Among the standing men there is exactly one man in an olive green T-shirt, {Y}, and one in a light blue shirt, {K}; they stand shyly in the middle while the seated relatives smile and congratulate them.'),
 (4, 'simple-wedding'): (None, 'Exactly two people: {Y} in an olive green silk shirt and white veshti and {M} in a teal silk saree stand on the small flower stage wearing jasmine garlands, radiant. Nobody else.'),
 (4, 'celebrate-ok'): (None, 'A cheerful small family celebration: four adults in festive clothes stand near the front of the stage and clap, with flowers and sweets on the stage behind them. Normal adult proportions.'),
 (4, 'grand-hall'): (None, 'The grand wedding stage with empty chairs, no people at all.'),
 (5, 'k-moves'): (None, 'Exactly two people: {K} and {P} stand proudly in their large apartment living room. Nobody else.'),
 (5, 'p-child'): (None, 'Exactly two people: {P} sits on the floor playing with {B}, looking up toward someone off screen. {P} appears only once.'),
 (6, 'outside-view'): ('S SC STREET', 'Wide shot: two neighbours stand small at the roadside whispering to each other; {S} rides {SC} past in the background, content. Nobody else.'),
 (11, 'car-question'): (None, '{S} stands looking thoughtfully at {CAR}. The car must be the shiny dark RED compact SUV exactly as in the reference, not black.'),
 (12, 'plans-rest'): (None, 'Exactly two people: {K} and {P} sit side by side arranging rupee notes into three small envelopes. Nobody else.'),
 (12, 'k-asks-ride'): (None, 'Exactly two people: {K} asks with a sheepish smile while {S} stands at the gate. Both solid, nobody transparent.'),
 (12, 'y-asks'): ('S SC STREET', 'Close shot of {S} riding {SC}, glancing back with a curious grin, both hands on the handlebar of the scooter.'),
 (12, 'k-recall'): ('K SC STREET', '{K} sits on the back seat of {SC} laughing and shaking his head, the scooter parked on the street.'),
 (12, 'free-laugh'): ('S K SC', '{S} and {K} laugh freely together riding {SC}, a two-wheeled scooter, past coconut palms; {S} in front, {K} behind.'),
 (12, 'k-respect'): ('K S SC', '{K} looks at {S} with warm respect as they stand beside {SC}, which is the old pale green scooter.'),
 (13, 'debts-shrink'): (None, 'Three stacks of grey blocks getting smaller from left to right beside a growing small green plant, plain cream background. No people, no figures.'),
 (13, 'future'): (None, 'A hopeful picture ten years ahead: exactly four people, {K} once, {P}, and a teenage boy, stand smiling before a modest house.'),
 (13, 'today'): (None, 'A small green sprout just breaking out of soil in bright morning light, plain cream background. No people, no figures.'),
 (14, 'wedding-again'): (None, 'One year later: exactly three people, {S} once, {M} and their little daughter, arrive smiling at a family wedding hall.'),
 (14, 'glad'): (None, 'Close shot of {S} alone with a soft, kind face. Nobody behind him.'),
 (15, 'new-ncar'): (None, '{NCAR} stands in front of the house with a flower garland on its bonnet. The street is empty: there is no person at all in the picture.'),
 (15, 'no-envy'): ('S SC STREET', '{S} rides {SC}, the old pale green scooter, and smiles peacefully as a big dark red luxury sedan passes by far behind him; the car has no badges or logos.'),
 (15, 'helping-hand'): (None, '{S} reaches down a helping hand to {K}, who takes it, on a plain background. Both men have short black hair.'),
 (17, 'start-same'): (None, 'Exactly two men, {Y} and {K}, stand side by side at the office doors on their first day, soft morning light. Nobody else.'),
}

jobs = []
for n, ids in REDO.items():
    for i, x in enumerate(B.PLAN[n]):
        if x.get('id') in ids:
            x = dict(x)
            if (n, x['id']) in FIX:
                refs, d = FIX[(n, x['id'])]
                if refs: x['refs'] = refs.split()
                x['d'] = d
            jobs.append((n, {'name': x['id'], 'seed': n * 1000 + i + 700, 'images': [B.REF[r] for r in x['refs']], 'prompt': B.prompt_for(x) + SUFFIX}))
want = sum(len(v) for v in REDO.values())
assert len(jobs) == want, f'{len(jobs)} jobs for {want} ids'
print(len(jobs), 'pictures to redraw', flush=True)

batch = int(sys.argv[1]) if len(sys.argv) > 1 else 8
done = os.path.join(B.HERE, 'work', 'redo-done.json')
finished = set(json.load(open(done))) if os.path.exists(done) else set()
todo = [(n, j) for n, j in jobs if f'{n}/{j["name"]}' not in finished]
for n in sorted({n for n, _ in todo}):
    out = os.path.join(B.PICS, f'scene-{n:02d}', 'work')
    mine = [j for m, j in todo if m == n]
    for a in range(0, len(mine), batch):
        part = mine[a:a + batch]
        while B.free_gpu() < 13000: print(time.strftime('%T'), 'waiting for the graphics card', flush=True); time.sleep(60)
        f = os.path.join(out, 'redo-jobs.json'); json.dump({'jobs': part}, open(f, 'w', encoding='utf-8'), indent=1)
        r = subprocess.run(['node', os.path.join(B.REPO, 'tools', 'local-ai', 'refedit.mjs'), f, out])
        if r.returncode: print(time.strftime('%T'), 'batch failed', r.returncode, flush=True); sys.exit(1)
        finished |= {f'{n}/{j["name"]}' for j in part}; json.dump(sorted(finished), open(done, 'w'))
    print(time.strftime('%T'), 'scene', n, 'redrawn', flush=True)
B.sheets(sorted({n for n, _ in jobs}))
print('REDO DONE', flush=True)
