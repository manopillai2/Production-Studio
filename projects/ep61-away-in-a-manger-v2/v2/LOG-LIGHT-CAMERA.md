# Ep 61 v2: LIGHT-CAMERA log (user item 7)

Workstream LIGHT-CAMERA, 17 Dec 2026. The brief is user item 7: "Improve the nighttime atmosphere with soft moonlight, warm lantern lighting and subtle shadows. Reduce excessive glow around the baby and avoid overpowering light beams. Make the manger the emotional focal point. Correct obstructed characters, excessive cropping and distracting foreground objects."

**What was measured and what is predicted.**
- BEFORE light numbers are MEASURED from `v2/BEFORE-preview-v1.mp4`: 3 stills per shot at u 0.2, 0.5 and 0.8, 225 stills in all.
- AFTER light numbers are PREDICTED. This stream may not build or render, so nothing could be rendered. The lead must measure them on the next preview (see "For the lead" at the end).
- Camera numbers are MEASURED, before and after, on the real baked stage with `v2/camera-audit61.mjs`. That audit runs the same node stage as check.mjs, with real rigs, the set, the baby and the animals.

## Files changed (backups use the suffix `.bak-2026-12-17-v2-light`)

| file | what changed |
|---|---|
| `projects/ep61-away-in-a-manger-v2/direction.mjs` | Night light presets, glow and bloom clamps, shaft strengths, and sky-shot exposure and vignette. 37 lenses changed; each changed shot line has a `// v2-light: was ...` note. Also: the positions-dump reader (`POSD` / `wherePos`, which uses the face direction), the `AUDIT=` camera audit, the `JSON_ONLY=1` mode, and a `doveCircle` point. |
| `projects/ep61-away-in-a-manger-v2/shots.json` | Regenerated with `JSON_ONLY=1 node direction.mjs`. The studio API was NOT written (see "For the lead"). |
| `client/src/engine/Manger61Set.js` | Lamps, lantern ground pools (`lightPool`), the gate lamp light, and lower hay glow, manger light and halo. All marked v2-light. |
| `client/src/engine/Manger61Sky.js` | Narrower and fainter Star beam that fades by 249.5 s, a smaller Star flare while the beam is on, and the night dome top raised from #34449E to #4252B4. |
| `docs/learnings/scenes.md` | "Light and camera stream" block under "## Ep 61 v2 pass (17 Dec 2026)". |
| new: `v2/camera-audit61.mjs` | The real-stage camera audit: crop, obstruction, face angle and foreground. |
| new: `v2/positions61.mjs` | Writes `v2/measure/positions61.json`: the baked hips, head top, root heading, feet and face direction at 4 fps. |
| new: `v2/measure/camera-audit-before.*`, `camera-audit-after.*` | The audit results. |

Not edited: `Manger61Flora.js` (backup taken, no change needed; see L-14), `clipping-contacts.json`, and any performance code.

## Issue table

Each row gives the time and shot, what was wrong, the cause, the fix, and the before and after measurements (B = before, A = after).

| id | time / shot | wrong | cause | fix | before -> after | unresolved |
|---|---|---|---|---|---|---|
| L-01 | 1:05-4:49, all night shots | The night read as bright as day. | Hemisphere 0.72-0.80 and environment 0.45 filled every shadow; exposure 1.04-1.08. | Night presets S2x/S2i: hemisphere 0.50-0.52, environment 0.26-0.28, cool moon key 1.3-1.45 (the shadow caster), cool rim, exposure 1.00, vignette 0.20-0.24. S3/S4/S5 derived from these. | B (measured): night-interior luma 133.7 (min 110), night-exterior 120.1. A (PREDICTED): about 100-112 interior, 95-105 exterior. | Needs a render to measure. If faces go under about 70 luma, raise hemisphere `hi` in S2i by 0.05 steps. |
| L-02 | lanterns, 1:05 on | No warm light pools; the lanterns were sprites only. | Glow sprites only, and the lamp point lights were too weak (0.45). | Stable lamps 0.85, colour #ffe2bf. A `lightPool` additive ground disc under each lantern (r 0.55 + 0.3·height, opacity 0.20-0.22, `noCollide`). A warm gate lamp light (0.7) once the gate lanterns light at 84.31. | B: no pools. A (PREDICTED): small warm pools, frame R/B kept 0.85-1.3. | Night-interior R/B was already 1.18 (max 1.30, shot 35). Watch that the warm lamps do not push interiors over 1.3. |
| L-03 | B shots 12, 15, 21, 34, 39, 49, 55, 59, 67, 74 | Too much glow round the baby. | Halo opacity 0.5-1.0, hay glow 0.9, manger light 2.4, bloom 0.30-0.40 with threshold 0.84. | Halo 0.16-0.30. Hay glow 0.32. Manger light 0.35 (lying) + 1.4 (hay pulse), easing to 70 % after 276 s. Bloom at most 0.12 with threshold at least 0.93 for B, C and GF shots. | B (measured): manger-region luma ≥ 235 averaged 5.8 % of the region, worst 15.1 % (74), 11.7 % (67), 11.6 % (55). Whole-frame luma ≥ 240: 4.17 / 3.38 / 2.54 %. Baby peak 250+ in 97 % of stills. A (PREDICTED): region hot under 1 %, whole frame under 0.5 %. | Needs a render. The white swaddle may still clip; if it does, lower `grade.exposure` for family B only. |
| L-04 | Star beam, 3:53-4:10 (shots 60-65) | The light beam overpowered the picture. | Cone radius 0.18 -> 3.6 at alpha 0.5, ground pool 0.5, Star flare ×3.0. | Cone 0.14 -> 2.3, alpha ×0.16, pool 0.14, fade out 246.5-249.5 s (was 262-268 to 30 %), flare 1.2 and halo 0.6 while the beam is on. | B (measured): shot 60 manger-region hot 5.0 %, shot 65 luma 95 with R/B 0.84. A (PREDICTED): a faint shaft. | Needs a render. |
| L-05 | screen shafts 9, 28, 37, 44, 64, 71 (0.25-0.4), 60 (0.35-0.5), 75 (0.3) | Strong god rays. | `hq.shaft` k. | k 0.14; shot 60 0.16-0.22; shot 75 0.18. Shot 37 no longer has a Star or shaft (it is the dove shot now). | B: 8 shafted shots. A: 7, all ≤ 0.22. | None. |
| L-06 | sky shots 9, 28, 37, 44, 60, 71 | Top band darker than the night floor #34449E. | The grade and vignette darkened the dome: measured #283990-#2D3D93, luma 58-62. | Dome top #4252B4, mid #5E68C2 (#6470C4 at dawn); exposure at least 1.04 and vignette at most 0.16 for families SK, SE and H; fog/background colour #4252B4. | B (measured): top band luma 58-62. A (PREDICTED): about 72-80, at or above #34449E (luma 71). | Sky-dominated shots will still read R/B 0.44-0.69, under 0.85. This is inherent to a blue night sky filling 70-90 % of the frame. The 0.85-1.3 band can only hold where the frame is not mostly sky. Accepted; flagged for the lead and the user. |
| C-01 | 0:00 shot 01 | Children tiny and far away, Teo exactly behind Ama. | The lens was 11 m south-east, and the children stand on a south-east to north-west line. | Lens (-5.9,4.0,9.8) -> (-6.1,4.0,9.5), fov 44, the best of five lenses tried on the real stage. | obs 1.00 (Teo behind Ama) -> 0.33 (Pip a third behind the well, back to the lens at the loaf basket); faces Ama 6 deg, Teo 49 deg | Pip 0.33 hidden by the well |
| C-02 | 0:07 shot 03 | Teo cut in half at the right edge. | The look sat 1 deg inside his body. | Look turned 7 deg west. Teo is fully out and Pip with the loaf is the frame. | | |
| C-03 | C shots 11, 17, 30, 58 | Joseph's face cut by the right edge. | fov 28-29 centred on Mary. | Two-shots at fov 34 with both faces whole. | | |
| C-04 | B shots 12, 15, 21, 34, 39, 49, 55, 59, 67, 74 | Mary's head cut by the top edge; a white hay wall in front. | The lens at 1.2-1.95 m looked down on the manger at fov 28-30. | Lens at about 1.1 m, look at 1.0 m, fov 34-36, alternating east and west of the manger, so Mary's face is in the top third. Shot 12 is now from the east, so her arm is no longer a blur. Shot 59 was 1.95 m high and steep with Teo as a cut-off mass; it is now at 1.1 m. | | |
| C-05 | 0:57 shot 16 (bridge) | Children in profile behind a big white bridge kerb. | The side-on lens was beside the walk with the kerb 1 m away. | A lead track from just outside the gate, ahead of the walk and 2.3 m up, (-5.6,2.3,-0.2) -> (-5.6,2.3,-0.6). They come over the bridge face-on, and Pip (taller than Teo) shows over him. | obs 0.93 -> 0.40; faces 47-86 -> 12-15 deg | Pip still 40 % behind Teo: they walk in single file (performance) |
| C-06 | 1:08 shot 19 | The children stood in one line pointing at the lens. | The lens was on their line. | Due east and square to their line: (-2.2,2.6,-0.45), pitch 34 deg. | | |
| C-07 | 1:20 shot 22 | West fence and flower bed in the bottom-right corner, 1.1 m from the lens. | The rise started at 1.2 m. | Rise 1.5 -> 2.2 m. | | |
| C-08 | 1:39 shot 27 | Pip's head out of frame. | The look was 0.2 m too far west. | Look +0.2 m east, fov 50. | | |
| C-09 | 2:18 shot 37 | Doves unreadable, about 2 % of the frame. | The lens was 7.6 m away at fov 54. | (1.5,2.25,-1.2) at fov 32, 5 m away: about 10 % of the frame height. No Star and no shaft. | | |
| C-10 | 2:21-4:25 shots 38, 42, 45, 52, 57, 61, 62, 64, 69 | Ama's hips or head behind Pip. | Ama stands exactly north of Pip (both at x 1.38), so every yard lens put her behind him. | South-west and west lenses (38, 45, 52, 57, 61, 62 arcs west, 64). 42: from the south-east of the front, because Pip turns east to step back. 69: compromise, 8.6 deg apart. | | |
| C-11 | 2:29 shot 40 | The pale bridge deck filled the bottom-right corner. | Lens position. | (-9.4,1.9,-3.4); the bridge is out of frame. | | |
| C-12 | 3:02 shot 48, 3:27 shot 54 | Kitten basket a foreground mass; Teo in profile. | The lens was west of the lane, beside the basket. | 48 at (-0.9,0.8,-3.0); 54 at (0.6,0.95,-3.1). The basket is out of frame. | | Teo walks back west at 207.5-209.5 (face -75 to -88) and faces east the rest of the time, so in 54 he turns from the lens for about 2 s. That is performance. |
| C-13 | 4:04 shot 63 | The gate leaf was a white bar 0.35 m from the lens. | Lens position. | (-2.6,0.5,-1.6); the leaf is behind Biscuit. | | |
| C-14 | 4:25 shot 70 (CLIMAX) | Pip's head out of frame for the whole shot; Teo cut. | fov 38 centred 0.5 m west. | (-0.2,1.3,-3.4), look (-0.05,0.9,-6.5), fov 38: 0.55 m back and 0.25 m higher. The lamb and the cow stay outside the edges (gate check). | crop 0.27 -> 1.00, obs 0.07 -> 0.20 (Ama's hips behind Pip; her head shows over his) | Tight by design; check the strip. |
| C-15 | 4:30 shot 71 | Empty sky: no stable, no people, no readable doves. | The lens was high and looked up into open sky. | From the south yard looking up (-1.5,1.6,4.0): the roof, the circling doves 4-6 m away and the Star. | | |
| C-16 | 4:33 shot 72 | Cypress CY1 a dark column over the left third. | Lens position, fov 46. | (-14.6,2.4,0.5), fov 34, so the shutter SH1 is larger. | | |
| L-14 | reeds near shots 1, 2, 4, 10, 13, 16 | The direction gate flags stream-bank reeds between the lens and legs. | Reeds 0.78-1.13 m off the stream line. | No Flora edit. The real-stage audit counts reeds as set meshes; see the audit table. | | If the strips show reeds over faces, thin `buildStreamPlants` within 2 m of the marks (decoration only). |

## Camera audit: real stage, before vs after (the 37 changed shots)

| shot | B crop | B obs | B fg | A crop | A obs | A fg | after, per person (crop/obs, hidden by) |
|---|---|---|---|---|---|---|---|
| 01 | 1.00 | 1.00 | 0.00 | 1.00 | 0.33 | 0.00 | mary 1.00/0.00 {baby:7,manger:3}; joseph 1.00/0.13 {manger61:1,manger:3,baby:1}; ama 1.00/0.00; pip 1.00/0.33 {manger61:5}; teo 1.00/0.00 |
| 03 | 0.53 | 0.00 | 0.12 {manger61:71} | 1.00 | 0.00 | 0.13 {manger61:73} | pip 1.00/0.00 |
| 11 | 0.20 | 0.00 | 0.00 | 0.60 | 0.00 | 0.00 | mary 0.60/0.00 {baby:1}; joseph 0.73/0.00 |
| 12 | 0.67 | 0.00 | 0.00 | 0.73 | 0.00 | 0.00 | mary 0.73/0.00 {manger:1,baby:1} |
| 15 | 0.73 | 0.00 | 0.00 {hayManger:1} | 0.67 | 0.00 | 0.00 {hayManger:2} | mary 0.67/0.00 {baby:1} |
| 16 | 1.00 | 0.93 | 0.00 | 1.00 | 0.40 | 0.00 | ama 1.00/0.00; pip 1.00/0.40 {teo:6}; teo 1.00/0.00 |
| 17 | 0.73 | 0.00 | 0.00 | 0.73 | 0.00 | 0.00 | mary 0.73/0.00 {manger:1,baby:1}; joseph 0.93/0.00 {manger:3} |
| 19 | 1.00 | 0.87 | 0.00 | 1.00 | 0.00 | 0.00 | ama 1.00/0.00; pip 1.00/0.00; teo 1.00/0.00 |
| 21 | 1.00 | 0.00 | 0.00 {hayManger:2} | 0.73 | 0.00 | 0.00 | mary 0.73/0.00 {manger:1,baby:1} |
| 22 | 1.00 | 0.00 | 0.00 | 1.00 | 0.00 | 0.00 |  |
| 27 | 1.00 | 0.07 | 0.00 | 1.00 | 0.07 | 0.00 | mary 1.00/0.00 {manger:5}; joseph 1.00/0.07 {manger:5,baby:1}; ama 1.00/0.07 {pip:1}; pip 1.00/0.00; teo 1.00/0.00 |
| 30 | 0.33 | 0.00 | 0.00 | 0.60 | 0.00 | 0.00 | mary 0.60/0.00 {baby:1}; joseph 0.60/0.00 |
| 34 | 0.53 | 0.09 | 0.00 {hayManger:2} | 0.73 | 0.18 | 0.00 | mary 0.73/0.18 {manger:1,hayManger:2} |
| 37 | 1.00 | 0.00 | 0.00 | 1.00 | 0.00 | 0.00 |  |
| 38 | 1.00 | 0.60 | 0.00 | 0.93 | 0.07 | 0.00 | mary 1.00/0.00 {manger:5,baby:1}; joseph 1.00/0.00 {manger:5}; ama 1.00/0.07 {pip:1,manger:1}; pip 1.00/0.00; teo 0.93/0.00 |
| 39 | 1.00 | 0.00 | 0.00 {hayManger:1} | 0.73 | 0.00 | 0.01 {teo:7} | mary 0.73/0.00 {manger:1,baby:1} |
| 40 | 1.00 | 1.00 | 0.00 | 1.00 | 0.00 | 0.00 |  |
| 42 | 1.00 | 0.80 | 0.00 | 1.00 | 0.27 | 0.00 | mary 1.00/0.00 {manger:5,baby:1}; joseph 1.00/0.27 {pip:4}; ama 1.00/0.07 {pip:1}; pip 1.00/0.00; teo 1.00/0.00 |
| 45 | 1.00 | 0.33 | 0.00 | 1.00 | 0.13 | 0.00 | mary 1.00/0.00 {manger:4,baby:1}; joseph 1.00/0.00 {manger:3}; ama 1.00/0.13 {pip:2,manger:1}; pip 1.00/0.00; teo 1.00/0.00 |
| 48 | 0.93 | 0.07 | 0.00 | 0.93 | 0.07 | 0.00 | mary 1.00/0.00 {manger:4,baby:1}; joseph 0.93/0.07 {manger:4,baby:1}; teo 1.00/0.00 |
| 49 | 0.13 | 0.00 | 0.01 {hayManger:4} | 0.73 | 0.00 | 0.00 {hayManger:1} | mary 0.73/0.00 {manger:2} |
| 52 | 0.73 | 0.27 | 0.00 | 1.00 | 0.07 | 0.00 | mary 1.00/0.00 {manger:5,baby:1}; joseph 1.00/0.00 {manger:5}; ama 1.00/0.07 {pip:1}; pip 1.00/0.00; teo 1.00/0.00 |
| 54 | 1.00 | 0.07 | 0.00 | 1.00 | 0.00 | 0.00 | mary 1.00/0.00 {manger:5,baby:2}; joseph 1.00/0.00 {manger:4}; teo 1.00/0.00 |
| 55 | 1.00 | 0.00 | 0.00 {hayManger:2} | 0.73 | 0.08 | 0.00 {teo:1} | mary 0.73/0.00 {manger:1,baby:1}; joseph 0.87/0.08 {baby:1,manger:2} |
| 57 | 1.00 | 0.20 | 0.00 | 1.00 | 0.07 | 0.00 | mary 1.00/0.00 {manger:3}; joseph 1.00/0.00 {manger:4}; ama 1.00/0.07 {pip:1}; pip 1.00/0.00; teo 1.00/0.00 |
| 58 | 0.53 | 0.00 | 0.00 | 0.60 | 0.00 | 0.00 | mary 0.67/0.00 {baby:2}; joseph 0.60/0.00 |
| 59 | 0.87 | 0.08 | 0.00 | 0.60 | 0.00 | 0.00 | mary 1.00/0.00 {manger:5,baby:1}; joseph 0.80/0.00 {manger:5}; teo 0.60/0.00 |
| 61 | 1.00 | 0.13 | 0.00 | 1.00 | 0.07 | 0.00 | mary 1.00/0.00 {manger:2,baby:1}; joseph 1.00/0.00 {manger:5}; ama 1.00/0.07 {pip:1,manger:1}; pip 1.00/0.00; teo 1.00/0.00 |
| 62 | 1.00 | 0.07 | 0.00 | 1.00 | 0.13 | 0.00 | mary 1.00/0.00 {manger:4,baby:1}; joseph 1.00/0.00 {manger:5}; ama 1.00/0.13 {pip:2}; pip 1.00/0.00; teo 1.00/0.00 |
| 63 | 1.00 | 0.00 | 0.15 {terrain:88} | 1.00 | 0.00 | 0.19 {terrain:89,dog:20} |  |
| 64 | 1.00 | 0.80 | 0.00 | 1.00 | 0.13 | 0.04 {manger61:24} | mary 1.00/0.13 {manger:3,baby:1,teo:2}; joseph 1.00/0.00 {manger:3}; ama 1.00/0.00 {manger:2}; pip 1.00/0.00; teo 1.00/0.13 {kitten:2} |
| 67 | 1.00 | 0.00 | 0.00 | 0.73 | 0.00 | 0.00 | mary 0.73/0.00 {manger:1,baby:2} |
| 69 | 1.00 | 0.27 | 0.00 | 0.93 | 0.07 | 0.00 | mary 1.00/0.00 {manger:6}; joseph 1.00/0.00 {manger:5}; ama 1.00/0.07 {pip:1}; pip 0.93/0.00; teo 1.00/0.00 |
| 70 | 0.27 | 0.07 | 0.00 | 1.00 | 0.20 | 0.00 | mary 1.00/0.00 {manger:5,baby:1}; joseph 1.00/0.00 {manger:5}; ama 1.00/0.20 {pip:3}; pip 1.00/0.00; teo 1.00/0.00 |
| 71 | 1.00 | 0.00 | 0.00 | 1.00 | 0.00 | 0.00 |  |
| 72 | 1.00 | 0.00 | 0.00 | 1.00 | 0.00 | 0.00 |  |
| 74 | 0.60 | 0.00 | 0.01 {hayManger:4} | 0.73 | 0.00 | 0.01 {teo:7} | mary 0.73/0.00 {manger:1,baby:1}; joseph 0.80/0.00 {manger:3} |

The audit measures people only. Doves (37, 71), the bridge deck (40), the fence (22) and the cypress (72) were checked against the lens geometry, not by this audit. The B-shot crop of 0.73 is the head-and-chest framing (the hips and legs are out of frame on purpose); whether Mary's head is inside the top edge must be confirmed on the strip. "manger61" is the generic name of set meshes (the well, the garden wall and the basket stand).

Notes on the measures:
- crop = the share of 15 body points inside the frame, worst person, worst of u 0.1, 0.5 and 0.9.
- obs = the share of in-frame points hidden by the set, another person or an animal. The manger and the baby in Mary's arms do not count.
- fg = the share of a mid-shot 32×18 ray grid that hits something within 1.5 m.
- Close-up families (B and C) are framed head and chest on purpose, so their crop is low by design. Read their head column instead.

## Face angles (degrees between the face direction and the lens, mid-shot; from `DRY=1 node direction.mjs`, real positions)

| shot | before | after |
|---|---|---|
| 01 | mary 81, joseph 50, ama 22, pip 122, teo 63 | mary 67, joseph 36, ama 6, pip 133, teo 49 |
| 03 | pip 43, teo 179 | pip 43 |
| 11 | mary 2, joseph 15 | mary 2, joseph 16 |
| 12 | mary 35, joseph 19 | mary 37 |
| 15 | mary 40 | mary 3 |
| 16 | ama 60, pip 47, teo 86 | ama 15, pip 13, teo 12 |
| 17 | mary 19, joseph 8 | mary 22, joseph 6 |
| 19 | ama 15, pip 15, teo 16 | ama 43, pip 48, teo 55 |
| 21 | mary 4 | mary 19 |
| 22 | - | - |
| 27 | mary 8, joseph 23, ama 45, pip 71, teo 82 | mary 8, joseph 23, ama 45, pip 71, teo 82 |
| 30 | mary 14, joseph 2 | mary 14, joseph 27 |
| 34 | mary 30, teo 24 | mary 29, joseph 36, teo 29 |
| 37 | mary 10, joseph 24, ama 49, pip 65, teo 92 | mary 14, joseph 45, ama 69, pip 86, teo 62 |
| 38 | mary 8, joseph 30, ama 51, pip 73, teo 70 | mary 31, joseph 7, ama 27, pip 46, teo 94 |
| 39 | mary 21, teo 23 | mary 14, teo 50 |
| 40 | mary 63, joseph 25, ama 4, pip 42, teo 148 | pip 35 |
| 42 | mary 13, joseph 15, ama 33, pip 120, teo 107 | mary 30, joseph 57, ama 76, pip 70, teo 62 |
| 45 | mary 15, joseph 22, ama 49, pip 100, teo 93 | mary 28, joseph 9, ama 36, pip 87, teo 108 |
| 48 | mary 24, joseph 6, teo 101 | mary 10, joseph 17, teo 82 |
| 49 | mary 21, teo 100 | mary 30, teo 105 |
| 52 | mary 34, joseph 60, ama 74, pip 124, teo 109 | mary 23, joseph 6, ama 20, pip 60, teo 46 |
| 54 | mary 21, joseph 9, ama 26, pip 47, teo 72 | mary 10, joseph 36, teo 109 |
| 55 | mary 2 | mary 16, joseph 3 |
| 57 | mary 10, joseph 20, ama 37, pip 73, teo 71 | mary 20, joseph 11, ama 28, pip 63, teo 83 |
| 58 | mary 18 | mary 16, joseph 37 |
| 59 | mary 12, joseph 18, teo 56 | mary 10, joseph 18, teo 61 |
| 61 | mary 10, joseph 18, ama 40, pip 77, teo 70 | mary 23, joseph 5, ama 26, pip 62, teo 85 |
| 62 | mary 23, joseph 15, ama 36, pip 43, teo 83 | mary 14, joseph 22, ama 43, pip 51, teo 73 |
| 63 | - | - |
| 64 | mary 5, joseph 46, ama 69, pip 114, teo 63 | mary 39, joseph 3, ama 25, pip 68, teo 112 |
| 67 | mary 20, joseph 5 | mary 9, teo 27 |
| 69 | mary 9, joseph 21, ama 36, pip 62, teo 79 | mary 7, joseph 16, ama 25, pip 47, teo 67 |
| 70 | mary 3, joseph 19, ama 34, pip 44, teo 74 | mary 1, joseph 24, ama 40, pip 52, teo 74 |
| 71 | mary 28, joseph 21, ama 52, pip 62, teo 103 | mary 20, joseph 28, ama 58, pip 68, teo 95 |
| 72 | - | - |
| 74 | mary 30, teo 34 | mary 3, joseph 6 |

Only people inside the horizontal frame are listed. This table uses the lens position at mid-shot (the look does not change face angles). Trade-off in shot 19: v1 had the children facing the lens (15 deg) but stacked one behind another; the new lens separates them at 43-55 deg.

## Shot lengths (unchanged; no timing edits)

01 3.68, 02 3.91, 03 3.90, 04 4.55, 05 4.94, 06 3.92, 07 3.60, 08 4.35, 09 3.05, 10 4.10, 11 4.00, 12 3.84, 13 3.06, 14 3.00, 15 3.10, 16 4.10, 17 3.50, 18 3.91, 19 3.93, 20 3.76, 21 3.56, 22 3.24, 23 3.38, 24 4.46, 25 4.76, 26 3.60, 27 2.75, 28 3.39, 29 3.66, 30 3.40, 31 4.90, 32 3.70, 33 3.70, 34 3.30, 35 5.50, 36 4.50, 37 3.58, 38 4.42, 39 3.80, 40 2.56, 41 5.24, 42 2.20, 43 6.40, 44 4.68, 45 3.66, 46 3.46, 47 4.60, 48 7.00, 49 2.84, 50 2.46, 51 4.72, 52 3.38, 53 4.06, 54 3.84, 55 4.14, 56 2.86, 57 6.82, 58 3.58, 59 4.60, 60 3.40, 61 4.42, 62 3.66, 63 2.62, 64 2.64, 65 2.96, 66 3.30, 67 2.70, 68 3.80, 69 2.73, 70 5.09, 71 3.52, 72 3.26, 73 3.00, 74 3.54, 75 5.38

75 shots, 0-288.92 s; shortest 2.20 s (42), longest 7.00 s (48), mean 3.85 s. The direction gate passes: no gap or overlap, none under 1.95 s, interior share 45 %, eight sky places, words framed, cast on screen at 0 s.

## Shot 53 (named in the brief, not changed)
The real-stage audit of the unchanged SE-3 lens from the rafters: Ama obs 0.07 (one of 15 points behind Pip), and every face 1-66 deg off. Seen from above she clears him, so the lens was left as it is.

## New issues found (not mine to fix)
- **Heading units.** The Lab's `S.heading()` returns radians. v1 tooling that printed it as degrees showed 0-6 "deg" for every child. `positions61.mjs` and `camera-audit61.mjs` now convert it, and they also record the real face direction (chest yaw plus head turn), which differs from the root heading by up to 90 deg.
- **Shot 23 (1:23).** Ama walks in behind Pip for about the first 0.7 s (obs 0.76 at 83.0 by the gate's estimate). They separate by 84.5. Left as is.
- **Interior share** is at its limit, 45 %. Any new interior lens must replace an interior lens.
- **The sky R/B band.** See L-06.

## For the lead
1. **Store the shots.** `JSON_ONLY=1` wrote shots.json only. The studio API on :5198 still holds the v1 cameras and lights. When rendering is scheduled, run `node direction.mjs` from the project folder (or the stage's usual load step).
2. **Rebuild the client.** The Manger61Set.js and Manger61Sky.js changes only show up after a rebuild of dist (lamps, pools, halo, beam, dome).
3. **Measure the new preview** with `C:\Users\manop\AppData\Local\Temp\claude\s\381824642252\scratchpad\frames.mjs`, which uses the same stills and metrics as the BEFORE table:
   - night-interior luma 95-112 (never under 70) and faces readable
   - R/B 0.85-1.3 in non-sky shots
   - manger-region luma ≥ 235 under 1 % in shots 55, 67 and 74
   - top band of the sky shots at or above #34449E
   - the beam in shots 60-65 reads faint
4. **Watch the strips** for:
   - Mary's face in the top third in the B shots
   - Joseph whole in shots 11, 17, 30 and 58
   - doves at about 10 % of the frame height in shot 37
   - the climax, shot 70: all five faces, no animals, Ama's head clear of Pip's
   - shot 1: Pip clear of the well
   - shot 16: no kerb in the foreground
5. **If performance or marks change, re-dump and re-check:** `node v2/positions61.mjs`, then `DRY=1 node direction.mjs`, then `node v2/camera-audit61.mjs shots.json v2/measure/camera-audit-after.json --only <ids>`.
