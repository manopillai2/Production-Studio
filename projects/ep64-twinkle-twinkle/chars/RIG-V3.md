# Rig v3 (Human Motion System, owner C) - 16 Dec 2026

Upgrades any humanoid made by `build_cartoon.py` (Mary and Joseph first) without touching its identity: faces, colours,
proportions, the 40 face shape keys and every mesh/vertex count stay as built. Delivered files are never overwritten: output
goes to a different folder (the script refuses to write next to its input).

## Commands
```
B="C:/Program Files/Blender Foundation/Blender 5.3/blender.exe"; CAST=storage/media/episode-58-cast
"$B" -b --python-exit-code 1 --python projects/ep58-away-in-a-manger/chars/upgrade_rig_v3.py -- $CAST/mary.glb   $CAST/v3 --skin-legs
"$B" -b --python-exit-code 1 --python projects/ep58-away-in-a-manger/chars/upgrade_rig_v3.py -- $CAST/joseph.glb $CAST/v3
node projects/ep58-away-in-a-manger/chars/validate_rig.mjs $CAST/v3/mary.glb --ref $CAST/mary.glb $CAST/v3/joseph.glb --ref $CAST/joseph.glb
"$B" -b --python projects/ep58-away-in-a-manger/chars/rig_v3_stills.py -- $CAST/v3/mary.glb projects/ep58-away-in-a-manger/chars/v3-stills mary-v3
"$B" -b --python projects/ep58-away-in-a-manger/chars/stills.py -- $CAST/v3 <outDir> face,body,side     # Cycles identity stills
```
Options: `--hem auto|<metres>|0` (auto: raise every long garment by one shared delta so the lowest hem sits at
ankle + 0.30 x (knee - ankle); layers keep their order; 0 = no change), `--skin-legs` (legs that were cloth-coloured under a
floor-length robe get the feet's skin material, because they now show). Input: the builder GLB; its sibling `.blend` is used
(exact builder scene). Without a `.blend` the GLB is imported (experimental; the validator's core-bind check tells).
Runs in about 3 s per character. Output per character: `<name>.glb`, `<name>.blend`, `<name>.info.json` (`rig: v3`, added
bones, hem report, part classification).

## Bones (core 26 unchanged: same names, parents, rest/bind; validator compares node TRS + inverse bind = 0 difference)
| group | bones | parent | notes |
|---|---|---|---|
| fingers | `{Side}HandIndex2-3`, `{Side}HandMiddle1-3`, `{Side}HandRing1-3`, `{Side}HandPinky1-3`, `{Side}HandThumb2-3` | Hand / previous joint | joints measured from the hand mesh (4 finger clusters across the knuckle line; MCP at the knuckle line, PIP at 42 %, DIP at 72 % of the finger). `HandIndex1` and `HandThumb1` are the core bones and now drive the index finger / thumb base only. Roll aligned to `HandIndex1` (thumb: `HandThumb1`), so every finger curls about the same local axis. |
| twist | `{Side}ArmTwist` (shoulder half of the upper arm), `{Side}ForeArmTwist` (wrist half of the forearm) | Arm / ForeArm | same direction and roll as the parent: unposed = parent exactly. No thigh twist (optional item, not needed by the stills). |
| robe | `Robe{Front,L,Back,R}1-3` | Hips, then chain | 4 panels at 0/90/180/-90 deg, from hip + 0.05 H to the hem, on the cloth surface. Shared by robe and tunic (layers move together). |
| cloak | `Cloak{L,Back,R}1-3` (Joseph) | Hips | open front: front edges belong to L/R. |
| veil | `Veil{L,R}1-3` (Mary) | Spine2 | back-left/back-right, from the nape to the back hem. |
| hair | `Hair1-3` | Head | down the back of the head. Mary's carry no skin (the veil covers the hair; a moving cap would poke through the veil). |
| beard | `Beard1-2` (Joseph) | Head | chin mass below the mouth. |
| sash | `SashTail1-2` (Joseph) | Hips | knotted tail. |
Mary 77 bones (+51), Joseph 84 (+58). Left/right pairs are mirror-averaged (symmetry 0 in the validator).

## Weights
- **Spine**: the spine share of every body vertex is spread over Hips/Spine/Spine1/Spine2 by height (smooth hats at the bone
  middles): Spine1 now skins the waist/chest band, the torso bends on three segments.
- **Shoulder cap**: body garments near the arm root take up to 75 % from Shoulder (55 %) + Arm (45 %), outward of the joint only.
  The veil is excluded (CAST.md: the drape follows the upper body).
- **Twist**: Arm weight -> ArmTwist near the shoulder (fading by 75 % of the upper arm); ForeArm weight -> ForeArmTwist
  ramping elbow 0 -> wrist 1 (sleeves, hand wrist stub).
- **Fingers**: the old HandIndex1 share is split per finger (Gaussian across the knuckle line) and per joint (wide soft
  blends, cartoon joints); thumb split along its axis.
- **Long garments below hip + 0.05 H**: legs carry 88 % at the front thigh, 80 % at the front knee, 58 % at the front hem;
  25 % at the back (45 % of that under the seat); only the FRONT follows the shins (the back hangs from the thighs); the
  panel chains carry the rest (angular blend of the two nearest panels x smooth segment blend). Cloak: 86 % front / 22 % back.
  Note: the brief's 25-60 % at the knee was tried first (stills: knees and thighs went through the robe in a deep knee bend and
  when sitting with the panels at rest), so the front is higher; the back and sides stay in the range.
- **Veil**: up to 55 % to the veil chains on the back half below the nape; the rest follows the spine (bends with the back).
- **Beard** up to 65 % at the bottom; **sash tail** up to 85 % at the tip; **hair** (uncovered only) up to 40 % low at the back.
- Then 3 Laplacian smoothing passes on cloth, max 4 influences: a dropped weight goes to the nearest kept bone in the skeleton
  (LeftLeg -> LeftUpLeg -> RightUpLeg, RobeBack3 -> RobeBack2), never renormalised away (that made spikes at the knee line).

## Layer fix (16 Dec, after clipping scan 3)
- Skirt weights are a function of ANGLE and height (not position), so tunic, robe and cloak at the same angle get the same
  field and keep their rest gaps when legs flex. The cloak is now skinned to the Robe panel chains (same as the tunic);
  `Cloak*` bones stay in the skeleton but carry no skin (an engine rule on them has no effect; drive `Robe*`).
- Sides follow the legs too: leg share = back + (front - back) x max(front, 0.85 |sin a|); front hem 0.80; the back follows
  the shins at 65 % of the front's share.
- Hidden legs are slimmed 30 % toward the bone axis from the lowest hem up (ramp 2 cm); the part below the hem is unchanged.
- Layer scan (worker C, nearest-vertex, outer shells, gate windows): Mary shins out of the tunic 5.5/4.3/4.3/4.2 cm ->
  max 1.2 cm; Joseph legs out of the tunic 3.9/3.0/2.0 cm and cloak inside the legs 2.0 cm -> below 1.0 cm.

## Layer fix 2 (16 Dec, after clipping gate scan 4; measured with the gate's own code)
Reproduced with `tools/checks/clipping/geom.mjs` + `regions.mjs` and the worker's layer and leg/leg self tests, on the natural
stage (harness.mjs), in the gate's runs of 36 frames (the layer set is fixed at a run's first frame). Same numbers as the report.
- Causes: (1) Joseph's open-front cloak: at the hip crease the thigh weight fell 0.9 -> 0 over ~15 cm, and the cloak front sits
  ~20 cm ahead of the hip joint, so in a 40-45 degree stride the rim strip at its front edge folded inside out (vertices 1.4 cm
  apart swapped) and the tunic seen in the opening counted as "out through the cloak"; (2) the sash tail hung 0-1 cm behind the
  cloak's front edge; (3) Mary: on the front/back midline seam a 50/50 left/right leg tie (broken by limit-4) made the seam
  'left thigh' on the tunic and 'right thigh' on the robe. The leg meshes, the leg slimming and the hip spacing are not involved.
- Fixes: waist-to-thigh blend 0.16 H from 0.03 H above the waist line (was 0.10 H from the waist line) plus 24 masked
  Laplacian passes in the hip-crease band, not above the waist (tunic, robe, cloak alike); below the waist the cloak copies the
  tunic's final weights (leg share = the tunic's); the sash tail moves 3.4 cm toward the centre (same shape, follows the body's
  front curve) and any part of it near/under the cloak takes the cloak's weights; the belt (m_g_sash, was rigid on Hips) takes
  the cloak's weights where the cloak is within 4-7 cm of it below the waist (its lower front edge now bends with the cloak's
  hip crease instead of cutting through it); cloak standoff over thighs/hips/torso >= 3.3 cm to every layer under it (now
  4.0 cm minimum, no push needed); midline seam: leg share x0.6 at |sin a| < 0.18, so the panel bone leads there.
- Look: faces, colours, proportions, hems unchanged; the only shape change is Joseph's sash tail, 3.4 cm toward the centre.
- Re-measure: scratch tool gatelayer.mjs (gate geom/regions code, layer + leg/leg self tests, run-aligned) - see the report.

## Engine rules (for Secondary.js / the natural stage; all are bone-local deltas: bone.quaternion = bindQuat * delta)
- Unposed secondary/twist bones = the v1 deformation of their parent, so a stage that ignores them still works.
- Grip: v1 curled all fingers with `HandIndex1`; on v3 drive `HandIndex1`, `HandMiddle1`, `HandRing1`, `HandPinky1` (and the
  2/3 joints, about the same local axis) - the old single-bone grip curls only the index on v3.
- Wrist roll r about the forearm axis: Hand gets r, `ForeArmTwist` gets 0.5 r (same axis). Upper-arm roll u: `ArmTwist` gets -0.5 u.
- Sitting / deep crouch: `RobeFront1` = 0.85 x thigh pitch, `RobeFront2` = -0.85 x thigh pitch (hangs from the knees);
  `RobeL1/R1` 0.45 x and `RobeL2/R2` -0.40 x (same for Cloak*). Springs (hem, veil, hair, beard, sash) add on top.

## Results (16 Dec 2026)
- `validate_rig.mjs`: PASS both (required bones, hierarchy, scale/rotation, core bind identical, weights sum 1 (worst 1.5e-7),
  0 vertices without influence, max 4, 0 rigid long-garment vertices below the hip, symmetry, 40 morphs same names, same
  meshes and vertex counts, glb-inspect parses).
- Stills `v3-stills/` (`<name>-v3-sheet.png`, `<name>-v1-sheet.png`; top row: rest front, rest side, deep knee, sit, sit with
  the panel rule (side, front), forward bend 60, arms overhead (front, back), walk (side, front); bottom row: fist, fist palm
  side, open, open palm side, cradle, cradle palm side, wrist roll 90, wrist roll from above). Identity: `identity-v1-vs-v3.png`
  (Cycles): face pixel difference 0.0 % (Mary and Joseph), Joseph body/side 0.0 %, Mary body/side about 2 % of pixels
  (hem 5.1 cm higher, ankles in skin tone).
- Foot probe, walk mid-stride side view, share of camera-facing vertices visible (`*-probe.json`): Mary v1 feet 0.48/0.49,
  shins 0/0.14 -> v3 feet 0.70/0.60, shins 0.23/0.15. Joseph (hem unchanged, 0.17 m) v1 shins 0.30/0.03 -> v3 0.27/0.0.
- Known: deep knee bend (thigh 95 deg, knee 125 deg) leaves a small crease at the back of Mary's robe at knee height;
  the fist is a soft cartoon fist (fingers bunch a little on the palm side); hand bones of the builder's thumb are short.
