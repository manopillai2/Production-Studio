# Ep 57 cast v3 (ep 56 v6 drawn-face builder, v2 costumes, v3 friendly faces)

**Cast v4 (ep 57 v5, 14 Dec 2026)**: `bash run.sh` now builds into `storage/media/episode-57-cast-v4` (a copy of v3; only santa, granny, ono rebuilt). Santa's `bell_belt1..4` now hang at about -102, -78, +78, +102 deg (belt sides, in reach); Granny's and Mr Ono's sleeves end 1 % of height short of the wrist and narrow to 0.88 x limb (`snug`), for the joined hands. Engine loads `/media/episode-57-cast-v4/`.

**v3 (user on v2: "the faces looks scary")**: `bash run.sh` now builds into `storage/media/episode-57-cast-v3` (v1 and v2 casts untouched; v2 builder copy in `../v2-frozen/chars`). Only faces changed (`make.py` V3 block, `face57.py`): round open eyes, big iris, no teeth, mole, dimples or crinkles, softer heads, light freckles. Same 26 bones, 40 morphs, `bell_belt1..4`. `eyeSquint` is now a smiling eye (lower edge rises, top stays); `eyeDroop` and `eyeWide` are gentle. Face sheet: `blender -b --python facesheet.py -- <castDir> <outDir>`. Engine loads `/media/episode-57-cast-v3/`.


Build: `bash run.sh [ids]` (specs: `python make.py`). Stills: `blender -b --python stills.py -- <castDir> <outDir> face,body,hand,side,back,chest,stride,raise,crouch,sit,bald,expr,preset [ids]`.
Checks (PLAN-A section 7): `blender -b --python checks.py -- ../../../storage/media/episode-57-cast-v2 <out.json>` (reads the v1 cast beside it).
v2 code: `cloth57.py` (one loft per garment + painted colour and normal maps), `outfit57.py` (eight outfits), `face57.py` (per-person face and all shape keys). v1 copy: `../v1-frozen/`.
Files: `storage/media/episode-57-cast-v2/<id>.glb`, served at `/media/episode-57-cast-v2/<id>.glb`. `storage/media/episode-57-cast/` is the v1 cast: do not overwrite.

## People
Height = chin-to-crown head convention of ep 56 (spec height is the crown of the head; hair and hats go higher: "top").
Arm length = shoulder to wrist (Arm -> ForeArm -> Hand), metres.

| id | file | height | headRatio | build | arm | top | silhouette / colour |
|---|---|---|---|---|---|---|---|
| pip (girl) | pip.glb | 1.00 | 0.375 | 1.00 | 0.293 | 1.10 | two puff buns, red knit dress coat with white star and scalloped collar, patterned hem, ribbed tights, yellow felt boots |
| teo (boy) | teo.glb | 0.90 | 0.40 | 1.14 | 0.245 | 1.01 | curly mop, orange bobble hat, green cord dungarees with knee patches, striped yellow jumper |
| ama (girl) | ama.glb | 1.15 | 0.35 | 0.90 | 0.362 | 1.17 | two long braids with yellow bows, teal felt duffel coat with toggles, lilac rib scarf, hood |
| nico (boy) | nico.glb | 1.08 | 0.36 | 0.96 | 0.331 | 1.20 | round glasses, freckles, swept fringe, white bobble hat, sky-blue quilted coat with zip and star |
| granny | granny.glb | 1.45 | 0.27 | 1.10 | 0.463 | 1.53 | grey bun with needles, lavender cable cardigan, Peter Pan collar, cross-stitched bib apron, wooden spoon, plum skirt |
| ono | ono.glb | 1.50 | 0.26 | 0.86 | 0.492 | 1.53 | mustard knit cap with leather tag, round glasses, navy herringbone coat with elbow patches, long red scarf |
| bea | bea.glb | 1.60 | 0.25 | 0.90 | 0.524 | 1.79 | afro puff and print headwrap, hoop earrings, butter-yellow felt coat, green scarf and belt, mittens in pockets |
| santa | santa.glb | 1.40 | 0.29 | 1.50 | 0.471 | 1.54 | soft round beard, red velvet suit with fur trim and patches, belt with 4 gold hand bells, white gloves |

## Engine loading (copy `Joy6Stage.create`)
`specs = [['pip',1.00,0.375,1.00], ['teo',0.90,0.40,1.14], ['ama',1.15,0.35,0.90], ['nico',1.08,0.36,0.96], ['granny',1.45,0.27,1.10], ['ono',1.50,0.26,0.86], ['bea',1.60,0.25,0.90], ['santa',1.40,0.29,1.50]]`
- Same 26 bones as v1; 40 face shape keys (the 28 of v1 plus the 12 below). No HairL / HairR bones on anyone.
- `a.k = 1; a.headHalf = h * hr * 0.53; a.belly = 0.1 * h * build * 0.82`, metalness 0, `measureBody(a)` (Joy6Hands). Santa's front is rounder than the formula: `measureBody` handles the hands; give him extra gap for hugs.

## What the engine must do
- **Santa's belt bells**: nodes `bell_belt1`, `bell_belt2`, `bell_belt3`, `bell_belt4`, from his right to his left (about -68, -34, +34, +68 degrees from front). Each is one node (bell, handle and cord), rigid to Hips. Set `visible = false` on the node when that bell is given, and show the matching hand-bell prop from the set in the hand.
- **Santa sitting** (bench): his coat is weighted for it (thighs about -84 degrees, shins about +82).
- **Nobody else kneels or sits**: a deep knee bend pushes the knees through the coats. Hand-overs: crouch <= 0.2 or lean only.
- **Ono's stoop** is not built into the mesh: add a small forward spine pitch (about 0.12 rad) in the engine.
- Heads are tall with hats and buns (see "top"): frame cameras and `headPoint` clearances for it, above all Bea (1.79).
- Ama's braids follow Head and Spine2: keep the head yaw within the normal gaze clamp.

## Changes from v1 that the engine must follow (v2)
- Load from `/media/episode-57-cast-v2/`. Heights, headRatio, build, arm lengths and bone names are unchanged.
- Shoulder width changed: Ama `shoulderK` 0.95, Ono 0.90. Re-measure shoulder X from the rig (do not reuse v1 numbers) before planning reaches.
- Loose small parts are merged by material to save draw calls; do not look up character meshes by name except `bell_belt1..4`.
- New face shape keys (PLAN-B 2.1.3): `mouthGrin`, `mouthLaugh`, `mouthWow`, `mouthPress`, `tongueOut`, `eyeLookLeft/Right/Up/Down` (one key for both eyes; left = the character's left), `eyeDroopLeft/Right`, `cheekBlush`.
- `eyeWide*` is now much stronger (1.14 x 1.24, lash lifted); the brow of that side rises with it.
- `mouthSmileLeft` + `mouthSmileRight` are built to be added together (each carries half the widening).
- Per-person smile size and corner lift are already in the meshes (`smileK`, `restSmile*` in `make.py`); apply PLAN-B 2.1.5 multipliers on top with care.
- Set `receiveShadow = false` on the face layers (FACE-03).

## Pets (copies; load with `Actor.load`, as Joy6 loads its puppy)
| id | file | height | source |
|---|---|---|---|
| pup (puppy, "Biscuit") | pup.glb | 0.46 | ep 56 `pip.glb`: cream, red collar. NOTE: "pip" in ep 57 is the girl |
| kitten ("Pepper") | kitten.glb | 0.46 (top 0.52) | ep 52 v6 `snowdrop.glb`, the newest kitten: grey and white, green collar |
