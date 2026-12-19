# Ep 61 v2: FACE-GAZE workstream log (17 Dec 2026)

Brief: user item 4 (target-based eye and head tracking, blinking, gentle expressions, lip-sync check) and the face and hair parts of item 3 (hair, head coverings, braids, face intersections).

**Nothing here has been watched.** Every "after" figure is a measurement in plain node on the posed skeleton and meshes. No frame was rendered and no strip was looked at.

## Files

- NEW `client/src/engine/Manger61Gaze.js`: class `Gaze61`. Per-person gaze schedule (LOOK + `GAZE_EXTRA`), eye-led saccades, head with lag, chest share, glances, blinks, micro-saccades and `rigidUnderCover`.
- `client/src/engine/Manger61Face.js`: expression presets per story beat (`EXPR`, `exprAt`), droop, eyebrow flash, soft smile cap, and `singMouth` (soft word onsets, closed lips on m/b/p).
- `client/src/engine/Manger61.js` (shared): small edits, all marked `v2-face-gaze`.
  - Imports.
  - `s.sing` and `s.gaze` in create. `M61_GAZE=0` in node gives the v1 look and mouth on the same body, for before/after checks only.
  - `look()` calls `gaze.apply`.
  - `face()` passes blink, eye and expression data.
  - `lookOf()` returns `gaze.lookOf` when the gaze is on. It reports the targets actually aimed at, so v1-validation measures them.
  - LOOK: Ama `[16.0, 'gift:posy']` + `[29.6, STABLE]`; Pip `[37.0, 'teo']`, `[47.84, 'teo']`; Teo STABLE moved 20.0 -> 29.6. Those targets sat 92-130 deg behind them.
- `Manger61Lab.js`: not edited. Its v1 random blinks and saccades are unused while the gaze is on.
- Measurement scripts in `v2/face-gaze/`:
  - `measure.mjs`: gaze hit, head speed, shakes, neck, blinks, expressions, lip-sync.
  - `headclip.mjs`: head-region intersections.
  - Outputs are in `v2/face-gaze/out/`.
- Backups: `client/src/engine/Manger61.js.bak-2026-12-17-v2-face-gaze`, `Manger61Face.js.bak-2026-12-17-v2-face-gaze`, `Manger61Lab.js.bak-2026-12-17-v2-face-gaze`, `docs/learnings/faces.md.bak-2026-12-17-v2-face-gaze`, `docs/learnings/movement.md.bak-2026-12-17-v2-face-gaze`.

## Headline numbers (official tool: `node tools/checks/v1-validation.mjs 61 --only gaze,faces`, 24 fps, whole film)

Before = `M61_GAZE=0` (v1 look and mouth on today's body). After = current. Reports: `v2/face-gaze/out/val-before/`, `val-after/`.

| measure | before | after |
|---|---|---|
| eye hit rate (<= 12 deg, settled), mary / joseph / ama / pip / teo | 0.04 / 0.29 / 0.64 / 0.62 / 0.34 | 0.94 / 0.94 / 0.90 / 0.85 / 0.81 |
| head-on-target rate (<= 20 deg) | 0.07 / 0.91 / 0.81 / 0.87 / 0.47 | 0.90 / 0.95 / 0.83 / 0.68 / 0.64 |
| head-snap findings (> 300 deg/s) | 42 | 8 |
| head-shake findings | 109 | 79 |
| gaze-off-target findings | 73 | 17 |
| frozen-face findings | 12 | 0 |
| exaggerated (smile > 0.9) | 0 at v1 / 34 mid-pass | 0 |
| blink-pop (closed < 0.07 s) | 0 / 3 mid-pass | 0 |
| faces area | FAIL | PASS (0 findings) |
| blinks per minute | 17.4-19.1 | 13.5-15.2 |
| Mary lip lag / corr | 42 ms early / 0.943 | 42 ms early / 0.921 |

Notes on the table:
- After the change, `lookOf` reports Gaze61's schedule. That includes glances and STAR_VIEW, and drops targets faded out behind a person. So "after" settled-target frames are fewer: Mary 5199 against 6543.
- Measured against the v1 LOOK table on the same mid-pass code (the lead's run), the eye hit rate was 0.77-0.86.
- The lead's "before" (2 smiles, 73 shakes, 24 snaps) came from an earlier code state. The before column here is v1 look on today's body.

Own metric (`measure.mjs`, head-on-chest, 24 fps): see section "measure.mjs" below.

## Issues

| id | time | shot | what was wrong | cause | fix | before -> after | unresolved |
|---|---|---|---|---|---|---|---|
| FG-1 | whole film | all | eyes and head not on the target (Mary's eyes on the baby 2-4 %) | v1 look yaw measured against the holder; the captured hips face up to 160 deg away; aim origin Head + 0.18 H | Gaze61: body frame from the averaged hips yaw, aim from neck + eye height, eyes from the posed head | eye hit 0.04-0.64 -> 0.81-0.94 (v1-validation) | Mary 0:00-0:29: baby under her chin, 50-88 deg down, beyond the head + eye range (37 + 16 deg) |
| FG-2 | 0:16-0:29, 0:37, 0:47 | 3-6 | Ama, Pip and Teo "looked" at targets 92-130 deg behind them | LOOK keys older than the staging | LOOK edits (see Files) | off-target 135 deg -> on target | none |
| FG-3 | whole film | all | head shaking: big head swings for short looks | glances to targets far off the main target | glance only within 45-65 deg of the main target and 60-85 deg of the body, else it fades back | v1-validation shake 109 -> 79; own head-on-chest shake windows (s): mary 20->16, joseph 24->10, ama 50->47, pip 53->49, teo 63->57 | the rest follows the captured chest sway (chest-only shake windows 40-123 s): the head holds the target while the chest sways. Not damped (rule 13). |
| FG-4 | 3:19-4:47 | 52-75 | Teo's head 340-390 deg/s every 2-6 s | the baby sits at the fade edge (97-150 deg behind him), so the weight swung 0.4-0.6 with each hip sway | fade judged from a +-2.4 s heading; body frame averaged every frame | 18 snaps -> 0 there | none |
| FG-5 | 2:40.7-2:41.3 | ~44 | Ama's head swung 300-600 deg/s looking at the posy in her hands | target 65 deg below: yaw undefined | yaw confidence ramp (h/abs(dy) - 0.3) / 0.6 | 608 -> 379 deg/s | 379 deg/s remains (one frame) |
| FG-6 | whole film | close-ups | eyes: iris crossed the white's outline by 3-4.5 mm on diagonal looks | square +-1.6 range | elliptical range, eye weight cap 1.6 -> 1.3 (17.6 deg yaw, 13 deg pitch; the head takes the rest) | max 3.0-4.5 mm -> 1.0-2.2 mm; frames > 1 mm (3 fps) mary 6, joseph 45, ama 147, pip 305, teo 26 | v1 showed 0 because v1's eyes hardly moved. The residual is measured against the white's bounding ellipse (conservative). Check a close still of Pip and Ama looking down to the side (3:57.7). |
| FG-7 | whole film | all | blinks 0.29 s apart, 19/min, sometimes one frame shut | v1 random table | Gaze61 blinks: adults 2-6 s, children 2.8-6 s, 160-240 ms, 17 % shut, gaze-evoked, min gap 2 s | gaps min 0.29 -> 2.04 s, blink-pop 3 -> 0 | max gap 6.3-6.8 s (slightly over 6 after the 2-s filter) |
| FG-8 | 4:27-4:48 and others | 70-75 | too-strong smiles 0.96-1.0 (v1-validation), then a frozen face after a hard cap | mood peaks 0.85-1.0 + joyful preset | soft cap 0.84 above 0.7, slow drift added after the cap | exaggerated 34 -> 0, frozen-face 2 -> 0 | none |
| FG-9 | whole film | all | Joseph's face frozen 83-101 s; few expression changes | v1 moods only | per-person expression presets on story beats (tender, curious, joyful, wonder, sleepy), droop looking down, eyebrow flash on meeting a face | frozen findings 12 -> 0; expression states joseph 3 -> 13, mary 4 -> 7 | needs a close watch for taste |
| FG-10 | sung lines | Mary | lips open on m/b/p; late soft word onsets (lines 2, 15, 17, 27, 31: 200-300 ms) | envelope-only mouth | `singMouth`: closed lips on PP; soft jaw onset 40 ms before confident words | PP with jaw open 21/33 -> 6/136 frames; lag 42 ms early on all lines (official), corr 0.943 -> 0.921 | no vocal stem (demucs not installed): the envelope is from the mix. No offset change was needed. |
| FG-11 | 4:00-4:47 and walks | many | Ama's hidden hair under the scarf can swing on its spring chain | Hair1-3 skin weights up to 50 % | `rigidUnderCover`: covered vertices skinned 100 % to Head | headclip pair ama under: 0 mm both (the earlier 18.5-20 mm reading was a measurement artefact, fixed in headclip) | none |
| FG-12 | 3:57.3 | ~60 | Mary's hair came out through the back of her veil when her head tipped back | head pitch up to -0.5 rad | Mary up-pitch limit -0.35 rad | v1 6.0-7.6 mm (two runs, 0:13.7 / 0:14.5); after 5.7 mm at 3:56.3, 12 frames > 3 mm (3 fps) | about 6 mm in both versions, at the back edge of the veil: check a close still |
| NEW-1 | 1:49.8 | ~22 | Ama's body snaps from a 66 deg bow to upright in 2 frames (hips pitch 66 -> 3); head-on-chest spike over 2000 deg/s; neck 95 deg | captured clip / bow event (in v1 too) | none here (locomotion / movement) | - | for the movement stream |
| NEW-2 | 3:13.5-3:13.8 | ~51 | Teo's hips turn about 57 deg in 2 frames at the turn event (193.6) | turn event | none here | head 326 deg/s in v1; 775 deg/s now because his target is at part weight (0.45), so the head follows the body snap and comes back | for the locomotion stream; the gaze cannot hide a body snap |
| NEW-3 | 0:29.8 | ~6 | Ama's head 564 deg/s (v1 1037) at a body turn | captured chest 312-925 deg/s | partly better | 1037 -> 564 | body snap, locomotion |
| NEW-4 | 0:20-0:22 | 4 | Mary's captured head tosses from +30 to -47 deg pitch in 0.7 s | capture | the gaze overrides it at full weight | - | watch |
| NEW-5 | whole film | - | Joseph's beard is 15-38 mm inside his neck mesh on most frames (before and after alike) | bind-pose geometry: the beard is modelled through the neck | none (asset; not a visible clip: the beard lies over the neck) | 1612 -> 1469 frames > 3 mm | asset note only |

## Gate replica (`node check.mjs --gate --fps 4 --only self,cc --declared`, whole film)

Before (`M61_GAZE=0`): 18 pairs, 24 ranges. After: 21 pairs, 30 ranges. Files: `v2/face-gaze/out/gate-before.json`, `gate-after.json`.

New after (all 1 frame at 4 fps):
- Joseph's right hand vs Mary's torso / upper arm / veil, 3:26.75, 2.0-2.2 cm: the end of his star point.
- Mary's left forearm vs Joseph's right hand, 2:16.5, 3:55, 3:57, 2.1 cm.
- Ama's head (scarf) vs Joseph's left hand, 1:49.0, 1.7 cm: next to the known hidden-table row #8, 1:48.83-1:49.00.
- Teo's right forearm vs torso, 3:51.25, 4.1 cm.
- Pip's head vs Ama's head, also at 2:44.5 (the range already existed at 1:08.75 and 1:22.75).

Gone after: Ama's right forearm/torso 3:21.5-3:22; Teo's left forearm/head 0:13 (hidden-table #2); Ama's left hand/head 1:57; Teo's left forearm/torso 1:09.5-1:10.5.

Tried and dropped: switching the chest share off within 1.3 m of another body. It made things worse: Joseph's hand went into Mary's forearm in 43 ranges, because the chest share toward his target is what keeps his captured sway clear of her. Moving Joseph's look-back-to-baby from 206.6 to 207.1 did not change 3:26.75, so it was reverted.

No contacts for clipping-contacts.json are proposed. The new rows are not intended contacts; they are for the lead to judge.

## Head-region intersections (`headclip.mjs --fps 6`, whole film; the gate does not test inside the head region)

Before = `M61_GAZE=0`. Files: `out/headclip-before.json` (6 fps) and `out/headclip-after.json` (3 fps, final code).

| pair | before | after |
|---|---|---|
| Mary: hair / part / head / ears / neck out through the veil | max 6.0-7.6 mm | max 5.7 mm (3:56.3) |
| Mary: brows into hair / veil | 0 | 0 |
| Ama: hair / head / ears out through the scarf | 0 (an earlier 18-20 mm reading was a measurement artefact) | 0 |
| Ama: braids into head / neck / scarf | 0 | 0 |
| Ama, Joseph, Pip, Teo: brows into hair / scarf / locks / curls | 0 | 0 |
| Joseph: beard inside the neck | max 14.9 mm on most frames | the same: bind-pose geometry (NEW-5) |
| iris past the eye white's outline | 0 (v1 eyes hardly moved) | max 1.0-2.2 mm (FG-6) |

## measure.mjs (own metric; head-on-chest; 24 fps; run with eye cap 1.6, before the last cap change)

Before = `V1=1`. Files: `out/before24.json`, `out/after.json`, `out/after.txt`.
- Gaze hit <= 10 deg (targeted, non-glance frames): mary 2.1 -> 55.5 %, joseph 1.3 -> 90.2, ama 53.9 -> 74.7, pip 51 -> 76.8, teo 28.4 -> 58.2.
- Median error: mary 36.3 -> 9.6 deg, teo 34.4 -> 2.4.
- Head-on-chest speed p95 (deg/s): mary 52.6 -> 49.1, joseph 37.1 -> 46.1 (he now actually turns to his targets), ama 66 -> 65, pip 69 -> 66, teo 77 -> 80.
- Max head-on-chest speed: ama 2307 -> 2118 (NEW-1 body snap), teo 812 -> 322, mary 407 -> 265.
- Jitter RMS: 1.57-2.9 -> 1.19-2.54.
- Neck yaw max: ama 100 -> 81, teo 72 -> 69, others under 48.
- Blinks per minute: 17.4-19.1 -> 13.5-15.2. Minimum gap 0.29 -> 2.04 s; maximum gap 6.0-6.8 s; median duration 0.17-0.21 s.
- Expression changes: mary 17 -> 32, joseph 5 -> 11, children 21-23 -> 33-35. Frozen 10-s windows: joseph 250 s -> 0, others 10-20 s -> 0.
- Lips: mouth leads the mix envelope by 33-50 ms on all 32 lines. Best-lag corr median 0.879 -> 0.86. PP frames with the jaw open 21/33 -> 6/136.

## Not verified

- Nothing has been watched. Gaze direction, glances, droop, eyebrow flashes and blinks need the 12 fps strip review.
- Eye angles come from the iris morph convention (13.5 deg per weight yaw, 10 deg pitch). v1-validation assumes 15 deg per weight.
- Lip-sync is measured against the mix envelope, not a vocal stem.
- `eyes-not-tracking` (Mary 0.26, Joseph 0.15): the validator correlates eye yaw with target yaw in the head frame. When the head is already on the target, the target yaw varies little, so the correlation is weak. Hit rates are 0.91 and 0.95.
- gaze-latency findings rose (Mary 7 -> 15) because glances now count as switches in `lookOf`. Most glances last 0.7-1.4 s.
