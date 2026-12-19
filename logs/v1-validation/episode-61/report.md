# V1 validation: episode 61: FAIL

Advisory for this film (not declared). Made 2026-12-17T23:42:58.351Z in 62 s: 6935 frames at 24 fps, 0:00.0-4:48.9, Manger61Stage (Motion Lab cast) (node). Counts: 95 critical, 656 high, 347 medium, 231 low.

Thresholds and their sources: tools/checks/v1-validation/README.md. Numbers never replace the watched strips (CLAUDE.md rule 13).

| Area | Status | Critical | High | Medium | Low |
|---|---|---|---|---|---|
| movement | FAIL | 0 | 26 | 27 | 0 |
| foot-sliding | FAIL | 92 | 545 | 163 | 206 |
| clipping | FAIL | 0 | 16 | 0 | 22 |
| attachment | FAIL | 1 | 4 | 5 | 0 |
| gaze | FAIL | 2 | 44 | 140 | 0 |
| animals | FAIL | 0 | 1 | 3 | 3 |
| faces | PASS | 0 | 0 | 0 | 0 |
| contact | FAIL | 0 | 20 | 9 | 0 |

## movement: FAIL

movement: FAIL (0 critical, 26 high, 27 medium, 0 low); worst teo speed-scaled-capture 0:52.4-1:21.5: walk clip walk_happy (adult capture) played x1.54 in time: an adult capture time-scaled for a toddler

Numbers: `{"mary":{"age":"adult","leg":0.4,"walks":[],"playRate":1,"turnRateP99":0,"crouches":[]},"joseph":{"age":"adult","leg":0.44,"walks":[{"t":[72.46,73.83],"v":0.61,"cadence":2.48,"stepCm":24.6,"predStepCm":24.3,"stepRatio":1.01,"froude":0.09,"swingKneeL":70.4,"swingKneeR":59},{"t":[74.21,80.96],"v":0.59,"cadence":1.73,"stepCm":34.2,"predStepCm":23.8,"stepRatio":1.44,"froude":0.08,"pelvisYaw":11.9,"pelvisList":10.8,"bobLeg":0.08,"sway":7.7,"transfer":0.65,"swingKneeL":72.9,"swingKneeR":74},{"t":[88.38,89.79],"v":0.62,"cadence":2.4,"stepCm":25.7,"predStepCm":24.4,"stepRatio":1.05,"froude":0.09,"swingKneeL":67.2,"swingKneeR":60.1},{"t":[90.13,96.33],"v":0.59,"cadence":1.73,"stepCm":34.3,"predStepCm":23.8,"stepRatio":1.44,"froude":0.08,"pelvisYaw":11.8,"pelvisList":10.2,"bobLeg":0.09,"sway":10.5,"transfer":0.39,"swingKneeL":72,"swingKneeR":74.4}],"playRate":1,"stepCv":0.15,"turnRateP99":90,"crouches":[{"t":[83.29,85.42],"dropCm":19.4,"knee":124.1,"descentS":1.92,"corr":0.99}]},"ama":{"age":"child","leg":0.22,"walks":[{"t":[54.88,55.88],"v":0.43,"cadence":3.43,"stepCm":12.6,"predStepCm":12.1,"stepRatio":1.04,"froude":0.09,"swingKneeL":65.7,"swingKneeR":66.8},{"t":[56.13,66.33],"v":0.49,"cadence":2.25,"stepCm":22,"predStepCm":13.1,"stepRatio":1.68,"froude":0.11,"pelvisYaw":14.5,"pelvisList":13.8,"bobLeg":0.58,"sway":4.2,"transfer":0.54,"swingKneeL":86.2,"swingKneeR":88.9},{"t":[72.79,73.79],"v":0.43,"cadence":3.43,"stepCm":12.5,"predStepCm":12.1,"stepRatio":1.04,"froude":0.09,"swingKneeL":68.4,"swingKneeR":73.9},{"t":[74.04,85.04],"v":0.49,"cadence":2.28,"stepCm":21.7,"predStepCm":13.1,"stepRatio":1.66,"froude":0.11,"pelvisYaw":13.4,"pelvisList":13.8,"bobLeg":0.12,"sway":4.3,"transfer":0.58,"swingKneeL":88.1,"swingKneeR":89.2},{"t":[89.08,90.13],"v":0.42,"cadence":3.43,"stepCm":12.3,"predStepCm":11.9,"stepRatio":1.03,"froude":0.08,"swingKneeL":68.6,"swingKneeR":69},{"t":[90.38,99.13],"v":0.49,"cadence":2.4,"stepCm":20.5,"predStepCm":13.1,"stepRatio":1.57,"froude":0.11,"pelvisYaw":13.1,"pelvisList":13.8,"bobLeg":0.14,"sway":5,"transfer":0.58,"swingKneeL":87.6,"swingKneeR":90.6}],"playRate":1.2841987716359575,"stepCv":0.27,"turnRateP99":93.9,"crouches":[{"t":[4.33,5.75],"dropCm":17.1,"knee":169.9,"descentS":0.67,"corr":0.99}]},"pip":{"age":"child","leg":0.19,"walks":[{"t":[55.96,69.21],"v":0.47,"cadence":2.64,"stepCm":17.9,"predStepCm":11.6,"stepRatio":1.55,"froude":0.12,"pelvisYaw":13.4,"pelvisList":13.6,"bobLeg":0.75,"sway":3.8,"transfer":0.57,"swingKneeL":89,"swingKneeR":87.6},{"t":[74.08,83.42],"v":0.47,"cadence":2.68,"stepCm":17.7,"predStepCm":11.6,"stepRatio":1.53,"froude":0.12,"pelvisYaw":13.2,"pelvisList":13.7,"bobLeg":0.12,"sway":3.2,"transfer":0.61,"swingKneeL":89.3,"swingKneeR":88.6},{"t":[90.67,99.71],"v":0.47,"cadence":2.65,"stepCm":17.7,"predStepCm":11.5,"stepRatio":1.54,"froude":0.12,"pelvisYaw":14.3,"pelvisList":13.6,"bobLeg":0.16,"sway":4.6,"transfer":0.52,"swingKneeL":88.8,"swingKneeR":88.7},{"t":[152.88,154.04],"v":0.3,"cadence":2.88,"step`

| When | Shot | Who | Issue | Severity | Measured | Threshold |
|---|---|---|---|---|---|---|
| 0:29.8-0:30.0 |  | ama | turn-rate | medium | body turns at 126 deg/s | <= 120 deg/s (high >= 200; a 90 deg step turn takes ~1-1.5 s) |
| 0:52.0-0:55.0 |  | ama+pip | unison | medium | ama and pip move limbs in unison (corr 0.92 over 3 s) | corr <= 0.9 (people never move as copies) |
| 0:52.4-1:21.5 |  | teo | speed-scaled-capture | high | walk clip walk_happy (adult capture) played x1.54 in time: an adult capture time-scaled for a toddler | capture played at x1 +-0.1 (time-warped gait reads as fast-forward); a toddler uses a toddler capture |
| 0:52.4-1:21.5 |  | teo | stretched-stride | medium | route / captured distance k = 0.882: every stride squeezed 12% | k 1 +-0.1 |
| 0:53.8-1:09.9 |  | teo | stride-vs-leg | medium | 15.1 cm steps at 0.42 m/s, leg 17.1 cm: 1.51x the Froude prediction (10 cm, 4.19 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 0:54.5-1:07.0 |  | ama | speed-scaled-capture | high | walk clip walk_happy (adult capture) played x1.28 in time: an adult capture time-scaled for a child | capture played at x1 +-0.1 (time-warped gait reads as fast-forward); a child uses a child capture |
| 0:54.5-1:09.8 |  | pip | speed-scaled-capture | high | walk clip walk_happy (adult capture) played x1.48 in time: an adult capture time-scaled for a child | capture played at x1 +-0.1 (time-warped gait reads as fast-forward); a child uses a child capture |
| 0:54.9-0:55.9 |  | ama | cadence-for-age | high | 3.43 steps/s (206/min) for a child | 1.8-2.9 steps/s for a child (Perry & Burnfield 2010; Sutherland 1980) |
| 0:56.0-1:09.2 |  | pip | stride-vs-leg | medium | 17.9 cm steps at 0.47 m/s, leg 19 cm: 1.55x the Froude prediction (11.6 cm, 4.09 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 0:56.1-1:06.3 |  | ama | stride-vs-leg | high | 22 cm steps at 0.49 m/s, leg 21.9 cm: 1.68x the Froude prediction (13.1 cm, 3.77 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 0:56.1-0:59.1 |  | pip+teo | lockstep | medium | 8 consecutive foot strikes of pip and teo within 2 frames | < 6 strikes in lockstep |
| 1:04.4-1:09.0 |  | pip+teo | lockstep | medium | 12 consecutive foot strikes of pip and teo within 2 frames | < 6 strikes in lockstep |
| 1:07.4-1:15.1 |  | ama+teo | lockstep | medium | 9 consecutive foot strikes of ama and teo within 2 frames | < 6 strikes in lockstep |
| 1:11.9-1:21.0 |  | teo | stride-vs-leg | medium | 15.3 cm steps at 0.42 m/s, leg 17.1 cm: 1.53x the Froude prediction (10 cm, 4.19 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 1:12.4-1:25.7 |  | ama | speed-scaled-capture | high | walk clip walk_happy (adult capture) played x1.28 in time: an adult capture time-scaled for a child | capture played at x1 +-0.1 (time-warped gait reads as fast-forward); a child uses a child capture |
| 1:12.5-1:13.8 |  | joseph | cadence-for-age | medium | 2.48 steps/s (149/min) for a adult | 1.4-2.2 steps/s for a adult (Perry & Burnfield 2010; Sutherland 1980) |
| 1:12.6-1:24.0 |  | pip | speed-scaled-capture | high | walk clip walk_happy (adult capture) played x1.48 in time: an adult capture time-scaled for a child | capture played at x1 +-0.1 (time-warped gait reads as fast-forward); a child uses a child capture |
| 1:12.8-1:13.8 |  | ama | cadence-for-age | high | 3.43 steps/s (206/min) for a child | 1.8-2.9 steps/s for a child (Perry & Burnfield 2010; Sutherland 1980) |
| 1:13.4-1:18.4 |  | joseph+teo | lockstep | medium | 8 consecutive foot strikes of joseph and teo within 2 frames | < 6 strikes in lockstep |
| 1:13.5-1:17.6 |  | pip+teo | lockstep | medium | 11 consecutive foot strikes of pip and teo within 2 frames | < 6 strikes in lockstep |
| 1:14.0-1:25.0 |  | ama | stride-vs-leg | high | 21.7 cm steps at 0.49 m/s, leg 21.9 cm: 1.66x the Froude prediction (13.1 cm, 3.77 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 1:14.1-1:23.4 |  | pip | stride-vs-leg | medium | 17.7 cm steps at 0.47 m/s, leg 19 cm: 1.53x the Froude prediction (11.6 cm, 4.09 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 1:14.2-1:21.0 |  | joseph | stride-vs-leg | medium | 34.2 cm steps at 0.59 m/s, leg 44 cm: 1.44x the Froude prediction (23.8 cm, 2.48 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 1:28.4-1:29.8 |  | joseph | cadence-for-age | medium | 2.4 steps/s (144/min) for a adult | 1.4-2.2 steps/s for a adult (Perry & Burnfield 2010; Sutherland 1980) |
| 1:28.7-1:39.8 |  | ama | speed-scaled-capture | high | walk clip walk_happy (adult capture) played x1.28 in time: an adult capture time-scaled for a child | capture played at x1 +-0.1 (time-warped gait reads as fast-forward); a child uses a child capture |
| 1:29.1-1:30.1 |  | ama | cadence-for-age | high | 3.43 steps/s (206/min) for a child | 1.8-2.9 steps/s for a child (Perry & Burnfield 2010; Sutherland 1980) |
| 1:29.2-1:40.3 |  | pip | speed-scaled-capture | high | walk clip walk_happy (adult capture) played x1.48 in time: an adult capture time-scaled for a child | capture played at x1 +-0.1 (time-warped gait reads as fast-forward); a child uses a child capture |
| 1:30.1-1:36.3 |  | joseph | stride-vs-leg | medium | 34.3 cm steps at 0.59 m/s, leg 44 cm: 1.44x the Froude prediction (23.8 cm, 2.48 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 1:30.4-1:39.1 |  | ama | stride-vs-leg | medium | 20.5 cm steps at 0.49 m/s, leg 21.9 cm: 1.57x the Froude prediction (13.1 cm, 3.77 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 1:30.5-1:40.3 |  | teo | speed-scaled-capture | high | walk clip walk_happy (adult capture) played x1.54 in time: an adult capture time-scaled for a toddler | capture played at x1 +-0.1 (time-warped gait reads as fast-forward); a toddler uses a toddler capture |
| 1:30.5-1:40.3 |  | teo | stretched-stride | medium | route / captured distance k = 0.885: every stride squeezed 12% | k 1 +-0.1 |
| 1:30.7-1:39.7 |  | pip | stride-vs-leg | medium | 17.7 cm steps at 0.47 m/s, leg 19 cm: 1.54x the Froude prediction (11.5 cm, 4.08 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 1:31.9-1:39.7 |  | teo | stride-vs-leg | medium | 15.6 cm steps at 0.42 m/s, leg 17.1 cm: 1.57x the Froude prediction (10 cm, 4.18 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 1:32.3-1:37.6 |  | pip+teo | lockstep | medium | 14 consecutive foot strikes of pip and teo within 2 frames | < 6 strikes in lockstep |
| 1:40.6-1:40.8 |  | teo | turn-rate | medium | body turns at 130 deg/s | <= 120 deg/s (high >= 200; a 90 deg step turn takes ~1-1.5 s) |
| 2:32.6-2:33.7 |  | pip | speed-scaled-capture | high | walk clip walk_happy (adult capture) played x1.48 in time: an adult capture time-scaled for a child | capture played at x1 +-0.1 (time-warped gait reads as fast-forward); a child uses a child capture |
| 2:32.6-2:33.7 |  | pip | stretched-stride | high | route / captured distance k = 0.628: every stride squeezed 37% | k 1 +-0.1 |
| 2:39.3-2:40.4 |  | pip | speed-scaled-capture | high | walk clip walk_happy (adult capture) played x1.48 in time: an adult capture time-scaled for a child | capture played at x1 +-0.1 (time-warped gait reads as fast-forward); a child uses a child capture |
| 2:39.3-2:40.4 |  | pip | stretched-stride | high | route / captured distance k = 0.656: every stride squeezed 34% | k 1 +-0.1 |
| 2:40.3-2:41.0 |  | ama | speed-scaled-capture | high | walk clip walk_happy (adult capture) played x1.28 in time: an adult capture time-scaled for a child | capture played at x1 +-0.1 (time-warped gait reads as fast-forward); a child uses a child capture |
| 2:40.3-2:41.0 |  | ama | stretched-stride | high | route / captured distance k = 0.477: every stride squeezed 52% | k 1 +-0.1 |
| 2:47.9-2:48.6 |  | ama | speed-scaled-capture | high | walk clip walk_happy (adult capture) played x1.28 in time: an adult capture time-scaled for a child | capture played at x1 +-0.1 (time-warped gait reads as fast-forward); a child uses a child capture |
| 2:47.9-2:48.6 |  | ama | stretched-stride | high | route / captured distance k = 0.526: every stride squeezed 47% | k 1 +-0.1 |
| 3:15.0-3:15.3 |  | teo | turn-rate | medium | body turns at 130 deg/s | <= 120 deg/s (high >= 200; a 90 deg step turn takes ~1-1.5 s) |
| 3:16.0-3:16.8 |  | teo | speed-scaled-capture | high | walk clip walk_happy (adult capture) played x1.54 in time: an adult capture time-scaled for a toddler | capture played at x1 +-0.1 (time-warped gait reads as fast-forward); a toddler uses a toddler capture |
| 3:16.0-3:16.8 |  | teo | stretched-stride | medium | route / captured distance k = 0.87: every stride squeezed 13% | k 1 +-0.1 |
| 3:23.0-3:26.0 |  | mary+ama | unison | medium | mary and ama move limbs in unison (corr 0.96 over 3 s) | corr <= 0.9 (people never move as copies) |
| 3:33.9-3:35.5 |  | teo | speed-scaled-capture | high | walk clip walk_happy (adult capture) played x1.54 in time: an adult capture time-scaled for a toddler | capture played at x1 +-0.1 (time-warped gait reads as fast-forward); a toddler uses a toddler capture |
| 3:33.9-3:35.5 |  | teo | stretched-stride | high | route / captured distance k = 0.602: every stride squeezed 40% | k 1 +-0.1 |
| 3:45.0-3:46.4 |  | teo | speed-scaled-capture | high | walk clip walk_happy (adult capture) played x1.54 in time: an adult capture time-scaled for a toddler | capture played at x1 +-0.1 (time-warped gait reads as fast-forward); a toddler uses a toddler capture |
| 3:45.0-3:46.4 |  | teo | stretched-stride | high | route / captured distance k = 0.643: every stride squeezed 36% | k 1 +-0.1 |
| 3:56.7-4:48.9 |  | teo | crouch-coordination | medium | hip height and knee bend move together only at corr 0.5 | corr(hip height, -knee flexion) >= 0.7 (the legs carry the descent) |
| 4:15.3-4:15.5 |  | ama | turn-rate | medium | body turns at 126 deg/s | <= 120 deg/s (high >= 200; a 90 deg step turn takes ~1-1.5 s) |

Not measured: Anticipation and follow-through quality are judged in 12 fps strips (only their symptoms are measured: crouch timing, turn rate, pops in motion-qa).

## foot-sliding: FAIL

foot-sliding: FAIL (92 critical, 545 high, 163 medium, 206 low); worst pip foot-slide 0:00.0-0:08.4: left foot drifts 7.8 cm from where it planted, in one stance of 8.46 s (peak 2.3 cm/frame)

Numbers: `{"mary":{"Left":{"stances":5,"slidingStances":2,"worstStepCm":1.1,"worstFrameCm":0.5,"worstFrameAt":65.75,"skatingPct":0},"Right":{"stances":4,"slidingStances":1,"worstStepCm":4.8,"worstFrameCm":2.6,"worstFrameAt":29.38,"skatingPct":0}},"joseph":{"Left":{"stances":28,"slidingStances":20,"worstStepCm":17.3,"worstFrameCm":6.1,"worstFrameAt":79.71,"skatingPct":1.3},"Right":{"stances":29,"slidingStances":19,"worstStepCm":29.7,"worstFrameCm":5.2,"worstFrameAt":77.75,"skatingPct":1.6}},"ama":{"Left":{"stances":77,"slidingStances":58,"worstStepCm":7.8,"worstFrameCm":3.2,"worstFrameAt":160.67,"skatingPct":3},"Right":{"stances":80,"slidingStances":59,"worstStepCm":12.9,"worstFrameCm":3.9,"worstFrameAt":84.33,"skatingPct":2.8}},"pip":{"Left":{"stances":71,"slidingStances":63,"worstStepCm":9.4,"worstFrameCm":2.9,"worstFrameAt":159.58,"skatingPct":18.4},"Right":{"stances":88,"slidingStances":75,"worstStepCm":9.8,"worstFrameCm":3.7,"worstFrameAt":68.67,"skatingPct":5.4}},"teo":{"Left":{"stances":86,"slidingStances":74,"worstStepCm":20.2,"worstFrameCm":3.7,"worstFrameAt":71.38,"skatingPct":8.8},"Right":{"stances":110,"slidingStances":81,"worstStepCm":10.6,"worstFrameCm":3.8,"worstFrameAt":90.88,"skatingPct":5.1}},"biscuit":{"FL":{"stances":43,"slidingStances":26,"worstStepCm":6.4,"worstFrameCm":3,"worstFrameAt":63.54,"skatingPct":1.1},"FR":{"stances":42,"slidingStances":21,"worstStepCm":5.4,"worstFrameCm":3.3,"worstFrameAt":64.54,"skatingPct":1.1},"BL":{"stances":41,"slidingStances":22,"worstStepCm":5.2,"worstFrameCm":3.4,"worstFrameAt":64.54,"skatingPct":1},"BR":{"stances":41,"slidingStances":26,"worstStepCm":17.4,"worstFrameCm":9.1,"worstFrameAt":64.17,"skatingPct":1.7}},"pepper":{"FL":{"stances":0,"slidingStances":0,"worstStepCm":0,"worstFrameCm":0,"worstFrameAt":0,"skatingPct":0},"FR":{"stances":0,"slidingStances":0,"worstStepCm":0,"worstFrameCm":0,"worstFrameAt":0,"skatingPct":0},"BL":{"stances":0,"slidingStances":0,"worstStepCm":0,"worstFrameCm":0,"worstFrameAt":0,"skatingPct":0},"BR":{"stances":0,"slidingStances":0,"worstStepCm":0,"worstFrameCm":0,"worstFrameAt":0,"skatingPct":0}},"cow":{"FL":{"stances":1,"slidingStances":0,"worstStepCm":0,"worstFrameCm":0,"worstFrameAt":0,"skatingPct":0},"FR":{"stances":1,"slidingStances":0,"worstStepCm":0,"worstFrameCm":0,"worstFrameAt":0,"skatingPct":0},"BL":{"stances":1,"slidingStances":0,"worstStepCm":0.1,"worstFrameCm":0,"worstFrameAt":1.63,"skatingPct":0},"BR":{"stances":1,"slidingStances":0,"worstStepCm":0,"worstFrameCm":0,"worstFrameAt":0,"skatingPct":0}},"lamb":{"FL":{"stances":4,"slidingStances":0,"worstStepCm":0.8,"worstFrameCm":0.3,"worstFrameAt":189.25,"skatingPct":0},"FR":{"stances":4,"slidingStances":0,"worstStepCm":0.8,"worstFrameCm":0.8,"worstFrameAt":189.5,"skatingPct":0},"BL":{"stances":3,"slidingStances":2,"worstStepCm":2.6,"worstFrameCm":1.4,"worstFrameAt":188.38,"skatingPct":0.2},"BR":{"stances":3,"slidingStances":0,"worstStepCm":0.8,"worstFrameCm":0.8,"worstFrameAt":189.21,"skatingPct":0}}}`

| When | Shot | Who | Issue | Severity | Measured | Threshold |
|---|---|---|---|---|---|---|
| 0:00.0-0:08.4 |  | pip | foot-slide | critical | left foot drifts 7.8 cm from where it planted, in one stance of 8.46 s (peak 2.3 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:00.0-0:02.1 |  | pip | foot-slide | critical | right foot drifts 6.8 cm from where it planted, in one stance of 2.17 s (peak 1.2 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:00.0-0:12.2 |  | teo | foot-slide | critical | left foot drifts 6.9 cm from where it planted, in one stance of 12.25 s (peak 2.4 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:00.0-0:12.3 |  | teo | foot-slide | critical | right foot drifts 5.2 cm from where it planted, in one stance of 1.54 s (peak 1.2 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:00.0-0:32.0 |  | mary | foot-slide | high | right foot drifts 4.8 cm from where it planted, in one stance of 32.04 s (peak 2.6 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:00.0-0:32.0 |  | mary | foot-spin | high | right foot turns 20.3 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:00.0-1:08.7 |  | joseph | foot-slide | high | right foot drifts 3.3 cm from where it planted, in one stance of 68.75 s (peak 2 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:00.0-1:08.7 |  | joseph | foot-spin | high | right foot turns 20.3 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:00.0-0:08.4 |  | pip | foot-spin | high | left foot turns 126.1 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:00.0-0:02.1 |  | pip | foot-spin | high | right foot turns 31.6 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:00.0-0:12.2 |  | teo | foot-spin | high | left foot turns 123.8 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:00.0-0:12.3 |  | teo | foot-spin | high | right foot turns 55.4 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:00.0-0:29.4 |  | mary | foot-spin | medium | left foot turns 11.1 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:00.0-0:04.3 |  | ama | foot-slide | medium | left foot drifts 1.3 cm from where it planted, in one stance of 4.29 s (peak 1.1 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:00.0-4:48.9 |  | ama | skating-ratio | medium | left foot: 3% of planted frames slide > 0.5 cm/frame | <= 2% of planted frames |
| 0:00.0-0:04.3 |  | ama | foot-spin | medium | right foot turns 18 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:00.0-4:48.9 |  | ama | skating-ratio | medium | right foot: 2.8% of planted frames slide > 0.5 cm/frame | <= 2% of planted frames |
| 0:00.0-4:48.9 |  | pip | skating-ratio | medium | left foot: 18.4% of planted frames slide > 0.5 cm/frame | <= 2% of planted frames |
| 0:00.0-4:48.9 |  | pip | skating-ratio | medium | right foot: 5.4% of planted frames slide > 0.5 cm/frame | <= 2% of planted frames |
| 0:00.0-4:48.9 |  | teo | skating-ratio | medium | left foot: 8.8% of planted frames slide > 0.5 cm/frame | <= 2% of planted frames |
| 0:00.0-4:48.9 |  | teo | skating-ratio | medium | right foot: 5.1% of planted frames slide > 0.5 cm/frame | <= 2% of planted frames |
| 0:02.3-0:05.0 |  | pip | foot-spin | high | right foot turns 46.3 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:02.3-0:02.4 |  | pip | foot-slip | medium | right foot jumps 1.2 cm in one frame while planted | <= 1.2 cm per 24-fps frame |
| 0:04.2-0:04.3 |  | ama | foot-slip | medium | right foot jumps 1.4 cm in one frame while planted | <= 1.2 cm per 24-fps frame |
| 0:04.4-0:06.8 |  | ama | foot-slide | critical | left foot drifts 7.8 cm from where it planted, in one stance of 2.5 s (peak 1.5 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:04.4-0:06.5 |  | ama | foot-spin | high | right foot turns 29.2 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:04.4-0:06.8 |  | ama | foot-spin | high | left foot turns 86.1 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:04.4-0:06.5 |  | ama | foot-slide | high | right foot drifts 2.4 cm from where it planted, in one stance of 2.21 s (peak 0.4 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:06.7-0:29.6 |  | ama | foot-slide | high | right foot drifts 4.9 cm from where it planted, in one stance of 23 s (peak 2.5 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:06.7-0:29.6 |  | ama | foot-spin | medium | right foot turns 18.2 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:07.0-0:30.0 |  | ama | foot-slide | high | left foot drifts 3.6 cm from where it planted, in one stance of 23.08 s (peak 1.6 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:07.0-0:30.0 |  | ama | foot-spin | high | left foot turns 68.5 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:08.5-0:31.0 |  | pip | foot-slide | critical | left foot drifts 9.4 cm from where it planted, in one stance of 22.46 s (peak 2.7 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:08.5-0:30.1 |  | pip | foot-slide | critical | right foot drifts 9.6 cm from where it planted, in one stance of 21.58 s (peak 1.7 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:08.5-0:31.0 |  | pip | foot-spin | high | left foot turns 112.9 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:08.5-0:30.1 |  | pip | foot-spin | high | right foot turns 62.5 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:12.4-0:29.4 |  | teo | foot-slide | critical | left foot drifts 6.1 cm from where it planted, in one stance of 17.08 s (peak 1.3 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:12.4-0:29.4 |  | teo | foot-spin | high | left foot turns 86.3 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:12.4-0:14.7 |  | teo | foot-slide | high | right foot drifts 3.5 cm from where it planted, in one stance of 2.29 s (peak 1.3 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:12.4-0:14.7 |  | teo | foot-spin | high | right foot turns 29 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:14.8-0:30.0 |  | teo | foot-slide | high | right foot drifts 4.4 cm from where it planted, in one stance of 15.21 s (peak 3.5 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:14.8-0:30.0 |  | teo | foot-spin | high | right foot turns 53.5 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:29.5-0:32.1 |  | mary | foot-spin | medium | left foot turns 10.6 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:29.5-0:32.1 |  | mary | foot-slide | medium | left foot drifts 1.1 cm from where it planted, in one stance of 2.63 s (peak 0.5 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:29.5-0:30.4 |  | teo | foot-spin | high | left foot turns 37.1 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:29.8-0:30.2 |  | ama | foot-spin | medium | right foot turns 13.9 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:30.1-0:30.9 |  | teo | foot-spin | high | right foot turns 22.3 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:30.2-0:31.2 |  | ama | foot-slide | critical | left foot drifts 5.2 cm from where it planted, in one stance of 1.08 s (peak 2.7 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:30.2-0:31.2 |  | ama | foot-spin | high | left foot turns 27.6 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:30.2-0:30.5 |  | pip | foot-slide | high | right foot drifts 2.3 cm from where it planted, in one stance of 0.29 s (peak 0.9 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:30.2-0:30.5 |  | pip | foot-spin | high | right foot turns 74.3 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:30.3-0:30.5 |  | ama | foot-spin | high | right foot turns 43.4 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:30.6-0:34.2 |  | pip | foot-slide | critical | right foot drifts 7.1 cm from where it planted, in one stance of 3.63 s (peak 1.2 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:30.6-0:33.3 |  | teo | foot-slide | critical | left foot drifts 6.2 cm from where it planted, in one stance of 2.79 s (peak 2.2 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:30.6-0:34.2 |  | pip | foot-spin | high | right foot turns 34.6 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:30.6-0:33.3 |  | teo | foot-spin | high | left foot turns 120.8 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:30.7-0:54.7 |  | ama | foot-slide | critical | right foot drifts 5.3 cm from where it planted, in one stance of 24.04 s (peak 2.7 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:30.7-0:54.7 |  | ama | foot-spin | high | right foot turns 20.4 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:31.1-0:33.4 |  | teo | foot-slide | critical | right foot drifts 8.1 cm from where it planted, in one stance of 1.75 s (peak 1.1 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:31.1-0:33.4 |  | teo | foot-spin | high | right foot turns 63 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:31.2-0:31.7 |  | pip | foot-spin | high | left foot turns 22.2 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:31.8-0:54.9 |  | pip | foot-slide | critical | left foot drifts 8.1 cm from where it planted, in one stance of 23.08 s (peak 2.4 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:31.8-0:54.9 |  | pip | foot-spin | high | left foot turns 127 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:32.1-1:05.7 |  | mary | foot-spin | medium | right foot turns 16.6 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:32.2-1:05.8 |  | mary | foot-spin | medium | left foot turns 11.4 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:33.5-0:34.2 |  | teo | foot-slide | high | left foot drifts 2 cm from where it planted, in one stance of 0.79 s (peak 1.4 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:33.5-0:34.2 |  | teo | foot-spin | high | left foot turns 23 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:33.5-0:34.5 |  | teo | foot-slide | high | right foot drifts 1.6 cm from where it planted, in one stance of 1.04 s (peak 1.4 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:33.5-0:34.5 |  | teo | foot-spin | high | right foot turns 29 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:34.3-0:54.8 |  | pip | foot-slide | high | right foot drifts 2.3 cm from where it planted, in one stance of 20.46 s (peak 2 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:34.3-0:54.8 |  | pip | foot-spin | high | right foot turns 56 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:34.4-0:36.7 |  | teo | foot-slide | high | left foot drifts 3.8 cm from where it planted, in one stance of 2.38 s (peak 1.7 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:34.4-0:36.7 |  | teo | foot-spin | medium | left foot turns 11.2 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:34.7-0:38.9 |  | teo | foot-slide | critical | right foot drifts 5.4 cm from where it planted, in one stance of 4.29 s (peak 2.6 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:34.7-0:38.9 |  | teo | foot-spin | medium | right foot turns 14.9 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:36.9-0:52.8 |  | teo | foot-slide | critical | left foot drifts 20.2 cm from where it planted, in one stance of 15.92 s (peak 2.9 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:36.9-0:52.8 |  | teo | foot-spin | high | left foot turns 111.6 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:39.1-0:52.7 |  | teo | foot-slide | critical | right foot drifts 5.3 cm from where it planted, in one stance of 13.63 s (peak 1.6 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:39.1-0:52.7 |  | teo | foot-spin | high | right foot turns 50 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:52.8-0:53.0 |  | teo | foot-slide | high | right foot drifts 1.7 cm from where it planted, in one stance of 0.25 s (peak 1.6 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:52.8-0:53.0 |  | teo | foot-spin | medium | right foot turns 11.6 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:53.0-0:53.3 |  | teo | foot-slide | high | left foot drifts 1.9 cm from where it planted, in one stance of 0.33 s (peak 1.9 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:53.0-0:53.3 |  | teo | foot-spin | medium | left foot turns 10.8 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:53.2-0:53.7 |  | teo | foot-slide | high | right foot drifts 4.5 cm from where it planted, in one stance of 0.54 s (peak 2.8 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:53.5-0:54.0 |  | teo | foot-slide | high | left foot drifts 3.9 cm from where it planted, in one stance of 0.58 s (peak 2.5 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:53.5-0:54.0 |  | teo | foot-spin | high | left foot turns 36.3 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:53.9-0:54.3 |  | teo | foot-slide | high | right foot drifts 2.3 cm from where it planted, in one stance of 0.46 s (peak 1.7 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:54.3-0:54.7 |  | teo | foot-slide | high | left foot drifts 2.1 cm from where it planted, in one stance of 0.5 s (peak 1.2 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:54.4-0:54.6 |  | teo | skims-floor | low | right foot travels at 1.17 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:54.6-0:55.1 |  | teo | foot-slide | high | right foot drifts 2.9 cm from where it planted, in one stance of 0.5 s (peak 1.1 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:54.8-0:55.0 |  | teo | skims-floor | low | left foot travels at 1.13 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:54.8-0:55.2 |  | ama | foot-slide | high | right foot drifts 1.7 cm from where it planted, in one stance of 0.46 s (peak 1.8 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:54.9-0:55.1 |  | pip | foot-slide | high | right foot drifts 1.6 cm from where it planted, in one stance of 0.29 s (peak 2.1 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:55.0-0:55.5 |  | teo | foot-slide | high | left foot drifts 2.2 cm from where it planted, in one stance of 0.5 s (peak 1.6 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:55.1-0:55.4 |  | pip | foot-slide | high | left foot drifts 2.1 cm from where it planted, in one stance of 0.33 s (peak 2.1 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:55.1-0:55.4 |  | pip | foot-spin | medium | left foot turns 14 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:55.1-0:55.3 |  | teo | skims-floor | low | right foot travels at 1.18 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:55.2-0:55.5 |  | ama | foot-slide | high | left foot drifts 2 cm from where it planted, in one stance of 0.38 s (peak 1.6 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:55.2-0:55.5 |  | ama | foot-spin | medium | left foot turns 12.7 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:55.3-0:55.5 |  | ama | skims-floor | low | right foot travels at 1.38 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:55.4-0:55.8 |  | teo | foot-slide | high | right foot drifts 2.3 cm from where it planted, in one stance of 0.46 s (peak 1.5 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:55.5-0:56.0 |  | ama | foot-slide | critical | right foot drifts 6.6 cm from where it planted, in one stance of 0.58 s (peak 3.7 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:55.6-0:56.2 |  | pip | foot-slide | high | left foot drifts 2.8 cm from where it planted, in one stance of 0.63 s (peak 2.3 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:55.6-0:56.2 |  | pip | foot-spin | high | left foot turns 25.7 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:55.7-0:56.2 |  | teo | foot-slide | high | left foot drifts 2 cm from where it planted, in one stance of 0.5 s (peak 1.5 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:55.8-0:56.4 |  | ama | foot-slide | high | left foot drifts 3.1 cm from where it planted, in one stance of 0.71 s (peak 2.4 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:55.8-0:55.9 |  | pip | foot-slide | high | right foot drifts 1.7 cm from where it planted, in one stance of 0.17 s (peak 1.6 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:55.8-0:56.4 |  | ama | foot-spin | high | left foot turns 25.9 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:55.8-0:56.0 |  | teo | skims-floor | low | right foot travels at 1.18 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:56.1-0:56.5 |  | pip | foot-slide | high | right foot drifts 3.7 cm from where it planted, in one stance of 0.5 s (peak 2.7 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:56.1-0:56.5 |  | teo | foot-slide | high | right foot drifts 3.1 cm from where it planted, in one stance of 0.5 s (peak 1.1 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:56.2-0:56.4 |  | teo | skims-floor | low | left foot travels at 1.13 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:56.3-0:56.8 |  | ama | foot-slide | high | right foot drifts 3.4 cm from where it planted, in one stance of 0.58 s (peak 1.6 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:56.4-0:56.9 |  | pip | foot-slide | high | left foot drifts 2.3 cm from where it planted, in one stance of 0.54 s (peak 2.5 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:56.5-0:56.9 |  | teo | foot-slide | high | left foot drifts 1.9 cm from where it planted, in one stance of 0.5 s (peak 1.8 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:56.6-0:56.8 |  | teo | skims-floor | low | right foot travels at 1.17 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:56.7-0:57.3 |  | ama | foot-slide | high | left foot drifts 1.9 cm from where it planted, in one stance of 0.58 s (peak 1.2 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:56.8-0:57.3 |  | pip | foot-slide | high | right foot drifts 3.2 cm from where it planted, in one stance of 0.54 s (peak 1.3 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:56.8-0:57.3 |  | teo | foot-slide | high | right foot drifts 2.4 cm from where it planted, in one stance of 0.46 s (peak 1.5 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:56.9-0:57.1 |  | ama | skims-floor | low | right foot travels at 1.46 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| ... 886 more in report.json | | | | | | |

Not measured: Feet hidden under a robe still count (the slide is in the skeleton); whether it is visible is the strip review.

## clipping: FAIL

clipping: FAIL (0 critical, 16 high, 0 medium, 22 low); worst film clipping-gate 0:00.0-0:00.0: clipping gate FAIL: 15 visible clipping fault(s) that no contact declares (0 high, 6 medium, 9 low), in 16 time ranges

Numbers: `{"gate":{"status":"FAIL","at":"2026-12-17T22:37:46.573Z","counts":{"faults":34,"visibleFaults":15,"confirmedFaults":15,"findings":40,"visible":16,"confirmed":16,"waived":0,"hidden":24,"hiddenBehindEdge":1,"declaredContacts":6},"frames":6935,"fps":24,"tauCm":{"self":1.5,"handHand":2.5,"body":1.5,"prop":1.5,"set":1.5,"ground":2,"layer":1.5},"partial":null},"waivers":0,"belowFloorCm":{"mary.Left":0,"mary.Right":0,"joseph.Left":0,"joseph.Right":0,"ama.Left":0,"ama.Right":0,"pip.Left":0,"pip.Right":0,"teo.Left":0,"teo.Right":0,"biscuit.FL":0,"biscuit.FR":0,"biscuit.BL":0,"biscuit.BR":0,"pepper.FL":0,"pepper.FR":0,"pepper.BL":0,"pepper.BR":0,"cow.FL":0,"cow.FR":0,"cow.BL":0,"cow.BR":0,"lamb.FL":0,"lamb.FR":0,"lamb.BL":0,"lamb.BR":0}}`

| When | Shot | Who | Issue | Severity | Measured | Threshold |
|---|---|---|---|---|---|---|
| 0:00.0-0:00.0 |  | film | clipping-gate | high | clipping gate FAIL: 15 visible clipping fault(s) that no contact declares (0 high, 6 medium, 9 low), in 16 time ranges | gate PASS: zero confirmed clipping |
| 0:05.3-0:05.4 | 3 | ama | clip:acc | low | right thigh / m_g_tunic 2 cm (hidden from the shot camera) (s2:acc:ama~ama:m_g_tunic@5.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:20.2-0:20.3 | 6 | mary+set | clip:cs | low | head / manger58Baby @(-0.2,1.0,-6.6) 1.8 cm (hidden from the shot camera) (s5:cs:mary~set:manger58Baby@20.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:39.4-0:40.0 | 11 | teo+set | clip:cs | high | left forearm / manger61_toy @(-9.3,0.4,3.1) 2.6 cm VISIBLE (s10:cs:teo~set:manger61_toy@39.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:39.6-0:39.7 | 11 | pip | clip:self | high | left forearm / torso 1.9 cm VISIBLE (s10:self:pip~pip@39.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:47.9-0:48.0 | 14 | teo+set | clip:cs | high | left forearm / manger61_toy @(-9.3,0.4,3.1) 2 cm VISIBLE (s13:cs:teo~set:manger61_toy@48.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:58.0-0:58.1 | 17 | dog | clip:self | low | left foot / right foot 1.5 cm (hidden from the shot camera) (s16:self:dog~dog@58.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:59.3-0:59.4 | 17 | ama+set | clip:cs | low | left foot / manger61 @(-7.3,-0.1,1.2) 1.5 cm (hidden from the shot camera) (s16:cs:ama~set:manger61@59.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:09.0-1:09.2 | 20 | pip+ama | clip:cc | high | head / head 2.2 cm VISIBLE (s19:cc:ama~pip@69.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:11.2-1:11.8 | 20 | teo+set | clip:cs | high | head / manger61 @(-4.4,0.6,-1.3) 2 cm VISIBLE (s19:cs:teo~set:manger61@71.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:23.5-1:23.6 | 24 | ama+pip | clip:cc | low | left forearm / right forearm 2 cm (hidden from the shot camera) (s23:cc:ama~pip@83.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:41.5-1:42.0 | 28 | joseph+mary | clip:cc | low | right hand / left hand 2.7 cm (hidden from the shot camera) (s27:cc:joseph~mary@101.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:41.8-1:42.0 | 28 | mary+set | clip:cs | low | right hand / manger61 @(0.0,0.6,-6.6) 1.7 cm (hidden from the shot camera) (s27:cs:mary~set:manger61@101.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:42.0-1:42.1 | 29 | mary+joseph | clip:cc | low | left forearm / right hand 2.3 cm (hidden from the shot camera) (s28:cc:joseph~mary@102.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:48.5-1:48.6 | 30 | ama+joseph | clip:cc | low | head / left hand 1.6 cm (hidden from the shot camera) (s29:cc:ama~joseph@108.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:49.1-1:49.1 | 31 | teo+set | clip:cs | low | torso / manger61_toy @(-1.0,0.2,-6.1) 2.3 cm (hidden from the shot camera) (s30:cs:teo~set:manger61_toy@109.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:49.2-1:49.3 | 31 | joseph+ama | clip:cc | low | left hand / head 1.8 cm (hidden from the shot camera) (s30:cc:ama~joseph@109.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:49.7-1:49.8 | 31 | teo+set | clip:cs | low | torso / manger61_toy @(-1.0,0.2,-6.1) 1.8 cm (hidden from the shot camera) (s30:cs:teo~set:manger61_toy@109.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:55.9-1:56.7 | 32 | ama | clip:self | high | left hand / head 1.6 cm VISIBLE (s31:self:ama~ama@116.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:16.0-2:16.7 | 37 | mary+joseph | clip:cc | low | left forearm / right hand 2.3 cm (hidden from the shot camera) (s36:cc:joseph~mary@136.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:35.9-2:36.2 | 42 | pip+set | clip:cs | low | left hand / manger61 @(0.7,0.5,-6.3) 1.7 cm (hidden from the shot camera) (s41:cs:pip~set:manger61@156.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:37.8-2:37.9 | 43 | mary+set | clip:cs | low | right hand / manger61 @(0.0,0.6,-6.6) 1.5 cm (hidden from the shot camera) (s42:cs:mary~set:manger61@157.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:42.2-2:42.4 | 44 | ama+joseph | clip:cc | high | torso / left hand 1.8 cm VISIBLE (s43:cc:ama~joseph@162.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:43.1-2:43.1 | 44 | ama | clip:self | low | right forearm / torso 1.5 cm (hidden from the shot camera) (s43:self:ama~ama@163.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:43.9-2:44.3 | 44 | ama+pip | clip:cc | high | head / head 1.9 cm VISIBLE (s43:cc:ama~pip@164.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:46.0-2:46.3 | 44 | mary+joseph | clip:cc | high | left forearm / right hand 3.3 cm VISIBLE (s43:cc:joseph~mary@166.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 3:15.2-3:15.3 | 52 | teo | clip:self | high | right foot / left foot 2.8 cm VISIBLE (s51:self:teo~teo@195.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 3:17.8-3:17.9 | 52 | teo+set | clip:cs | low | left hand / manger61 @(-0.7,0.5,-6.3) 1.7 cm (hidden from the shot camera) (s51:cs:teo~set:manger61@197.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 3:18.9-3:19.5 | 52 | teo | clip:self | high | left forearm / head 4.8 cm VISIBLE (s51:self:teo~teo@199.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 3:23.0-3:27.1 | 54 | camera+set | clip:near | low | near plane / manger61 @(0.0,2.3,-5.6) 11.8 cm (hidden from the shot camera) (s53:near:camera~set:manger61@203.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 3:23.9-3:24.0 | 54 | joseph | clip:acc | low | head / m_neck 2.1 cm (hidden from the shot camera) (s53:acc:joseph~joseph:m_neck@204.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 3:26.1-3:26.2 | 54 | ama+joseph | clip:cc | high | torso / left hand 1.6 cm VISIBLE (s53:cc:ama~joseph@206.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 3:26.7-3:26.9 | 54 | joseph+mary | clip:cc | high | right hand / left upperarm 6.7 cm VISIBLE (s53:cc:joseph~mary@206.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 3:51.3-3:51.3 | 60 | teo | clip:self | low | right forearm / torso 2 cm (hidden from the shot camera) (s59:self:teo~teo@231.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 3:52.1-3:52.2 | 60 | teo+set | clip:cs | low | left hand / manger61 @(-0.7,0.5,-6.3) 1.7 cm (hidden from the shot camera) (s59:cs:teo~set:manger61@232.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 3:55.0-3:55.5 | 61 | joseph | clip:acc | low | head / m_neck 2.4 cm (hidden from the shot camera) (s60:acc:joseph~joseph:m_neck@235.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 3:56.5-3:57.3 | 62 | joseph+mary | clip:cc | high | right hand / left forearm 2.9 cm VISIBLE (s61:cc:joseph~mary@236.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 4:24.5-4:25.0 | 70 | teo | clip:self | high | right hand / head 1.8 cm VISIBLE (s69:self:teo~teo@264.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |

Not measured: Clipping report freshness against the served build and direction was not checked (studio server not reachable from this run); preview.mjs and release-gate.mjs check it. Mesh-against-mesh interpenetration is measured by the clipping gate only (not re-measured here).

## attachment: FAIL

attachment: FAIL (1 critical, 4 high, 5 medium, 0 low); worst teo grip-gap 0:33.8-0:37.6: toy 7.1 cm off teo's left hand while carried

Numbers: `{"baby":{"heldFrames":742,"worstGripCm":0,"worstGripAt":null,"floatCmMax":0,"holds":[{"who":"mary","hand":"both","t":[0,30.88],"lagFrames":0,"lagCorr":1,"slipCm":0}]},"posy":{"heldFrames":3768,"worstGripCm":0,"worstGripAt":null,"floatCmMax":2,"holds":[{"who":"ama","hand":"Right","t":[6.17,163.08],"lagFrames":0,"lagCorr":0.95,"slipCm":0.3}]},"loaf":{"heldFrames":3444,"worstGripCm":1.7,"worstGripAt":10.33,"floatCmMax":4.2,"holds":[{"who":"pip","hand":"both","t":[10.38,153.79],"lagFrames":0,"lagCorr":1,"slipCm":0}]},"toy":{"heldFrames":4332,"worstGripCm":7.1,"worstGripAt":37.58,"floatCmMax":3,"holds":[{"who":"teo","hand":"both","t":[14.17,32.79],"lagFrames":0,"lagCorr":0.96,"slipCm":0.1},{"who":"teo","hand":"Left","t":[33.88,37.58],"lagFrames":0,"lagCorr":0.86,"slipCm":8.1},{"who":"teo","hand":"both","t":[38.67,196.58],"lagFrames":0,"lagCorr":0.99,"slipCm":0.4}]},"babyCarry":{"frames":696,"headSupportCmMax":10.6,"palmGapCmMax":0}}`

| When | Shot | Who | Issue | Severity | Measured | Threshold |
|---|---|---|---|---|---|---|
| 0:00.0-0:04.6 | 1 | posy | floating-object | medium | posy rests 2 cm above the surface below it, not held | <= 1.5 cm above its support when put down |
| 0:00.0-0:29.0 | 1 | mary | baby-head-unsupported | medium | nearest supporting forearm or palm 10.6 cm from the baby's head while carried | <= 8 cm (a newborn's head and neck are always supported) |
| 0:10.3-2:33.8 | 3 | pip | grip-gap | medium | loaf 1.7 cm off pip's hands while carried | palm surface <= 1.5 cm from the object (high >= 3; user: <= 3 cm) |
| 0:14.1-0:32.8 | 4 | teo | grip-gap | high | toy 4 cm off teo's hands while carried | palm surface <= 1.5 cm from the object (high >= 3; user: <= 3 cm) |
| 0:33.8-0:37.6 | 9 | teo | grip-gap | critical | toy 7.1 cm off teo's left hand while carried | palm surface <= 1.5 cm from the object (high >= 3; user: <= 3 cm) |
| 0:33.9-0:37.6 | 9 | teo | grip-slip | medium | toy: palm-to-surface distance changes 8.1 cm during one hold | <= 3 cm p-p (the object does not move in the hand) |
| 0:38.6-3:16.6 | 10 | teo | grip-gap | high | toy 4.1 cm off teo's hands while carried | palm surface <= 1.5 cm from the object (high >= 3; user: <= 3 cm) |
| 2:34.6-4:48.9 | 41 | loaf | floating-object | high | loaf rests 4.2 cm above the surface below it, not held | <= 1.5 cm above its support when put down |
| 2:43.9-4:48.9 | 43 | posy | sunk-object | medium | posy bottom 4.5 cm below the surface it rests on | <= 1.5 cm |
| 3:18.3-4:48.9 | 51 | toy | floating-object | high | toy rests 3 cm above the surface below it, not held | <= 1.5 cm above its support when put down |

Not measured: Finger closure round a held object (no finger contact model): close stills.

## gaze: FAIL

gaze: FAIL (2 critical, 44 high, 140 medium, 0 low); worst teo head-snap 3:42.4-3:42.6: head turns at 743 deg/s

Numbers: `{"mary":{"targetFrames":5199,"hitRate":0.94,"headHitRate":0.9,"gazeFrom":"eyes","tolDeg":12,"medianErrDeg":4,"switches":87,"latencyMedianS":0.63,"eyeTargetCorr":0.31,"headSpeedMax":346.1},"joseph":{"targetFrames":4376,"hitRate":0.93,"headHitRate":0.93,"gazeFrom":"eyes","tolDeg":12,"medianErrDeg":4.8,"switches":99,"latencyMedianS":0.04,"eyeTargetCorr":0.16,"headSpeedMax":240.3},"ama":{"targetFrames":4078,"hitRate":0.9,"headHitRate":0.83,"gazeFrom":"eyes","tolDeg":12,"medianErrDeg":3.7,"switches":77,"latencyMedianS":0.13,"eyeTargetCorr":0.51,"headSpeedMax":2532.1},"pip":{"targetFrames":4275,"hitRate":0.85,"headHitRate":0.72,"gazeFrom":"eyes","tolDeg":12,"medianErrDeg":3,"switches":75,"latencyMedianS":0.21,"eyeTargetCorr":0.78,"headSpeedMax":523.2},"teo":{"targetFrames":4092,"hitRate":0.84,"headHitRate":0.77,"gazeFrom":"eyes","tolDeg":12,"medianErrDeg":6.2,"switches":78,"latencyMedianS":0.04,"eyeTargetCorr":0.58,"headSpeedMax":743.5}}`

| When | Shot | Who | Issue | Severity | Measured | Threshold |
|---|---|---|---|---|---|---|
| 0:00.0-0:03.0 | 1 | teo | gaze-latency | high | never reaches point(-9.45,0.12,3.85) within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:00.0-0:14.0 | 1 | mary | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:00.0-4:48.9 |  | joseph | eyes-not-tracking | medium | eye yaw follows the target's direction at corr 0.16: the eyes wander on their own | corr >= 0.3 (target-based eyes: the eyes lead and hold the target) |
| 0:00.8-0:02.5 | 1 | teo | gaze-off-target | medium | looks 43.3 deg away from point(-9.45,0.12,3.85) (eyes) | <= 12 deg once settled (0.8 s) |
| 0:04.5-0:07.0 | 2 | teo | gaze-latency | high | takes 2.5 s to look at point(-9.45,0.12,3.85) | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:05.4-0:06.6 | 2 | mary | gaze-latency | medium | takes 1.17 s to look at baby | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:07.5-0:08.2 | 2 | ama | gaze-latency | high | never reaches pip within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:09.0-0:11.8 | 3 | teo | gaze-latency | high | takes 2.83 s to look at point(-9.45,0.12,3.85) | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:11.0-0:13.5 | 3 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:11.5-0:14.5 | 4 | pip | gaze-latency | high | never reaches gift:loaf within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:12.3-0:16.0 | 4 | pip | gaze-off-target | medium | looks 45 deg away from gift:loaf (eyes) | <= 12 deg once settled (0.8 s) |
| 0:14.0-0:16.8 | 4 | teo | gaze-latency | high | takes 2.75 s to look at gift:toy | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:14.6-0:23.8 | 4 | mary | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:14.8-0:16.0 | 4 | teo | gaze-off-target | medium | looks 22.4 deg away from gift:toy (eyes) | <= 12 deg once settled (0.8 s) |
| 0:16.0-0:19.0 | 4 | pip | gaze-latency | high | never reaches point(0,1.2,-5.5) within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:16.8-0:18.5 | 5 | pip | gaze-off-target | medium | looks 25.9 deg away from point(0,1.2,-5.5) (eyes) | <= 12 deg once settled (0.8 s) |
| 0:16.9-0:24.7 | 5 | ama | gaze-latency | high | never reaches gift:posy within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:17.8-0:20.3 | 5 | ama | gaze-off-target | high | looks 71.7 deg away from gift:posy (eyes) | <= 12 deg once settled (0.8 s) |
| 0:20.4-0:22.0 | 5 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:21.3-0:22.3 | 6 | teo | gaze-latency | medium | takes 1.04 s to look at ama | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:22.5-0:26.8 | 6 | ama | gaze-off-target | high | looks 75.4 deg away from gift:posy (eyes) | <= 12 deg once settled (0.8 s) |
| 0:23.0-0:24.0 | 6 | mary | gaze-latency | medium | takes 1.04 s to look at joseph | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:24.1-0:25.8 | 6 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:25.6-0:27.8 | 7 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:26.1-0:29.2 | 7 | pip | gaze-latency | high | never reaches point(0,1.2,-5.5) within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:26.3-0:27.9 | 7 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:26.8-0:30.7 | 7 | mary | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:26.9-0:30.3 | 7 | ama | gaze-latency | high | never reaches gift:posy within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:27.8-0:30.8 | 7 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:28.4-0:29.6 | 7 | ama | gaze-off-target | high | looks 55.2 deg away from gift:posy (eyes) | <= 12 deg once settled (0.8 s) |
| 0:32.0-0:33.1 | 8 | teo | gaze-off-target | medium | looks 24 deg away from point(0,1.2,-5.5) (eyes) | <= 12 deg once settled (0.8 s) |
| 0:32.7-0:35.8 | 8 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:37.0-0:40.0 | 10 | pip | gaze-latency | high | never reaches teo within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:37.0-0:38.7 | 10 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:37.9-0:40.0 | 10 | pip | gaze-off-target | medium | looks 35.8 deg away from teo (eyes) | <= 12 deg once settled (0.8 s) |
| 0:37.9-0:40.1 | 10 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:38.0-0:41.0 | 10 | teo | gaze-latency | high | never reaches gift:toy within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:38.8-0:42.0 | 10 | teo | gaze-off-target | high | looks 57.4 deg away from gift:toy (eyes) | <= 12 deg once settled (0.8 s) |
| 0:40.0-0:41.5 | 11 | ama | gaze-latency | medium | takes 1.5 s to look at teo | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:42.2-0:43.7 | 11 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:42.3-0:43.8 | 11 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:42.8-0:45.1 | 11 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:42.9-0:44.5 | 11 | mary | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:43.0-0:44.1 | 11 | joseph | gaze-latency | medium | takes 1.04 s to look at baby | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:44.2-0:45.6 | 12 | ama | gaze-latency | medium | takes 1.38 s to look at teo | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:44.2-0:45.3 | 12 | pip | gaze-latency | medium | takes 1.08 s to look at point(0,1.2,-5.5) | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:45.7-0:47.0 | 12 | teo | gaze-latency | medium | takes 1.29 s to look at point(0,1.2,-5.5) | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:46.5-0:49.5 | 12 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:47.9-0:50.8 | 13 | pip | gaze-latency | high | takes 2.88 s to look at teo | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:47.9-0:49.4 | 13 | ama | gaze-latency | medium | takes 1.5 s to look at pip | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:48.7-0:50.1 | 13 | pip | gaze-off-target | medium | looks 26.3 deg away from teo (eyes) | <= 12 deg once settled (0.8 s) |
| 0:49.0-0:50.1 | 13 | mary | gaze-latency | medium | takes 1.13 s to look at baby | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:51.0-1:22.2 | 14 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:52.2-1:07.5 | 14 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:53.3-1:24.6 | 14 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:55.7-0:57.0 | 15 | mary | gaze-latency | medium | takes 1.38 s to look at baby | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:02.0-1:03.3 | 17 | mary | gaze-latency | medium | takes 1.29 s to look at baby | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:04.7-1:07.3 | 18 | mary | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:09.8-1:12.0 | 19 | teo | gaze-latency | high | never reaches star within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:09.8-1:12.0 | 19 | pip | gaze-latency | high | never reaches star within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:10.3-1:11.5 | 19 | mary | gaze-latency | medium | takes 1.25 s to look at baby | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:10.9-1:23.2 | 19 | joseph | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:11.8-1:40.3 | 19 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:15.5-1:16.7 | 20 | mary | gaze-latency | medium | takes 1.21 s to look at baby | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:26.0-1:36.8 | 23 | joseph | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:26.5-1:40.3 | 24 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:27.7-1:27.8 | 24 | pip | head-snap | high | head turns at 523 deg/s | <= 300 deg/s |
| 1:29.6-1:40.0 | 24 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:32.0-1:33.2 | 25 | mary | gaze-latency | medium | takes 1.17 s to look at baby | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:39.9-1:40.0 | 27 | ama | head-snap | high | head turns at 337 deg/s | <= 300 deg/s |
| 1:42.8-1:45.7 | 28 | pip | gaze-latency | high | takes 2.92 s to look at baby | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:43.0-1:45.5 | 28 | mary | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:43.9-1:45.4 | 28 | pip | gaze-off-target | medium | looks 23.5 deg away from baby (eyes) | <= 12 deg once settled (0.8 s) |
| 1:44.1-1:45.6 | 28 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:48.7-1:50.4 | 29 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:48.8-1:49.1 | 29 | ama | neck-rotation | high | head turned 94.3 deg from the chest | <= 80 deg (cervical rotation) |
| 1:49.3-1:53.0 | 30 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:54.8-1:57.7 | 31 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:56.0-2:00.4 | 31 | mary | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:59.3-2:02.3 | 32 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:59.8-2:00.8 | 32 | joseph | gaze-latency | medium | takes 1.04 s to look at baby | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 2:01.8-2:02.4 | 33 | ama | gaze-latency | high | never reaches cow within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 2:01.8-2:02.9 | 33 | pip | gaze-latency | medium | takes 1.17 s to look at cow | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 2:03.7-2:05.2 | 33 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 2:04.4-2:08.0 | 33 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 2:04.6-2:06.1 | 33 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 2:08.9-2:10.2 | 35 | pip | gaze-latency | medium | takes 1.25 s to look at baby | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 2:12.5-2:16.3 | 35 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 2:15.6-2:18.2 | 36 | mary | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 2:16.0-2:16.0 | 36 | mary | head-snap | high | head turns at 346 deg/s | <= 300 deg/s |
| 2:17.7-2:19.3 | 36 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 2:18.8-2:20.3 | 37 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 2:23.7-2:24.8 | 38 | joseph | gaze-latency | medium | takes 1.08 s to look at baby | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 2:28.2-2:29.6 | 39 | mary | gaze-latency | medium | takes 1.38 s to look at baby | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 2:30.6-2:34.5 | 40 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 2:31.8-2:34.2 | 40 | pip | gaze-latency | high | takes 2.33 s to look at gift:loaf | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 2:32.2-2:36.0 | 40 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 2:32.7-2:34.0 | 41 | pip | gaze-off-target | medium | looks 26.5 deg away from gift:loaf (eyes) | <= 12 deg once settled (0.8 s) |
| 2:32.8-2:34.0 | 41 | joseph | gaze-latency | medium | takes 1.17 s to look at baby | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 2:32.9-2:36.8 | 41 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 2:36.3-2:37.9 | 41 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 2:38.7-2:44.5 | 42 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 2:38.8-2:40.3 | 42 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 2:40.0-2:43.0 | 43 | ama | gaze-latency | high | never reaches gift:posy within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 2:40.8-2:43.0 | 43 | ama | gaze-off-target | high | looks 65.9 deg away from gift:posy (eyes) | <= 12 deg once settled (0.8 s) |
| 2:41.2-2:41.3 | 43 | ama | head-snap | high | head turns at 439 deg/s | <= 300 deg/s |
| 2:48.8-2:52.8 | 44 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 2:50.4-2:51.6 | 44 | mary | gaze-latency | medium | takes 1.21 s to look at baby | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 2:54.5-2:57.8 | 45 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 2:56.3-2:57.5 | 46 | mary | gaze-latency | medium | takes 1.17 s to look at baby | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 2:57.0-2:58.8 | 46 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 2:58.0-2:59.5 | 47 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 3:00.3-3:02.0 | 47 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 3:03.9-3:05.0 | 48 | joseph | gaze-latency | medium | takes 1.17 s to look at baby | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 3:05.9-3:08.6 | 48 | mary | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 3:06.0-3:06.7 | 48 | teo | gaze-latency | high | never reaches lamb within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 3:07.5-3:08.1 | 48 | pip | gaze-latency | high | never reaches baby within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 3:07.5-3:08.3 | 48 | ama | gaze-latency | high | never reaches baby within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 3:07.5-3:11.3 | 48 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 3:08.0-3:12.5 | 48 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| ... 66 more in report.json | | | | | | |

Not measured: Gaze needs declared intent: frames without a look target are only checked for range, speed and shaking. Eye direction from the eye-look shape keys uses an estimated degrees-per-weight (README); confirm with close stills.

## animals: FAIL

animals: FAIL (0 critical, 1 high, 3 medium, 3 low); worst lamb paw-floating 0:00.0-3:06.2: FL hoof 8 cm above the floor while standing

Numbers: `{"biscuit":{"species":"dog","footHeightCm":{"FL":{"min":0,"max":3},"FR":{"min":0,"max":2.3},"BL":{"min":0,"max":2.2},"BR":{"min":0,"max":3.1}},"breathsPerMin":[24,24,24,26.7,23.2,22.5,22.2,21.8,21.8,21.8,22.2,17.1,16,16],"silentWindows":0,"headSpeedMax":228.7,"reactionsPerMin":10.12},"pepper":{"species":"cat","footHeightCm":{"FL":null,"FR":null,"BL":null,"BR":null},"breathsPerMin":[22.2,22.2,21.8,22.2,22.2,25.7,22.2,22.2,21.8,21.8,22.2,22.2,21.8,22.2,21.8],"silentWindows":0,"headSpeedMax":121.8,"reactionsPerMin":37.4},"cow":{"species":"cow","footHeightCm":{"FL":{"min":0,"max":0},"FR":{"min":0,"max":0},"BL":{"min":0,"max":0.3},"BR":{"min":0,"max":0}},"breathsPerMin":[28.8,28.8,28.8,28.2,28.2,28.2,28.8,28.8,29.4,30,30,30,27.7,27.2,27.2],"silentWindows":0,"headSpeedMax":63,"reactionsPerMin":10.93},"lamb":{"species":"sheep","footHeightCm":{"FL":{"min":0,"max":8},"FR":{"min":0,"max":5.2},"BL":{"min":0,"max":5.2},"BR":{"min":0,"max":5.2}},"breathsPerMin":[28.2,28.8,28.8,29.4,30,30,30,30,30,34.3,14.5,29.4,27.7,22.2,21.8],"silentWindows":0,"headSpeedMax":110.7,"reactionsPerMin":14.43},"baby":{"species":"baby","breathsPerMin":[32.7,34.3,34.3,34.3,35.1,35.1,34.3,33.5,34.3,34.3,34.3,35.1,34.3],"silentWindows":0,"headSpeedMax":0}}`

| When | Shot | Who | Issue | Severity | Measured | Threshold |
|---|---|---|---|---|---|---|
| 0:00.0-3:06.2 | 1 | lamb | paw-floating | high | FL hoof 8 cm above the floor while standing | planted feet within 2 cm of the floor |
| 0:35.0-0:42.0 | 9 | baby | doll-still | medium | no head, face or hand movement for 7 s (breathing only) | small sleeping movements at least every 6 s |
| 1:40.0-2:00.0 | 27 | pepper | breath-irregular | low | no steady breathing rhythm (autocorrelation 0.26) | a regular rhythm (autocorrelation >= 0.5) |
| 3:00.0-3:06.2 | 47 | lamb | breath-irregular | low | no steady breathing rhythm (autocorrelation 0.14) | a regular rhythm (autocorrelation >= 0.5) |
| 3:06.3-3:07.5 | 48 | lamb | walk-support | medium | fewer than 2 feet on the floor while walking | >= 2 feet down in a walk (duty factor > 0.5, Hildebrand 1965) |
| 3:08.8-3:28.8 | 48 | lamb | breath-irregular | low | no steady breathing rhythm (autocorrelation 0.17) | a regular rhythm (autocorrelation >= 0.5) |
| 3:08.9-3:09.9 | 48 | lamb | paw-floating | medium | FL hoof 2.8 cm above the floor while standing | planted feet within 2 cm of the floor |

Not measured: Species-typical gait (diagonal-pair walk, hoof placement order) beyond foot support; ear and tail expressiveness quality: strips. Birds (doves) are not measured.

## faces: PASS

faces: PASS (0 critical, 0 high, 0 medium, 0 low)

Numbers: `{"mary":{"age":"adult","blinks":70,"perMin":14.5,"closures":0,"longestGapS":6.3,"expressionStates":7,"statesPerMin":1.5,"lipLagMs":-42,"lipCorr":0.921,"lipCorrAt0":0.845,"lines":[{"t":[16.7,24.9],"lagMs":-42,"corr":0.9,"coverage":0.97},{"t":[24.9,32.46],"lagMs":-42,"corr":0.95,"coverage":0.99},{"t":[32.46,40],"lagMs":-42,"corr":0.92,"coverage":0.99},{"t":[40,47.84],"lagMs":-42,"corr":0.95,"coverage":0.98},{"t":[49.28,57.24],"lagMs":-42,"corr":0.9,"coverage":0.96},{"t":[57.24,65],"lagMs":-42,"corr":0.91,"coverage":0.96},{"t":[65,72.44],"lagMs":-42,"corr":0.96,"coverage":0.98},{"t":[72.44,80.74],"lagMs":-58,"corr":0.88,"coverage":0.94},{"t":[86.38,93.74],"lagMs":-33,"corr":0.9,"coverage":0.96},{"t":[94.44,101.4],"lagMs":-42,"corr":0.97,"coverage":1},{"t":[101.4,108.96],"lagMs":-42,"corr":0.93,"coverage":0.99},{"t":[108.96,117.12],"lagMs":-42,"corr":0.97,"coverage":1},{"t":[118.4,126.12],"lagMs":-50,"corr":0.89,"coverage":0.93},{"t":[126.12,134.08],"lagMs":-42,"corr":0.96,"coverage":1},{"t":[134.08,141.58],"lagMs":-42,"corr":0.96,"coverage":0.98},{"t":[142,149.8],"lagMs":-42,"corr":0.84,"coverage":0.96},{"t":[151.48,159.26],"lagMs":-42,"corr":0.89,"coverage":0.93},{"t":[159.8,166.86],"lagMs":-42,"corr":0.95,"coverage":1},{"t":[166.86,174.54],"lagMs":-42,"corr":0.95,"coverage":0.99},{"t":[174.54,182.6],"lagMs":-42,"corr":0.97,"coverage":1},{"t":[183.54,191.82],"lagMs":-42,"corr":0.83,"coverage":0.98},{"t":[192.44,199.62],"lagMs":-42,"corr":0.85,"coverage":0.92},{"t":[199.62,207.06],"lagMs":-42,"corr":0.92,"coverage":0.97},{"t":[207.52,215.04],"lagMs":-42,"corr":0.85,"coverage":0.99},{"t":[217.34,224.72],"lagMs":-42,"corr":0.91,"coverage":0.99},{"t":[224.72,232.4],"lagMs":-42,"corr":0.97,"coverage":0.98},{"t":[232.4,240.18],"lagMs":-42,"corr":0.94,"coverage":0.98},{"t":[240.72,248.16],"lagMs":-42,"corr":0.92,"coverage":0.97},{"t":[249.64,257.78],"lagMs":-50,"corr":0.9,"coverage":0.97},{"t":[257.78,265.78],"lagMs":-42,"corr":0.95,"coverage":0.94},{"t":[265.78,273.74],"lagMs":-42,"corr":0.94,"coverage":0.93},{"t":[273.74,283.54],"lagMs":-42,"corr":0.92,"coverage":0.97}]},"joseph":{"age":"adult","blinks":72,"perMin":15,"closures":0,"longestGapS":7,"expressionStates":13,"statesPerMin":2.7},"ama":{"age":"child","blinks":68,"perMin":14.1,"closures":1,"longestGapS":8.6,"expressionStates":22,"statesPerMin":4.6},"pip":{"age":"child","blinks":65,"perMin":13.5,"closures":1,"longestGapS":13.4,"expressionStates":24,"statesPerMin":5},"teo":{"age":"toddler","blinks":69,"perMin":14.3,"closures":0,"longestGapS":7.1,"expressionStates":31,"statesPerMin":6.4},"blinkSync":{"mary+joseph":0.1,"mary+ama":0.1,"mary+pip":0.09,"mary+teo":0.06,"joseph+ama":0.01,"joseph+pip":0.08,"joseph+teo":0.06,"ama+pip":0.17,"ama+teo":0.1,"pip+teo":0.06},"baby":{"eyesOpenS":85.9,"blinks":8,"perOpenMin":5.59}}`

Not measured: Lip-sync is measured against client/src/engine/manger61-data.json env60 (the vocal envelope the mouth track reads); viseme SHAPES (which vowel) are judged in close stills.

## contact: FAIL

contact: FAIL (0 critical, 20 high, 9 medium, 0 low); worst ama contact-inside 0:05.2-0:05.8: right palm ~3.6 cm inside the posy (suspected; see the clipping gate)

Numbers: `{"mary":{"touchFrames":854,"hoverCmMax":32.7,"insideCmMax":5.3},"joseph":{"touchFrames":0,"hoverCmMax":0,"insideCmMax":0},"ama":{"touchFrames":67,"hoverCmMax":12.3,"insideCmMax":4.3},"pip":{"touchFrames":134,"hoverCmMax":19.2,"insideCmMax":0},"teo":{"touchFrames":166,"hoverCmMax":16.2,"insideCmMax":0},"declaredTouchFrames":1221}`

| When | Shot | Who | Issue | Severity | Measured | Threshold |
|---|---|---|---|---|---|---|
| 0:05.2-0:05.8 | 2 | ama | contact-inside | high | right palm ~3.6 cm inside the posy (suspected; see the clipping gate) | <= 1.5 cm in |
| 0:09.3-0:10.3 | 3 | pip | contact-hover | high | right palm 19.2 cm above the loaf during a declared touch | palm surface within 1.5 cm of the touched surface (high >= 3) |
| 0:13.2-0:14.1 | 4 | teo | contact-hover | high | left palm 16.2 cm above the toy during a declared touch | palm surface within 1.5 cm of the touched surface (high >= 3) |
| 0:29.0-0:31.3 | 8 | mary | contact-inside | high | left palm ~5.3 cm inside the baby (suspected; see the clipping gate) | <= 1.5 cm in |
| 0:31.3-0:33.4 | 8 | mary | contact-hover | high | left palm 17.3 cm above the manger during a declared touch | palm surface within 1.5 cm of the touched surface (high >= 3) |
| 0:32.8-0:33.8 | 8 | teo | contact-hover | high | left palm 6.5 cm above the toy during a declared touch | palm surface within 1.5 cm of the touched surface (high >= 3) |
| 0:37.6-0:38.6 | 10 | teo | contact-hover | high | right palm 5.1 cm above the toy during a declared touch | palm surface within 1.5 cm of the touched surface (high >= 3) |
| 0:45.1-0:45.2 | 12 | mary | contact-onset | medium | right hand reaches the baby at 4.15 m/s | <= 0.5 m/s at contact (a reach slows to ~0 at the touch) |
| 0:45.2-0:45.3 | 12 | mary | contact-hover | high | right palm 25.3 cm above the baby during a declared touch | palm surface within 1.5 cm of the touched surface (high >= 3) |
| 0:45.4-0:46.6 | 12 | mary | contact-inside | medium | right palm ~2.1 cm inside the baby (suspected; see the clipping gate) | <= 1.5 cm in |
| 0:46.7-0:46.9 | 12 | mary | contact-hover | high | right palm 30.7 cm above the baby during a declared touch | palm surface within 1.5 cm of the touched surface (high >= 3) |
| 1:05.7-1:05.8 | 18 | mary | contact-onset | medium | left hand reaches the manger at 2.44 m/s | <= 0.5 m/s at contact (a reach slows to ~0 at the touch) |
| 1:05.8-1:06.1 | 18 | mary | contact-hover | high | left palm 29.3 cm above the manger during a declared touch | palm surface within 1.5 cm of the touched surface (high >= 3) |
| 1:07.3-1:09.0 | 18 | mary | contact-hover | high | left palm 15.7 cm above the manger during a declared touch | palm surface within 1.5 cm of the touched surface (high >= 3) |
| 2:23.1-2:23.2 | 38 | mary | contact-onset | medium | right hand reaches the manger at 1.85 m/s | <= 0.5 m/s at contact (a reach slows to ~0 at the touch) |
| 2:23.2-2:24.3 | 38 | mary | contact-hover | high | left palm 22.2 cm above the manger during a declared touch | palm surface within 1.5 cm of the touched surface (high >= 3) |
| 2:25.0-2:26.1 | 38 | mary | contact-hover | medium | left palm 2.9 cm above the manger during a declared touch | palm surface within 1.5 cm of the touched surface (high >= 3) |
| 2:26.9-2:27.4 | 39 | mary | contact-hover | high | left palm 23.5 cm above the manger during a declared touch | palm surface within 1.5 cm of the touched surface (high >= 3) |
| 2:33.8-2:35.6 | 41 | pip | contact-hover | high | left palm 10.4 cm above the loaf during a declared touch | palm surface within 1.5 cm of the touched surface (high >= 3) |
| 2:43.0-2:43.0 | 43 | mary | contact-onset | medium | right hand reaches the manger at 1.2 m/s | <= 0.5 m/s at contact (a reach slows to ~0 at the touch) |
| 2:43.0-2:46.0 | 43 | mary | contact-hover | high | left palm 19.9 cm above the manger during a declared touch | palm surface within 1.5 cm of the touched surface (high >= 3) |
| 2:43.1-2:43.1 | 43 | ama | contact-onset | medium | right hand reaches the posy at 2.06 m/s | <= 0.5 m/s at contact (a reach slows to ~0 at the touch) |
| 2:43.2-2:43.4 | 43 | ama | contact-inside | high | right palm ~4.3 cm inside the posy (suspected; see the clipping gate) | <= 1.5 cm in |
| 2:43.4-2:44.9 | 43 | ama | contact-hover | high | right palm 12.3 cm above the posy during a declared touch | palm surface within 1.5 cm of the touched surface (high >= 3) |
| 3:16.6-3:19.3 | 51 | teo | contact-hover | high | left palm 8.8 cm above the toy during a declared touch | palm surface within 1.5 cm of the touched surface (high >= 3) |
| 3:48.8-3:48.8 | 59 | mary | contact-onset | medium | right hand reaches the baby at 4.06 m/s | <= 0.5 m/s at contact (a reach slows to ~0 at the touch) |
| 3:48.8-3:49.0 | 59 | mary | contact-hover | high | left palm 32.5 cm above the baby during a declared touch | palm surface within 1.5 cm of the touched surface (high >= 3) |
| 3:49.0-3:50.5 | 59 | mary | contact-inside | medium | left palm ~3 cm inside the baby (suspected; see the clipping gate) | <= 1.5 cm in |
| 3:50.5-3:50.8 | 59 | mary | contact-hover | high | left palm 32.7 cm above the baby during a declared touch | palm surface within 1.5 cm of the touched surface (high >= 3) |

Not measured: Finger placement on the surface (only the palm point is measured). Touches of a person's own body (hand on heart) are not classified here; the clipping gate reports hands inside clothes.
