# Studio motion system (handoff)

The shared motion package is the foundation for every new project (user, 19 Dec 2026). Plan and root causes: `MOTION-UPGRADE-ROADMAP.md`.

## Use it in a new episode
```js
const motion = await loadMotion(MOTION_KEY);          // engine/motion/index.js; latest stable until delivered
const cast = new motion.MotionCast({ lib, ground, end, people: [
  { name: 'teo', profile: 'toddler', actor, start: [x, z, headingDeg], events: [{ walk: 1, to: [[x, z]] }] },
] }).bake();
cast.pose(t);   // bodies; then hands (motion.solveHands), looks (motion.Gaze), faces (motion.faceWeights) on top
```
- Every shot carries `setting.motionKey: '<project key>'`, so `finish.mjs` locks the version at delivery.
- The episode supplies set, actors, events, looks, expression keys and grip points. It never copies motion code.
- A character differs by age profile plus `overrides`, as data.
- A working example: `tools/motion/test-new-episode.mjs`.
- A stage still needs its one registration line in `SceneEngine.js`. No film uses the package yet.

## Versions
- `motion/stable.json` names the latest approved stable version (now `v1`). New episodes get it automatically.
- `motion/locks.json` pins delivered episodes, with fingerprints of the version's files, shared dependencies and clip library. `node tools/motion/lock.mjs --check`.
- The first delivered preview locks the episode (`preview.mjs`), so the 4K matches what was approved. `lock.mjs --relock <key>` moves a film to a newer version only when the user asks.
- A Motion Lab clip tries a candidate with `loadMotion(key, { version: 'v2' })`. v2 imports the frozen v1 modules it does not change; only changed modules are new files. Never edit the fingerprinted shared files (`human/*`, `Manger58Hands.js`, `Joy6Hands.js`) for new behaviour.
- Once any episode is locked, a change in behaviour goes into `v2/`, not into `v1/`.
- Delivered films before 19 Dec 2026 do not use the package and are unchanged.

## Capabilities (phase 0: same behaviour as ep 64 v2)
Timeline from events, route walking, turns, upper-body layers, seated pose, foot lock, age cadence and stride, weight transfer, counter-rotation, breathing, arm clearance, hand contacts, gaze, blinks, face, singing mouth.

## Movement profiles
| Profile | Source of walking values | Approved in Motion Lab |
|---|---|---|
| toddler | ep 64 v2 toddler | no |
| child | between the ep 64 v2 children | no |
| adult | ep 61 calm adult | no |
| elderly | library elderly walk as captured (provisional) | no |

The `mechanics` block (balance, posture, timing) is declared but **not applied yet**: task AM1.

## Checks (local, no LLM, advisory)
| Command | Does |
|---|---|
| `node tools/motion/parity.mjs` | package vs delivered ep 64 v2 code, every number (about 10 s) |
| `node tools/motion/test-new-episode.mjs` | a new episode works from the package alone |
| `node tools/motion/diag.mjs ep64v2 [--from --to]` | one row per character, defect and shot; known rows marked (about 20 s) |
| `node tools/motion/guard.mjs` | warns about copied motion code or changed locked files (also runs in `preview.mjs`) |

Nothing here blocks a preview or a final. Diagnostics detectors so far: feet, gaze, contacts, movement (v1-validation), ankle twist, stiff elbow. Swing shape, amplitude, beat, seat and pedal checks are added with their phases. Numbers are not yet matched against what is visible on screen.

## Known limitations and when they are handled
| Limitation | Handled in |
|---|---|
| Static elbows, marching swing, twisted ankles, start/stop sliding | Phase 1 (W1-W5) |
| Age mechanics for children and elderly (adult capture adapted, not merely scaled) | Phase 1, task AM1; then each capability |
| No real dance capture, no beat sync | Phase 2 |
| Mitten hands on the drawn cast (no finger bones) | Phase 3: decide on Blender before grip work starts |
| No twist bones; elbow, knee and shoulder skin bending | Phase 1 review (shin), Phase 4 (knees, hips): rig decision with Blender |
| Eye range about 3 mm | Phase 7 |
| Hugs need Mixamo clips or hand-keying | Phase 9 |
| No child or toddler mocap with a usable licence found | ongoing; state it on each child clip |
| `MotionCast` covers bodies; contacts, looks and faces are wired by the stage | Phases 3 and 7 fold them into the cast |

## References and licences
See roadmap section 4. Not verified first-hand. NumPy 2.4.6 installed 19 Dec 2026 (for the Phase 2 retarget). No motion data downloaded yet.

## Escalation
Sonnet implements. Opus only for architecture decisions and for a problem still open after two tries: send files, findings, attempts and one question.
