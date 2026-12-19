# Human Motion System: usage

The natural-human-motion runtime lives in `client/src/engine/human/`. It turns a route, a motion library and a performance file
into whole-body poses for rigged people. Everything that needs memory (footsteps, balance, gaze timing, idle, emotion,
springs) is baked at `create()`. After that the pose is a pure function of `t`: the browser preview and the frame-by-frame export
give the same frame for the same time. See ARCHITECTURE.md for the contract and ROOT-CAUSES.md for why it exists.

## 1. Opting a film in

- Ep 58: add `manger58Move: 'natural'` (or `humanMotion: 'natural'`) to a shot's `setting` next to `manger58: true`. SceneEngine
  then builds `Manger58Natural` and not `Manger58Stage`. Shots without the flag render exactly as before.
- A new film: write a stage that extends the film's stage class and mix in the generic base:
  ```js
  import { HumanStageMixin } from './human/HumanStage.js';
  class MyNatural extends MyStage {}
  Object.assign(MyNatural.prototype, HumanStageMixin);
  // in create(): await s.initHumans({ actors: { anna: s.actors.anna }, ground: s.ground, perf: PERF, end: 180,
  //   mark: (name) => [x, z], approx: (target, t, who) => [x, y, z] });
  // in pose(t, cam): const out = s.poseHumans(t, { point: (target, t, who) => Vector3, contacts: (who, side, m, t) => [], avoid: (p, who) => p });
  //   out[who].head = { eyeYaw, eyePitch, target, settled, blink } for the face; out[who].secondary for props
  ```
  Then add one branch in `SceneEngine.js` (back up the file to `backups/` with a date suffix first):
  `shots.some((s) => s.setting?.myfilm) ? await (shots.some((s) => s.setting?.humanMotion === 'natural') ? MyNatural : MyStage).create() : ...`
- Rigs must have the 26 core bones of ARCHITECTURE.md (Mixamo names). v3 secondary bones (Robe*, Cloak*, Veil*, Hair*, Sash*,
  Beard*) are driven when present and skipped when absent.

## 2. The performance file (data, not engine)

`projects/<ep>/natural/performance.json` (ep 58 is the worked example):
- `marks`: named floor points `[x, z]`. Routes may also use the film's own marks via `mark()`.
- `routes.<who>`: `start` mark, `walks: [[tStart, tEnd, mark, mark...]]` (polyline, corners rounded; speed profile, starts, stops
  and pivots become real footsteps), `faces: [[t, headingRad | mark]]` (turns on the spot become pivot steps).
- `gaze.<who>`: `[t, target, dur?]`. Targets: another person, `baby`, `manger`, `star`, `lamb`, `cow`, `hook`, `ahead` or `[x,y,z]`.
  Eyes move first (30-60 ms), the head 80-150 ms later, the chest 200-300 ms later; head yaw is rate-limited below 300 deg/s.
- `emotion.<who>`: `[t, {emotion: weight}, dur?]`, blended over `emotionBase`.
- `actions.<who>`: `{ type, ... }` with times in song seconds:
  `carry {from, to}`, `lay {contact}` (approach, look, place feet, bend hips/knees/spine, lower with both hands, release, return),
  `lift {off}`, `touch {from, to, side, kind: stroke|rimRock|tuck}`, `gesture {from, to, side, kind: welcome|heart|offer}`,
  `rock {from, to, amp}`, `lean {from, to}`, `bend {from, to, amount}`, `kneel`, `habit {from, to, name}`, `lantern {carry, hang:[a,b]}`.
  Gestures towards the camera are not used in films for children; hands attend to the people and things in the scene.
- `cast.<who>`: `hand` (dominant), `habits` (allowed hand habits), `breath [min,max]` per minute, `emotionBase`, `flexMax`,
  `crouchMax`, `strideK`, `cadenceK`, `latK` (step width), `balance {walkShare, standShare}`, `swing`, `replantP`, `headCalm`,
  `clips {walk, idle}` (library ids), `age` (`adult` | `child` | `toddler`: Froude scaling of cadence from leg length, wider stance, shorter steps).

## 3. Adding a clip

1. Put the clip JSON in `tools/motion/library/clips/` in the ARCHITECTURE.md format (q = delta from bind in bone-local frame,
   hips/root in leg-length units, `contacts [[lf, rf]]` per frame, `meta` with category, tags, loop, speed, intendedSpeedBand).
2. Add it to `library.json` (`clips: [{ id, file, ...meta }]`) and validate with `node tools/motion/scripts/validate.mjs`.
3. Loop clips: the last frame is not a copy of the first; set `meta.loopDuplicate: true` if it is.
4. The browser reads the library from `/media/motion-library/` (`storage/media/motion-library/`): mirror the folder there.
5. Use it: `cast.<who>.clips.walk = '<id>'`, or let `lib.find({ category, tags, band, loop, age, speed })` pick it.
   Walk clips drive the upper-body texture at the gait phase; the legs always come from the footstep planner and foot-lock IK.

## 4. Adding a hand habit

`HumanBody.habitTargets(name)` returns per side a palm target in the person's chest frame (and a curl). Add a case with the
target (keep the elbow inside 15-150 deg: the arm solver clamps reach and re-solves), then list the name in `cast.<who>.habits`.
`Idle.js` picks among the listed habits every `habitEvery` seconds (seeded, so the same every render).

## 5. Adding an emotion

Add a preset to `EMOTIONS` in `human/Emotion.js` with whole-body offsets: `spinePitch`, `chestLift`, `shoulderUp`, `shoulderFwd`,
`headPitch`, `headTilt`, `handOpen`, `elbow`, `palmUp`, `breath`, and `face {smile, brow, browInner, cheek, lids, wide, jaw}`.
Use it in `emotion.<who>` keys. Offsets are small (a few degrees); they mix by weight.

## 6. The stage contract

- `create()` bakes; `pose(t, camera)` reads tables only (no state carried between frames).
- Order inside `pose`: roots -> `poseBody` (legs, pelvis, spine) -> props held by the body (baby) -> `poseHead` -> `poseArms`
  (habits, gestures, contacts) -> face -> secondary springs -> props held by the hands.
- `collision()` keeps the shape check-clipping.mjs expects: the Director's contact windows (carry, lay, lift, touch, lantern)
  become the allowed contacts; nothing else may touch.
- Limits: elbows 10-150 deg (rest 15-30), knees forward only, head yaw <= 75 deg and <= 300 deg/s, planted feet do not move.
- Continuity: everything a free hand target passes through must be continuous in t: no nearest-face box pushes, no time windows
  without a blend, no pole switches. Contacts blend by weight (`human/Reach.js` turns the elbow from the free arm's own bend).
  The stage then bakes the arms (`human/ArmBake.js`: create() poses every 30 Hz frame, repairs any step over 18 deg/frame with a
  minimum-jerk window, pose time slerps and corrects held palms onto their contacts). Call `bakeArms()` at the end of create();
  pass `armBake: false` to create() only for debugging the raw solvers (`ARMBAKE=0` in the node tools).
- Feet: the stance is never narrower than the measured feet + 2 cm, landings keep the foot outlines apart and swings bow around
  the standing foot; planted feet lie along the ground slope; the heel-strike angle is `heelStrike` (default 0.05 rad).
- A loader given to create() receives the cast-relative name ('v3/mary'): the checks then see the same meshes as the browser.
- Arm guard (`human/Guard.js`, automatic): after every arm solve the hand, curled finger tips and sleeve are pushed off the
  person's own skinned torso and out of the stage's solids. A stage gives its solids through the HumanBody option
  `solids(t, who, side, { babyW, used }) -> [{ kind:'box', x0,x1,z0,z1,y0,y1, clear } | { kind:'ell', c, r, inv?, mw?, clear }]`
  (`hands:false` / `forearm:false` restrict a solid to one part, `w` weights it; `inv`/`mw` put an ellipsoid in a moving
  frame such as a carried prop). A hand holding something (babyW) fades the solids it must enter. Pass `guard: false` to skip it.
- Ground: give the walkers the ground they really stand on (path stones, floor ramps); the checks read `stage.ground`, so use the
  same function (Manger58Natural adds the path stones to it).
- Cast spec extras: `hipsTwist` (share of the chest turn taken by the pelvis, default 0.12; 0.5 for a cloak hung from the hips).
  On single support while standing (pivot steps) the pelvis goes over the stance foot both sideways and fore/aft.

## 7. Checking

- `node projects/ep58-away-in-a-manger/natural/check-natural.mjs [--both] [--from a --to b] [--json out.json]`: cadence, stride,
  planted-foot speed, slides, elbow clamp share, knees, pelvis, head yaw rate, lay depth, COM, hand-to-baby distance; exit 1 on a gate.
- `node projects/ep58-away-in-a-manger/natural/strip.mjs <who> <t1,t2,...> [out.png]`: side and front stick-figure strips.
- `pops.mjs [--from a --to b] [--limit 20] [--who mary] [--why]`: bone turns per 30 Hz frame as motion-qa measures them.
- `meshpen.mjs <who> <pair> <times>`: node skinned-mesh penetration probe (rforearm-torso, lantern-body, feet, head-neck,
  hands-other, lhand-baby...). A proxy; the clipping gate stays the authority.
- `meshscan.mjs [--windows a-b,c-d] [--step 0.1] [--only who] [--min 1.2]`: both people, every pair the clipping gate reports
  (own torso, other person, exact prop solids, baby, lantern, garment layers); one bake for all windows.
- `facing.mjs`: where each person stands, faces and looks on every sung line (for camera work).
- `STUDIO_URL=http://localhost:5198 node tools/checks/motion-qa.mjs 58`: the motion gate, runs headless in node (~25 s).
- Mesh penetration: `tools/checks/check-clipping.mjs` (run by the lead on a build).
