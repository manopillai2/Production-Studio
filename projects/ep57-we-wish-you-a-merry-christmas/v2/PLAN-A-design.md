# Ep 57 v2, Pass A (character design): costumes F1, uniqueness F9, face side of F2
Creative Director, 14 Dec 2026. Corrections only (PROC-07): story, world, colours, roles, hair styles, heights and head ratios stay. The user praised the style; this pass makes the clothes real, cherishable cloth and gives every person their own face.

Builder: a v2 copy of `projects/ep57-we-wish-you-a-merry-christmas/chars/` in `v2/chars/` (same `build_cartoon.py` + `v2lib.py` + a new `outfit57v2.py` + `face57.py` + `cloth57.py`), output `storage/media/episode-57-cast-v2/` (v1 folder untouched, PROC-04). Blender 5.3, local, no Meshy, 0 credits.

**Engine contract that must not change:** bone names and count, all 28 morph names (no renames; extra morphs allowed), node names `bell_belt1..4`, spec `height` and `headRatio` (engine `specs` list in CAST.md), metalness 0. Re-report arm length (info.json `armLength`) for each person in CAST.md; it changes only where `shoulderK` is set (below).

---

## 1. Why the v1 costumes read as "steps, not cloth" (measured from the code and from the stills)
Stills (rendered from storage, CPU, my scratch folder): Granny front/side/back, all 8 bodies, all 8 faces; preview-v1 frames at 8, 30, 45, 52, 66, 88, 98, 116 and 130 s.

| # | What you see | Where it comes from in the code |
|---|---|---|
| S1 | Granny: a lavender drum round her hips with a flat bottom shelf, then the skirt under it | `outfit_granny`: `cb = Robe(..., hip_y-0.035H, flare 1.30, folds 0.010)` + `cb.sheet('cardtail', lift 0.012H)`. Folds 0.01 make it a smooth cylinder; the solidified 0.006H sheet ends level all round, so it is a ring with a vertical wall |
| S2 | A second ring on the drum's bottom edge | `cb.band('cardhem', trim, ..., lift 0.016)`: a separate 0.022H band, level, 4 mm proud of the drum |
| S3 | The apron jogs out in three steps in side view and its sides hang in zig-zags | `panel57('apron', ..., bv)` ray-casts every vertex straight from the front onto `front_bvh('top','skirt','cardtail')`: wherever the surface below has an edge (cardigan hem, hem band, sash), the apron copies it as a ledge. `panel57` is used for every pocket, bib and placket too |
| S4 | A red ring round the waist on top of everything | `waist_sash(red, ..., lift 0.018)`: a closed level lathe |
| S5 | A shelf at the hips of every coat and skirt (Pip, Ama, Nico, Ono, Bea, Santa, Granny) | `Robe.r()`: radius rises on a sine to `over = 1.14 torso_rx` over the first 34 % and then goes LINEAR to the hem; the slope breaks at t = 0.34 (a kink every light catches), and `max(rx, top)` adds a second kink |
| S6 | Lampshade pleats instead of folds | `f = 1 + folds * t * sin(a * 11)`: one sine, 11 identical folds, amplitude linear in t, hem perfectly level (y constant) |
| S7 | Rings at wrists, necks, boot tops, hat brims | `arm_cuff` lathes (lift 0.0036-0.0075H), `collar_ring` (a cylinder), `boots` top trim, `hat_edge` + 36 rib balls, Santa's `coathem` band: all level, all constant thickness. Learning ep 55 v2: "cuff trims wider than the wrist read as rings" |
| S8 | Smooth clay, not fabric | `cloth()` calls `smooth_fabric` with NO normal map (`nrm=None`); the colour has a 2.5 % diagonal ripple only. The knit painter `cell_fabric` (normal-mapped) exists in v2lib but ep 57 never calls it |
| S9 | Torso is a tube with no shoulder slope, no seams, no drape | the coat body is the voxel `top` blob (ellipsoid + capsules) recoloured by `dress_body`; nothing follows the shoulders, chest or back |
| S10 | Things stuck on, not sewn on | plackets, straps, pocket outlines are 4-5 mm round `trim57` tubes; pockets are flat `panel57` slabs; Teo's straps end in mid-air at the back (back still) |

Granny is worst because she stacks five level edges between waist and knee (S1 S2 S3 S4 S5) and her apron copies them.

## 2. Why every face looks the same (F9, F2)
`make.py` gives ALL eight people one `FACE` dict: `headWide 1.1, headDeep 1.0, eyeLow 0.12, eyeGap 0.39, irisK 1.08, glintK 1.45, cheekY -0.46, noseY -0.4, noseK 0.8, mouthY -0.62, mouthK 0.95, restSmile 0.12`. The head is one ellipsoid, the eye one ellipse, the mouth one curve. Only `eyeSize` (0.90-1.06), skin, iris (all dark brown except two) and hair differ. In the bald face sheet the eight are the same face at different scales: exactly the user's words.

---

## 3. Shared builder changes (implement once, then the per-character sheets just set numbers)

### 3.1 Face (`face57.py`, exec'd from build_cartoon.py; new spec keys, defaults = v1 values so pets and old specs build unchanged)
**Head shape.** Spec `head: {W: [5 numbers], D: [5 numbers], top, bot}`. W and D are width and depth multipliers at uy = -0.8, -0.4, 0, +0.4, +0.8 (uy = unit height on the head, +1 crown, -1 chin), interpolated with a cubic (Catmull-Rom, clamped flat beyond the ends). `top` scales the half-height above the head centre, `bot` below it.
- Head mesh: build the UV sphere as now, then for each vertex with unit coords (ux, uy, uz): `x = ux*hx*W(uy); y = cy + uy*hy*(top if uy>0 else bot); z = cz + uz*hz*D(uy)`.
- One helper `fy(k) = cy + k*hy*(top if k>0 else bot)`; replace EVERY `head_c[1] + hy*k` used for features (eye_y, brows, nose, mouth, cheeks, ears, Santa beard `hy_`) with `fy(k)`.
- `surface_z(x, y)`: `uy = (y-cy)/(hy*(top if y>cy else bot)); q = 1 - (x/(hx*W(uy)))**2 - uy**2; z = cz + hz*D(uy)*sqrt(q)`.
- `hair_point(a, q, P)`: `x = hx*P*W(q)*r*sin a; y = cy + hy*P*q*(top if q>0 else bot); z = cz + hz*P*D(q)*r*cos a` (r = sqrt(1-q*q)); `hair_normal` divides by the same scaled radii. `v2_ears` x = `hx*W(uy_ear)*0.985`. `head_tint` uses `nx = p.x/(hx*W(ny))` and the same ny mapping. Glasses temples use `hx*W`.
**Eyes.** New keys `eyeW, eyeH` (multiply eye_rx, eye_ry), `eyeTop, eyeBot` (scale the upper/lower half of every eye layer), `eyeTilt` (outer-corner lift, share of eye_ry; + up, - down). One remap used by white, iris, pupil and the blink/squint/wide keys: `(u, v) -> (cx + u*rx, cy + (v*(eyeTop if v>0 else eyeBot) + eyeTilt*u*m)*ry)` (m = +1 left eye, -1 right). Glints keep the plain circle. The lash line follows the remapped top edge. Iris/pupil remapped too, so a flat bottom crops the iris like a lower lid (reads as a smiling eye, never staring: CAST-08).
**Brows.** `browThick` (replaces 0.024), `browArch` (0.05), `browLift` (1.36), `browLen` (0.88), `browTilt` (inner-end lift, share of hy; + = kind/worried, - = determined).
**Nose.** `noseW, noseH, noseD` multiply the three radii (`hx*0.065*noseK`, `hy*0.058*noseK`, `0.016H*noseK`).
**Mouth.** `restSmileL, restSmileR` (corner lift at rest, replace restSmile), `restOpen: [top, bottom]` (Basis opening; visemes stay absolute shapes), `lipThin` (multiplies `thin`), `teeth: none|row|gap|two`. Teeth = one decal between `inside` (0.0064H) and `tongue` (0.0070H) at lift 0.0067H, white `#fbf8f2` rough 0.4, shape = upper 38 % of the inner opening, width factor `min(1, (top+bottom)*6)` so it is zero-width (invisible) when the mouth is closed; `gap` = two decals split by 0.10*mw; `two` = two upper incisors only, each 0.22*mw wide. Shape keys on the teeth for every MOUTH key, like the tongue. receiveShadow false like the other face layers (FACE-03).
**Small marks** (decals at lift 0.0013H, colours from the skin): `dimples: [[x,y,r]]` (colour skin*0.82), `mole: [x,y,r]` (#5a3426), `freckles` (existing P2 list), `crinkle: k` (two soft arcs at the outer eye corner, colour mix(skin, cheek 0.3)*0.9, only Ono). `appleCheeks: k` (Santa's apple balls generalised; size hx*0.17*k).
**Ears.** `earK` (size), `earLong` (extra ry scale), `earOut` (degrees outward tilt).
**Expression identity (shape keys, same names).** Per-spec multipliers baked into the morph targets: `squintK` (replaces squash 0.4 for eyeSquint), `wideK` (eyeWide scale 1.10/1.14 → 1 + 0.10*wideK / 1 + 0.14*wideK), `smileK` (multiplies the corner lift and width of mouthSmileL/R), `smileOpen` (adds a bottom opening to mouthSmileL/R, so some smiles show teeth), `browK` (multiplies all brow key offsets), `cheekK2` (cheekSquint lift). The engine's mood weights stay; the same weight now gives each face its own smile, laugh and wonder.
**Body.** `shoulderK` (scales shoulder_x and the shoulder capsule; rig moves, arm length same), `hipK` (scales the hips blob in x), `neckK` (neck capsule length). Small values only (±10 %).

### 3.2 Cloth (`cloth57.py`): one continuous surface per garment, painted per garment
**A. `Loft` garment** (replaces `Robe`, `shell`, `panel57`, `garment_ring` for every visible garment):
- Rows are horizontal rings from `y_top` to the hem, one row per 0.008H; columns `na` round (72 adults and Santa, 60 children), or an angle range for open fronts.
- **Radius = body clearance, never another garment's edges.** `body_r(y, a)`: ray from outside toward the vertical axis at angle a (0 = front) against a BVH of the UNDER-BODY only (`top`, `hips`, `Leftleg`, `Rightleg`; no sleeves, hands, hair). Garment radius `r(y,a) = max(design_r(y,a), body_r(y,a) + ease_layer)`, where `ease_layer = 0.004H` for layer 1, `+0.006H` per layer above it. Then smooth rows along y with a 5-tap gaussian (two passes) and re-apply the max once. This makes every profile C1 smooth: no kink, no shelf.
- `design_r(y, a)` = key rings given per garment (y, rx, rz, as shares of torso_rx), interpolated with PCHIP (monotone cubic) in y, never piecewise-linear.
- **Folds:** `d(a,t) = A * t**1.4 * (0.55 sin(n1 a + p1) + 0.30 sin(n2 a + p2) + 0.15 sin(n3 a + p3))`, t = 0 at the hang line, 1 at the hem, phases from `RNG`; radius `*(1 + d)`. Gathered skirts add `0.006H * (1-t)**3 * sin(28 a)` (gathers that fade within the top third). Folds are skipped (gate 0.25) where a pocket or appliqué sits, so pockets lie flat.
- **Hem drape (never level):** `y_hem(a) = y_hem0 - back_drop*(1 - cos a)/2 - 0.55 * d(a,1) * r_hem`: fold crests lift, troughs drop, the back hangs lower. Rows interpolate from the top to `y_hem(a)`.
- **Hem finish:** solidify 0.004H (children 0.0045H); the last 0.012H gets a 1.5 mm outward roll `r += 0.0015H * bump(t>0.97)` and a painted hem stitch (below). No separate hem band on any garment.
- **Openings** (cardigans, open coats): `a` spans `[g(y), 2π - g(y)]` with `g(y)` the half-gap at the front, eased with sm01 so the front edges curve away below the last button.
- **UV:** u = (a - a0)/(a1 - a0), v = row fraction (0 top, 1 hem). Each garment has its own non-tiled atlas, so seams, folds and embroidery are painted at exact places.
- **Surface function:** each Loft keeps `pos(a, y, lift)` (analytic, same formula). Pockets, plackets, appliqués, buttons and aprons are placed with `pos()` of the garment they sit on, never ray-cast onto a stack (kills S3).
- **Under-layers:** after the outer garment exists, shrink the hidden under-body (`top`, `hips`, leg parts it covers) 0.004H inward along normals and decimate them to 0.35. This is the anti-clipping margin and saves triangles. Leave neck, wrists and the part below each hem untouched.
**B. Sleeves:** `sleeve57(side)`: a loft along the arm axis from 0.03H inside the shoulder to the wrist, rings perpendicular to the arm, radius `limb*[1.32 at the shoulder, 1.26 at the elbow, 1.13 at the wrist]` (PCHIP), plus three crescent elbow wrinkles on the inner side (amplitude 0.0025H, angular gate ±50 deg, spacing 0.012H). Weights: `Shoulder`/`Arm`/`ForeArm` with a smooth blend ±0.04H about the elbow. The sleeve ends at `wrist - 0.002H`; cuff = either a painted rib band (knits) or a turned-back cuff (one short loft, r + 0.003H, length 0.035H, lining colour). Outer radius at the wrist ≤ `limb*1.30` (no rings). Hands: `v2_hand` unchanged (soft short fingers, MOVE-13).
**C. Fabric painters** (numpy, like `cell_fabric`; colour + normal, exported as JPEG q88 via `export_image_format='JPEG'`):

| kind | colour map | height (normal) map | normal strength, roughness |
|---|---|---|---|
| `knit` stocking stitch | V-stitch per cell (existing `cell_fabric`), stitch 10 x 9 mm children, 12 x 11 mm adults | V ridges | 1.0, 0.95 |
| `rib` | knit with 2x2 rib columns | cos columns | 1.0, 0.95 |
| `cable` | knit + 3-cell rope: `s1 = |x - 0.5 - 0.35 sin(2πy/P)|`, `s2` with -sin, `h = max(exp(-(s1/0.18)^2), exp(-(s2/0.18)^2))`, the strand on top swaps every half period P = 6 cells | rope | 1.0, 0.95 |
| `felt` (duffel, boiled wool) | base ± 4 % two-octave mottling | fine fibre noise (period 1.5 mm) | 0.35, 0.92 |
| `cotton` | base ± 2 %, plain weave 1.2 mm | weave | 0.25, 0.85 |
| `cord` corduroy | wales 4 mm, grooves 12 % darker | `0.5 + 0.5 cos(2π u C / 0.004)` | 0.8, 0.9 |
| `herring` herringbone tweed | columns 8 mm of ±45 deg twill, alternating, ±7 % | same | 0.5, 0.9 |
| `velvet` | base, folds shaded deeper (below) | very fine noise | 0.2, 0.6 |
| `leather` | base ± 3 %, soft creases | low noise | 0.3, 0.45 |
| `fur` | off-white ± 3 %, blue-grey 10 % in the deepest strands | streaks along the trim direction, period 2 mm | 1.0, 0.98 |

Every atlas also gets, painted in this order: (1) fold shading from the analytic `d(a,t)`: valleys `*(1 - 0.12*sm01(-d/A))`, crests `*(1 + 0.04*sm01(d/A))`; (2) seams: a 1 mm groove (height -1) plus running stitch dashes 3 mm / gap 2 mm in the thread colour, 1.5 mm from the seam; (3) hem stitch 12 mm above the hem; (4) embroidery bitmaps (`HEART7`, `SNOW7`, `TREE`, new ones below) as cross-stitch: each `#` cell = an X of two 0.8 mm strokes, cell size given per garment, with a small raised height (+0.6). Sizes: main garment 1024 x 1024 (adults, Santa) / 1024 x 512 (children); sleeves, collars, hats, scarves 512 x 512; small parts 256.
**D. Trims:** `fur57(path, r)`: a tube along a closed or open edge path, radius `r * (1 + 0.16*n1 + 0.06*n2)` with two octaves of value noise along s and around θ (a soft irregular outline), `fur` texture; replaces every ring of balls and fur lathe. `rickrack57(path, amp 0.004H, period 0.012H, r 0.0022H)`: a tube along a zig-zag laid on the surface with `pos()`. `piping57`: tube r 0.0018H. `button57v2`: domed disc with 2 or 4 holes (v2lib `button`) and a thread X tube in the thread colour.
**E. Weights:** coats and short skirts `body_w` (existing); long skirts `skirt_w(p) = {'Hips': 1-k, legs: k}`, `k = 0.45*sm01(drop/0.25H)`, side split `sm01(0.5 + x/(1.4 torso_rx))` (half follows the legs, so boots never poke through at a 32 deg stride); Santa keeps `lap_w`. Everything rigid on the head stays `rigid(…,'Head')`.
**F. Triangle and size budget:** people ≤ 95k triangles, Santa ≤ 110k (v1: 56-82k); GLB ≤ 10 MB each. Savings to reach it: decimated under-layers (A), Bea and Teo curl balls `seg 8, rings 6`, no rib balls on hat brims (painted rib instead).

---

## 4. Uniqueness at a glance (no two share a head shape or an eye shape)

| | Pip | Teo | Ama | Nico | Granny | Ono | Bea | Santa |
|---|---|---|---|---|---|---|---|---|
| Head shape | **apple** (round, fullest at the cheeks) | **bun** (wider than tall, flat crown, low full jowls) | **egg** (tall oval, narrow soft chin) | **rounded square** (flat sides, broad soft jaw) | **full moon** (wide circle, short chin) | **long bean** (tall, straight sides, long chin) | **heart** (wide cheekbones, small pointed-soft chin, broad brow) | **pear** (narrow temples, wide jowls) |
| Front aspect W/H target | 0.98 | 1.20 | 0.86 | 1.02 | 1.10 | 0.80 | 0.92 | 0.95 |
| Eye shape | **big round** | **small tall bean, close set** | **almond, up-tilted** | **soft half-moon** (flat heavy top lid) | **crescent smile** (flat bottom, kind droop) | **small bead, droop** | **wide almond, little wing** | **small twinkle** (round, flat-ish bottom) |
| Iris | hazel amber #8a5a2b | near-black #24140a, big pupil | dark chocolate #4a2c18 | moss green-grey #5f7d4e | blue-grey #5a78a0 | warm brown #3b2a1e | amber brown #5a3216 | sky blue #3f78c4 |
| Teeth (open mouth) | row | none (toddler) | **gap** (missing front tooth, age 6) | **two** bunny teeth | small row | row | full bright row | row |
| Signature mark | rosy round cheeks | huge blush, sticking-out ears | beauty spot under left eye | freckles + glasses | apple cheeks, hairpins | long ears, laugh crinkles, glasses | dimples, hoop earrings | apple cheeks, beard |
| Silhouette | two buns + swing coat | hat bobble + round belly + short legs | long braids + hood + knee coat | hood with fur ruff + glasses | bun with pins + full skirt + apron | tall stooped + flat-brim knit cap + long scarf | afro puff + headwrap + tall A-line coat | round + hat tail + bells |

---

## 5. Character sheets
Numbers are spec keys (section 3.1). Unlisted keys = v1 values (FACE dict in make.py). Height, headRatio, build unchanged.

### 5.1 PIP (girl, 4.5 y, 1.00 m): the eager leader and bell ringer
**Face and body**
| key | value | why |
|---|---|---|
| head | W [0.96, 1.07, 1.03, 0.97, 0.92], D [0.98, 1.02, 1.0, 1.0, 0.97], top 1.0, bot 0.95, headWide 1.10 | apple: fullest at the cheek line |
| eyes | eyeSize 1.06, eyeW 1.08, eyeH 0.94 (circle), eyeTop 1, eyeBot 1, eyeTilt 0, eyeGap 0.40, eyeLow 0.12, irisK 1.0, glintK 1.5, lashK 1.0 | big round open eyes |
| brows | browThick 0.028, browArch 0.07, browLift 1.40, browLen 0.80, browTilt +0.02 | short round brows, sit high: eager |
| nose | noseW 1.0, noseH 1.0, noseD 1.0 (button) | |
| mouth | mouthK 1.05, restSmileL/R 0.16, restOpen [0.0, 0.025], teeth row, smileK 1.25, smileOpen 0.05 | a ready-to-sing open smile; her joy shows teeth |
| cheeks | cheekK 1.15, blush 1.15, cheekY -0.46 | round pink |
| ears | earK 1.0 | |
| expression | squintK 0.45, wideK 1.2, browK 1.2 | big readable reactions |
| body | as v1 | |
Posture (Pass B): leans forward 3 deg, chin up 4 deg, weight on the balls of the feet. Signature gesture: points the way with a straight arm, then claps above the head. Joy: bounces on her toes (heel raises on the beat). Default face: bright and eager (brows +0.15).

**Costume: a hand-knitted Christmas swing coat**
| garment | construction | colour | how to build |
|---|---|---|---|
| Swing coat | one `Loft` from the neck to mid-thigh (hem y = hip_y - 0.075H as v1); A-line: key rings waist rx 1.02, hip 1.18, hem 1.46 (x torso_rx; rz 0.92 of rx); folds A 0.05, n 6/9/13; back_drop 0.006H | red #e03a3c, rib #c02a30 | geometry + `knit` atlas 1024x512 |
| Fair Isle hem band | knitted INTO the coat (no extra geometry): two rows of `SNOW7` (cell 3.5 mm) in white #fbf7ee between two 2-row white stripes, 0.045H above the hem; little yellow #f6c31c dots between the flakes | | painted in the atlas |
| Star | intarsia white star on the chest, R 0.062H as v1, plus a running stitch outline 2 mm inside in yellow #f6c31c | white #fbf7ee | painted in the coat atlas (no decal slab); a +0.4 height so it reads knitted in |
| Collar | round knitted collar with 6 scallops each side (picot edge), lies flat on the shoulders, 0.035H deep | white #fbf7ee | panel built with the coat's `pos(a, y, 0.005H)`, outline = scallops `r = r0 + 0.006H*|sin(6θ)|`, `rib` 512 |
| Sleeves | `sleeve57`, knit; rib cuff 0.032H painted, white | red / white | |
| Buttons | 2, big, domed, 2 holes, red thread X, at chest_y-0.07H and hip_y+0.05H, on the coat `pos()` | white #fbf7ee | `button57v2`, r 0.012H |
| Patch pockets | two round pockets at hip level, each with a tiny white heart (HEART7, cell 2.5 mm) | red with white blanket-stitch edge | panel on `pos(lift 0.004H)`, 0.06H across, folds gated off |
| Tights | fine `rib` (1.5 mm), knees slightly paler | white #f7f5ef | atlas on the leg parts |
| Boots | rounded ankle boots + `fur57` cuff (r 0.014H) | yellow #f6c31c, fur #fff8ea | `boots()` shaft + fur57 instead of the trim lathe; `leather` 256 |
| Hair | two puff buns (keep), red knitted ties: torus → `rib` texture | red | keep geometry |
Front, side, back checks: see section 7; designed edges on the profile: coat hem only.

### 5.2 TEO (boy, 3 y, 0.90 m): the cookie-loving smallest
**Face and body**
| key | value | why |
|---|---|---|
| head | W [1.08, 1.12, 1.03, 0.95, 0.88], D [1.02, 1.04, 1.0, 0.98, 0.95], top 0.90, bot 0.98, headWide 1.18 | bun: wider than tall, flat crown, chubby jowls |
| eyes | eyeSize 0.98, eyeW 0.86, eyeH 1.02, eyeTop 1, eyeBot 1, eyeTilt 0, eyeGap 0.34, eyeLow 0.18, irisK 1.18, glintK 1.6, lashK 0.7 | small tall beans, close and low = the baby of the cast |
| brows | browThick 0.030, browArch 0.03, browLift 1.55, browLen 0.55, browTilt +0.06 | tiny soft bean brows, high, innocent |
| nose | noseW 1.30, noseH 0.80, noseD 0.85 | wide snub |
| mouth | mouthK 0.72, restSmileL/R 0.10, restOpen [0.010, 0.035], teeth none, smileK 1.1, smileOpen 0.06 | a little "o" mouth at rest; open toddler grin |
| cheeks | cheekK 1.35, blush 1.25, cheekY -0.52, cheekX 0.66 | big round blush low on the jowls |
| ears | earK 1.35, earOut 22 | sticking out |
| expression | squintK 0.55, wideK 1.35, browK 1.0 | whole-face giggles, huge wonder |
| body | belly [1.08, 1.02] (keep) | round tummy |
Posture: tummy forward (pelvis tilted back 0.06 rad), toes out, arms a little away from the body. Signature gesture: rubs his tummy / licks a finger. Joy: a wiggle-bottom dance with a giggle (hips side to side, knees soft). Default face: curious-hungry (eyes follow the cookies, mouth slightly open).

**Costume: corduroy dungarees over a striped jumper**
| garment | construction | colour | how to build |
|---|---|---|---|
| Jumper | `Loft` neck→waist (tucked in; hidden below the bib), crew neck `rib` band 0.022H (a short loft, r + 0.003H), horizontal knit stripes 0.02 m wide | yellow #f9dc7a, stripes #f3b84a | `knit` 1024x512; stripes painted |
| Sleeves | `sleeve57`, rib cuff 0.03H painted | yellow / cream #fbf3df | |
| Dungaree trousers | one `Loft` per leg from the waist to the ankle with a shared seat part (rows above the crotch are one ring; below, two rings that share the crotch seam), loose (ease 0.008H), bottom 0.035H turned up (turn-up = short loft r + 0.003H, lighter inside colour #57b85c, stitch line) | green #3f9e4a | `cord` atlas 1024x512 (wales vertical), weights `body_w` |
| Bib | rectangle front panel on the jumper loft's `pos(lift 0.006H)`, waist to chest_y + 0.012H, width tapering 0.72 → 0.52 torso_rx (as v1), top edge stitched double line | green | panel + `cord` |
| Bib pocket | patch pocket 0.30 torso_rx wide with a round cookie appliqué (light brown #c98a4a disc, chocolate chips #5a3216, white icing squiggle #ffffff, painted), top edge folded hem | lighter green #57b85c | panel on the bib `pos()`, painted cookie |
| Straps | flat bands 0.034H wide, 0.006H thick, from the bib corners over the shoulders and CROSSING at the back to the waistband (fixes the mid-air ends): path from `pos()` of the jumper, back cross at Spine1 height | green | `tube` with flat section (rw 0.017H, rt 0.003H) |
| Buckles | rectangular brass slides at the bib (frame tube + bar), not balls | gold #ffd23f | small tubes |
| Knee patches | oval 0.07H x 0.05H on each knee, blanket stitch | #57b85c, thread #fbf3df | painted in the trouser atlas + 0.5 height |
| Boots | lace-ups (`lace_up` helper, 3 rows, cream laces) | brown #8a5a34, laces #fbf3df | existing helpers + `leather` |
| Bobble hat | `hair_cap2` crown in `rib`, turned-up brim = a second short shell P + 0.02 with `rib` texture (no 36 rib balls), pompom `puff` (keep) | orange #f5871f, pompom #fff4e0 | |
Designed profile edges: jumper hidden at the waist; trouser hem turn-ups only.

### 5.3 AMA (girl, 6 y, 1.15 m): careful, a bit serious, finally laughs
**Face and body**
| key | value | why |
|---|---|---|
| head | W [0.82, 0.96, 1.0, 0.98, 0.92], D [0.94, 0.99, 1.0, 1.0, 0.97], top 1.08, bot 1.06, headWide 0.98 | egg: tall, tapering chin |
| eyes | eyeSize 1.00, eyeW 1.12, eyeH 0.86, eyeTop 1.0, eyeBot 0.78, eyeTilt +0.10, eyeGap 0.37, eyeLow 0.08, irisK 0.96, glintK 1.3, lashK 1.05 | almond, gently up-tilted: older, thoughtful |
| brows | browThick 0.030, browArch 0.02, browLift 1.30, browLen 0.95, browTilt -0.02 | straight and level, a little low: serious |
| nose | noseW 0.80, noseH 1.30, noseD 1.0, noseY -0.36 | small and straight |
| mouth | mouthK 0.82, restSmileL/R 0.06, restOpen [0, 0], teeth **gap**, smileK 1.0, smileOpen 0.08 | calm closed mouth; her laugh shows the missing front tooth |
| cheeks | cheekK 0.9, blush 0.6 | faint |
| marks | mole [+0.42, -0.30, 0.025] (her left, under the eye) | beauty spot |
| ears | earK 0.92 | |
| expression | squintK 0.35, wideK 0.9, browK 0.8 (until her laugh, which Pass B times) | restrained |
| body | shoulderK 0.95 | slim |
Posture: upright, shoulders back, head tilted 4 deg toward what she watches, hands loosely clasped in front. Signature gesture: flicks a braid behind her shoulder; holds things carefully in two hands. Joy: a spin with the braids flying (Pass B: braids follow Head/Spine2 within the gaze clamp), fingertip claps. Default face: attentive, calm (smile 0.40).

**Costume: a proper duffel coat**
| garment | construction | colour | how to build |
|---|---|---|---|
| Duffel coat | one `Loft` neck→knee (hem hip_y - 0.105H), key rings waist 1.04, hip 1.16, hem 1.34; folds A 0.04, n 5/8/12; back_drop 0.008H; centre-front overlap painted as a placket with a stitched edge 0.03H wide (no tube) | teal #13908c | `felt` 1024x512 |
| Yoke | shoulder yoke (front and back) as a second short loft from the neck to chest_y + 0.02H, ease +0.006H, edge cut in a gentle curve (not level: `y_edge(a) = y0 - 0.012H*cos²a`), topstitched | darker teal #0d6f6d, thread #f4ead2 | loft, `felt` 512 |
| Hood (down) | a hood lying on the upper back: a half-dome shell (`dome`-like, 0.42 of a head shell, solidified 0.005H) from the collar line over the shoulder blades, lilac lining visible at its rim (rim rolled inward 0.01H, two-colour material split by face normal) | teal outside, lilac #b893e6 lining | rigid to Spine2/Neck blend |
| Toggles | 3 wooden horn toggles with cream cord loops (keep v1 positions); toggle = tapered tube with rounded ends, loops = `trim57` → `piping57` on the coat's `pos()` | wood #e2b56a, cord #f4ead2 | |
| Patch pockets | two, with a flap; flap edge in yellow blanket stitch (matches her bows) | #0d6f6d, stitch #ffd23f | panel + flap on `pos()` |
| Sleeves | `sleeve57`; turned-back cuff showing the lilac lining | teal / lilac | |
| Scarf | lilac `rib` knit wrapped once (a soft rolled loft round the neck, uneven thickness ±15 %), one end hanging at the front over her left shoulder with a fringe (7 short tubes, r 0.0025H) | lilac #b893e6 | loft + tubes, weights Spine2/Neck |
| Tights + boots | plum tights `rib`; brown boots with cream `fur57` cuff | #5c4a78, #7a4a30, #f1e3c8 | |
| Braids + bows | keep (identity) | yellow bows | |
Designed profile edges: coat hem; yoke edge (curved).

### 5.4 NICO (boy, 5 y, 1.08 m): shy, behind his mum, glasses
**Face and body**
| key | value | why |
|---|---|---|
| head | W [0.98, 1.05, 1.05, 1.04, 0.99], D [0.96, 0.98, 0.97, 0.97, 0.96], top 0.98, bot 1.0, headWide 1.08 | rounded square: flat sides, broad soft jaw |
| eyes | eyeSize 1.02, eyeW 1.0, eyeH 1.0, eyeTop 0.80, eyeBot 1.0, eyeTilt -0.02, eyeGap 0.39, eyeLow 0.10, irisK 0.95, glintK 1.35, lashK 0.75 | soft half-moon: a heavy upper lid reads shy and gentle |
| brows | browThick 0.020, browArch 0.03, browLift 1.45, browLen 0.85, browTilt +0.10, brow #6e3a18 | worried-kind |
| nose | noseW 0.90, noseH 0.85, noseD 1.15, noseY -0.38 | small upturned |
| mouth | mouthK 0.76, restSmileL 0.14, restSmileR 0.03, restOpen [0, 0], teeth two, smileK 1.0, smileOpen 0.04 | lopsided shy smile, bunny teeth when he grins |
| freckles | (±0.20, -0.30, 0.035), (±0.32, -0.35, 0.03), (±0.13, -0.40, 0.028), (±0.42, -0.27, 0.026), (0, -0.31, 0.024); freckleK 0.5 | across the nose and cheeks |
| ears | earK 1.15, earOut 14 | |
| glasses | rims scale with the new eye size (keep `v2_glasses`), colour #3d5a9e | |
| expression | squintK 0.40, wideK 1.1, browK 1.1 | |
Posture: shoulders slightly forward, chin down 5 deg, one hand near his chest holding the zip pull. Signature gesture: pushes his glasses up with one finger. Joy: hides his smile behind both hands, then beams and does a small hop with two fist pumps. Default face: shy-hopeful (smile 0.30, browInnerUp 0.15).

**Costume: a sky-blue parka with a fur-trimmed hood**
| garment | construction | colour | how to build |
|---|---|---|---|
| Parka | one `Loft` neck→upper thigh (hem hip_y - 0.07H as v1), key rings waist 1.06, hip 1.15, hem 1.26; folds A 0.035, n 5/7/11; a drawcord channel painted at the waist (two stitch lines 0.012H apart) and the cord ends with toggles at both hips (tubes 0.03H) | sky blue #58b4ee | `cotton` 1024x512 |
| Zip | centre-front: painted zip teeth (silver #c9ced6, 2 mm alternating) inside a 0.012H tape, stitched both sides; a pull tab at chest height (small flat tube + ring) | | painted + small geometry |
| Hood (down) | half-dome on the upper back as Ama's, with `fur57` along its WIDEST rim loop only (faces.md: never on every loop), r 0.016H | blue, fur #f4efe4 | |
| Welt pockets | two slanted pockets (30 deg) with flaps, flap = panel on `pos()` lift 0.004H, stitched | #3f9be0 | |
| Chest patch | a yellow star patch 0.05H on his left chest with orange running stitch | #ffd23f, #f5871f | painted + 0.5 height |
| Sleeves + cuffs | `sleeve57`; navy elastic `rib` cuffs painted, gathered (tiny radius ripples ±3 % at the wrist) | #2f6fc4 | |
| Trousers | navy `cotton`, as v1 legs | #35456e | |
| Boots | blue with white laces (`lace_up`) | #2f5aa8 / #f4f4f0 | |
| Bobble hat | `rib` crown, turned-up brim shell, white pompom (keep) | #f6f5f1 | as Teo's method |
Designed profile edges: parka hem only.

### 5.5 GRANNY ROSE (1.45 m): the warm baker (worst in v1; rebuild completely)
**Face and body**
| key | value | why |
|---|---|---|
| head | W [1.00, 1.08, 1.06, 1.00, 0.94], D [1.0, 1.02, 1.0, 1.0, 0.98], top 0.94, bot 0.90, headWide 1.16 | full moon: wide circle, short chin |
| eyes | eyeSize 0.96, eyeW 1.06, eyeH 0.80, eyeTop 1.0, eyeBot 0.55, eyeTilt -0.06, eyeGap 0.40, eyeLow 0.06, irisK 0.92, glintK 1.3, lashK 0.8 | crescent smiling eyes with a kind droop |
| brows | browThick 0.018, browArch 0.09, browLift 1.55, browLen 0.90, browTilt +0.04 | thin, high, arched grey |
| nose | noseW 1.20, noseH 1.05, noseD 1.15 | soft round bulb |
| mouth | mouthK 1.12, restSmileL/R 0.20, restOpen [0, 0], teeth row (small), smileK 1.1, smileOpen 0.03, lipThin 0.9 | wide warm closed smile |
| cheeks | appleCheeks 0.75, blush 1.3, cheekY -0.38 | rosy apples |
| ears | earK 1.05 | half under the hair |
| expression | squintK 0.50, wideK 1.0, browK 1.0 | a smiling squint is her default |
| body | hipK 1.10, belly [1.10, 1.05] (keep), neckK 0.85 | soft, wide-hipped, short neck |
Posture: a slight lean back over the hips, hands folded on the apron, head tilts toward whoever speaks. Signature gesture: wipes her hands on the apron; open-arm welcome. Joy: "oh my!" hands to her cheeks, then a side-to-side rocking clap. Default face: warm content (smile 0.60, squint 0.20).

**Costume: blouse, cabled cardigan, gathered skirt, flour apron.** Layer order, inside out, each a `Loft` from the body (3.2 A), no ray-cast onto other layers:
| layer | garment | construction | colour | how to build |
|---|---|---|---|---|
| 1 | Gathered skirt | `Loft` waist (hip_y + 0.078H) → **mid-calf** hem y 0.15H (shorter than v1's 0.085H: boots and a little tights show, no ankle clipping); key rings waist = body + 0.004H, high hip 1.10, hip 1.22, hem 1.52; waist gathers (3.2 A); folds A 0.06, n 7/10/15; back_drop 0.010H; weights `skirt_w` | plum #7d4f78 | `cotton` with a fine 1 mm twill feel, 1024x1024 |
| 1 | Blouse (shows only at the neck) | Peter Pan collar: two rounded lobes, each 0.05H wide, lying on the cardigan's `pos()` at the neck, red dot embroidery (dots 2 mm, 6 per lobe edge) | white #fbfaf5, dots #d8323c | panel + paint, `cotton` 256 |
| 2 | Cardigan | `Loft` from the neck to **hip_y - 0.03H**, OPEN FRONT: half-gap g = 0.10 rad at the neck to 0.30 rad at the waist to 0.55 rad at the hem (fronts curve apart below the 5th button); the hem is curved, longer at the back by 0.012H, with fold A 0.025 n 5/8; ease = layer 2 (body + 0.010H), so it sits OVER the skirt's waist; ribbed button bands 0.028H wide painted along both front edges and a 0.03H rib hem painted (no band geometry) | lavender #b9a0e0, rib #9c80cc | `knit` + two `cable` columns 0.05H either side of the front, 1024x1024 |
| 2 | Cardigan buttons | 5 pearl buttons on her left band (chest_y + 0.02H down to hip_y + 0.06H), 4 holes, lavender thread; 4 small buttonholes painted on the other band | #fbf7ee | `button57v2` r 0.010H |
| 2 | Sleeves | `sleeve57` knit, rib cuff painted 0.035H; a few soft flour smudges on both forearms (3 blotches each, white 25 %, soft edge) | lavender | painted |
| 3 | Apron | a `Loft` panel from the waist to y 0.17H (2 cm above the skirt hem) spanning a = ±0.95 rad at the hem, ±0.80 rad at the waist; radius = ENVELOPE: `max(skirt_r, cardigan_r)` at each (y, a), then a running max over ±0.04H in y and a gaussian smooth, + 0.005H. This is the fix for S3: the apron hangs over the cardigan edge as one smooth sheet. Soft gathers at the waistband (n 18, fading in the top 20 %), folds A 0.03 n 4/7; lower corners rounded (radius 0.03H); hem drape as 3.2 A | white #fbfaf5 | `cotton` 1024x512 |
| 3 | Apron trim | red `rickrack57` 0.012H inside the outer edge (sides and hem), not a tube outline | red #d8323c | geometry |
| 3 | Apron embroidery | a cross-stitch garland just above the hem: `HEART7` hearts (cell 2.5 mm) alternating with little cookie stars (`STAR7`, new 7x7 bitmap), 9 motifs across | red #d8323c, green #3f9e4a stars | painted |
| 3 | Apron pocket | one centre patch pocket 0.16H wide x 0.08H, top edge with a folded hem line, a red cross-stitch heart, a wooden spoon handle peeking out (tube 0.10H long, r 0.006H, rigid to Hips) | | panel on the apron `pos()`, folds gated |
| 3 | Bib | a bib panel from the waistband to chest_y - 0.005H, width 0.50 torso_rx, on the BLOUSE/torso (not the cardigan; the cardigan is open there), red rickrack along its top; neck strap = a flat band round the back of the neck | white, red | panel on the torso `pos()` + band |
| 3 | Waist ties | a flat waistband 0.022H on the envelope (follows the apron curve; at the back it is a band on the cardigan), tied in a soft bow at the back (`make_bow` scale 1.1, tails 0.10H long with a slight twist) | white | `Loft` strip + `make_bow`, bow rigid to Hips |
| - | Tights | #6e5a62 `rib` 1 mm | | |
| - | Boots | plum ankle boots, `fur57` lilac cuff r 0.013H, boot top 0.11H | #6a3d52, #d9c3e6 | |
| - | Hair | grey bun (keep shape) WITHOUT the `bunring` torus (another level ring); instead two wooden hairpins crossing through the bun (tubes 0.09H, r 0.0035H, rounded ends) | pins #8a5a34 | |
Designed profile edges (side view, waist to hem): cardigan hem at the sides and back only (curved, ≥ 0.010H back-front difference), apron hem at the front, skirt hem. Nothing else. No level ring anywhere.

### 5.6 MR ONO (old man, 1.50 m): alone sweeping → joins the party
**Face and body**
| key | value | why |
|---|---|---|
| head | W [0.92, 0.97, 0.98, 0.98, 0.95], D [0.98, 1.0, 1.0, 1.0, 0.98], top 1.10, bot 1.08, headWide 0.96 | long bean: tall, straight sides, long chin |
| eyes | eyeSize 0.92, eyeW 0.80, eyeH 0.88, eyeTop 1.0, eyeBot 0.92, eyeTilt -0.12, eyeGap 0.38, eyeLow 0.04, irisK 1.05, glintK 1.35, lashK 0.55 | small kind beads with a downward droop |
| brows | browThick 0.042, browArch 0.04, browLift 1.50, browLen 1.05, browTilt +0.05 | bushy soft grey (one smooth shape, no strands: CAST-08) |
| nose | noseW 0.95, noseH 1.60, noseD 1.25, noseY -0.30 | the longest nose of the cast |
| mouth | mouthK 0.95, restSmileL/R 0.10, lipThin 0.7, teeth row, smileK 1.2, smileOpen 0.02 | thin gentle smile that grows wide |
| marks | crinkle 1.0 (laugh lines at the outer eye corners, soft) | |
| cheeks | blush 0.7 | |
| ears | earK 1.28, earLong 1.20 | long ears |
| glasses | big round rims, rim radius fixed 0.24*hx (not scaled to his small eyes), brown #5a3a2a | grandpa glasses |
| expression | squintK 0.45, wideK 0.9, browK 1.15 (his brows do the talking) | |
| body | shoulderK 0.90 (narrow, sloping) | |
Posture: stoop (engine spine pitch 0.12 rad, as v1), hands in his coat pockets or behind his back. Signature gesture: tips his cap; leans on the broom. Joy: a slow two-step shuffle with a chuckle (shoulders bounce), a little heel click once. Default face: gentle quiet (smile 0.30).

**Costume: a well-loved tweed car coat**
| garment | construction | colour | how to build |
|---|---|---|---|
| Car coat | one `Loft` neck→knee (hem hip_y - 0.135H as v1), straight-cut: key rings waist 1.06, hip 1.14, hem 1.28; folds A 0.025, n 4/7/10 (heavy cloth, few folds); a centre-back vent (the last 0.08H split 0.01H at a = π); single-breasted, 4 horn buttons | navy herringbone #2c4586 / #3a5598 | `herring` 1024x1024 |
| Lapels | notched lapels: two flat panels on the coat `pos(lift 0.004H)` from the neck to chest_y - 0.02H, outer edge with a pick stitch line, rolled edge (the panel's outer 0.006H curls +0.003H) | navy | panel |
| Elbow patches | oval suede patches 0.07H x 0.05H on the back of each elbow, saddle-stitched | brown #8a6a50 | painted in the sleeve atlas + `leather` height 0.6 |
| Pockets | two flap pockets at hip height (his hands go in them: opening on the upper edge, 0.075H wide), a breast pocket with a mustard pocket square peeking (folded triangle, 2 points) | navy, square #dba21e | panels + small shell |
| Buttons | 4 horn buttons, 4 holes, dark thread | #8a6a4a | `button57v2` r 0.011H |
| Scarf | a long red knitted scarf: wrapped once, both ends hanging down the front INSIDE the lapels, ends with two cream stripes and a fringe (8 tubes) | red #d8303a, cream #f4ead2 | loft + tubes, `knit` 512 |
| Trousers | grey `cotton` flannel with a front crease (a 1.5 mm ridge on each leg's front line) | #6d6a74 | height ridge in the leg atlas |
| Boots | brown leather lace-ups | #4a3428 | `lace_up` + `leather` |
| Knit cap | a watch cap: crown in `rib`, a deep turned-up brim (second shell, 0.06H tall, `rib`), a small leather tag on the brim front; no pompom | mustard #dba21e, tag #6a4a30 | |
Designed profile edges: coat hem; vent at the back.

### 5.7 AUNTIE BEA (1.60 m): the bright host of the gate
**Face and body**
| key | value | why |
|---|---|---|
| head | W [0.72, 0.90, 1.04, 1.02, 0.96], D [0.94, 0.99, 1.0, 1.0, 0.98], top 1.04, bot 1.02, headWide 1.06 | heart: wide cheekbones, small pointed-soft chin, broad brow |
| eyes | eyeSize 1.02, eyeW 1.18, eyeH 0.92, eyeTop 1.05, eyeBot 0.85, eyeTilt +0.06, eyeGap 0.41, eyeLow 0.10, irisK 1.0, glintK 1.5, lashK 1.15 (a thick lash LINE with a 0.10 eye_rx outward wing; no strands) | wide bright almond |
| brows | browThick 0.034, browArch 0.10, browLift 1.42, browLen 0.95, browTilt -0.03 | bold arches |
| nose | noseW 1.45, noseH 0.95, noseD 0.95 | broad soft |
| mouth | mouthK 1.20, restSmileL/R 0.22, restOpen [0.012, 0.05], teeth row, smileK 1.2, smileOpen 0.08 | a big open smile, her laugh is the widest |
| marks | dimples [[±1.2*mw/hx, -0.60, 0.028]] | dimples at the mouth corners |
| cheeks | cheekK 0.9, blush 0.8 + a soft highlight band on the cheekbones (head_tint lighten 0.08 at ny -0.25, nx ±0.55) | |
| ears | earK 0.95; gold hoop earrings: torus R 0.09*hx, r 0.012*hx, hanging from the lobe | #e8b93a |
| expression | squintK 0.45, wideK 1.15, browK 1.25 | the most expressive adult |
| body | neckK 1.12, shoulderK 1.0 | tall, long neck |
Posture: weight on one leg, hip cocked (engine pelvis roll 0.05 rad, opposite shoulder dip), head high. Signature gesture: a hand on her hip; a sweeping welcome wave. Joy: laughs with her head thrown back 10 deg, a shoulder shimmy and off-beat finger snaps. Default face: radiant (smile 0.55, browOuterUp 0.15).

**Costume: a butter-yellow A-line coat and a print headwrap**
| garment | construction | colour | how to build |
|---|---|---|---|
| Coat | one `Loft` neck→knee (hem hip_y - 0.15H as v1), A-line from under the bust: key rings chest = body + ease, waist 1.02, hip 1.20, hem 1.42; folds A 0.05, n 6/9/13; back_drop 0.008H; princess seams painted at a = ±0.45 rad and ±2.3 rad (front and back), topstitched | butter yellow #f7d354 | `felt` 1024x1024 |
| Belt | a soft tie belt 0.026H on the coat `pos()` (not a ring: it follows the coat surface and is knotted at her left hip with two tails 0.09H, slightly twisted) | green #2f9a58 | `Loft` strip + knot + tails |
| Buttons | 4 big green buttons, 4 holes, cream thread X | #2f9a58, #f4ead2 | `button57v2` r 0.013H |
| Pockets | patch pockets with the green mittens peeking (keep v1 mitten balls, placed on the pocket `pos()`), an embroidered holly sprig on each pocket (two leaves #2f9a58, three berries #d8323c, cell 3 mm) | | panels + paint |
| Sleeves | `sleeve57`, turned-back cuff in the same yellow with a topstitch | | |
| Scarf | a chunky green cowl: a thick rolled loft round the neck (thickness varies ±20 % round it, two visible twists), `knit` with 14 mm stitches | green #2f9a58 | loft |
| Trousers | teal slim trousers `cotton` | #2d6e68 | |
| Boots | tan with cream `fur57` cuff | #8a4a2a, #f4e2b8 | |
| Headwrap | the v1 hair band (torus, a level ring) replaced by a wide fabric band 0.06*H tall round the base of the puff, knotted at the front-top with two short wing ends; print = a bold repeat of circles and leaf shapes | green #2f9a58, yellow #f7d354, red #d8323c on cream #fff4cf | shell on `hair_point` P 1.10 + knot shells, `cotton` 512 painted print |
Designed profile edges: coat hem; belt (not level: follows the coat and dips 0.008H at the knot side).

### 5.8 SANTA (1.40 m, very round): tired, receives, gives back
**Face and body**
| key | value | why |
|---|---|---|
| head | W [1.10, 1.08, 1.0, 0.94, 0.90], D [1.0, 1.02, 1.0, 0.98, 0.96], top 0.96, bot 1.02, headWide 1.10 | pear: jowls wider than temples (under the beard it pushes the beard out round) |
| eyes | eyeSize 0.90 (keep), eyeW 0.92, eyeH 0.92, eyeTop 1.0, eyeBot 0.80, eyeTilt -0.04, eyeGap 0.34, eyeLow 0.06, irisK 0.95, glintK 1.7, lashK 0.6 | small twinkly eyes |
| brows | keep the big white Santa brows | |
| nose | keep the cherry nose | |
| mouth | mouthK 0.85, restSmileL/R 0.14, teeth row, smileK 1.1, smileOpen 0.06 | a round chuckle under the moustache |
| cheeks | appleCheeks 1.0 (keep) | |
| expression | squintK 0.55 (twinkle), wideK 1.0, browK 1.0; Pass B: a wink = one eyeBlink at 0.9 | |
Posture: belly forward, leaning back, hands on the belly. Signature gesture: pats his belly; the wink. Joy: belly-laugh bounce. Default face: sleepy (until the cookie), then twinkly.

**Costume: a velvet suit that has done many Christmases**
| garment | construction | colour | how to build |
|---|---|---|---|
| Coat | one `Loft` neck→upper thigh (hem hip_y - 0.085H as v1) over the paunch; key rings follow the belly (body + 0.004H), hem 1.36 deep 0.94; folds A 0.03, n 5/8/11 | red #d81f2c, fold valleys #b5121f | `velvet` 1024x1024 |
| Fur trims | front edge, hem, cuffs, collar, boot tops, hat brim: all `fur57` (r: front edge 0.018H as a flat-ish band, hem 0.022H, cuffs 0.020H, hat brim 0.11*hx), replacing the level `coathem` band and the lathe cuffs | white #f8f8f4 | |
| Belt | black leather belt 0.052H on the coat `pos()` (keep its place: the bells hang from it), stitched edges (thread #4a4650, 2 mm from each edge), a gold buckle frame with a prong | #26242c, gold #eeb92e | `Loft` strip + `leather` 512 + tubes |
| Bells | keep `santa_bell` exactly (nodes `bell_belt1..4`, Hips-rigid), re-anchor to the new belt surface | | |
| Elbow patch | a green square patch on his left elbow with big white cross stitches (a well-loved coat, and a smile for parents) | #2f9a58, #ffffff | painted in the sleeve atlas, height 0.6 |
| Sleeves | `sleeve57`, velvet | | |
| Gloves | white, keep `v2_hand(glove)` | | |
| Trousers + boots | red velvet legs, black `leather` boots with fur57 tops | #2b2930 | |
| Hat | keep the shape; crown and tail in velvet, `fur57` brim, puff pompom; a small holly sprig on the brim (two leaf shells + three berry balls) | | |
| Seated weights | keep `lap_w` on the coat, re-applied to the new loft and the front fur | | |
Designed profile edges: fur hem, belt (the one level element in the cast, as a real belt is).

### 5.9 Pets (short; copies, no rebuild this round)
- **Biscuit** (puppy, `pup.glb` from ep 56): unique enough (cream and caramel, red collar). Optional small touch for the engine: a red-and-white knitted scarf prop rigid to `Neck` (a loft of 0.06 m, `knit` atlas 256), echoing Pip. Only if Pass B wants it; no rebuild.
- **Pepper** (kitten): keep; a tiny gold bell on the green collar (prop on `Neck`).
- **Clover** (deer): keep the green harness and one bell.
Pets share the world's style already (CAST-02 check: same detail level as the people's faces in the glade shots).

---

## 6. Expression identity in short (the face side of F2; Pass B owns timing)
The same engine weights now read differently per face, because the shape keys are built per character (3.1). Recommended mood baselines for Pass B's `SMILE` table and reactions: Pip 0.66 with big brows; Teo 0.56 with mouth open (gape 0.1) and wide eyes for food; Ama 0.40 until 51.4 s (first laugh, shows the gap tooth), 0.55 after; Nico 0.30, half-hidden smile, browInnerUp 0.15; Granny 0.60 + squint 0.2; Ono 0.30 → 0.50 after he joins (86 s); Bea 0.55 + browOuterUp 0.15, laughs widest; Santa sleepy (blink 0.35, smile 0.2) until 118.5 s, then 0.55 + squint 0.4 + one wink at the finale.

---

## 7. Acceptance checks (measured; run on the v2 cast before any engine work; CPU, scratch folder, PROC-05/12)
Stills: `stills.py` views face, body, side, back, stride, sit (Santa), plus two new views the builder adds to the v2 copy: `raise` (both arms up 150 deg) and `bald` (face with hair, hats and glasses hidden, greyscale). One sheet per character with v1 beside v2 (front, side, back) for the user.

| # | Check | Pass |
|---|---|---|
| A1 | **Profile continuity.** Rays from outside toward the vertical axis at a = 0, ±45, ±90, ±135, 180 deg, every 0.0025H from 0.08H to the shoulders, on the outermost surface. A "step" = a jump of the radius > 0.004H between two samples that differs from the median trend of the 5 samples above it by > 0.003H | steps found = exactly the designed edges listed in each sheet (±0.01H in y), and 0 elsewhere |
| A2 | **Hems are cloth.** Every skirt/coat/apron hem: y range round the hem 0.010H-0.035H, std ≥ 0.003H; fold peaks round the hem 5-15; no single harmonic > 65 % of the radius variation | all hems |
| A3 | **No level rings.** Any closed boundary loop of any garment mesh with y-std < 0.002H | 0, except Santa's belt |
| A4 | **No clipping** in rest, stride, raise, crouch 0.2 and (Santa) sit: under-body vertices (skin, top, hips, legs) more than 0.001H outside the outermost garment along its normal, hands/head/feet excluded | 0 vertices |
| A5 | **Hands and cuffs** (MOVE-13): hand vertices > 2 mm inside a sleeve or cuff = 0; cuff outer radius ≤ limb*1.30; sleeve end ≥ 0.002H before the wrist joint; front still of both hands shows 5 soft fingers in one skin tone | all |
| A6 | **Real cloth.** Every garment material has a base colour texture AND a normal texture in the GLB; in the 500x700 body still the knit/weave/wale period is ≥ 2 px and visible; in a 600x600 crop of the chest it is ≥ 5 px | all garments |
| A7 | **Detail count** (cherishable): per person ≥ 6 of: seams with stitching, buttons with holes/thread, pockets with stitched edges, embroidery or intarsia, a turned or rolled edge, fur or rickrack trim, a pattern (stripe, print, cable, herringbone), an accessory | all 8 |
| A8 | **Face uniqueness.** From the spec numbers, per face: aspect W/H, jaw ratio (width at uy -0.6 / max), crown ratio (width at +0.6 / max), eye W/H, eye width / head width, eye gap / head width, brow thickness, nose width / head width, mouth width / head width, rest corner lift, ear size. Every pair differs by ≥ 12 % in at least 4 of the 11. Plus head shape names and eye shape names in section 4 are all different | all 28 pairs |
| A9 | **Bald sheet** (user-facing proof of F9): the 8 bald greyscale faces at one head height; a person shown the sheet can tell them apart; my check: pairwise mean absolute difference of the 256x256 greyscale crops ≥ 0.06 (v1 values measured on the same sheet for comparison) | all pairs |
| A10 | **Silhouettes.** Front black silhouettes scaled to one height: pairwise IoU < 0.88 | all pairs |
| A11 | **Expression sheet:** rest, joy (smile 0.8 + squint 0.4), laugh (smile + jawOpen 0.5), wonder (eyeWide 0.6 + browInnerUp 0.6 + viseme_O 0.3), tender (squint 0.3 + browInnerUp 0.3) for each person. Joy lifts the corners ≥ 0.10*hy above rest; laugh shows teeth where the sheet says; squint lowers the eye height ≥ 35 %; no layer pokes through the lips or lids (zoom 4x) | all |
| A12 | **CAST-08 / kids.** Child eyes stay simple and round-ish (eyeW/eyeH 0.84-1.30), no lash strands, no creases on children; side stills: no nose or brow decal floats off the new head surface (max gap 0.001H) | all |
| A13 | **Contract.** Bones identical to v1, all 28 v1 morph names present, `bell_belt1..4` nodes present, crown height within ±0.005 m of v1, triangles ≤ budget (95k / Santa 110k), GLB ≤ 10 MB | all |
| A14 | **Rig change → movement strips** (MOVE-11) of walk, turn, crouch, raise, wave, clap, dance and Santa's sit/stand before any full render | looked at, notes written |

---

## 8. Order of work for the builder
1. Copy `chars/` to `v2/chars/`; write `face57.py` (3.1), test on Pip and Teo, bald sheet.
2. `cloth57.py` (Loft, sleeve57, fabric painters, fur57, rickrack57, button57v2, weights); test on Granny first (she proves A1-A4), then Santa (seated weights, bells).
3. Pip, Teo, Ama, Nico, Ono, Bea.
4. All checks of section 7; v1/v2 sheets; update CAST.md (arm lengths, new folder), `make.py` v2 specs.
5. Learnings (PROC-03/13): the Robe/panel57 lesson ("never project a garment onto a stack of garments; one loft per garment, envelope for aprons") goes into `docs/learnings/characters.md` and into ep 56 v6's notes (its builder has the same `Robe`).

## 9. Risks and what to do
| Risk | Avoid |
|---|---|
| The head warp moves features off the surface (floating eyes, brows) | `fy()` + `surface_z` with the same W/D/top/bot; A12 side stills |
| Long skirt and legs: boots through the hem in stride | mid-calf hem, `skirt_w` half on the legs; A4 at stride 32 deg |
| GLB size and load time from textures | JPEG export, 1024 cap, A13 |
| Envelope apron too far off the skirt at the hem (looks stiff) | envelope smoothing only over ±0.04H; below the cardigan hem it returns to skirt + 0.005H within 0.05H |
| Draw calls (many small meshes) | join all rigid-to-Head small parts per material after building (as the bells do) |
| Expression shapes now differ: an engine weight that was fine may over-squint someone | A11 sheet at the engine's maxima (joy 1, wonder 1) before the draft |
| Ama's gap tooth or Bea's lash wing read "too old" for 1-5 year olds | judged in the A11 sheet; fallback Ama teeth `row`, Bea lashK 1.0 without wing |
| Anything here asks the engine for more than it does (posture, wink) | posture and wink are standard bone/morph weights Pass B already drives; no new engine feature is required by this plan |

## 10. Evidence
- Read: the agent file, handoff A, v2/FEEDBACK.md, chars/CAST.md, PLAN.md 2.3, `build_cartoon.py`, `v2lib.py`, `v2helpers.py`, `outfit57.py`, `make.py`, `stills.py`, `run.sh`, all 8 specs, `Xmas57.js` face weights (lines 338-365), `docs/learnings/characters.md`, faces.md (fur trims, Santa, ep 52 v2 cast).
- Looked at: CPU stills of the v1 cast (face, body, side, back for all 8, in my scratch folder), a Granny side crop, 9 preview-v1 frames.
- Rule ids applied: PROC-04 (new cast folder, v1 untouched), PROC-05/12 (CPU stills, no server, scratch only), PROC-07 (corrections only: colours, roles, hair, heights kept), PROC-08 (F1, F9, F2-face covered per character), PROC-10 (section 7 measurements, not code reading), PROC-03/13 (lessons to characters.md and ep 56 notes), CAST-01 (young, soft, joyful faces, round Santa), CAST-02 (face, build, silhouette differ, not only colour), CAST-05 (close-up gate before animating), CAST-06 (loose smooth fronts via the loft; coats weighted to the thighs), CAST-07 (real cloth on the drawn-face cast, superseded for faces as PLAN.md says), CAST-08 (simple eyes, no strands or creases on children), FACE-03 (teeth and marks receiveShadow false), MOVE-04/13 (hands untouched, cuffs measured), MOVE-11 (movement strips after the rig change), MOVE-12 (signature gestures, resting habits, faces that react), learning ep 55 v2 (cuff rings), ep 56 v6 (soft hands), ep 57 v1 (lap weights, trimmed sleeves, crouch not kneel), faces.md (fur on the widest hood loop only).
