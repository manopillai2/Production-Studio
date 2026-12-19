# Ep 61 v2: workstream VALIDATION log (17 Dec 2026)

User item 8: "Update the V1 validation pipeline ... natural movement, foot sliding, clipping, object attachment, eye tracking, animal
behaviour, facial expressions and physical contact". The new pipeline is `tools/checks/v1-validation.mjs` + `tools/checks/v1-validation/`
(README there). It was run in plain node (no server, no render) at 24 fps over all 6935 frames:

* **before** = v1 stage code (`backups/v2-start/Manger61*.js`, library `library.bak-2026-12-17-v2-locomotion.json`, v2-start shots),
  report `logs/v1-validation/episode-61/baseline-v1-start/` (15:11). Totals: 104 critical, 529 high, 475 medium, 31 low.
* **after** = the working copy at 15:12, while the other streams were still editing. Report `logs/v1-validation/episode-61/`.
  Totals: 98 critical, 642 high, 354 medium, 224 low. This is **not** a final "after". The lead must rerun
  `node tools/checks/v1-validation.mjs 61` on the final draft. The report goes stale whenever stage code changes, and the
  preview learnings gate then refuses it.

Nothing here was seen in a render or a strip. Every row is a measurement and gives the measured issue name. "Suspected" = geometry
approximation, confirm on a still.

| id | logged | time | who | what was wrong (measured) | cause (where known) | fix (owner) | before (v1) | after (working copy 15:12) | unresolved |
|---|---|---|---|---|---|---|---|---|---|
| V1 | 15:15 | 0:53-1:40, 2:32-2:48, 3:16 | ama, pip, teo | speed-scaled-capture: adult `walk_happy` time-scaled for children; Teo's toddler-styled clip x1.35 | v1 rateK = sqrt(refL/L) | locomotion stream retimes by cadence + stride warp | Ama x1.31, Pip x1.41, Teo x1.35 (257 steps/min) | Ama x1.28, Pip x1.42, Teo `walk_happy` x1.54 (13 high) | yes: still time-scaled. Strips decide whether the stride warp reads as natural |
| V2 | 15:15 | 0:56-1:25, 1:30-1:36 | ama, pip, joseph | stride-vs-leg: steps 1.6-1.7x the Froude prediction for the rig's leg | captured adult stride on short cartoon legs | locomotion | Ama 1.66x, Pip 1.62-1.66x, Joseph 1.64x (8 findings) | Ama 1.68x (11 findings) | yes |
| V3 | 15:15 | 2:32-2:48 | ama, pip | stretched-stride: route vs captured distance k 0.47-0.69 (strides squeezed 31-53 %) | short routes for a full clip | locomotion | 4 high | 7 (high+medium) | yes |
| V4 | 15:15 | whole film | all humans | foot-slide: planted heel/toe drifts > 1 cm per stance (largest drift from the plant point) | toe stays down while the ankle lifts 4-5 cm (small rigs); idle shuffles | locomotion | 559 findings; Teo 124/144 left stances, worst 17 cm; Joseph worst 28 cm | 551 findings; Teo 69/79, worst 14 cm; Joseph worst 30 cm | yes. Feet under robes count too: strips decide visibility |
| V5 | 15:15 | whole film | all humans | foot-spin: flat planted foot turns > 10 deg | turning in place without stepping | locomotion | 168 | 215 (worse) | yes |
| V6 | 15:15 | whole film | pairs of walkers | lockstep: foot strikes within 2 frames for 6+ strikes | same clip, same phase | locomotion | 10 | 8 | partly |
| V7 | 15:15 | whole film | all | gaze: eyes not target-based (random saccades) | Manger61Face baked random eye moves | face-gaze stream (Manger61Gaze.js) | eye-target corr -0.22..0.11; hit rate Mary 3 %, Joseph 22 %, Teo 28 % | corr 0.32-0.52; hit rate 77-83 % (eyes, estimated) | eyes are estimated from shape keys (15 deg per unit). Confirm on close stills |
| V8 | 15:15 | whole film | all | head-snap > 300 deg/s outside cuts | look-target switches without easing | face-gaze | 47 (13 critical); max 714-1196 deg/s | 24 (3 critical); Teo 947, Ama 698 deg/s | yes (Ama 0:29.8, Teo) |
| V9 | 15:15 | whole film | all | head-shake: 3 reversals of >= 3 deg in 1.5 s | idle neck noise + saccade-driven head | face-gaze | 73 | 87 (worse) | yes |
| V10 | 15:15 | 0:00-4:49 | joseph, ama, pip | frozen-face: no expression change for 20-101 s | static expression weights | face-gaze | 12 (Joseph 83 s, 78 s, 101 s) | 0 | - |
| V11 | 15:15 | 0:11-1:13 and more | pip, teo, mary | exaggerated: smile weight > 0.9 | new expression layer | face-gaze | 2 | 34 (Pip 0.96-0.97, Teo 0.97, Mary 0.95) | **new regression**: cap at ~0.85 |
| V12 | 15:15 | 0:16-4:00 | mary | lip-sync | - | - | lag -42 ms, corr 0.94 | lag -42 ms, corr 0.92, coverage 92-100 % per line | - (inside ITU-R BT.1359) |
| V13 | 15:15 | 0:30-4:49 | baby | doll-still: no head/face/hand movement for > 6 s; breathing 18 /min | ep 58 baby (scale breathing only) | baby stream (Manger61Baby.js) | 9 runs, longest 198 s; 18 /min; no blinks | 1 run (7 s, 0:35-0:42); 33-34 /min | - |
| V14 | 15:15 | 0:00-0:29 | mary | baby-head-unsupported: nearest forearm/palm to the baby's head | forearm target, not a hand under the head | baby | 18.5 cm (high) | 10.6 cm (medium, gate 8 cm) | yes (2.6 cm over) |
| V15 | 15:15 | 0:29-3:50 | mary | contact-hover / contact-inside during declared baby and rim touches | touch declared, solver did not reach | baby / hands | right palm 13 cm above the baby 0:29-0:31, left ~4 cm inside; rim 16-26 cm (0:32, 1:05-1:09, 2:23-2:27, 2:43) | baby 28-33 cm at 0:45.2 and 0:46.7, ~2-3 cm inside 0:45-0:46, 3:49-3:50; rim 16-27 cm (same times) | **yes**. The manger box is approximate (M.RIM), but the 0:45 and 3:49 baby hovers are real reach misses |
| V16 | 15:15 | 0:45.1, 3:48.8 | mary | contact-onset: hand arrives at 4.1-4.2 m/s | hand jumps to the target in one frame | baby / hands | 6 onsets | 7 onsets (4.23 m/s at 0:45.1) | yes |
| V17 | 15:15 | 0:09, 0:13, 0:32-0:38, 2:33, 3:16 | pip, teo | contact-hover with gifts: palm 5-19 cm off the loaf/toy | pick declared while the hands are still reaching (miss 0.26 m) | props / hands | Pip 19.3 cm, Teo 16 cm | Pip 19.2 cm, Teo 16.2 cm | **yes, untouched** |
| V18 | 15:15 | 0:14-3:16 | teo | grip-gap: toy outside the palms while held | grip points outside the toy's surface | props | 3.9-7.1 cm (1 critical) | same | **yes, untouched** |
| V19 | 15:15 | 2:34-end, 3:18-end | loaf, toy | floating-object: resting above the surface under them | placed at a fixed height | props | loaf 4.2 cm, toy 3 cm | same | yes (suspected: straw may not be a support mesh) |
| V20 | 15:15 | 0:00-2:30, 3:54 | biscuit | paw-floating: sitting dog's front paw over the floor | pose offset, not per-paw grounding | animals | FL 3.5 cm sitting (4 runs) | sitting paws no longer flagged; BR 3-3.4 cm standing at 1:10.6-1:11.8 (an earlier 15:00 working copy had 6.9-7 cm sitting) | check the latest strips |
| V21 | 15:15 | 0:00-4:49 | biscuit | no-breathing: dog chest signal flat | v1 Manger61.js set no dog breath rates | animals | flat (p-p 3e-6) | 24 /min | - |
| V22 | 15:15 | 0:00-1:53, 1:57-end | pepper | head-rotation: kitten's head turned 135-138 deg from its body | lying pose with the head look target behind | animals | 135 deg | 137-138 deg | **yes, untouched** |

## New issues the user did not name

| id | logged | time | what | evidence | owner |
|---|---|---|---|---|---|
| N1 | 15:15 | - | The clipping gate's actor map classes the lamb, cow and kitten as "person" ("unclaimed skinned model"), so their paws and hooves are judged by the person rules | `logs/clipping/episode-61/report.json` notes | clipping stream / lead (clipping-contacts.json is blocked for us) |
| N2 | 15:15 | 0:00-3:06, 3:06-3:10 | **Regression in the working copy:** the lamb's FL hoof is 5-8 cm above the floor while standing; fewer than 2 feet down while walking at 3:06 | after report: paw-floating high, walk-support medium. Not in v1 | animals |
| N3 | 15:15 | 3:00-3:20, 3:28-3:48 | Working copy breath rates out of the cartoon band: kitten 7.3 /min, lamb 68.6 /min | animals breath-rate | animals |
| N4 | 15:15 | 0:00-0:13 | v1 dog head speeds up to 1347 deg/s (now 426 deg/s max, 3 medium) | head-speed | animals |
| N5 | 15:15 | 1:53-1:56 | v1 kitten paw 3.3 cm below the floor (gone in the working copy) | below-floor | - |
| N6 | 15:15 | 2:43-4:49 | Posy sunk 4.5 cm into what it rests on | sunk-object (suspected) | props |
| N7 | 15:15 | whole film | Walk play rate and foot drift: Teo now walks with the ADULT `walk_happy` at x1.54 (v1 used a toddler-styled clip at x1.35). Locomotion's stride warp is meant to correct it, but the measured cadence and stride are still outside the age bands | V1/V2 rows | locomotion + lead (watch the strips) |

## Validation tool problems found and fixed while building it (so the numbers above can be trusted)

| id | problem | fix |
|---|---|---|
| T1 | Summing per-frame moves over a long stance turned sub-mm jitter into metres; left and right feet merged into one finding | foot-slide = largest drift from the plant point; a fast low foot that outruns the hips ends the stance (`skims-floor`); findings merge per limb |
| T2 | Breathing autocorrelation picked a period multiple (12 /min for a 24 /min dog) | first autocorrelation peak within 90 % of the best |
| T3 | The sampler read only chest pitch and swaddle scale, so the pets' ribcage widening and the v2 baby's vertex breathing read as "no breathing" | sampler reads Chest lateral scale + pitch and `baby._b`; baby face/head-turn channels count as life |
| T4 | Eye direction is estimated from shape keys, so eye-only misses were rated high | capped at medium when the head is on target |
| T5 | "1:60.0" time stamps | m:ss computed in tenths |
