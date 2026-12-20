# Ep 65 O Holy Night - people and baby

GLBs: `storage/media/episode-65-cast/<name>.glb` (with `.blend`, `.info.json`). Loaded by path `/media/episode-65-cast/<name>.glb`.
Build: `python make65.py`, `bash run.sh [names]`. Check: `node verify.mjs` then `node verify-baby.mjs` (writes `verify.json`, `RIG-ROWS.json`).
Pictures for the user: `bash stills.sh [names]` -> `stills/<name>-sheet.png`. No AI picture review was done (PROC-14).

## Sizes (metres, measured on the GLB, rest A-pose)

| name | height (crown) | with hair/hat | head chin-crown / ratio | eye | shoulder | hip | knee (= seat) | arm to wrist | hand | triangles | bones |
|---|---|---|---|---|---|---|---|---|---|---|---|
| mama65 | 1.58 | 1.649 | 0.414 / .262 | 1.350 | 1.087 | 0.490 | 0.264 | 0.515 | 0.141 | 65k | 46 |
| mira65 | 0.98 | 1.038 | 0.377 / .385 | 0.769 | 0.554 | 0.230 | 0.124 | 0.279 | 0.086 | 70k | 40 |
| kai65 | 0.90 | 0.945 | 0.346 / .385 | 0.706 | 0.508 | 0.212 | 0.114 | 0.256 | 0.081 | 49k | 36 |
| tobi65 | 1.00 | 1.030 | 0.370 / .370 | 0.793 | 0.580 | 0.235 | 0.127 | 0.298 | 0.089 | 56k | 36 |
| mary65 | 1.55 | 1.582 | 0.395 / .255 | 1.329 | 1.077 | 0.481 | 0.259 | 0.515 | 0.136 | 52k | 36 |
| joseph65 | 1.72 | 1.740 | 0.421 / .245 | 1.484 | 1.213 | 0.533 | 0.288 | 0.586 | 0.164 | 58k | 36 |
| melchior65 | 1.55 | 1.680 | 0.418 / .270 | 1.316 | 1.054 | 0.449 | 0.243 | 0.521 | 0.159 | 75k | 36 |
| caspar65 | 1.68 | 1.767 | 0.412 / .245 | 1.450 | 1.184 | 0.554 | 0.299 | 0.543 | 0.145 | 57k | 36 |
| balthazar65 | 1.62 | 1.765 | 0.413 / .255 | 1.389 | 1.126 | 0.502 | 0.271 | 0.538 | 0.156 | 93k | 36 |

baby65: 0.538 long x 0.201 wide x 0.19 high (lying), head diameter 0.128. More numbers per person (upper arm, forearm, thigh, shin, shoulder width, head width) are in `verify.json` under `size`. Feet are at y = 0.

## Bones (people)

The 26 MotionCast joints with their usual parents: Hips, Spine, Spine1, Spine2, Neck, Head, and Left/Right Shoulder, Arm, ForeArm, Hand, HandIndex1, HandThumb1, UpLeg, Leg, Foot, ToeBase. Added, the same on all nine (identity-safe: nothing changes if they are never driven):

| bone (L and R) | parent | moves |
|---|---|---|
| `<Side>HandIndex1` | Hand | all four fingers (the mitten curl the motion package already uses) |
| `<Side>HandCurl2` | HandIndex1 | tips of middle, ring, little |
| `<Side>HandPoint1` | HandIndex1 | index finger only (counter it to point) |
| `<Side>HandPoint2` | HandPoint1 | index tip |
| `<Side>HandThumb2` | HandThumb1 | thumb tip |
| `<Side>Palm` | Hand | grip socket on the palm surface; its +Y points out of the palm. No weights |

For MOTION: there is deliberately no `HandMiddle1`, so code that falls back to HandIndex1 as the hand centre is unchanged.

Spring bones: mama65 `HeadTailL1>L2`, `HeadTailR1>R2` (Head), `ShawlBack1>2` (Spine2), `HemFront`, `HemBack`, `HemLeft`, `HemRight` (Hips). mira65 `HairL>HairL2`, `HairR>HairR2` (Head; the bow is on her left puff and is rigid to Head, not to the puff).

## Finger curl axis and poses

A positive angle bends toward the palm. Axes are bone-local (rotate with `bone.quaternion.multiply(q.setFromAxisAngle(axis, angle))` from the rest quaternion). Right hand: negate z of the left axis (thumb: negate y and z). Per-person values differ by under 0.05 and are in `verify.json` under `curl_axis_local`.

| bone | left axis (mira65) |
|---|---|
| HandIndex1 | (-0.616, 0, 0.788) |
| HandCurl2 | (-0.307, 0.045, 0.951) |
| HandPoint1 | (-0.535, -0.157, 0.830) |
| HandPoint2 | (-0.304, -0.139, 0.942) |
| HandThumb1 | (-0.456, -0.673, 0.583) |
| HandThumb2 | (-0.317, -0.663, 0.678) |

Pose presets in radians (same table as `POSES` in `verify.mjs`):

| pose | Index1 | Curl2 | Point1 | Point2 | Thumb1 | Thumb2 |
|---|---|---|---|---|---|---|
| relaxed | 0 | 0 | 0 | 0 | 0 | 0 |
| prayer | .12 | .10 | 0 | .10 | .10 | .05 |
| cup | .45 | .40 | 0 | .40 | .30 | .25 |
| point | 1.35 | 1.10 | -1.35 | 0 | .60 | .55 |
| openPalm | -.10 | -.08 | 0 | -.08 | -.15 | 0 |
| clap | 0 | 0 | 0 | 0 | -.10 | 0 |
| ribbonPinch | .75 | .55 | -.20 | .45 | .55 | .35 |
| stroke | .20 | .12 | 0 | .12 | .10 | 0 |
| handHold | .70 | .55 | 0 | .55 | .40 | .25 |
| highFive | -.05 | -.05 | 0 | -.05 | -.10 | 0 |
| stemGrasp | .95 | .80 | -.15 | .70 | .60 | .40 |

The bind pose already has a soft curl, so these are smaller than full-finger angles. Contact of fingers with props or other hands was not checked; PERFORMANCE must check each grip.

## Morph keys (all nine people)

`eyeBlinkLeft/Right`, `eyeSquintLeft/Right`, `eyeWideLeft/Right`, `eyeDroopLeft/Right`, `eyeLookLeft/Right/Up/Down` (one key moves both eyes; +Left = the character's left; these replace In/Out), `eyeSparkle`, `browInnerUp`, `browOuterUpLeft/Right`, `browDownLeft/Right`, `cheekSquintLeft/Right`, `cheekBlush`, `mouthSmileLeft/Right`, `mouthFrownLeft/Right` (use for "corners down"), `mouthPress`, `mouthPucker`, `mouthGrin`, `mouthLaugh`, `mouthWow`, `tongueOut`, `jawOpen`, `viseme_sil, PP, FF, TH, DD, kk, CH, SS, nn, RR, aa, E, I, O, U`.
Children only (mira65, kai65, tobi65): `cheekPuff`.
Pout = mouthPress + mouthPucker + cheekPuff 0.3 + browInnerUp. `viseme_sil` is practically no movement by design. PLAN limits stay with the performance code (eyeWide <= .45, gaze <= .6, smile <= .84, no brow-down, no droop). Mouth corner rise at smile .84 measures 0.131 of the head half-height (limit 0.15).

## baby65

A node rig (no skin), same swaddle frame and underside as ep 61 `baby61c`, so the ep 61 grips and breathing still apply. Lies along x, head at -x, three coordinates.

| what | node / key | use |
|---|---|---|
| head roll | `Head.rotation.x` | rest in the file is 0; ep 61 rest roll is 1.0 rad toward +z. +-25 deg = 1.0 +- 0.44 |
| upper lids | `EyelidL/R.rotation.x` | -1.45 awake (file rest), 0 shut |
| lower lids | `LowerLidL/R.rotation.x` | 1.25 hidden (file rest), 0.5 happy |
| gaze | `EyeBallL/R.rotation.x/y` | keep within about 0.25 rad |
| brows | `BrowPivotL/R` | move y a few mm, tilt z |
| mouth | morphs `smile, open, yawn, coo, pout, suck` (`MouthPivot>Mouth`) | |
| near hand | `HandPeek` > `WristPivot` > `Finger0-3` > `Tip0-3`, `Thumb`, `GripStem` | move/show `HandPeek`; wave = `WristPivot.rotation.y` +-0.35 at 2 Hz |
| far hand | same names with `_far` | the two-handed wave (R14); may be hidden otherwise |
| body | morphs `ChestSwell` (breath), `Kick` | on the swaddle and cloth meshes |

Stem grasp (4 mm stem along `GripStem` local z), `rotation.z`: Finger0 .3 / Tip0 1.5, Finger1 .4 / 1.6, Finger2 .3 / 1.6, Finger3 .2 / 1.5, Thumb `rotation.y` .5 `z` .9. Measured finger-to-stem gap 0.5-0.6 mm (near hand; limit 5 mm).

## Identity notes

- mama65 new: sunflower and teal headwrap with two tails, curls, deep teal ankle dress with coral/cream/saffron zigzag, cream under-sleeves, coral-rose shawl, indigo/saffron tasselled belt, dusty-rose cross-body bag, sandals.
- mira65 sunflower tunic, teal scarf and hem band, cream leggings, red sandals, two curly puffs with a yellow bow. kai65 leaf-green tunic, ochre rope belt, navy leggings, yellow shoes, red felt cap. tobi65 mustard tunic, plum vest, cream head-wrap, sandals.
- Kings, Mary, Joseph: the approved ep 55 / ep 56 costumes with the new face and hands. Joseph has no beard (PLAN.md over PLAN-B). Mary's two parting locks were raised off her brows.
- Props (staff, gifts, Tobi's bundle, stem, ribbons) are not part of these GLBs.
