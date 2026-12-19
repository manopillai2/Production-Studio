# LOG-b-dogcat: detailed Biscuit (dog) and Pepper (kitten), ep 61 draft-11 (17 Dec 2026, 18:07-18:4x)

Brief: "the pet detailing should also matter." Stream DOG-KITTEN-MODELS. Nothing here has been WATCHED: no render, no strip, no
still was made (no vite / preview in this round). Everything below is measured in node or predicted, and says which.

## What was built (Blender 5.3 headless, `projects/ep61-away-in-a-manger-v2/chars/pets_v2b.py`, deterministic seeds)
Method: import the cast GLB (rest TRS round-trips exactly), keep every mesh, morph, material and bone, ADD skinned detail.
So names, sizes, colours, silhouettes, marks, IK, `posePet` all stay valid.

| asset | old | new | added |
|---|---|---|---|
| `storage/media/episode-61-cast/pup2.glb` | pup.glb 1.91 MB, 38 meshes, 29 917 v, 21 bones | 2.82 MB, 47 meshes, 41 748 v, 24 bones | `m_fur` 2 373 layered tufts (3-sided cones 6-11 mm, brushed back, colour of the coat it grows on +-6 %, lighter tips, vertex colours); per-paw pad meshes `m_<Side><leg>pad` (main pad + 3 toe pads, dark pink-brown) + 2 toe grooves on top of each paw; `m_noseglint` highlight; `m_EarLin / m_EarRin` inner-ear colour (pink-tan); `m_ribbon` small red bow on the collar front; bones `EarL2 / EarR2` (floppy-ear bend, child of EarL / EarR at 45 % of its length, lower ear re-weighted with a smooth ramp) and `Tail3` (tail tip, child of Tail2) |
| `storage/media/episode-61-cast/kitten2.glb` | kitten.glb 3.26 MB, 123 meshes, 53 602 v, 22 bones | 4.09 MB, 124 meshes, 63 831 v, 22 bones | `m_fur` 2 263 tufts (3.5-6.5 mm): tabby stripes followed (a tuft within 6 mm of a stripe mesh takes the stripe colour, 6-10 mm a blend), bib / belly / neck-bib tufts cream; the face kept clear |

Already in the cast GLBs and kept (checked, not rebuilt): drawn-eye faces with glints, `eyeBlink*` / `eyeSquint*` / `eyeWide*`
lid morphs (blink and sleep), `jawOpen` + visemes + `m_mouth_tongue` (dog mouth / tongue), kitten whiskers (3 x 3 curved
segments + whisker dots), kitten pads, toes, socks, nose glint, inner ears, ear fluff, stripes, bell; 3-joint legs
(Upr / Lwr / Paw), spine chain Hips-Spine-Chest-Neck-Head, ears, kitten Tail1-3.
NOT done (time): a jaw BONE (the jaw is the `jawOpen` morph), a breathing SHAPE KEY (breathing stays the bone-driven ribcage
widening, `girth()` scales Chest; the fur is skinned to the same bones so it follows; a morph on m_body alone would have left the
fur behind), a fur normal texture, kitten ear-bend bones (upright ears).

## Wiring (shared files, small marked edits, dated backups `.bak-2026-12-17-v2b-dogcat`)
- `client/src/engine/Manger61.js` (the loader line, ~424): `pup2` / `kitten2` by default; `M61_PETS_OLD` (globalThis or env `=1`) loads the old cast GLBs. Marked v2b-dogcat.
- `client/src/engine/Manger61Pets.js` `posePet`, after the ear flick: the floppy ear's lower flap (`EarL2/EarR2`, only if the bone exists, so the old GLBs are unchanged) follows the flick 0.09 s late, swings against a glance (x0.2), bounces twice per gait cycle while walking (0.1 rad x k). `M61_PETS_NOBEND` switches it off. Tail3 is driven by the existing tail loop (`Tail1..3`, lag 0.7 per link); nothing else changed (paw IK, breathing, blinks, look, wag untouched).
- `node --check` both files: OK. Stage loads in node with the new pets (check.mjs: "stage ready in 9.4 s").

## Measurements (node; before = cast GLBs / M61_PETS_OLD=1, after = pup2 / kitten2)
| id | what | before | after | tool |
|---|---|---|---|---|
| DC-1 | bone names | dog 21, cat 22 | dog 24 (+EarL2, EarR2, Tail3), cat 22; no name lost | v2/dogcat/glb-compare.mjs |
| DC-2 | rest pose of the existing bones | - | translation diff 0, rotation diff <= 0.03 deg (float noise) | glb-compare.mjs + GLB JSON |
| DC-3 | morph targets lost | - | none | glb-compare.mjs |
| DC-4 | rest bounds (m) dog | x +-0.1357, y 0.0001-0.460, z -0.2154..0.2519 | x -0.1369..0.1392, y 0.0001-0.4626, z -0.2202..0.2519 (fur adds 1-5 mm) | glb-compare.mjs |
| DC-5 | rest bounds (m) cat | x +-0.1327, y -0.004-0.5157, z -0.2453..0.2498 | x -0.1336..0.1344, same y, z -0.2463..0.2498 (<= 1.7 mm) | glb-compare.mjs |
| DC-6 | lowest paw vertex, flat floor, posePet stand / sit (cm) | dog 0.04 / 0.04, cat 0.34 / 0.34 | identical | glb-compare.mjs |
| DC-7 | lowest vertex of ALL meshes lying / curled, flat floor (cm) | dog -0.61 / -4.39, cat -3.29 / -6.87 | first build dog -0.86 / -4.93 (underside tufts) -> fixed (no tufts with normal z < -0.3, none on lower legs); final dog -0.79 / -4.82 (the new pad meshes on the tilted lying paws, 1.8-4 mm), cat -3.37 / -6.87; sit dog -0.40 -> -0.44 (fur) | glb-compare.mjs |
| DC-8 | tail tip / ear tip motion over 12 s (wag 0.35 then 1, 3 flick cues) | tail p2p 8.91 cm, max step 3.14 cm/frame; ear p2p 3.95 cm, max step 1.50 | tail 9.24 / 3.25; ear 4.73 / 1.50 (follow-through, no larger frame step) | v2/dogcat/motion-compare.mjs |
| DC-9 | v1-validation --only animals (12 fps, partial) | FAIL 0 crit / 1 high (lamb) / 3 med / 3 low; biscuit foot heights FL 2.7 FR 2.3 BL 2.2 BR 2.8 cm, head 233.3 deg/s; pepper head 118.4, 1 low (breath-irregular 1:40-2:00) | identical findings and numbers (head 233.2) | tools/checks/v1-validation.mjs, v2/dogcat/val-old, val-new2 |
| DC-10 | animals-check.mjs per frame (12 fps, whole film): dog sole n 6912, median 0, p99 0.1, max 2.3 cm, within 1 cm 99.9 %; slide max 2.5 cm; breathing, head: before | 62 of 65 dog/kitten numbers identical; only dog.belly (lying, lowest body+paw vertex vs support) -0.6 -> -0.8 cm min/median (the new pads); then pads inset (final pup2): flat-floor lie -0.61 -> -0.67 cm paw, -0.71 all; the stage re-run of the final build could NOT complete: animals-check and v1-validation now crash in the BEASTS code (beastRig / lab-sampler X.pos, with M61_PETS_OLD=1 too: another stream changed Manger61Beasts.js at 18:23). Pets-only copy v2/dogcat/animals-pets.mjs was running at the freeze (pets-old/new.json) | v2/animals/animals-check.mjs |
| DC-11 | replica clipping gate check.mjs --gate --fps 4 | started old/new at 18:18 (v2/dogcat/gate-old/new.json); NOT finished at the freeze, numbers unknown. Note: gate-new loaded the pup2 build before the last pad inset | check.mjs |

FREEZE 18:25 (lead): stopped; all files pass node --check.

## Not verified / for the lead
- NOT VIEWED: nothing of the new pets has been seen. The lead must look at a still or the 12 fps strips: fur reads as a soft coat (not spikes), kitten stripes still read through the fur, the dog's red bow sits on the collar front (it may overlap the tag), inner-ear colour shows on the floppy ear's inside, pads only show when a paw lifts, the face stays clean (tufts skip the front of the head).
- The ear-bend sign (out vs in) and the Tail3 look are predicted, not watched.
- GLTFLoader gives vertex colours (COLOR_0) to the fur / pads / bow (dog 7 meshes, cat 1); the browser should show the colours, node only confirms the attribute is there.
- Fallback: `globalThis.M61_PETS_OLD = true` (or env `M61_PETS_OLD=1` for node tools) restores the cast GLBs exactly; `M61_PETS_NOBEND` switches the ear flap off.
- Clipping-contacts: the new meshes have new names (`m_fur`, `m_*pad`, `m_ribbon`, `m_EarLin`, `m_noseglint`); the gate replica numbers are above. clipping-contacts.json not edited.
- Old files untouched (pup.glb 1 913 292 B, kitten.glb 3 260 712 B, Dec 16 23:12).
- Rebuild: `blender -b -P projects/ep61-away-in-a-manger-v2/chars/pets_v2b.py -- <cast glb> <out glb> dog|cat`.
