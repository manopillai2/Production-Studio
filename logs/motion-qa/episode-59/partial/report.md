# Motion QA: episode 59: FAIL (PARTIAL: shots 9-9)

Stage HumanTest59 (natural, cast v3) via adapter `humantest59`; 405 frames at 30 Hz (103.00-116.50 s); made 2026-12-16T22:25:43.096Z in 9 s.
Fingerprint: direction ed57c0b0b60ec118d558, build e46c05b84584f31a22da, sources 1432843c6f10afee4a6e, tool a845e6418d245f878aa9, config bce2056a644a77d24714.
Gate: this film declares humanMotion, so a delivered preview needs this report PASSING and up to date.

**0 critical, 1 high, 23 medium, 0 low.** Exit code is non-zero while any critical or high remains.

## Summary per category

| Category | critical | high | medium | low |
|---|---|---|---|---|
| Motion discontinuities | 0 | 1 | 12 | 0 |
| Eye-before-head lead | 0 | 0 | 3 | 0 |
| Floating hands | 0 | 0 | 1 | 0 |
| Foot sliding | 0 | 0 | 1 | 0 |
| Legs hidden by garments | 0 | 0 | 2 | 0 |
| Missing eye contact / lens looks | 0 | 0 | 1 | 0 |
| Rigid shoulders | 0 | 0 | 2 | 0 |
| Unnatural arm swing | 0 | 0 | 1 | 0 |

## Summary per character

| Character | critical | high | medium | low |
|---|---|---|---|---|
| mary | 0 | 1 | 12 | 0 |
| joseph | 0 | 0 | 11 | 0 |

## Key measures per character

- **mary** (leg 39.8 cm, arm 49.8 cm, height 1.5 m): standing 67.7% of frames; planted-foot slides (> 5 mm per stance) L 0 / R 0 of 7 / 7 stances (0 with a peak over 5 cm/s, the audit's measure); elbow at/under 8 deg in 0% of standing frames (both arms 0%), elbow p50 L 96.7 / R 88.6 deg; head peak 188 deg/s (0 frames > 300); root accel peak 1.66 m/s^2; gaze shifts with an eye lead 1 / 5; gestures 3 (13.3/min).
  - joint range used (peak deg): elbowLeft 119.8, kneeLeft 77.4, wristLeft 31.4, dorsiLeft 44.4, plantarLeft 29.9, hipFlexLeft 38.7, hipExtLeft 27.4, hipAbdLeft 22.1, hipAddLeft 19.1, shExtLeft 0, elbowRight 113.8, kneeRight 98.6, wristRight 38.5, dorsiRight 38.3, plantarRight 22.9, hipFlexRight 44.5, hipExtRight 23.1, hipAbdRight 17.7, hipAddRight 14.2, shExtRight 0, spineFlex 31.7, spineExt -4.5, spineLat 3.7, spineRot 21.6, neckFlex 29.7, neckExt 8.5, neckLat 37.5, neckRot 71.3
  - walks (t, m/s, steps/s vs predicted, step cm, step/leg, Froude): 104.67-108.73 s 0.66 m/s 2.59 vs 2.79, 25.6 cm, 0.64, 0.112
- **joseph** (leg 44.0 cm, arm 56.5 cm, height 1.66 m): standing 71.1% of frames; planted-foot slides (> 5 mm per stance) L 0 / R 1 of 5 / 6 stances (1 with a peak over 5 cm/s, the audit's measure); elbow at/under 8 deg in 0% of standing frames (both arms 0%), elbow p50 L 16.3 / R 16.3 deg; head peak 90 deg/s (0 frames > 300); root accel peak 0.95 m/s^2; gaze shifts with an eye lead 1 / 2; gestures 6 (26.7/min).
  - joint range used (peak deg): elbowLeft 40.9, kneeLeft 68.7, wristLeft 4.6, dorsiLeft 40.3, plantarLeft 11.9, hipFlexLeft 31.8, hipExtLeft 8.4, hipAbdLeft 25.4, hipAddLeft 11.4, shExtLeft 30.5, elbowRight 45.4, kneeRight 74.4, wristRight 8.9, dorsiRight 31.6, plantarRight 15.9, hipFlexRight 33.8, hipExtRight 5.2, hipAbdRight 14.9, hipAddRight 21.9, shExtRight 32.2, spineFlex 4.6, spineExt -0.3, spineLat 2.9, spineRot 3.9, neckFlex 18, neckExt 3, neckLat 5.9, neckRot 26.4
  - walks (t, m/s, steps/s vs predicted, step cm, step/leg, Froude): 104.93-108.43 s 0.39 m/s 1.76 vs 2.1, 21.9 cm, 0.5, 0.035

## Character collisions (from the clipping gate)

No clipping report for this episode yet (node tools/checks/check-clipping.mjs).

## Findings (24), sorted by severity then time

| # | Sev | Shot | Time | Character | Category | Measured | Threshold | Root cause | Recommended correction | Auto-correction |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | high | 9 | 1:50.47-1:50.50 | mary | Motion discontinuities | RightForeArm turns 30.2 deg in one frame (907 deg/s) | <= 25 deg per frame at 30 Hz | a window edge, IK branch flip or a key that changes the pose between two frames | blend the windows over >= 0.2 s with continuous velocity; keep the IK pole stable | none |
| 2 | medium | 9 | 1:43.00-1:56.50 | joseph | Legs hidden by garments | garment hem at 15.2 cm: knee (27.8 cm) hidden, 62% of the shin covered | hem at or above the knee so the gait can be read (critical when the ankle is covered) | garment hem below the knee: knees and shins are covered | raise the hem above the knee or split the robe (rig v3, OWNER C) | none |
| 3 | medium | 9 | 1:43.00-1:56.50 | mary | Legs hidden by garments | garment hem at 10.6 cm: knee (25.1 cm) hidden, 79% of the shin covered | hem at or above the knee so the gait can be read (critical when the ankle is covered) | garment hem below the knee: knees and shins are covered | raise the hem above the knee or split the robe (rig v3, OWNER C) | none |
| 4 | medium | 9 | 1:43.93-1:44.00 | mary | Motion discontinuities | LeftUpLeg speed spike 245 deg/s (local median 30) (worst of 3; bones: LeftUpLeg, LeftFoot) | < 3x the local median + 150 deg/s | a window edge, IK branch flip or a key that changes the pose between two frames | blend the windows over >= 0.2 s with continuous velocity; keep the IK pole stable | none |
| 5 | medium | 9 | 1:44.07-1:44.40 | joseph | Eye-before-head lead | gaze shift of 26 deg: eyes lead the head by only 18 ms | the eyes start >= 1 frame (33 ms) before the head (human lead 20-100 ms) | eyes and head driven by the same ramp: no saccade before the head turn | eyes first (saccade 30-60 ms), head 80-150 ms later, chest 200-300 ms (Gaze.js) | possible: Gaze.js eye lead |
| 6 | medium | 9 | 1:44.70-1:48.37 | mary | Motion discontinuities | LeftLeg speed spike 606 deg/s (local median 149) (worst of 42; bones: RightFoot, LeftFoot, RightUpLeg, LeftUpLeg, LeftLeg, RightLeg) | < 3x the local median + 150 deg/s | a window edge, IK branch flip or a key that changes the pose between two frames | blend the windows over >= 0.2 s with continuous velocity; keep the IK pole stable | none |
| 7 | medium | 9 | 1:44.83-1:45.10 | joseph | Motion discontinuities | RightForeArm speed spike 478 deg/s (local median 71) (worst of 4; bones: RightForeArm, LeftHand, RightHand, RightFoot) | < 3x the local median + 150 deg/s | a window edge, IK branch flip or a key that changes the pose between two frames | blend the windows over >= 0.2 s with continuous velocity; keep the IK pole stable | none |
| 8 | medium | 9 | 1:44.93-1:48.43 | joseph | Unnatural arm swing | right arm swing vs left leg corr 0.02 | in phase with the opposite leg (corr >= 0.3) | arm swing not driven by the opposite leg phase | drive arm swing from the opposite leg phase with amplitude from speed; none only while the hand holds something | none |
| 9 | medium | 9 | 1:45.63-1:45.67 | joseph | Motion discontinuities | LeftFoot speed spike 264 deg/s (local median 4) | < 3x the local median + 150 deg/s | a window edge, IK branch flip or a key that changes the pose between two frames | blend the windows over >= 0.2 s with continuous velocity; keep the IK pole stable | none |
| 10 | medium | 9 | 1:46.20-1:46.23 | joseph | Motion discontinuities | RightFoot speed spike 264 deg/s (local median 2) | < 3x the local median + 150 deg/s | a window edge, IK branch flip or a key that changes the pose between two frames | blend the windows over >= 0.2 s with continuous velocity; keep the IK pole stable | none |
| 11 | medium | 9 | 1:46.37-1:46.67 | mary | Eye-before-head lead | gaze shift of 32 deg: eyes start 195 ms after the head | the eyes start >= 1 frame (33 ms) before the head (human lead 20-100 ms) | eyes and head driven by the same ramp: no saccade before the head turn | eyes first (saccade 30-60 ms), head 80-150 ms later, chest 200-300 ms (Gaze.js) | possible: Gaze.js eye lead |
| 12 | medium | 9 | 1:46.77-1:46.80 | joseph | Motion discontinuities | LeftFoot speed spike 264 deg/s (local median 2) | < 3x the local median + 150 deg/s | a window edge, IK branch flip or a key that changes the pose between two frames | blend the windows over >= 0.2 s with continuous velocity; keep the IK pole stable | none |
| 13 | medium | 9 | 1:47.33-1:47.37 | joseph | Motion discontinuities | RightFoot speed spike 264 deg/s (local median 2) | < 3x the local median + 150 deg/s | a window edge, IK branch flip or a key that changes the pose between two frames | blend the windows over >= 0.2 s with continuous velocity; keep the IK pole stable | none |
| 14 | medium | 9 | 1:47.87-1:48.53 | joseph | Foot sliding | right foot slides 0.5 cm in one stance (0.70 s), peak 0.11 m/s | <= 5 mm travel per stance (high >= 1.5 cm, critical >= 5 cm or >= 0.5 m/s) | the planted foot is moved by a blend or the root while it is on the ground (no foot lock) | lock planted feet (FootLock: world-pinned until lift-off); start and stop with real steps (planner), never a time-blend of planted feet | possible: FootLock pins planted feet (natural stage) |
| 15 | medium | 9 | 1:47.90-1:47.97 | joseph | Motion discontinuities | LeftFoot speed spike 243 deg/s (local median 3) (worst of 2) | < 3x the local median + 150 deg/s | a window edge, IK branch flip or a key that changes the pose between two frames | blend the windows over >= 0.2 s with continuous velocity; keep the IK pole stable | none |
| 16 | medium | 9 | 1:48.50-1:48.57 | joseph | Motion discontinuities | RightHand speed spike 434 deg/s (local median 52) (worst of 3; bones: LeftForeArm, RightForeArm, RightHand) | < 3x the local median + 150 deg/s | a window edge, IK branch flip or a key that changes the pose between two frames | blend the windows over >= 0.2 s with continuous velocity; keep the IK pole stable | none |
| 17 | medium | 9 | 1:49.93-1:50.50 | mary | Motion discontinuities | RightArm speed spike 692 deg/s (local median 67) (worst of 4; bones: LeftForeArm, RightForeArm, RightArm) | < 3x the local median + 150 deg/s | a window edge, IK branch flip or a key that changes the pose between two frames | blend the windows over >= 0.2 s with continuous velocity; keep the IK pole stable | none |
| 18 | medium | 9 | 1:50.50-1:53.10 | mary | Rigid shoulders | right arm raised 94.0 deg with the clavicle up 0.3 deg (worst of 2) | clavicle elevation >= 0.15 x (arm elevation - 30 deg) above 70 deg (scapulohumeral rhythm) | the clavicle does not take a share of the arm raise | give the clavicle 1/3 of the arm elevation above 30 deg (shrug on lift, protraction on reach) | none |
| 19 | medium | 9 | 1:52.40-1:53.93 | mary | Motion discontinuities | LeftForeArm speed spike 507 deg/s (local median 108) (worst of 23; bones: RightHand, LeftHand, LeftForeArm, RightForeArm, RightArm, LeftArm) | < 3x the local median + 150 deg/s | a window edge, IK branch flip or a key that changes the pose between two frames | blend the windows over >= 0.2 s with continuous velocity; keep the IK pole stable | none |
| 20 | medium | 9 | 1:53.97-1:55.60 | mary | Floating hands | right hand hovers 2.4 cm from the manger for 1.7 s without a contact (worst of 2) | a hand near an object (1-6 cm) touches it or leaves within 0.5 s | a hand stops next to an object without a declared contact | either touch (declare the contact) or move the hand away within 0.5 s | none |
| 21 | medium | 9 | 1:54.80-1:56.47 | mary | Eye-before-head lead | gaze shift of 83 deg: eyes start 53 ms after the head (worst of 3) | the eyes start >= 1 frame (33 ms) before the head (human lead 20-100 ms) | eyes and head driven by the same ramp: no saccade before the head turn | eyes first (saccade 30-60 ms), head 80-150 ms later, chest 200-300 ms (Gaze.js) | possible: Gaze.js eye lead |
| 22 | medium | 9 | 1:55.13-1:56.30 | mary | Missing eye contact / lens looks | looks 110.3 deg away from joseph's face while the direction asks for a look at them | <= 15 deg from the partner's face | gaze target not reached (limits, clamps) or a lens look nobody asked for | gaze at the partner's eyes within 15 deg (eyes, then head); avoid the lens unless the direction asks for it | none |
| 23 | medium | 9 | 1:55.87-1:55.97 | mary | Motion discontinuities | LeftForeArm speed spike 411 deg/s (local median 31) (worst of 4; bones: LeftForeArm, LeftArm) | < 3x the local median + 150 deg/s | a window edge, IK branch flip or a key that changes the pose between two frames | blend the windows over >= 0.2 s with continuous velocity; keep the IK pole stable | none |
| 24 | medium | 9 | 1:55.87-1:56.43 | mary | Rigid shoulders | right arm raised 73.4 deg with the clavicle up -0.5 deg (worst of 2) | clavicle elevation >= 0.15 x (arm elevation - 30 deg) above 70 deg (scapulohumeral rhythm) | the clavicle does not take a share of the arm raise | give the clavicle 1/3 of the arm elevation above 30 deg (shrug on lift, protraction on reach) | none |

## Not measured by numbers (visual review)

- Acting intention and emotion (is the gesture the right one for the line?): visual review.
- Anticipation, follow-through and overlapping action quality (only their symptoms are measured: accelerations, pops, eye lead).
- Cloth and hair secondary motion (no simulation output to measure; garment coverage of the legs is measured).
- Eye contact needs declared intent: only gaze keys naming a person are checked, and unrequested lens looks.
- Character collisions are measured by the clipping gate (cross-referenced above), not re-measured here.
- Whether a frozen or repeated moment is intended (a held tableau) is the reviewer's call; such findings are medium/low.

---

**This tool never approves animation quality.** A PASS means only that no measured value is over a critical or high threshold. A human visual review of the
full film is required before anyone may call the motion approved. The lead answers every question below in the review notes (yes/no + timestamp of the worst moment):

1. Walking, full body from the FRONT: do the feet plant and roll heel-to-toe, is the step length right for the legs, do the hips shift onto the stance foot, do the arms swing opposite to the legs?
2. Walking, full body from the SIDE: knee bend in swing, heel strike, push-off, head steady (no bob or bounce), body leans into a start and settles after a stop?
3. Starts, stops and turns: does a step begin the walk and end it (no gliding into or out of a walk, no spin on the spot)?
4. Sitting down / standing up (or the stand-in the film uses): do the hips go back and down over the feet, hands to the seat or knees, thighs on the seat, weight forward to rise?
5. Carrying the baby: both hands under him, elbows bent and close to the body, baby against the chest, body leaning back a little to balance the load?
6. Laying down and lifting: knees bend and the hips go back (not a bow from the waist with straight arms), the baby is lowered by the body, the hands slide out without passing through him?
7. Standing idle: weight shifts from one leg to the other, breathing, small hand and head changes, nothing that loops or freezes?
8. Arms at rest: elbows a little bent, hands near the body, no straight splayed arms, no mirrored pose between two people?
9. Gaze: eyes move first, the head follows, the chest last; people look at each other when they share a moment; nobody stares into the lens by accident?
10. Contacts: hands touch what they hold (no gap, no passing through); nothing hovers beside an object?
11. Clothes: are the knees and legs readable under robes in walks and bends?
12. Overall: from a normal viewing distance, does each person read as a living person and not a puppet? (the lead names the 3 worst moments with timestamps)
