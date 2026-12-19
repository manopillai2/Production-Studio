# Human Motion Lab: validation (draft 4, 2026-12-16)

Lab episode 33 (`number` NULL, not a film), stage `HumanLab` (opt-in `setting.humanLab`), cast v3. Review files are in
`storage/media/motion-lab/`. Numbers come from `node check.mjs` (`check.txt`, `check.json`), `node energy.mjs --old`
(`plots/walk-front-mary.png`) and motion-qa (`logs/motion-qa/episode-33/report.md`).

## 1. Why the ep 59 / ep 58 natural walks looked dead: energy, raw clip vs played (walk, Mary, 3-7 s, peak-to-peak)

| Bone group | raw clip (walk_brisk) | lab played | ratio | ep 59 played | ep 59 source (walk_slow) |
|---|---|---|---|---|---|
| torso twist (thorax vs pelvis yaw) | 19.0 deg | 19.0 deg | 1.00 | 13.8 deg | 9.1 deg |
| upper-arm swing | 40.0 deg | 39.9 deg | 1.00 | 26 deg (jagged) | 14.3 deg |
| elbow flexion | 19.9 deg | 19.9 deg | 1.00 | 18.9 deg: pinned at the clamp with spikes | 12 deg |
| clavicle | 5.8 deg | 5.8 deg | 1.00 | 4.2 deg | 7.8 deg |
| head bob | 3.2 cm | 3.2 cm | 1.00 | 1.0 cm | 0.5 cm |
| pelvis bounce | 3.1 cm | 3.1 cm | 1.00 | 1.1 cm | 0 (made by the planner) |
| pelvis sway | 4.2 cm | 4.2 cm | 1.00 | 3.5 cm | 0 |
| thigh swing | 49.3 deg | 49.7 deg | 1.01 | 41.3 deg | 52.1 deg |

Findings:
- The natural stage does not mainly "damp" amplitude. It replaces the body: planner legs plus a balance pelvis, clip texture
  on the upper body only, arm IK re-solve, clamps and the guard. The result is noise and pinning: the elbow sits on its clamp
  with one-frame spikes, the arm-swing curve is jagged, the twist drifts, and pelvis and head bounce are cut to about a third.
- The source was weak too: walk_slow swings the arm only 14 deg; walk_normal (CMU 91_29) 19 deg with a limp. walk_brisk
  (CMU 81_04) has 40 deg arm swing, 19 deg twist and 3.6 cm head bob, so all lab walks use it.
- The lab plays the capture on every bone (FK). Only the planted feet are corrected (a per-stance world lock with IK).
  Every bone group is at 1.00 of the raw clip.

## 2. Per movement (both people; footV = mean planted-ankle speed in cm/s; slides = stances whose ankle travels > 1.5 cm)

| # | Test | Verdict | footV M/J | slides | arm swing played/raw (M) | twist played/raw (M) | head bob M/J cm | hem / veil swing deg (M) |
|---|---|---|---|---|---|---|---|---|
| 01-04 | Walk front/side/3-4/away | good | 0.3-0.5 | 0 | 39.9/40 | 19/19 | 3.2/3.6 | 21-53 / 20 |
| 05 | Walk slow then fast | good | 0.9/0.4 | 0 | 54.9/54.5 | 22/22 | 2.6/2.9 | 26 / 23 |
| 06-07 | Run (start, jog, stop) | fair | 0.0 | 0 | 75/76 | 32/32 | 12/13 | 64-67 / 26-44 |
| 08 | Sit/stand, chair + bench | good | 0.0 | 0 | 78/78 | 13/13 | 37/16 | 107 / 56 |
| 09 | Start and stop | good | 0.2/0.1 | 1 (M) | 75/76 | 20/20 | 4/28 | 50 / 30 |
| 10 | Turn on the spot | good | 0.1/0.2 | 0 | 47/48 | 14/14 | 2/2 | 16 / 20 |
| 11 | Turn while walking | good | 0.6/0.4 | 1 (M) | 40/40 | 20/20 | 3.7/4.2 | 44 / 26 |
| 12 | Pick up / put down | fair | 0.0 | 0 | 98/94 | (wrap) | 81/46 | 99 / 120 |
| 13 | Carry basket / box | good | 0.0 | 0 | 6/6 (arms hold) | 12/12 | 1.9/2.1 | 26 / 19 |
| 14 | Carry the baby | fair | 0.1 | 0 | 61/61 | 41/41 | 18/3 | 26 / 59 |
| 15 | Wave / point | good | 0.0 | 0 | 50/50 | 6/6 | 2.4/32 | 20 / 35 |
| 16 | Talk with hands / shrug | good | 0.0 | 0 | 51/51 | 9/9 | 2.2/1.3 | 18 / 36 |
| 17 | Bow / curtsey | good | 0.0 | 0 | 105/105 | 28/28 | 23/75 | 68 / 43 |
| 18 | Hold hands, hands on shoulders | fair | 0.1/0.2 | 0 | 121/120 | 14/14 | 6/3 | 30 / 51 |
| 19 | Idle: breathing, weight shift, look | good | 0.0/0.1 | 0 | 11/11 | 6/6 | 2/3.7 | 5 / 15 |
| 20 | Happy / sad / scared | good | 0.1 | 0 | 216/196 | 34/34 | 13/49 | 23 / 68 |
| 21 | Kneel / crouch | fair | 0.0 | 0 | 153/152 | 65/65 | 65/79 | 75 / 78 |
| 22 | Face: blink, look, smile, talk | fair | 0.0 | 0 | 7/7 | 9/9 | 0.8/1.2 | 3 / 9 |
| - | Climb a step | skipped | | | | | | |

Played vs raw arm/twist stays at 0.97-1.10 everywhere. The small excess comes from the 4-5 deg `armOut` that keeps the hands
clear of the robe, plus the hold-hands IK in 18.

## 3. What remains weaker, and why

- **Robes hide the legs.** The v3 robes are skinned tubes. The hem follows the thighs plus a spring (hem p2p 20-50 deg
  walking, 65 running), but a run still reads as a "shuffle in a dress" from the front. Test 06 (side) shows it best.
- **Run (06/07): fair.** The jog clips are short loops (22-23 frames), and the start/stop transitions have a tiny loop-seam
  jerk on the spine. A real fix is a longer run capture.
- **Pick up (12) and kneel (21): fair.** Mary's bend from the waist is correct but deep. kneel_down is played in reverse to
  stand up, so the get-up shows hands on the floor briefly, like crawling. motion-qa flags hip abduction over 80 deg here:
  that is mostly the Euler read of a deep crouch, but the left-knee hyperextension frames are real (from the clip).
- **Baby (14): fair.** The baby is a rigid prop placed on the arms (hold_baby_idle on the upper body over walk_slow). It sits
  in the arms now, but it does not settle or bob separately.
- **Hug (18):** there is no hug clip in the library. comfort_hands_on_shoulders is the substitute. A real hug needs a capture
  (CMU has none suitable for two people).
- **Face (22): fair.** Blinks (eyeBlink 43-50 mm), smile and jaw/visemes are clear. eyeLook* moves the iris only about
  3.5 mm at influence 1. The lab drives it up to 1.6, which is still subtle at 640x360. No rig v4 was needed: v3 already has
  the morphs. Bigger eye travel would need the eye geometry re-rigged (a v4 job, more than a few hours, not done).
- **Joseph's robe front panel** splits from the body in turns and idles (skinning of the v3 coat). This is a cast issue,
  not motion.
- **Foot contact.** The CMU flags mark a foot flat only after the heel is down, and walk_brisk flags one foot only as rolling.
  The lab now locks a foot where the heel is really down. A foot that skims the floor at swing speed is lifted to 1 cm.
  Walk planted-ankle speed is 0.3-0.5 cm/s, with 0 slides over 1.5 cm in all walk tests.
- **Loop seam.** walk_brisk's pelvis jumps 1.4 cm at the loop wrap, which made a hitch every 2.5 s (visible in plot
  draft 1). The lab spreads the excess over the cycle (`seamFix`, height only).

## 4. motion-qa (episode 33, adapter `humanlab`)

FAIL by count. Most criticals are artifacts of putting 22 independent tests in one timeline: the people teleport at each
scene start. Those findings fall within 0.05 s of a scene boundary (15 foot-slide, 8 head-rate and 9 discontinuity criticals,
plus most "sudden acceleration" highs). Inside scenes, the critical findings are joint-angle readings in pick-place and
kneel-crouch (deep crouch), head-rate spikes in idle/emotions that come from the clips, and 8 foot slides (pick-place,
wave-point, hold-hands, turn-place). Before the contact fix there were 294 foot-slide criticals; after, 23 in total
(8 inside scenes). The report is a measurement aid only; the visual review is the user's.

## 5. Draft 5: the user's three notes on draft 4

User: "01/02 the hands hide inside their body, but the motion is very good"; "12 not holding it correctly"; the rest is fine.

**Hands inside the body (01, 02).** Measured on the skinned v3 meshes at the video's 12 fps frames (`handscan.mjs`: hand and
finger vertices vs the body and garment surface, using the meshscan59 depth test):

| | draft 4 frames with a hand >= 0.5 cm inside, worst | draft 5 |
|---|---|---|
| Mary L / R | 3/120 (0.5 cm), 43/120 (1.3 cm, into the tunic) | 0/120, 0/120 |
| Joseph L / R | 80/120 (3.5 cm, into the cloak), 111/120 (4.3 cm) | 0/120, 0/120 (both walk-front and walk-side) |

Fix (opt-in perf `armClear`, set only in scenes 01 and 02): the body around the hips is an elliptic cross-section per 5 cm band,
measured from the meshes (`bodyw.mjs`; Joseph's cloak is 27 cm half-wide at the hip, Mary 16 cm). When the hand point is inside
it plus a margin (Mary 8 cm, Joseph 10 cm, covering hand thickness and cloak flare), the upper arm is abducted just enough to put
the hand outside. The forward/back swing is not touched. Arm swing is still 39.9/40 deg of the raw clip, and twist 19.8/19.8.
The same scan finds the same clipping in 03, 04, 05 and 11, which use the same walk. They are left unchanged, as asked; the fix is
one line per scene. In 09 and 18 the deep values (7-11 cm) are the standing idle with the hands clasped on the lower back.

**Hold (12).** Before: the object followed the hands' midpoint, turned to the body's heading. The hands were wherever the clip
had them, so the box hung beside Joseph's hand and the basket floated in front of Mary's. Now (opt-in prop `hold: 'sides'`):
- The object is centred between the two palms, with its width axis on the palm-to-palm line.
- Each palm is placed on its side, facing in, with the fingers down the side (`reachPalm` from Manger58Hands.js: arm IK plus
  wrist alignment) and a light finger curl.
- The hands blend onto the resting object 0.4 s before the lift and leave 0.4 s after the release. The rest poses are
  computed with the same frame function, so there is no jump at the grip or the release.

`gripcheck.mjs` (every 30 Hz frame while held): palm to surface max 0.4 cm (0 frames over 1 cm), basket 173 frames and box
167 frames; finger tips inside the object max 0.2 cm; object vs palms drift 0.01 cm/frame.

## 6. Guard rails

- `node projects/ep58-away-in-a-manger/natural/check-natural.mjs --both`: GATES PASS (re-run after the lab changes).
- No ep 58 file was edited. The :5198 server was not restarted. dist-manger was rebuilt 4 times, never during a render.
- Pose purity: `node smoke.mjs`: 66 poses, 0 impure.

## 7. Draft 6: elbows bend with the forward swing, both arms swing, hands clear (all walks and runs)

User: "Why is the hand elbow not bending front side while walking". The cause is in the source: walk_brisk (CMU 81_04) holds
the elbows at 11-31 deg, and its right arm barely swings (sagittal 17 deg p2p vs the left's 40). The lab played it 1:1.
- **Elbow** (opt-in perf `elbow`, `HumanLab.elbowLayer`): flexion = base + k x the same arm's played forward swing, clamped
  and blended over the clip's own elbow. It only acts while the person travels (speed gate), so standing parts are unchanged.
  Walk: base 38, k 0.9, 18-60 deg. Run: base 88, k 0.35, 70-105 deg, weight 0.8.
- **Balance** (opt-in segment `balance`, in `samplePose`): in the asymmetric loop captures (walk_brisk, walk_fast, run_jog),
  the right Shoulder/Arm/ForeArm/Hand take the left arm's motion, mirrored and half a gait cycle later.
- **Hands clear** (`armClear`) now covers every walking and running test. It tests both the wrist and the mid-hand, and its
  clearance rows reach up to the chest. It also runs while the hands let go in test 18.
- **Test 18 bug:** the hand-hold used the outer hands (Mary's right, Joseph's left), so the arms crossed in front of the body.
  It now uses the inner hands (Mary left, Joseph right), meeting at 0.45 of the way. Wrists are at most 10 cm apart while held.

| walk-front (0.5-8 s), both people | before (draft 5) | after (draft 6) |
|---|---|---|
| upper-arm swing p2p, left / right | 40 / 17 deg | 41 / 36 deg |
| elbow flexion, left | 11-31 deg (28 at the forward peak, 13 at the back) | 22-58 (56 / 24) |
| elbow flexion, right | 13-30 deg (26 / 20) | 22-55 (53 / 25) |
| run-side elbow, left / right | 26-120 / 68-109 | 68-93 / 74-95 (held bent) |

Hands inside the body or garments (`handscan.mjs`, 12 fps, >= 0.5 cm; `handscan-draft6.txt`): 0 frames for both people in
01-07, 09, 11 and 18. Before, Joseph was inside the cloak in up to 111 of 120 frames (4.3 cm), and in 09/18 the standing idle
pressed the hands into the tunic by 7-11 cm.
Changed videos: 01-07, 09, 11, 18 (the draft-5 versions are in `versions/` with a `-draft5` suffix). 08, 10 and 12-22 are
unchanged. `check-natural.mjs --both`: GATES PASS; smoke: 0 impure.
