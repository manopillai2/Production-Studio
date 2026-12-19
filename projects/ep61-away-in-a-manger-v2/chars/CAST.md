# Ep 61 cast (Away in a Manger v2, "The Garden Children")

Build: `bash run.sh [ama61 pip61 teo61]` -> `storage/media/episode-61-cast/<id>.glb` (+ .blend, .info.json); specs: `blender -b --python make.py`
(Blender has the Python; the PC has none). Rig v3 of the same three: `storage/media/episode-61-cast/v3/<id>.glb` (`upgrade_rig_v3.py --hem 0`,
validated with `validate_rig.mjs`: VALIDATION PASS, 71 bones = the 26 core bones unchanged + 45 finger/twist/robe/hair chains, 40 face shape keys,
weights sum to 1, no rigid long-garment vertices). One Blender at a time (another session ran `render_stills.py` when I started; I waited for it).
Code: copies of ep 57 v4 (`build_cartoon.py`, `face57.py`, `cloth57.py`, `v2lib.py`, `v2helpers.py`, `stills.py`, `checks.py`, `facesheet.py`) and ep 58
(`outfit58.py`, `upgrade_rig_v3.py`, `validate_rig.mjs`, `rig_v3_stills.py`, `RIG-V3.md`). New: `outfit61.py` (the three Bethlehem outfits on the ep 58
helpers `sandals58`, `robe_w`, `strip_cloth_bodies`). Faces = ep 57 v3 drawn face (CAST-08), same one face style as Mary and Joseph.
Stills: `chars/stills/` (face, body, side, back, hand, crouch, stride, six expressions each; pup and kitten body).

## Measured from the v3 GLBs (rest pose, metres; y up; feet on y 0)
Height = crown of the head (spec). Eye = centre of the eye-white mesh. Shoulder = `LeftArm` joint. Arm = shoulder to wrist joints (Arm, ForeArm, Hand).
Hips = `Hips` joint. Knee/ankle = `LeftLeg`/`LeftFoot` joints. Shoulder span = distance between the two `Arm` joints.

| id | file | height | headRatio | build | arm | shoulder y | eye y | shoulder span | hips y | knee y | ankle y | wrist y (arms down) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| ama61 | v3/ama61.glb | 1.15 | 0.35 | 0.90 | 0.362 | 0.690 | 0.927 | 0.181 | 0.270 | 0.146 | 0.052 | 0.405 |
| pip61 | v3/pip61.glb | 1.00 | 0.375 | 1.00 | 0.293 | 0.575 | 0.785 | 0.184 | 0.235 | 0.127 | 0.045 | 0.344 |
| teo61 | v3/teo61.glb | 0.90 | 0.40 | 1.14 | 0.244 | 0.495 | 0.698 | 0.189 | 0.212 | 0.114 | 0.041 | 0.302 |
| mary | episode-58-cast/v3/mary.glb | 1.50 | 0.255 | 0.86 | 0.498 | 1.043 | 1.286 | 0.237 | 0.465 | 0.251 | 0.067 | 0.650 |
| joseph | episode-58-cast/v3/joseph.glb | 1.66 | 0.245 | 1.04 | 0.565 | 1.170 | 1.436 | 0.318 | 0.515 | 0.278 | 0.075 | 0.725 |

Head radii (x, y, z): ama 0.172 / 0.201 / 0.201, pip 0.1765 / 0.1875 / 0.1875, teo 0.2046 / 0.180 / 0.180. Hair/bun tops: Ama scarf about 1.17, Pip buns about 1.10, Teo curls about 0.98.
Engine loading (copy `Xmas57Stage.create`): `['ama61', 1.15, 0.35, 0.90]`, `['pip61', 1.00, 0.375, 1.00]`, `['teo61', 0.90, 0.40, 1.14]`; `a.k = 1; a.headHalf = h * hr * 0.53; a.belly = 0.1 * h * build * 0.82`, metalness 0, `measureBody(a)`.
Garment meshes: `m_g_tunic` (all three), `m_g_sash` (Ama), `m_g_vest` (Pip); rope belt, tassels, scarf, braids, buns, curls are small parts merged by material. Do not look meshes up by name except these. Face layers `receiveShadow = false` (FACE-03).

## Garments (PLAN.md 2.4, PLAN-C colour anchors; none in brown)
- **Ama**: marigold `#F4AE1F` knee tunic dress (one loft, never-level hem, saffron hem band with rose diamonds, cream cuffs), teal `#22A39B` woven sash with cream stripes and a knot with three teal tassels (gold tufts) at the left hip, cream `#F7EDD6` headscarf with a saffron and teal woven border tied back at the nape (knot, two tails, saffron tie), the two long braids out with saffron bows, cream leggings striped rose `#D0607A`, rose-strap sandals.
- **Pip**: pomegranate `#C62A3C` knee tunic with a woven hem band (indigo ground, lemon edges, cream zig-zag), sky-blue `#6DB5E6` felt vest (smooth loose front, no pockets or buttons, armhole scoops), cream and indigo `#3E52A8` striped leggings, indigo sandals, two puff buns with pomegranate ties.
- **Teo**: leaf-green `#52B043` knee tunic with a turquoise `#2FA7A0` neckband, hem band and cuffs, ochre `#D9962B` plaited two-strand rope belt with a knot and two hanging ends, bare legs, turquoise sandals, curly mop, no hat.
- Mary and Joseph: NOT rebuilt (see below).

## Mary and Joseph (the Lab-tested cast, not rebuilt)
`HumanLab.js` loads `/media/episode-58-cast/v3/mary.glb` and `/media/episode-58-cast/v3/joseph.glb` (rig v3, the ones the Motion Lab and `projects/human-motion-lab/` use; `Manger58Stage.create({ load })` takes the cast-relative name `v3/mary`).
Files on disk: `storage/media/episode-58-cast/v3/{mary,joseph}.glb`. Do not rebuild or overwrite. The Bethlehem look in PLAN.md 2.4 is already theirs (ep 58 `mary.json`, `joseph.json`).
The children's v3 GLBs use the same rig v3 (same bone names, parents, fingers, robe chains), so `Manger61Lab.js` can load all five the same way.

## Pets (copies, collars tinted by editing the collar material colour only; geometry and rig untouched)
| id | file | height | source | change |
|---|---|---|---|---|
| pup ("Biscuit") | storage/media/episode-61-cast/pup.glb | 0.46 | = `episode-57-cast-v4/pup.glb` = ep 56 `pip.glb` (byte-identical) | collar red -> plaited brown leather `#8A5A32` |
| kitten ("Pepper") | storage/media/episode-61-cast/kitten.glb | 0.46 (top 0.52) | = `episode-57-cast-v4/kitten.glb` = ep 52 v6 `snowdrop.glb` (byte-identical, so the source is verified, PROC-11) | collar green -> natural cord `#CDB78C` |
Load with `Actor.load` / `posePet`. Both pass `glb-inspect.mjs`.

## What the engine must do
- Same 26 core bones and 40 face shape keys as the Lab cast. Hands: ep 56 v6 soft short five-finger hands, one skin tone; the v3 files add the finger chains.
- Tunics are knee length on purpose: the legs and stride stay readable (MOVE-15 point 7). Below the hip the FRONT follows the thighs and shins (`robe_w`), the back keeps to the hips. Nobody kneels, sits or climbs (crouch <= 0.2 or lean only).
- Teo's tunic hem is at the knee with bare legs; skin legs tinted with a soft knee blush (`tint_legs_skin`).
- Ama's headscarf and braids follow Head and Spine2: keep head yaw inside the normal gaze clamp. Pip's vest and Ama's sash follow the body (`body_w`).

## Registry
CAST-05 asks for a `rig` clip row per GLB before the first draft. `registry/` is not mine to edit: the lead must add rig rows for ama61, pip61, teo61 (v3 paths) and pup and kitten if the engine loads by asset id. Like ep 57 and ep 58 the engine loads these GLBs by path (`Actor.load`), which needs no row.

## Status
Every new movement of these cast members is "untested in the Lab; v1 is its first review". Limits: eyes move only a few mm, no hug clip, hands are the soft cartoon hands (closed look in the `hand` still).
