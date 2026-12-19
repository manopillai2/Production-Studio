# Ep 58 cast: Mary and Joseph (ep 57 v3 drawn-face builder, re-dressed)

Build: `bash run.sh [mary joseph]` -> `storage/media/episode-58-cast/<id>.glb` (+ .blend, .info.json), served at `/media/episode-58-cast/<id>.glb`. Specs: `python make.py`.
Code: `build_cartoon.py` (rig, body, face, 26 bones, 40 face shape keys, same as ep 57 v3), `face57.py`, `cloth57.py` (Loft garments), `outfit58.py` (outfit_mary, outfit_joseph, `veil58`, `robe_w`), `v2lib.py`, `v2helpers.py`.
Stills: `blender -b --python stills.py -- <castDir> <outDir> face,body,side,back,hand,crouch,sit,stride,expr [mary,joseph]` (expr now has `sleepy`). Identity from ep 56 v6 specs; no `rig` clip row is needed: like ep 57 the engine loads the GLB by path (`Actor.load`).

| id | file | height | headRatio | build | arm (shoulder to wrist) | top | silhouette / colour |
|---|---|---|---|---|---|---|---|
| mary | mary.glb | 1.50 | 0.255 | 0.86 | 0.498 | ~1.53 (veil) | dusty-blue wool robe (side seams, stitched hem, never-level hem) over a cream linen under-tunic (hem and collar show), ivory head covering, dark-brown hair under it, warm-brown eyes, gentle smile, leather sandals |
| joseph | joseph.glb | 1.66 | 0.245 | 1.04 | 0.5655 | ~1.70 (hair) | beige linen tunic with a darker hem band, woven earthy-brown sash with a short tail, brown wool cloak open at the front, short brown hair, neat solid beard + moustache, gentle round brown eyes, sandals |

Engine loading (copy `Xmas57Stage.create`): `['mary', 1.50, 0.255, 0.86]`, `['joseph', 1.66, 0.245, 1.04]`; `a.k = 1; a.headHalf = h * hr * 0.53; a.belly = 0.1 * h * build * 0.82`, metalness 0, `measureBody(a)`. Head radii (x, y, z): Mary 0.179 / 0.191 / 0.191, Joseph 0.200 / 0.203 / 0.203.

Rig v3 (opt-in, natural stage only): `storage/media/episode-58-cast/v3/{mary,joseph}.glb` from `upgrade_rig_v3.py` (fingers, twist, robe/cloak/veil/hair/beard/sash chains, Spine1 skinned, Mary's hem +5.1 cm). See `RIG-V3.md`. The v1 files above are unchanged.

## What the engine must do
- Same bone names, 26 bones and 40 face shape keys as the ep 57 v3 cast; no HairL/HairR bones. Face layers `receiveShadow = false` (FACE-03).
- Garments: Mary `m_g_robe`, `m_g_tunic`, `veil`; Joseph `m_g_tunic`, `m_g_sash`, `m_g_sashtail`, `m_g_cloak`. One continuous surface per garment, plus snug sleeves (end 1 % short of the wrist). Do not look meshes up by name.
- Robes: below the hip the FRONT follows the thighs and shins (`robe_w`), the back keeps to the hips, so Mary sits on the bale and Joseph on the stool with the cloth over the knees (checked in the `sit` still). No kneeling (crouch <= 0.2 only).
- Mary's veil: one shell from the crown over the shoulders (hem at the back to the hip, at the front just under the collarbone), weighted Head above the neck and Spine2 below. Keep head yaw inside the normal gaze clamp; the shoulder drape follows the upper body, not the arms, so arms raised forward (holding the baby) should not lift above the shoulder line by more than ~30 degrees without a visual check.
- Joseph's cloak hem is 0.225 m above the floor at the front and longer at the back; his tunic hem 0.17 m (feet and sandals show).
- Hands: ep 56 v6 soft short five-finger hands in one skin tone, clear of the cuffs.

## Look fix (draft-1 review)
- Mary's veil texture is now painted over the whole shell (1.0 x 0.6 m UV): warm ivory #E9DFC8 base, fine linen weave, soft drape folds deepening toward the hem, a darker stitched hem band and a faint rolled edge at the face opening, albedo clamped to 0.93 (never pure white). Robe gets painted long vertical drape shading (lighter chest, darker hem). Geometry, bones, shape keys, height and file name unchanged.
- Joseph's tones (tunic #d9c398, hem band #a98a5a, cloak #6a4a30, sash #6e4a2c) are mid-value, no change needed.
