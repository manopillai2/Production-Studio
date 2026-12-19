# Human Motion QA (`tools/checks/motion-qa.mjs`)

Owner D of the Human Motion System (`ARCHITECTURE.md`). Written 16 Dec 2026. A permanent stage of every film: it poses every person of
the film at 30 Hz, headless in node (no browser, GPU, server, Blender or render), measures the motion against numeric thresholds
calibrated from each character's proportions and reference human values, and writes one record per defect. It never approves
animation quality: a PASS only says no measured value is over a critical or high threshold. A human visual review (checklist at the
end of every report and below) is always required.

## Use
```
node tools/checks/motion-qa.mjs <ep> [--json] [--shots a-b] [--stage v1|natural] [--adapter id] [--out dir]
```
- Output: `logs/motion-qa/episode-<ep>/report.md` (tables) and `report.json` (the gate reads it). `--shots` / `--out` write a PARTIAL report
  (`.../partial/`) that no gate accepts.
- Console: the critical/high rows, then `MOTION QA episode N: PASS|FAIL - c critical, h high, m medium, l low (...). Visual review still required.`
- Exit: 0 PASS (no critical, no high), 1 FAIL, 2 usage, 3 the film could not be posed (CANNOT-RUN report). A film whose stage has no
  adapter gets a SKIPPED report (exit 0; exit 1 if the film declares humanMotion).
- Runtime ep 58 (8667 frames, 2 people): about 15-20 s, ~300 MB RAM. Shot timing comes from the studio server when it is up (and then the
  report records the build and direction fingerprints the preview gate needs), else from `projects/<ep folder>/shots.json`.

## Wiring
- **Project config** `projects/<ep folder>/motion-qa.json`: `{ "episode": 58, "humanMotion": true, "adapter": "manger58", "stage": "auto" }`.
  `humanMotion: true` = the film uses the Human Motion System. A shot with `setting.humanMotion` or `setting.manger58Move: 'natural'`
  declares it too. Ep 58 is declared (first adopter).
- **check-all** (`tools/checks/check-all.mjs`): after the clipping gate, `motion-qa` runs alone (one heavy process at a time). It is BLOCKING
  for films that declare humanMotion and an always-on ADVISORY report for every other film (its failure does not fail check-all).
- **Preview gate** (`tools/render/preview.mjs`, same pattern as the clipping gate, `tools/checks/motion-qa/gate.mjs`): a DELIVERED preview
  (no `--draft`) of a film that declares humanMotion is refused (exit 7) unless `report.json` is complete (not partial), says PASS, and
  matches the served direction fingerprint (shots/timing/look/audio), the served app build, the motion sources (stage code, rigs, clip
  library, hashed by the adapter), the tool version and the config. Draft previews and legacy films are never gated.
- Backups of the two edited tools: `backups/preview.mjs.2026-12-16.bak`, `backups/check-all.mjs.2026-12-16.bak`.

## Files
| File | What |
|---|---|
| `tools/checks/motion-qa.mjs` | CLI: config, shots, adapter, 30 Hz posing, records, report, exit code |
| `tools/checks/motion-qa/thresholds.mjs` | every threshold, the ROM table and `calibrate(character)` (Froude/Alexander gait prediction) |
| `tools/checks/motion-qa/metrics.mjs` | the detectors: pure functions of the sampled numbers (no stage code) |
| `tools/checks/motion-qa/report.mjs` | merging into records, categories, root causes, corrections, markdown, visual checklist |
| `tools/checks/motion-qa/gate.mjs` | report location, project config, fingerprints, `motionQaGate()` |
| `tools/checks/motion-qa/adapters/` | `index.mjs` (registry) and `manger58.mjs` (ep 58 v1 + natural) |
| `tools/checks/motion-qa/shim.mjs`, `core.mjs` | node shims (as in ep 58 `check.mjs`), the 26 core bone names |

## Adding an adapter (any engine, any stage)
An adapter is a module in `tools/checks/motion-qa/adapters/` added to `ADAPTERS` in `index.mjs`:
```js
export const id = 'mystage';
export const matches = (shots) => shots.some((s) => s.setting?.mystage);      // shots = scene shots (server) or shots.json
export function sources(ROOT, stageKey) { return [/* absolute paths of every file that defines the motion: stage code, rigs (glb), clips */]; }
export async function open({ ROOT, shots, stage }) {                         // shots: [{ index, start, end, title, setting, raw }]
  // build the stage headless: `nodeStage(ROOT)` from ../shim.mjs gives { THREE, loadGlb, engine } (canvas stub, JSON imports)
  return {
    stage: 'name for the report', stageKey: 'v1',                            // stageKey is passed back to sources() by the gate
    duration,                                                                // seconds
    characters: [{ id, kind: 'human', height, leg, thigh, shin, arm, upperArm, foreArm, hipX, hipY, kneeY, ankleY, toeY,
                   footFwd, footLen, footW, hemY /* lowest garment hem at rest or null */, headHalf, eyes /* bool: eye data available */ }],
    sample(t) {                                                              // pose at song time t through the shot camera, read back
      return { cam: [x,y,z], shot: k, objects: [{ name, box: [min,max], m: matrixWorld.elements } | { name, aabb: [min,max] }],
        chars: { [id]: {
          root: [x,y,z], heading /* rad, 0 = faces +z */,
          joints: Float32Array(26*3)  /* world positions of CORE bones (core.mjs order) */,
          local:  Float32Array(26*4)  /* local quaternions */, world: Float32Array(26*4) /* world quaternion * inverse(bind world quaternion) */,
          ground: { Left: [yUnderHeel, yUnderToe], Right: [...] }, palms: { Left: [x,y,z], Right: [x,y,z] },
          contacts: [{ hand: 'Left', object, w /* 0..1 */, miss /* m palm to contact point */, hold /* bool: fully holding */ }],
          headFwd: [x,y,z], eye: [x,y,z] | null, headPoint: [x,y,z],
          gazeIntent: 'name' | null, gazeTarget: { name, p: [x,y,z], person: true } | null,   // declared look at a person (eye-contact check)
          loads: [{ p: [x,y,z], m /* fraction of body mass */ }],                              // a carried load for the centre of mass
          carry: { object, m: matrixWorld.elements, box: [min,max] } | null,                   // carried object (hands-under check)
          seat: { hipY } | null } } };                                                         // seated: expected hip height
    },
    lint() { return [/* optional extra records from authored data, e.g. gaze keys out of order */]; },
    rootCause(issue) { return /* stage-specific why, or null */; },
  };
}
```
Rules: the adapter must not change the stage (read only), must be deterministic (pose is a function of t), and must give the 26 core
bones even when the rig has more. A rig without eye data sets `eyes: false` (eye-lead is then not measured and the report says so).
The Manger58 adapter is the reference implementation (it handles v1 and, when `client/src/engine/human/Manger58Natural.js` exists and the
shots select `manger58Move: 'natural'` or `--stage natural`, the natural stage with the same `actors / holder / pos() / headPoint() / used /
bp / ground` API; for the natural stage the sources also hash `client/src/engine/human/**`, `storage/media/episode-58-cast/v3/*.glb` and
`tools/motion/library/**/*.json`).

## What is measured: the 25 items
Character units: `leg` = thigh + shin (hip joint to ankle), `arm` = upper arm + forearm, from the rest pose of each rig. Ep 58: Mary leg
39.8 cm / arm 49.8 cm / 1.50 m; Joseph leg 44.0 cm / arm 56.5 cm / 1.66 m (cartoon proportions: short legs, so everything gait-related is
scaled by leg length, never by height). "Standing" = root speed (7-frame mean) < 3 cm/s; "walking" > 12 cm/s for >= 1.5 s.

| # | Item | Measure | Threshold (severity) | Reference / source |
|---|---|---|---|---|
| 1 | Foot sliding | heel (ankle point) on the ground (< 5 mm): horizontal travel per stance; toe on the ground with the heel up: toe travel | stance travel > 5 mm medium, >= 1.5 cm high, >= 5 cm or peak >= 0.5 m/s critical; toe drag > 1 cm medium (>= 5 cm high) | user brief 5 mm/stance; foot-skate cleanup practice (Kovar et al. 2002) |
| 2 | Floating feet | a still foot (no speed > 3 cm/s within +-4 frames) 1-6 cm above the ground for >= 0.3 s | medium; both feet off = high | ep 58 `check.mjs` 1.2 cm band |
| 3 | Ground penetration | heel/toe point below the ground function | > 1 cm medium; >= 3 cm for >= 0.2 s high; >= 5 cm critical | clipping gate ground tolerance 2 cm |
| 4 | Weight distribution | COM (Winter segment masses + carried load) vs the support polygon of the feet within 3 cm of the ground, standing | outside > 2 cm for 0.3 s medium, > 5 cm high | Winter 2009 / Dempster 1955 segment fractions |
| 5 | Knee hyperextension / valgus | knee behind the hip-ankle line; frontal-plane knee angle when flexed > 10 deg | backward bend > 3 deg critical; valgus > 10 deg medium, > 20 high | Hewett et al. 2005 (dynamic valgus) |
| 6 | Elbow lock | elbow flexion <= 8 deg (v1 IK clamp 7.26) per frame; film share of standing frames | windows >= 0.2 s medium; film share > 0 medium, >= 10% high, >= 50% critical (gate 0%) | relaxed elbow 10-25 deg (ROOT-CAUSES 5) |
| 7 | Joint-angle limits | elbow, knee, wrist, ankle (dorsi/plantar), hip (flex/ext/abd/add), shoulder extension behind the chest plane, trunk (pelvis to chest: flex/ext/side/rot), neck (chest to head) | past the limit medium, >= 10 deg past high, >= 25 critical | AAOS normal ROM (Greene & Heckman 1994; Norkin & White); weight-bearing dorsiflexion 40 (Bennell et al. 1998) |
| 8 | Rigid shoulders | clavicle elevation (in the chest frame, from rest) when the arm is above 70 deg | < 0.15 x (arm elevation - 30) for 0.3 s medium | scapulohumeral rhythm 2:1 (Inman et al. 1944) |
| 9 | Unnatural arm swing | free hand fore-aft vs the opposite foot, per walk >= 2 s | corr < 0.3 medium; amplitude < 0.08 of the foot excursion medium, > 0.9 low | contralateral coupling (Meyns et al. 2013) |
| 10 | Robotic walking | per walk: cadence and step length from heel strikes vs the prediction `stride/leg = 2.3 Fr^0.3`, `Fr = v^2/(g leg)`; step/leg 0.55-0.8 at normal-walk Froude 0.1-0.4; cadence vs speed slope over all walks; pelvis yaw p-p; pelvis sway / step width; chest counter-rotation | cadence > 1.2x medium, > 1.35x high, < 0.7x medium; slope < 0.15 medium (human ~0.4); pelvis yaw < 3 deg medium; sway < 0.15 low; corr >= 0 low | Alexander 1984 (dynamic similarity); Perry & Burnfield 2010 (pelvic rotation 8-10 deg); Orendurff et al. 2004 |
| 11 | Static elbows | elbow range per walk (free arm) and per 10 s stand | < 4 deg walking medium; < 2 deg in 10 s standing low | gait elbow 10-20 deg |
| 12 | Object grip failures | palm to contact point while holding (adapter `hold`) | > 3 cm medium, > 6 high, > 10 critical | user brief <= 3 cm |
| 13 | Floating hands | palm 1-6 cm from a prop (baby, lantern; manger < 3 cm) with no contact and palm speed < 0.15 m/s | >= 0.5 s medium | user brief |
| 14 | Motion discontinuities | per core bone, orientation in the character frame, change per 30 Hz frame; speed spikes vs the local median | > 25 deg/frame high, >= 45 critical (except across a cut with a body jump); spike > 3x median + 150 deg/s with >= 8 deg medium | user brief 25 deg |
| 15 | Sudden acceleration | root horizontal acceleration (3-frame differences) | > 2 m/s^2 medium, > 4 high | gait initiation ~1-1.5 m/s^2 (Jian et al. 1993) |
| 16 | Head rotation rate | head world angular speed outside cuts | > 300 deg/s high, >= 600 critical | user brief; head peak velocity in gaze shifts (Zangemeister & Stark 1982) |
| 17 | Eye-before-head lead | per gaze shift (head > 40 deg/s, >= 15 deg): time the eyes vs the head reach 10% of their own turn | lead < 33 ms (one frame) medium | eye leads head 20-100 ms (Freedman 2008) |
| 18 | Repetitive / frozen idle | standing windows >= 12 s: mean autocorrelation of hand/head channels at lags 1-8 s; frozen: hips, head, hands < 1 cm/s | autocorr > 0.8 medium; frozen >= 3 s low | user brief (< 8 s repeat) |
| 19 | Unnecessary gestures | free-hand bursts > 0.3 m/s relative to the chest while not walking; rate per 30 s; two people starting within 150 ms with corr > 0.8 | > 12/min low; unison medium | studio heuristic (lullaby films); `motion.mjs` "moving as copies" |
| 20 | Incorrect sitting / carrying | hands under a carried baby (below its mid-height, inside its box); cradling elbow; hips vs seat height | < 2 hands under high; elbow < 45 deg medium; hips off the seat > 3 cm high | cradle elbow 60-110 deg (studio rule) |
| 21 | Missing eye contact / lens looks | look direction (eyes, else head) vs a declared person target; vs the lens | > 15 deg for 0.5 s medium; within 5 deg of the lens for 1 s, not asked for, medium | cone of direct gaze (Gamer & Hecht 2007), widened for shape-key eyes |
| 22 | Character collisions | read from `logs/clipping/episode-N/report.json` (person/person and self findings) | visible, not waived: high (the clipping gate owns them) | `docs/standards/CLIPPING-GATE.md` |
| 23 | Balance / posture | trunk lean (hips to chest) vs hips-back/chest-forward ratio over the mid-feet point, standing | lean > 12 deg with ratio < 0.1 medium | hip strategy |
| 24 | Legs hidden by garments | rest-pose hem vs knee and ankle (rig) | hem at or below the ankle critical; between ankle and knee MEDIUM (changed 16 Dec 2026: long robes are the intended design and the brief asks that they move with the legs; visual review must confirm the shin and foot read in a side walk) | ROOT-CAUSES 3.12 |
| 25 | Authored-data lint (adapter) | e.g. gaze keys out of time order (head snaps) | high | ROOT-CAUSES 3.7 |

Not measurable by numbers (listed in every report; covered by the visual checklist): acting intention and emotion (is it the right gesture
for the line), quality of anticipation / follow-through / overlapping action (only their symptoms: accelerations, pops, eye lead),
cloth and hair secondary motion, whether a still or repeated moment is an intended tableau. Partly measurable: eye contact (needs declared
intent: only gaze keys naming a person, plus unrequested lens looks), unnecessary gestures (density and unison are proxies, not meaning),
character collisions (owned by the clipping gate, cross-referenced).

## Severity rules
- **critical**: physically impossible or a large defect visible at any size: a joint >= 25 deg past its range, a knee bending backward, a
  pose pop >= 45 deg in one frame, a planted foot sliding >= 5 cm (or at >= 0.5 m/s), a head turning >= 600 deg/s, ground penetration >= 5
  cm, a grip miss >= 10 cm, legs fully hidden, elbows locked in >= 50% of standing frames.
- **high**: clearly visible and breaks the human read: slide 1.5-5 cm, pop 25-45 deg, head 300-600 deg/s, cadence > 1.35x the leg-length
  prediction, grip miss 6-10 cm, COM > 5 cm outside the feet, both feet floating, hands not under a carried baby, knees hidden, elbows
  locked in >= 10% of standing frames, acceleration > 4 m/s^2, visible collisions, out-of-order gaze keys.
- **medium**: noticeable to a trained eye or in close shots; must be looked at in the visual review. **low**: information.
- Records: raw events are merged per character, issue and shot when less than 0.5 s apart (worst value kept, "worst of N"); planted-foot
  slides stay one record per stance. Sorted by severity then time. Exit code non-zero while any critical or high remains.

## Calibration (16 Dec 2026, ep 58 delivered v1, `Manger58 v1`, 8667 frames)
Changes made while calibrating (each removed a false positive found by looking at the measured frames, none hides a real defect):

| Threshold | First try | Final | Why |
|---|---|---|---|
| Stance definition | heel or toe < 5 mm | heel (ankle point) < 5 mm; toe-on-ground with heel up measured separately as toe drag (> 1 cm) | v1 pitches the foot 20 deg toe-down at swing start: the toe touched the ground and every walking step read as a 3-5 cm "slide" although mid-walk planted feet move 0.000 m/s (ROOT-CAUSES 3.2) |
| Ankle dorsiflexion limit | 20 deg (AAOS active, non-weight-bearing) | 40 deg (weight-bearing lunge norm) | standing/crouching on a flat foot loads the ankle; v1 peaks 32-36 deg, inside the human weight-bearing range |
| Shoulder extension | sagittal angle of the arm | angle of the upper arm behind the chest's frontal plane | an arm abducted to the side with the chest turned read as "87 deg extension" |
| Ground penetration high | >= 2.5 cm | >= 3 cm lasting >= 0.2 s (critical >= 5 cm at any length) | push-off toe dips of 2-4 frames (feet under the robes; clipping gate: hidden) were 35 high rows |
| Support polygon | feet < 1 cm from the ground | feet < 3 cm | a foot hovering 1.8 cm made the COM "outside" one foot for 16 s: the hover is reported once as floating-feet |
| Eye lead | onset when speed > 40 deg/s | time to 10% of each part's own turn | the eyes turn further than the head (the head does 80% of the look), so a speed threshold always fired first for the eyes |
| Pose pop | local bone quaternion | orientation in the character frame | the leg IK re-aims the shin with a twist the foot's `level()` undoes: local jumps that do not show |
| Pop records | one per bone | one per character, shot and kind (bones listed) | 700+ rows for one cause |

Result on the delivered v1: **FAIL, 97 critical, 129 high, 451 medium, 31 low (708 records)**, mary 53/60/217/9, joseph 44/69/233/22.

| Category | crit | high | med | low | v1 evidence (matches the audit) |
|---|---|---|---|---|---|
| Motion discontinuities | 41 | 48 | 140 | 0 | arm/hand flips at the baby lay/lift (Mary 117 deg in one frame at 150.8 s), foot yaw snaps 45-55 deg at turn ends, chest/arms 26-30 deg pops at the same seconds as the head snaps (56.1, 108.3, 111.0, 219.0, 239.7, 275.8 s; likely the chest-yaw cut-off `abs(off) < 2.3` in `body()`) |
| Foot sliding | 37 | 44 | 66 | 0 | planted-foot slides at every walk start/stop: Mary 45 stances (35 with a peak > 5 cm/s), Joseph 41 (38); all within 1 s of a walk start or stop (audit: 25 / 27 episodes) |
| Head rotation rate | 14 | 8 | 0 | 0 | peaks Mary 894 deg/s at 108.1 s, Joseph 1127 deg/s at 36.0 s; times 25.0, 72.5, 108.1, 110.8, 219.0, 239.7, 275.8 (Mary) and 6.3, 36.0, 56.1, 71.2, 73.6, 103.1, 111.6 (Joseph) = the audit's list; plus the out-of-order key [33.3 'star'] |
| Object grip failures | 2 | 3 | 26 | 0 | Joseph's palm 24 cm off the lantern at the hook (25.5 s), Mary's tuck 16 cm (231.5 s), baby grip 6.5 cm (191-202 s) |
| Elbow lock | 2 | 0 | 37 | 0 | an elbow <= 8 deg in 73% (Mary) / 100% (Joseph) of standing frames; BOTH elbows 62% / 89% (audit: 62% / 89%) |
| Legs hidden by garments | 1 | 1 | 0 | 0 | Mary hem 5.5 cm < ankle 6.7 (100% of the leg covered); Joseph hem 15.2 < knee 27.8 |
| Robotic walking | 0 | 16 | 6 | 0 | Mary 2.9-3.8 steps/s vs 2.0-2.7 predicted (9.7-14 cm steps, 0.24-0.36 leg); cadence-speed slope -0.01 / -0.11 (constant cadence) |
| Weight distribution | 0 | 4 | 1 | 0 | Joseph COM 5-10 cm outside the feet at stops (133.7, 168.0, 200.5, 208.7 s) |
| Floating feet | 0 | 3 | 11 | 0 | Joseph's right foot 1.8 cm above the straw patch for 15.7 s (54.7-70.4 s); both feet off 0.3-0.4 s in start/stop blends |
| Ground penetration | 0 | 1 | 45 | 0 | push-off toe dips 1-4 cm (hidden by robes; the clipping gate finds the same, hidden) |
| Sudden acceleration | 0 | 1 | 0 | 0 | Mary 7.6 m/s^2 at 149.2 s (a short walk eased at both ends) |
| Eye-before-head lead | 0 | 0 | 72 | 0 | eyes lead in 8 of 53 (Mary) and 1 of 45 (Joseph) gaze shifts (audit: eyes and head on one ramp) |
| Rigid shoulders | 0 | 0 | 23 | 0 | clavicle -0.7..+0.6 deg with the arm raised 75-144 deg |
| Static elbows | 0 | 0 | 18 | 7 | Joseph's free elbow 0.0 deg range over 9.6-13.2 s walks; 7.3 deg held 10-52 s standing |
| Others | | | | | arm swing 1 med + 15 low (Joseph's swing 1.5-2.9x his tiny steps), gestures 1 + 9 low (one unison gesture at 141.4 s), eye contact 2 (the person looks cannot turn: targets behind), carrying 1 (Mary's elbow 12 deg cradling), balance 1; repetitive idle 0, floating hands 0, joint limits 0 (peaks: Mary wrist 78, neck rotation 54, trunk rotation 31) |

Character collisions: the ep 58 clipping report is PASS (0 visible; 13 hidden, 2 of them person/self) and is quoted in the report.

## Visual review checklist (the lead answers each, with the timestamp of the worst moment)
1. Walking, full body from the FRONT: feet plant and roll heel-to-toe, step length right for the legs, hips shift onto the stance foot, arms swing opposite to the legs?
2. Walking, full body from the SIDE: knee bend in swing, heel strike, push-off, head steady, a lean into a start and a settle after a stop?
3. Starts, stops and turns: a step begins and ends each walk (no gliding, no spin on the spot)?
4. Sitting down / standing up (or the film's stand-in): hips back and down over the feet, hands to the seat or knees, weight forward to rise?
5. Carrying the baby: both hands under him, elbows bent and close, baby against the chest, body leaning back a little?
6. Laying down and lifting: knees bend and hips go back (not a bow with straight arms), the body lowers the baby, the hands slide out cleanly?
7. Standing idle: weight shifts, breathing, small hand and head changes, nothing that loops or freezes?
8. Arms at rest: elbows a little bent, hands near the body, no splayed straight arms, no mirrored pose between two people?
9. Gaze: eyes first, head next, chest last; people look at each other in shared moments; no accidental lens looks?
10. Contacts: hands touch what they hold, nothing hovers beside an object?
11. Clothes: knees and legs readable under robes in walks and bends?
12. Overall: from a normal viewing distance, does each person read as a living person? Name the 3 worst moments.
The words "animation-quality approved" are never printed by the tool; only the lead may write them, after this review.
