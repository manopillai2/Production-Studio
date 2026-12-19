# LOG-b-baby: ep 61 draft-11, stream BABY-MODEL (17 Dec 2026, 18:07-18:4x)

Brief (user): "the baby should be very detailed ... beautiful face ... slightly bigger ... the swaddle very much detailed. The baby is also a main character."

## What was built
| id | what | files |
|---|---|---|
| B11-1 | NEW detailed baby, procedural in Blender headless (no Meshy): drawn CAST-08 face (round head, soft cheeks with blush, big eyes: white, brown iris, pupil, two catchlights; EyelidL/R as separate skin lids with a dark lash line, rotate about the eye's x to open; brows; button nose; Mouth with shape keys `smile`, `open`; ears with an inner bowl; hair cap and a curled forehead wisp), tiny HandPeek (palm, 4 separate fingers with tips and nails, thumb, linen cuff), layered swaddle (Swaddle lathe with fine folds; WrapUnder + WrapOver crossing the chest, the over flap with a rolled edge; HemUnder / HemOver / HemWaist stitched border bands; Collar = folded edge round the face; Foot = gathered foot end). Woven plain-weave colour + normal texture (512 px, cream with a warm tint, no emission on cloth), stitched band texture. Shape keys on all cloth: `ChestSwell` (3.5 mm peak, = BREATH_AMP x wU x gTh baked), `Kick`. 44.3 k tris, 2.18 MB | `projects/ep61-away-in-a-manger-v2/chars/baby61.py` -> `storage/media/episode-61-cast/baby61.glb` (+ `baby61.blend`) |
| B11-2 | Size: built in the ep 58 baby frame at unit size, shown x1.17 by the group scale (0.52 m -> 0.61 m crown to feet; head 0.132 -> 0.154 m, still ~1/4 of the length) | `Manger61Baby.js` `BABY_K` |
| B11-3 | Manger61Baby.attachModel(root): removes the ep 58 meshes, puts the glb cloth in the group, the glb Head under the old neck (so the head roll / turn work), HandPeek in the old hand group (out / grip / finger twitch work); `_drive` maps the existing state each frame: eyes/flutter/blink -> lid rotation, smile / yawn+suck -> Mouth morphs, breath() -> ChestSwell, kick -> Kick, finger / thumb rotations copied. Vertex-displacement layer is off for the glb (soft = []) | `client/src/engine/Manger61Baby.js` |
| B11-4 | Outline kept honest for the bigger, thicker baby: sdf / undersideY / touch targets scale with k and include the cloth's measured reach per (u, th) bin (CLOTH table, 40x36, dilated 1 bin) and the face's reach per direction (headR). Measured: before this, glb vertices were up to 1.34 cm (hems) and 1.45 cm (chin) outside the analytic outline; after: no vertex > 0.2 cm outside (t 25, 40) | `Manger61Baby.js` |
| B11-5 | Grip points / lay path / hold for the new size: babyPose61 grip offsets x k, Mary's _holdPose clearance points x k (v2b-baby edit in Manger61.js), lay palms 4.5 mm higher for the glb (the undersideY window now sees cloth) | `Manger61Baby.js`, `Manger61.js` (2 small edits marked v2b-baby + import) |
| B11-6 | Stage creation loads `episode-61-cast/baby61` (try/catch: on failure the ep 58 baby stays). Fallback flag **M61_BABY_OLD** (env var, `window.M61_BABY_OLD`, or `?M61_BABY_OLD` in the URL) | `Manger61.js` line ~395 |
| B11-7 | baby-measure.mjs made size / cloth aware (B.k, clothOut, headR) | `v2/baby-measure.mjs` |

Backups: `*.bak-2026-12-17-v2b-baby` (Manger61Baby.js, Manger61.js, baby-measure.mjs).

## Before / after (node, v2/baby-measure.mjs 20-33 s at 12 fps + --late; before = M61_BABY_OLD=1)
| measure | before (ep 58 baby) | after (baby61, x1.17) | target |
|---|---|---|---|
| Mary left palm gap under him, support frames (132) | 1.10 cm | 1.14-1.17 cm | 0-1.5 |
| Mary right palm gap | 0.35 cm | 0.07 cm | 0-1.5 |
| deepest hand point in him (L / R), carry + lay | -0.75 / -0.54 cm | -1.37 / -0.95 cm | > -1.5 (gate) |
| hover > 2 cm frames | 0 | 0 | 0 |
| hay inside him at 33 s (27 722 pts) | 0 (0 through upper half) | 0 (0) | 0 |
| hay nest | 144 strands lowered, 13.6 cm max | 178 strands, 14.0 cm | - |
| head over hips (min / carry min) | 7.0 / 15.2 cm | 8.2 / 17.7 cm | head up |
| breathing amplitude / rate | 1.66 mm, 34 / min | 1.94 mm, 34 / min | - |
| eye openings in 60 s | 5 | 5 | - |
| late: Mary hands min (L 229.07 / R 45.35) | -0.68 / -1.81 cm | -0.55 / -0.26 cm | > -1.5 |
| stroke / tuck palm gap | 0.22-1.01 cm | -0.07-1.06 cm | 0-1.5 |
Mary's knees / pelvis / trunk unchanged (62.9 deg, 5.5 cm, 32.8 deg).

Gate replica (check.mjs --gate 20-48 s, 4 fps, mary + joseph): see section below (filled when it finished).

## Viewed / not viewed
- Viewed: Blender EEVEE stills of the model alone (white light): `v2/baby61/baby61_face.png` (asleep, lids shut), `baby61_face_open.png` (lids open, smile), `baby61_full*.png`, `baby61_top*.png`.
- NOT viewed: the model in the three.js stage (no vite / no server this round): lid open angle on the stage, morph look, texture tiling scale, shadows, how it reads at 640x360. The lead's render is the first look. Predicted only: the hand-to-baby gaps in the real check-clipping gate (replica numbers above).
## Known issues / not done
- Faces: the blush discs and cheek bumps read a little "stuck on" in the close still; the mouth is a small lens (smile key 0.3 at rest). Worth a look in the close shot 07 B (24-29 s).
- The Kick shape key is baked on one side only (th +0.7); the old layer chose either side.
- Wrap edges show small jagged shadow at the WrapUnder end (top view).
- Fingers: deepest hand point in him is now -1.37 cm (left, 31.17 s, as the palm slides out): under the 1.5 cm gate threshold but with less margin than before.
