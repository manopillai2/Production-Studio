# Ep 66 cast ("Silent Night, Glory's Lullaby")

Built 19 Dec 2026 by the CHARACTERS builder. Sources: `chars/` (copies of the ep 64 / 58 / 61 / 62 builders; originals untouched).
GLBs: `storage/media/episode-66-cast/j/<id>.glb` (rig v3; load these). `base/` = 26-bone intermediates. Build: `bash chars/run.sh [ids]`,
measure: `node chars/measure66.mjs <ids>` -> `chars/measure66.json`. **Every movement of these characters is untested in the Lab; v1 is its first review.**
No stills were rendered and nothing was judged by eye (rule 0c): everything below is measured from the GLB files.

## Body (m, from the GLB; y up, floor 0)

| | glory | hostA | hostB | hostC | hostD | mary | joseph | ama | teo | grandpa |
|---|---|---|---|---|---|---|---|---|---|---|
| head-top height (skin) | 1.25 | 1.18 | 1.1 | 1.14 | 1.05 | 1.5 | 1.66 | 1.15 | 0.9 | 1.55 |
| top incl. hair | 1.267 | 1.196 | 1.145 | 1.174 | 1.065 | 1.544 | 1.683 | 1.17 | 0.937 | 1.579 |
| head ratio | 0.33 | 0.34 | 0.35 | 0.34 | 0.36 | 0.255 | 0.245 | 0.35 | 0.4 | 0.27 |
| eye height | 1.017 | 0.954 | 0.883 | 0.921 | 0.837 | 1.286 | 1.436 | 0.927 | 0.698 | 1.32 |
| shoulder | 0.775 | 0.72 | 0.66 | 0.695 | 0.62 | 1.043 | 1.17 | 0.69 | 0.495 | 1.054 |
| elbow | 0.604 | 0.563 | 0.517 | 0.544 | 0.487 | 0.837 | 0.937 | 0.541 | 0.394 | 0.85 |
| wrist | 0.448 | 0.419 | 0.387 | 0.405 | 0.366 | 0.65 | 0.725 | 0.405 | 0.302 | 0.664 |
| arm (shoulder-wrist) | 0.415 | 0.382 | 0.346 | 0.369 | 0.321 | 0.498 | 0.565 | 0.362 | 0.244 | 0.495 |
| upper + fore | 0.217+0.198 | 0.199+0.182 | 0.181+0.165 | 0.193+0.176 | 0.168+0.153 | 0.26+0.238 | 0.296+0.27 | 0.189+0.173 | 0.128+0.117 | 0.259+0.236 |
| hand length | 0.113 | 0.105 | 0.096 | 0.101 | 0.089 | 0.132 | 0.159 | 0.103 | 0.081 | 0.141 |
| hip joint | 0.294 | 0.277 | 0.258 | 0.268 | 0.247 | 0.465 | 0.515 | 0.27 | 0.212 | 0.481 |
| knee | 0.159 | 0.15 | 0.14 | 0.145 | 0.133 | 0.251 | 0.278 | 0.146 | 0.114 | 0.259 |
| ankle | 0.056 | 0.053 | 0.049 | 0.051 | 0.047 | 0.067 | 0.075 | 0.052 | 0.041 | 0.07 |
| thigh / shin | 0.135/0.103 | 0.128/0.097 | 0.119/0.09 | 0.123/0.093 | 0.114/0.086 | 0.214/0.184 | 0.237/0.203 | 0.124/0.094 | 0.097/0.074 | 0.221/0.19 |
| cloth half width at hand height | 0.108 | 0.102 | 0.095 | 0.099 | 0.091 | 0.138 | 0.184 | 0.115 | 0.114 | 0.194 |
| bones / morphs / fingers | 79 / 43 / 5 | 79 / 43 / 5 | 79 / 43 / 5 | 79 / 43 / 5 | 79 / 43 / 5 | 77 / 42 / 5 | 73 / 42 / 5 | 71 / 42 / 5 | 71 / 42 / 5 | 71 / 42 / 5 |

## Seats (seat TOP = knee + 1 cm)

| | glory | hostA | hostB | hostC | hostD | mary | joseph | ama | teo | grandpa |
|---|---|---|---|---|---|---|---|---|---|---|
| SEAT TOP | 0.169 | 0.16 | 0.15 | 0.155 | 0.143 | 0.261 | 0.288 | 0.156 | 0.124 | 0.269 |
| seated hip joint | 0.159 | 0.15 | 0.139 | 0.144 | 0.133 | 0.251 | 0.278 | 0.146 | 0.115 | 0.26 |
| seated shoulder | 0.64 | 0.593 | 0.541 | 0.571 | 0.506 | 0.829 | 0.933 | 0.566 | 0.398 | 0.833 |
| seated eye | 0.882 | 0.827 | 0.764 | 0.797 | 0.723 | 1.072 | 1.199 | 0.803 | 0.601 | 1.099 |

## Wings (m)

| | glory | hostA | hostB | hostC | hostD |
|---|---|---|---|---|---|
| folded top y | 0.825 | 0.767 | 0.704 | 0.741 | 0.661 |
| folded bottom y | 0.193 | 0.17 | 0.148 | 0.165 | 0.131 |
| folded half span | 0.269 | 0.254 | 0.237 | 0.245 | 0.226 |
| folded rearmost z | -0.18 | -0.171 | -0.16 | -0.165 | -0.153 |
| open span | 1.185 | 1.119 | 1.043 | 1.081 | 0.996 |
| open top y | 0.877 | 0.816 | 0.749 | 0.788 | 0.705 |
| open bottom y | 0.541 | 0.499 | 0.454 | 0.482 | 0.423 |
| clear head folded/open | 0.049 / 0.046 | 0.046 / 0.054 | 0.04 / 0.082 | 0.043 / 0.075 | 0.037 / 0.037 |
| clear arms+hands folded/open | 0.009 / 0.036 | 0.009 / 0.034 | 0.008 / 0.033 | 0.009 / 0.033 | 0.008 / 0.032 |
| min gap to robe folded/open | 0.006 / 0.002 | 0.006 / 0.001 | 0.006 / 0.001 | 0.006 / 0.001 | 0.006 / 0.001 |
| clear sash bow folded | 0.047 | 0.047 | 0.04 | 0.041 | 0.041 |
| wing inside robe folded/open | 0 / 0.004 | 0 / 0.004 | 0 / 0.003 | 0 / 0.003 | 0 / 0.003 |

## Engine notes for the cast
- Face morphs: all face57 names plus `pupilBig` (pupil x1.22) and `glintBig` (glint x1.30, second glint x1.40). Scale `pupilBig` by (1 - eyeBlink) so it does not poke through a closed lid. `eyeLookIn` and the brow split were cut at the merge.
- Wings: meshes `m_wingL`, `m_wingR`; bones `WingL1..3`, `WingR1..3` (shoulder, elbow, hand) under `Spine2`. The bind pose is FOLDED. Morph `wingOpen` 0..1 on both wing meshes opens them. Each wing bone's local Z points back: rotation about local Z raises / lowers (mirror the sign for R: check once on screen). Breath about +-3 deg and flutter +-12 deg go on `Wing*1`; `Wing2/3` only make sense when open. Wing bones are NOT in the folded feathers' rest directions, so large bone rotations with wingOpen near 0 will look wrong.
- Wings are two thin feather layers without a blade behind them; the sides are not closed by a solid root. No halo (cut).
- Arm bent forward or up was not posed: arm/wing clearances above are for the rest pose only.
- Folded wing: 6 mm off the robe at the root, further off toward the tips; 8-9 mm from the back of the upper sleeves at the shoulder at rest (under the plan's 3 cm). Check Glory in any pose that draws the shoulders back.
- Glory's and the hosts' sash tails hang on `SashTail1..2`. Mary's veil: `VeilL1..3` / `VeilR1..3`. Joseph: `Beard1..2`. All skirted characters: `Robe{Front,L,Back,R}1..3`. Hair: `Hair1..3`.
- Hems were not raised by the rig stage (`--hem 0`): the designed hem lengths are kept.
- Joseph's coat is named `g_coat` and Grandpa's mantle `g_abaya` (not `cloak`, so no standoff push). Grandpa's cloth is 0.19 m half width at hand height (Joseph 0.18): watch his hanging hands against the mantle.

## Baby (`j/baby.glb`, source `chars/baby66.py`; baby frame: lies along x, head at -x, y up)
| measure | value |
|---|---|
| length, hood to foot end | 0.549 m (plan said 0.52: the hood grew with the head) |
| head skin (x, y, z) | 0.142 x 0.149 x 0.146 m (radius 0.073) |
| head centre | (-0.268, 0.077, 0) |
| eye white / iris | 30.1 / 23.4 mm (iris 0.78 of the eye) |
| brow to hood, closest | 9.3 mm |

- Nodes: `Head`, `Face` (scaled 1.106), `EyeL/R` > `EyeBallL/R` (iris, light iris, pupil, two glints: rotate for gaze, about +-12 deg sideways, +-8 deg up/down), `EyelidL/R` (rotate to open, as baby61c), `BrowL/R` (empties: move along local +y by 0.002 m to lift), `MouthPivot` > `Mouth` (morphs `smile open yawn coo pout`), `HandPeek` with `Finger0..3`, `Tip0..3`, `Thumb`; cloth morphs `ChestSwell`, `Kick`. Long lashes removed (a thin lid line stays). No grasp (cut). The fleece is the set builder's.

## Hazel the donkey (`j/hazel.glb`, source `chars/donkey66.py`; faces +z)
| measure | value |
|---|---|
| back top (withers without mane) | 0.995 m |
| top of the mane at the withers | 1.092 m |
| ear tips | 1.454 m |
| belly underside | 0.50 m |
| body width | 0.49 m |

- Bones: `Root, Hips, Spine, Chest, Neck, Head, Jaw, EarL, EarR, Mane1..4, Tail1..4, FrontUp/Lo/Can/Hoof L/R, RearThigh/Shin/Can/Hoof L/R`. Ears move on their own bones. Morphs `blinkL`, `blinkR`, `breathe`. Same bone names as the ep 62 foal; the lying posture is the engine's job and is untested.

## Reused, not built here
Lamb, ewes, Biscuit and doves are reused as they are (no lamb bow, no Biscuit collar recolour). The fleece and crook are prop/set items.
