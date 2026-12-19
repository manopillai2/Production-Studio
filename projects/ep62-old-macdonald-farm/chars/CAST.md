# Ep 62 cast (Old MacDonald Had a Farm, "Gate to Gate")

All files in `storage/media/episode-62-cast/` (served at `/media/episode-62-cast/<file>.glb`). Sources are never overwritten.
Code in `projects/ep62-old-macdonald-farm/chars/`: `run.sh` (people), `run-animals.sh` (animals, props, checks, stills), `make62.py` (specs), `build_cartoon.py` + `outfit62.py` (copies of ep 60), `beasts62.py` (copy of ep 61 `beasts61.py` technique), `duck62.py`, `pets62.py` (copy of `pets_v2b.py`), `props62.py`, `measure62.py`, `rigcheck62.py`, `lineup62.py`. One Blender at a time. 0 Meshy credits, own geometry, no third-party assets.

## Files
| id | file | what | source |
|---|---|---|---|
| Ama | ama.glb | ep 60 | copy of episode-60-cast/ama.glb |
| Pip | pip.glb | ep 60 | copy |
| Nico | nico.glb | ep 60 | copy |
| Teo | teo62.glb | ep 60 Teo, same face and body, NEW glossy yellow rubber boots `#FFD21F` (rolled top edge, dark sole) | rebuilt from ep 60 spec (`specs/teo62.json`) |
| Old MacDonald | macdonald.glb | NEW adult, node `m_hat` = straw hat (own node, parent bone Head) | `specs/macdonald.json`, `outfit62.py` |
| Daisy (cow) | cow61.glb | ep 61 | copy |
| Buttercup (calf) | calf62.glb | NEW | `beasts62.py` calf |
| Puff (lamb) | lamb61.glb | ep 61 | copy |
| Cloud (lamb) | cloud62.glb | same geometry as lamb61, darker face and legs `#5B4540` | `beasts62.py` cloud |
| Snowy (ewe) | ewe62.glb | NEW, heavy fleece shell | `beasts62.py` ewe |
| Rosie, Dot (piglets) | piglet_rosie62.glb, piglet_dot62.glb | NEW, one geometry, 2 coats (Dot: brown spot on the flank and a small one at the rump) | `beasts62.py` |
| Ginger, Pebble (foals) | foal_ginger62.glb, foal_pebble62.glb | NEW, one geometry, 2 coats (Ginger: muted chestnut `#96603F`, cream socks and blaze, dark mane and tail; Pebble: dapple grey) | `beasts62.py` |
| Mama duck | duck62_mama.glb | NEW, white, orange bill and feet | `duck62.py` |
| Ducklings x3 | duck62_duckling.glb | NEW, one model, instance 3x (yellow fluff) | `duck62.py` |
| Biscuit | biscuit.glb | ep 61 `pup2.glb` (brown collar, red bow) | copy |
| Patch | patch.glb | NEW: white coat, brown eye patch round the character's RIGHT eye, PRICKED ears, blue collar, yellow bow | `pets62.py patch` on ep 61 `pup.glb` |
| Props | ball62.glb, tuft62.glb, hat62.glb | red ball r 0.09 (cream bands), grass tuft 0.32 m, straw hat | `props62.py` |

## Measured (rest pose, metres, y up, feet on y 0; `measured.json`, `measure62.py`)
People (crown of the head = height; arm = shoulder to wrist; eye = centre of the eye-white mesh; shoulder = `LeftArm` joint):

| id | height | head ratio | arm | shoulder y | shoulder span | eye y | hips y | knee y | ankle y | wrist y (arms down) |
|---|---|---|---|---|---|---|---|---|---|---|
| ama | 1.15 | 0.35 | 0.362 | 0.690 | 0.181 | 0.927 | 0.270 | 0.146 | 0.052 | 0.405 |
| pip | 1.00 | 0.375 | 0.293 | 0.575 | 0.184 | 0.785 | 0.235 | 0.127 | 0.045 | 0.344 |
| nico | 1.08 | 0.36 | 0.331 | 0.637 | 0.191 | 0.868 | 0.254 | 0.137 | 0.049 | 0.377 |
| teo62 | 0.90 | 0.40 | 0.244 | 0.495 | 0.189 | 0.698 | 0.212 | 0.114 | 0.041 | 0.302 |
| macdonald | 1.60 (1.696 with the hat) | 0.255 | 0.545 | 1.112 | 0.324 | 1.382 | 0.480 | 0.259 | 0.072 | 0.683 |

Head heights (chin to crown): ama 0.402, pip 0.375, nico 0.389, teo 0.360, macdonald 0.408. MacDonald hat: 0.59 wide, crown top 0.096 above the head crown (height with hat 1.696).
Bone names (all five, same as ep 60, 26 core bones): `Hips, LeftUpLeg, LeftLeg, LeftFoot, LeftToeBase, RightUpLeg.., Spine, Spine1, Spine2, LeftShoulder, LeftArm, LeftForeArm, LeftHand, LeftHandIndex1, LeftHandThumb1, Neck, Head, RightShoulder..`. 40 face shape keys (ARKit and visemes, `jawOpen`, `eyeBlinkLeft/Right`, ...). People have NO jaw bone: speech is the `jawOpen` and viseme morphs (as every ep 57-61 person).
Triangles per person about 56-64 k (MacDonald 59.6 k).

Animals (height = max z of the mesh, head top, eye = centre of the eye white, `*_y` = joint height):

| id | height | length (y min..max, tail included) | width | eye y | head top | head joint | hips | chest | shoulder joint | tris | jaw |
|---|---|---|---|---|---|---|---|---|---|---|---|
| cow61 | 1.435 | -1.451..0.948 | 0.407 | 1.214 | 1.298 | 1.13 | 1.02 | 1.00 | 0.98 | 39 k | `Jaw` |
| calf62 | 0.943 | -1.044..0.662 | 0.293 | 0.854 | 0.918 | 0.791 | 0.714 | 0.70 | 0.686 | 35 k | `Jaw` |
| lamb61 / cloud62 | 0.463 | -0.334..0.287 | 0.164 | 0.396 | 0.431 | 0.37 | 0.27 | 0.28 | 0.22 | 35 k | `Jaw` |
| ewe62 | 0.798 | -0.595..0.496 | 0.278 | 0.695 | 0.771 | 0.645 | 0.495 | 0.51 | 0.42 | 44 k | `Jaw` |
| piglet_rosie62 / dot | 0.424 | -0.394..0.371 | 0.154 | 0.330 | 0.362 | 0.28 | 0.235 | 0.235 | 0.179 | 37 k | `Jaw` |
| foal_ginger62 / pebble | 1.125 | -0.843..0.570 | 0.199 | 0.945 | 0.986 | 0.94 | 0.714 | 0.714 | 0.696 | 44 k | `Jaw` |
| duck62_mama | 0.450 | -0.323..0.266 | 0.141 | 0.410 | 0.450 | 0.346 | 0.191 | - | 0.223 (wing) | 38 k | `BillLower` (+ `BillUpper`) |
| duck62_duckling | 0.180 | -0.139..0.109 | 0.057 | 0.156 | 0.180 | 0.119 | 0.083 | - | 0.097 (wing) | 38 k | `BillLower` (+ `BillUpper`) |
| biscuit | 0.463 | -0.252..0.220 | 0.139 | 0.352 | 0.463 | 0.31 | 0.165 | 0.165 | 0.154 | 73 k | morph `jawOpen` (no Jaw bone) |
| patch | 0.480 (ears up) | -0.252..0.219 | 0.161 | 0.352 | 0.401 | 0.31 | 0.165 | 0.165 | 0.154 | 74 k | morph `jawOpen` (no Jaw bone) |

Heights of the contract targets: calf 0.95 ok, ewe 0.85 -> 0.80, piglet 0.42 ok, foal 1.1 ok, mama duck 0.45 ok, duckling 0.18 ok.
Props: ball62 radius 0.09 (origin = centre, rests at y 0.09); tuft62 0.32 high, 0.14 wide (origin = base centre; scale y/z down for the bites); hat62 0.59 wide, 0.2 high (origin = centre of the brim plane, hold it by the brim edge).

## Bone names
- **Quadrupeds** (calf, ewe, cloud, piglets, foals; same as cow61 / lamb61): `Root, Hips, Spine, Chest, Neck, Head, Jaw, EarL, EarR, Tail1-4` (calf, ewe, piglets, foals all 4 tail bones; cow61 4, lamb61 2), legs `FrontUp/FrontLo/FrontCan/FrontHoof` + `L|R` and `RearThigh/RearShin/RearCan/RearHoof` + `L|R`. Foals add `Mane1-4` (chain from `Neck` along the crest; weighted mane geometry, lagging spring bones in PERFORMANCE). Piglet tail `Tail1-4` is a coiled loop in rest pose (rest = coil; rotate each bone a little for the wiggle). Shape keys: `blinkL`, `blinkR`, `breathe` (ribcage). Eyes drawn (white, iris, pupil, glint, lids) are inside the body mesh.
- **Ducks** (biped bird): `Root, Hips, Spine, Neck, Head, BillUpper, BillLower, Tail, WingUpL/WingLoL, WingUpR/WingLoR, LegUpL/LegLoL, LegUpR/LegLoR`. The webbed foot (flat, three toe lobes) is rigid on `LegLo` (2-bone leg as the contract says); the foot sole is flat at y 0. Wings are folded on the sides; the duck is one mesh. `BillLower` is the jaw (quack). Shape keys `blinkL`, `blinkR`, `breathe`. `min y` = 0 (feet on the ground).
- **Dogs** (biscuit, patch): ep 61 pet rig `Hips, Rear{Upr,Lwr,Paw}{L,R}, Spine, Chest, Front{Leg,Lwr,Paw}{L,R}, Neck, Head, EarL, EarL2, EarR, EarR2, Tail1-3`. Patch's ears are pricked (bones EarL/EarR point up; `EarL2/EarR2` bend the tip). Mouth by the 40-key face morphs (`jawOpen`, visemes) because the ep 61 dogs have no Jaw bone.
- **People**: as above. MacDonald hat: node `m_hat` (crown, brim, red band in one mesh, rigid to `Head`); PERFORMANCE re-parents it to the hand for the tips; the hair cap and white tufts under it are always present.

## Close-up quality gate (CAST-05), stills in `chars/stills/`
- `gate_people_front.png` (Ama, Pip, Nico, Teo, MacDonald beside Bea, the best existing adult), `gate_macdonald_vs_bea_close.png`, `gate_macdonald_kids_close.png`, `macdonald-{face,body,side,back,hand,crouch,stride}.png`, `macdonald-x_*.png` (expressions), `teo62-{face,body,side,hand,crouch,stride}.png`.
- `gate_calf_cow_close.png`, `gate_foal_cow_close.png`, `gate_sheep_close.png`, `gate_piglets_biscuit_close.png`, `gate_ducks_close.png`, `gate_patch_biscuit_face.png`, `gate_all_animals.png` (true-scale row), and `<id>_face.png` / `<id>_side.png` for every new animal.
- Verdict: MacDonald passes (same drawn face and soft hands as the ep 60 cast; cloth is one continuous garment each: shirt, collar, dungaree seat, bib, legs, rolled sleeves). Teo's boots pass. Piglets, ducks, Patch, calf pass at close-up. **Ewe and both foals are weaker than cow61 in a tight close-up** (muzzle and head blunter, foal coat vertex-colour dapples blocky); they read well at medium range. No Meshy was used. If the user finds the foals or the ewe not good enough in close-up, the planned fallback is more code work on the head, not Meshy.
- Rig sanity (`rigcheck.json`): every new animal 0 unweighted vertices; rotating each bone 30 degrees moves vertices for every bone (no dead bone, jaw and bill bones included); shape keys `blinkL/blinkR/breathe`.

## What the engine must do
- Load by path with `Actor.load`-style loaders; MacDonald/Teo/Ama/Pip/Nico: `a.k = 1; a.headHalf = h * hr * 0.53; a.belly = 0.1 * h * build * 0.82`, metalness 0, `measureBody(a)`; specs `['ama', 1.15, 0.35, 0.90]`, `['pip', 1.00, 0.375, 1.00]`, `['nico', 1.08, 0.36, 0.96]`, `['teo62', 0.90, 0.40, 1.14]`, `['macdonald', 1.60, 0.255, 1.10]`. Face layers `receiveShadow = false` (FACE-03). The ep 60 kids use the 26-bone rig (not the ep 61 rig v3 with finger chains).
- MacDonald's long dungaree legs end in a rolled cuff over the green boots (cuff at y 0.18); the boots are 0.22 m tall; the straw brim hangs 0.30 m out from the head centre: keep the lens off the brim (CAM-01) and expect the brim to shade the eyes in a hard top light (use a fill or tilt the hat in the lift).
- Animals: one mesh each, skinned; feet exactly on y 0 at rest; legs 4-bone chains; PERFORMANCE adds paw IK on the shared ground function.
- Rig rows (CAST-05) are the lead's: add an `assets` row (category rig / clip) for every GLB above before the first draft (I did not touch `registry/` or the server).

## Status
Every movement of these characters is untested in the Lab; v1 is its first review. Not done: Patch and Biscuit have no Jaw bone; hands are the soft cartoon hands (no new finger chains). Stray folder `C:\stills` (3 MB of stills from one wrong relative path) is outside the project and is left for the user to delete.

## v2 additions (18 Dec 2026, builder B). v1 files untouched; new names end in `_v2`
People (`build_cartoon.py specs/<n>.json`, 19 s each; outfits `outfit_<n>_v2` in outfit62.py, backup `*.bak-2026-12-18-v2-B`): macdonald_v2, ama_v2, pip_v2, nico_v2, teo_v2 (same drawn faces/rig as v1). Hat: `m_hat` rigid on Head, inner shell fitted to the hair crown; free prop `hat62_v2.glb` (hat62_v2.py). Animals: `duck62_{mama,duckling}_v2.glb` (duck62_v2.py), `<animal>62_v2.glb` for calf, ewe, cloud, piglet_rosie, piglet_dot, foal_ginger, foal_pebble (beasts62_v2.py: ears/forelock 100% Head, mane roots 1 cm out), `piglet_{rosie,dot}_mud62_v2.glb` (mud62_v2.py), `granny62_driver.glb` (copy of ep 60 Granny). Stills: chars/stills_v2/. Rig check: rigcheck_v2.json.
