# Why ep 58 people move like puppets: root-cause analysis

User verdict on `storage/media/previews/episode-58/preview-v1.mp4` ("Away in a Manger"): the characters "behave like animated
puppets or robots rather than living humans". This document finds the causes in the code, rig and film before any upgrade.
Written 16 Dec 2026. Read-only investigation: no engine, project or storage file was changed; no server, render or Blender ran.

Evidence used:
- Code: `client/src/engine/Manger58.js` (691 lines), `Manger58Hands.js`, `Manger58Baby.js`, the shared rig `Hill45Rig.js`
  (`Journey`, `Person`, `ease/ramp`) and `Roof45Rig.js` (`Actor`: reset, turn, two-bone IK, level), `Nick12Hands.js` (`palmLevel`),
  `Joy6Hands.js` (`measureBody`), `SceneEngine.js` (stage hook-up).
- Rigs: `storage/media/episode-58-cast/mary.glb`, `joseph.glb` (glTF JSON chunk + skin weights read with a node script);
  builders `projects/ep58-away-in-a-manger/chars/build_cartoon.py`, `cloth57.py`, `outfit58.py`.
- Rules: `docs/learnings/movement.md`, `docs/learnings/INDEX.md` MOVE-01..14, `docs/standards/STUDIO-STANDARDS.md` item 4,
  `projects/ep58-away-in-a-manger/PLAN-B-performance.md`.
- Numbers: the real stage posed headless in node (same shim as `projects/ep58-away-in-a-manger/check.mjs`: real glb rigs, real set)
  at 30 Hz over 0-288.9 s, every bone read back. Scripts: scratchpad `measure.mjs` / `analyze.mjs` / `events.mjs` (not in the repo).
- Pictures: 10 frames of preview-v1 (640x360, 24 fps) at 13, 17, 21, 25, 28.6, 29.3, 30.6, 152.6, 162, 212.2 s.

Verdict legend: **CONFIRMED** = present and measurable; **PARTLY** = present in a weak or partial form; **NOT PRESENT** = the
suspected cause is not in the code.

---

## 1. How a character pose is made today (the engine interface)

```
SceneEngine.js:498  any shot with setting.manger58  ->  Manger58Stage.create()       (stage chosen once per film)
SceneEngine.js:501  shot registered as a "glow" group (no generic actors)
SceneEngine.js:874  every frame: glow.camera(cam, shot, u, D); glow.pose(t, cam, solo)
Manger58.js:640     pose(t):
   set.update(t)
   holder position = rootOf(n,t) (Journey point), rotation.y = heading(n,t) (30 Hz turn table, 92 deg/s cap)
   body(n,t)        Manger58.js:384  feet (stepFeet / turnFeet / stand), pelvis shift+turn, Spine/Spine1/Spine2 turns, leg IK, flat feet
   babyPose(t)      Manger58.js:455  baby placed from Mary's posed chest + keyed lay/lift path
   poseLamb/poseCow
   headAndFace(n)   Manger58.js:591  head/neck gaze (Person.gaze, 0.8), held-noise head turns, shape-key face, eye looks
   arms(n)          Manger58.js:549  relaxed/idle/gesture wrist target -> clearTarget/avoid -> arm IK -> forearmClear loop
                                     -> sideBySide, palmLevel -> contacts (baby, rim, lantern) -> reachPalm -> grip
   placeLantern(t)
```

Properties a new layer must keep:
- **Stateless, deterministic.** `Actor.place()` calls `reset()` (`Roof45Rig.js:32-35`): every frame starts from the bind pose, so
  `pose(t)` is a pure function of song time. The renderer, the 4K export, `check.mjs` (node, calls `S.pose(t, cam)` directly,
  `check.mjs:31`) and the clipping gate (`tools/checks/check-clipping.mjs`, headless Chrome, `renderAt(t)` at every 24 fps frame,
  run in parallel workers on 36-frame runs) all depend on that. Anything with memory (springs, cloth, balance) must be
  **pre-baked at `create()`** into time tables (as `turnTable` already is, `Manger58.js:87-91`, and as `Kings3Gait.bakeGait` does at 60 Hz).
- **Bones driven:** Hips (shift + turn), Spine, Spine1, Spine2, Neck, Head, L/R Shoulder (tiny roll only, `:570`),
  Arm/ForeArm/Hand (IK), HandIndex1 (curl of all four fingers), UpLeg/Leg/Foot (IK + `level`). Never driven: ToeBase, HandThumb1.
- **Contacts for the gate:** `collision()` (`Manger58.js:323-329`) declares the hand-baby/hay/linen/manger windows and Joseph's
  lantern; `check-clipping.mjs` reads it. A new layer that changes hand timing must update this manifest.
- **Opt-in:** CLAUDE.md rule 4 ("engine changes must be opt-in per shot so delivered videos render the same"). Precedent:
  `setting.kings1Move: 'natural'` selects `Kings3Move.js` (`SceneEngine.js:498`).

---

## 2. Rig audit (Mary and Joseph glb)

Both rigs are built by `build_cartoon.py:137-159`: **26 bones**, no animations, one skin, Mixamo-style names.

| # | Bone | Parent | Mary bind joint (m) | Dominant verts (Mary) | Note |
|---|------|--------|------------------|------|------|
| 1 | Hips | rig | 0, 0.465, 0 | 4998 | robe/tunic hang mostly from here |
| 2 | Spine | Hips | 0, 0.607, 0 | 1901 | |
| 3 | Spine1 | Spine | 0, 0.755, 0 | **0** | dead for skinning: `cloth57.py:57-68 body_w` weights Hips/Spine/Spine2 only |
| 4 | Spine2 | Spine1 | 0, 0.904, 0 | 7319 | whole chest + half the veil as one block |
| 5 | Neck | Spine2 | 0, 1.110, 0 | 30 | |
| 6 | Head | Neck | 0, 1.163, 0 | 10644 | head, hair, beard, locks, half the veil: all rigid |
| 7-8 | L/R Shoulder | Spine2 | ±0.030, 1.042 | 217 | clavicle exists but is only rolled ±0.16 rad |
| 9-10 | L/R Arm | Shoulder | ±0.119, 1.043 | 620 | A-pose: upper arm 38 deg from vertical |
| 11-12 | L/R ForeArm | Arm | ±0.279, 0.837 | 895 | |
| 13-14 | L/R Hand | ForeArm | ±0.425, 0.650 | 328 | |
| 15-16 | L/R HandIndex1 | Hand | ±0.467, 0.597 | 613 | ONE bone for all four fingers |
| 17-18 | L/R HandThumb1 | Hand | ±0.444, 0.626 | 41 | one thumb joint, never posed |
| 19-20 | L/R UpLeg | Hips | ±0.071, 0.465 | 1028 | |
| 21-22 | L/R Leg | UpLeg | ±0.072, 0.251 | 997 | knee joint at 0.251 (Joseph 0.278) |
| 23-24 | L/R Foot | Leg | ±0.074, 0.067 | 937 | |
| 25-26 | L/R ToeBase | Foot | ±0.074, 0.037 | 42 | exists, never driven |

Missing versus a standard humanoid (Mixamo 65 / UE mannequin):
- **Fingers:** Index2-3, Middle1-3, Ring1-3, Pinky1-3, Thumb2-3 (13 per hand). Today a grip is one rotation of `HandIndex1`
  (`Manger58Hands.js:112-117`): a mitten curl.
- **Twist bones:** no upper-arm, forearm or thigh twist. `palmLevel` (`Nick12Hands.js:13-33`) twists the Hand bone itself about
  the forearm (soft limit `ROLL_LIM`), so the wrist is the only place a roll can go (movement.md Ep 56 v4: twist > 1.9 rad pinches).
- **Eyes and jaw:** no eye bones (eyes are shape keys `eyeLook*` on iris/pupil meshes), no jaw bone (jawOpen + 11 visemes are
  shape keys on the mouth meshes only). Acceptable for the drawn-face style; not a cause of the puppet read.
- **Spine:** 3 segments exist, but Spine1 carries no skin, so the torso bends at two places only.
- **Secondary/cloth bones:** none. Veil = Head/Spine2 blend (`outfit58.py:347-350`), hair/beard/locks = 100% Head, robe below the
  hips = Hips + 6% per leg bone (`outfit58.py:257-266 robe_w`), sash tail = LeftUpLeg/Hips. No skirt panel, veil tail or hair
  chain bones; no physics anywhere.
- Skin weights: 21,479 of 36,279 Mary vertices have a single influence (rigid parts); robe 63% blended; max 4 influences.
- Shape keys (40, same both): brows, cheeks, blink/squint/wide/droop, eyeLook x4, jawOpen, 11 visemes, smiles/frowns, grin,
  laugh, wow, press, tongueOut, cheekBlush.

**Verdict: incomplete rig — CONFIRMED** for hands (mitten), twist and secondary motion (nothing for robe/veil/hair to swing on).
The spine, clavicles and toes exist but are under-used (see section 3).

---

## 3. Suspected causes, one by one

### 3.1 Hardcoded math functions drive the gait — CONFIRMED
- Cadence is a constant, not a gait: `gaitOf` sets step = speed / 2.3 (`Manger58.js:392`), so **cadence = 2.3 steps/s for
  Joseph and 2.875 for Mary (extra x0.8)** at every speed. Measured per walk: Mary 2.69-2.99 steps/s with 0.093-0.193 m steps
  (step / leg 0.23-0.48); Joseph 2.22-2.40 steps/s with 0.086-0.245 m steps (0.20-0.56). A walking adult at 0.3 m/s takes about
  1.4-1.7 steps/s of about 0.2-0.3 m; at 0.29 m/s Mary takes 2.9 steps/s of 10 cm: a pattering shuffle.
- Every body part of the walk is a sinusoid of one phase (`phase = s / L * PI`, `:125`): pelvis sway `sin*0.018` (`:406`), bob
  `(sin^2-0.5)*0.018` (`:407`), pelvis yaw `-cos*0.087` and roll `sin*0.045` (`:422`), spine counter-yaw `cos*0.087/0.07`
  (`:425-426`), arm swing `-cos(phase ± PI - 0.3)*0.20/0.24` (`:554`), neck counter `cos*0.07` (`:608`). Amplitudes are fixed
  numbers, the same at 0.2 m/s and 0.58 m/s and for both people (only arm swing differs).
- The phase is driven by distance (good: feet do not slip mid-walk), but foot timing is a fixed duty 0.6 and an `ease()` swing
  (`:117-126`), with no heel strike, toe-off or roll (feet are `level`led flat, pitch 0.35 -> -0.22 only while lifted, `:433, 444`).
- Standing "life" is also hardcoded noise: `held(t, seed, period)` value noise with periods 1.9-4.4 s (`:28`), `sin(t*2.1+seed)`,
  `sin(t*2.2+seed)` (`:421, 426-427, 570`), beat sines (`:401-405, 423, 607`). Count in `Manger58.js`: 35 `sin(`, 18 `cos(`, 9 `held(`.

### 3.2 Root translated independently of the gait — PARTLY
- The root follows `Journey.at` (`Hill45Rig.js:63-98`): a polyline at constant speed with a 0.45 s ease at both ends (`:75-77`).
  Feet are indexed by distance on the same polyline, so mid-walk **planted-foot speed is 0.000 m/s median, 0.002-0.003 m/s p95**.
- But the walk is **wrapped in time-blends that slide planted feet**: 0.4 s before a walk the standing feet are lerped toward the
  first footprints, which sit 0.6 step AHEAD of the body (`stepFeet` duty offset, `:121`), and 0.45 s after a walk they are lerped
  back to the hip-wide stance (`:396, 441`), with no lift (`f.lift = 0` on planted prints). Measured on feet within 5 mm of the
  ground: **25 slide episodes for Mary, 27 for Joseph, 0.16-1.43 m/s (Mary) and 0.18-3.26 m/s (Joseph)**, ~8 s of film each with a
  planted foot moving > 5 cm/s (e.g. Mary 135.83-136.10 s at 1.43 m/s before the 136.2 walk; Joseph 169.07 s 3.26 m/s,
  201.8-202.1 s 1.30 m/s). Every start and stop slides; the stage check does not see it because it only flags > 0.12 m/s and
  uses a 1.2 cm "low" band (`check.mjs:41`).
- Speed and stride are not coupled: the ease at both ends of `Journey` stretches the first and last step in time instead of
  shortening them (a 1.8 s walk with 5 steps has a ~0.5 s first step and ~0.27 s middle steps).
- `Kings3Gait.bakeGait` (footsteps simulated once at 60 Hz, starts/stops/turns as real steps, `Kings3Gait.js:24-...`) exists and
  is not used by Manger58.

### 3.3 Joint rotations without anatomical limits — CONFIRMED (no limit model; a few ad-hoc clamps)
- `Actor.turn` composes any Euler (`Roof45Rig.js:52-57`); `Actor.ik` has only a reach clamp `(a+b)*0.998` and a pole
  (`:70-80`). No knee/elbow range, no shoulder cone, no hip abduction range, no spine-segment share limits.
- Ad-hoc clamps: chest yaw ±0.45 rad (`Manger58.js:409`), head pitch down 24 deg (`:594`), gaze yaw ±1.05 / pitch -0.42..0.45
  (`Hill45Rig.js:156`), wrist bend 1.3 rad (`Manger58Hands.js:102`), elbow keeps 12 deg in `reachPalm` only (`:95`), hand roll soft limit.
- Consequence measured: the arm IK is driven to its reach clamp. **Elbow flexion = 7.26 deg (exactly the 0.998 IK clamp) in
  62% of Mary's and 89% of Joseph's standing frames (both arms at once)**; Joseph walks with p50 7.26 deg. The 0.985-arm clamp
  (`:566`) is applied before `forearmClear` pushes the target outward and re-solves without a clamp (`:572`).

### 3.4 Knees, ankles, elbows, shoulders — CONFIRMED weak
- Knees: standing knees locked at the IK clamp 7.3 deg in 30-33% of standing frames; walk knee flexion p50 25 deg, p95 49-50
  deg (human swing peak ~60 deg; fine in range) but invisible under the robes (3.15).
- Ankles: flat by `level()`; no dorsiflexion under a planted foot, no heel-toe roll; ToeBase never bends.
- Elbows: locked straight (3.3). Visible in every frame looked at: Joseph's arms hang straight and **spread out from the body
  in an A, palms forward** (frames 21, 28.6-30.6, 152.6, 212.2 s); Mary's straight forearm under the baby.
- Shoulders: the clavicle only rolls `m*(high*0.16 + sin(t*2.2+seed)*0.014)` (`:570`); no shrug on lift, no protraction on reach,
  no clavicle share of a raised arm. Arms rotate about a fixed socket.

### 3.5 Weight transfer — PARTLY
- Walking: the pelvis does move toward the stance foot (94-96% of single-support frames) but only **13-16% of the half foot
  spacing; pelvis lateral range 3.6 cm, vertical 2.2-3.1 cm, pelvis yaw 9.9 deg** — sinusoids not derived from the stance foot.
- Pelvis height is the max of the IK "need" per frame (`:414`) plus the bob sinusoid: head vertical speed p95 0.29-0.31 m/s while
  walking (movement.md Ep 52 asks for 0.05-0.14).
- Standing: `weight = held(t, seed, 4.1)` shifts hips ±2.2% of height and rolls the pelvis (`:404-406, 422, 425`), but the feet
  never re-plant, the knee of the loaded leg does not lock nor the free one bend (both legs re-solve to the same stance), and the
  chest does not counter-tilt. Standing hips lateral range 7.3-7.5 cm: it reads as sway, not as a load change.
- No centre-of-mass model: nothing keeps the COM over the support when Mary bends over the manger with the baby
  (trunk tilt max 16.6 deg, hips never move back).

### 3.6 IK implementation — PARTLY
- Exists: analytic two-bone IK with a pole vector (law of cosines, `Roof45Rig.js:70-80`) for legs (`Manger58.js:443`, pole
  `dir(m*0.1, 0, 1)`) and arms (`:571`, pole blended by hand height/front, `:569`); palm-targeted arm IK (`reachPalm`,
  `Manger58Hands.js:83-109`, 3 passes); forearm-vs-clothes re-solve loops (`:572, 582`); gaze split neck 0.4 / head 0.6.
- Missing: foot IK that orients the foot to ground and roll (only position), toe IK, spine/look chain beyond neck+head, any
  full-body or balance IK, hand-to-hand or two-hand carry IK (each hand solves alone against baby grip points), joint-limit-aware IK.

### 3.7 Transitions — CONFIRMED (no state machine; time windows with zero-velocity ends)
- Everything is superposed time windows: `Manger58.js` holds **76 literal `[a, b]` time pairs and 78 raw `t < N` tests**,
  41 `ramp`, 25 `win`, 11 `ease` calls. Examples: idle override windows (`:212-213`), padExtra windows (`:551`), carry/lay keys
  (`:233-239`), crouch/bow/rock windows (`:675-678`), gaze keys (`:247-253`).
- `ramp` is quintic smootherstep (`Hill45Rig.js:10-11`): every transition starts and ends at zero velocity, the exact pattern
  movement.md:27 calls robotic ("easing each segment makes the speed zero at every key"). Some call sites ease twice
  (`ease((t - w.b)/0.45)` blends, `:396`), which movement.md:312 warns about.
- No locomotion state machine (idle -> start -> walk -> stop -> idle): start/stop are a 0.4/0.45 s lerp of foot targets (3.2).
- Gaze-key bug: Joseph's keys are out of order (`[36.0,'baby'], [33.3,'star']`, `:250`); `lookTarget` breaks on the first later
  key, so the star look 33.3-36.0 never plays and at 36.03 s the head snaps (measured 1003 deg/s). **Head yaw > 200 deg/s in 19
  frames (Mary, max 893) and 35 (Joseph, max 1003)**: 25.0, 72.5, 108.1-108.4, 110.8, 219.0, 239.7, 275.8 (Mary); 6.2-6.5, 36.0,
  56.2, 71.3, 73.7, 103.1, 111.6 (Joseph). The body-turn table itself is clean (max 92 deg/s).

### 3.8 Static or repetitive poses (idle variety) — PARTLY
- Not frozen: only 3.5% (Mary) / 8.9% (Joseph) of standing frames have hips, head and both hands all under 1 cm/s; median
  standing speeds 0.7-2.2 cm/s hips, 1.1-2.8 cm/s head, 3.3-3.6 cm/s hands.
- But the repertoire is tiny: `HABITS` = 3 entries each, two distinct poses per person (`clasp`/`loose`, `loose`/`belt`,
  `:196-203`), switched every 6.8-9.6 s; long windows force `loose` (`:212-213`), which is the straight-arm A-hang of 3.3.
  Nothing else changes in a stand: no foot re-plant, no hand to face or clothes, no shoulder settle, no looking about between keys.
- 82.6% of Mary's frames and 72.9% of Joseph's are standing, so this idle is most of the film.

### 3.9 Whole-body coordination — PARTLY
- Walking: arms, pelvis, spine and neck share one phase. Arm-leg anti-phase correlation (left hand forward vs left foot forward):
  Joseph -0.70 (good), Mary -0.22 (she carries the baby). Pelvis vs chest yaw correlation -0.31 / -0.50.
- Turning: head leads the body turn by 4 frames (0.13 s, corr 0.49); the chest follows the gaze 0.2 s late (`:408`). Good.
- Elsewhere the layers are independent: gaze, gesture, idle, beat sway, weight noise and face are summed with their own clocks
  (`held` seeds +2, +3, +5, +7, +8, +11 with periods 2.3-4.4 s). Nothing propagates: a reach does not move the chest or the hips,
  a look does not shift weight, the lay-down does not move the feet back.

### 3.10 Anticipation, follow-through, secondary motion — CONFIRMED missing (except gesture springs)
- Gestures only: `spring()` damped overshoot (`:29, 537`), a lagged 5-tap blur of the wrist target (`:561-565`), 0.25-0.3 s lag.
- Body: no anticipation before a walk (no weight shift to the first stance foot, no lean), no settle after a stop, no dip before a
  bend, no recoil after laying the baby down. Lean is a constant 0.045 rad while walking (`:420`).
- Secondary: none. Robe, veil, sash tail, hair and beard are skinned rigidly (section 2); the lantern swing is `0.04*sin(t*2.2)`
  (`:667`). The baby is one rigid swaddle (`Manger58Baby.js`) placed by keyed lerps (`:455-470`).

### 3.11 Eye-led gaze — NOT PRESENT
- Head and eyes change target together over the same 0.7 s smootherstep (`lookTarget`, `:370-381`); the eyes only fill what the
  head leaves (`:596-599`). No saccade, no eye-first lead (eyes ~50-100 ms before head), no blink on a big gaze shift
  (blinks are on a 4.1 s clock, `:27`). Eye look shape keys exist (`eyeLookLeft/Right/Up/Down`).

### 3.12 How long robes hide the legs — CONFIRMED (dominant visual cause)
- Mary: garment hem **0.055 m**, ankle joint 0.067, knee 0.251, hip 0.465: **100% of the leg, including the ankle, is under the
  robe**; only shoe toes show. Joseph: hem 0.152, ankle 0.075, knee 0.278: knees and 90% of the shin hidden.
- The robe below the hips is 30-92% Hips weight (`outfit58.py:257-266`), so the hem moves as a stiff bell: a 25 deg knee bend
  shows as a small hull shift. In the frames, Mary walks as a gliding blue cone (13, 17, 25 s).
- Because of the robe the plan's sits were cut: `SIT = false` "a robe is a rigid hull" (`:52`), and the crouch is capped at
  `hem - 0.03` (`:390`): **Mary's crouch limit = 2.5 cm** (planned <= 0.20 m in PLAN-B T7/T17).

### 3.13 Sitting, bending, reaching, carrying, laying the baby — staged by time keys
- Sitting: disabled (`SIT = false`, `:52`); seats `SEATS` (`:47-50`) still steer stand positions.
- Bend: `CROUCH` (Mary 27.6-32.6, 150.3-153.9, 210.9-215.6; Joseph none) and `BOW` windows (`:675-677`): hips drop + forward
  pitch spread Hips 0.3 / Spine 0.4 / Spine1 0.35 / Spine2 0.25 of `lean`.
- Lay-down (measured): hips drop **2.4 cm** (lay 1), 2.8 cm (lift), 2.4 cm (lay 2); trunk tilt max **16.5 deg**; knees reach 49-66 deg
  only because the walk blend runs into the window; feet travel 0.17-0.57 m within the window (the walk in and its sliding blend).
  The planned "lean back 3-5 deg while holding" (PLAN-B T3) is absent.
- Baby: `laidK` and `carryOf` are hand-keyed ramps (`:233-239`); the baby's path is a lerp across then down plus `0.1*sin(PI*k)`
  (`:466-468`); Mary's palms are IK'd onto grip points on the swaddle (`contacts`, `:485-493`) and slide out on keyed fractions.
  The object leads, the body follows: a puppet operated from the prop.
- Reaching: wrist targets in arm lengths from the shoulder (`rel`, `:174-179`) or chest offsets (`:180`), arc-blended about the
  shoulder (`gesture`, `:532-547`). Carrying: baby held at `Spine2 + belly + 0.2 fwd, -0.2` (`HOLD`, `:464, 687`).

### 3.14 "Pose is a function of song time" — how it is organised
One `pose(t)` (`:640-663`) calls per-person `body`, `headAndFace`, `arms` in that order; each reads module-level tables keyed by
song seconds: routes and face keys (`routes`, `:132-165`), `SEATS`, `HANDS` (`:189-192`), `HABITS`, `GAZE`, `CROUCH/BOW/ROCK`,
`MARY_TOUCH/JOSEPH_TOUCH`, baby windows (`:240-244`), plus inline `t > a && t < b` tests. Timing is authored as absolute seconds
copied from PLAN.md; a re-timing means editing dozens of literals in several places.

---

## 4. What the film shows (frames from preview-v1)

| t (s) | Shot | What reads as robotic |
|------|------|------|
| 13 | 3 G gate | Mary a rigid blue cone with the baby block held level; tiny feet just visible; Joseph's lantern arm straight down-out |
| 17 | 4 G | Joseph's free left arm straight and splayed out ~30 deg, palm forward; Mary's arms locked round the swaddle |
| 21 | 6 P | Joseph mid-walk, arm straight out from shoulder pointing at the ground; no knee or hip visible on either |
| 25 | 6 P | Joseph's head turned ~90 deg off his chest (gaze on still shoulders); lantern arm straight out sideways like a signpost |
| 28.6 / 29.3 / 30.6 | 7 M lay-down | Mary's body stays a vertical column; the baby goes down by the arms and a head nod; no knee bend, no step, no hip back; behind her Joseph stands with both arms straight and spread, palms out (scarecrow) |
| 152.6 | 34 M lift | Joseph again in the symmetric spread-arm A-pose; Mary's forearm a straight bar under the swaddle |
| 162 | 36 C | close: Mary's forearms straight under the baby, hands at the ends; body still; the face is the only alive part |
| 212.2 | 47 M lay back | Joseph's arms fully spread, elbows locked, palms forward, both sides mirrored |

The faces (blinks, brows, singing mouth) read alive; the bodies read as mannequins with posable arms. The most frequent single
cue in the stills is **straight, splayed, mirrored arms with locked elbows**, then **the gliding robe column**, then **the lay-down
done by arms only**.

---

## 5. Measurements of the shipped performance (headless pose of the real stage, 30 Hz)

| # | Measure | Mary | Joseph | Reference |
|---|---------|------|--------|-----------|
| 1 | Cadence (steps/s) | 2.69-2.99 | 2.22-2.40 | adult at 0.3-0.6 m/s ~1.4-1.9 |
| 2 | Step length (m) / step / leg | 0.093-0.193 / 0.23-0.48 | 0.086-0.245 / 0.20-0.56 | ~0.55-0.75 of leg |
| 3 | Walk speed avg / peak (m/s) | 0.28-0.58 / 0.59 | 0.20-0.57 / 0.59 | gate 0.6 |
| 4 | Body turn rate max (deg/s) | 92 | 92 | gate 95 |
| 5 | Planted-foot speed mid-walk p50 / p95 | 0.000 / 0.002 | 0.000 / 0.003 | 0 |
| 6 | Planted-foot slides at starts/stops | 25 episodes, max 1.43 m/s | 27 episodes, max 3.26 m/s | 0 |
| 7 | Standing frames with both elbows at the IK clamp (7.26 deg) | 62% | 89% | relaxed elbow ~10-25 deg, never clamped |
| 8 | Pelvis lateral / vertical range walking (cm) | 3.6 / 2.2 | 3.6 / 3.1 | lateral ~4-5 |
| 9 | Head yaw > 200 deg/s frames (max) | 19 (893) | 35 (1003) | gate 95-ish for looks |
| 10 | Lay-down hips drop / trunk tilt | 2.4-2.8 cm / 16.6 deg | n/a | plan: crouch <= 0.20 m |
| 11 | Garment hem height vs knee joint (m) | 0.055 vs 0.251 | 0.152 vs 0.278 | knee visible if hem > knee |
| 12 | Share of film standing | 82.6% | 72.9% | idle quality dominates |
| 13 | Distinct resting-hand poses | 2 | 2 | movement.md Ep 56 v4 used 5 habits |

Foot lift while walking: 4.8 cm (Mary), 5.8 cm (Joseph). Walk knee flexion p50 25 deg, p95 49-50 deg.

---

## 6. Existing assets that can be reused

| Asset | Where | Use in the upgrade |
|------|------|------|
| Baked footstep planner (60 Hz, planted/swing, starts/stops/turns as steps, cut-aware smoothing) | `client/src/engine/Kings3Gait.js` (`bakeGait`) | replace `stepFeet` + time blends; feed `Journey` routes |
| Hips/chest/head from feet, head-leads-turn, offset gestures | `client/src/engine/Kings3Move.js` | pattern for a body layer driven by baked feet |
| Rate-limited turn table, pivot segments, step-turns, pre-turn keys | `Manger58.js:66-115` | keep; feed the planner |
| Two-bone IK with pole; `level`, `turn`, `worldTurn` | `Roof45Rig.js:52-90` | keep as the solver; add limits around it |
| Palm IK, clothes outline, forearm clearance, depth test | `Manger58Hands.js` (`reachPalm`, `clearTarget`, `forearmClear`, `depthIn`), `Joy6Hands.js` (`measureBody`) | keep for contacts |
| Forearm roll fix, arm pole, arm push | `Nick12Hands.js` (`palmLevel`, `armPole`, `armPush`) | keep |
| Resting habits, damped-spring gestures, second hand late | `Joy4.js` | extend the habit library |
| Contact manifest | `Manger58.collision()` | gate-compatible windows |
| Headless pose harness | `projects/ep58-away-in-a-manger/check.mjs` (node mode) | offline gates for every new metric |
| Side-view stick plot, planted-foot travel | `projects/ep55-we-three-kings/checks/stage-check.mjs` | frame-strip check without GPU |
| Clipping gate | `tools/checks/check-clipping.mjs` | unchanged; samples `renderAt(t)` |

---

## 7. Prioritised root causes (most damaging first)

1. **Locked, splayed arms (IK driven past reach, no joint limits, two idle poses).** 62-89% of standing frames have both elbows
   at the IK clamp; the arms hang in a mirrored A with palms forward. Cause chain: relaxed/habit targets near full arm length
   (`:199, 556`), `forearmClear` pushes the target out and re-solves without a reach clamp (`:572`), no elbow range, clavicle
   unused. Most visible in every shot that holds two people.
2. **Bodies that do not take part: the lay-down, lift and reaches are done by the arms and a keyed object path.** Crouch capped
   at 2.5 cm by the hem, sits disabled, trunk tilt <= 17 deg, no step-in, no hips back, no knee bend that reads, the baby path
   keyed and the hands IK'd to it (`:390, 52, 455-470, 485-493`).
3. **Long robes as rigid hulls with no secondary motion.** Mary's legs are 100% hidden and the hem follows the hips 30-92%: the
   walk reads as a gliding cone; the veil, hair, beard and sash never lag or swing (no bones, no simulation).
4. **Gait from constants, not from a body.** Cadence fixed at 2.3 / 2.875 steps/s, 9-19 cm steps, sinusoid pelvis/spine/arms at
   fixed amplitude, flat feet without heel-toe, weight shift 13-16% of foot spacing.
5. **Transitions as zero-velocity time windows and sliding starts/stops.** 154 hard time literals/tests, quintic ramps at every
   key, no idle-walk state machine; planted feet slide at 0.2-3.3 m/s at every start and stop.
6. **Uncoordinated, keyed gaze with snaps.** Head and eyes move together (no eye lead, no saccades), out-of-order gaze keys
   (`:250`), head snaps up to 1000 deg/s in 54 frames; idle layers on independent noise clocks.
7. **Idle with no weight logic.** Pelvis noise without re-planting feet, loading one knee or a counter-tilted chest; two hand habits.
8. **Rig gaps.** Mitten hand (one finger bone), no twist bones, a dead Spine1 for skin, unused ToeBase/Thumb; limits what any
   motion layer can show in close shots.

---

## 8. Proposed architecture (opt-in, per shot)

Selection: a new shot setting, e.g. `setting.manger58Move: 'natural'` (pattern of `kings1Move`), read in `SceneEngine.js:498`;
the stage class becomes `Manger58Natural extends Manger58Stage` (new file), so the delivered v1 path is byte-identical.

```
 authoring data (per film, seconds or lyric anchors)
   routes / marks / actions (lay, lift, reach, look, hold, sit, crouch) / habits / gaze intents
                │
 create()  ─────┼──────────────────────────────── BAKE (deterministic, once; tables at 60 Hz) ─────────────
                ▼
  L1 Locomotion planner     Kings3Gait-style footsteps from the route: cadence from leg length and speed
                            (Froude-scaled), step length >= 0.45 leg, start/stop/turn as real steps,
                            weight-shift step before a start, settle step after a stop
  L2 Action/state timeline  idle | start | walk | stop | pivot | bend | crouch-step | carry | lay | reach
                            each action = pre-baked phases (anticipate, act, follow-through, settle) with
                            spline (Catmull-Rom) timing, not per-key smootherstep; overlaps blend by weight
  L3 Balance/COM            pelvis from feet: COM over the stance/support polygon, hip drop and knee load
                            on the stance leg, hips back when the chest goes forward (bend/lay), smoothed envelope
  L4 Secondary (baked)      damped springs on chest, head, hem, veil, hair, sash, lantern from the baked
                            root/chest/head accelerations (needs secondary bones: rig v3)
                │
 pose(t)   ─────┼──────────────────────────────── EVALUATE (pure function of t, reads the tables) ───────
                ▼
  feet  -> leg IK (limit-aware, foot roll heel->flat->toe, ToeBase bend)
  pelvis + spine (3 segments incl. Spine1 share) from L3 + action poses
  gaze: eyes first (saccade 30-60 ms, blink on big shifts), head 80-150 ms later, chest 200-300 ms
  arms: action/habit targets in body space -> reach budget (<= 0.9 arm, elbow 10-25 deg at rest)
        -> clavicle share (shrug/protract) -> arm IK with joint limits -> palmLevel -> contacts/reachPalm
  hands: finger poses (rig v3: 3 joints x 5 fingers), grip from contacts
  secondary bones from L4; face (unchanged FaceRig/shape keys)
                │
                ▼
  collision() manifest (contacts derived from the same action timeline)  ->  check-clipping.mjs (unchanged)
  check.mjs node gates + new metrics (section 5) on every build
```

Required rig work (new cast version, never overwriting the delivered glb): finger chains, forearm/upper-arm twist, Spine1 skin
share, robe panel bones (front/back/sides, 2-3 segments) and veil/hair/sash chains, robe weights that let knees read (or a
shorter hem/split robe for walks), eyes kept as shape keys.

Gates to add to `check.mjs` before any render (all offline): planted-foot speed at starts/stops (0 m/s at < 5 mm), elbow at clamp
share (0%), cadence/leg vs speed band, head yaw rate <= 300 deg/s outside cuts, eye-before-head lead, hips drop and hip-back
in bends, hem visibility, idle habit count >= 4 per person.
