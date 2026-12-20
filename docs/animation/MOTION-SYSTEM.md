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
- `motion/stable.json` names the latest approved stable version: **v1**. New episodes get it automatically.
- **v2 is a candidate** (all capabilities below), not approved. It becomes stable only when the user approves the consolidated Motion Lab video: change `stable.json` to `v2`, nothing else.
- A lock (`motion/locks.json`) has a state: `preview` (each delivered preview refreshes the file fingerprints, so corrections are allowed), `approved` (set by `approve.mjs`; a 4K render is refused if the motion files changed since), `delivered` (set by `finish.mjs`; never moves). `lock.mjs --relock <key>` changes version only when the user asks.
- v2 reuses v1 code, so a v2 lock fingerprints both. Once an episode is locked on a version, behaviour changes go into a new version. Never edit the fingerprinted shared files (`human/*`, `Manger58Hands.js`, `Joy6Hands.js`) for new behaviour.
- The approve and finish hooks have not yet run in a real episode render.

## Capabilities in v2 (candidate; numbers checked, look not approved)
"Captured" = mocap clip. "Mixed" = captured trunk or arms with built layers. "Hand-built" = procedural.
| Area | Code | Lab scenes | Source |
|---|---|---|---|
| Walking by age | `v2/Lab.js`, `v2/Legs.js` | `lab/scenes/walk.js` | captured |
| Dance, run, jump | `v2/skills/dance.js`, `jump.js` | `dance-run-jump.js` | mostly mixed; run, jump, side-step captured |
| Hold, carry, eat, drink, hand-over, throw, push, pull | `skills/contact.js`, `props.js` | `objects.js` | mixed |
| Sit, stand, bend, kneel, stairs, hug, hand-holding | `skills/posture.js` | `posture.js` | mixed; stairs hand-built |
| Cycling, swing, slide, seesaw | `skills/rides.js` | `rides.js` | hand-built |
| Ten emotions, toys, petting | `skills/emotion.js`, `emotions.json` | `emotions.js` | mostly mixed |

Skills are exported from the package (`motion.contact`, `motion.props`, `motion.posture`, `motion.dance`, `motion.jump`, `motion.rides`, `motion.emotion`). Each scene file is the usage example.

## Movement profiles
`v2/profiles/{toddler,child,adult,elderly}.json`: gait timing, leg clearance and turn-out limit, elbow swing, trunk posture, sway, start and stop. None is approved yet.

## Checks (local, no LLM, advisory)
| Command | Does |
|---|---|
| `node tools/motion/scene-check.mjs [area]` | numeric checks for every Lab scene (contacts, ankle limits, repeatability) |
| `node tools/motion/walk-metrics.mjs` | v1 vs v2 walking numbers |
| `node tools/motion/lab-all.mjs [--reuse]` | the whole Motion Lab video, 1280x720, three views |
| `node tools/motion/parity.mjs` | v1 vs delivered ep 64 v2 code |
| `node tools/motion/test-new-episode.mjs` | a new episode works from the package alone |
| `node tools/motion/guard.mjs` | warns about copied motion code or changed locked files |

Numbers do not prove the movement looks natural. Only the user's viewing does.

## Known limitations
Walking
- Elderly elbow swing is small (about 14 deg over the clip). **Open defect (found 19 Dec, after delivery): v2 walking can put a toe under the floor (6 cm on a child test) and slides the toe about 0.5 to 0.6 cm per frame there (v1: 0.02). The "near zero slide" in the first report used the lock's own stance windows and missed it.** Fix before approving v2 walking.

Dance, run, jump
- At other tempos the twirl misses the beat by about 5 frames (100, 132 BPM), side-step by 2.5 frames (132), and wiggle needs a rate outside +-15 %. Verified beat timing is at 120 BPM.
- No real dance capture: Mixamo needs the user's account to download.
- Not done: elderly run and jump, toddler run, adult jump.
- The core foot lock slides feet on full-body acts; dance and jump correct it with `jump.lockFeet`. Other stages using full-body clips need the same call (not yet in the core).

Objects and posture
- Mitten hands: one curl bone, no separate fingers. `flat` grip untested.
- No chewing or mouth opening, no one-handed overarm throw, no turning while carrying. The toddler lifts from a stool, not the floor.
- No toddler sit; no elderly or toddler bend or kneel. No trunk-against-thigh or arm-against-body check.
- Hug collision uses capsule shapes; the adult's hand is 3.9 cm from its target.

Rides
- Garments are not checked and do not drape: a tunic may pass through a seat. No slide stand-off, mounting or dismounting; no adult or elderly riders.

Emotions
- Eight of ten are hand-built over a captured idle. Fear and calmness are subtle. The adult model has no eye-look or eye-droop shapes. No toddler or elderly emotion scenes.

Rig
- No finger or twist bones (needs Blender rig work). No child or toddler mocap with a usable licence found.

## References and licences
See roadmap section 4. Not verified first-hand. NumPy 2.4.6 installed 19 Dec 2026 (for the Phase 2 retarget). No motion data downloaded yet.

## Escalation
Sonnet implements. Opus only for architecture decisions and for a problem still open after two tries: send files, findings, attempts and one question.
