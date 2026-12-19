# V1 validation (tools/checks/v1-validation)

Automatic checks of a draft film before a preview is delivered: **natural movement, foot sliding, clipping, object attachment,
eye tracking, animal behaviour, facial expressions, physical contact**. Added in the ep 61 v2 pass (17 Dec 2026, user feedback item 8).
Every check gives PASS / WARN / FAIL with numbers, time-stamped offending ranges (`m:ss.s-m:ss.s`) and a one-line machine summary.
The checks measure the skeleton and the scene data; they do not replace the watched 12 fps strip review (rule MOVE-08 / QA.md).

```
node tools/checks/v1-validation.mjs <ep> [--fps 24] [--from s] [--to s] [--only movement,faces] [--runtime node|page] [--json] [--out dir] [--dump frames.json]
node tools/checks/v1-validation/test/synthetic.test.mjs        # unit tests on synthetic frames (no stage, no server)
```

Before/after: `--stage-root <dir> --shots <shots.json> --out <dir>` poses the stage code of another tree (for example a backup of
the engine files with `client/node_modules`, `storage/media` and the motion library linked in). Such a report is always partial and
never counts as evidence. Ep 61's v1 baseline: `logs/v1-validation/episode-61/baseline-v1-start/`.

Output: `logs/v1-validation/episode-<ep>/report.json`, `report.md`, `summary.json` (a partial run, `--from/--to/--only`, writes to
`partial/` and never counts as evidence). Exit 0 = PASS/WARN, 1 = FAIL, 3 = cannot run. Shots come from the server when one answers
(`STUDIO_URL`, default 5175, 3 s timeout) and from `projects/<ep>/shots.json` otherwise. The runner never starts a server.

## Where it hooks in

| Place | What it does |
|---|---|
| `tools/checks/check-all.mjs` | runs `v1-validation.mjs <ep>` alone after motion QA; blocking only when the report says `required` |
| `tools/learnings/lib.mjs` `gate()` (preview rounds; used by `preview.mjs` and `learnings/gate.mjs`) | a delivered preview needs a **current** report (tool, stage sources and shots unchanged since it ran); a mandatory film must also be PASS/WARN |
| `tools/checks/release-gate.mjs` | same evidence + the served direction fingerprint; mandatory films must PASS/WARN |

**Mandatory vs advisory.** Mandatory for every episode >= 62 and for any film that declares `"v1Validation": true` (in
`projects/<ep>/v1-validation.json`, `motion-qa.json`, or a shot `setting`). A new film can opt out only with
`{"v1Validation": false, "reason": "<at least 12 characters>"}`. Older films are advisory: the report is written and shown but does not
block; if a validation adapter can pose the film (today: ep 61) the preview gate still asks for a current report as evidence that it
was run. Films no adapter can pose (legacy stages) are `SKIPPED` and nothing is required (existing films are not broken).

## Adapters (how a film is posed)

An adapter turns a stage into frames. `adapters/index.mjs` picks one from the shots (`matches(shots)`).

* `manger61.mjs`: Manger61Stage (Motion Lab cast) in plain node via `motion-qa/shim.mjs` (same loader as motion QA and the ep 61
  check.mjs). Opens in ~6 s, ~8 ms a frame: a 4:49 film at 24 fps takes about 1.5 min. Its `sources()` list is fingerprinted.
* `page.mjs` (`--runtime page`): any stage through the clipping gate's headless page (`clipping/browser.mjs` openEngine, render
  switched off, `renderAt(t)`), the same `lab-sampler.mjs` injected into the page. **Written, not run in this pass** (no servers);
  mandatory films with no node adapter use it.
* `lab-sampler.mjs`: one self-contained function that reads a posed Lab stage (people, objects, animals, baby). Self-contained so the
  page runtime can inject it with `toString()`.

To add an adapter: export `id`, `matches(shots)`, `sources(ROOT)`, `async open({ ROOT, ep, shots })` returning
`{ stage, duration, meta, sample(t) | sampleMany(times), geometry(), close() }`, and list it in `adapters/index.mjs`.

### Frame format (what every check reads)

`{ t, shot, cam, people: { id: { root, heading, j: { Hips, Spine2, Neck, Head, Left/Right UpLeg, Leg, Foot, ToeBase, Arm, ForeArm, Hand },
g: { Left: [heelGround, toeGround], Right }, pelvisYaw, chestYaw, pelvisList, head: { p, fwd }, eye, eyeYaw, eyePitch,
gaze: { name, p, w }, face: { blink, mouth, jaw, smile, brow, wide, squint }, palms: { Left, Right }, holds: [{ hand, object, w, miss }] } },
objects: { id: { kind, p, m, box | aabb, bottom, support, heldBy: { who, hand, mode } } },
animals: { id: { species, root, heading, feet, footH, head, headYaw, headPitch, breath, eyes, ears, tail, posture, asleep } } }`

`meta`: people (kind, height, leg, ankle/toe rest heights, playRate, walks with clip age), animals, singers, vocal envelope
(60 Hz), yawns, declared touch kinds, cuts, clipping report, object geometry (local box + up to 4000 surface points).

## The checks, what they measure, thresholds and sources

Severity: critical > high > medium > low. FAIL = any high or critical; WARN = medium only. All numbers live in `thresholds.mjs`
("ref" = published value; "studio" = our calibration, stated as such).

### 1. Natural movement (`movement.mjs`)
Walks = root speed > 0.15 m/s for >= 1 s.
| Issue | Measures | Threshold | Source |
|---|---|---|---|
| stride-vs-leg | step length vs the Froude prediction `1.15 * leg * Fr^0.3` (Fr = v^2/(g*leg)) | ratio 0.75-1.33 (high outside 0.6-1.6) | ref: Alexander 1984 dynamic similarity |
| cadence-for-age | steps/s | adult 1.4-2.2, child 1.8-2.9, toddler 2.2-3.4 | ref: Perry & Burnfield 2010; Sutherland 1980 |
| speed-scaled-capture | captured walk played faster/slower than captured (`playRate`), or step length constant across walk speeds | abs(rate - 1) > 0.10 (high > 0.25); CV < 0.04 at >= 1.3x speed range | studio; ref Grieve & Gear 1966 (step ~ v^0.5) |
| age-of-capture | an adult capture driving a child or toddler | any | user item 1 |
| stretched-stride | route length / captured distance | abs(k - 1) > 0.10 (high > 0.25) | studio |
| pelvis-rotation / pelvis-obliquity | p-p pelvic yaw / list while walking | >= 4 deg / >= 2 deg | ref: Perry ~8-10 deg / ~8 deg |
| no-vertical-bob | hip vertical p-p / leg | >= 1.5% | ref: ~5%, Gard & Childress 1997 |
| weight-transfer | lateral pelvis over the stance foot (corr) and sway / step width | corr >= 0.3, sway >= 0.15 | ref: gait kinematics; studio numbers |
| stiff-knee | peak swing knee flexion | >= 45 deg (high < 30) | ref: ~60 deg, Kadaba 1990 |
| turn-rate | root heading speed for >= 0.2 s | <= 120 deg/s (high > 200) | ref: Hase & Stein 1999; studio planner 95 deg/s |
| crouch-knees / crouch-drop / crouch-coordination | a hip drop > 20% of the leg needs >= 50 deg knee flexion, >= 0.4 s descent, hip height and knee angle correlated >= 0.7 | | studio; user item 1 (Joseph 1:23) |
| repetitive-idle | standing motion autocorrelation at 1-6 s lags | < 0.85 over 10 s | studio (motion-qa 0.8) |
| unison / lockstep | two people's limb speeds correlated >= 0.9 over 3 s; foot strikes within 2 frames for 6 strikes | | studio (motion.mjs 0.92) |

### 2. Foot sliding (`foot-sliding.mjs`)
A foot is planted when its heel or toe point is within 2 cm of the floor (calibrated rest heights) and it is not swinging (a low foot
moving > 0.35 m/s and faster than 1.3x the hips is a swing that skims the floor, reported `skims-floor`, low).
| Issue | Measures | Threshold |
|---|---|---|
| foot-slide | largest drift of the planted heel/toe from where it planted, per stance (the smaller of heel and toe, so rolling over the toe is not a slide) | <= 1.0 cm (high >= 1.5, critical >= 5) - studio gate 1.5 cm, user ideal 5 mm |
| foot-slip | one-frame jump of a planted point | <= 1.2 cm per 24-fps frame |
| foot-spin | yaw of a flat planted foot (heel and toe down) | <= 10 deg (high > 20); pivots happen on the ball, heel up |
| skating-ratio | share of planted frames moving > 0.5 cm/frame | <= 2% |
Animal paws and hooves are tracked the same way (not while lying).

### 3. Clipping (`clipping.mjs`) - the existing gate is kept
Reads `logs/clipping/episode-<ep>/report.json` (the clipping gate stays the authority and is not re-run here): visible -> high,
confirmed -> medium, hidden -> low; a missing, stale or partial report is high. Adds a skeleton check: a foot or paw below the floor
by > 1.5 cm (high > 3 cm) for >= 2 frames.

### 4. Object attachment (`attachment.mjs`)
| Issue | Measures | Threshold |
|---|---|---|
| grip-gap | palm surface to the held object's surface (point cloud) | <= 1.5 cm (high > 3, critical > 6) - user: <= 3 cm |
| object-lag | best cross-correlation lag of object vs palm velocity | lag 0 frames at corr >= 0.8 (a lag = update-order bug, the object trails the hand) |
| grip-slip | p-p change of the palm-object distance in one hold | <= 3 cm |
| floating-object / sunk-object | unheld object's bottom vs the surface under it (raycast onto the set) | <= 1.5 cm (high > 3) for >= 0.25 s |
| teleport / release-snap | unheld jump > 0.5 m outside a cut; jump > 1 cm in the 2 frames after a release | |
| baby-head-unsupported / baby-body-unsupported | nearest forearm/palm to the baby's head; each palm to the swaddle while carried | head <= 8 cm (high > 12); palm <= 6 cm |

### 5. Eye tracking (`gaze.mjs`)
| Issue | Measures | Threshold | Source |
|---|---|---|---|
| gaze-hit-rate | share of settled frames (0.8 s after a target change) with the gaze within 12 deg (eyes) / 20 deg (head) of the declared target | >= 80% (high < 60%) | studio |
| gaze-off-target | settled runs > 1.5x tolerance for >= 1 s | high > 45 deg | |
| gaze-latency | time to reach a new target | <= 1.0 s (high > 1.5) | ref: eye-head gaze shifts 0.2-0.8 s, Freedman 2008 |
| eyes-not-tracking | corr of eye yaw with the target's yaw in the head frame | >= 0.3 | user item 4 "target-based eye tracking" |
| eye-range | eye-in-head yaw | <= 30 deg (high > 40) | ref: Guitton & Volle 1987 |
| neck-rotation | head vs chest yaw | <= 80 deg | ref: cervical rotation ROM |
| head-snap | head angular speed outside cuts | high > 300, critical > 600 deg/s | motion-qa |
| head-shake | >= 3 yaw reversals of >= 3 deg in 1.5 s | | studio; user "unnecessary head shaking" |
On Manger61 the eye direction is **estimated** from the eye-look shape-key weights (15 deg per unit weight): an eye-only miss with the
head on target is capped at medium. Confirm with close stills.

### 6. Animal behaviour (`animals.mjs`)
| Issue | Measures | Threshold | Source |
|---|---|---|---|
| paw-floating / walk-support | each foot's height over the floor while standing; feet planted while walking | <= 2 cm for >= 0.25 s; >= 2 feet down | ref: walk duty factor > 0.5, Hildebrand 1965 |
| no-breathing / breath-irregular / breath-rate | breathing signal amplitude and autocorrelation period | dog 10-35, cat 20-30, cow 26-50, sheep 16-34, newborn 30-60 per min, cartoon tolerance x0.5-x2 | ref: Merck Veterinary Manual; WHO |
| static-pose / doll-still | head yaw/pitch std < 1 deg (plus face/hands for the baby) | 6 s (high 15 s) | user item 2, 6 |
| head-rotation / head-speed | head yaw vs body; head angular speed | dog 90, cat 100, cow/sheep 70 deg; 250/300/150/180 deg/s | studio (no clean ROM data) |
| no-reactions | head shifts > 15 deg per awake minute | >= 1 per minute | studio; user "occasional subtle reactions" |

### 7. Facial expressions (`faces.mjs`)
| Issue | Measures | Threshold | Source |
|---|---|---|---|
| blink-rate / stare | blinks (closure > 0.6) per awake minute; longest gap | adult 6-35, child 4-30, toddler 3-30, infant 0.5-15 /min; gap adult 15 s, child 20, toddler 25 | ref: Bentivoglio 1997 (17/min at rest); Zametkin 1979; Bacher & Smotherman 2004 |
| blink-pop | blink duration | 0.07-0.5 s | ref: Caffier 2003 (0.1-0.4 s) |
| blink-unison | share of blinks within 0.1 s of another person's | <= 40% | studio |
| frozen-face | summed expression weight change < 0.02/s | 8 s (high 20 s) | user "no frozen face" |
| exaggerated | any expression weight | <= 0.9 | user "avoid exaggerated expressions" |
| mouthing | a non-singer's mouth open > 0.05 (yawns declared in meta excluded) or a singer outside the sung lines | | check.mjs gate |
| lip-sync-lag / lip-sync-corr / lip-coverage | best lag of mouth opening vs the vocal envelope (1/120 s steps, +-0.3 s); correlation; share of voiced frames with an open mouth | lag between 45 ms early and 125 ms late; corr >= 0.5 (high < 0.3); coverage >= 70% | ref: ITU-R BT.1359 |
| baby-no-blink | an awake baby never blinks | | user item 2 |

### 8. Physical contact (`contact.mjs`)
| Issue | Measures | Threshold |
|---|---|---|
| contact-hover | palm surface above the touched surface during a declared touch (hold) | <= 1.5 cm (high > 3) |
| contact-inside | palm inside the touched object (suspected; the clipping gate confirms) | <= 1.5 cm (high > 3) |
| contact-onset | palm speed when a contact starts | <= 0.5 m/s (reach-to-grasp slows to ~0) |
| hand-hover-near | an undeclared hand 0.5-3 cm from an object for >= 0.5 s (looks like a missed touch) | |
| handover | both hands within 3 cm and an overlap of >= 0.15 s when an object changes hands | |
| hug-gap | torso gap of a declared hug | <= 3 cm |
Palm half thickness 1.2 cm at 1.6 m height, scaled by height. The Manger61 manger is an axis-aligned box from `M.RIM` (approximate).

## What is not measured (stated in every report)
* Visibility: a defect under a robe or off camera still counts; the strip review decides what shows.
* The page runtime (`--runtime page`) has not been run (no servers in this pass); only the node adapter has.
* Eye direction on Manger61 is estimated from shape keys; hand and prop surfaces use sampled point clouds (+-0.5 cm).
* Fingers, cloth and hair are the clipping gate's job; story and staging are the direction review's.
* A check sees only what the sampler reads. Breathing: pets = Chest lateral scale + chest lift (Manger61Pets), beasts = body rise,
  v2 baby = `baby._b` breath phase (vertex breathing), ep 58 baby = swaddle scale. A new way of animating a channel needs a sampler
  line, or the check reports it as absent (this happened in development: see docs/learnings/scenes.md "Ep 61 v2 pass").
* The Manger61 rigs have short cartoon legs (hips at about 35 % of height): Froude predictions use the rig's own leg length.

## Tested
`test/synthetic.test.mjs`: 11 tests, each area passes a clean synthetic case and catches planted defects (stiff/flat gliding walk,
x1.35 adult capture on a toddler, turn rate, straight-knee crouch, skating feet, 3 cm sunk foot, visible clip, one-frame object lag,
4 cm grip gap, floating object, off-target and shaking heads, breathless static cow, floating hoof, 150 ms late lip-sync, 30 s stare,
mouthing, hover and penetration). Ep 61 was run with the node adapter (results in logs/v1-validation/episode-61/).
