# Ep 57 v2: PLAN B, performance corrections (F2, F4, F5, F7)
Task `2026-12-14T06-46-49-creative_director-B`, Creative Director (Opus), 14 Dec 2026. This is a read-only plan. Only this file was written. No credits were spent and nothing was rendered.
Mode: REWORK. The song, the story, the set and the timing stay. Only the four items below change. **Pass A owns the concept and wins every conflict.** Where this plan needs A or C to agree, the item is marked **[A/C]**.
Engine read: `client/src/engine/Xmas57.js` (the "v1 engine", line numbers below), `Xmas57Hands.js`, `Xmas57Set.js`. Rigs were measured from `storage/media/episode-57-cast/*.glb` (bone rest positions) and `*.info.json`.
Builder: a Sonnet model. Every number below is a target. Every gate is a check the builder runs on the built rigs and the rendered draft (PROC-10). The v1 engine is frozen (`v1-frozen/engine`). Write the v2 code as an opt-in copy (PROC-04).

## Measured rig table (use these numbers, and re-measure on the built rigs after F1/F9 changes)
| who | height | shoulder Y | shoulder X | arm (AL) | hips Y | leg | belly (formula) | lowest comfortable hand (0.75 AL, max crouch and bow below) |
|---|---|---|---|---|---|---|---|---|
| pip | 1.00 | 0.575 | 0.092 | 0.293 | 0.235 | 0.19 | 0.082 | 0.30 |
| teo | 0.90 | 0.495 | 0.094 | 0.245 | 0.212 | 0.17 | 0.084 | 0.26 |
| ama | 1.15 | 0.690 | 0.095 | 0.362 | 0.270 | 0.22 | 0.085 | 0.36 |
| nico | 1.08 | 0.637 | 0.095 | 0.331 | 0.254 | 0.20 | 0.085 | 0.33 |
| granny | 1.45 | 0.986 | 0.147 | 0.463 | 0.449 | 0.38 | 0.131 | 0.37 |
| ono | 1.50 | 1.035 | 0.119 | 0.492 | 0.465 | 0.40 | 0.106 | 0.40 |
| bea | 1.60 | 1.120 | 0.132 | 0.524 | 0.512 | 0.44 | 0.118 | 0.45 |
| santa standing / seated | 1.40 | 0.924 / 0.976 | 0.193 | 0.471 | 0.378 | 0.31 | 0.172 | 0.30 / 0.57 |

Crouch and bow limits (coats, CAST notes "nobody kneels"): children crouch <= 0.04 m and bow <= 0.30 rad. Adults crouch <= 0.20 m and bow <= 0.50 rad. Seated Santa bows <= 0.45 rad. v1 crouched Pip 0.14 m, which is 74% of her 0.19 m leg. That is not allowed now.
**A seated Santa cannot put his hand below about 0.57 m.** Plan every contact with him from 0.57 to 0.75 m.

---

## 1. Completed work
- Read the agent definition, handoff B, FEEDBACK (F1-F9), PLAN.md, the v1 PLAN-B, the shot list, timing, beats, CAST.md, the face builder (`chars/build_cartoon.py`, the face part of `v2lib.py`) and the three v1 engine files. Ran `brief.mjs build` and `brief.mjs rework` for ep 57.
- Measured the 8 rigs (table above). Wrote a reach audit of every v1 hand-over and placement (2.3.1). Searched the broom grip numbers that pass reach (2.2).
- Wrote the corrections for F2, F4, F5 and F7, with acceptance gates (section 2.5).

## 2. Recommendations

### 2.1 F2: expressions (better, readable, different per character)

#### 2.1.1 What exists (the builder's face, `build_cartoon.py` lines 389-489)
Each face part is a flat decal with shape keys:
- Eyes, on each layer (white, iris, pupil, glint, glint2): `eyeBlinkL/R`, `eyeSquintL/R` and `eyeWideL/R`. Blink and squint squash the eye onto a happy arc. Wide only scales the eye by 1.10 x 1.14.
- Lash: blink and wide.
- Brows: `browInnerUp`, `browDownL/R`, `browOuterUpL/R`.
- Cheek blush decal: `cheekSquintL/R` (it moves up).
- Mouth (lips and inside): `jawOpen`, `viseme_aa/E/I/O/U/PP/FF/TH/kk/nn`, `mouthSmileL/R` and `mouthFrownL/R`.
- Tongue: 4 keys.
- There are no keys on the head mesh, and none for eye direction.

#### 2.1.2 Root causes of the flat faces in v1 (`faceOf`, lines 339-365 and 811-821)
1. A constant base smile per person (`SMILE` 0.30-0.66, line 342) plus noise of +-0.14. It reads as one fixed face.
2. Wonder drives `eyeWide` at only 0.45 (line 357) of an already weak key (+10%). That is a 5% change, invisible at film size.
3. There is no open-mouth grin or laugh shape. Joy gives `jawOpen` 0.05-0.10, and laughter adds 0.3 gape to an O-shaped mouth. Smiles are lip corners only, moving 0.17 of the head height on a mouth that is 0.23 of the head width.
4. One shared mood timeline (`JOY`, `WONDER`, `LAUGH`, lines 343-345) for everyone. Characters differ only by `SMILE` and a lag, so nobody expresses differently.
5. The eyes never move. Gaze is head-only (weight 0.9), which reads as staring.
6. `browDown`, `mouthFrown` (except Santa and Teo, 0.3-0.6) and the asymmetric keys are almost never used: no concentration, cheekiness or shyness.

#### 2.1.3 New shape keys the builder adds (`build_cartoon.py`, then rebuild all 8 GLBs; FACE-03: new layers get `receiveShadow = false`)
| key | where | definition (the `mouth()` tuple is width, top, bottom, left corner, right corner) |
|---|---|---|
| `mouthGrin` | lips and inside; tongue (open 0.20) | `(1.24, 0.03, 0.20, 0.20, 0.20)`: an open "D" smile |
| `mouthLaugh` | lips and inside; tongue (0.28) | `(1.30, 0.06, 0.28, 0.22, 0.22)` |
| `mouthWow` | lips and inside; tongue (0.19) | `(0.62, 0.11, 0.19, 0.0, 0.0)`: a round "oh!" |
| `mouthPress` | lips and inside | `(0.70, 0.0, 0.0, 0.07, 0.07)`: a small pressed smile (shy or careful) |
| `tongueOut` | tongue: tip to `mouth_y - 0.10 hy`, width `0.30 mw`; lips and inside `(0.92, 0.01, 0.05, 0.04, 0.04)` | the tip of the tongue just below the lower lip (concentration, licking) |
| `eyeLookLeft/Right/Up/Down` | iris and pupil layers of both eyes; glints and white do NOT move | iris and pupil move +-0.14 `eye_rx` and +-0.12 `eye_ry`. The iris must never cross the edge of the white. |
| `eyeDroopLeft/Right` | all eye layers and the lash | `squash` with a flat lid (curve 0, not 0.28) at k 0.55: a half-closed straight lid (sleepy). The blink arc reads as happy, so sleepy needs its own lid. |
| `eyeWide` (changed) | all eye layers together, plus the lash | scale every layer together by (1.14, 1.24), and lift the lash 0.20 `eye_ry`. **Never show more white around the iris** (CAST-08: staring eyes looked scary in ep 55). |
| `cheekBlush` | both cheek decals | scale x 1.45 about the decal centre |
The renderer must support more than 8 morph targets per mesh. The mouth meshes already carry 15 keys, so three's morph texture is in use. After the change, check one face for any key at value 1 that leaves the decal outline (no tearing).

#### 2.1.4 Face presets (key weights at intensity 1; the engine mixes presets)
| code | preset | key weights |
|---|---|---|
| N | warm neutral | mouthSmile .25, cheekSquint .15, browOuterUp .10 |
| S | smile | mouthSmile .60, eyeSquint .20, cheekSquint .35, browOuterUp .15 |
| G | grin | mouthGrin .70, mouthSmile .30, eyeSquint .35, cheekSquint .60, browOuterUp .30 |
| L | laugh | mouthLaugh .90, eyeBlink .80 (arc eyes), cheekSquint .80, browOuterUp .40, browInnerUp .20; head pitch back .12 rad; 2-3 shoulder chuckles of 0.2 s |
| W | wonder | eyeWide .70, browOuterUp .60, browInnerUp .50, mouthWow .35, mouthSmile .20; no blink for 1.0 s |
| O | surprise "wow!" | eyeWide 1.0, browOuterUp .90, browInnerUp .70, mouthWow .80, jawOpen .20; attack 0.12 s, hold 0.4 s |
| T | tender | eyeSquint .45, browInnerUp .35, mouthSmile .55, cheekBlush .50; head tilt 8 deg |
| P | proud | mouthSmile .70, mouthGrin .20, browOuterUp .35, eyeSquint .20; chin up .08 rad |
| F | focus | browDown .35 (both), mouthPress .50, eyeLookDown .60, eyeSquint .15 (+ tongueOut .25 for Ama and Teo) |
| C | cheeky | mouthSmileLeft .80, mouthSmileRight .35, browOuterUpRight .55, browDownLeft .30, eyeSquint .30, eyeLook sideways .50 |
| Y | shy | mouthPress .45, mouthSmile .30, cheekBlush .80, eyeLookDown .50, browInnerUp .30; head down .10 rad |
| Z | sleepy | eyeDroop .70, browInnerUp .25, mouthFrown .15 |
| D | sad pout | mouthFrown .45, mouthPress .30, browInnerUp .70, eyeLookDown .50, eyeDroop .20 |
| B | bliss | eyeBlink 1.0 (arc), mouthSmile .90, cheekSquint .80, cheekBlush .50; head tilt |
| H | hello flash | browOuterUp .80 (attack .10, release .50), mouthGrin .60, eyeWide .30 at the attack |
| K | singing overlay | visemes from the voice (FACE-02 >= 85% amplitude). Smile corners kept at 50% of the mood's smile. `browOuterUp += voice x .35`. mouthGrin, Laugh and Wow are capped at 0.2 while singing; the eyes, brows and cheeks carry the mood. |

#### 2.1.5 How each character expresses (F2 together with F9; multipliers apply to the preset weights)
| who | multipliers | signature | reaction delay |
|---|---|---|---|
| Pip | brows x1.1 | P: proud chin-up after each task; symmetric bright grins | 0.15 s |
| Teo | mouth x1.2; left corner +0.25 always (lopsided) | C and `tongueOut` (licking); a huge L | 0.10 s |
| Ama | mouth x0.7 until 51.4, then x1.0 (her arc); brows x0.8 | F with the tongue in the corner while decorating; first L at 51.6 | 0.25 s, then 0.18 s after 51.4 |
| Nico | mouth x0.6 until 98.6, rising to x1.0 by 133.14 (arc); cheekBlush x1.4; eyeLookDown bias .2 until 98.6 | Y: peeks up before he smiles | 0.35 s, then 0.20 s after 98.6 |
| Granny | eyeSquint base +.25 (smiling eyes); mouth x0.85; cheekBlush x1.2 | T: a nod with each smile | 0.20 s |
| Ono | mouth x0.7 until 88.7, then x1.0; browInnerUp base .15; eyes down to the broom until 83.18 | slow "melting" smile (1.2 s ramp) | 0.50 s, falling to 0.20 s by 124.8 |
| Bea | brows x1.3; mouthGrin x1.1; head tilt +-8 deg on every H | quick bright "oh!" (O then G inside 0.5 s) | 0.12 s |
| Santa | brows x1.4; mouth x1.2; cheekBlush x1.3 | the wink (`eyeBlinkLeft` 1.0 for 0.30 s); belly-laugh L with the head back | 0.20 s |
Mixing: a base mood is held between keys and blended over 0.4-0.6 s (never switched in one frame, MOVE-05). Event accents add on top (attack 0.12-0.2 s, release 0.6 s). Then the K overlay. Then blinks: the random blinks, plus one blink on every look change of 30 deg or more.
Eyes from gaze: the head and chest take 75% of the angle to the target, and the `eyeLook*` keys take the rest (clamped to 1.0). The eyes lead the head by 0.08-0.12 s.

#### 2.1.6 Expression timeline (presets per lyric line; a number is a peak intensity; @t is the word it peaks on, plus the character's delay)
| time | words / event | Pip | Teo | Ama | Nico | Granny | Ono | Bea | Santa |
|---|---|---|---|---|---|---|---|---|---|
| 0-6 | village | S | C (eyes on the dough) | F .4 (neat) | Y | T | N, eyes down (sweeping) | G .5 | - |
| 6-12.9 | bowl arrives, claps | G @11.0 | C then G | S | Y | P | N | S | - |
| 12.9-15.6 | Teo sneaks dough | L .6 @14.2 | C (sly) then O .6 @13.9 (caught), then sheepish G + cheekBlush .6 | S | Y | brows .5, S .7, head tilt (caught you) | N | S | - |
| 16.9-25.5 | R1 | K+S; O .5 on each bell pull @19.0 / 21.1 / 23.3 (I did it!) | K+S | K+S | Y | K+T | H @23.72 (wave) | H @23.72 | - |
| 25.5-34.0 | R2 cutting | F 30.3-31.4, then P @31.36 | F 28.2-29.2, then G @29.22 | F + tongueOut .3, 25.9-27.1, then P @27.1 | Y | K+P | N | S | - |
| 32.0-34.0 | shapes to the lens | P .9 | G .9 | P .8 | - | P | - | - | - |
| 34.0-41.5 | Cheer | W .5 (watching the oven); brow flash .6 on each count @38.84 / 39.76 / 40.28 | same | same | Y | K+T | N | S | - |
| 41.58 | "shine bright" | O (singing: eyes and brows only) | O | O | W | O .7 | - | - | - |
| 42.4-50.9 | R3 icing | F then P @48.2 | C; licks finger 47.4-48.2: tongueOut .8, eyeSquint .4 (yum) | F + tongueOut .3 (43.6-44.9), then S | Y | P | N | S | - |
| 50.88-53.08 | "laughter and love" | L | L, eyes look in at his own nose | **L .8: her first open laugh** | S | L .7 | - | - | - |
| 53.08-55.02 | "stars shining above" | W then O @53.5 (eyes up) | W | W | W | W | - | - | - |
| 55.02-57.08 | "everyone" | G | G | G | S | H then G .8 @56.26 | - | - | - |
| 57.62-59.26 | "hearts filled with joy" | S | S | T .9 (heart to her chest) | S | T | - | - | - |
| 59.26-67.76 | R4: lifting the bundles | P @60.84 | longing: eyes on his bundle, mouthPress .5, browInnerUp .3 @62.94 (the arc starts) | P @65.04 | Y | W .4 @65.7 (lantern) | N | S | - |
| 67.76-75.94 | walk, arch | K/S; W @70.5 (bulbs) | B .7 (sniffs his bundle, 72-74); W @70.5 | W @70.5 | - | S | N | - | - |
| 75.94-83.18 | Cookies 1 | K+G, brows .5 (eager) | K+C | K+S | - | S | N, eyes on the broom | - | - |
| 83.18 | "friends": Ono sees them | G | G | G | - | S | O @83.18 (+0.5 s delay), then melting G over 1.2 s | - | - |
| 84.34-86.76 | Pip gives | H then G .7 (hopeful: browInnerUp .3) @85.06 | S | S | - | P | T .8 + cheekBlush .5 @86.02 | - | - |
| 86.76-88.74 | Ono sniffs | G | G | G | - | P | B 86.8-88.7, then G .8 | - | - |
| 89.5 / 91.56 | lamp, "friends" | W .5 / G | W .5 / G | W .5 / G | - | S | P (lamp), then H @91.56 | - | - |
| 92.7-97.2 | Nico comes out | S | S | S | Y .9 (eyes down, blush) | S | - | P | - |
| 97.64-98.6 | Ama gives | S | S | H then G .6 (kind) | peeks up (eyeLookUp .4), then **first smile S .5 @98.6** | T | - | T then G .6 | - |
| 100.3 | gate lantern | W .4 | C (sees the pup sniffing) | W .4 | S | S | - | G | - |
| 101.16-109.4 | R5: following the prints | F .4 + smile .4 (leader) | W .6, eyes down at the prints | W | - | K+S | - | - | - |
| 109.4-111.84 | reveal: Santa | O | O | O | - | O .7 | - | - | Z |
| 111.9-113.9 | yawn, empty sack | concern: browInnerUp .5, mouthPress .3 | concern | concern | - | T | - | - | yawn: Z + jawOpen .75, 112.0-113.0; then D .5 (pats the sack) |
| 113.98-115.88 | Teo decides | T | D .8 (looks at his bundle) 113.98-114.86, then brave P .6 @115.2 | T | - | T | - | - | D .4 |
| 115.88-117.7 | Teo gives on "friends" | T, smile .7 | **G .9 @116.58** | T | - | T 116.4-118.4 | - | - | O .8 @116.6, then T .9 (browInnerUp .6, cheekBlush .8) 117.2-118.2 |
| 118.2-120.08 | Santa tastes | G | G | G | - | S | - | - | B + chewing (jawOpen .2 at 4 Hz, 118.6-119.6), then G to the lens @119.4 |
| 120.2-122.14 | belly laugh | L | L | L | - | L .6 | - | - | **L 1.0** 120.5-121.7, head back |
| 122.2-124.2 | sharing with Clover and Biscuit | W then G | W then G | W then G | - | S | - | - | T .8, eyes down to the animals |
| 124.2-125.61 | neighbours arrive | H | H | H | H | H | H then G | H then G | H |
| 126.34-134.26 | bells given | O .6 then G .8 @129.1 | O .6 then G .8 @127.02 | O .6 then G .8 @131.16 | **G .8 @133.14** (biggest yet) | S | S | S | P; wink at each child as it gets its bell |
| 134.26-142.58 | R6: tree tiers | K+G; W flash .6 @136.0 / 138.0 / 140.0; O @142.12 | same | same | same | same | K+G (leads the line) | same | same |
| 142.58-150.9 | R7 dance | K+G .8; L on the hop @147.22 | same, bigger | same | same | K+G .6 | K+G .6 | K+G .7 | L on the belly bounces (B1-B2) |
| 150.9-156.1 | snow | W .8 with eyes up, then L when a flake lands (@151.9 plus per-child offsets 0.1-0.4 s), then G; Pip in her twirl: B | W, L, G | W, L, G | W, L, G | W .6, then T | W .6, then T | W, then G (twirl) | W, then G |
| 156.12-159.08 | "happy new year" | K+G | P (walks to Santa) | K+G | K+G | K+G | K+G | K+G | K+G |
| 159.08-161.22 | high five / pat-a-cake | L (pat-a-cake) | L @161.08 | L | G .9 | G | G | G | L 1.0 @160.52 |
| 161.22-163.34 | Ono and Granny | G | G | G | G | T then G .9 + blush @161.4 | T then G .9 + blush @161.4 | G .8 | P |
| 163.34-165.08 | bells to the lens | G .9 + brow flash @164.86 | same | same | same | G | G | G | G; wink @164.9 |
| 165.08-167.4 | "shine bright" | W (eyes up at the star; singing, so no mouthWow) | W | W | W | W | W | W | W |
| 167.4-169.44 | "Merry Christmas everyone" | G + H @168.66 | same | same | same | same | same | same | same |
| 169.44-173.34 | Santa leaves | G with browInnerUp .3 (a little wistful) while waving | same | same | same | T | T | G | G; wink to the lens @170.0 |
| 173.34-184.8 | outro dance | L in the arc, 175.9-180.1; then G 1.0 held at 182.22 | same | same | same | T then G | T then G | G | (gone) |

### 2.2 F4: the broom held by both of Mr Ono's hands, with a real sweep

#### 2.2.1 Root cause (v1 engine)
- `PROPS.broom = [[0, { sweep: 'ono' }], [83.0, at(-6.15, 0, -4.85, ...)]]` (line 328). `placeProps` (lines 655-660) puts the broom base at `A.local(-0.04 + swing x 0.2, 0, 0.52)` and points the handle at **the midpoint of Ono's palms**.
- `handsOf` (lines 605-624) only drives hands for props with `spec.by`. A `sweep` spec has no `by`, so **nothing ever moves Ono's hands to the handle**. His hands keep their resting habits (`HABITS.ono`: pockets, loose, clasp; line 405). The broom therefore points at his hip pockets, and its 1.19 m handle runs through his body and out of his back.
- The wave at 23.75 (line 259) drags the broom toward the waving hand. At 83.0 the broom slides on its own for 0.5 s to the wall and stands upright, with no hand on it.

#### 2.2.2 Correction: the broom drives the hands
- **Broom-first.** Each frame, solve the broom pose from the stroke (below). Then set both wrist targets so that each **palm anchor** (2.3.2) sits on its grip socket on the handle. The broom is never glued to a palm, and no hand pose is read back.
- **Grip sockets**, in broom-local coordinates (origin at the bristle base; handle from y .24 to 1.18; knob at 1.19):
  - upper hand: LEFT, at y 1.02;
  - lower hand: RIGHT, sliding between y 0.80 and 0.90 (each frame pick the value that gives the smaller reach; slide <= 0.3 m/s).
  - Palm normal toward the handle axis (gate: <= 35 deg). Thumbs toward the knob. Finger curl 0.80 (handle diameter 0.032). Hands side by side, never crossing (MOVE-13).
- **Body pose while sweeping**: crouch 0.03 m and bow 0.42 rad. The bow includes his 0.12 stoop, so drop the separate +0.12 for this window.
- **Upper grip point P**, in Ono's own frame: (x +0.16 to his left, y 0.78, z +0.26). The broom axis runs from P to the bristle contact point H on the snow. This gives |P - H| = 1.02.
- **Stroke**: one stroke per 2 beats (1.393 s). In the push phase (0.85 s) the bristles stay on the snow (tips 0-0.01 m above it). H moves from lateral -0.30 (his right) to +0.05, at 0.78-0.91 m in front of him, on the arc set by |P - H|. In the return phase (0.54 s) the bristles lift 0.03-0.05 m and come back.
- With these numbers the search found a worst reach of 0.85 AL. Each stroke ends with a puff of 12 snow flakes at the bristle tips.
- **Body follows the stroke**: chest yaw +-10 deg in phase with H. Hips +-4 deg. Weight shift 0.02 m toward the end of the stroke. Head and eyes on the bristles. Feet planted. Every 4 strokes he takes one real re-position step of 0.15 m along his sweeping line (MOVE-10).
- **Wave, 23.4-25.9**: 23.4-23.7 the broom goes upright, bristles at his left-front (+0.25, +0.25), held by the LEFT hand at broom-y 0.95. The RIGHT hand lets go and waves 23.75-25.5. 25.5-25.9 the right hand takes its lower grip again, and sweeping resumes on the next stroke (26.0). Ono's look up at the bell at 17.5 is a head and eye move only; the stroke slows to 60% from 17.4 to 19.5.
- **Leaning the broom on the wall, then turning to the children** (shot 32 into 33):
  1. Sweeping ends with the stroke that finishes by 80.4.
  2. 80.4-81.8: step-turn from h60 to h180 (120 deg at 86 deg/s, real steps), plus one step to (-5.85, -4.62).
  3. 81.8-82.4: lean the broom. Its base goes to (-5.80, 0, -4.83). The knob rests on the wall at (-5.80, 1.16, -5.10), a 13 deg lean. The lower hand releases at 82.1 and the upper at 82.4. Each hand withdraws 0.06 m along the palm normal before leaving.
  4. 82.4-83.85: step-turn back to h55 (125 deg, 86 deg/s). Head and eyes lead; the look reaches Pip on "friends" 83.18.
  5. 83.85-84.6: two steps to (-5.6, -4.3). He is planted by 84.6, before the hand-over (2.3.4 #4).
  6. The broom stays leaning there, contact gated. Its knob sits 0.24 m from the porch lamp L1, so it does not hide the lamp.
- **Lamp switch** (shot 36): in v1 Ono switched the lamp from 0.6 m away, which is 1.34 AL (out of reach). The switch moves to the wall at (-5.62, 1.12, -5.09), and at 88.9-89.3 Ono takes one step to (-5.66, -4.70) (reach 0.67 AL).

### 2.3 F5: every give, receive, pick-up and put-down

#### 2.3.1 Root causes found in the v1 engine (measured audit, numbers in AL)
1. **Contacts are out of arm's reach.** Contact points are absolute world points (PROPS, lines 306-334). The hand-over point `meet()` (lines 562-567) is the arm-length-weighted midpoint of the two roots, at the lower shoulder minus 0.07 m. Neither is checked against either arm. The IK clamps the target at 0.985 AL (line 798), so the hand stops short while the prop stays glued to the other person or to its rest point: a visible gap, then a jump. Audit at the contact times, from v1 data:

| event | time | v1 reach needed | v1 root distance -> needed |
|---|---|---|---|
| Ama -> Nico yellow bundle | 98.3 | 1.07 / 1.04 AL | 0.72 -> 0.62 m |
| Teo -> seated Santa green bundle | 116.65 | Teo 0.89 (still walking) / **Santa 1.27** | 0.76 -> 0.52 m |
| bell Santa -> Teo | 127.05 | 1.16 / 1.00 | 0.72 -> 0.52 m |
| bell -> Pip | 129.12 | 1.04 / 0.99 | 0.76 -> 0.61 m |
| bell -> Ama | 130.95 | 0.86 / 0.94 | 0.78 -> 0.79 m (height wrong) |
| bell -> Nico | 133.0 | 0.99 / 1.06 (Santa rising) | 0.85 -> 0.71 m |
| Granny tray pick-up / into the oven / out | 34.6 / 37.2 / 41.4 | 1.67 / 1.44 / 1.38 | stands 0.64-0.71 m away |
| Granny lantern on the ground | 117.35 | 1.65 | 0.74 m away |
| Pip basket on the ground | 122.4 | 2.12 | 0.65 m away |
| Santa bundle on the bench | 117.8 | 1.43 | |
| bundles picked from the table | 60.25 / 62.4 / 64.4 | 1.05 / 1.23 / 1.17 | the children stand 0.33 m behind |
| cutter presses | 27.1 / 29.22 / 31.36 | 1.58 / 2.26 / 1.73 | the children stand at z -13.0, 0.52 m from the work |
| basket pick-up | 65.75 | 2.15 | |
| Ono's lamp | 89.5 | 1.34 | |
Only Pip -> Ono (86.05, 0.64 / 0.61 AL) was within reach, and that one fails on root cause 6.
2. **No shared hold.** The hand-over is a 0.2 s blend (lines 673-676) from the giver's palms to the receiver's at time T. The receiver's reach ramps in only until T-0.06. The giver's carry fades over T-0.8..T (line 609). So the giver's hand leaves before the object changes hands, and the object flies for 0.2 s.
3. **The wrong glue point and frame.** The palm is taken as `lerp(Hand, HandIndex1, 0.9)` (line 645), which is the index knuckle. The prop offset is applied in the body's heading frame (line 652), not the hand's, and the prop's rotation is the body yaw. The object never sits in the palm, and fingers pass through it.
4. **Two-hand spacing ignores the object.** It is a fixed +-min(0.12, shoulderX) along the body's X (line 601). The palms land 0.045 m off the ends of the 0.15 m bundle and inside the 0.47 m tray.
5. **One finger curl for everything.** 0.40 when reaching and 0.55 when carrying (lines 706-707), so the fingers never wrap the object.
6. **Hands booked twice.** Pip carries the basket with BOTH hands (line 320) and takes the red bundle with her RIGHT (line 322). `info.carry.Right` is overwritten in loop order (line 610), and the basket is glued to the midpoint of one hand on its handle and one hand at Ono.
7. **Feet moving during the exchange.** Teo walks until 116.8 while T = 116.65. Receivers walk off 0.05-0.2 s after T (bells: Teo 127.25, Pip 129.25, Ama 131.0). Nico arrives exactly at T = 133.0, and Santa rises 132.8-134.3 during bell 4.
8. **Things appear and vanish in hands** (SCENE-01):
   - the red bundle disappears in Ono's hand at 101.2;
   - the yellow one disappears in Nico's hand at 101.3, inside shot 41;
   - the star cookie appears from nothing in Santa's hand at 117.9 and disappears at 123.9;
   - all four bells come off one fixed belt point (lines 627 and 640), not from their own belt nodes at -68, -34, +34 and +68 deg.
9. **Seated Santa** sits with his hips 0.052 m up (line 748), so his shoulder is at 0.98. His lowest hand is about 0.5 m, but v1 asked for 0.42-0.62 m.

#### 2.3.2 The contact system (one implementation for every give, take, pick-up and put-down)
- **Palm anchor**: the point 45% of the way from `Hand` to `HandMiddle1`, offset 0.012 x (hand scale) along the palm normal, which is the palm surface. Each object has named **grip sockets** in its own frame (table below). The object's pose is solved from the hands holding it:
  - two hands: position from the two anchors; x axis along anchor to anchor; up = world up projected;
  - one hand: hand frame x the socket's inverse.
- **Reach-first planning.** Before any key is written, a planner computes the needed reach for every contact from the posed shoulder (after crouch and bow), on the real rig. Comfortable is <= 0.75 AL; the hard gate is <= 0.85 AL. If a contact fails, move the mark (<= 0.3 m, A's tolerance), then the prop point, then the contact height, in that order. Never accept a clamp.
- **Phases of an exchange** (T = the lyric word):

| phase | window | giver G | receiver R |
|---|---|---|---|
| approach | T-1.2 -> T-0.5 | brings the object to exchange point X | hands rise from the resting habit to "ready", 0.05 m short of their sockets, palms open (curl 0.10) by T-0.3 |
| contact | T-0.3 -> T | holds | hands close: gap 0 -> 0.006 m, curl to the socket value at T |
| shared hold | T -> T+0.4 | both hold. The object is the master: its pose is slerped from G's grip frame to R's over 0.4 s, and **all four hand targets are computed from the object** | |
| release | T+0.4 -> T+0.7 | fingers open (curl 0.05), the hand withdraws 0.06 m along the palm normal, then a spring back to the habit by T+1.5 | |
| settle | T+0.4 -> T+1.2 | | brings the object to its carry pose; object face >= 0.04 m from the clothes |
Feet are planted from T-1.2 to T+1.0. Walks end by T-1.2 and start no earlier than T+1.0.
- **Finger curl and socket per object**:

| object | sockets | curl |
|---|---|---|
| bundle ends (both palms on the 0.092 x 0.066 end faces) | (+-0.078, 0.031, 0) | 0.35, fingers under the bottom edge |
| bundle cup (palms up under the bottom, side by side) | (+-0.035, 0, 0) | 0.15 |
| bundle bow loop (one-hand carry) | (0, 0.094, 0) | 0.85 |
| bell knob pinch (Santa) | (0, 0.12, 0) | 0.60 |
| bell handle fist (child) | (0, 0.086, 0) | 0.80 |
| bell wrist loop (new 0.06 ribbon loop, set item) | hangs 0.06 below the wrist, a damped pendulum | - |
| tray end handles | (+-0.245, 0.016, 0) | 0.55 |
| tray near handle, both hands side by side | (-0.245 +- 0.03, 0.016, 0) | 0.55 |
| bowl rim | (+-0.15, 0.12, 0) | 0.45 |
| lantern top ring | (0, 0.235, 0) | 0.85 |
| basket handle apex, two hands side by side | (+-0.03, 0.335, 0) | 0.85 |
| cookie (pinch) | rim | 0.50 |
| cutter (palm flat on top) | top | 0.10 |
| icing bag | body | 0.60 |
| broom (2.2) | handle | 0.80 |
- **Story-prop changes to remove impossible contacts** **[A/C]**:
  a. **The basket stays on the pavilion table** (decor). In R4, each child lifts their own bundle and hugs it on their "Christmas": Pip red 60.84, Teo green 62.94, Ama yellow 65.04 (the count of 3 stays). Each child carries their own bundle in both hands down the lane. This removes cause 6. Teo carrying "his" bundle all the way makes his arc stronger. Shots 26-28 and 31 need new titles.
     - Fallback if A refuses: scale the basket x0.75 (handle top 0.25 m). Granny carries it in her LEFT hand from 66.0, arm 20 deg out from the skirt. Each child lifts their bundle out of it with two hands at Granny's waist (basket raised to 0.40 m). The basket is then set on the bench seat in the glade.
  b. **Ono pockets the red bundle** at 90.2-90.9 (after the lamp at 89.5, before the wave at 91.9). It goes into his RIGHT coat pocket, upright, 60% inside the coat (pocket at Ono-local (-0.10, 0.50, front surface)). The ribbon bow stays visible and it rides with his Hips bone for the rest of the film. His hands are free for the dance.
  c. **Nico gives the yellow bundle to Bea** at 101.6 (cup under, after her lamp at 100.3). Bea pockets it in her LEFT coat pocket at 102.3-103.0, the same way. Both happen inside shot 41, with no pop.
  d. **Santa's bundle and star cookie**:
     - 116.58: receives the bundle by cupping it;
     - 117.0-117.4: sniffs it;
     - 117.4: rests it on his LEFT thigh (glued to the LeftUpLeg surface), with the left hand on it;
     - 117.5-117.8: the paper opens (a 0.3 s set state for the flaps);
     - 117.8-118.2: right-hand pinch lifts the **mini star cookie out of this bundle** (that child node hides as the hand cookie appears at the same pose);
     - 118.5: bite (cookie 0.03 m from the lips, a bite-notch state);
     - 120.5-121.7: belly laugh, left hand on his belly, cookie held 0.15 m out;
     - 122.5: breaks the cookie. The halves go to Clover's muzzle (the deer lowers its head to his hand, contact 0.02 m) and to Biscuit (hand at 0.50 m, the puppy's head at 0.46 m). Each half scales to 0 over 0.4 s at the muzzle by 123.9 (eaten, not hidden);
     - 125.6-126.2: hooks the bundle's bow loop on his belt at his left side (+100 deg, behind the left bells). It rides with him and leaves with him.
  e. **Granny's lantern goes on the bench seat**:
     - her walk at 105.6-117.0 ends at (-1.98, 3.28) instead of (-2.8, 3.85), via (-3.3, 3.65) and (-2.6, 3.45);
     - 117.2-117.9: crouch 0.10, bow 0.30; she sets the lantern on the west end of the seat at (-1.62, 0.36, 3.18). Her hand is on the top ring at 0.63 m (0.7 AL);
     - 118.3-120.0: walks to her glade mark (-2.8, 3.85) at 0.6 m/s;
     - from then on the lantern lights the glade (warmth on a small object, SCENE-02), and Granny's hands are free to clap and dance.
  f. **The bells come from their own belt nodes.** The right hand unhooks bell1 and bell2. The LEFT hand unhooks bell3 and bell4 and passes each to the right hand in front of his belly (0.3 s, both palms on the bell). The right hand then gives, because the children stand on his right (MOVE-04: gesture hand = side of the target).
  g. **The kitchen** (same root cause; fix every instance, PROC-08):
     - the children's table marks move to z -12.74 (belly front 0.055 m from the table edge);
     - cutters, icing bags and bundles go at z >= -12.56;
     - the dough bowl, tray and oven use marks solved by the planner. Tray pick-up: Granny on the south side of the table facing north, crouch .18, bow .42, hands on the two end handles. Oven: she pushes the tray in by its near handle, both hands side by side, standing at (-1.25, -13.2) facing west (0.78 AL), and the tray rests inside at x -1.98;
     - each cutter press is palm flat on the top, then up 0.04 m.

#### 2.3.3 Distances between bodies
X = the exchange point. y is its height. D is root to root. The giver and receiver each stand about 45 deg off their shared line toward the camera (A's V staging). D is measured along their line, and the planner confirms <= 0.85 AL in that V. Each person's horizontal reach from their own root to X is listed as hG / hR.

| # | time T (word) | giver -> receiver | grips (G / R) | y | D | hG / hR | posture |
|---|---|---|---|---|---|---|---|
| 1 | 60.84 / 62.94 / 65.04 | table -> Pip / Teo / Ama (lift and hug) | - / ends | table 0.49 | child at z -12.74 | <= 0.82 AL | children bow <= .25 |
| 2 | 65.7 | counter -> Granny lantern | - / ring | 1.08 | | | |
| 3 | 86.02 "cookies" (offer on "share" 85.06) | Pip -> Ono | ends / cup | 0.57 | 0.69 | 0.25 / 0.44 | Ono crouch .12, bow .40; Pip planted 84.3, Ono by 84.6 |
| 4 | 97.64 "share" | Ama -> Nico | ends / cup | 0.65 | 0.62 | 0.33 / 0.29 | Nico's walk 92.5-96.3 (0.50 m/s) ends at (-4.11, -0.46); Ama planted at (-3.55, -0.73) by 96.0 |
| 5 | 101.6 | Nico -> Bea | ends / cup | 0.65 | 0.62-0.82 | 0.29 / 0.52 | Bea crouch .15, bow .40 |
| 6 | 116.58 "friends" | Teo -> seated Santa | ends / cup | 0.58 | 0.52 | 0.19 / 0.33 | Teo at mark A' (-1.28, 3.89), walk 113.7-115.3; hesitation 115.3-116.2; Santa bows .45 |
| 7 | 127.02 "some" | Santa R (pinch) -> Teo R (fist) | | 0.58 | 0.52 | 0.33 / 0.19 | Teo at mark A (bearing -20 deg from Santa's front), (-1.28, 3.89) |
| 8 | 129.10 "some" | -> Pip | | 0.59 | 0.61 | 0.36 / 0.25 | Pip at mark B (bearing -70 deg), (-1.67, 3.61) |
| 9 | 131.16 "some" | -> Ama | | 0.70 | 0.79 | 0.48 / 0.31 | Ama at mark A, (-1.37, 4.14) |
| 10 | 133.14 "friends" | -> Nico | | 0.65 | 0.71 | 0.42 / 0.29 | Nico at mark B, (-1.77, 3.64). **Santa rises 134.3-136.3**, not 132.8: the "Santa stands" beat moves to R6 bar 1 |
| 11 | 160.52 / 161.08 | high five, Santa L palm -> Teo R palm | palm to palm, gap 0.01-0.03 | 0.49 | 0.60 | 0.41 / 0.18 | Santa crouch .20, bow .25. Teo's mark (-0.77, 4.06), not v1's (-0.46, 4.3), which was 0.99 m away. Teo walks 157.3-159.0 (0.46 m/s) |
Bell children alternate between marks A and B, which are 0.48-0.64 m apart. The next child is planted at T-1.2. The last one leaves no earlier than T+1.0, by a 2-step walk back to the glade line. Each child's capsule stays >= 0.08 m from Santa's knees, his feet and the bench.

#### 2.3.4 Put-downs in reach
| item | time | contact | planned reach |
|---|---|---|---|
| broom against the wall | 81.8-82.4 | knob on the wall at (-5.80, 1.16, -5.10) | upper hand 0.72 AL, lower 0.80 |
| lantern on the bench seat | 117.9 | ring at 0.63 m | 0.70 AL |
| bundle on Santa's thigh | 117.4 | lap height about 0.51 | 0.55 AL |
| bundles into pockets | 90.9 / 103.0 | own pocket | 0.5 AL |
There are no ground-level put-downs in v2. Nobody in this cast can reach 0.15-0.27 m without kneeling.

### 2.4 F7: the finale, 142.58 to 184.8 (a joyful, varied dance)

#### 2.4.1 Grid
- Tempo 86.13, beat 0.6966 s. The song is in 3/4: one sung line is 3 grid beats.
- **A bar here = 3 grid beats = 2.090 s**, starting on beat 204 (142.518). Bar start times:
  - B1 142.518, B2 144.608, B3 146.698, B4 148.788, B5 150.877;
  - B6 152.967, B7 155.057, B8 157.147, B9 159.237, B10 161.326;
  - B11 163.416, B12 165.506, B13 167.596, B14 169.686, B15 171.775;
  - B16 173.865, B17 175.955, B18 178.045, B19 180.135, B20 182.224 (hold to 184.8).
- Feet groove on the grid beats. Strikes, hops and gestures land on the sung word, from -0.05 to +0.10 s, with per-person offsets of 0.03-0.12 s (MOVE-10).

#### 2.4.2 Marks
- **Home** (the v1 glade marks, kept):
  - back row: Ono (-3.55, 4.2), Granny (-2.8, 3.85), Bea (-2.15, 3.45), Santa (-1.235, 3.69), lantern on the bench end;
  - front row: Nico (-2.75, 5.0), Ama (-1.85, 5.15), Pip (-0.95, 5.05), Teo (-0.15, 4.55).
- **Partner stations**:
  - Ama and Nico's hand-star: centre (-2.3, 5.07), D 0.45-0.55;
  - Ono and Granny's promenade: centre (-3.18, 4.03), inside hands joined at y 0.62-0.70, 0.45-0.55 m apart;
  - Pip and Ama's pat-a-cake: (-1.17, 5.07) and (-1.63, 5.12), each turned 50 deg toward the other (V);
  - Teo's high five: (-0.77, 4.06).
- **The hand-in-hand arc**: 7 people in a shallow arc facing the lens. Arc centre (-1.75, 7.6), radius 3.2, 11 deg apart (0.61 m), west to east:
  - Ono (-3.49, 4.92), Granny (-2.95, 4.63), Nico (-2.36, 4.46), Bea (-1.75, 4.40), Ama (-1.14, 4.46), Pip (-0.55, 4.63), Teo (-0.01, 4.92);
  - the gather walks are 0.40-1.11 m and no paths cross;
  - this replaces a closed ring, because a closed ring always puts one child's back to the lens (CAM-03).
- **Pets**: the puppy hops at (0.35, 5.7) in B1-B4. In B5 it sits and looks up at the snow. From B8 to B11 it is out of frame at (1.3, 4.6) (MOVE-06; Pass C checks this from each camera). From B16 to B20 it hops at (0.25, 5.6). Clover leaves with Santa at 169.8.

#### 2.4.3 Move vocabulary
Children's hands stay at or below shoulder + 0.05 m (knit stretch). Adults' hands stay at or below the top of the head + 0.10 m.
| code | move | numbers |
|---|---|---|
| WB | waltz bounce | dip on b1 (children 18-20% of leg, adults 10%), rise on b2-b3; weight shifts to one side per bar |
| ST | step-touch | side step on b1 (children 0.10-0.14 m, adults 0.16-0.20), touch on b2, hold on b3; next time the other way |
| KB | knee bounce on "happy" | children 20% of leg, adults 10% |
| TD | ta-da on "year" | children: hands or bells to shoulder height, 0.7 AL out and forward; adults: 0.85 AL out at shoulder height |
| BR | bell strike on the word | swing 0.10-0.15 m and settle (v1 `ringAt`); bell >= 0.08 m from every face |
| BT | bell trill | 5 Hz shake, +-0.02 m, 0.6 s, at the chest |
| HP | hop (children; Santa 0.03 m) | prep dip 10% of leg in 0.15 s; air 0.05-0.07 m (children); landing dip; take-off on the word. Granny, Ono and Bea do TR instead |
| TR | toe-rise | heels up 0.03 m with the body, 0.4 s |
| SC | snow catch | palms up at the chest, 0.3 AL forward; head pitch +25 deg (eyes up); on b3 look at the palm and giggle |
| SP | spin | 360 deg over **2 bars** (86 deg/s <= 95), in step-turns of <= 60 deg per step; arms out low (0.45 AL out, 0.3 below the shoulder); instrumental bars only |
| HS | hand-star | two partners side by side facing opposite ways, LEFT hands joined at the pair centre (palm to palm, gap <= 0.015), walk forward around it 180 deg per bar (0.42 m/s, 86 deg/s); bells shake in the outside hands |
| PT | promenade turn | side by side facing the same way, inside hands joined; walk forward together around a 0.25 m pivot, 180 deg per bar |
| HH | facing hand-hold sway | both of one person's hands in the other's; 2 side sways per bar of 6% of height; they look at each other |
| HC | chain side-step | neighbours' inside hands joined (MOVE-13: side by side, never crossed); 3 step-closes along the line, 0.12 m each |
| CP-A | clap | claps on the 2 stressed words of the line |
| CP-B | oom-pah-pah | heel tap b1, clap b2, clap b3 |
| CP-C | pat-a-cake | clap own hands b1; both palms to the partner's on the stressed word (gap 0.01-0.02); clap own b3; palms on the second stress |
| CP-D | clap high-low | clap at the chest, then at the shoulder |
| CP-E | shoulder claps | a clap at shoulder height on each beat |
| SH | shimmy | shoulders alternate 0.025 m forward and back twice per beat; hips sway |
| BB | Santa's belly bounce | knees 0.04 m on every beat, hands on his belly, "ho-ho" shoulder chuckles |
| BD | belly drum | both hands pat the belly on the 2 stressed words |
| HT | heel-toe rock | thumbs in the belt or a hand on the hip; weight moves 0.03 m front to back |
| HF | double high five | palm to palm on the 2 stressed words |
| RA | Bea's rainbow arms | an arm arc over her head, sway 9% of height |
| TW | star twinkle | eyes up at the tree star; hands open and close (curl 0 -> 0.6 -> 0, 3 times) at the shoulder side; TR on "shine" |
| WV / SW | wave / "everyone" sweep | the hand arrives first, then waves 0.5 AL up and 0.6 out; SW = open-hand sweep of 90 deg in >= 0.9 s |
| LS | long-note sway | arms up (limits above); 2 big sways per bar of 9% of height |
| GA | gather walk | <= 0.6 m/s, facing the travel; children's bells go to their wrist loops |
| AR / AL | arc side-step right / left | the whole arc moves 8 deg (0.45 m) in 3 step-closes, everyone facing the arc centre |
| AI | arc in-and-out | step 0.2 m to the centre on b1 raising the joined hands (children to the shoulder, adults to the chest), back out on b2-b3 |
| FP | final pose | release on b1, children hop, ta-da; breathing and blinks continue to 184.8 (never frozen) |
| SOLO-Teo | Teo's solo | stomp, stomp (foot lifts 0.04 m, alternating; the left hand pats his tummy), hop on b3 |
| SOLO-Ama | Ama's solo | sway 8% of height with the head tilting +-12 deg (the braids swing); on b3 a small curtsey (dip 10% of leg, hands hold her coat hem 0.1 m out) |
| SOLO-Nico | Nico's solo | two tiny shy steps (0.06 m) with hands clasped, then a BIG hop of 0.07 m with arms out on b3: his arc pays off |
| SOLO-Ono | Ono's solo | shuffle step-turn of 90 deg in 1.4 s and back; cap tip at the end (hand >= 0.05 m from the head surface except the brim touch) |
| SOLO-Granny | Granny's solo | hands on hips; heel taps 0.08 m forward on each beat; shoulder shimmy; a wink on "cheer" |
| WL | walk | story walks only; no dance while walking (MOVE-02) |

#### 2.4.4 Bar-by-bar choreography
"Kids" = Pip, Teo, Ama and Nico all doing the same move with their own style and offsets. No character repeats a move code for more than 2 bars in a row. Every bar shows at least 2 different moves. 30+ distinct moves are used.

| bar | start | words | Pip | Teo | Ama | Nico | Granny | Ono | Bea | Santa |
|---|---|---|---|---|---|---|---|---|---|---|
| B1 | 142.518 | We wish 143.10 ... Christmas 144.14 | BR + WB | BR + WB | BR + WB | BR + WB | CP-A | HT | CP-B | BB |
| B2 | 144.608 | wish 145.16, Christmas 146.22 | ST + BR | KB + BR, tummy pat | ST + BR | ST + BR | ST, hand on heart | CP-A | SH | BB |
| B3 | 146.698 | wish 147.22, Christmas 148.24 | HP on "wish" + BR at landing | HP + BR | HP + BR | HP + BR | TR + wave | SOLO-Ono | RA | HT |
| B4 | 148.788 | happy 149.40, year 150.32 | KB + TD (strike on "year") | KB + TD | KB + TD | KB + TD | KB + TD | KB + TD | KB + TD | KB + TD (belly bounce) |
| B5 | 150.877 | instrumental, snow begins | SP 1/2 (snow twirl, palms up) | SC | SC | SC; step 0.19 toward Ama at 152.6 | SC | SC | SP 1/2 (snow twirl) | SC |
| B6 | 152.967 | instrumental | SP 2/2 | SOLO-Teo | HS with Nico | HS | PT with Ono | PT | SP 2/2 | BB |
| B7 | 155.057 | instrumental, "And" 156.12 | ST, turned to the lens by 156.0 | ST | HS 2/2, back home, facing the lens by 156.0 | HS 2/2 | PT 2/2, home by 156.0 | PT 2/2 | CP-B | HT |
| B8 | 157.147 | happy 157.56, year 158.52 | KB + TD | bell to wrist 157.2, **WL to (-0.77, 4.06)** 157.3-159.0 | KB + TD; steps 0.22 toward Pip 158.6-159.2 | KB + TD | KB + TD | KB + TD | KB + TD | crouch .20 158.6-159.4 + small BB |
| B9 | 159.237 | full 160.52, cheer 161.08 (Granny and Ono sing) | CP-C with Ama (bells to wrist 159.1) | **HF** | CP-C | BT, then HP on "cheer" | CP-D | CP-B | CP-E | **HF** (left palm) |
| B10 | 161.326 | full 162.6, cheer 163.16 (children sing) | HC with Ama and Nico (Nico steps 0.45 east on b1 and joins on b2) | HP 161.4, then WL back home 162.6-164.2 | HC | HC | **HH with Ono (the shared smile)** | HH | RA | rises 161.2-162.0, then HT |
| B11 | 163.416 | full 164.48, cheer 164.86 | grip bell 163.42; BT on "full"; BR + HP on "cheer", to the lens | arrives 164.2; BR + HP on "cheer" | as Pip | as Pip | SOLO-Granny | CP-D | CP-E | BD |
| B12 | 165.506 | shine 166.44, bright 166.82 | TW | TW | TW | TW | TW | TW | TW | TW |
| B13 | 167.596 | Merry 167.4, Christmas 167.88, everyone 168.66 | WV (bell wave) + SW | WV + SW | WV + SW | WV + SW | WV + SW | WV + SW | WV + SW | WV + SW |
| B14 | 169.686 | happy 170.6 | WV to Santa + HP on "happy" | SOLO-Teo on "happy" | SOLO-Ama | SOLO-Nico | ST + WV | ST + WV | ST + WV | waves 169.44, turns, **WL east 170.4** with Clover |
| B15 | 171.775 | year 171.86 to 173.34 | LS; bell ring on b3 173.17 | LS | LS | LS | LS | LS | LS | WL (off frame by 175) |
| B16 | 173.865 | outro | GA to the arc | GA | GA | GA | GA | GA | GA | - |
| B17 | 175.955 | | AR | AR | AR | AR | AR | AR | AR | - |
| B18 | 178.045 | | AL | AL | AL | AL | AL | AL | AL | - |
| B19 | 180.135 | | AI | AI | AI | AI | AI | AI | AI | - |
| B20 | 182.224 | to 184.8 | FP: grip bell, hop on b1, ta-da | FP | FP | FP | FP: hand on heart, then wave | FP: cap tip | FP: V arms | - |
Story beats kept inside the dance (PLAN.md):
- snow wonder at 150.9 (B5);
- turn to the lens at 156.1 (B7);
- Teo and Santa at 159.1 (B9);
- Ono and Granny's smile at 161.2 (B10);
- bells to the lens at 163.3 (B11);
- the star at 166.4 (B12);
- the wave at 167.4 (B13);
- Santa's goodbye at 169.4 (B14).
In unison bars, each person keeps their own style: v1 `STYLE` amplitudes, plus offsets.
Singing faces stay <= 30 deg from the lens (STORY-03 and CAM-01). Partner moves in sung bars stay in V (<= 60 deg) and only when that person is not singing (B9: the children). Spins happen only in instrumental bars.

#### 2.4.5 Feet, steps and coats (MOVE-10, MOVE-02, CAST-06)
- Every move above has a stepped foot pattern. A planted foot travels <= 0.005 m/s. A lifted foot clears 0.015-0.03 m (children 0.02). Sway comes from weight transfer: hip lateral shift >= 60% of chest lateral shift, with no spine-only sway.
- Turns, including spins, are <= 95 deg/s. Travel is <= 0.6 m/s.
- Side-steps and arc steps face the arc centre (a dance exception to the 75 deg travel rule). They must be real step-closes: one foot moves while the other is planted.
- Coat limits:
  - knee flexion: children <= 40 deg, adults <= 30 deg;
  - hip flexion: <= 25 deg (stomps and hop prep);
  - leg abduction: <= 15 deg;
  - no kicks.
- Santa's coat and Granny's skirt: no stomps.

### 2.5 Acceptance checks (the builder runs all of these; "fixed" needs the number and a still from the rendered draft, PROC-10)
**F2 faces**
1. A preset sheet: Blender `stills.py face`, 8 characters x 16 presets, front-lit, 512 px crops. In each crop:
   - G mouth opening >= 10% of face height, L >= 14%;
   - O mouth area >= 6% of face area;
   - wide eyes +20% eye area against N;
   - no extra white around the iris (CAST-08);
   - no key tearing the decal.
   The user-facing check: every preset can be named at a glance.
2. Distinctness: two characters on the same preset at the same time differ by L1 >= 0.20 over the key vector.
3. Activity: in every shot where a face is >= 10% of frame height, the non-mouth keys change by L1 >= 0.25 at least once per 2.5 s, and no channel holds constant for more than 4 s (blinks excluded).
4. Events: eyeWide >= 0.6 within (character delay + 0.2 s) of every W or O event in 2.1.6. The B1-B20 hops and every L event show mouthLaugh or mouthGrin >= 0.6 when not singing.
5. FACE-02: `tools/checks/check-lipsync.js` passes on every sung line with the overlays on (mouth >= 85% of the sung amplitude). FACE-03: `receiveShadow` is false on every new layer.

**F4 broom**
6. Every frame 0-82.4:
   - palm anchor to socket <= 0.008 m on both hands;
   - curl 0.75-0.85;
   - palm normal to handle <= 35 deg;
   - wrist reach <= 0.88 AL;
   - handle >= 0.015 m from Ono's measured body outline and >= 0.02 m from his face;
   - bristle tips 0-0.01 m above the snow in the push phase and 0.03-0.05 m in the return;
   - broom angular speed <= 180 deg/s.
7. The lean: knob gap to the wall <= 0.01 m, base on the snow, and the broom still from 82.4 to the end.
8. Stills at 4 stroke phases, the wave (24.4) and the lean (82.2), front and side, close (MOVE-11).

**F5 contacts**
9. A new `v2/check-contacts.mjs`: for every exchange and put-down in 2.3.3 and 2.3.4, per frame:
   - each holding hand's anchor to socket <= 0.008 m;
   - from T to T+0.4, both hands in contact;
   - the object never moves more than 0.02 m in a frame without a holding hand;
   - reach <= 0.85 AL;
   - fingertips (deepest Index and Middle bones) not inside the object by more than 0.004 m and within 0.012 m of its surface at the socket;
   - feet planted from T-1.2 to T+1.0;
   - no prop shows or hides while within 1.5 m of a visible person, except the scripted pocket, belt and eaten states.
   Report the worst value of each per event.
10. `tools/checks/check-hand-body.js`, `check-hand-head.js` and `anatomy.js`, plus the ep 56 `v6/check-hands.mjs` method (hand inside the clothes <= 0.02 m, 0% of frames over).
11. Close front three-quarter stills at T and T+0.3 of each of the 11 exchanges, showing both faces (SCENE-05). Compare each with the v1 render at the same time (PROC-09): shots 34, 39, 45 and 49-51 first.

**F7 dance**
12. A new `v2/check-dance.mjs` over 142.5-184.8:
    - the bar table is reproduced from the engine's move log;
    - no person repeats a code more than 2 bars in a row;
    - >= 2 codes per bar;
    - >= 20 distinct codes in total;
    - strike and hop peaks at -0.05 to +0.10 s of their word;
    - per-person offsets 0.03-0.12 s.
13. Stage-check `planted` (<= 0.005 m/s), heading rate <= 95 deg/s, speed <= 0.6 m/s, children's hands <= shoulder + 0.05, and no hand-in-hand pair crossing (MOVE-13).
14. Frame strips of every move class (MOVE-11) at peak flexion, close and front-lit. Reject any knee or thigh showing through a coat, and any coat hem jumping (CAST-06).
15. `check-vis.js` on every finale shot: every head >= 90% visible and no head discs overlapping (CAM-03). The puppy is out of frame at 159.08-165.08 (MOVE-06).

## 3. Evidence
- Files read: `.claude/agents/bunny-meadow-creative-director.md`, handoff B (06-46-49), `v2/FEEDBACK.md`, `PLAN.md`, `PLAN-B-performance.md` (v1), `shots.json` (shots 28-69 times and cameras), `music/timing.json` (all words 0-173.34), `music/beats.json` (beats 192-264), `chars/CAST.md`, `chars/build_cartoon.py` (face keys, lines 382-489), `chars/specs/ono.json`, `storage/media/episode-57-cast/*.info.json` (morph lists, arm lengths), the GLB bone rest positions (measured), `Xmas57.js` (all), `Xmas57Hands.js`, `Xmas57Set.js` (props: bundle, basket, lantern, bells, broom, tray, bowl, lines 640-740), `Hill45Rig.js` `grip()`, `Nick12Hands.js` `palmLevel`.
- Learnings read: movement.md "Little by Little V5" (reach in arm lengths, deterministic hand-over), "Ep 56 v3/v4", "Ep 52 v5"; characters.md "Ep 55 v5 expressions", "Ep 56 v4", "Ep 55 v8"; scenes.md "Ep 50 v11" (dance circle speed), "Ep 50 v6" (organised dance).
- Measurements: the reach audit and the exchange solver (approximate shoulder model: crouch and bow from the v1 tables, no IK; the builder re-measures on the posed rigs). The broom grip search found worst reach 0.85 AL at crouch .03, bow .42, P (.16, .78, .26), grips 1.02 / 0.86. The arc spacing, mark distances and walk speeds were computed from the coordinates above.
- Rule ids applied:
  - PROC-04: v2 as an opt-in engine copy.
  - PROC-07/08: corrections only; every instance of F5, including the kitchen and the pops.
  - PROC-09/10: compare renders at the same times; measured gates.
  - STORY-02: named object fully in frame, one action per word.
  - STORY-03: mouths only for the singers; singing overlay keeps the visemes.
  - CAST-06: coat limits. CAST-08: no extra white around the eye; soft keys.
  - CAM-01/03: open arc instead of a closed ring; face yaw limits.
  - SCENE-01: no pops (pockets, belt, eaten). SCENE-02: lantern warmth on a small object. SCENE-05: both faces at every give.
  - MOVE-01: capsule clearances at the Santa marks. MOVE-02: walk and turn speeds, no dance while walking. MOVE-04: gesture hand = side of the target, `palmLevel` after IK. MOVE-05: blended moods and poses.
  - MOVE-06: puppy out of frame at 159-165. MOVE-09: five-finger grips, both hands on carried objects. MOVE-10: planted feet, step-turns, offsets. MOVE-11: frame strips per move class.
  - MOVE-12: per-character habits, styles and faces. MOVE-13: side-by-side hands, hands out of the clothes.
  - FACE-02/03: lip amplitude, `receiveShadow`.
- New lesson for the learnings (PROC-03; the builder records it): "Before keying any hand contact, solve reach from the posed shoulder on the measured rig. Cartoon arms are short (children 0.25-0.36 m, a seated Santa cannot reach below 0.57 m). An IK clamp hides the miss as a floating prop. A hand-over needs a shared hold of >= 0.4 s with the object as master, and a tool such as a broom must drive the hands, not follow them."

## 4. Assumptions
- Pass A accepts the story-prop changes in 2.3.2 a-f (basket stays home; pockets; Santa's bundle on the belt; lantern on the bench; Santa rises at 134.3). A fallback exists for the basket.
- The set can add small states: bell wrist loops, bundle open flaps, a cookie bite notch, cookie-half props, a snow-puff emitter, the lamp switch moved to the wall.
- The 3/4 bar of 3 grid beats is right for this recording (the line starts fall within 0.1-0.4 s of bar starts).
- Rig numbers stay close after F1/F9 changes. If the cast is rebuilt, re-run the reach planner; all positions are derived, not fixed.

## 5. Unresolved issues
- **[A/C]** Shot titles 26-28, 31, 41 and 52 change (basket, pockets, Santa rising at 134.3).
- **[A/C]** The finale camera: shots 68-69 are too wide and high for the dance. The plan needs a medium-wide shot from the south (about (-1.75, 1.8, 10.5) looking at (-1.75, 0.9, 4.7)) for 173.34-180.1, with the crane from 180.1.
- **[A/C]** B5-B7 need one wide frame holding both partner pairs, the two twirls and the adults.
- The pocket tuck puts 60% of the bundle inside the coat on purpose. Check it in a close still: no part through his back or sleeve.
- `eyeLook` keys can read cross-eyed. If the stills show that, cap them at 0.6.
- The arc's 0.61 m spacing is near the limit for Pip and Teo (0.85 AL). The planner may tighten the east end to 0.55.
- Nobody has listened to the singer (as in v1); the singer map is unchanged.

## 6. Technical dependencies
- A v2 opt-in engine copy (for example `Xmas57v2.js` with a `Xmas57Face` mixer, a `contacts` module and a dance bar table).
- `build_cartoon.py` new keys, then a rebuild of the 8 GLBs (rig clip rows already exist, CAST-05).
- Set additions listed in 4.
- Checks: `check-lipsync.js`, `check-vis.js`, `check-hand-body.js`, `check-hand-head.js`, `anatomy.js`, ep 56 `v6/check-hands.mjs`, stage-check `planted`, and the new `check-contacts.mjs` and `check-dance.mjs`.
- No server or render while another session renders (PROC-05/12).

## 7. Next actions
1. Merge with Pass A and C v2 (A decides 2.3.2 a-f; C adds the finale coverage).
2. Add the face keys and rebuild the cast. Make the preset sheet (check 1) before animating.
3. Write the reach planner and the contact system. Re-mark every contact from 2.3.3 and 2.3.4 and run check 9 on a `--draft`.
4. Broom solver and stroke; checks 6-8.
5. Dance bar table, then checks 12-15.
6. Fill `logs/learnings/episode-57/applied-v2.md`, then `gate.mjs 57`. One delivered preview v2, then STOP (PROC-01/02).

## 8. Validation status
- Inspected: the engine code paths named in the root causes; the rig bone positions (measured from the GLBs); the face key list (builder source and info.json); all lyric and beat times used.
- Computed reach audit, exchange solver, broom search, arc spacing and walk speeds. These use a simplified shoulder model, not the IK.
- Not inspected: no render, no stills, no engine run (read-only task). The v1 preview frames at the user's times were not viewed. The F1 and F9 rebuilds were not seen. Every gate above is a target for the build.
