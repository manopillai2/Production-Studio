# Human Motion System: architecture and build contract (16 Dec 2026)

Decision record after `ROOT-CAUSES.md` (why the motion reads as robotic) and `MOTION-SOURCES.md` (what we may use).
User brief: a permanent engine upgrade so every human character in current and future films moves like a living person,
starting with ep 58 "Away in a Manger". Rules that stay: engine changes are opt-in per shot (CLAUDE.md rule 4, delivered films
render the same), pose is a pure function of song time (the renderer, `check.mjs` and the clipping gate all call it), no 4K,
no purchases, no uploads of our assets to external services, backups before major changes.

## Decisions
1. **Source of motion: real mocap, retargeted.** CMU Mocap (MotionBuilder-friendly BVH, free for commercial use, no resale of
   the data) is the base: already downloaded, `tools/motion/raw/cmu/` (118 clips, INDEX.md). Credit line goes in the video
   description. Optional later: ACCAD (CC BY 3.0), 100STYLE (CC BY 4.0), Quaternius CC0, and Mixamo clips the user downloads
   with the default Y Bot (steps in MOTION-SOURCES.md). No AI text-to-motion model is used: every candidate is trained on
   AMASS/HumanML3D (non-commercial); the licence risk is not ours to take. Video-to-motion: MediaPipe Pose only, later.
2. **Hybrid, not mocap alone.** Mocap clips give the body (gait, weight, sits, bends, idles). On top: foot-lock IK, balance
   (COM over the support foot), gaze (eyes before head before chest), limit-aware arm IK for contacts (baby, hay, lantern),
   emotion layers, baked secondary motion for robes/veil/hair. Procedural code fills what mocap cannot (carrying a baby,
   a toddler, the manger).
3. **Opt-in.** A shot selects the new system with `setting.humanMotion: 'natural'` (generic, new films) and ep 58 v2 with
   `setting.manger58Move: 'natural'` (adapter). Old paths are untouched, so delivered films render byte-identical.
4. **Stateless.** Anything with memory (planner, balance, springs, cloth) is baked at `create()` into time tables; `pose(t)`
   only reads tables and clips.

## Layout (who owns what; no file has two owners)
```
tools/motion/                      OWNER A (library pipeline, Blender + node)
  raw/cmu/                         downloaded BVH (done; never pushed: gitignore, no resale)
  scripts/                         retarget_bvh.py (Blender), bake_clip.mjs, contacts.mjs, build_library.mjs
  library/clips/<id>.json          baked clips (format below)   library/library.json  (index + metadata)
  FORMAT.md                        the format below, kept in sync
client/src/engine/human/           OWNER B (runtime)
  Clip.js MotionLib.js             load library, sample + loop + slerp, root motion, mirror
  Planner.js                       route -> footsteps -> clip choice (walk/start/stop/turn/pivot), cadence from leg length
  Balance.js FootLock.js Limits.js pelvis/COM, planted-foot IK lock with heel/toe roll, joint limits (elbow 10-150 deg, knee, shoulder)
  Gaze.js Idle.js Emotion.js       eyes-first attention, breathing/weight shifts/blinks/habits, whole-body emotion layers
  Secondary.js                     baked damped springs (robe hem, veil, hair, sash, lantern) from root/chest/head accelerations
  Director.js                      intent -> action timeline (phase 2 of B)
  HumanStage.js                    base class for a natural stage; Manger58Natural.js is the first adopter
chars/ rig v3 + cast v3            OWNER C (never overwrite delivered glbs: write storage/media/episode-58-cast/v3/*)
tools/checks/motion-qa.mjs         OWNER D (numeric QA + report; wired into check-all.mjs and the preview gate for natural films)
docs/animation/                    ARCHITECTURE (this) ROOT-CAUSES MOTION-SOURCES USAGE QA LIMITS (D writes QA.md; B USAGE.md)
```

## Clip format (`tools/motion/library/clips/<id>.json`, fps 30)
Rig = the studio rig's 26 core bones in this fixed order (Mixamo-style names, same as `mary.glb`/`joseph.glb`):
`Hips, Spine, Spine1, Spine2, Neck, Head, LeftShoulder, RightShoulder, LeftArm, RightArm, LeftForeArm, RightForeArm, LeftHand,
RightHand, LeftHandIndex1, RightHandIndex1, LeftHandThumb1, RightHandThumb1, LeftUpLeg, RightUpLeg, LeftLeg, RightLeg, LeftFoot,
RightFoot, LeftToeBase, RightToeBase`. Rig v3 adds bones (fingers, twist, robe); clips never need them (procedural).
```
{ "id", "fps":30, "frames":N, "duration":s, "bones":[26 names],
  "q":  flat number array, length frames*26*4; q[f*104+b*4+k] = x,y,z,w of the DELTA from the bind pose in the bone's own
        local frame, so the engine sets  bone.quaternion = bindQuaternion * delta   (same for every character built by
        build_cartoon.py, whatever its proportions: bind orientations are identical)
  "hips":[ [dx,dy,dz] per frame ]   Hips translation relative to the bind hips, in LEG-LENGTH UNITS (hip height at bind = 1.0 leg);
        dy = vertical (bob, crouch, sit), dx/dz = lateral/forward sway relative to the root path (in place)
  "root":[ [x,z,yawDeg] per frame ] cumulative ground travel of the pelvis projection and heading, leg-length units (clip-local
        origin 0,0,0 facing +z); the engine multiplies by the character's leg length (root motion extraction)
  "contacts":[ [lf,rf] per frame ]  1 planted heel/foot on ground, 0 swing; 0.5 = heel-or-toe roll; used by FootLock
  "meta": { "source":"CMU 02_01", "license":"CMU free for commercial use, no resale", "category":"locomotion|idle|sit|stand|kneel|
        bend|reach|carry|baby|object|communication|emotion|dance|play|household", "tags":[...], "loop":bool,
        "age":"adult|child|any", "speed": legLengths/s (travel / duration), "strideLen":leg-lengths, "cadence":steps/s,
        "rootDisplacement":[x,z,yawDeg], "footContactFrames":{"lf":[[a,b],..],"rf":[[a,b],..]},
        "handContactFrames":{"l":[[a,b]],"r":[[a,b]]}|null, "entryPose":"<pose id>", "exitPose":"<pose id>", "emotion":"neutral|...",
        "targets":["chair","manger",...], "intendedSpeedBand":"slow|normal|fast|careful" } }
```
`library.json` = `{ "version":1, "clips":[ {id, file, meta-without-arrays} ] }` plus the license/credit text to print in descriptions.

## Phases and acceptance (each ends with numbers, not opinions)
- **P1 (done):** root causes, sources, 118 clips downloaded.
- **P2 library (A):** >= 45 retargeted clips (walk slow/normal/fast/careful, starts, stops, turns 90/180 in place and walking, sit on chair
  and floor and stand, kneel, squat, bend/pick up/place, carry (box/basket), idles, gestures, wave, point, hand-hold, handshake).
  Acceptance: planted-foot travel < 1.5 cm per stance after retarget (before FootLock), knees bend forward only, no joint
  past limits, stills of 8 poses viewed, license + credit in `library.json`.
- **P2 runtime (B):** natural stage for Mary and Joseph (ep 58) with: planner-driven gait, foot lock (planted foot 0 m/s),
  balance, eye-first gaze, idle habits, breathing, emotion layers, carry/lay/lift with both arms and spine/knee flexion, robes
  with baked secondary motion, joint limits. Acceptance: `check.mjs` + `motion-qa.mjs` clean on the stage; `check-clipping` PASS.
- **P2 rig v3 (C):** fingers (3 joints x 5), upper-arm/forearm twist, Spine1 skinned, robe panel + veil + hair bones, hem raised to
  show the lower leg and walk. Acceptance: validates (bone names, weights sum 1, max 4 influences, no single-influence rigid robe),
  the identity (face, colours, proportions) is unchanged in front/side stills, old glbs untouched.
- **P2 QA (D):** `motion-qa.mjs <ep>`: the 25-item list of the user brief as numeric gates where measurable (foot sliding,
  floating, penetration, weight, knee/elbow limits, joint speed and acceleration, transition pops, head turn rate, repetitive
  idle, hands off contacts, balance), report per defect with shot, timestamp, character, description, severity, root cause,
  recommended correction, auto-correction status; exit code != 0 on any critical/high; visual review still required.
- **P3:** Director (intent -> timeline), movement test preview (12 scenes, before/after, low-res), ep 58 v2 (`preview.mjs 58
  --feedback "<the user's words>"`), documentation (USAGE, LIMITS), learnings and standards updates, dashboard.
