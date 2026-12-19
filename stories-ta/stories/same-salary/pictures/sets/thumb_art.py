# Art for the thumbnail and the closing (subscribe) scene, 16 Dec 2026. Text is added afterwards by code. Three candidates each.
import os, sys, json, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build as B
out = os.path.join(B.WORK, 'thumb')
S = ' The man in the olive green shirt has ONLY a neat black moustache; his chin and cheeks are completely smooth bare skin, no beard, no stubble. The man in the light blue shirt is clean-shaven with no moustache and neat black hair, no grey. Every person appears exactly once, with exactly two arms and two hands. No text, no letters, no numbers, no logos anywhere. Plain pale cream background with a few simple wall shelves and small potted plants at the far edges only; the middle third of the picture is empty plain cream wall.'
JOBS = {
 'thumb': 'Wide YouTube thumbnail picture, 16:9. On the LEFT a large waist-up picture of the man in the light blue shirt (reference K), smiling proudly and holding up a shiny red car key in one hand. On the RIGHT a large waist-up picture of the man in the olive green shirt (reference S), looking worried and puzzled with one hand on his chin. Both are big, their heads almost as tall as half the picture, looking toward the middle.',
 'subscribe': 'Wide picture, 16:9. On the LEFT a large waist-up picture of the man in the light blue shirt (reference K), smiling and pointing with his index finger toward the middle of the picture. On the RIGHT a large waist-up picture of the man in the olive green shirt (reference S), smiling and pointing with his index finger toward the middle of the picture. Both are big, their heads almost as tall as half the picture.',
}
jobs = []
for name, d in JOBS.items():
    for k, seed in enumerate((7101, 7202, 7303)):
        jobs.append({'name': f'{name}{k+1}', 'seed': seed, 'images': [B.REF['C'], B.REF['K'], B.REF['S']], 'prompt': d + B.LOOK + S})
B.run_jobs(jobs, out, batch=6)
print('THUMB ART DONE')
