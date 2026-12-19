# V1 validation: episode 61: FAIL (PARTIAL: stage code from C:\Users\manop\AppData\Local\Temp\claude\s\381824642252\scratchpad\v1root)

Advisory for this film (not declared). Made 2026-12-17T21:11:31.445Z in 46 s: 6935 frames at 24 fps, 0:00.0-4:48.9, Manger61Stage (Motion Lab cast) (node). Counts: 104 critical, 529 high, 475 medium, 31 low.

Thresholds and their sources: tools/checks/v1-validation/README.md. Numbers never replace the watched strips (CLAUDE.md rule 13).

| Area | Status | Critical | High | Medium | Low |
|---|---|---|---|---|---|
| movement | FAIL | 0 | 27 | 22 | 1 |
| foot-sliding | FAIL | 90 | 368 | 280 | 7 |
| clipping | FAIL | 0 | 1 | 3 | 18 |
| attachment | FAIL | 1 | 6 | 7 | 0 |
| gaze | FAIL | 13 | 97 | 130 | 0 |
| animals | FAIL | 0 | 6 | 17 | 5 |
| faces | FAIL | 0 | 5 | 10 | 0 |
| contact | FAIL | 0 | 19 | 6 | 0 |

## movement: FAIL

movement: FAIL (0 critical, 27 high, 22 medium, 1 low); worst teo speed-scaled-capture 0:53.4-1:09.9: walk clip m61_toddler_walk (toddler-styled capture) played x1.35 in time

Numbers: `{"mary":{"age":"adult","leg":0.4,"walks":[],"playRate":1,"turnRateP99":0,"crouches":[]},"joseph":{"age":"adult","leg":0.44,"walks":[{"t":[72.46,73.83],"v":0.6,"cadence":2.53,"stepCm":23.9,"predStepCm":24.1,"stepRatio":0.99,"froude":0.08,"swingKneeL":73.2,"swingKneeR":73.5},{"t":[74.21,80.92],"v":0.59,"cadence":1.73,"stepCm":34.1,"predStepCm":23.8,"stepRatio":1.44,"froude":0.08,"pelvisYaw":11.9,"pelvisList":10.8,"bobLeg":0.08,"sway":10.3,"transfer":0.44,"swingKneeL":91.6,"swingKneeR":95.3},{"t":[88.33,89.71],"v":0.66,"cadence":2.53,"stepCm":26,"predStepCm":25.3,"stepRatio":1.02,"froude":0.1,"swingKneeL":70.4,"swingKneeR":73.4},{"t":[90.08,96.25],"v":0.62,"cadence":1.54,"stepCm":40.1,"predStepCm":24.5,"stepRatio":1.64,"froude":0.09,"pelvisYaw":11.9,"pelvisList":10.2,"bobLeg":0.09,"sway":8.2,"transfer":0.21,"swingKneeL":91.6,"swingKneeR":101.8}],"playRate":1,"stepCv":0.21,"turnRateP99":90,"crouches":[{"t":[83.54,84.75],"dropCm":9,"knee":82.3,"descentS":1.04,"corr":0.89}]},"ama":{"age":"child","leg":0.22,"walks":[{"t":[54.88,55.83],"v":0.44,"cadence":3.43,"stepCm":12.8,"predStepCm":12.2,"stepRatio":1.05,"froude":0.09,"swingKneeL":83.6,"swingKneeR":89.2},{"t":[56.08,66.13],"v":0.5,"cadence":2.29,"stepCm":21.8,"predStepCm":13.2,"stepRatio":1.66,"froude":0.12,"pelvisYaw":15.1,"pelvisList":13.9,"bobLeg":0.58,"sway":3,"transfer":0.36,"swingKneeL":107.8,"swingKneeR":115.1},{"t":[72.79,73.75],"v":0.44,"cadence":3.43,"stepCm":12.8,"predStepCm":12.2,"stepRatio":1.05,"froude":0.09,"swingKneeL":84.1,"swingKneeR":95.3},{"t":[74,84.83],"v":0.5,"cadence":2.3,"stepCm":21.7,"predStepCm":13.2,"stepRatio":1.64,"froude":0.12,"pelvisYaw":14.1,"pelvisList":13.9,"bobLeg":0.12,"sway":1.6,"transfer":0.43,"swingKneeL":112.9,"swingKneeR":120.2},{"t":[88.67,89.63],"v":0.44,"cadence":3.2,"stepCm":13.8,"predStepCm":12.2,"stepRatio":1.12,"froude":0.09,"swingKneeL":84.4,"swingKneeR":94.4},{"t":[89.88,98.54],"v":0.5,"cadence":2.45,"stepCm":20.3,"predStepCm":13.1,"stepRatio":1.54,"froude":0.11,"pelvisYaw":14.9,"pelvisList":13.8,"bobLeg":0.14,"sway":5.2,"transfer":0.33,"swingKneeL":112.6,"swingKneeR":118.6}],"playRate":1.3117275279068692,"stepCv":0.24,"turnRateP99":89.2,"crouches":[{"t":[4.33,5.75],"dropCm":17.1,"knee":166.2,"descentS":0.67,"corr":0.98}]},"pip":{"age":"child","leg":0.19,"walks":[{"t":[56,69.13],"v":0.47,"cadence":2.51,"stepCm":18.7,"predStepCm":11.5,"stepRatio":1.62,"froude":0.12,"pelvisYaw":14.2,"pelvisList":13.8,"bobLeg":0.74,"sway":2.7,"transfer":0.39,"swingKneeL":112.4,"swingKneeR":116.8},{"t":[73.83,83.17],"v":0.47,"cadence":2.46,"stepCm":19,"predStepCm":11.5,"stepRatio":1.66,"froude":0.12,"pelvisYaw":14.3,"pelvisList":13.8,"bobLeg":0.12,"sway":2,"transfer":0.39,"swingKneeL":112.4,"swingKneeR":120.4},{"t":[90.42,99.5],"v":0.46,"cadence":2.55,"stepCm":18.2,"predStepCm":11.4,"stepRatio":1.59,"froude":0.12,"pelvisYaw":15.1,"pelvisList":13.7,"bobLeg":0.15,"sway":3.5,"transfer":0.36,"swingKneeL":113.1,"swingKneeR":120.5},{"t":[152.58,153.75],"v":0.3,"cadence":2.77,"s`

| When | Shot | Who | Issue | Severity | Measured | Threshold |
|---|---|---|---|---|---|---|
| 0:29.8-0:30.0 |  | ama | turn-rate | medium | body turns at 136 deg/s | <= 120 deg/s (high >= 200; a 90 deg step turn takes ~1-1.5 s) |
| 0:53.4-1:09.9 |  | teo | speed-scaled-capture | high | walk clip m61_toddler_walk (toddler-styled capture) played x1.35 in time | capture played at x1 +-0.1 (time-warped gait reads as fast-forward); a toddler uses a toddler capture |
| 0:53.5-0:56.9 |  | pip+teo | lockstep | medium | 7 consecutive foot strikes of pip and teo within 2 frames | < 6 strikes in lockstep |
| 0:53.6-1:20.4 |  | teo | cadence-for-age | high | 4.28 steps/s (257/min) for a toddler | 2.2-3.4 steps/s for a toddler (Perry & Burnfield 2010; Sutherland 1980) |
| 0:54.5-1:06.7 |  | ama | speed-scaled-capture | high | walk clip walk_happy (adult capture) played x1.31 in time: an adult capture time-scaled for a child | capture played at x1 +-0.1 (time-warped gait reads as fast-forward); a child uses a child capture |
| 0:54.5-1:09.7 |  | pip | speed-scaled-capture | high | walk clip walk_happy (adult capture) played x1.41 in time: an adult capture time-scaled for a child | capture played at x1 +-0.1 (time-warped gait reads as fast-forward); a child uses a child capture |
| 0:54.9-0:55.8 |  | ama | cadence-for-age | high | 3.43 steps/s (206/min) for a child | 1.8-2.9 steps/s for a child (Perry & Burnfield 2010; Sutherland 1980) |
| 0:56.0-1:09.1 |  | pip | stride-vs-leg | high | 18.7 cm steps at 0.47 m/s, leg 19 cm: 1.62x the Froude prediction (11.5 cm, 4.07 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 0:56.1-1:06.1 |  | ama | stride-vs-leg | high | 21.8 cm steps at 0.5 m/s, leg 21.9 cm: 1.66x the Froude prediction (13.2 cm, 3.79 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 0:56.3-0:58.8 |  | ama+teo | lockstep | medium | 6 consecutive foot strikes of ama and teo within 2 frames | < 6 strikes in lockstep |
| 0:58.9-1:04.9 |  | pip+teo | lockstep | medium | 15 consecutive foot strikes of pip and teo within 2 frames | < 6 strikes in lockstep |
| 0:59.3-1:02.3 |  | ama+pip | lockstep | medium | 7 consecutive foot strikes of ama and pip within 2 frames | < 6 strikes in lockstep |
| 1:03.9-1:20.6 |  | ama+teo | lockstep | medium | 13 consecutive foot strikes of ama and teo within 2 frames | < 6 strikes in lockstep |
| 1:07.7-1:19.5 |  | pip+teo | lockstep | medium | 12 consecutive foot strikes of pip and teo within 2 frames | < 6 strikes in lockstep |
| 1:10.4-1:20.2 |  | teo | speed-scaled-capture | high | walk clip m61_toddler_walk (toddler-styled capture) played x1.35 in time | capture played at x1 +-0.1 (time-warped gait reads as fast-forward); a toddler uses a toddler capture |
| 1:12.3-1:23.8 |  | pip | speed-scaled-capture | high | walk clip walk_happy (adult capture) played x1.41 in time: an adult capture time-scaled for a child | capture played at x1 +-0.1 (time-warped gait reads as fast-forward); a child uses a child capture |
| 1:12.4-1:25.4 |  | ama | speed-scaled-capture | high | walk clip walk_happy (adult capture) played x1.31 in time: an adult capture time-scaled for a child | capture played at x1 +-0.1 (time-warped gait reads as fast-forward); a child uses a child capture |
| 1:12.5-1:13.8 |  | joseph | cadence-for-age | medium | 2.53 steps/s (152/min) for a adult | 1.4-2.2 steps/s for a adult (Perry & Burnfield 2010; Sutherland 1980) |
| 1:12.8-1:13.8 |  | ama | cadence-for-age | high | 3.43 steps/s (206/min) for a child | 1.8-2.9 steps/s for a child (Perry & Burnfield 2010; Sutherland 1980) |
| 1:13.0-1:20.9 |  | joseph+teo | lockstep | medium | 14 consecutive foot strikes of joseph and teo within 2 frames | < 6 strikes in lockstep |
| 1:13.8-1:23.2 |  | pip | stride-vs-leg | high | 19 cm steps at 0.47 m/s, leg 19 cm: 1.66x the Froude prediction (11.5 cm, 4.07 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 1:14.0-1:24.8 |  | ama | stride-vs-leg | high | 21.7 cm steps at 0.5 m/s, leg 21.9 cm: 1.64x the Froude prediction (13.2 cm, 3.79 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 1:14.0-1:24.8 |  | ama | weight-transfer | low | pelvis sways 1.6 cm p-p (0.14 of the step width) | >= 0.15 of the step width |
| 1:14.2-1:20.9 |  | joseph | stride-vs-leg | medium | 34.1 cm steps at 0.59 m/s, leg 44 cm: 1.44x the Froude prediction (23.8 cm, 2.48 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 1:15.9-1:18.9 |  | ama+pip | lockstep | medium | 7 consecutive foot strikes of ama and pip within 2 frames | < 6 strikes in lockstep |
| 1:28.3-1:39.1 |  | ama | speed-scaled-capture | high | walk clip walk_happy (adult capture) played x1.31 in time: an adult capture time-scaled for a child | capture played at x1 +-0.1 (time-warped gait reads as fast-forward); a child uses a child capture |
| 1:28.3-1:29.7 |  | joseph | cadence-for-age | medium | 2.53 steps/s (152/min) for a adult | 1.4-2.2 steps/s for a adult (Perry & Burnfield 2010; Sutherland 1980) |
| 1:28.7-1:29.6 |  | ama | cadence-for-age | medium | 3.2 steps/s (192/min) for a child | 1.8-2.9 steps/s for a child (Perry & Burnfield 2010; Sutherland 1980) |
| 1:28.9-1:40.1 |  | pip | speed-scaled-capture | high | walk clip walk_happy (adult capture) played x1.41 in time: an adult capture time-scaled for a child | capture played at x1 +-0.1 (time-warped gait reads as fast-forward); a child uses a child capture |
| 1:29.9-1:38.5 |  | ama | stride-vs-leg | medium | 20.3 cm steps at 0.5 m/s, leg 21.9 cm: 1.54x the Froude prediction (13.1 cm, 3.78 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 1:30.1-1:36.3 |  | joseph | stride-vs-leg | high | 40.1 cm steps at 0.62 m/s, leg 44 cm: 1.64x the Froude prediction (24.5 cm, 2.53 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 1:30.1-1:36.3 |  | joseph | weight-transfer | medium | pelvis does not shift over the stance foot (corr 0.21) | corr(lateral pelvis, stance side) >= 0.3 |
| 1:30.4-1:39.5 |  | pip | stride-vs-leg | medium | 18.2 cm steps at 0.46 m/s, leg 19 cm: 1.59x the Froude prediction (11.4 cm, 4.05 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 1:30.5-1:39.0 |  | teo | speed-scaled-capture | high | walk clip m61_toddler_walk (toddler-styled capture) played x1.35 in time | capture played at x1 +-0.1 (time-warped gait reads as fast-forward); a toddler uses a toddler capture |
| 1:30.6-1:39.3 |  | teo | cadence-for-age | high | 4.29 steps/s (257/min) for a toddler | 2.2-3.4 steps/s for a toddler (Perry & Burnfield 2010; Sutherland 1980) |
| 1:30.6-1:39.6 |  | pip+teo | lockstep | medium | 14 consecutive foot strikes of pip and teo within 2 frames | < 6 strikes in lockstep |
| 1:33.0-1:38.3 |  | ama+teo | lockstep | medium | 13 consecutive foot strikes of ama and teo within 2 frames | < 6 strikes in lockstep |
| 1:39.5-1:39.8 |  | ama | turn-rate | medium | body turns at 134 deg/s | <= 120 deg/s (high >= 200; a 90 deg step turn takes ~1-1.5 s) |
| 2:32.3-2:33.5 |  | pip | speed-scaled-capture | high | walk clip walk_happy (adult capture) played x1.41 in time: an adult capture time-scaled for a child | capture played at x1 +-0.1 (time-warped gait reads as fast-forward); a child uses a child capture |
| 2:32.3-2:33.5 |  | pip | stretched-stride | high | route / captured distance k = 0.658: every stride squeezed 34% | k 1 +-0.1 |
| 2:37.7-2:38.0 |  | pip | turn-rate | medium | body turns at 138 deg/s | <= 120 deg/s (high >= 200; a 90 deg step turn takes ~1-1.5 s) |
| 2:38.6-2:39.7 |  | pip | speed-scaled-capture | high | walk clip walk_happy (adult capture) played x1.41 in time: an adult capture time-scaled for a child | capture played at x1 +-0.1 (time-warped gait reads as fast-forward); a child uses a child capture |
| 2:38.6-2:39.7 |  | pip | stretched-stride | high | route / captured distance k = 0.688: every stride squeezed 31% | k 1 +-0.1 |
| 2:40.3-2:41.0 |  | ama | speed-scaled-capture | high | walk clip walk_happy (adult capture) played x1.31 in time: an adult capture time-scaled for a child | capture played at x1 +-0.1 (time-warped gait reads as fast-forward); a child uses a child capture |
| 2:40.3-2:41.0 |  | ama | stretched-stride | high | route / captured distance k = 0.471: every stride squeezed 53% | k 1 +-0.1 |
| 2:46.8-2:46.9 |  | ama | turn-rate | medium | body turns at 128 deg/s | <= 120 deg/s (high >= 200; a 90 deg step turn takes ~1-1.5 s) |
| 2:47.7-2:48.4 |  | ama | speed-scaled-capture | high | walk clip walk_happy (adult capture) played x1.31 in time: an adult capture time-scaled for a child | capture played at x1 +-0.1 (time-warped gait reads as fast-forward); a child uses a child capture |
| 2:47.7-2:48.4 |  | ama | stretched-stride | high | route / captured distance k = 0.519: every stride squeezed 48% | k 1 +-0.1 |
| 3:15.1-3:15.3 |  | teo | turn-rate | medium | body turns at 127 deg/s | <= 120 deg/s (high >= 200; a 90 deg step turn takes ~1-1.5 s) |
| 3:16.0-3:16.8 |  | teo | speed-scaled-capture | high | walk clip m61_toddler_walk (toddler-styled capture) played x1.35 in time | capture played at x1 +-0.1 (time-warped gait reads as fast-forward); a toddler uses a toddler capture |

Not measured: Anticipation and follow-through quality are judged in 12 fps strips (only their symptoms are measured: crouch timing, turn rate, pops in motion-qa).

## foot-sliding: FAIL

foot-sliding: FAIL (90 critical, 368 high, 280 medium, 7 low); worst mary foot-slide 0:00.0-0:29.4: right foot drifts 6.1 cm from where it planted, in one stance of 18.21 s (peak 0.9 cm/frame)

Numbers: `{"mary":{"Left":{"stances":8,"slidingStances":8,"worstStepCm":4.1,"worstFrameCm":1.3,"worstFrameAt":20.83,"skatingPct":0.7},"Right":{"stances":4,"slidingStances":4,"worstStepCm":6.1,"worstFrameCm":0.9,"worstFrameAt":29.38,"skatingPct":0.2}},"joseph":{"Left":{"stances":20,"slidingStances":20,"worstStepCm":26.2,"worstFrameCm":10.9,"worstFrameAt":95.13,"skatingPct":1.4},"Right":{"stances":18,"slidingStances":18,"worstStepCm":27.7,"worstFrameCm":4.5,"worstFrameAt":77.71,"skatingPct":1.3}},"ama":{"Left":{"stances":47,"slidingStances":22,"worstStepCm":17.5,"worstFrameCm":2.9,"worstFrameAt":160.58,"skatingPct":1.2},"Right":{"stances":46,"slidingStances":31,"worstStepCm":18.8,"worstFrameCm":3.9,"worstFrameAt":55.83,"skatingPct":1.1}},"pip":{"Left":{"stances":106,"slidingStances":70,"worstStepCm":15.7,"worstFrameCm":3.2,"worstFrameAt":152.63,"skatingPct":4.9},"Right":{"stances":72,"slidingStances":56,"worstStepCm":7.9,"worstFrameCm":3.3,"worstFrameAt":90.17,"skatingPct":1.3}},"teo":{"Left":{"stances":144,"slidingStances":124,"worstStepCm":17.3,"worstFrameCm":2.4,"worstFrameAt":190.67,"skatingPct":6.1},"Right":{"stances":103,"slidingStances":96,"worstStepCm":16.8,"worstFrameCm":2.3,"worstFrameAt":264.38,"skatingPct":2.6}},"biscuit":{"FL":{"stances":35,"slidingStances":33,"worstStepCm":13,"worstFrameCm":8.7,"worstFrameAt":57,"skatingPct":15.4},"FR":{"stances":36,"slidingStances":33,"worstStepCm":12.5,"worstFrameCm":8.7,"worstFrameAt":57,"skatingPct":17.3},"BL":{"stances":35,"slidingStances":28,"worstStepCm":13.4,"worstFrameCm":8.8,"worstFrameAt":57,"skatingPct":1.9},"BR":{"stances":34,"slidingStances":29,"worstStepCm":12.4,"worstFrameCm":8.8,"worstFrameAt":57,"skatingPct":1.7}},"pepper":{"FL":{"stances":1,"slidingStances":1,"worstStepCm":2.2,"worstFrameCm":0.9,"worstFrameAt":113.71,"skatingPct":6.2},"FR":{"stances":1,"slidingStances":1,"worstStepCm":3.1,"worstFrameCm":1.1,"worstFrameAt":113.71,"skatingPct":9.2},"BL":{"stances":1,"slidingStances":0,"worstStepCm":0.7,"worstFrameCm":0.2,"worstFrameAt":113.71,"skatingPct":0},"BR":{"stances":1,"slidingStances":0,"worstStepCm":0.7,"worstFrameCm":0.2,"worstFrameAt":113.71,"skatingPct":0}},"cow":{"FL":{"stances":1,"slidingStances":0,"worstStepCm":0,"worstFrameCm":0,"worstFrameAt":0,"skatingPct":0},"FR":{"stances":1,"slidingStances":0,"worstStepCm":0,"worstFrameCm":0,"worstFrameAt":0,"skatingPct":0},"BL":{"stances":1,"slidingStances":0,"worstStepCm":0.1,"worstFrameCm":0,"worstFrameAt":1.63,"skatingPct":0},"BR":{"stances":1,"slidingStances":0,"worstStepCm":0,"worstFrameCm":0,"worstFrameAt":0,"skatingPct":0}},"lamb":{"FL":{"stances":6,"slidingStances":4,"worstStepCm":11.6,"worstFrameCm":6.1,"worstFrameAt":186,"skatingPct":0.2},"FR":{"stances":5,"slidingStances":3,"worstStepCm":9.8,"worstFrameCm":9.8,"worstFrameAt":186,"skatingPct":0.1},"BL":{"stances":5,"slidingStances":3,"worstStepCm":14.4,"worstFrameCm":8.2,"worstFrameAt":186,"skatingPct":0.2},"BR":{"stances":6,"slidingStances":3,"worstStepCm":16.7,"worstFrameCm":16`

| When | Shot | Who | Issue | Severity | Measured | Threshold |
|---|---|---|---|---|---|---|
| 0:00.0-0:29.4 |  | mary | foot-slide | critical | right foot drifts 6.1 cm from where it planted, in one stance of 18.21 s (peak 0.9 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:00.0-1:11.7 |  | joseph | foot-slide | critical | right foot drifts 5.3 cm from where it planted, in one stance of 71.75 s (peak 0.3 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:00.0-0:54.9 |  | ama | foot-slide | critical | left foot drifts 12.7 cm from where it planted, in one stance of 54.96 s (peak 1.9 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:00.0-0:55.2 |  | ama | foot-slide | critical | right foot drifts 18.8 cm from where it planted, in one stance of 55.21 s (peak 1.5 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:00.0-0:44.2 |  | pip | foot-slide | critical | right foot drifts 5.4 cm from where it planted, in one stance of 19.83 s (peak 1.1 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:00.0-0:58.5 |  | biscuit | foot-slide | critical | BL paw drifts 13.4 cm from where it planted, in one stance of 58.5 s (peak 8.8 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:00.0-0:59.2 |  | biscuit | foot-slide | critical | BR paw drifts 12.4 cm from where it planted, in one stance of 59.25 s (peak 8.8 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:00.0-3:06.1 |  | lamb | foot-slide | critical | FL hoof drifts 6.9 cm from where it planted, in one stance of 186.13 s (peak 6.1 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:00.0-3:06.8 |  | lamb | foot-slide | critical | FR hoof drifts 9.8 cm from where it planted, in one stance of 186.79 s (peak 9.8 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:00.0-3:06.9 |  | lamb | foot-slide | critical | BL hoof drifts 8.2 cm from where it planted, in one stance of 186.92 s (peak 8.2 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:00.0-3:06.5 |  | lamb | foot-slide | critical | BR hoof drifts 16.7 cm from where it planted, in one stance of 186.58 s (peak 16.7 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:00.0-0:00.5 |  | mary | foot-slide | high | left foot drifts 4.1 cm from where it planted, in one stance of 0.58 s (peak 1.1 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:00.0-0:29.4 |  | mary | foot-spin | high | right foot turns 57.9 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:00.0-1:10.9 |  | joseph | foot-slide | high | left foot drifts 4.1 cm from where it planted, in one stance of 70.96 s (peak 1.5 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:00.0-1:10.9 |  | joseph | foot-spin | high | left foot turns 55.9 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:00.0-1:11.7 |  | joseph | foot-spin | high | right foot turns 86.6 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:00.0-0:54.9 |  | ama | foot-spin | high | left foot turns 128.1 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:00.0-0:55.2 |  | ama | foot-spin | high | right foot turns 177.9 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:00.0-0:01.0 |  | pip | foot-slide | high | left foot drifts 2.8 cm from where it planted, in one stance of 1.04 s (peak 0.6 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:00.0-0:44.2 |  | pip | foot-spin | high | right foot turns 64.5 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:00.0-0:01.5 |  | teo | foot-slide | high | left foot drifts 2.8 cm from where it planted, in one stance of 1.54 s (peak 0.5 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:00.0-0:12.0 |  | teo | foot-slide | high | right foot drifts 2.8 cm from where it planted, in one stance of 12 s (peak 0.4 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:00.0-0:12.0 |  | teo | foot-spin | high | right foot turns 47.2 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:00.0-4:48.9 |  | pip | skating-ratio | medium | left foot: 4.9% of planted frames slide > 0.5 cm/frame | <= 2% of planted frames |
| 0:00.0-4:48.9 |  | teo | skating-ratio | medium | left foot: 6.1% of planted frames slide > 0.5 cm/frame | <= 2% of planted frames |
| 0:00.0-4:48.9 |  | teo | skating-ratio | medium | right foot: 2.6% of planted frames slide > 0.5 cm/frame | <= 2% of planted frames |
| 0:00.0-4:48.9 |  | biscuit | skating-ratio | medium | FL paw: 15.4% of planted frames slide > 0.5 cm/frame | <= 2% of planted frames |
| 0:00.0-4:48.9 |  | biscuit | skating-ratio | medium | FR paw: 17.3% of planted frames slide > 0.5 cm/frame | <= 2% of planted frames |
| 0:00.0-4:48.9 |  | pepper | skating-ratio | medium | FL paw: 6.2% of planted frames slide > 0.5 cm/frame | <= 2% of planted frames |
| 0:00.0-4:48.9 |  | pepper | skating-ratio | medium | FR paw: 9.2% of planted frames slide > 0.5 cm/frame | <= 2% of planted frames |
| 0:01.5-0:02.6 |  | mary | foot-slide | high | left foot drifts 3.6 cm from where it planted, in one stance of 1.21 s (peak 1.2 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:01.8-0:03.1 |  | pip | foot-slide | high | left foot drifts 2 cm from where it planted, in one stance of 1.29 s (peak 0.9 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:01.8-0:03.1 |  | pip | foot-spin | medium | left foot turns 15.6 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:02.3-0:03.6 |  | teo | foot-spin | high | left foot turns 23.8 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:02.3-0:03.6 |  | teo | foot-slide | medium | left foot drifts 1.5 cm from where it planted, in one stance of 1.38 s (peak 0.9 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:03.5-0:09.7 |  | mary | foot-slide | high | left foot drifts 3.1 cm from where it planted, in one stance of 6.17 s (peak 1.1 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:03.9-0:13.8 |  | pip | foot-slide | medium | left foot drifts 1.3 cm from where it planted, in one stance of 9.88 s (peak 0.7 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:10.6-0:11.8 |  | mary | foot-slide | high | left foot drifts 3.4 cm from where it planted, in one stance of 1.17 s (peak 1.3 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:11.4-0:12.2 |  | teo | foot-spin | high | left foot turns 53.7 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:11.4-0:12.2 |  | teo | foot-slide | medium | left foot drifts 1.4 cm from where it planted, in one stance of 0.88 s (peak 0.9 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:12.1-0:27.5 |  | teo | foot-slide | critical | right foot drifts 5.6 cm from where it planted, in one stance of 15.46 s (peak 1.7 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:12.1-0:27.5 |  | teo | foot-spin | high | right foot turns 68.2 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:12.3-0:14.6 |  | teo | foot-slide | high | left foot drifts 4.9 cm from where it planted, in one stance of 2.29 s (peak 1.1 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:12.3-0:14.6 |  | teo | foot-spin | high | left foot turns 83.5 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:12.7-0:18.8 |  | mary | foot-slide | high | left foot drifts 2.4 cm from where it planted, in one stance of 6.13 s (peak 1.1 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:13.0-0:16.5 |  | biscuit | foot-slide | high | FL paw drifts 2.7 cm from where it planted, in one stance of 3.54 s (peak 0.5 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:13.0-0:16.5 |  | biscuit | foot-slide | high | FR paw drifts 2.7 cm from where it planted, in one stance of 3.54 s (peak 0.5 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:14.5-0:15.8 |  | pip | foot-slide | medium | left foot drifts 1.1 cm from where it planted, in one stance of 1.33 s (peak 0.9 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:14.5-0:15.8 |  | pip | foot-spin | medium | left foot turns 12.6 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:14.7-0:17.0 |  | teo | foot-slide | high | left foot drifts 1.8 cm from where it planted, in one stance of 2.38 s (peak 0.5 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:14.7-0:17.0 |  | teo | foot-spin | medium | left foot turns 13.8 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:16.6-0:22.9 |  | pip | foot-slide | medium | left foot drifts 1.2 cm from where it planted, in one stance of 6.29 s (peak 0.6 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:17.8-0:19.1 |  | teo | foot-slide | high | left foot drifts 1.8 cm from where it planted, in one stance of 1.38 s (peak 0.9 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:17.8-0:19.1 |  | teo | foot-spin | high | left foot turns 23.2 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:19.8-0:20.9 |  | mary | foot-slide | high | left foot drifts 3.6 cm from where it planted, in one stance of 1.17 s (peak 1.3 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:19.9-0:26.2 |  | teo | foot-slide | medium | left foot drifts 1 cm from where it planted, in one stance of 6.33 s (peak 0.5 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:21.8-0:27.9 |  | mary | foot-slide | high | left foot drifts 2.6 cm from where it planted, in one stance of 6.13 s (peak 1.1 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:23.7-0:25.0 |  | pip | foot-slide | high | left foot drifts 1.8 cm from where it planted, in one stance of 1.29 s (peak 0.9 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:23.7-0:25.0 |  | pip | foot-spin | medium | left foot turns 14 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:25.8-0:33.6 |  | pip | foot-slide | high | left foot drifts 4.9 cm from where it planted, in one stance of 7.88 s (peak 0.6 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:25.8-0:33.6 |  | pip | foot-spin | high | left foot turns 66.9 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:26.9-0:28.3 |  | teo | foot-slide | high | left foot drifts 2.2 cm from where it planted, in one stance of 1.38 s (peak 0.9 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:26.9-0:28.3 |  | teo | foot-spin | medium | left foot turns 15.4 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:27.7-0:34.5 |  | teo | foot-slide | critical | right foot drifts 5.5 cm from where it planted, in one stance of 6.88 s (peak 1.4 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:27.7-0:34.5 |  | teo | foot-spin | high | right foot turns 179.6 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:28.9-4:48.9 |  | mary | foot-slide | high | left foot drifts 3.5 cm from where it planted, in one stance of 260.08 s (peak 1.1 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:28.9-4:48.9 |  | mary | foot-spin | high | left foot turns 86.3 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:29.0-0:30.5 |  | teo | foot-slide | high | left foot drifts 4.8 cm from where it planted, in one stance of 1.58 s (peak 0.3 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:29.0-0:30.5 |  | teo | foot-spin | high | left foot turns 132 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:29.5-4:48.9 |  | mary | foot-slide | high | right foot drifts 2 cm from where it planted, in one stance of 259.46 s (peak 0.3 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:29.5-4:48.9 |  | mary | foot-spin | high | right foot turns 20.3 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:30.7-0:32.7 |  | teo | foot-slide | high | left foot drifts 2.1 cm from where it planted, in one stance of 2.08 s (peak 0.4 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:33.2-0:34.2 |  | teo | foot-slide | high | left foot drifts 4 cm from where it planted, in one stance of 1 s (peak 2.2 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:34.4-0:40.9 |  | teo | foot-slide | critical | left foot drifts 5.5 cm from where it planted, in one stance of 6.58 s (peak 1.7 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:34.4-0:40.9 |  | teo | foot-spin | medium | left foot turns 13.4 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:34.5-0:35.7 |  | pip | foot-slide | high | left foot drifts 2.2 cm from where it planted, in one stance of 1.29 s (peak 0.9 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:34.5-0:35.7 |  | pip | foot-spin | medium | left foot turns 15.5 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:34.6-0:42.2 |  | teo | foot-slide | high | right foot drifts 4.8 cm from where it planted, in one stance of 7.63 s (peak 1.2 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:34.6-0:42.2 |  | teo | foot-spin | high | right foot turns 33.1 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:36.5-0:42.8 |  | pip | foot-slide | medium | left foot drifts 1.2 cm from where it planted, in one stance of 6.29 s (peak 0.5 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:41.7-0:43.0 |  | teo | foot-spin | high | left foot turns 20.1 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:42.4-0:53.8 |  | teo | foot-slide | high | right foot drifts 4 cm from where it planted, in one stance of 2.29 s (peak 1.4 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:42.4-0:53.8 |  | teo | foot-spin | high | right foot turns 65.3 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:43.6-0:44.9 |  | pip | foot-slide | high | left foot drifts 1.6 cm from where it planted, in one stance of 1.33 s (peak 0.9 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:43.6-0:44.9 |  | pip | foot-spin | medium | left foot turns 17.4 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:44.3-0:55.1 |  | pip | foot-slide | critical | right foot drifts 7.9 cm from where it planted, in one stance of 1.79 s (peak 1.3 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:44.3-0:55.1 |  | pip | foot-spin | high | right foot turns 70.5 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:45.7-0:51.9 |  | pip | foot-slide | medium | left foot drifts 1.1 cm from where it planted, in one stance of 6.29 s (peak 0.5 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:50.8-0:52.1 |  | teo | foot-spin | high | left foot turns 22.3 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:50.8-0:52.1 |  | teo | foot-slide | medium | left foot drifts 1.2 cm from where it planted, in one stance of 1.38 s (peak 0.9 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:52.7-0:54.0 |  | pip | foot-spin | medium | left foot turns 19.3 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:52.9-0:53.6 |  | teo | foot-spin | medium | left foot turns 10.3 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:53.8-0:54.0 |  | teo | foot-slide | high | left foot drifts 2 cm from where it planted, in one stance of 0.29 s (peak 1.5 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:54.0-0:54.2 |  | teo | foot-slide | medium | right foot drifts 1.1 cm from where it planted, in one stance of 0.29 s (peak 0.7 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:54.2-0:54.5 |  | teo | foot-slide | high | left foot drifts 1.8 cm from where it planted, in one stance of 0.29 s (peak 1.2 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:54.5-0:54.7 |  | teo | foot-slide | medium | right foot drifts 1.4 cm from where it planted, in one stance of 0.25 s (peak 0.8 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:54.7-0:54.9 |  | teo | foot-slide | high | left foot drifts 1.6 cm from where it planted, in one stance of 0.29 s (peak 0.9 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:54.7-0:54.9 |  | pip | foot-slide | medium | left foot drifts 1.2 cm from where it planted, in one stance of 0.21 s (peak 1.2 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:54.9-0:55.1 |  | teo | foot-slide | medium | right foot drifts 1.5 cm from where it planted, in one stance of 0.25 s (peak 0.8 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:55.1-0:55.5 |  | ama | foot-slide | critical | left foot drifts 5.1 cm from where it planted, in one stance of 0.42 s (peak 2.8 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:55.1-0:55.4 |  | pip | foot-slide | high | left foot drifts 1.8 cm from where it planted, in one stance of 0.33 s (peak 1.6 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:55.1-0:55.4 |  | teo | foot-slide | high | left foot drifts 3.6 cm from where it planted, in one stance of 0.33 s (peak 2.2 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:55.4-0:55.9 |  | pip | foot-slide | critical | right foot drifts 5.7 cm from where it planted, in one stance of 0.58 s (peak 3.2 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:55.5-0:55.9 |  | ama | foot-slide | critical | right foot drifts 6.1 cm from where it planted, in one stance of 0.5 s (peak 3.9 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:55.6-0:55.9 |  | teo | foot-slide | high | left foot drifts 2.2 cm from where it planted, in one stance of 0.29 s (peak 1.7 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:55.7-0:56.2 |  | pip | foot-slide | high | left foot drifts 4.8 cm from where it planted, in one stance of 0.54 s (peak 1.1 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:55.7-0:56.2 |  | pip | foot-spin | high | left foot turns 28.4 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:55.8-0:56.3 |  | ama | foot-slide | high | left foot drifts 4.9 cm from where it planted, in one stance of 0.54 s (peak 0.7 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:55.8-0:56.3 |  | ama | foot-spin | high | left foot turns 27.4 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:56.1-0:56.3 |  | teo | foot-slide | high | left foot drifts 1.6 cm from where it planted, in one stance of 0.29 s (peak 1 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:56.5-0:56.8 |  | teo | foot-slide | medium | left foot drifts 1.4 cm from where it planted, in one stance of 0.29 s (peak 0.8 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:56.6-0:59.2 |  | biscuit | foot-slide | critical | FL paw drifts 13 cm from where it planted, in one stance of 2.63 s (peak 8.7 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:56.6-0:58.5 |  | biscuit | foot-slide | critical | FR paw drifts 9.8 cm from where it planted, in one stance of 1.88 s (peak 8.7 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:56.8-0:57.0 |  | teo | foot-slide | medium | right foot drifts 1.1 cm from where it planted, in one stance of 0.25 s (peak 0.8 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:56.9-0:57.3 |  | pip | foot-slide | medium | right foot drifts 1 cm from where it planted, in one stance of 0.46 s (peak 0.4 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:57.0-0:57.3 |  | teo | foot-slide | high | left foot drifts 3.3 cm from where it planted, in one stance of 0.33 s (peak 2.1 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:57.5-0:57.8 |  | teo | foot-slide | high | left foot drifts 2 cm from where it planted, in one stance of 0.29 s (peak 1.6 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:57.5-0:58.0 |  | ama | foot-slide | high | left foot drifts 1.6 cm from where it planted, in one stance of 0.46 s (peak 0.7 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:57.5-0:58.0 |  | ama | foot-spin | medium | left foot turns 10.6 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:57.7-0:58.0 |  | teo | foot-slide | high | right foot drifts 1.9 cm from where it planted, in one stance of 0.33 s (peak 2.1 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| ... 625 more in report.json | | | | | | |

Not measured: Feet hidden under a robe still count (the slide is in the skeleton); whether it is visible is the strip review.

## clipping: FAIL

clipping: FAIL (0 critical, 1 high, 3 medium, 18 low); worst pepper below-floor 1:53.7-1:56.4: BL paw 3.3 cm below the floor

Numbers: `{"gate":{"status":"PASS","at":"2026-12-17T19:42:20.222Z","counts":{"faults":16,"visibleFaults":0,"confirmedFaults":0,"findings":18,"visible":0,"confirmed":0,"waived":0,"hidden":18,"hiddenBehindEdge":0,"declaredContacts":5},"frames":6935,"fps":24,"tauCm":{"self":1.5,"handHand":2.5,"body":1.5,"prop":1.5,"set":1.5,"ground":2,"layer":1.5},"partial":null},"waivers":0,"belowFloorCm":{"mary.Left":0,"mary.Right":0,"joseph.Left":0,"joseph.Right":0,"ama.Left":0,"ama.Right":0,"pip.Left":0,"pip.Right":0,"teo.Left":0,"teo.Right":0,"biscuit.FL":0,"biscuit.FR":0,"biscuit.BL":2.6,"biscuit.BR":2.6,"pepper.FL":2.5,"pepper.FR":2.5,"pepper.BL":3.3,"pepper.BR":3.3,"cow.FL":0,"cow.FR":0,"cow.BL":0,"cow.BR":0,"lamb.FL":0,"lamb.FR":0,"lamb.BL":0,"lamb.BR":0}}`

| When | Shot | Who | Issue | Severity | Measured | Threshold |
|---|---|---|---|---|---|---|
| 0:05.4-0:05.4 | 3 | ama | clip:acc | low | right thigh / m_g_tunic 1.8 cm (hidden from the shot camera) (s2:acc:ama~ama:m_g_tunic@5.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:13.0-0:13.1 | 5 | teo | clip:self | low | left forearm / head 1.7 cm (hidden from the shot camera) (s4:self:teo~teo@13.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:13.4-0:13.4 | 5 | teo | clip:acc | low | right thigh / m_g_tunic 1.6 cm (hidden from the shot camera) (s4:acc:teo~teo:m_g_tunic@13.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:07.5-1:07.5 | 19 | joseph | clip:self | low | left thigh / right thigh 1.5 cm (hidden from the shot camera) (s18:self:joseph~joseph@67.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:09.5-1:09.8 | 20 | pip | clip:self | low | left forearm / torso 1.7 cm (hidden from the shot camera) (s19:self:pip~pip@69.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:24.3-1:24.3 | 24 | joseph | clip:acc | low | right thigh / m_g_cloak 3 cm (hidden from the shot camera) (s23:acc:joseph~joseph:m_g_cloak@84.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:34.3-1:34.5 | 26 | teo+set | clip:cs | low | right foot / manger61 @(-1.4,0.0,-4.5) 1.8 cm (hidden from the shot camera) (s25:cs:teo~set:manger61@94.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:48.8-1:49.0 | 30 | joseph+ama | clip:cc | low | left hand / head 2.5 cm (hidden from the shot camera) (s29:cc:ama~joseph@108.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:53.7-1:56.4 | 31 | pepper | below-floor | high | BL paw 3.3 cm below the floor | <= 1.5 cm (gate floors 2 cm) |
| 1:56.7-1:57.0 | 32 | pepper | clip:acc | low | torso / m_bib 2.1 cm (hidden from the shot camera) (s31:acc:pepper~pepper:m_bib@116.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:30.2-2:30.4 | 40 | biscuit | below-floor | medium | BL paw 2.6 cm below the floor | <= 1.5 cm (gate floors 2 cm) |
| 2:35.9-2:36.2 | 42 | pip+set | clip:cs | low | left hand / manger61 @(0.7,0.5,-6.3) 1.9 cm (hidden from the shot camera) (s41:cs:pip~set:manger61@156.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:46.8-2:46.9 | 45 | ama+joseph | clip:cc | low | head / left forearm 2 cm (hidden from the shot camera) (s44:cc:ama~joseph@166.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:48.7-2:48.9 | 45 | ama | clip:self | low | right foot / left foot 2.3 cm (hidden from the shot camera) (s44:self:ama~ama@168.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:49.0-2:49.1 | 45 | ama+manger58-cow | clip:cc | low | head / other 1.6 cm (hidden from the shot camera) (s44:cc:ama~manger58-cow@169.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 3:08.6-3:08.6 | 49 | teo | clip:self | low | left foot / right foot 1.7 cm (hidden from the shot camera) (s48:self:teo~teo@188.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 3:09.3-3:09.3 | 49 | teo | clip:self | low | left forearm / torso 1.6 cm (hidden from the shot camera) (s48:self:teo~teo@189.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 3:21.5-3:22.5 | 53 | ama | clip:self | low | right forearm / torso 1.6 cm (hidden from the shot camera) (s52:self:ama~ama@201.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 3:23.0-3:27.1 | 54 | camera+set | clip:near | low | near plane / manger61 @(0.0,2.3,-5.6) 11.8 cm (hidden from the shot camera) (s53:near:camera~set:manger61@203.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 3:52.1-3:52.1 | 60 | teo+set | clip:cs | low | left hand / manger61 @(-0.7,0.5,-6.3) 1.6 cm (hidden from the shot camera) (s59:cs:teo~set:manger61@232.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 3:53.9-3:54.0 | 60 | biscuit | below-floor | medium | BL paw 2.6 cm below the floor | <= 1.5 cm (gate floors 2 cm) |
| 3:58.3-3:58.4 | 61 | biscuit | below-floor | medium | BL paw 2.3 cm below the floor | <= 1.5 cm (gate floors 2 cm) |

Not measured: Clipping report freshness against the served build and direction was not checked (studio server not reachable from this run); preview.mjs and release-gate.mjs check it. Mesh-against-mesh interpenetration is measured by the clipping gate only (not re-measured here).

## attachment: FAIL

attachment: FAIL (1 critical, 6 high, 7 medium, 0 low); worst teo grip-gap 0:33.8-0:37.6: toy 7.1 cm off teo's left hand while carried

Numbers: `{"baby":{"heldFrames":742,"worstGripCm":2.2,"worstGripAt":25.17,"floatCmMax":26.4,"holds":[{"who":"mary","hand":"both","t":[0,30.88],"lagFrames":0,"lagCorr":0.99,"slipCm":0.8}]},"posy":{"heldFrames":3768,"worstGripCm":0,"worstGripAt":null,"floatCmMax":2,"holds":[{"who":"ama","hand":"Right","t":[6.17,163.08],"lagFrames":0,"lagCorr":0.96,"slipCm":0.3}]},"loaf":{"heldFrames":3444,"worstGripCm":1.7,"worstGripAt":10.33,"floatCmMax":4.2,"holds":[{"who":"pip","hand":"both","t":[10.38,153.79],"lagFrames":0,"lagCorr":1,"slipCm":0}]},"toy":{"heldFrames":4332,"worstGripCm":7.1,"worstGripAt":37.58,"floatCmMax":3,"holds":[{"who":"teo","hand":"both","t":[14.17,32.79],"lagFrames":0,"lagCorr":0.97,"slipCm":0},{"who":"teo","hand":"Left","t":[33.88,37.58],"lagFrames":0,"lagCorr":0.85,"slipCm":8.1},{"who":"teo","hand":"both","t":[38.67,196.58],"lagFrames":0,"lagCorr":0.99,"slipCm":0.1}]},"babyCarry":{"frames":696,"headSupportCmMax":18.5,"palmGapCmMax":2.2}}`

| When | Shot | Who | Issue | Severity | Measured | Threshold |
|---|---|---|---|---|---|---|
| 0:00.0-0:29.0 | 1 | mary | baby-head-unsupported | high | nearest supporting forearm or palm 18.5 cm from the baby's head while carried | <= 8 cm (a newborn's head and neck are always supported) |
| 0:00.0-0:10.7 | 1 | mary | grip-gap | medium | baby 2.2 cm off mary's hands while carried | palm surface <= 1.5 cm from the object (high >= 3; user: <= 3 cm) |
| 0:00.0-0:04.6 | 1 | posy | floating-object | medium | posy rests 2 cm above the surface below it, not held | <= 1.5 cm above its support when put down |
| 0:10.3-2:33.8 | 3 | pip | grip-gap | medium | loaf 1.7 cm off pip's hands while carried | palm surface <= 1.5 cm from the object (high >= 3; user: <= 3 cm) |
| 0:11.6-0:30.9 | 4 | mary | grip-gap | medium | baby 2.2 cm off mary's hands while carried | palm surface <= 1.5 cm from the object (high >= 3; user: <= 3 cm) |
| 0:14.1-0:32.8 | 4 | teo | grip-gap | high | toy 3.9 cm off teo's hands while carried | palm surface <= 1.5 cm from the object (high >= 3; user: <= 3 cm) |
| 0:31.0-0:31.3 | 8 | baby | sunk-object | medium | baby bottom 4.9 cm below the surface it rests on | <= 1.5 cm |
| 0:31.3-4:48.9 | 8 | baby | floating-object | high | baby rests 26.4 cm above the surface below it, not held | <= 1.5 cm above its support when put down |
| 0:33.8-0:37.6 | 9 | teo | grip-gap | critical | toy 7.1 cm off teo's left hand while carried | palm surface <= 1.5 cm from the object (high >= 3; user: <= 3 cm) |
| 0:33.9-0:37.6 | 9 | teo | grip-slip | medium | toy: palm-to-surface distance changes 8.1 cm during one hold | <= 3 cm p-p (the object does not move in the hand) |
| 0:38.6-3:16.6 | 10 | teo | grip-gap | high | toy 4 cm off teo's hands while carried | palm surface <= 1.5 cm from the object (high >= 3; user: <= 3 cm) |
| 2:34.6-4:48.9 | 41 | loaf | floating-object | high | loaf rests 4.2 cm above the surface below it, not held | <= 1.5 cm above its support when put down |
| 2:43.9-4:48.9 | 43 | posy | sunk-object | medium | posy bottom 4.5 cm below the surface it rests on | <= 1.5 cm |
| 3:18.3-4:48.9 | 51 | toy | floating-object | high | toy rests 3 cm above the surface below it, not held | <= 1.5 cm above its support when put down |

Not measured: Finger closure round a held object (no finger contact model): close stills.

## gaze: FAIL

gaze: FAIL (13 critical, 97 high, 130 medium, 0 low); worst ama head-snap 0:16.2-0:16.2: head turns at 896 deg/s

Numbers: `{"mary":{"targetFrames":6543,"hitRate":0.03,"headHitRate":0.06,"gazeFrom":"eyes","tolDeg":12,"medianErrDeg":25.7,"switches":23,"latencyMedianS":0.38,"eyeTargetCorr":-0.01,"headSpeedMax":814.8},"joseph":{"targetFrames":6074,"hitRate":0.22,"headHitRate":0.98,"gazeFrom":"eyes","tolDeg":12,"medianErrDeg":15.2,"switches":36,"latencyMedianS":0.92,"eyeTargetCorr":0.04,"headSpeedMax":714.1},"ama":{"targetFrames":5363,"hitRate":0.64,"headHitRate":0.81,"gazeFrom":"eyes","tolDeg":12,"medianErrDeg":9,"switches":129,"latencyMedianS":0,"eyeTargetCorr":0.11,"headSpeedMax":1176.5},"pip":{"targetFrames":5428,"hitRate":0.61,"headHitRate":0.85,"gazeFrom":"eyes","tolDeg":12,"medianErrDeg":9.4,"switches":121,"latencyMedianS":0.04,"eyeTargetCorr":-0.03,"headSpeedMax":1195.6},"teo":{"targetFrames":5290,"hitRate":0.28,"headHitRate":0.42,"gazeFrom":"eyes","tolDeg":12,"medianErrDeg":27.2,"switches":113,"latencyMedianS":1.13,"eyeTargetCorr":-0.22,"headSpeedMax":1137.2}}`

| When | Shot | Who | Issue | Severity | Measured | Threshold |
|---|---|---|---|---|---|---|
| 0:00.0-4:48.9 |  | mary | gaze-hit-rate | high | eyes (estimated from shape keys) on the declared target in 3% of settled frames (head within 20 deg: 6%) | >= 80% within 12 deg (eyes) |
| 0:00.0-4:48.9 |  | teo | gaze-hit-rate | high | eyes (estimated from shape keys) on the declared target in 28% of settled frames (head within 20 deg: 42%) | >= 80% within 12 deg (eyes) |
| 0:00.0-0:00.0 | 1 | teo | head-snap | high | head turns at 320 deg/s | <= 300 deg/s |
| 0:00.0-4:48.9 |  | mary | eyes-not-tracking | medium | eye yaw follows the target's direction at corr -0.01: the eyes wander on their own | corr >= 0.3 (target-based eyes: the eyes lead and hold the target) |
| 0:00.0-4:48.9 |  | joseph | gaze-hit-rate | medium | eyes (estimated from shape keys) on the declared target in 22% of settled frames (head within 20 deg: 98%) | >= 80% within 12 deg (eyes) |
| 0:00.0-4:48.9 |  | joseph | eyes-not-tracking | medium | eye yaw follows the target's direction at corr 0.04: the eyes wander on their own | corr >= 0.3 (target-based eyes: the eyes lead and hold the target) |
| 0:00.0-4:48.9 |  | ama | gaze-hit-rate | medium | eyes (estimated from shape keys) on the declared target in 64% of settled frames (head within 20 deg: 81%) | >= 80% within 12 deg (eyes) |
| 0:00.0-4:48.9 |  | ama | eyes-not-tracking | medium | eye yaw follows the target's direction at corr 0.11: the eyes wander on their own | corr >= 0.3 (target-based eyes: the eyes lead and hold the target) |
| 0:00.0-4:48.9 |  | pip | gaze-hit-rate | medium | eyes (estimated from shape keys) on the declared target in 61% of settled frames (head within 20 deg: 85%) | >= 80% within 12 deg (eyes) |
| 0:00.0-4:48.9 |  | pip | eyes-not-tracking | medium | eye yaw follows the target's direction at corr -0.03: the eyes wander on their own | corr >= 0.3 (target-based eyes: the eyes lead and hold the target) |
| 0:00.0-4:48.9 |  | teo | eyes-not-tracking | medium | eye yaw follows the target's direction at corr -0.22: the eyes wander on their own | corr >= 0.3 (target-based eyes: the eyes lead and hold the target) |
| 0:00.0-0:05.1 | 1 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:00.3-0:03.3 | 1 | ama | gaze-latency | high | never reaches point(-8.4,0.15,4.9) within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:00.3-0:03.3 | 1 | teo | gaze-latency | high | never reaches point(-9.45,0.12,3.85) within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:00.3-0:03.3 | 1 | mary | gaze-latency | high | never reaches baby within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:01.1-0:12.6 | 1 | teo | gaze-off-target | high | looks 61.2 deg away from point(-9.45,0.12,3.85) (eyes) | <= 12 deg once settled (0.8 s) |
| 0:01.1-0:07.5 | 1 | ama | gaze-off-target | medium | looks 34.5 deg away from point(-8.4,0.15,4.9) (eyes) | <= 12 deg once settled (0.8 s) |
| 0:01.3-0:03.6 | 1 | pip | gaze-off-target | medium | looks 38.2 deg away from point(-10.5,0.55,2.4) (eyes) | <= 12 deg once settled (0.8 s) |
| 0:01.4-0:03.5 | 1 | mary | gaze-off-target | high | looks 72.4 deg away from baby (eyes) | <= 12 deg once settled (0.8 s) |
| 0:01.9-0:05.2 | 1 | joseph | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:03.8-0:11.4 | 2 | mary | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:06.6-0:07.8 | 2 | mary | gaze-off-target | medium | looks 27.6 deg away from baby (eyes) | <= 12 deg once settled (0.8 s) |
| 0:07.5-0:10.8 | 2 | ama | gaze-latency | high | never reaches pip within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:07.6-0:07.7 | 3 | ama | head-snap | high | head turns at 374 deg/s | <= 300 deg/s |
| 0:08.4-0:10.6 | 3 | mary | gaze-off-target | medium | looks 49.1 deg away from baby (eyes) | <= 12 deg once settled (0.8 s) |
| 0:08.7-0:12.0 | 3 | ama | gaze-off-target | high | looks 138.1 deg away from pip (eyes) | <= 12 deg once settled (0.8 s) |
| 0:09.9-0:12.2 | 3 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:10.4-0:11.5 | 3 | joseph | gaze-off-target | medium | looks 24.8 deg away from baby (eyes) | <= 12 deg once settled (0.8 s) |
| 0:11.2-0:12.4 | 3 | mary | gaze-off-target | medium | looks 51 deg away from baby (eyes) | <= 12 deg once settled (0.8 s) |
| 0:12.0-0:15.0 | 4 | ama | gaze-latency | high | never reaches teo within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:12.3-0:16.0 | 4 | pip | gaze-off-target | high | looks 90.5 deg away from gift:loaf (eyes) | <= 12 deg once settled (0.8 s) |
| 0:12.8-0:16.0 | 4 | ama | gaze-off-target | high | looks 146.4 deg away from teo (eyes) | <= 12 deg once settled (0.8 s) |
| 0:13.0-0:14.9 | 4 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:13.0-0:17.7 | 4 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:13.9-0:15.4 | 4 | mary | gaze-off-target | high | looks 46.4 deg away from baby (eyes) | <= 12 deg once settled (0.8 s) |
| 0:14.0-0:16.3 | 4 | teo | gaze-latency | high | takes 2.25 s to look at gift:toy | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:14.8-0:16.0 | 4 | teo | gaze-off-target | high | looks 61.9 deg away from gift:toy (eyes) | <= 12 deg once settled (0.8 s) |
| 0:15.6-0:19.3 | 4 | joseph | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:15.7-0:25.7 | 4 | mary | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:16.0-0:19.8 | 4 | ama | gaze-latency | high | never reaches point(0,1.2,-5.5) within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:16.1-0:16.2 | 5 | pip | head-snap | high | head turns at 323 deg/s | <= 300 deg/s |
| 0:16.2-0:16.2 | 5 | ama | head-snap | critical | head turns at 896 deg/s | <= 300 deg/s |
| 0:16.5-0:19.8 | 5 | pip | gaze-latency | high | never reaches point(0,1.2,-5.5) within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:17.0-0:20.0 | 5 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:17.0-0:19.8 | 5 | teo | gaze-off-target | medium | looks 46.7 deg away from ama (eyes) | <= 12 deg once settled (0.8 s) |
| 0:17.5-0:18.5 | 5 | mary | gaze-off-target | high | looks 49.9 deg away from baby (eyes) | <= 12 deg once settled (0.8 s) |
| 0:17.7-0:30.0 | 5 | ama | gaze-off-target | high | looks 106.4 deg away from point(0,1.2,-5.5) (eyes) | <= 12 deg once settled (0.8 s) |
| 0:18.7-0:20.9 | 5 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:18.8-0:23.0 | 5 | pip | gaze-off-target | medium | looks 34.1 deg away from point(0,1.2,-5.5) (eyes) | <= 12 deg once settled (0.8 s) |
| 0:20.0-0:23.8 | 5 | teo | gaze-latency | high | never reaches point(0,1.2,-5.5) within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:20.0-0:22.0 | 5 | mary | gaze-off-target | medium | looks 70.6 deg away from baby (eyes) | <= 12 deg once settled (0.8 s) |
| 0:21.7-0:30.3 | 6 | teo | gaze-off-target | high | looks 178.5 deg away from point(0,1.2,-5.5) (eyes) | <= 12 deg once settled (0.8 s) |
| 0:22.0-0:24.2 | 6 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:22.2-0:24.8 | 6 | joseph | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:22.9-0:25.8 | 6 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:23.0-0:27.2 | 6 | mary | gaze-latency | high | never reaches joseph within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:23.2-0:23.4 | 6 | mary | head-snap | high | head turns at 406 deg/s | <= 300 deg/s |
| 0:24.5-0:24.6 | 6 | mary | head-snap | high | head turns at 351 deg/s | <= 300 deg/s |
| 0:25.0-0:27.4 | 7 | mary | gaze-off-target | high | looks 46.4 deg away from baby (eyes) | <= 12 deg once settled (0.8 s) |
| 0:25.7-0:30.0 | 7 | pip | gaze-off-target | medium | looks 36 deg away from point(0,1.2,-5.5) (eyes) | <= 12 deg once settled (0.8 s) |
| 0:26.5-0:31.6 | 7 | mary | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:27.8-0:30.0 | 7 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:28.6-0:28.8 | 8 | mary | head-snap | critical | head turns at 815 deg/s | <= 300 deg/s |
| 0:30.2-0:33.2 | 8 | mary | gaze-latency | high | never reaches baby within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:31.0-1:23.3 | 8 | mary | gaze-off-target | medium | looks 39.2 deg away from baby (eyes) | <= 12 deg once settled (0.8 s) |
| 0:31.6-0:35.8 | 8 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:33.8-0:36.4 | 9 | pip | gaze-latency | high | takes 2.54 s to look at star | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:34.8-0:36.3 | 9 | pip | gaze-off-target | medium | looks 34.7 deg away from star (eyes) | <= 12 deg once settled (0.8 s) |
| 0:35.4-0:37.5 | 9 | joseph | gaze-off-target | medium | looks 22.3 deg away from baby (eyes) | <= 12 deg once settled (0.8 s) |
| 0:35.5-0:35.6 | 9 | teo | head-snap | high | head turns at 332 deg/s | <= 300 deg/s |
| 0:36.9-0:40.0 | 10 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:37.0-0:41.6 | 10 | pip | gaze-latency | high | never reaches ama within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:38.0-0:43.6 | 10 | teo | gaze-latency | high | never reaches gift:toy within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:38.4-0:40.0 | 10 | pip | gaze-off-target | high | looks 56.4 deg away from ama (eyes) | <= 12 deg once settled (0.8 s) |
| 0:38.5-0:38.5 | 10 | teo | head-snap | high | head turns at 350 deg/s | <= 300 deg/s |
| 0:38.7-0:40.8 | 10 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:39.4-0:42.0 | 10 | teo | gaze-off-target | high | looks 78.7 deg away from gift:toy (eyes) | <= 12 deg once settled (0.8 s) |
| 0:39.5-0:40.7 | 10 | joseph | gaze-off-target | medium | looks 19.6 deg away from baby (eyes) | <= 12 deg once settled (0.8 s) |
| 0:39.9-0:42.4 | 10 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:40.4-0:40.5 | 11 | ama | head-snap | high | head turns at 337 deg/s | <= 300 deg/s |
| 0:40.5-0:43.5 | 11 | ama | gaze-latency | high | never reaches teo within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:41.0-0:41.1 | 11 | teo | head-snap | high | head turns at 305 deg/s | <= 300 deg/s |
| 0:41.4-0:47.8 | 11 | ama | gaze-off-target | high | looks 50.7 deg away from teo (eyes) | <= 12 deg once settled (0.8 s) |
| 0:42.0-0:42.1 | 11 | teo | head-snap | critical | head turns at 860 deg/s | <= 300 deg/s |
| 0:42.3-0:43.8 | 11 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:42.8-0:45.7 | 11 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:45.2-0:46.8 | 12 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:45.8-0:48.0 | 12 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:48.1-0:48.1 | 13 | pip | head-snap | high | head turns at 391 deg/s | <= 300 deg/s |
| 0:48.2-0:51.2 | 13 | pip | gaze-latency | high | never reaches ama within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:48.7-0:48.8 | 13 | ama | head-snap | high | head turns at 459 deg/s | <= 300 deg/s |
| 0:49.0-0:52.7 | 13 | pip | gaze-off-target | medium | looks 36.4 deg away from ama (eyes) | <= 12 deg once settled (0.8 s) |
| 0:50.0-1:21.2 | 13 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:50.4-0:52.5 | 13 | teo | gaze-off-target | medium | looks 23.2 deg away from point(0,1.2,-5.5) (eyes) | <= 12 deg once settled (0.8 s) |
| 0:53.0-0:54.5 | 14 | pip | gaze-latency | medium | takes 1.5 s to look at cow | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:53.2-1:06.7 | 14 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:53.7-1:26.2 | 14 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:58.5-0:59.5 | 16 | joseph | gaze-off-target | medium | looks 21 deg away from baby (eyes) | <= 12 deg once settled (0.8 s) |
| 1:04.7-1:07.3 | 18 | mary | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:05.8-1:07.6 | 18 | joseph | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:08.6-1:10.9 | 19 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:09.4-1:10.9 | 19 | joseph | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:09.4-1:12.7 | 19 | ama | gaze-latency | high | never reaches star within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:09.4-1:12.3 | 19 | teo | gaze-latency | high | never reaches star within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:09.4-1:12.3 | 19 | pip | gaze-latency | high | never reaches star within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:10.2-1:10.5 | 19 | joseph | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:10.3-1:12.4 | 19 | ama | gaze-off-target | medium | looks 34.2 deg away from star (eyes) | <= 12 deg once settled (0.8 s) |
| 1:10.3-1:12.0 | 19 | teo | gaze-off-target | medium | looks 39.6 deg away from star (eyes) | <= 12 deg once settled (0.8 s) |
| 1:10.3-1:12.0 | 19 | pip | gaze-off-target | medium | looks 42.4 deg away from star (eyes) | <= 12 deg once settled (0.8 s) |
| 1:11.5-1:36.7 | 19 | joseph | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:11.6-1:39.7 | 19 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:21.8-1:24.7 | 22 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:22.9-1:23.0 | 22 | teo | head-snap | high | head turns at 382 deg/s | <= 300 deg/s |
| 1:24.6-1:24.6 | 23 | teo | head-snap | critical | head turns at 612 deg/s | <= 300 deg/s |
| 1:24.6-1:26.6 | 23 | joseph | gaze-latency | high | never reaches teo within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:24.9-1:26.2 | 23 | pip | gaze-off-target | medium | looks 23.9 deg away from joseph (eyes) | <= 12 deg once settled (0.8 s) |
| 1:25.8-1:25.9 | 23 | joseph | head-snap | high | head turns at 361 deg/s | <= 300 deg/s |
| 1:26.4-1:26.7 | 24 | ama | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:26.4-1:26.7 | 24 | teo | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:26.4-1:26.7 | 24 | pip | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| ... 120 more in report.json | | | | | | |

Not measured: Gaze needs declared intent: frames without a look target are only checked for range, speed and shaking. Eye direction from the eye-look shape keys uses an estimated degrees-per-weight (README); confirm with close stills.

## animals: FAIL

animals: FAIL (0 critical, 6 high, 17 medium, 5 low); worst pepper head-rotation 0:00.0-1:53.5: head turned 135.2 deg from the body

Numbers: `{"biscuit":{"species":"dog","footHeightCm":{"FL":{"min":-1.3,"max":1.4},"FR":{"min":-1.3,"max":2.3},"BL":{"min":-2.6,"max":2.3},"BR":{"min":-2.6,"max":1.3}},"breathsPerMin":[],"silentWindows":14,"headSpeedMax":1346.8,"reactionsPerMin":2.71},"pepper":{"species":"cat","footHeightCm":{"FL":{"min":-2.5,"max":-1.7},"FR":{"min":-2.5,"max":-1.7},"BL":{"min":-3.3,"max":-2.3},"BR":{"min":-3.3,"max":-2.3}},"breathsPerMin":[19.7,19.7,19.7,19.7,19.7,60,19.7,19.7,19.7,19.7,19.7,19.7,19.7,19.7,19.7],"silentWindows":0,"headSpeedMax":277.4,"reactionsPerMin":46.45},"cow":{"species":"cow","footHeightCm":{"FL":{"min":0,"max":0},"FR":{"min":0,"max":0},"BL":{"min":0,"max":0.3},"BR":{"min":0,"max":0}},"breathsPerMin":[16.2,16.2,16.2,16.2,16.2,16.2,16.2,16.2,16.2,16.2,16.2,16.2,16.2,16.2,16.2],"silentWindows":0,"headSpeedMax":52.5,"reactionsPerMin":16.67},"lamb":{"species":"sheep","footHeightCm":{"FL":{"min":0,"max":2.5},"FR":{"min":0,"max":0},"BL":{"min":0,"max":0},"BR":{"min":0,"max":2}},"breathsPerMin":[28.8,28.8,28.8,28.8,28.8,28.8,28.8,28.8,28.8,28.8,28.8,28.8,28.8,28.8,28.8],"silentWindows":0,"headSpeedMax":706.1,"reactionsPerMin":16.45},"baby":{"species":"baby","breathsPerMin":[18,18,18,18,18,18,18,18,18,18,18,18,18],"silentWindows":0,"headSpeedMax":0}}`

| When | Shot | Who | Issue | Severity | Measured | Threshold |
|---|---|---|---|---|---|---|
| 0:00.0-1:53.5 | 1 | pepper | head-rotation | high | head turned 135.2 deg from the body | <= 100 deg for a cat (no exaggerated head rotation) |
| 0:00.0-0:12.9 | 1 | biscuit | paw-floating | medium | FL paw 3.5 cm above the floor while sitting | planted feet within 2 cm of the floor |
| 0:00.0-0:58.0 | 1 | biscuit | no-breathing | medium | no breathing motion (chest/body signal p-p 3.1e-6) | visible breathing at 10-35 breaths/min (dog) |
| 0:00.0-1:40.0 | 1 | pepper | breath-rate | low | breathes 19.7 /min | 20-30 /min for a cat (reference range) |
| 0:00.0-4:48.9 | 1 | cow | breath-rate | low | breathes 16.2 /min | 26-50 /min for a cow (reference range) |
| 0:13.7-0:13.8 | 4 | biscuit | head-speed | medium | head turns at 438 deg/s | <= 250 deg/s for a dog |
| 0:15.6-0:15.8 | 4 | biscuit | head-speed | medium | head turns at 380 deg/s | <= 250 deg/s for a dog |
| 0:16.5-0:56.6 | 5 | biscuit | paw-floating | medium | FL paw 3.5 cm above the floor while sitting | planted feet within 2 cm of the floor |
| 0:30.0-4:48.9 | 8 | baby | breath-rate | low | breathes 18 /min | 30-60 /min for a baby (reference range) |
| 0:30.0-0:56.0 | 8 | baby | doll-still | high | no head, face or hand movement for 26 s (breathing only) | small sleeping movements at least every 6 s |
| 1:05.0-1:18.0 | 18 | baby | doll-still | medium | no head, face or hand movement for 13 s (breathing only) | small sleeping movements at least every 6 s |
| 1:19.0-2:05.0 | 21 | baby | doll-still | high | no head, face or hand movement for 46 s (breathing only) | small sleeping movements at least every 6 s |
| 1:19.3-1:19.6 | 21 | biscuit | paw-floating | medium | FR paw 2.3 cm above the floor while standing | planted feet within 2 cm of the floor |
| 1:19.3-4:48.9 | 21 | biscuit | no-breathing | medium | no breathing motion (chest/body signal p-p 1.1e-6) | visible breathing at 10-35 breaths/min (dog) |
| 1:20.5-2:29.9 | 22 | biscuit | paw-floating | medium | FL paw 3.5 cm above the floor while sitting | planted feet within 2 cm of the floor |
| 1:40.0-2:00.0 | 27 | pepper | breath-irregular | low | no steady breathing rhythm (autocorrelation 0.5) | a regular rhythm (autocorrelation >= 0.5) |
| 1:56.6-4:48.9 | 31 | pepper | head-rotation | high | head turned 135.6 deg from the body | <= 100 deg for a cat (no exaggerated head rotation) |
| 2:00.0-4:48.9 | 32 | pepper | breath-rate | low | breathes 19.7 /min | 20-30 /min for a cat (reference range) |
| 2:14.0-2:27.0 | 36 | baby | doll-still | medium | no head, face or hand movement for 13 s (breathing only) | small sleeping movements at least every 6 s |
| 2:29.0-3:11.0 | 39 | baby | doll-still | high | no head, face or hand movement for 42 s (breathing only) | small sleeping movements at least every 6 s |
| 3:12.5-3:12.9 | 50 | lamb | head-speed | medium | head turns at 587 deg/s | <= 180 deg/s for a sheep |
| 3:19.0-3:19.0 | 51 | lamb | head-speed | medium | head turns at 347 deg/s | <= 180 deg/s for a sheep |
| 3:21.0-3:33.0 | 52 | baby | doll-still | medium | no head, face or hand movement for 12 s (breathing only) | small sleeping movements at least every 6 s |
| 3:34.0-4:17.0 | 55 | baby | doll-still | high | no head, face or hand movement for 43 s (breathing only) | small sleeping movements at least every 6 s |
| 3:53.8-3:53.9 | 60 | biscuit | head-speed | medium | head turns at 1347 deg/s | <= 250 deg/s for a dog |
| 3:54.0-3:58.2 | 60 | biscuit | paw-floating | medium | FL paw 3.5 cm above the floor while sitting | planted feet within 2 cm of the floor |
| 4:26.0-4:40.0 | 70 | baby | doll-still | medium | no head, face or hand movement for 14 s (breathing only) | small sleeping movements at least every 6 s |
| 4:42.0-4:48.0 | 74 | baby | doll-still | medium | no head, face or hand movement for 6 s (breathing only) | small sleeping movements at least every 6 s |

Not measured: Species-typical gait (diagonal-pair walk, hoof placement order) beyond foot support; ear and tail expressiveness quality: strips. Birds (doves) are not measured.

## faces: FAIL

faces: FAIL (0 critical, 5 high, 10 medium, 0 low); worst joseph frozen-face 0:00.0-1:23.3: no expression change for 83.3 s (smile, brows, eyes, mouth)

Numbers: `{"mary":{"age":"adult","blinks":92,"perMin":19.1,"closures":0,"longestGapS":5.4,"expressionStates":4,"statesPerMin":0.8,"lipLagMs":-42,"lipCorr":0.943,"lipCorrAt0":0.867,"lines":[{"t":[16.7,24.9],"lagMs":-42,"corr":0.94,"coverage":0.97},{"t":[24.9,32.46],"lagMs":-42,"corr":0.95,"coverage":0.99},{"t":[32.46,40],"lagMs":-42,"corr":0.92,"coverage":0.99},{"t":[40,47.84],"lagMs":-42,"corr":0.95,"coverage":0.98},{"t":[49.28,57.24],"lagMs":-42,"corr":0.95,"coverage":0.95},{"t":[57.24,65],"lagMs":-42,"corr":0.96,"coverage":0.96},{"t":[65,72.44],"lagMs":-42,"corr":0.96,"coverage":0.98},{"t":[72.44,80.74],"lagMs":-42,"corr":0.93,"coverage":0.94},{"t":[86.38,93.74],"lagMs":-33,"corr":0.94,"coverage":0.96},{"t":[94.44,101.4],"lagMs":-42,"corr":0.96,"coverage":1},{"t":[101.4,108.96],"lagMs":-42,"corr":0.93,"coverage":0.99},{"t":[108.96,117.12],"lagMs":-42,"corr":0.97,"coverage":1},{"t":[118.4,126.12],"lagMs":-50,"corr":0.94,"coverage":0.93},{"t":[126.12,134.08],"lagMs":-42,"corr":0.96,"coverage":1},{"t":[134.08,141.58],"lagMs":-42,"corr":0.96,"coverage":0.98},{"t":[142,149.8],"lagMs":-42,"corr":0.92,"coverage":0.96},{"t":[151.48,159.26],"lagMs":-42,"corr":0.93,"coverage":0.93},{"t":[159.8,166.86],"lagMs":-42,"corr":0.95,"coverage":1},{"t":[166.86,174.54],"lagMs":-42,"corr":0.95,"coverage":0.99},{"t":[174.54,182.6],"lagMs":-42,"corr":0.97,"coverage":1},{"t":[183.54,191.82],"lagMs":-42,"corr":0.91,"coverage":0.98},{"t":[192.44,199.62],"lagMs":-50,"corr":0.93,"coverage":0.92},{"t":[199.62,207.06],"lagMs":-42,"corr":0.91,"coverage":0.97},{"t":[207.52,215.04],"lagMs":-42,"corr":0.92,"coverage":0.99},{"t":[217.34,224.72],"lagMs":-42,"corr":0.95,"coverage":0.99},{"t":[224.72,232.4],"lagMs":-42,"corr":0.97,"coverage":0.98},{"t":[232.4,240.18],"lagMs":-42,"corr":0.94,"coverage":0.98},{"t":[240.72,248.16],"lagMs":-42,"corr":0.93,"coverage":0.97},{"t":[249.64,257.78],"lagMs":-42,"corr":0.95,"coverage":0.97},{"t":[257.78,265.78],"lagMs":-42,"corr":0.95,"coverage":0.94},{"t":[265.78,273.74],"lagMs":-42,"corr":0.95,"coverage":0.93},{"t":[273.74,283.54],"lagMs":-42,"corr":0.95,"coverage":0.96}]},"joseph":{"age":"adult","blinks":84,"perMin":17.4,"closures":0,"longestGapS":5.5,"expressionStates":3,"statesPerMin":0.6},"ama":{"age":"child","blinks":87,"perMin":18.1,"closures":0,"longestGapS":5.5,"expressionStates":12,"statesPerMin":2.5},"pip":{"age":"child","blinks":89,"perMin":18.5,"closures":0,"longestGapS":5.5,"expressionStates":12,"statesPerMin":2.5},"teo":{"age":"toddler","blinks":86,"perMin":17.9,"closures":0,"longestGapS":5.5,"expressionStates":14,"statesPerMin":2.9},"blinkSync":{"mary+joseph":0.05,"mary+ama":0.07,"mary+pip":0.06,"mary+teo":0.05,"joseph+ama":0.06,"joseph+pip":0.04,"joseph+teo":0.06,"ama+pip":0.06,"ama+teo":0.05,"pip+teo":0.08},"baby":{"eyesOpenS":89.2,"blinks":0,"perOpenMin":0}}`

| When | Shot | Who | Issue | Severity | Measured | Threshold |
|---|---|---|---|---|---|---|
| 0:00.0-1:23.3 | 1 | joseph | frozen-face | high | no expression change for 83.3 s (smile, brows, eyes, mouth) | the face changes within 8 s (>= 0.02/s summed weight; 20 s = high) |
| 0:00.0-0:16.7 | 1 | mary | frozen-face | medium | no expression change for 16.7 s (smile, brows, eyes, mouth) | the face changes within 8 s (>= 0.02/s summed weight; 20 s = high) |
| 0:00.0-0:10.8 | 1 | pip | frozen-face | medium | no expression change for 10.8 s (smile, brows, eyes, mouth) | the face changes within 8 s (>= 0.02/s summed weight; 20 s = high) |
| 0:00.0-0:14.3 | 1 | teo | frozen-face | medium | no expression change for 14.3 s (smile, brows, eyes, mouth) | the face changes within 8 s (>= 0.02/s summed weight; 20 s = high) |
| 0:00.0-4:48.9 |  | baby | baby-no-blink | medium | 0 blinks in 89.2 s of open eyes | >= 0.5 per open-eye minute (infants blink rarely, but not never: Bacher & Smotherman 2004) |
| 0:12.3-0:33.7 | 4 | ama | frozen-face | high | no expression change for 21.4 s (smile, brows, eyes, mouth) | the face changes within 8 s (>= 0.02/s summed weight; 20 s = high) |
| 0:13.4-0:33.7 | 4 | pip | frozen-face | high | no expression change for 20.3 s (smile, brows, eyes, mouth) | the face changes within 8 s (>= 0.02/s summed weight; 20 s = high) |
| 0:16.4-0:33.7 | 5 | teo | frozen-face | medium | no expression change for 17.3 s (smile, brows, eyes, mouth) | the face changes within 8 s (>= 0.02/s summed weight; 20 s = high) |
| 1:26.8-2:44.3 | 24 | joseph | frozen-face | high | no expression change for 77.5 s (smile, brows, eyes, mouth) | the face changes within 8 s (>= 0.02/s summed weight; 20 s = high) |
| 2:11.1-2:13.3 | 35 | pip | exaggerated | medium | smile at 0.95 | expression weights <= 0.9 (gentle, not exaggerated) |
| 2:46.4-4:48.9 | 44 | joseph | frozen-face | high | no expression change for 100.8 s (smile, brows, eyes, mouth) | the face changes within 8 s (>= 0.02/s summed weight; 20 s = high) |
| 3:18.7-3:21.2 | 51 | teo | exaggerated | medium | smile at 1 | expression weights <= 0.9 (gentle, not exaggerated) |
| 3:26.5-3:40.2 | 53 | teo | frozen-face | medium | no expression change for 13.7 s (smile, brows, eyes, mouth) | the face changes within 8 s (>= 0.02/s summed weight; 20 s = high) |
| 3:55.0-4:03.4 | 60 | teo | frozen-face | medium | no expression change for 8.4 s (smile, brows, eyes, mouth) | the face changes within 8 s (>= 0.02/s summed weight; 20 s = high) |
| 4:27.7-4:46.3 | 70 | teo | frozen-face | medium | no expression change for 9.8 s (smile, brows, eyes, mouth) | the face changes within 8 s (>= 0.02/s summed weight; 20 s = high) |

Not measured: Lip-sync is measured against client/src/engine/manger61-data.json env60 (the vocal envelope the mouth track reads); viseme SHAPES (which vowel) are judged in close stills.

## contact: FAIL

contact: FAIL (0 critical, 19 high, 6 medium, 0 low); worst ama contact-inside 0:05.2-0:05.8: right palm ~3.6 cm inside the posy (suspected; see the clipping gate)

Numbers: `{"mary":{"touchFrames":823,"hoverCmMax":26.3,"insideCmMax":4.2},"joseph":{"touchFrames":0,"hoverCmMax":0,"insideCmMax":0},"ama":{"touchFrames":67,"hoverCmMax":12.4,"insideCmMax":4.2},"pip":{"touchFrames":134,"hoverCmMax":19.3,"insideCmMax":0},"teo":{"touchFrames":166,"hoverCmMax":16,"insideCmMax":0},"declaredTouchFrames":1190}`

| When | Shot | Who | Issue | Severity | Measured | Threshold |
|---|---|---|---|---|---|---|
| 0:05.2-0:05.8 | 2 | ama | contact-inside | high | right palm ~3.6 cm inside the posy (suspected; see the clipping gate) | <= 1.5 cm in |
| 0:09.3-0:10.3 | 3 | pip | contact-hover | high | right palm 19.3 cm above the loaf during a declared touch | palm surface within 1.5 cm of the touched surface (high >= 3) |
| 0:13.2-0:14.1 | 4 | teo | contact-hover | high | left palm 16 cm above the toy during a declared touch | palm surface within 1.5 cm of the touched surface (high >= 3) |
| 0:29.0-0:31.6 | 8 | mary | contact-hover | high | right palm 13.2 cm above the baby during a declared touch | palm surface within 1.5 cm of the touched surface (high >= 3) |
| 0:29.3-0:31.1 | 8 | mary | contact-inside | high | left palm ~4.2 cm inside the baby (suspected; see the clipping gate) | <= 1.5 cm in |
| 0:32.5-0:33.4 | 8 | mary | contact-hover | high | left palm 20 cm above the manger during a declared touch | palm surface within 1.5 cm of the touched surface (high >= 3) |
| 0:32.8-0:33.8 | 8 | teo | contact-hover | high | left palm 7.2 cm above the toy during a declared touch | palm surface within 1.5 cm of the touched surface (high >= 3) |
| 0:37.6-0:38.6 | 10 | teo | contact-hover | high | right palm 4.8 cm above the toy during a declared touch | palm surface within 1.5 cm of the touched surface (high >= 3) |
| 0:38.3-0:38.3 | 10 | teo | contact-onset | medium | right hand reaches the toy at 0.61 m/s | <= 0.5 m/s at contact (a reach slows to ~0 at the touch) |
| 0:45.4-0:46.6 | 12 | mary | contact-hover | high | right palm 9.3 cm above the baby during a declared touch | palm surface within 1.5 cm of the touched surface (high >= 3) |
| 1:05.7-1:05.8 | 18 | mary | contact-onset | medium | left hand reaches the manger at 2.49 m/s | <= 0.5 m/s at contact (a reach slows to ~0 at the touch) |
| 1:05.8-1:06.1 | 18 | mary | contact-hover | high | left palm 26.3 cm above the manger during a declared touch | palm surface within 1.5 cm of the touched surface (high >= 3) |
| 1:07.3-1:09.0 | 18 | mary | contact-hover | high | left palm 17.1 cm above the manger during a declared touch | palm surface within 1.5 cm of the touched surface (high >= 3) |
| 2:23.1-2:23.2 | 38 | mary | contact-onset | medium | right hand reaches the manger at 1.95 m/s | <= 0.5 m/s at contact (a reach slows to ~0 at the touch) |
| 2:23.2-2:26.2 | 38 | mary | contact-hover | high | left palm 16.5 cm above the manger during a declared touch | palm surface within 1.5 cm of the touched surface (high >= 3) |
| 2:27.2-2:27.4 | 39 | mary | contact-hover | high | left palm 19 cm above the manger during a declared touch | palm surface within 1.5 cm of the touched surface (high >= 3) |
| 2:33.8-2:35.6 | 41 | pip | contact-hover | high | left palm 10.4 cm above the loaf during a declared touch | palm surface within 1.5 cm of the touched surface (high >= 3) |
| 2:43.0-2:43.0 | 43 | mary | contact-onset | medium | right hand reaches the manger at 1.39 m/s | <= 0.5 m/s at contact (a reach slows to ~0 at the touch) |
| 2:43.0-2:46.0 | 43 | mary | contact-hover | high | left palm 18.2 cm above the manger during a declared touch | palm surface within 1.5 cm of the touched surface (high >= 3) |
| 2:43.1-2:43.1 | 43 | ama | contact-onset | medium | right hand reaches the posy at 2.13 m/s | <= 0.5 m/s at contact (a reach slows to ~0 at the touch) |
| 2:43.2-2:43.4 | 43 | ama | contact-inside | high | right palm ~4.2 cm inside the posy (suspected; see the clipping gate) | <= 1.5 cm in |
| 2:43.4-2:44.9 | 43 | ama | contact-hover | high | right palm 12.4 cm above the posy during a declared touch | palm surface within 1.5 cm of the touched surface (high >= 3) |
| 3:16.6-3:19.3 | 51 | teo | contact-hover | high | left palm 8.1 cm above the toy during a declared touch | palm surface within 1.5 cm of the touched surface (high >= 3) |
| 3:49.0-3:49.0 | 59 | mary | contact-onset | medium | left hand reaches the baby at 1.05 m/s | <= 0.5 m/s at contact (a reach slows to ~0 at the touch) |
| 3:49.0-3:50.5 | 59 | mary | contact-hover | high | left palm 9 cm above the baby during a declared touch | palm surface within 1.5 cm of the touched surface (high >= 3) |

Not measured: Finger placement on the surface (only the palm point is measured). Touches of a person's own body (hand on heart) are not classified here; the clipping gate reports hands inside clothes.
