# Ep 61 v2: LOCOMOTION workstream log (17 Dec 2026)

Brief: user feedback item 1. Biomechanics of every character's locomotion without damping the capture: foot planting, weight transfer, knees, hips, shoulder counter-rotation, gradual turns, anticipation, age-appropriate gaits, desynchronised idles, Joseph's crouch.

**Nothing here has been watched.** Every "after" figure is a skeleton measurement in plain node. No frame was rendered and no strip was looked at. Where a result is a prediction, the row says so.

## How it was measured

All commands run from `projects/ep61-away-in-a-manger-v2/`.

- `node v2/gait61.mjs --json out.json`: new measurement script. For each walk and each user window it reports:
  - cadence and stride per leg length L
  - foot slide per frame and per stance, measured at the lock point (the ball of the foot in a pivot)
  - pelvis: lateral travel, yaw, roll and bob
  - chest-versus-pelvis counter-rotation as a correlation (negative means counter-rotating)
  - knee angle at swing peak and at mid-stance, and arm swing
  - the crouch: pelvis drop, knee angle, trunk pitch, heel lift
  - turns: the time each of head, chest, pelvis and feet reaches 50 % of the turn
  - idle sway period, and the share of time each pair of people sway in phase

  Outputs: `v2/measure/gait-before.{txt,json}` (v1 state, start of pass) and `v2/measure/gait-after.{txt,json}` (final).
- `v2/measure/probe4.mjs`: worst slides per stance for each person. `probe6.mjs`, `probe9.mjs` and `probe11.mjs` trace one foot frame by frame.
- `node check.mjs --fps 10` (per-frame) and `node check.mjs --gate` (clipping replica). Outputs: `v2/measure/check-after.txt` and `gate-after.txt`.
- `node amplitude.mjs --fps 5`. Output: `v2/measure/amp-after.txt`.
- `node tools/checks/v1-validation.mjs 61 --only movement,foot-sliding --from 50 --to 102` (the validation stream's tool).
- A/B switch for measurements only: `node --import ./v2/measure/off.mjs <script>` sets `globalThis.M61_GAIT_OFF`. That plays the v1 mechanics (v1 walk clips and rates, v1 soleFloor, v1 feetApart, no gait layers) on the current schedule. Files ending `-off` used it.

Leg length L is the hip height in the rig: Mary 0.465 m, Joseph 0.515 m, Ama 0.270 m, Pip 0.235 m, Teo 0.212 m.

## Issues

| id | time (m:ss, shot) | what was wrong | cause | fix | before | after | unresolved |
|---|---|---|---|---|---|---|---|
| L1 | 0:52-1:21 and 1:30-1:40 (shots 15-20, 25) | Teo scurried, as the user said. | v1 played `m61_toddler_walk` at ×1.35, a short-step capture. | Teo walks `walk_happy` with the stride retargeted to 1.38 L and a cadence of 2.75 steps/s (165 steps/min, the norm for a 3-year-old is about 150-180). The base is 2.2 cm wider. Pelvis sway target is 0.34 of hip width, pelvis turn ×0.35 (toddler hips), and trunk counter-rotation is low (0.35, an en-bloc toddler trunk). He keeps the toy in both hands, so the toddler arms-out posture does not apply. | 255 steps/min, stride 0.90 L, pelvis lateral travel 0.2 cm, arm swing 12-16° | 164-168 steps/min, stride 1.39-1.41 L, lateral 4.8-5.2 cm (shot 16: 5.2), pelvis yaw 9.6-11.3° | Predicted to read as a toddler waddle, not seen. The capture is an adult walk played ×1.54 in time; no child capture exists in the library. See L10. |
| L2 | 0:54-1:10, 1:12-1:26, 1:28-1:40 | Ama and Pip played a captured adult walk at ×1.31 and ×1.41. | Rate scaling by leg length. | Cadence comes from age norms: Ama 7 y about 135-150 steps/min, Pip 5 y about 145-165. Stride is retargeted: Ama 1.60 L, Pip 1.52 L. Pip's cadence was raised from 2.55 to 2.65 steps/s so he arrives before Ama passes (heads 3.8-6.9 cm at 1:08.8 and 1:22.7). | Ama 141-149 steps/min at 1.60-1.62 L; Pip 151-155 at 1.61 L | Ama 138-146 at 1.61-1.62 L; Pip 157-161 at 1.54 L | Honest note: v1's Ama and Pip cadence was already inside the norms, so their time rate barely changed (Ama ×1.28 against v1 ×1.31; Pip ×1.48 against ×1.41). The visible change for them comes from L3, L5 and L6, not from the cadence. |
| L3 (new) | every walk, all five people | Knees folded far too much in swing: 95-122° against about 70° in the raw capture. | v1 `soleFloor` lifted the whole foot through leg IK whenever the toe tip was low. The tip was taken along the foot, so it pointed down in swing. | The tip now follows the toe bone. The leg is lifted only when the toe joint itself is below the floor. A low tip bends the toes up. The v1 behaviour is kept only with the gait layers off. | swing knee peak: Joseph 95-102°, Ama 117-121°, Pip 118-122°, Teo 84-89° | Joseph 72-75°, Ama 88-91°, Pip 89-92°, Teo 87-88°; in the shot 16 window 76-80° | The remaining 10-20° above raw comes from the foot-lock swing interpolation. Side effect: swing feet now pass low over the floor. Mid-swing toe joint is about 1 cm above its rest height (v1: 2-3.4 cm). The validator calls this `skims-floor` and `foot-slide` (see L12). **Watch for toe scuffing in shot 16.** |
| L4 (new) | turns and stops: 0:54.9 Ama, 1:26.3 and 1:28 Joseph, 1:40-1:42 kids, 2:40-3:17 | Planted feet slid 5-12.5 cm. | (a) v1 `feetApart` rotated its push with the heading during a stance. (b) Long merged stances (stop, then turn, then idle) were locked to the mean ankle, which the leg cannot reach at the stance ends (example: hip-to-target 0.307 m against a 0.219 m leg). (c) Turns with scaled yaw rotate the planted foot. | The feet-apart push is held constant within each stance. Stances where the foot turns more than 12° lock the ball of the foot (toe joint), so the heel swings round it the way people pivot. Stances over 1 s that drift 3 cm are split with a 5-frame, 6 mm re-plant. | per-stance max (probe4): Joseph 12.5 cm, Ama 11.7 cm, Pip 8.9 cm, Teo 8.9 cm, Mary 9 cm; check.mjs stances slid more than 1.5 cm: mary 18/35, joseph 25/81, ama 70/175, pip 93/228, teo 97/274 (after the first gait pass, before this fix) | Mary 0.9 cm, Joseph 2.3 cm, Ama 4.2 cm (one landing, L11), Pip 2.2 cm, Teo 2.9 cm; check.mjs stances above 1.5 cm: mary 0/10, joseph 1/134, ama 3/167, pip 5/274, teo 1/272 | Pivots now measure at the ball. Whether a ball pivot with the heel swinging reads as natural is **not seen**. Count of stances above 1.5 cm with v1 mechanics (off run, same tool): mary 5, joseph 16, ama 16, pip 42, teo 47. |
| L5 | every walk | Little weight transfer: the pelvis barely moved over the stance foot. | The captured lateral travel at the children's scale is 1-2 cm, and v1 added nothing. | Adaptive lateral sway toward a share of hip width (`swayHip`: adults 0.22, Ama and Pip 0.26, Teo 0.34) on top of the captured travel. The added amount is `alpha = (target - captured) / pattern`; capture is never reduced. The sway goes into the spring input, so the chest and head lag it. | pelvis lateral: Ama 1.6-1.7 cm, Pip 1.4-1.5 cm, Teo 0.2 cm, Joseph 3.2 cm; validator weight transfer: kids 0.33-0.43, Joseph 0.26-0.46 | Ama 2.7-2.9 cm, Pip 2.5-2.6 cm, Teo 4.7-5.2 cm, Joseph 3.4-4.9 cm; validator transfer: kids 0.52-0.67, Joseph 0.39-0.65 | Predicted. |
| L6 | every walk | Shoulders turned with the pelvis, not against it. | The `walk_happy` capture has little counter-rotation, and the children's trunk springs added in-phase yaw. | Chest counter-rotation layer (`counter`: Mary 0.6, Joseph 0.7, Ama and Pip 1.1, Teo 0.35) against the pelvis yaw of each stride, plus a pelvis-turn layer. | correlation chest yaw vs pelvis yaw: Ama 0.48-0.50, Pip 0.49-0.54, Teo 0.80, Joseph 0.10-0.12 | Ama about 0; Pip -0.03 to 0.37; Teo 0.35-0.5 (toddler en-bloc, intended); Joseph -0.32 to -0.42 | Ama and Pip did not reach a clearly negative correlation without overdriving the chest. Watch shot 16. |
| L7 | 1:23-1:26 (shot 23) | Joseph's "crouch" was a lunge with a hip hinge. | v1 used `m61_crouch_to_child`, a forward bend. | New clip `m61_crouch_greet` from CMU 22_14 (alternating squats), 0.8-2.9 s. It is played down at ×0.85, held near the bottom at ×0.03 for 1.5 s, and comes up at ×0.85. Hands on the thighs were tried (Manger61Gait `kneeTarget`) and **dropped**: the gate replica showed his forearms 10-13.5 cm through the cloak in front of his thighs (83.7-85.7 s). Without them, the capture's own arms give 0 hits. | pelvis drop 9.3 cm (0.18 L), knee 82°, trunk pitch 45°, pelvis pitch 22° | drop 19.1 cm (0.37 L), knee 124° at the deepest point (85.23 s), trunk 29°, pelvis pitch 7°, heel lift 3.5 cm | The brief asked for hands on the knees or thighs; that is not done because of the cloak. To get it, the cloak front would have to part or ride up, which is not my file. Predicted, not seen. |
| L8 | all idles | Idles were in sync: Mary and Joseph swayed in phase 61 % of the time, Pip and Teo 42 %. | Same idle clips, same phase, same rate. | Each person has their own idle rate (0.86-1.12; Mary 1.0, see L16), a random start offset, and every other long fill alternates the idle clip (Joseph: `talk_listen_idle`; Teo: `idle_stand_b`). Breathing has its own period per person (2.3-4.7 s) with an irregular phase. Pip's alternation was removed: it put his head 0.08 m from Ama's at 1:49. | in-phase share: mary-joseph 0.61, pip-teo 0.42, joseph-ama 0.14 | all pairs 0.03-0.10 | Predicted. |
| L9 | turns 0:29-0:31, 1:10-1:12, 1:24-1:28, 1:40-1:42, 2:30-3:17 | Turns were en bloc: the chest started with the pelvis. | No anticipation layer. | Turn lead: the head leads by up to 0.22 s, the chest by 0.11 s (`turnLead`). The children's turn clips play at their own rate (`turnK`). | median head lead over feet 0.14 s, chest lead over pelvis 0 s, peak turn rate up to 140°/s | head 0.27 s, chest 0.07 s, peak at most 132°/s | **I implemented head first, not feet first.** In natural turning the eyes and head lead, then the trunk, then the feet (Hollands, Patla & Vickers 2002; Akram et al. 2010). The brief's "feet first" wording would contradict that; the lead and the user should decide. |
| L10 | (method) | Adult capture still time-scaled for children. | No child walk capture in the library. CMU has no child subjects for walking. | Cadence is set from age norms, stride is retargeted in L, and the time rate follows from those (Ama ×1.28, Pip ×1.48, Teo ×1.54). | - | The validator still flags `speed-scaled-capture` (high) for all three. | An honest residual. The real fix is a captured child walk, which needs a new asset or a retarget from another library. |
| L11 (new) | 1:05.4 (Ama stops, shot 18) | The landing foot glides 4.2 cm while still 4 cm off the floor, then plants. | The `stop_walk` capture's landing step plus the lock blending in at stance onset. The same thing happens with v1 mechanics (A/B). | Not fixed. | (same with gait off) | 4.2 cm over about 0.25 s | Watch it. |
| L12 (new) | every child walk, shot 16 | The validator now counts more foot slides for the children (high: Ama 13→73, Pip 21→88, Teo 62→91) and new `skims-floor` lows. | Its contact rule is a fixed 2 cm above the floor. For a child with L = 0.21-0.27 m that is 7-9 % of the leg (about 7 cm on an adult). After L3, the push-off toe and the early swing stay within 2 cm at speeds below its 0.35 m/s swing cut, so swing is counted as stance. v1 passed only because of the knee fold. My lock-point measures (gait61, probe4, check.mjs) show planted feet at 0.08-0.33 cm per stance in shot 16. | Not changed. | Pip shot 16: 1-1.5 cm per "stance" (validator) | 1.5-3.6 cm per "stance" (validator, high) | A real disagreement between tools. If the strips show toe scuffing, the fix is more swing clearance from ankle dorsiflexion in mid-swing, not v1's knee fold. Suggest the validation stream scale `FEET.contact` and `swingSpeed` with leg length. |
| L13 (new, method) | (method) | The validator's `stride-vs-leg` / Froude prediction for the children: Teo 10 cm steps at about 4.3 steps/s, 258 steps/min. | It uses dynamic similarity at real gravity on the miniature rig (L = 0.17 m). | - | - | Teo 15.1 cm steps at 2.7 steps/s | That prediction is exactly v1's scurry, which the user rejected. My retarget uses geometric similarity: the world is a scaled-down real world, film time is not scaled, and cadence and stride per L follow a real child's norms. The two models cannot both pass; the lead and the user should choose. |
| L14 (new) | Teo walk 1 | The `by` time moved. | Slower toddler speed (0.38 m/s against 0.41). | Teo walk 1 starts at 52.4 instead of 53.4; arrival 70.49 against `by` 70.4. Walk 3 (90.5) arrives 100.26 against 100. | - | dog-to-Teo nearest 0.45 m at 0:53.4 (0.48 m with gait off) | Tell the gaze and camera owners: Teo is on the bridge about 1 s earlier. Pip's walks arrive 69.75, 83.95 and 100.26 against `by` 69, 84 and 100. Pip's bridge-exit waypoint moved from z -0.45 to -0.55 (10 cm further from Ama at G_A): 0 hits in the gate replica 1:00-1:15. |

## Items passed on by the lead (BABY and FACE-GAZE streams)

| id | time (m:ss) | what was wrong | cause | fix | before | after |
|---|---|---|---|---|---|---|
| B12 | 0:21.0-0:21.75 and 0:28.0-0:28.75 | Mary's left knee bent 70-86° while she stood holding the baby, with the pelvis level. | The captured `idle_stand_a` lifts the resting leg (also in v1: ankle 9-13 cm up, toe 3-4 cm up). | Her idle is now `idle_stand_b` (GAIT `idle`). | v1 mechanics: knee 75-86°, ankle 11-12.5 cm up | maximum standing knee 0-29.5 s is 35°; the 54-63° at 29.6-30.2 is the lay (`m61_place_on_shelf`, feet planted, pelvis 4.5 cm down) |
| L15 | 1:43-4:06 | Joseph's left hand touched Ama (torso, arm, head; up to 5.6 cm at 1:49, many ranges). | My alternate idle for him (`talk_listen_idle`) gestures with that arm. | The alternate idle is removed. | 5.6 cm, 91 frames | 1.7 cm at 1:49 (v1 mechanics: 1.5 cm) |
| L16 | 1:41-3:57 | Mary's left forearm and Joseph's right hand brush. They stand close. | Depends on the idle phase. With my idle rates: 0.96 gave 93 frames, 0.88 gave 6.4 cm. | Mary's idle rate is 1.0. | v1 mechanics: 1.5-2.1 cm, 6 frames | 2.3-2.4 cm, about 19 frames (4 fps scan) |
| L17 | 3:13.5 | Teo's hips turned 57° and his lean changed 22° in one frame. | A 0.13 s idle fill between the crouch and the turn broke the blend chain (the turn blends only from the idle). | Lab compile: a gap shorter than 0.6 s after an act, turn or walk holds that segment's last pose instead of inserting an idle (only with the gait layers). | 1682°/s | at most 95°/s |
| L18 | 1:49.8 and 1:50.4 | Ama and Teo snapped from a cut bow (66° and about 30°) to upright. | `bow` with `dur: 2.0` stopped the 3.37 s clip at its deepest point. | The whole bow is played at ×1.6 (2.1 s). | 320°/s (Ama), 300°/s (Teo) | Ama returns upright at up to 221°/s inside the clip's own rise. Gate replica 1:46-1:52: 0 hits. The check.mjs head-sphere gap ama-pip is -2.2 cm at 1:48.5 (v1: -1.6 cm). |
| L19 | 0:29.77 | Ama's chest and head flicked 27° in two frames during her turn (reported as 564°/s). | My turn-lead layer plus the gaze layer (`Manger61Gaze`): the full 12° chest lead crossed one of its thresholds. | The chest lead is halved (about 6°). The head lead is left entirely to the gaze layer, which already leads with eyes then head. | head 698°/s, chest 354°/s | head at most 208°/s, chest at most 165°/s |
| L20 | 0:20-0:22 | Mary's head tossed +30° to -47° in 0.7 s. | The same `idle_stand_a` as B12. | Fixed by B12. | - | head -13 to -40°, at most 105°/s |
| L21 | 0:33.2, 1:27.8 | Teo's hips spun 350°/s for 3 frames going into the point; Pip's hips spun 310-350°/s in turns. | The default 0.45 s blend into `point_direction`; Pip's turn rate ×1.3. | Teo's point blend is 0.8 s. Pip's turnK is 1.15. | - | 0:33.2 and 2:31.2 clean. **1:27.8 Pip: 2-3 frames at 340-364°/s remain.** |

| L22 | 3:18.3 (Teo) and every idle entry | Teo's hips swept 55° at 250°/s as his idle began after a turn. Then his left forearm went 6.2 cm through his head at 3:18.6-3:19.2. | Idle fills started at a random point of the clip, sometimes mid-swing. | Lab `calmAt`: the start offset is still random per person but is taken at a calm moment (hips within 8° of the clip's mean yaw, best of 8 draws). | 250°/s; forearm in head 6.2 cm | The sweep is gone. **The forearm-in-head remains at 4.5 cm (3:18.9-3:19.4).** It does not depend on the idle rate (1.05 / 1.12 / 1.18), the turn lead or the pivot. With Teo's gait off it is clean, but that is a different timeline. Not resolved. |

Whole-film scan for frames above 300°/s of hips or chest yaw, or above 250°/s of lean (`v2/measure/snapscan.mjs`): 5 frames now (Pip's turn at 1:27.8, 340-364°/s for 2-3 frames; it came back with `calmAt`), against 18 with v1 mechanics (`snaps-off.txt`: Teo 0:12.2, 0:52.6, 1:10.5 and 3:13.6 at 823°/s; Mary 0:29.2; Ama 1:49.8).

**Turn order (the FACE stream asks for "feet first"):** as in L9, the evidence puts eyes and head first, then trunk, then feet. The gaze layer does the eyes and head; my layer does a small chest lead. Feet are last.

Also found: Teo's feet touch each other for 2 frames at 3:15.25 (2.8 cm, in the 180° turn). The ball-pivot lock causes it; without the pivot the gate replica shows 0 hits there. Not fixed.

## Other measured results (final state, whole film)

- **check.mjs per-frame:**
  - hand-in-body: Joseph 0 (v1 mechanics: 3.3 cm at 85.5 s), Ama 0.4 cm at 109.6 (forearm, bow), Teo 0.1 cm at 231.3 (unchanged)
  - children's closest walk spacing: 0.43 m at 82.6 (pip-teo, same as v1)
  - head gap ama-pip: -1.6 cm at 109.0 s, 44 frames (v1 mechanics: the same -1.6 cm, 19 frames). This is Ama's bow toward Pip, a pre-existing problem in the bow placement, not the gait.
- **amplitude.mjs, played/raw** (`v2/measure/amp-after.txt`):
  - walk arms 0.98 (Ama), 0.48 (Pip), 0.50 (Teo). Pip and Teo carry the loaf or the toy in both hands, so their arm swing is replaced by the hold, as in v1.
  - walk pelvis 0.98-1.00
  - torso twist 1.19-1.60 (counter-rotation added)
  - nothing below 0.9 except held arms and two non-walk segments (Teo `m61_crouch_to_child` 0.58-0.78, `point_direction` 0.75: not my edits).
- **Gate replica, whole film, 4 fps, declared contacts skipped** (`v2/measure/gate-final.txt`, final state): 45 frames with a hit, 32 ranges.
  - **Before this pass's fixes:** 1422 frames (`gate-after.txt`, mostly Joseph's alternate idle into Ama).
  - **v1 mechanics on the same schedule:** 37 frames (`gate-off.txt`).
  - **Remaining hits that involve my layers:**
    - Joseph's hand and Mary's forearm brush, up to 2.7 cm (1:41.75, 2:16, 3:56.75; idle phase, see L16)
    - Teo at 0:32.5-0:32.75: forearm against the toy 3.2 cm, and against his torso 4.2 cm (going into the point)
    - Teo's left forearm in his head, 4.5 cm at 3:19-3:19.25 (L22)
    - Teo's feet touch in a turn, 2.8 cm at 3:15.25
    - Ama and Pip's hair or bun touch, 1.6-1.9 cm (1:09, 1:23.5, 2:44)
  - **Point release (pre-existing, 1.9-2.1 cm in v1):** Joseph's right hand passes through Mary at 3:26.75. It is now 4.1 cm, but it is the point's release path (TOUCH hand layer), not locomotion.

## Files

- New:
  - `client/src/engine/Manger61Gait.js`
  - `v2/gait61.mjs`, `v2/measure/*` (probes, off.mjs, nopivot.mjs, noknee.mjs, outputs)
  - clip `m61_crouch_greet` (manifest `v2/motion/manifest61v2.mjs`, bake `v2/motion/bake61v2.mjs`), registered in both `library.json` files (116 → 117 clips) and copied to `storage/media/motion-library/clips/`
- Edited, every change marked `v2-locomotion`:
  - `client/src/engine/Manger61Lab.js`: compile (stride, turn, idle), bake (warp tables, `rec.toe`, pivot and split foot lock, `feetApartPlanted`, gait layers), applyFrame, soleFloor
  - `client/src/engine/Manger61.js`: the import, `gaitSpec`, Joseph's crouch acts, Teo's walk-1 start, `touches()` 'knee' kind (unused now; the TOUCH lines were removed with a comment)
  - `check.mjs`: a pivot stance's slide is measured at the ball; ankle height is still measured at the ankle
- Backups:
  - `client/src/engine/Manger61Lab.js.bak-2026-12-17-v2-locomotion`
  - `client/src/engine/Manger61.js.bak-2026-12-17-v2-locomotion`
  - `check.mjs.bak-2026-12-17-v2-locomotion`
  - `tools/motion/library/library.bak-2026-12-17-v2-locomotion.json`
  - `storage/media/motion-library/library.bak-2026-12-17-v2-locomotion.json`
  - v1 originals in `backups/v2-start/`
