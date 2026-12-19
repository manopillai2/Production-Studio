# Ep 64 cast ("Goodnight, Meadow"): teo64, granny64, babybunny64
Files in `storage/media/episode-64-cast/` (served at `/media/episode-64-cast/`): `v3/teo64.glb` (59 bones), `v3/granny64.glb` (71 bones) and plain `granny64.glb` / `teo64.glb` (26 bones, the contract's drawn rig), `babybunny64.glb` (26 bones). Each has `.blend` and `.info.json`.
Build: `bash run.sh [teo64 granny64]` (Blender 5.3 headless, one at a time), `upgrade_rig_v3.py` for the v3 files, `bunny64.py` for the bunny. Code: `build_cartoon.py` (ep 60 copy), `outfit64.py` (helpers copied from ep 60/61 + `outfit_teo64`, `outfit_granny64`, `sock64`, `moon_print`, `dot_print`), `bunny64.py`, stills `stills.py` / `bunny64_stills.py`, `measure64.py` -> `measure64.json`, `RIG-ROWS.json` (rig clip rows for the lead). Stills in `stills/`.
Faces: the ep 57 v3 drawn face of Teo (ep 61 `teo61.json` numbers) and Granny (ep 60 `granny.json`), identical face shapes (CAST-08). Same 40 face shape keys.
Every movement of these characters is **untested in the Lab; v1 is its first review.**

## Measured (rest pose, metres, y up, feet on 0; `measure64.json`, from the v3 GLBs)
| | teo64 | granny64 |
|---|---|---|
| height (crown of the head) | 0.900 (curls to 0.937) | 1.450 (bun pins to 1.557) |
| head ratio (chin to crown / height) | 0.40 spec (0.364 neck-joint to crown) | 0.27 spec |
| head radii x / y / z | 0.2046 / 0.180 / 0.180 | 0.2165 / 0.1958 / 0.1958 |
| eye centre height, half-gap | 0.698, 0.0675 | 1.234, 0.0866 |
| shoulder joint y, x | 0.495, +-0.094 (span 0.189) | 0.986, +-0.147 (span 0.294) |
| arm (shoulder to wrist joint) / upper / fore | 0.2445 / 0.128 / 0.117 | 0.4627 / 0.242 / 0.221 |
| elbow y, wrist y (arms down) | 0.394, 0.302 | 0.795, 0.621 |
| hand length (wrist joint to fingertip) | 0.081 | 0.132 |
| hips joint y (standing) | 0.2115 | 0.4495 |
| thigh (hip to knee) / shin (knee to ankle) | 0.097 / 0.074 | 0.207 / 0.178 |
| knee y, ankle y (standing) | 0.114, 0.041 | 0.243, 0.065 |
| hip span | 0.113 | 0.175 |
Toddler reach limit (contract): arm tip <= shoulder + 0.15 m = y 0.645 for Teo; his straight-arm reach from the shoulder is 0.2445 + hand 0.08.

**Seat-related (PERFORMANCE builder; PLAN-B must verify in the engine, nothing here is Lab-tested):**
- Granny seated, thighs level and shins vertical: hip joint at about **0.24 m** above the floor (ankle 0.065 + shin 0.178), knee 0.207 m in front of the hip at about 0.24 m; the seat top sits roughly 0.07 m below the hip joint (about 0.17 m), so the bench seat height should be taken from the ep 60 Granny as the contract says (same body, same legs). Her thigh is 0.207 and shin 0.178 m: the PLAN set pelvis (-1.14, seat, -0.15) is the hip joint, so with a bench seat at s the hip joint is about s + 0.07 m. Her dress is a calf-length skirt weighted half onto the legs (`skirt_w`), so a sit carries the hem (still `granny64-sit.png`: clean, the hem rides the thighs).
- Granny's shoulder to a point 0.42 m forward is inside her arm: 0.4627 m; seated her shoulder is hip + 0.536 m (0.986 - 0.4495) = about 0.78 m above the floor at a 0.24 m hip joint.
- Teo floor-sit / recline: thigh 0.097, shin 0.074, so seated on the mattress (top 0.03) the hip joint is about 0.112 m up (0.04 + 0.074 shin, thighs level); eyes then at about 0.112 + (0.698 - 0.2115) = 0.60 m with an upright spine. His torso (hip to shoulder) is 0.283 m, neck joint 0.536.

## teo64 (rig v3, 0.90 m; 59 bones = 26 core + 4 twist + 27 finger + 3 hair; no Robe chains because nothing hangs below the hip)
- Top: sky-blue brushed-cotton pyjama top, ONE loft (`g_pyjtop`), smooth loose front (folds 0.010, no pockets), hip-length hem with a stitched hem band, painted button placket with two cream piping lines (piping tubes `pipe-1/1`), five cream four-hole buttons, navy piped collar band (`g_collar`), yellow quilted star patch (stitched edge) on his left chest, long sleeves that stop 0.010 H before the wrist (`SNUG`) with navy rib cuffs and a cream seam.
- Trousers: pale-yellow brushed cotton with a blue crescent-moon print: one seat loft (`g_pyjseat`, under the top) joined at the hip to two long loose legs (`leg57`) ending in blue rib ankle cuffs; moon print painted, weave and seams painted (CAST-09).
- Slipper-socks: coral knit (`sock64`), cream sole and non-slip dots on the toe, peach cuff roll.
- Curly mop copied from teo61.
- Face: drawn, one face style (CAST-08). Sleepy blink: `eyeBlinkLeft/Right` (still `teo64-x_blink.png`).
- Known: hands are the soft v3 hand, one skin tone (still `teo64-hand.png`); sock cuffs are chunky (0.02 m tall roll).

## granny64 (26-bone drawn rig in `granny64.glb`, 1.45 m; also v3 with fingers/Robe chains in `v3/granny64.glb`)
- Dusty-rose `#C98B8F` cable-knit cardigan (open front, rib bands, **five wooden two-hole buttons** `#B9854E`, below-elbow snug sleeves with rib cuffs); navy `#24366B` white-dotted house-dress as ONE loft (bodice and calf-length skirt, small round white collar); cream knit shawl `#F4E9D2` (one loft over the shoulders, open V front, longer at the back, rib border with an eyelet row); sheepskin slippers (tan suede `#D9B48A`, cream fleece roll, bare shins); grey bun with two wooden pins, soft parting.
- Closed smile in the rest face (`restSmile`), never sings. The shawl reads as a short cape/vest in the plain front still; it is a flat knit sheet, no fringe.

## babybunny64 (`bunny64.py`, 26 bones, 33.5 k triangles, 3 materials: fur (vertex colour), dark eye, catchlight)
- Bind pose = SITTING. Head top **0.240 m**, ear tips **0.370 m** (measured, `.info.json`), feet on y 0.
- Look: cream-white coat, caramel saddle on the back and haunch tops, caramel ear tips, pink inner ears, big dark eyes with two catchlights, tiny pink nose with glint, six cream whiskers (skinned to `Nose`), cotton-puff tail, soft fur clumps and cheek tufts (no spikes), cream paws with three pink toe dots.
- Bones (quadruped family names): `Hips, Spine, Chest` (ribcage; scale it for breathing), `Neck, Head, EarL, EarL2, EarR, EarR2` (ear in two segments, bend at 0.29 m), `FrontLegL/R, FrontLwrL/R, FrontPawL/R, RearUprL/R, RearLwrL/R, RearPawL/R, Tail1`; new: `Nose` (twitch, sniff, whiskers), `Jaw` (yawn: the chin drops and the dark mouth cavity shows), `LidL/LidR` (toon eyelids).
- **Eyelids:** bind = open (the lid shell sits inside the head). Rotate `LidL/LidR` about the bone's X axis by **+170 deg** to sweep the lid over the eye (closed; -170 sweeps the wrong way and does not cover it; 90 = half closed per the test). Blink = 0 to 170 and back; "drowsy" = slow long blinks and head tilts only (CAST-08), no lowered upper lids.
- **Yawn:** `Jaw` about -50 deg, `Head` about -22 deg, `Neck` -8 (still `bunny64-pose-yawn2.png`). **Sniff:** `Head` -12, `Nose` -18. **Head on paws:** `Neck` +28, `Head` +38, `Chest` +14, `Spine` +10. **Loaf:** `FrontLeg*` +55, `FrontLwr*` -95 (paws tucked), `Chest` +10. **Hop:** `Hips` -26, `Spine` +14, `RearUpr*` +60, `RearLwr*` -50, `FrontLeg*` -35. All rotations are about the bone's world X through its head, as in `bunny64_stills.py` (`POSES`); the engine's `A.turn` signs must be checked in the first still (untested in the Lab). Curl, nibble and dream twitch are combinations of the same bones (Spine/Neck/Head pitch, Nose, ears) and were not separately posed.
- Fur breathing: `Chest` scale 1.0 to about 1.04 sideways and 1.03 up at 30-60/min (the ribcage chunk and bib are on `Chest`; the body pear shares `Hips/Chest/Spine`).
- Beside Teo (CAST-05): `stills/bunny64-beside-teo.png` and `-close.png`.
