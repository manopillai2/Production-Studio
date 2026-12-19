# Motion library: format, pipeline, retarget method (owner: worker A)

The clip format is the contract in `docs/animation/ARCHITECTURE.md` ("Clip format"). This file fixes the conventions that the
contract leaves open, documents the pipeline that builds `tools/motion/library/`, and lists the known limits.

## 1. Files
```
tools/motion/
  raw/cmu/*.bvh                 118 CMU clips (MotionBuilder-friendly BVH, 120 fps, frame 1 = added T-pose). Never pushed, never sold.
  scripts/retarget_bvh.py       BVH -> reference rig (Blender's bundled Python + numpy; no bpy operators needed)
  scripts/contacts.mjs          foot contacts (heel/ball, hysteresis) + root extraction; CLI prints a per-frame table
  scripts/bake_clip.mjs         one manifest entry -> clips/<id>.json (cut, loop, root, hips, cleanup, meta)
  scripts/manifest.mjs          THE LIST of library clips: source id, time range, loop, root mode, metadata
  scripts/build_library.mjs     bakes the manifest, writes library/library.json
  scripts/validate.mjs          numeric checks on the real rig -> library/VALIDATION.md + validation.json
  scripts/stills.mjs + render_stills.py   contact sheets on mary.glb (Blender workbench) -> library/stills/*.png
  scripts/inspect.mjs           timeline of a retargeted source (for choosing ranges)
  scripts/lib/{quat,rig,ik}.mjs  quaternion maths, glb rig + FK, foot-plant IK
  build/                        intermediate files (retarget/<cmu id>.json, stills/*.json); safe to delete, rebuilt by the commands below
  library/clips/<id>.json       baked clips          library/library.json   index + licence + credit
  library/VALIDATION.md         numbers per clip     library/stills/*.png   contact sheets
  library/READY-M1, READY-ALL   empty marker files for the other workers
```

## 2. Rebuild (one Blender at a time; nothing is uploaded or installed)
```
# 1. retarget every BVH (about 10 s for all 118; writes tools/motion/build/retarget/*.json)
"C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" -b --factory-startup --python tools/motion/scripts/retarget_bvh.py -- --all --force
# 2. bake the library (all manifest entries; --m1 = the first 12 only; or list clip ids)
node tools/motion/scripts/build_library.mjs
# 3. validate on the real rig (default mary.glb; --rig storage/media/episode-58-cast/joseph.glb for Joseph)
node tools/motion/scripts/validate.mjs
# 4. contact sheets (pose data in node, rendering in Blender)
node tools/motion/scripts/stills.mjs
"C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" -b --factory-startup --python tools/motion/scripts/render_stills.py
```
Choosing a range for a new clip: `node tools/motion/scripts/inspect.mjs <cmu id> --step 0.5` (hips height, speed, heading,
feet, hands) or `node tools/motion/scripts/contacts.mjs <cmu id> <from s> <to s>` (per-frame contacts), then add a line to
`manifest.mjs` and run `build_library.mjs <id>`.

Tools used: Blender 5.3.0 (installed already; its bundled Python 3.13 + numpy 2.3), node 26. Nothing new was installed. The GPL
"Blender Animation Retargeting" add-on was NOT needed: the retarget is our own (section 4).

## 3. Conventions the engine must follow
- **Bones / quaternions**: 26 bones in the ARCHITECTURE order; `q` = x,y,z,w delta from the bind pose in the bone's local frame:
  `bone.quaternion = bindQuaternion * delta`. Finger/thumb bones (`*HandIndex1`, `*HandThumb1`) are always identity: CMU has no
  finger data; grips are procedural.
- **Leg length L** = the Hips bind height above the ground (`Hips` node translation y; Mary 0.465 m, Joseph from his glb). This is
  "hip height at bind = 1.0" of the contract. All `hips`, `root`, `speed`, `strideLen`, `rootDisplacement` values are in L.
- **Root** `[x, z, yawDeg]`: the character's ground frame. Character object at `(x*L, 0, z*L)`, rotated `yawDeg` about +Y
  (right-handed: yaw +90 turns the character from facing +Z to facing +X, i.e. to its own left). Clip-local: frame 0 is
  `[0, 0, 0]` facing +Z.
- **Hips** `[dx, dy, dz]` are in the ROOT frame (already un-rotated by the root yaw): Hips bone local position =
  `(dx*L, L + dy*L, dz*L)` relative to the root object. The Hips quaternion delta is also relative to the root frame (root yaw
  removed), so `world hips = rootYaw * (bindHips * delta)` and nothing is counted twice.
- **Root modes** (`meta.rootMode`): `travel` = root follows the pelvis ground projection low-passed over one stride (box filter
  twice; sway, bob and the per-step pelvis twist stay in `hips`); `turn` = root position fixed at the mean ankle midpoint, yaw =
  low-passed pelvis heading; `inplace` = root position and yaw fixed (idles, sits, bends, gestures; all body motion in `hips`).
- **Loops** (`meta.loop: true`): frame N (one past the last) equals frame 0 advanced by `rootDisplacement` (exactly the whole
  cycle: `cycles` strides, heel strike to heel strike of the left foot). Loop roots are straight lines along +Z at constant speed
  (`root[f] = rootDisplacement * f/N`); the clip's real speed variation within the stride is in `hips[dz]`. Drift of the hips
  offset and heading over the cycle is removed linearly; the last 4 frames are blended into the frames that preceded the
  cycle start in the source, so the seam has the source's own velocity.
- **Contacts** `[lf, rf]`: 1 = flat (heel and ball down and still; the foot is pinned in the baked clip), 0.5 = touching but
  rolling or pivoting (heel strike, toe-off roll, pivot turns: the ball or heel is the pivot), 0 = swing. Heel = ankle joint,
  ball = ToeBase joint. FootLock should lock fully on 1 and pivot on 0.5.
- **meta extras** beyond the contract: `sourceRange` [s, s] in the CMU file, `rootMode`, `description`, `notes`, `qa`
  (`stanceTravelRetargetCm` before cleanup, `stanceTravelBakedCm` after, `pivotStances`, `heelLiftFrames`, `hipsDropMaxCm`,
  `headLevelDeg`, `trunkLevelDeg`).
- **Pose ids** (entryPose / exitPose): `stand, walk, sit_chair, sit_floor, kneel, squat, bend, carry, hold, lying` (described in
  `library.json.poses`).

## 4. Retarget method (own code, `retarget_bvh.py`)
1. BVH parsed directly (31 joints, ZYX Euler channels), local rotations low-passed at 120 fps (quaternion gaussian sigma 1.5
   frames, removes marker jitter) and decimated by 4 to 30 fps. Frame 1 (the added T-pose) is kept apart as the source rest.
2. Source FK; the BVH and the glb share axes (Y up, +X = the performer's left, +Z = front).
3. World-delta transfer per bone: `W_target(f) = D(f) * C * W_bind`, `D(f) = W_src(f) * W_src(T-pose)^-1`. Rest-pose
   compensation C: shoulders, upper arms, forearms, thighs and shins = shortest arc from the target bind direction (A-pose,
   upper arm 38 deg from vertical) to the source T-pose direction (arms 5 deg down); hands, index and thumb reuse the forearm's
   C (no wrist twist); spine, neck, head, feet, toes: C = identity (the T-pose spine and feet are the performer's neutral).
   Map: Spine<-LowerBack, Spine1<-Spine, Spine2<-Spine1, Neck<-Neck1, Head<-Head, *Shoulder/Arm/ForeArm/Hand, *HandIndex1,
   *HandThumb1<-LThumb/RThumb, *UpLeg/Leg/Foot/ToeBase.
4. Scale s = target straight leg (thigh + shin) / source straight leg. The target hip line follows s * the midpoint of the
   source hip joints.
5. Standing-knee bias: CMU skeletons stand with 15-25 deg of knee flexion; the clip's own bias (10th percentile of the
   support-leg flexion minus 4 deg, max 18) is removed from flexions under 30 deg (fading out by 70 deg) by raising the hips.
6. Legs: analytic two-bone IK to the scaled source ankle path relative to each hip joint. The knee is a pure hinge whose axis is
   fixed in the thigh frame (from the bind pose): knees bend forward only, no knee twist or varus; the foot keeps its world
   rotation. This also absorbs the different thigh:shin ratio (cartoon 1.16, CMU about 0.9).
7. Floor: planted (slow, low) ankles at their bind height. Foot roll: near the ground the (twice as long) cartoon foot is pitched
   so its ball follows the source ball height.
8. Bake (`bake_clip.mjs`): contacts, cut, root extraction, loop seam, then cleanup on the real rig: trunk level (median forward
   lean over 8 deg removed, idles/locomotion only), head level (median head pitch moved to 6 deg down; CMU performers often
   watch the floor; Gaze.js owns the head at runtime), foot plant (every flat stance pinned: ankle at the stance mean and the
   foot's rotation held, by leg IK; pivots pin the ball; hips lowered up to 3% of L where a pinned foot is out of reach; heel
   lifted about the ball where still out of reach, those frames become 0.5).
9. Anatomical clamp (bake): hands and toes whose MEDIAN rotation from bind is past 70 / 45 deg (constant CMU wrist / toe
   calibration offsets, e.g. subject 26) are reset to bind for the clip; remaining frames past the limit (hand 85, toe 50,
   foot 72, neck 55, head 70, shoulder 40 deg) are slerped back onto it. Logged per clip in meta.qa.limitFix.
10. Hands above the floor (bake): the cartoon arm is long relative to the leg, so floor reaches (pick up, kneel, crouch) put
   the hand through the ground; the wrist is raised by arm IK (elbow bends more) to keep the hand >= 1.2 cm up
   (meta.qa.handFloorFrames).

## 4b. Library contents and validation (current build)
80 clips: locomotion 26 (walk loops normal/slow/fast/careful/brisk/relaxed/elderly/childish/happy/sad/shy/sneak, walking
turns 90 L/R sharp and smooth, starts x2, stops x3, turns in place 90/180 L/R, walk_hand_hold), idle 4, sit 6 (chair, stool,
floor), stand-up 3, kneel/crouch 3, bend/pick/place/squat 8, carry 6 (box walk loop, box idle, basket, heavy box, case walk
loop, pick-up-and-walk), hold baby 1, communication 14 (waves x3, point, shrug, talk x3, bow, curtsey, handshake, high five,
comfort, shelter child), emotion 6 (happy bounce, laugh, sad slump, scared, curious reach, sad seated), play 3 (peek-a-boo,
airplane, hopscotch). VALIDATION.md (mary.glb): 80/80 pass; planted-foot travel max 0.004 cm (retarget alone before the
cleanup: 0.1-10.9 cm, meta.qa.stanceTravelRetargetCm), knee min 1.1 deg (no hyperextension), knee off-hinge 0.3 deg, no NaN.
The same clips measured on joseph.glb (baked for Mary): 76/80, worst stance travel 1.7 cm (walk_turn_90_L, handshake,
idle_hands_on_hips, walk_turn_90_R): FootLock (worker B) must still run per character.
Gate exceptions (documented in validate.mjs): kneel/bend/sit/stand clips allow knee flexion to 170 deg and hip flexion to
150 deg (deep squat, seated lean), kneel clips allow foot 85 deg; Spine limit is 65 deg (pick-up from the floor).
Dropped after review (elbow flips / knee snap in the source when weight goes on the hands): crawl (111_03), get up from
lying (139_16), stand up from the floor (111_06 6-11 s); kneel_down is cut before the hands touch the floor.

## 5. Known limits
- **Adult data only.** Every CMU performer is an adult; "childish", "baby styled" clips are adults acting. Toddler / child
  locomotion is procedural (worker B). Recommended starting rules for a child of leg length L_c (in its own leg units, so the
  library numbers apply directly): keep stride length in L units about 10-20% SHORTER than the adult clip at the same band
  (children overstep less), and raise cadence by the Froude rule: at equal dimensionless speed v / sqrt(g L) the stride in L is
  the same, so cadence scales with sqrt(L_adult / L_child) (a 0.25 m-leg toddler vs a 0.9 m adult: x 1.9). Toddlers 1-2 y: add
  a wider base (feet apart + 30-50% of hip width), arms raised (high guard, upper arm 30-50 deg out), flat-foot contacts
  (no heel strike: use 1 from touch-down), larger lateral hips sway (dx x 1.5-2) and bob, shorter single support (double
  support 30-40% of the cycle instead of 20%). 3-6 y: near-adult pattern with cadence x 1.3-1.5 and stride 0.85 x adult (in L).
  Speed in L/s should come out about 1.0-1.6 L/s for a child's "normal".
- **Hands**: no finger motion; `HandIndex1`/`HandThumb1` are identity. Hand contacts are labelled from the source (low, still,
  reaching hands) or from the manifest; contact with real props needs arm IK at runtime.
- **Props were not in the CMU data**: box, basket, baby are imaginary in the performance; hand spacing matches the original prop
  size, not ours.
- **Proportions**: the retarget preserves the performer's limb directions; the cartoon's big head and short limbs make
  forward head pitch read stronger, so heads are levelled (see 4.8). Arms are not shortened: hands reach the same direction but
  a shorter distance, so hand-to-body contacts (clasped hands, hands on hips, holding) can open or interpenetrate slightly.
- **Robes**: legs and knees are animated under the robe; with the delivered glbs the robe follows Hips only (rig v3 by worker C).
- **Known artifacts** (seen on the contact sheets): sitting clips have no chair, the hips simply stop at seat height (0.6 L for
  chair, 0.85 L for the stool); sit_chair_down looks down hard at the chair; point_direction is a performer bending down to
  a smaller person; kneel_down ends in a low crouch rather than an upright kneel; walk_hand_hold, carry_basket_walk and
  handshake are not loops (no clean full stride); bone speed spikes up to 1500 deg/s are fast gestures (curtsey, wave) not
  flips; side views show many CMU performers with a slight forward head carriage even after levelling.
- 77_02 and 139_02 are the same file (identical bytes) in the raw download.

## 6. Licence and credit
CMU Graphics Lab Motion Capture Database (mocap.cs.cmu.edu), MotionBuilder-friendly BVH conversion by Bruce Hahne (cgspeed).
Free for commercial use in products; the data itself (raw or converted, including our retargeted clips) must not be resold or
given away as files. Credit line for video descriptions (also in `library.json.descriptionCredit`):
"Motion capture: some motion data from mocap.cs.cmu.edu (CMU Graphics Lab Motion Capture Database, funded by NSF EIA-0196217)."
Acknowledgement text requested by CMU: "The data used in this project was obtained from mocap.cs.cmu.edu. The database was
created with funding from NSF EIA-0196217."
