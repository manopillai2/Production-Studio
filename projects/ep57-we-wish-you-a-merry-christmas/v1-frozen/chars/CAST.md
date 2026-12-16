# Ep 57 cast (ep 56 v6 drawn-face builder)

Build: `bash run.sh [ids]` (specs: `python make.py`). Stills: `blender -b --python stills.py -- <castDir> <outDir> face,body,hand,side,back,stride,kneel,sit [ids]`.
Files: `storage/media/episode-57-cast/<id>.glb`, served at `/media/episode-57-cast/<id>.glb`.

## People
Height = chin-to-crown head convention of ep 56 (spec height is the crown of the head; hair and hats go higher: "top").
Arm length = shoulder to wrist (Arm -> ForeArm -> Hand), metres.

| id | file | height | headRatio | build | arm | top | silhouette / colour |
|---|---|---|---|---|---|---|---|
| pip (girl) | pip.glb | 1.00 | 0.375 | 1.00 | 0.293 | 1.10 | two puff buns, red coat with white star, white tights, yellow boots |
| teo (boy) | teo.glb | 0.90 | 0.40 | 1.14 | 0.245 | 1.01 | curly mop, orange bobble hat, green overalls, yellow jumper |
| ama (girl) | ama.glb | 1.15 | 0.35 | 0.90 | 0.362 | 1.17 | two long braids with yellow bows, teal duffel coat, lilac scarf |
| nico (boy) | nico.glb | 1.08 | 0.36 | 0.96 | 0.331 | 1.20 | round glasses, swept fringe, white bobble hat, sky-blue coat |
| granny | granny.glb | 1.45 | 0.27 | 1.10 | 0.463 | 1.53 | grey bun, lavender cardigan, white apron with red trim, plum skirt |
| ono | ono.glb | 1.50 | 0.26 | 0.86 | 0.492 | 1.53 | mustard cap, round glasses, navy coat, red scarf |
| bea | bea.glb | 1.60 | 0.25 | 0.90 | 0.524 | 1.79 | afro puff, butter-yellow coat, green scarf, mittens in pockets |
| santa | santa.glb | 1.40 | 0.29 | 1.50 | 0.471 | 1.54 | soft round beard, red suit, belt with 4 gold hand bells, white gloves |

## Engine loading (copy `Joy6Stage.create`)
`specs = [['pip',1.00,0.375,1.00], ['teo',0.90,0.40,1.14], ['ama',1.15,0.35,0.90], ['nico',1.08,0.36,0.96], ['granny',1.45,0.27,1.10], ['ono',1.50,0.26,0.86], ['bea',1.60,0.25,0.90], ['santa',1.40,0.29,1.50]]`
- Same bones and face shape keys as ep 56 v6. No HairL / HairR bones on anyone.
- `a.k = 1; a.headHalf = h * hr * 0.53; a.belly = 0.1 * h * build * 0.82`, metalness 0, `measureBody(a)` (Joy6Hands). Santa's front is rounder than the formula: `measureBody` handles the hands; give him extra gap for hugs.

## What the engine must do
- **Santa's belt bells**: nodes `bell_belt1`, `bell_belt2`, `bell_belt3`, `bell_belt4`, from his right to his left (about -68, -34, +34, +68 degrees from front). Each is one node (bell, handle and cord), rigid to Hips. Set `visible = false` on the node when that bell is given, and show the matching hand-bell prop from the set in the hand.
- **Santa sitting** (bench): his coat is weighted for it (thighs about -84 degrees, shins about +82).
- **Nobody else kneels or sits**: a deep knee bend pushes the knees through the coats. Hand-overs: crouch <= 0.2 or lean only.
- **Ono's stoop** is not built into the mesh: add a small forward spine pitch (about 0.12 rad) in the engine.
- Heads are tall with hats and buns (see "top"): frame cameras and `headPoint` clearances for it, above all Bea (1.79).
- Ama's braids follow Head and Spine2: keep the head yaw within the normal gaze clamp.

## Pets (copies; load with `Actor.load`, as Joy6 loads its puppy)
| id | file | height | source |
|---|---|---|---|
| pup (puppy, "Biscuit") | pup.glb | 0.46 | ep 56 `pip.glb`: cream, red collar. NOTE: "pip" in ep 57 is the girl |
| kitten ("Pepper") | kitten.glb | 0.46 (top 0.52) | ep 52 v6 `snowdrop.glb`, the newest kitten: grey and white, green collar |
