# Human motion upgrade: architecture and roadmap

Status: **19 Dec 2026: the user approved all phases to run without per-phase stops, with one review at the end. Candidate v2 is built; stable stays v1 until that review. What is not done or blocked is listed in `MOTION-SYSTEM.md` under Known limitations (not every "done when" line below is met).** (Written by an Opus architect pass.)

User conditions: (1) package is the default for every future project, no motion code copied into episodes; (2) delivered episodes locked, new ones use the latest approved stable version; (3) validate by numbers and short clips, not full renders; (4) light local diagnostics, no AI gate or fix loop; (5) child motion models balance, posture and timing, not scaled adult motion; (6) rig limits documented and handled with their capability; (7) Sonnet implements, Opus only for architecture and hard problems; (8) delivered episodes untouched.

Added task **AM1** (Phase 1, Sonnet, after F5, before W6): apply the age profiles’ balance, posture and timing mechanics to toddler, child and elderly; done when each shows its own step timing, base width and trunk posture in the W6 clip.
Line numbers below are from that date.

## Summary
- Most parts exist. The approved Motion Lab style (mocap as captured, foot lock, small layers) works, but each episode copies it into new files, so fixes do not carry forward.
- Plan: one shared, versioned motion package made from the newest copy, proven to render identically first, then fixed one Lab clip at a time. Age profiles are data files.
- Delivered films never load the package.

## 1. What exists
| Part | Where | Verdict |
|---|---|---|
| Lab body (mocap on 26 bones, root motion, foot lock, arm clearance, springs, face, look) | `client/src/engine/HumanLab.js`; film copies Manger61Lab → Farm62Lab → Sheep63Lab → Twinkle64Lab → Twinkle64V2Lab | Reuse newest copy as base |
| Gait layers | `Manger61Gait`, `Sheep63Gait`, `Twinkle64Gait`, `Twinkle64V2Gait` | Reuse logic; cast tables to data |
| Hands, gaze, face | `Twinkle64V2Hands/Gaze/Face.js`, `Manger58Hands.js` (palm IK) | One shared version each |
| Clips | 136 in `tools/motion/library/`, about 150 retargeted CMU in `tools/motion/build/retarget/` | Reuse. Missing: dances, cycling, playground, stairs, hug, throw/catch, eat/drink |
| Retarget/bake | `tools/motion/scripts/retarget_bvh.py` (plain Python + numpy), `bake_clip.mjs`, `contacts.mjs` | Reuse |
| `engine/human/` Planner, Balance, Limits, ArmBake, Guard, Director, Emotion, Idle | Only the rejected ep 58/59 system | Replace for new work; leave for ep 58/59. Keep Clip, MotionLib, util, Secondary, HumanBody.gripAll |
| `human/DanceMechanics.js`, `MotionTuning.js` | ep 60 only | Replace (DanceMechanics damps mocap) |
| Checks | `tools/checks/motion-qa/`, `v1-validation/`, `projects/human-motion-lab/` | Reuse detectors in one advisory tool |

## 2. Root causes (from reading code; effect on screen not measured)
1. Baseline copied per film: five LabCast and four Gait copies, cast rows written in code (`Twinkle64V2Gait.js:32-44`); `Farm62.js:22,59-60` writes new rows into the ep 61 module.
2. Static elbows: the elbow layer exists only in `HumanLab.js:241-269`. CMU walks bend the elbow 11–31° (`movement.md:385`).
3. Marching steps: `Twinkle64V2Lab.js:297` (also Sheep63Lab, used for Teo/Ama/Nico at `Sheep63.js:380`) adds 5.5 cm swing lift (×1.7 near holds), `pow(sin(πu),0.12)`: 80% of lift in the first 5% of the step.
4. Twisted ankles: pelvis/chest turned before foot lock (`:368`, `Twinkle64V2Gait.js:160-161`, counter gain to 1.5); leg IK follows captured knee (`:376`); planted foot pinned to starting yaw (`:379`) and forced flat (`:378`). No shin twist bone, nothing limits it.
5. Robotic dancing: `DanceMechanics.js:15` halves hip/spine twist and side bend; ankles clamped (`:18`); no real dance capture; dances keyed as sine waves (`Twinkle64V2.js:212`); compile has no beat.
6. Start/stop slides: cruise clip blended straight to idle (`Twinkle64V2Lab.js:176-177`); 4.6–9.4 cm measured in ep 63.
7. Adult mechanics on small bodies: age is named rows and speed/stride factors; children and seated elders play adult idles.
8. Emotions split and incomplete: 9 body presets in `human/Emotion.js` unused by the Lab line; 6 face presets copied per film. Surprise, sadness, confusion, gentle fear, excitement, sleepiness are not whole-body.
9. Rig limits: drawn 26-bone cast has mitten hands and no twist bones.

Likely but unmeasured: 3 causes the "is he dancing?" kids, 4 the twisted ankles, 5 the robotic dancing, 7 plus stacked layers the excess movement. Clipping is mostly costumes (asset work).

Why earlier attempts failed: ep 58/59 rebuilt the body in code and clamped it (passed numbers, looked like a puppet); films patched their own copies; gates produced hundreds of findings; stacked multipliers traded one complaint for another.

## 3. Target design
Package `client/src/engine/motion/v1/`: `Timeline` (adds dance, contact, emotion, sit, jump, ride events), `Bake` (pose stays a pure function of song time), `FootLock` (heel-to-toe, swing arc, ankle coupling), `Gait`, `ArmLayers`, `Contact`, `Gaze`, `Face`, `Emotion`, `Profiles`.

Data (JSON):
- Clip: existing format plus `meta.beatsPerCycle, downbeatU, energy, ageSource, licence, source`.
- Age profile `profiles/{toddler,child,adult,elderly}.json`: cadence, stride, step width, sway, counter gain, elbow ranges, swing clearance, idle energy, allowed/banned clips, gesture size, blend lengths, start/stop policy.
- Cast card `projects/<ep>/cast-motion.json`: `{name, profile, overrides?}` (given to `MotionCast` by the stage).
- Grip anchors `props/<name>.grip.json`: `anchors [{id, type: power|pinch|flat|hook|twoHand, p, n, f, width, side}]`, plus seat, pedals, handlebar.
- Contact: `{who, part, target, from, to, in, out, mode: pin|follow|slide, tol}`; feeds IK and diagnostics.
- `emotions.json`: 10 emotions (face, eyes, head, shoulders, posture, gestures, tempo, age scale). While singing, lip sync owns jaw and visemes.

New episodes import the package (`setting.studioMotion:'v1'`) and supply set, cameras, performance events, cast card, anchors. The rhyme skill template is updated to do this by default. New behaviour is a profile flag, off until its Lab clip is approved. v1 freezes at the first delivered film; later changes go to v2; each film records `motion.lock.json`.

## 4. Resources (licences NOT verified first-hand)
| Resource | Verdict | Note |
|---|---|---|
| CMU mocap (original or cgspeed conversion, in use) | Use | No resale; avoid AMASS and non-commercial repackagings. Confirm wording at mocap.cs.cmu.edu |
| Mixamo | Use with care | User downloads with Adobe ID, default Y Bot; no raw redistribution, no AI training. Read FAQ after sign-in |
| ACCAD (CC BY 3.0), 100STYLE (CC BY 4.0) | Optional | Credit line; 100STYLE 1.5 GB |
| Quaternius (CC0) | Optional | Keyframed, game-like |
| GRAB | Reference only | Non-commercial |
| Zenodo 10052504 | Reference only | Licence not found |
| Endless Reference, Animation Mentor | Reference only | Watching only |
| three.js (MIT) | Use | FBX loader handles Mixamo |
| three-mesh-bvh (MIT) | Optional | Install needs approval |
| Rapier | Reject | Breaks pose-as-function-of-time |
| MediaPipe | Defer | Weak on this hardware |
| AI text-to-motion | Reject | Licence / video memory |

## 5. Diagnostics (advisory, never a gate)
`tools/motion/diag.mjs`: node, headless, baked tables at 30 Hz, no LLM; reuses existing detectors and adds ankle twist, swing-lift shape, elbow range, played/raw amplitude, beat alignment, profile conformance, grip/seat/pedal gaps, frozen face, lip-sync lag. One row per character/defect/shot, repeats marked known, exit 0 unless `--strict`. `tools/motion/parity.mjs` checks a film against its lock file. Review strips: `cut.mjs --strips`.

## 6. Roadmap
Sizes S/M/L. Owner "Sonnet → Manoj" = Sonnet builds the clip, Manoj approves.

### Phase 0: foundation (no visible change)
| ID | Task | Owner | Depends | Done when | Size |
|---|---|---|---|---|---|
| F1 | Extract Twinkle64V2 Lab/Gait/Hands/Gaze/Face into `motion/v1/`; cast tables to JSON | Sonnet | – | ep 64 v2 tables identical (quat < 1e-6, root < 0.1 mm) | M |
| F2 | `parity.mjs`, `motion.lock.json` | Sonnet | F1 | check under 1 min | S |
| F3 | Four age profiles and cast cards | Sonnet | F1 | parity identical | S |
| F4 | `diag.mjs` | Sonnet | F1 | under 2 min, deduplicated | M |
| F5 | Review package API and schemas, one pass | Opus | F1–F4 | written approval | S |
| F6 | Save baseline numbers | Local engine | F4 | in `logs/motion-diag/baseline` | S |

### Phase 1: walking and feet
| ID | Task | Owner | Depends | Done when |
|---|---|---|---|---|
| W1 | Smooth (minimum-jerk) swing arc; extra lift only where capture clears too little | Sonnet | F5 | 80% lift no earlier than 30% into swing |
| W2 | Heel-to-toe roll; flatten feet only in held idles | Sonnet | F5 | heel strike 5–15°, toe-off bend ≥ 20°, drag < 1 cm |
| W3 | Ankle-twist coupling ±12°, else pivot or re-plant | Sonnet | F5 | no twist > 15°; drift ≤ 1 cm |
| W4 | Elbow layer and arm balance | Sonnet | F5 | elbow range ≥ 15°; arm swing 0.95–1.10 of capture |
| W5 | Starts/stops at captured toe-off; re-plant on stop | Sonnet | W1 | no drift > 1 cm around start/stop |
| W6 | Lab clip "Walk & feet" (4 ages, front and side) | Sonnet | W1–W5 | diag clean |
| W7 | Diag run | Local engine | W6 | report filed |
| W8 | Review | Manoj | W6 | approved or timestamped notes |

### Phase 2: dancing and ankles
| ID | Task | Owner | Depends | Done when |
|---|---|---|---|---|
| D1 | Get dance clips (Mixamo download; CMU search) | Manoj / Sonnet | decision 3 | files in `tools/motion/raw/` |
| D2 | Ingest without Blender (numpy retarget or node port; FBXLoader) | Sonnet | D1 | 3 clips, planted travel < 1.5 cm |
| D3 | Beat-locked dance event | Sonnet | D2 | peaks within ±1 frame of 90% of beats |
| D4 | No twist halving in v1; ankles via W3 | Sonnet | W3 | hip/spine twist 0.95–1.05 of capture |
| D5 | Dance sets by age | Sonnet | D3 | profile conformance clean |
| D6 | Lab clip "Dance & ankles" | Sonnet → Manoj | D3–D5 | approved |

### Phase 3: holding and grabbing
| ID | Task | Owner | Depends | Done when |
|---|---|---|---|---|
| H1 | Grip anchors: cup, ball, teddy, basket, box, hat brim | Sonnet | F5 | JSON validated |
| H2 | `Contact`: approach arc, settle, palm on anchor, prop follows, finger pose | Sonnet | H1 | palm gap ≤ 1 cm; no forearm in body |
| H3 | Two-hand carry, hand-over, hand-hold | Sonnet | H2 | hand-hold gap ≤ 1.5 cm |
| H4 | Lab clip "Hold & grab" | Sonnet → Manoj | H2–H3 | approved |

### Phases 4–6: sit, jump, cycle
| ID | Task | Owner | Depends | Done when |
|---|---|---|---|---|
| S1 | Seat anchor; sit clips by seat height (CMU 75_17/18/20) | Sonnet | H1 | hips on seat ±1.5 cm; feet still |
| S2 | Lab clip "Sit & stand" | Sonnet → Manoj | S1 | approved |
| J1 | Jump event: crouch, flight, landing; toddlers small two-foot hops | Sonnet | W5 | no landing slide; both feet > 2 cm up |
| J2 | Lab clip "Jump & land" | Sonnet → Manoj | J1 | approved |
| C1 | Rider spec (crank, saddle, ankling, pelvis, steering; trike/balance bike) | Opus | H2 | spec |
| C2 | Bike/trike prop and rider solver | Sonnet | C1 | foot–pedal, hand–grip ≤ 1 cm; pelvis ≤ 1.5 cm; knee never < 15° |
| C3 | Lab clip "Cycling" | Sonnet → Manoj | C2 | approved |

### Phase 7: emotions
| ID | Task | Owner | Depends | Done when |
|---|---|---|---|---|
| E1 | `emotions.json` and `Emotion` | Sonnet | F5 | all 10 load, caps valid |
| E2 | Emotion events and gesture clips | Sonnet | E1 | conformance clean |
| E3 | Lab clip "Ten emotions" with one sung line | Sonnet → Manoj | E2 | lip sync 45 ms early to 125 ms late; lips closed on m/b/p ≥ 80%; approved |

### Phases 8–9: playground, rest, handoff
| ID | Task | Owner | Depends | Done when |
|---|---|---|---|---|
| G1 | Coupled-body spec: swing, slide, seesaw | Opus | C1 | spec |
| G2 | Build the three (L) | Sonnet | G1, S1 | contact gaps as C2; no penetration |
| G3 | Lab clip "Playground" | Sonnet → Manoj | G2 | approved |
| B1 | Run, bend/kneel, throw/catch, stairs, hug, eat/drink, push/pull, toys and animals: one clip each | Sonnet → Manoj | Phases 1–5 | each approved |
| B2 | `MOTION-SYSTEM.md` handoff; escalate to Opus after two failed tries at one issue | Sonnet | each approval | kept current |
| B3 | Next new episode uses v1 and its lock file | Sonnet | W8 | parity and diag reports exist |

## 7. Decisions
1. One shared package instead of per-episode copies: recommend yes.
2. Freeze v1 at first delivered film, lock file per film: yes.
3. Mixamo downloads by the user: yes (else dance and hug are hand-keyed).
4. numpy: Python 3.11.9 is installed, numpy is not. Allow `pip install numpy`, or port to node.
5. Blender for finger bones on the drawn cast: decide when Phase 3 starts.
6. ACCAD download now, 100STYLE later: optional.
7. Adults default to a "calm" profile: yes (as for ep 64).
8. The 10 emotions, lip sync owns the mouth while singing: confirm.

## 8. Not possible on this laptop or without Blender
- Finger chains, twist bones, better skin bending (needs rig rebuilds).
- No licensed child/toddler mocap: child motion is adult capture retargeted and retimed.
- No real cloth simulation; long robes still hide legs.
- Previews render slowly on the integrated GPU.
- AI motion generators and runtime physics are not usable.
- Hugs need Mixamo or hand-keying. Eye range stays about 3 mm.

## From the Phase 0 design review (Opus)
- **LK1** (Sonnet, before the first film made with the package is delivered): check a locked film by numbers too: store its stage in the lock, save baked tables to `logs/motion-locks/<key>.json`, add `parity.mjs --lock <key>`.
- Phase 1 (AM1): make the profile `mechanics` blocks numeric, in `v2/profiles` if v1 is by then locked.
- Phase 2: beat and licence fields for clips go in sidecar `<clip>.meta.json` files, so locked clip files never change.
