# V1 validation: episode 64: FAIL

**MANDATORY** for this film (projects/ep64-twinkle-twinkle/v1-validation.json). Made 2026-12-19T06:25:20.825Z in 67 s: 6043 frames at 24 fps, 0:00.0-4:11.8, page runtime (window.__sceneEngine.glow) (page). Counts: 35 critical, 323 high, 202 medium, 144 low.

Thresholds and their sources: tools/checks/v1-validation/README.md. Numbers never replace the watched strips (CLAUDE.md rule 13).

| Area | Status | Critical | High | Medium | Low |
|---|---|---|---|---|---|
| movement | FAIL | 0 | 28 | 17 | 0 |
| foot-sliding | FAIL | 33 | 108 | 35 | 79 |
| clipping | FAIL | 0 | 69 | 33 | 65 |
| attachment | FAIL | 2 | 1 | 2 | 0 |
| gaze | FAIL | 0 | 117 | 114 | 0 |
| animals | NOT-MEASURED | 0 | 0 | 0 | 0 |
| faces | WARN | 0 | 0 | 1 | 0 |
| contact | PASS | 0 | 0 | 0 | 0 |

## movement: FAIL

movement: FAIL (0 critical, 28 high, 17 medium, 0 low); worst teo stride-vs-leg 0:00.0-0:04.1: 15.9 cm steps at 0.26 m/s, leg 17.1 cm: 2.11x the Froude prediction (7.5 cm, 3.47 steps/s)

Numbers: `{"teo":{"age":"toddler","leg":0.17,"walks":[{"t":[0,4.08],"v":0.26,"cadence":1.64,"stepCm":15.9,"predStepCm":7.5,"stepRatio":2.11,"froude":0.04,"pelvisYaw":24.4,"pelvisList":9.9,"bobLeg":0.06,"sway":5.7,"transfer":0.56,"swingKneeL":113.3,"swingKneeR":113},{"t":[8.21,10.17],"v":0.25,"cadence":2,"stepCm":12.3,"predStepCm":7.3,"stepRatio":1.69,"froude":0.04,"pelvisYaw":14.1,"pelvisList":9,"bobLeg":0.05,"sway":5.7,"transfer":0.52,"swingKneeL":113.6,"swingKneeR":110.2},{"t":[10.46,12.13],"v":0.24,"cadence":2.06,"stepCm":11.7,"predStepCm":7.2,"stepRatio":1.63,"froude":0.03,"swingKneeL":121.7,"swingKneeR":120.6},{"t":[48.46,62.92],"v":0.31,"cadence":1.72,"stepCm":17.7,"predStepCm":8.3,"stepRatio":2.14,"froude":0.06,"pelvisYaw":53.7,"pelvisList":10.6,"bobLeg":0.06,"sway":6.2,"transfer":0.55,"swingKneeL":112.7,"swingKneeR":130.1},{"t":[94.29,96.04],"v":0.42,"cadence":3.2,"stepCm":13.2,"predStepCm":10.1,"stepRatio":1.31,"froude":0.11,"swingKneeL":111.2,"swingKneeR":98.3},{"t":[97.46,113.33],"v":0.3,"cadence":1.65,"stepCm":18.4,"predStepCm":8.3,"stepRatio":2.23,"froude":0.06,"pelvisYaw":23.7,"pelvisList":9.9,"bobLeg":0.06,"sway":5.8,"transfer":0.55,"swingKneeL":114.6,"swingKneeR":111.6},{"t":[114.75,119.08],"v":0.36,"cadence":1.89,"stepCm":18.8,"predStepCm":9.1,"stepRatio":2.08,"froude":0.08,"pelvisYaw":51.6,"pelvisList":10.4,"bobLeg":0.06,"sway":5.7,"transfer":0.52,"swingKneeL":140.8,"swingKneeR":118.8},{"t":[132.04,139.21],"v":0.31,"cadence":1.69,"stepCm":18.5,"predStepCm":8.4,"stepRatio":2.2,"froude":0.06,"pelvisYaw":25.1,"pelvisList":10.7,"bobLeg":0.06,"sway":6,"transfer":0.58,"swingKneeL":111.9,"swingKneeR":111},{"t":[146.21,164.58],"v":0.31,"cadence":1.65,"stepCm":18.8,"predStepCm":8.4,"stepRatio":2.25,"froude":0.06,"pelvisYaw":23.7,"pelvisList":9.8,"bobLeg":0.28,"sway":8.1,"transfer":0.58,"swingKneeL":130.7,"swingKneeR":138.1}],"playRate":1,"stepCv":0.17,"turnRateP99":102.3,"crouches":[]},"granny":{"age":"adult","leg":0.38,"walks":[{"t":[0,3.88],"v":0.26,"cadence":1.23,"stepCm":21.5,"predStepCm":13.4,"stepRatio":1.61,"froude":0.02,"pelvisYaw":13.1,"pelvisList":11,"bobLeg":0.06,"sway":5.9,"transfer":0.73,"swingKneeL":66,"swingKneeR":72.1},{"t":[7.79,11.92],"v":0.28,"cadence":1.54,"stepCm":18.2,"predStepCm":13.8,"stepRatio":1.32,"froude":0.02,"pelvisYaw":13.3,"pelvisList":11.3,"bobLeg":0.07,"sway":6.7,"transfer":0.71,"swingKneeL":59.4,"swingKneeR":68.9},{"t":[48.08,62.42],"v":0.3,"cadence":1.45,"stepCm":20.5,"predStepCm":14.3,"stepRatio":1.43,"froude":0.02,"pelvisYaw":13.4,"pelvisList":11.8,"bobLeg":0.06,"sway":7.7,"transfer":0.64,"swingKneeL":59.5,"swingKneeR":68.5},{"t":[97.08,112.88],"v":0.3,"cadence":1.48,"stepCm":20,"predStepCm":14.3,"stepRatio":1.4,"froude":0.02,"pelvisYaw":13.5,"pelvisList":11.6,"bobLeg":0.07,"sway":6.5,"transfer":0.7,"swingKneeL":59.3,"swingKneeR":68.5},{"t":[116.54,123.42],"v":0.29,"cadence":1.41,"stepCm":20.3,"predStepCm":14,"stepRatio":1.45,"froude":0.02,"pelvisYaw":13.2,"pelvisList":11.5,"bobLeg":0.06,"sway":6.6,"transfer":`

| When | Shot | Who | Issue | Severity | Measured | Threshold |
|---|---|---|---|---|---|---|
| 0:00.0-0:04.1 |  | teo | stride-vs-leg | high | 15.9 cm steps at 0.26 m/s, leg 17.1 cm: 2.11x the Froude prediction (7.5 cm, 3.47 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 0:00.0-0:04.1 |  | teo | cadence-for-age | high | 1.64 steps/s (99/min) for a toddler | 2.2-3.4 steps/s for a toddler (Perry & Burnfield 2010; Sutherland 1980) |
| 0:00.0-0:03.7 |  | teo | stretched-stride | high | route / captured distance k = 1.592: every stride stretched 59% | k 1 +-0.1 |
| 0:00.0-0:03.9 |  | granny | stride-vs-leg | high | 21.5 cm steps at 0.26 m/s, leg 38.4 cm: 1.61x the Froude prediction (13.4 cm, 1.98 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 0:00.0-0:03.9 |  | granny | cadence-for-age | medium | 1.23 steps/s (74/min) for a adult | 1.4-2.2 steps/s for a adult (Perry & Burnfield 2010; Sutherland 1980) |
| 0:00.0-0:03.6 |  | granny | stretched-stride | medium | route / captured distance k = 0.866: every stride squeezed 13% | k 1 +-0.1 |
| 0:07.6-0:11.8 |  | teo | stretched-stride | high | route / captured distance k = 1.324: every stride stretched 32% | k 1 +-0.1 |
| 0:08.2-0:12.1 |  | teo | stride-vs-leg | high | 12.3 cm steps at 0.25 m/s, leg 17.1 cm: 1.69x the Froude prediction (7.3 cm, 3.39 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 0:08.2-0:12.1 |  | teo | cadence-for-age | medium | 2.06 steps/s (123/min) for a toddler | 2.2-3.4 steps/s for a toddler (Perry & Burnfield 2010; Sutherland 1980) |
| 0:47.9-1:02.2 |  | teo | stretched-stride | high | route / captured distance k = 1.823: every stride stretched 82% | k 1 +-0.1 |
| 0:48.1-1:02.4 |  | granny | stride-vs-leg | medium | 20.5 cm steps at 0.3 m/s, leg 38.4 cm: 1.43x the Froude prediction (14.3 cm, 2.07 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 0:48.5-1:02.9 |  | teo | stride-vs-leg | high | 17.7 cm steps at 0.31 m/s, leg 17.1 cm: 2.14x the Froude prediction (8.3 cm, 3.7 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 0:48.5-1:02.9 |  | teo | cadence-for-age | high | 1.72 steps/s (103/min) for a toddler | 2.2-3.4 steps/s for a toddler (Perry & Burnfield 2010; Sutherland 1980) |
| 1:03.8-1:04.0 |  | teo | turn-rate | medium | body turns at 151 deg/s while walking | <= 120 deg/s (high >= 200; a 90 deg step turn takes ~1-1.5 s) |
| 1:33.1-1:33.4 |  | teo | turn-rate | medium | body turns at 144 deg/s | <= 120 deg/s (high >= 200; a 90 deg step turn takes ~1-1.5 s) |
| 1:34.0-1:35.6 |  | teo | stretched-stride | high | route / captured distance k = 1.494: every stride stretched 49% | k 1 +-0.1 |
| 1:36.9-1:52.6 |  | teo | stretched-stride | high | route / captured distance k = 1.809: every stride stretched 81% | k 1 +-0.1 |
| 1:37.1-1:52.9 |  | granny | stride-vs-leg | medium | 20 cm steps at 0.3 m/s, leg 38.4 cm: 1.4x the Froude prediction (14.3 cm, 2.07 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 1:37.5-1:53.3 |  | teo | stride-vs-leg | high | 18.4 cm steps at 0.3 m/s, leg 17.1 cm: 2.23x the Froude prediction (8.3 cm, 3.69 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 1:37.5-1:53.3 |  | teo | cadence-for-age | high | 1.65 steps/s (99/min) for a toddler | 2.2-3.4 steps/s for a toddler (Perry & Burnfield 2010; Sutherland 1980) |
| 1:54.2-1:58.4 |  | teo | stretched-stride | high | route / captured distance k = 2.168: every stride stretched 117% | k 1 +-0.1 |
| 1:54.8-1:59.1 |  | teo | stride-vs-leg | high | 18.8 cm steps at 0.36 m/s, leg 17.1 cm: 2.08x the Froude prediction (9.1 cm, 3.92 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 1:54.8-1:59.1 |  | teo | cadence-for-age | medium | 1.89 steps/s (113/min) for a toddler | 2.2-3.4 steps/s for a toddler (Perry & Burnfield 2010; Sutherland 1980) |
| 1:56.5-2:03.4 |  | granny | stride-vs-leg | medium | 20.3 cm steps at 0.29 m/s, leg 38.4 cm: 1.45x the Froude prediction (14 cm, 2.04 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 2:02.4-2:02.7 |  | teo | turn-rate | medium | body turns at 137 deg/s | <= 120 deg/s (high >= 200; a 90 deg step turn takes ~1-1.5 s) |
| 2:06.9-2:09.3 |  | ama | speed-scaled-capture | high | walk clip walk_happy (age ? capture) played x1.28 in time | capture played at x1 +-0.1 (time-warped gait reads as fast-forward); a child uses a child capture |
| 2:06.9-2:09.3 |  | ama | stretched-stride | medium | route / captured distance k = 0.847: every stride squeezed 15% | k 1 +-0.1 |
| 2:07.1-2:09.6 |  | ama | stride-vs-leg | high | 19.2 cm steps at 0.41 m/s, leg 21.9 cm: 1.64x the Froude prediction (11.8 cm, 3.51 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 2:10.7-2:10.9 |  | teo | turn-rate | medium | body turns at 138 deg/s | <= 120 deg/s (high >= 200; a 90 deg step turn takes ~1-1.5 s) |
| 2:11.5-2:18.4 |  | teo | stretched-stride | high | route / captured distance k = 1.878: every stride stretched 88% | k 1 +-0.1 |
| 2:11.7-2:18.6 |  | granny | stride-vs-leg | medium | 20.5 cm steps at 0.29 m/s, leg 38.4 cm: 1.46x the Froude prediction (14 cm, 2.04 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 2:12.0-2:19.2 |  | teo | stride-vs-leg | high | 18.5 cm steps at 0.31 m/s, leg 17.1 cm: 2.2x the Froude prediction (8.4 cm, 3.73 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 2:12.0-2:19.2 |  | teo | cadence-for-age | high | 1.69 steps/s (102/min) for a toddler | 2.2-3.4 steps/s for a toddler (Perry & Burnfield 2010; Sutherland 1980) |
| 2:13.0-2:15.4 |  | ama | speed-scaled-capture | high | walk clip walk_happy (age ? capture) played x1.28 in time | capture played at x1 +-0.1 (time-warped gait reads as fast-forward); a child uses a child capture |
| 2:13.0-2:15.4 |  | ama | stretched-stride | medium | route / captured distance k = 0.856: every stride squeezed 14% | k 1 +-0.1 |
| 2:13.3-2:15.6 |  | ama | stride-vs-leg | medium | 17.2 cm steps at 0.41 m/s, leg 21.9 cm: 1.46x the Froude prediction (11.8 cm, 3.51 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 2:25.6-2:44.2 |  | teo | stretched-stride | high | route / captured distance k = 1.855: every stride stretched 86% | k 1 +-0.1 |
| 2:26.2-2:44.6 |  | teo | stride-vs-leg | high | 18.8 cm steps at 0.31 m/s, leg 17.1 cm: 2.25x the Froude prediction (8.4 cm, 3.72 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 2:26.2-2:44.6 |  | teo | cadence-for-age | high | 1.65 steps/s (99/min) for a toddler | 2.2-3.4 steps/s for a toddler (Perry & Burnfield 2010; Sutherland 1980) |
| 2:42.8-2:44.3 |  | granny | stiff-knee | high | left knee bends at most 28.2 deg in swing | >= 45 deg peak swing flexion (~60 deg, Kadaba 1990) |
| 3:31.6-3:34.0 |  | ama | speed-scaled-capture | high | walk clip walk_happy (age ? capture) played x1.28 in time | capture played at x1 +-0.1 (time-warped gait reads as fast-forward); a child uses a child capture |
| 3:31.6-3:34.0 |  | ama | stretched-stride | medium | route / captured distance k = 0.847: every stride squeezed 15% | k 1 +-0.1 |
| 3:31.7-3:34.3 |  | ama | stride-vs-leg | high | 18.4 cm steps at 0.39 m/s, leg 21.9 cm: 1.61x the Froude prediction (11.4 cm, 3.44 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 3:37.5-3:39.9 |  | ama | speed-scaled-capture | high | walk clip walk_happy (age ? capture) played x1.28 in time | capture played at x1 +-0.1 (time-warped gait reads as fast-forward); a child uses a child capture |
| 3:37.5-3:39.9 |  | ama | stretched-stride | medium | route / captured distance k = 0.829: every stride squeezed 17% | k 1 +-0.1 |

Not measured: Anticipation and follow-through quality are judged in 12 fps strips (only their symptoms are measured: crouch timing, turn rate, pops in motion-qa).

## foot-sliding: FAIL

foot-sliding: FAIL (33 critical, 108 high, 35 medium, 79 low); worst teo foot-slide 0:00.6-0:01.1: right foot drifts 6.7 cm from where it planted, in one stance of 0.54 s (peak 0.6 cm/frame)

Numbers: `{"teo":{"Left":{"stances":92,"slidingStances":19,"worstStepCm":1.8,"worstFrameCm":2.9,"worstFrameAt":118.71,"skatingPct":0.1},"Right":{"stances":89,"slidingStances":7,"worstStepCm":6.7,"worstFrameCm":0.6,"worstFrameAt":0.63,"skatingPct":0.1}},"granny":{"Left":{"stances":55,"slidingStances":54,"worstStepCm":165,"worstFrameCm":9.1,"worstFrameAt":163.67,"skatingPct":10.4},"Right":{"stances":61,"slidingStances":58,"worstStepCm":162.3,"worstFrameCm":29.2,"worstFrameAt":163.63,"skatingPct":5.7}},"ama":{"Left":{"stances":75,"slidingStances":2,"worstStepCm":1.8,"worstFrameCm":2.4,"worstFrameAt":129.04,"skatingPct":0.2},"Right":{"stances":50,"slidingStances":1,"worstStepCm":1,"worstFrameCm":0.4,"worstFrameAt":220.04,"skatingPct":0}},"pip":{"Left":{"stances":0,"slidingStances":0,"worstStepCm":0,"worstFrameCm":0,"worstFrameAt":0,"skatingPct":0},"Right":{"stances":0,"slidingStances":0,"worstStepCm":0,"worstFrameCm":0,"worstFrameAt":0,"skatingPct":0}}}`

| When | Shot | Who | Issue | Severity | Measured | Threshold |
|---|---|---|---|---|---|---|
| 0:00.0-0:00.9 |  | granny | foot-slide | high | left foot drifts 3.9 cm from where it planted, in one stance of 0.96 s (peak 1.5 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:00.0-0:00.1 |  | granny | foot-slide | high | right foot drifts 2.1 cm from where it planted, in one stance of 0.13 s (peak 1.7 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:00.0-4:11.8 |  | granny | skating-ratio | medium | left foot: 10.4% of planted frames slide > 0.5 cm/frame | <= 2% of planted frames |
| 0:00.0-4:11.8 |  | granny | skating-ratio | medium | right foot: 5.7% of planted frames slide > 0.5 cm/frame | <= 2% of planted frames |
| 0:00.1-0:00.5 |  | granny | skims-floor | low | right foot travels at 1.04 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:00.2-0:00.5 |  | teo | skims-floor | low | right foot travels at 0.61 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:00.6-0:01.1 |  | teo | foot-slide | critical | right foot drifts 6.7 cm from where it planted, in one stance of 0.54 s (peak 0.6 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:00.6-0:01.7 |  | granny | foot-slide | high | right foot drifts 4.1 cm from where it planted, in one stance of 1.17 s (peak 1.5 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:01.0-0:01.4 |  | granny | skims-floor | low | left foot travels at 0.99 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:01.4-0:02.5 |  | granny | foot-slide | high | left foot drifts 4.2 cm from where it planted, in one stance of 1.17 s (peak 1 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:01.8-0:02.2 |  | granny | skims-floor | low | right foot travels at 1 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:02.2-0:03.3 |  | granny | foot-slide | critical | right foot drifts 8.2 cm from where it planted, in one stance of 1.17 s (peak 2 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:03.2-0:06.5 |  | granny | foot-slide | high | left foot drifts 4.3 cm from where it planted, in one stance of 3.33 s (peak 1.1 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:03.2-0:06.5 |  | granny | foot-spin | high | left foot turns 78.8 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:03.4-0:03.7 |  | granny | skims-floor | low | right foot travels at 0.96 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:03.8-0:04.4 |  | granny | foot-slide | critical | right foot drifts 5.4 cm from where it planted, in one stance of 0.67 s (peak 2.6 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:03.8-0:04.4 |  | granny | foot-spin | high | right foot turns 66 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:04.5-0:07.8 |  | granny | foot-slide | critical | right foot drifts 14 cm from where it planted, in one stance of 3.29 s (peak 2.1 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:04.5-0:07.8 |  | granny | foot-spin | high | right foot turns 109.6 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:06.6-0:08.5 |  | granny | foot-slide | critical | left foot drifts 7.5 cm from where it planted, in one stance of 1.96 s (peak 1.5 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:07.8-0:08.1 |  | granny | skims-floor | low | right foot travels at 1.24 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:08.2-0:09.3 |  | granny | foot-slide | high | right foot drifts 3.6 cm from where it planted, in one stance of 1.17 s (peak 1.5 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:08.5-0:08.9 |  | granny | skims-floor | low | left foot travels at 1.01 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:09.0-0:10.1 |  | granny | foot-slide | high | left foot drifts 4.1 cm from where it planted, in one stance of 1.21 s (peak 1 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:09.3-0:09.8 |  | granny | skims-floor | low | right foot travels at 1.02 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:09.8-0:10.9 |  | granny | foot-slide | critical | right foot drifts 5.3 cm from where it planted, in one stance of 1.13 s (peak 2.2 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:10.6-0:11.7 |  | granny | foot-slide | critical | left foot drifts 5.2 cm from where it planted, in one stance of 1.13 s (peak 1.7 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:10.9-0:11.3 |  | granny | skims-floor | low | right foot travels at 1.09 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:11.4-0:12.5 |  | granny | foot-slide | high | right foot drifts 1.5 cm from where it planted, in one stance of 1.21 s (peak 0.4 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:11.4-0:12.5 |  | granny | foot-spin | high | right foot turns 57.4 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:11.8-0:12.0 |  | granny | skims-floor | low | left foot travels at 0.94 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:12.0-0:18.0 |  | granny | foot-slide | critical | left foot drifts 19.5 cm from where it planted, in one stance of 6.04 s (peak 4.1 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:12.0-0:18.0 |  | granny | foot-spin | high | left foot turns 130.5 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:12.7-0:48.1 |  | granny | foot-slide | critical | right foot drifts 12.1 cm from where it planted, in one stance of 4.04 s (peak 2.3 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:12.7-0:48.1 |  | granny | foot-spin | high | right foot turns 122.1 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:13.0-0:14.4 |  | teo | foot-slide | medium | right foot drifts 1.1 cm from where it planted, in one stance of 1.42 s (peak 0.1 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:14.9-0:23.5 |  | teo | foot-slide | medium | right foot drifts 1.1 cm from where it planted, in one stance of 8.67 s (peak 0.1 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:18.1-0:24.4 |  | granny | foot-slide | high | left foot drifts 2.7 cm from where it planted, in one stance of 6.29 s (peak 1.1 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:24.0-0:32.7 |  | teo | foot-slide | medium | right foot drifts 1.1 cm from where it planted, in one stance of 8.67 s (peak 0.1 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:24.5-0:27.1 |  | granny | foot-slide | critical | left foot drifts 13.3 cm from where it planted, in one stance of 2.67 s (peak 3.5 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:27.3-0:46.8 |  | granny | foot-slide | critical | left foot drifts 9.1 cm from where it planted, in one stance of 19.54 s (peak 3.6 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:27.3-0:46.8 |  | granny | foot-spin | high | left foot turns 85.4 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:33.2-0:41.8 |  | teo | foot-slide | medium | right foot drifts 1.2 cm from where it planted, in one stance of 8.71 s (peak 0.1 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:33.9-0:41.1 |  | teo | foot-slide | medium | left foot drifts 1 cm from where it planted, in one stance of 7.21 s (peak 0.1 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:42.3-0:47.2 |  | teo | foot-slide | medium | right foot drifts 1.2 cm from where it planted, in one stance of 4.96 s (peak 0.1 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:43.0-0:46.9 |  | teo | foot-slide | medium | left foot drifts 1 cm from where it planted, in one stance of 3.88 s (peak 0.1 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:46.9-0:48.8 |  | granny | foot-slide | high | left foot drifts 2.6 cm from where it planted, in one stance of 1.96 s (peak 1.2 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:46.9-0:48.8 |  | granny | foot-spin | medium | left foot turns 10.5 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:48.1-0:48.4 |  | granny | skims-floor | low | right foot travels at 1.19 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:48.5-0:49.6 |  | granny | foot-slide | high | right foot drifts 2.6 cm from where it planted, in one stance of 1.17 s (peak 1.2 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:48.8-0:49.3 |  | granny | skims-floor | low | left foot travels at 1.06 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:49.3-0:50.4 |  | granny | foot-slide | high | left foot drifts 4 cm from where it planted, in one stance of 1.17 s (peak 1 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:49.6-0:50.0 |  | granny | skims-floor | low | right foot travels at 1.05 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:50.1-0:51.2 |  | granny | foot-slide | high | right foot drifts 4.2 cm from where it planted, in one stance of 1.17 s (peak 2 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:50.1-0:50.8 |  | teo | foot-slide | medium | left foot drifts 1.2 cm from where it planted, in one stance of 0.71 s (peak 0.3 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:50.7-0:50.9 |  | granny | skims-floor | low | left foot travels at 0.95 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:51.0-0:52.0 |  | granny | foot-slide | high | left foot drifts 3.5 cm from where it planted, in one stance of 1.08 s (peak 1.2 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:51.3-0:51.6 |  | granny | skims-floor | low | right foot travels at 1.11 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:51.7-0:52.8 |  | granny | foot-slide | high | right foot drifts 2.8 cm from where it planted, in one stance of 1.17 s (peak 1.3 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:52.0-0:52.5 |  | granny | skims-floor | low | left foot travels at 1.06 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:52.5-0:53.7 |  | granny | foot-slide | high | left foot drifts 4.1 cm from where it planted, in one stance of 1.21 s (peak 1 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:52.8-0:53.3 |  | granny | skims-floor | low | right foot travels at 1.05 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:53.3-0:54.4 |  | granny | foot-slide | high | right foot drifts 3.8 cm from where it planted, in one stance of 1.13 s (peak 1.6 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:54.2-0:55.3 |  | granny | foot-slide | high | left foot drifts 3.7 cm from where it planted, in one stance of 1.13 s (peak 1.3 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:54.5-0:54.9 |  | granny | skims-floor | low | right foot travels at 1.1 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:54.9-0:56.0 |  | granny | foot-slide | high | right foot drifts 3 cm from where it planted, in one stance of 1.17 s (peak 1.2 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:55.0-0:55.7 |  | teo | foot-slide | medium | left foot drifts 1.4 cm from where it planted, in one stance of 0.71 s (peak 0.3 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:55.3-0:55.7 |  | granny | skims-floor | low | left foot travels at 1.08 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:55.8-0:56.9 |  | granny | foot-slide | high | left foot drifts 3.2 cm from where it planted, in one stance of 1.17 s (peak 1 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:55.8-0:56.9 |  | granny | foot-spin | medium | left foot turns 10.9 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:56.1-0:56.5 |  | granny | skims-floor | low | right foot travels at 1.03 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:56.5-0:57.7 |  | granny | foot-slide | high | right foot drifts 4 cm from where it planted, in one stance of 1.17 s (peak 1.4 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:57.2-0:57.4 |  | granny | skims-floor | low | left foot travels at 0.96 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:57.4-0:58.5 |  | granny | foot-slide | high | left foot drifts 3.3 cm from where it planted, in one stance of 1.08 s (peak 1.1 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:57.7-0:58.1 |  | granny | skims-floor | low | right foot travels at 1.11 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:58.2-0:59.3 |  | granny | foot-slide | high | right foot drifts 2.8 cm from where it planted, in one stance of 1.17 s (peak 1.6 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:58.5-0:58.9 |  | granny | skims-floor | low | left foot travels at 1.06 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:59.0-1:00.1 |  | granny | foot-slide | high | left foot drifts 4.3 cm from where it planted, in one stance of 1.21 s (peak 0.9 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:59.3-0:59.8 |  | granny | skims-floor | low | right foot travels at 1.05 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:59.8-1:00.9 |  | granny | foot-slide | high | right foot drifts 4 cm from where it planted, in one stance of 1.13 s (peak 2.1 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 1:00.6-1:01.7 |  | granny | foot-slide | critical | left foot drifts 5.1 cm from where it planted, in one stance of 1.13 s (peak 1.5 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 1:00.9-1:01.3 |  | granny | skims-floor | low | right foot travels at 1.11 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 1:01.4-1:02.3 |  | granny | foot-slide | high | right foot drifts 1.7 cm from where it planted, in one stance of 1 s (peak 1.7 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 1:01.8-1:02.2 |  | granny | skims-floor | low | left foot travels at 1.06 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 1:02.2-1:37.3 |  | granny | foot-slide | critical | left foot drifts 5.2 cm from where it planted, in one stance of 35.08 s (peak 0.3 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 1:02.2-1:37.3 |  | granny | foot-spin | high | left foot turns 111.3 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 1:02.5-1:03.0 |  | teo | foot-slide | medium | left foot drifts 1.3 cm from where it planted, in one stance of 0.63 s (peak 0.2 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 1:02.5-1:03.0 |  | granny | foot-spin | high | right foot turns 68.6 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 1:02.5-1:03.0 |  | granny | foot-slide | medium | right foot drifts 1.1 cm from where it planted, in one stance of 0.46 s (peak 0.1 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 1:03.1-1:35.8 |  | granny | foot-slide | high | right foot drifts 3 cm from where it planted, in one stance of 32.67 s (peak 0.9 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 1:03.1-1:35.8 |  | granny | foot-spin | high | right foot turns 45.6 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 1:35.9-1:37.1 |  | granny | foot-slide | critical | right foot drifts 7.5 cm from where it planted, in one stance of 1.25 s (peak 2.5 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 1:35.9-1:37.1 |  | granny | foot-spin | high | right foot turns 24.5 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 1:37.1-1:37.4 |  | granny | skims-floor | low | right foot travels at 1.14 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 1:37.5-1:38.6 |  | granny | foot-slide | high | right foot drifts 4.6 cm from where it planted, in one stance of 1.17 s (peak 1.2 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 1:37.7-1:37.8 |  | granny | foot-slide | medium | left foot drifts 1.5 cm from where it planted, in one stance of 0.13 s (peak 1.5 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 1:37.8-1:38.3 |  | granny | skims-floor | low | left foot travels at 1.2 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 1:38.3-1:39.4 |  | granny | foot-slide | high | left foot drifts 4 cm from where it planted, in one stance of 1.17 s (peak 1 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 1:38.6-1:39.0 |  | granny | skims-floor | low | right foot travels at 1.06 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 1:39.1-1:40.2 |  | granny | foot-slide | high | right foot drifts 4.1 cm from where it planted, in one stance of 1.17 s (peak 2 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 1:39.1-1:39.8 |  | teo | foot-slide | medium | left foot drifts 1.1 cm from where it planted, in one stance of 0.71 s (peak 0.3 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 1:39.7-1:39.9 |  | granny | skims-floor | low | left foot travels at 0.95 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 1:40.0-1:41.0 |  | granny | foot-slide | high | left foot drifts 3.5 cm from where it planted, in one stance of 1.08 s (peak 1.2 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 1:40.3-1:40.6 |  | granny | skims-floor | low | right foot travels at 1.11 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 1:40.7-1:41.8 |  | granny | foot-slide | high | right foot drifts 2.8 cm from where it planted, in one stance of 1.17 s (peak 1.3 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 1:41.0-1:41.5 |  | granny | skims-floor | low | left foot travels at 1.06 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 1:41.5-1:42.7 |  | granny | foot-slide | high | left foot drifts 4.1 cm from where it planted, in one stance of 1.21 s (peak 1 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 1:41.8-1:42.3 |  | granny | skims-floor | low | right foot travels at 1.05 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 1:42.3-1:43.4 |  | granny | foot-slide | high | right foot drifts 3.7 cm from where it planted, in one stance of 1.13 s (peak 1.6 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 1:43.2-1:44.3 |  | granny | foot-slide | high | left foot drifts 3.2 cm from where it planted, in one stance of 1.13 s (peak 1.3 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 1:43.5-1:43.9 |  | granny | skims-floor | low | right foot travels at 1.1 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 1:43.9-1:45.0 |  | granny | foot-slide | high | right foot drifts 2.6 cm from where it planted, in one stance of 1.17 s (peak 1.3 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 1:44.0-1:44.7 |  | teo | foot-slide | medium | left foot drifts 1.2 cm from where it planted, in one stance of 0.71 s (peak 0.3 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 1:44.3-1:44.7 |  | granny | skims-floor | low | left foot travels at 1.07 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 1:44.8-1:45.9 |  | granny | foot-slide | high | left foot drifts 3.8 cm from where it planted, in one stance of 1.17 s (peak 0.9 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 1:45.1-1:45.5 |  | granny | skims-floor | low | right foot travels at 1.05 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 1:45.5-1:46.7 |  | granny | foot-slide | high | right foot drifts 4 cm from where it planted, in one stance of 1.17 s (peak 1.4 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 1:46.2-1:46.4 |  | granny | skims-floor | low | left foot travels at 0.96 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 1:46.4-1:47.5 |  | granny | foot-slide | high | left foot drifts 3.3 cm from where it planted, in one stance of 1.08 s (peak 1.1 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 1:46.7-1:47.1 |  | granny | skims-floor | low | right foot travels at 1.11 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| ... 135 more in report.json | | | | | | |

Not measured: Feet hidden under a robe still count (the slide is in the skeleton); whether it is visible is the strip review.

## clipping: FAIL

clipping: FAIL (0 critical, 69 high, 33 medium, 65 low); worst film clipping-gate 0:00.0-0:00.0: clipping gate FAIL: 52 visible clipping fault(s) that no contact declares (6 high, 18 medium, 28 low), in 100 time ranges

Numbers: `{"gate":{"status":"FAIL","at":"2026-12-19T06:20:55.004Z","counts":{"faults":113,"visibleFaults":52,"confirmedFaults":52,"findings":218,"visible":100,"confirmed":100,"waived":0,"hidden":118,"hiddenBehindEdge":0,"declaredContacts":11},"frames":6043,"fps":24,"tauCm":{"self":1.5,"handHand":2.5,"body":1.5,"prop":1.5,"set":1.5,"ground":2,"layer":1.5},"partial":null},"waivers":0,"belowFloorCm":{"teo.Left":0,"teo.Right":0,"granny.Left":8,"granny.Right":7.8,"ama.Left":0,"ama.Right":4.6,"pip.Left":0,"pip.Right":0}}`

| When | Shot | Who | Issue | Severity | Measured | Threshold |
|---|---|---|---|---|---|---|
| 0:00.0-0:00.0 |  | film | clipping-gate | high | clipping gate FAIL: 52 visible clipping fault(s) that no contact declares (6 high, 18 medium, 28 low), in 100 time ranges | gate PASS: zero confirmed clipping |
| 0:00.0-0:09.0 | 2 | granny | clip:self | high | left forearm / torso 6.6 cm VISIBLE (s2:self:granny~granny@3.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:00.0-0:00.0 | 2 | teo+granny | clip:cc | low | right forearm / left hand 2.1 cm (hidden from the shot camera) (s1:cc:granny~teo@0.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:01.1-0:01.3 | 2 | teo+granny | clip:cc | low | right forearm / left hand 2.1 cm (hidden from the shot camera) (s1:cc:granny~teo@1.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:01.8-0:02.4 | 2 | teo+granny | clip:cc | low | right forearm / left hand 2.2 cm (hidden from the shot camera) (s1:cc:granny~teo@1.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:03.2-0:03.8 | 3 | teo+granny | clip:cc | high | right forearm / left hand 2.2 cm VISIBLE (s2:cc:granny~teo@3.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:03.3-0:03.3 | 2 | granny | below-floor | medium | right foot 1.8 cm below the floor | <= 1.5 cm (gate floors 2 cm) |
| 0:05.7-0:07.0 | 3 | granny+teo | clip:cc | high | left forearm / head 5.1 cm VISIBLE (s2:cc:granny~teo@5.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:06.2-0:06.6 | 3 | teo | clip:self | high | right forearm / head 2.6 cm VISIBLE (s2:self:teo~teo@6.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:07.7-0:07.8 | 2 | granny | below-floor | medium | right foot 2.5 cm below the floor | <= 1.5 cm (gate floors 2 cm) |
| 0:07.7-0:07.9 | 3 | teo+granny | clip:cc | low | right hand / left hand 3.1 cm (hidden from the shot camera) (s2:cc:granny~teo@7.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:08.5-0:10.0 | 3 | granny+teo | clip:cc | high | left forearm / head 7.7 cm VISIBLE (s3:cc:granny~teo@9.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:08.9-0:17.9 | 4 | bunny+set | clip:cs | high | torso / twinkle64v2_houses @(-10.5,0.0,2.6) 4.3 cm VISIBLE (s4:cs:bunny~set:twinkle64v2_houses@14.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:10.0-0:10.7 | 4 | granny | clip:self | high | left forearm / torso 5.6 cm VISIBLE (s3:self:granny~granny@10.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:10.8-0:11.5 | 4 | teo+granny | clip:cc | high | head / left forearm 4 cm VISIBLE (s3:cc:granny~teo@10.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:10.8-0:10.8 | 3 | granny | below-floor | medium | right foot 1.8 cm below the floor | <= 1.5 cm (gate floors 2 cm) |
| 0:11.4-0:49.7 | 4 | granny | clip:self | high | left forearm / torso 8.8 cm VISIBLE (s7:self:granny~granny@29.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:12.2-0:12.3 | 4 | teo+granny | clip:cc | high | right forearm / left hand 1.6 cm VISIBLE (s3:cc:granny~teo@12.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:15.2-0:15.2 | 5 | teo | clip:self | high | right hand / torso 1.7 cm VISIBLE (s4:self:teo~teo@15.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:15.3-0:15.6 | 4 | granny | below-floor | medium | left foot 1.8 cm below the floor | <= 1.5 cm (gate floors 2 cm) |
| 0:17.7-0:18.1 | 4 | granny | below-floor | medium | left foot 2.2 cm below the floor | <= 1.5 cm (gate floors 2 cm) |
| 0:23.3-0:28.3 | 7 | bunny+set | clip:cs | low | torso / twinkle64v2_houses @(-10.5,0.0,2.6) 4.3 cm (hidden from the shot camera) (s6:cs:bunny~set:twinkle64v2_houses@23.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:24.5-0:24.8 | 6 | granny | below-floor | medium | left foot 1.8 cm below the floor | <= 1.5 cm (gate floors 2 cm) |
| 0:26.8-0:27.2 | 6 | granny | below-floor | medium | left foot 2.3 cm below the floor | <= 1.5 cm (gate floors 2 cm) |
| 0:33.3-0:33.8 | 8 | teo | clip:self | low | right hand / torso 2.9 cm (hidden from the shot camera) (s7:self:teo~teo@33.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:33.6-0:33.9 | 7 | granny | below-floor | medium | left foot 1.9 cm below the floor | <= 1.5 cm (gate floors 2 cm) |
| 0:35.0-0:40.9 | 9 | bunny+set | clip:cs | low | torso / twinkle64v2_houses @(-10.5,0.0,2.6) 4.3 cm (hidden from the shot camera) (s8:cs:bunny~set:twinkle64v2_houses@35.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:36.0-0:36.3 | 8 | granny | below-floor | medium | left foot 2.4 cm below the floor | <= 1.5 cm (gate floors 2 cm) |
| 0:42.7-0:43.0 | 9 | granny | below-floor | medium | left foot 2 cm below the floor | <= 1.5 cm (gate floors 2 cm) |
| 0:42.8-0:43.0 | 10 | teo | clip:self | low | left forearm / torso 2.5 cm (hidden from the shot camera) (s9:self:teo~teo@42.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:45.1-0:45.5 | 9 | granny | below-floor | medium | left foot 2.2 cm below the floor | <= 1.5 cm (gate floors 2 cm) |
| 0:47.9-0:48.5 | 11 | teo+granny | clip:cc | high | right hand / left hand 2.9 cm VISIBLE (s10:cc:granny~teo@48.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:48.0-0:48.0 | 10 | granny | below-floor | medium | right foot 2.5 cm below the floor | <= 1.5 cm (gate floors 2 cm) |
| 0:49.7-0:50.3 | 11 | granny+teo | clip:cc | high | left forearm / head 5.9 cm VISIBLE (s10:cc:granny~teo@49.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:50.3-0:51.0 | 11 | granny | clip:self | high | left forearm / torso 4.1 cm VISIBLE (s10:self:granny~granny@50.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:51.1-0:51.1 | 10 | granny | below-floor | medium | right foot 1.8 cm below the floor | <= 1.5 cm (gate floors 2 cm) |
| 0:51.1-0:51.6 | 11 | teo+granny | clip:cc | high | head / left forearm 3.9 cm VISIBLE (s10:cc:granny~teo@51.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:51.8-0:54.5 | 11 | granny | clip:self | high | left forearm / torso 5.9 cm VISIBLE (s10:self:granny~granny@51.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:52.3-0:52.6 | 11 | granny+teo | clip:cc | high | left forearm / head 2 cm VISIBLE (s10:cc:granny~teo@52.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:53.1-1:46.1 | 12 | bunny+set | clip:cs | high | torso / twinkle64v2_houses @(-10.5,0.0,2.6) 4.3 cm VISIBLE (s11:cs:bunny~set:twinkle64v2_houses@53.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:54.3-0:54.4 | 11 | granny | below-floor | medium | right foot 1.7 cm below the floor | <= 1.5 cm (gate floors 2 cm) |
| 0:54.6-0:55.1 | 12 | teo+granny | clip:cc | low | head / left forearm 4 cm (hidden from the shot camera) (s11:cc:granny~teo@54.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:55.0-0:57.7 | 12 | granny | clip:self | low | left forearm / torso 4.7 cm (hidden from the shot camera) (s11:self:granny~granny@55.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:56.0-0:57.5 | 12 | teo+granny | clip:cc | low | right forearm / left hand 2.4 cm (hidden from the shot camera) (s11:cc:granny~teo@56.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:57.6-0:57.6 | 11 | granny | below-floor | medium | right foot 1.8 cm below the floor | <= 1.5 cm (gate floors 2 cm) |
| 0:58.3-1:41.7 | 12 | granny | clip:self | high | left forearm / torso 5.6 cm VISIBLE (s17:self:granny~granny@87.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:58.5-1:00.0 | 12 | granny+set | clip:cs | high | left foot / twinkle64v4_grass @(-11.5,0.1,3.9) 4.5 cm VISIBLE (s11:cs:granny~set:twinkle64v4_grass@58.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:59.0-1:00.8 | 12 | teo+set | clip:cs | high | right thigh / twinkle64v4_grass @(-11.8,0.1,3.8) 3.3 cm VISIBLE (s12:cs:teo~set:twinkle64v4_grass@59.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:59.4-0:59.9 | 13 | teo+granny | clip:cc | low | right forearm / left hand 2.3 cm (hidden from the shot camera) (s12:cc:granny~teo@59.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:00.8-1:00.8 | 12 | granny | below-floor | medium | right foot 1.7 cm below the floor | <= 1.5 cm (gate floors 2 cm) |
| 1:01.1-1:01.4 | 13 | teo+granny | clip:cc | low | right forearm / left hand 2.3 cm (hidden from the shot camera) (s12:cc:granny~teo@61.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:02.1-1:02.2 | 13 | teo+granny | clip:cc | low | right forearm / left hand 2 cm (hidden from the shot camera) (s12:cc:granny~teo@62.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:32.3-1:32.5 | 18 | teo | clip:self | high | right forearm / head 1.9 cm VISIBLE (s17:self:teo~teo@92.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:34.7-1:35.7 | 19 | granny+teo | clip:cc | high | left forearm / head 5.9 cm VISIBLE (s18:cc:granny~teo@94.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:35.7-1:38.0 | 19 | teo+set | clip:cs | high | left foot / twinkle64v2_houses @(-10.5,0.0,2.6) 2.8 cm VISIBLE (s18:cs:teo~set:twinkle64v2_houses@95.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:36.4-1:38.0 | 19 | teo+bunny | clip:cc | high | left foot / torso 3.5 cm VISIBLE (s18:cc:bunny~teo@96.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:37.0-1:37.0 | 18 | granny | below-floor | medium | right foot 1.9 cm below the floor | <= 1.5 cm (gate floors 2 cm) |
| 1:37.3-1:37.3 | 19 | teo+granny | clip:cc | low | right forearm / left hand 2 cm (hidden from the shot camera) (s18:cc:granny~teo@97.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:38.7-1:39.3 | 19 | teo+granny | clip:cc | high | head / left forearm 2.9 cm VISIBLE (s19:cc:granny~teo@98.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:39.8-1:39.8 | 20 | granny+set | clip:cs | high | left foot / twinkle64v4_grass @(-10.0,0.1,3.5) 2 cm VISIBLE (s19:cs:granny~set:twinkle64v4_grass@99.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:40.1-1:40.1 | 19 | granny | below-floor | medium | right foot 1.8 cm below the floor | <= 1.5 cm (gate floors 2 cm) |
| 1:40.1-1:40.7 | 20 | teo+granny | clip:cc | high | right forearm / left hand 2.3 cm VISIBLE (s19:cc:granny~teo@100.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:40.5-1:41.4 | 20 | teo+set | clip:cs | high | left thigh / twinkle64v4_grass @(-9.6,0.1,3.2) 3.5 cm VISIBLE (s19:cs:teo~set:twinkle64v4_grass@100.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:41.3-1:41.6 | 20 | teo+granny | clip:cc | high | right forearm / left hand 2.2 cm VISIBLE (s19:cc:granny~teo@101.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:42.5-1:43.2 | 20 | granny | clip:self | high | left forearm / torso 4.6 cm VISIBLE (s19:self:granny~granny@102.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:42.8-1:43.1 | 20 | teo+granny | clip:cc | high | right forearm / left hand 2.1 cm VISIBLE (s19:cc:granny~teo@102.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:43.3-1:43.4 | 20 | granny | below-floor | medium | right foot 1.7 cm below the floor | <= 1.5 cm (gate floors 2 cm) |
| 1:46.6-1:46.6 | 20 | granny | below-floor | medium | right foot 1.8 cm below the floor | <= 1.5 cm (gate floors 2 cm) |
| 1:47.6-1:49.0 | 22 | granny | clip:self | high | left forearm / torso 3.5 cm VISIBLE (s21:self:granny~granny@107.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:47.6-1:48.1 | 22 | bunny+set | clip:cs | high | torso / twinkle64v4_grass @(-9.5,0.1,3.1) 4 cm VISIBLE (s21:cs:bunny~set:twinkle64v4_grass@107.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:48.5-1:48.9 | 22 | teo+granny | clip:cc | high | right forearm / left hand 2.8 cm VISIBLE (s21:cc:granny~teo@108.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:49.8-1:49.8 | 21 | granny | below-floor | medium | right foot 1.7 cm below the floor | <= 1.5 cm (gate floors 2 cm) |
| 1:49.8-1:51.3 | 22 | granny | clip:self | high | left forearm / torso 3.8 cm VISIBLE (s21:self:granny~granny@109.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:50.0-1:50.4 | 22 | teo+granny | clip:cc | high | right forearm / left hand 2.4 cm VISIBLE (s21:cc:granny~teo@110.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:51.0-1:51.3 | 22 | teo+granny | clip:cc | high | right forearm / left hand 2.1 cm VISIBLE (s21:cc:granny~teo@111.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:52.3-1:55.9 | 23 | granny | clip:self | high | left forearm / torso 5.1 cm VISIBLE (s22:self:granny~granny@112.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:54.5-1:55.8 | 23 | bunny+teo | clip:cc | high | head / torso 6.5 cm VISIBLE (s22:cc:bunny~teo@114.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:56.5-1:56.5 | 23 | granny | below-floor | medium | right foot 3 cm below the floor | <= 1.5 cm (gate floors 2 cm) |
| 1:58.6-1:58.6 | 24 | teo | clip:acc | low | left foot / m_Leftshaft 2.1 cm (hidden from the shot camera) (s23:acc:teo~teo:m_Leftshaft@118.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:59.6-1:59.6 | 23 | granny | below-floor | medium | right foot 1.7 cm below the floor | <= 1.5 cm (gate floors 2 cm) |
| 2:00.8-2:13.8 | 24 | granny | clip:self | high | left forearm / torso 8.8 cm VISIBLE (s24:self:granny~granny@121.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:00.9-2:01.1 | 24 | teo | clip:acc | low | left foot / m_Leftshaft 2.1 cm (hidden from the shot camera) (s23:acc:teo~teo:m_Leftshaft@121.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:02.4-2:02.5 | 25 | teo+granny | clip:cc | low | right hand / left hand 2.6 cm (hidden from the shot camera) (s24:cc:granny~teo@122.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:02.8-2:02.9 | 24 | granny | below-floor | medium | right foot 1.7 cm below the floor | <= 1.5 cm (gate floors 2 cm) |
| 2:05.3-2:05.8 | 24 | granny | below-floor | medium | left foot 2.6 cm below the floor | <= 1.5 cm (gate floors 2 cm) |
| 2:07.8-2:08.2 | 25 | granny | below-floor | medium | left foot 2.3 cm below the floor | <= 1.5 cm (gate floors 2 cm) |
| 2:08.6-2:08.7 | 26 | ama+set | clip:cs | high | head / twinkle64v2_houses @(-7.1,1.0,1.9) 4.1 cm VISIBLE (s25:cs:ama~set:twinkle64v2_houses@128.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:11.6-2:11.7 | 25 | granny | below-floor | medium | right foot 2.6 cm below the floor | <= 1.5 cm (gate floors 2 cm) |
| 2:11.7-2:11.8 | 26 | teo+granny | clip:cc | low | right forearm / left hand 2.2 cm (hidden from the shot camera) (s25:cc:granny~teo@131.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:13.4-2:13.8 | 27 | teo+granny | clip:cc | high | right forearm / left hand 2.9 cm VISIBLE (s26:cc:granny~teo@133.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:14.7-2:14.8 | 26 | granny | below-floor | medium | right foot 1.7 cm below the floor | <= 1.5 cm (gate floors 2 cm) |
| 2:14.8-2:16.2 | 27 | granny | clip:self | low | left forearm / torso 3 cm (hidden from the shot camera) (s26:self:granny~granny@134.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:17.2-2:32.8 | 27 | granny | clip:self | high | left forearm / torso 5.8 cm VISIBLE (s27:self:granny~granny@138.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:17.9-2:18.0 | 26 | granny | below-floor | medium | right foot 1.8 cm below the floor | <= 1.5 cm (gate floors 2 cm) |
| 2:18.3-2:18.5 | 28 | teo+granny | clip:cc | low | right forearm / left hand 2.5 cm (hidden from the shot camera) (s27:cc:granny~teo@138.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:22.5-2:23.8 | 28 | teo | clip:self | low | head / right forearm 3.9 cm (hidden from the shot camera) (s27:self:teo~teo@142.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:24.5-2:24.6 | 28 | granny | below-floor | high | right foot 3.1 cm below the floor | <= 1.5 cm (gate floors 2 cm) |
| 2:27.6-2:27.7 | 28 | granny | below-floor | medium | right foot 1.7 cm below the floor | <= 1.5 cm (gate floors 2 cm) |
| 2:30.9-2:30.9 | 29 | granny | below-floor | medium | right foot 1.7 cm below the floor | <= 1.5 cm (gate floors 2 cm) |
| 2:32.3-2:38.0 | 30 | bunny+set | clip:cs | high | torso / twinkle64v4_grass @(-1.4,0.1,1.4) 4.3 cm VISIBLE (s29:cs:bunny~set:twinkle64v4_grass@152.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:33.9-2:34.0 | 30 | granny | clip:self | low | left forearm / torso 1.5 cm (hidden from the shot camera) (s29:self:granny~granny@154.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:34.1-2:34.1 | 29 | granny | below-floor | medium | right foot 1.8 cm below the floor | <= 1.5 cm (gate floors 2 cm) |
| 2:34.4-2:54.1 | 30 | granny+set | clip:cs | high | right foot / twinkle64v2 @(-0.1,0.0,1.2) 4.8 cm VISIBLE (s31:cs:granny~set:twinkle64v2@163.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:34.7-2:39.3 | 30 | granny | clip:self | high | left forearm / torso 4.8 cm VISIBLE (s30:self:granny~granny@156.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:36.0-2:38.0 | 30 | granny+teo | clip:cc | low | left forearm / head 17.8 cm (hidden from the shot camera) (s30:cc:granny~teo@156.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:36.3-2:38.6 | 30 | teo+set | clip:cs | high | torso / sheep63_clover @(-1.9,0.2,1.0) 3.3 cm VISIBLE (s30:cs:teo~set:sheep63_clover@156.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:37.3-2:37.4 | 30 | granny | below-floor | medium | right foot 1.7 cm below the floor | <= 1.5 cm (gate floors 2 cm) |
| 2:43.2-2:43.6 | 31 | granny | below-floor | high | left foot 8 cm below the floor | <= 1.5 cm (gate floors 2 cm) |
| 2:44.7-2:51.3 | 32 | granny | clip:self | high | left forearm / torso 3.9 cm VISIBLE (s31:self:granny~granny@164.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:45.4-2:52.0 | 31 | granny | below-floor | high | left foot 7.7 cm below the floor | <= 1.5 cm (gate floors 2 cm) |
| 2:46.0-2:46.3 | 32 | teo+bunny | clip:cc | low | right hand / head 2.3 cm (hidden from the shot camera) (s31:cc:bunny~teo@166.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:46.2-2:46.3 | 32 | granny | clip:acc | low | left foot / m_Leftshaft 1.9 cm (hidden from the shot camera) (s31:acc:granny~granny:m_Leftshaft@166.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:46.2-2:48.3 | 32 | teo | clip:self | low | left foot / right thigh 3.5 cm (hidden from the shot camera) (s31:self:teo~teo@166.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:46.4-2:47.2 | 32 | teo | clip:acc | low | left shin / right thigh 2.9 cm (hidden from the shot camera) (s31:acc:teo~teo@166.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:47.0-2:47.1 | 32 | granny | clip:acc | low | right foot / m_Rightshaft 2.8 cm (hidden from the shot camera) (s31:acc:granny~granny:m_Rightshaft@167.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:47.8-2:48.0 | 32 | granny | clip:acc | low | left foot / m_Leftshaft 1.8 cm (hidden from the shot camera) (s31:acc:granny~granny:m_Leftshaft@167.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:48.3-2:48.4 | 33 | teo | clip:acc | low | right thigh / left foot 2.5 cm (hidden from the shot camera) (s32:acc:teo~teo@168.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:48.6-2:48.8 | 33 | granny | clip:acc | low | right foot / m_Rightshaft 2.9 cm (hidden from the shot camera) (s32:acc:granny~granny:m_Rightshaft@168.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:49.8-2:53.9 | 33 | pip+set | clip:cs | low | head / twinkle64v4_walls @(4.9,1.5,-2.2) 8.7 cm (hidden from the shot camera) (s32:cs:pip~set:twinkle64v4_walls@169.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:50.2-2:50.4 | 33 | granny | clip:acc | low | right foot / m_Rightshaft 2.8 cm (hidden from the shot camera) (s32:acc:granny~granny:m_Rightshaft@170.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| ... 47 more in report.json | | | | | | |

Not measured: Mesh-against-mesh interpenetration is measured by the clipping gate only (not re-measured here).

## attachment: FAIL

attachment: FAIL (2 critical, 1 high, 2 medium, 0 low); worst clock teleport 3:32.3-3:32.3: clock jumps 50.29 m in one frame without a hand

Numbers: `{"clock":{"heldFrames":0,"worstGripCm":0,"worstGripAt":null,"floatCmMax":24,"holds":[]}}`

| When | Shot | Who | Issue | Severity | Measured | Threshold |
|---|---|---|---|---|---|---|
| 0:00.0-3:32.3 | 1 | clock | sunk-object | medium | clock bottom 5004.5 cm below the surface it rests on | <= 1.5 cm |
| 3:32.3-3:32.3 | 39 | clock | teleport | critical | clock jumps 50.29 m in one frame without a hand | < 0.5 m per frame |
| 3:32.3-3:33.1 | 39 | clock | floating-object | high | clock rests 24 cm above the surface below it, not held | <= 1.5 cm above its support when put down |
| 3:33.2-3:33.5 | 40 | clock | teleport | critical | clock jumps 12.71 m in one frame without a hand | < 0.5 m per frame |
| 3:33.2-4:11.8 | 40 | clock | sunk-object | medium | clock bottom 5004.5 cm below the surface it rests on | <= 1.5 cm |

Not measured: Finger closure round a held object (no finger contact model): close stills.

## gaze: FAIL

gaze: FAIL (0 critical, 117 high, 114 medium, 0 low); worst granny gaze-hit-rate 0:00.0-4:11.8: eyes on the declared target in 52% of settled frames (head within 20 deg: 34%)

Numbers: `{"teo":{"targetFrames":3193,"hitRate":0.83,"headHitRate":0.69,"gazeFrom":"eyes","tolDeg":12,"medianErrDeg":4.7,"switches":32,"latencyMedianS":0.46,"eyeTargetCorr":0.83,"headSpeedMax":263.7},"granny":{"targetFrames":3089,"hitRate":0.52,"headHitRate":0.34,"gazeFrom":"eyes","tolDeg":12,"medianErrDeg":13.5,"switches":16,"latencyMedianS":9,"eyeTargetCorr":0.92,"headSpeedMax":271.6},"ama":{"switches":0,"latencyMedianS":null,"headSpeedMax":399.5},"pip":{"switches":0,"latencyMedianS":null,"headSpeedMax":205.2}}`

| When | Shot | Who | Issue | Severity | Measured | Threshold |
|---|---|---|---|---|---|---|
| 0:00.0-4:11.8 |  | granny | gaze-hit-rate | high | eyes on the declared target in 52% of settled frames (head within 20 deg: 34%) | >= 80% within 12 deg (eyes) |
| 0:00.0-0:01.9 | 1 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:00.5-0:00.7 | 1 | ama | head-snap | high | head turns at 390 deg/s | <= 300 deg/s |
| 0:01.9-0:03.5 | 1 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:02.5-0:05.5 | 1 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:02.5-0:07.5 | 1 | granny | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:02.8-0:03.0 | 1 | ama | head-snap | high | head turns at 394 deg/s | <= 300 deg/s |
| 0:04.2-0:06.8 | 2 | granny | gaze-latency | high | takes 2.54 s to look at the new target | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:04.3-0:07.4 | 2 | granny | neck-rotation | high | head turned 99.9 deg from the chest | <= 80 deg (cervical rotation) |
| 0:05.0-0:06.5 | 2 | granny | gaze-off-target | high | looks 65.4 deg away from the target (eyes) | <= 12 deg once settled (0.8 s) |
| 0:05.0-0:07.3 | 2 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:09.3-0:09.5 | 3 | ama | head-snap | high | head turns at 394 deg/s | <= 300 deg/s |
| 0:10.5-0:12.8 | 3 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:11.5-0:14.5 | 3 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:11.6-0:11.8 | 3 | ama | head-snap | high | head turns at 397 deg/s | <= 300 deg/s |
| 0:12.3-0:15.2 | 3 | granny | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:12.5-0:14.0 | 3 | granny | neck-rotation | high | head turned 91 deg from the chest | <= 80 deg (cervical rotation) |
| 0:13.2-0:15.1 | 3 | granny | gaze-off-target | high | looks 69.3 deg away from the target (eyes) | <= 12 deg once settled (0.8 s) |
| 0:13.4-0:14.4 | 3 | teo | gaze-off-target | high | looks 104.6 deg away from the target (eyes) | <= 12 deg once settled (0.8 s) |
| 0:13.8-0:16.1 | 3 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:16.2-0:18.4 | 4 | granny | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:18.1-0:18.3 | 5 | ama | head-snap | high | head turns at 397 deg/s | <= 300 deg/s |
| 0:18.9-0:21.9 | 5 | granny | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:19.3-0:21.5 | 5 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:19.5-0:23.6 | 5 | granny | neck-rotation | high | head turned 83.7 deg from the chest | <= 80 deg (cervical rotation) |
| 0:20.4-0:20.6 | 5 | ama | head-snap | high | head turns at 391 deg/s | <= 300 deg/s |
| 0:22.1-0:24.4 | 5 | granny | gaze-off-target | high | looks 84.6 deg away from the target (eyes) | <= 12 deg once settled (0.8 s) |
| 0:22.6-0:24.9 | 5 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:25.4-0:27.5 | 6 | granny | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:26.0-0:30.3 | 6 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:26.8-0:27.0 | 6 | ama | head-snap | high | head turns at 394 deg/s | <= 300 deg/s |
| 0:28.1-0:31.1 | 6 | granny | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:28.6-0:32.9 | 6 | granny | neck-rotation | high | head turned 83.8 deg from the chest | <= 80 deg (cervical rotation) |
| 0:29.2-0:29.4 | 6 | ama | head-snap | high | head turns at 392 deg/s | <= 300 deg/s |
| 0:29.5-0:30.8 | 7 | teo | gaze-latency | medium | takes 1.29 s to look at the new target | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:30.8-0:33.6 | 7 | granny | gaze-off-target | high | looks 76.2 deg away from the target (eyes) | <= 12 deg once settled (0.8 s) |
| 0:31.4-0:33.6 | 7 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:34.5-0:36.7 | 7 | granny | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:34.6-0:36.0 | 7 | teo | gaze-latency | medium | takes 1.33 s to look at the new target | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:34.7-0:39.1 | 7 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:35.6-0:35.8 | 8 | ama | head-snap | high | head turns at 392 deg/s | <= 300 deg/s |
| 0:37.2-0:40.2 | 8 | granny | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:37.8-0:41.9 | 8 | granny | neck-rotation | high | head turned 83.8 deg from the chest | <= 80 deg (cervical rotation) |
| 0:38.0-0:38.2 | 8 | ama | head-snap | high | head turns at 394 deg/s | <= 300 deg/s |
| 0:40.2-0:42.4 | 8 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:40.3-0:42.7 | 8 | granny | gaze-off-target | high | looks 76.5 deg away from the target (eyes) | <= 12 deg once settled (0.8 s) |
| 0:40.7-0:42.4 | 8 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:43.5-0:47.9 | 9 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:43.6-0:45.8 | 9 | granny | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:44.4-0:44.6 | 9 | ama | head-snap | high | head turns at 391 deg/s | <= 300 deg/s |
| 0:46.3-0:47.8 | 9 | granny | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:46.8-0:47.0 | 9 | ama | head-snap | high | head turns at 397 deg/s | <= 300 deg/s |
| 0:46.8-0:47.6 | 9 | granny | neck-rotation | high | head turned 88.2 deg from the chest | <= 80 deg (cervical rotation) |
| 0:48.0-0:53.5 | 10 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:49.0-0:51.2 | 10 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:52.3-0:54.5 | 10 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:53.2-0:53.4 | 11 | ama | head-snap | high | head turns at 397 deg/s | <= 300 deg/s |
| 0:55.5-0:55.7 | 11 | ama | head-snap | high | head turns at 395 deg/s | <= 300 deg/s |
| 0:57.8-1:00.0 | 11 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:00.8-1:04.7 | 12 | granny | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:01.8-1:04.8 | 12 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:02.0-1:02.2 | 12 | ama | head-snap | high | head turns at 394 deg/s | <= 300 deg/s |
| 1:02.1-1:04.0 | 12 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:02.8-1:05.0 | 12 | granny | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:02.9-1:04.6 | 12 | granny | neck-rotation | high | head turned 91.6 deg from the chest | <= 80 deg (cervical rotation) |
| 1:03.6-1:04.8 | 12 | teo | gaze-latency | medium | takes 1.21 s to look at the new target | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:03.7-1:05.0 | 12 | granny | gaze-off-target | high | looks 51.6 deg away from the target (eyes) | <= 12 deg once settled (0.8 s) |
| 1:04.3-1:04.5 | 13 | ama | head-snap | high | head turns at 389 deg/s | <= 300 deg/s |
| 1:06.5-1:08.8 | 13 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:10.8-1:11.0 | 14 | ama | head-snap | high | head turns at 397 deg/s | <= 300 deg/s |
| 1:12.0-1:14.2 | 14 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:13.1-1:13.3 | 14 | ama | head-snap | high | head turns at 397 deg/s | <= 300 deg/s |
| 1:14.4-1:16.1 | 14 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:15.0-1:16.0 | 14 | teo | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:15.3-1:17.5 | 14 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:18.6-1:23.0 | 15 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:19.5-1:19.7 | 15 | ama | head-snap | high | head turns at 389 deg/s | <= 300 deg/s |
| 1:19.7-1:22.7 | 15 | granny | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:20.5-1:36.8 | 15 | granny | gaze-off-target | high | looks 52.9 deg away from the target (eyes) | <= 12 deg once settled (0.8 s) |
| 1:21.9-1:22.1 | 16 | ama | head-snap | high | head turns at 396 deg/s | <= 300 deg/s |
| 1:24.1-1:26.3 | 16 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:24.1-1:25.9 | 16 | granny | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:27.4-1:31.8 | 17 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:27.8-1:37.8 | 17 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:28.3-1:28.5 | 17 | ama | head-snap | high | head turns at 395 deg/s | <= 300 deg/s |
| 1:30.7-1:30.8 | 17 | ama | head-snap | high | head turns at 396 deg/s | <= 300 deg/s |
| 1:32.9-1:35.1 | 18 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:35.8-1:40.5 | 18 | granny | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:36.2-1:40.6 | 18 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:36.5-1:37.6 | 18 | teo | gaze-off-target | high | looks 56 deg away from the target (eyes) | <= 12 deg once settled (0.8 s) |
| 1:37.1-1:37.3 | 18 | ama | head-snap | high | head turns at 396 deg/s | <= 300 deg/s |
| 1:39.0-1:52.1 | 19 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:39.5-1:39.6 | 19 | ama | head-snap | high | head turns at 389 deg/s | <= 300 deg/s |
| 1:41.7-1:43.9 | 19 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:45.0-1:47.2 | 20 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:45.9-1:46.1 | 20 | ama | head-snap | high | head turns at 398 deg/s | <= 300 deg/s |
| 1:48.2-1:48.4 | 21 | ama | head-snap | high | head turns at 396 deg/s | <= 300 deg/s |
| 1:50.5-1:52.7 | 21 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:53.0-1:55.2 | 22 | granny | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:53.3-1:55.3 | 22 | granny | neck-rotation | high | head turned 99.7 deg from the chest | <= 80 deg (cervical rotation) |
| 1:53.8-1:56.0 | 22 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:54.3-1:59.3 | 22 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:54.7-1:54.8 | 22 | ama | head-snap | high | head turns at 390 deg/s | <= 300 deg/s |
| 1:57.0-1:57.2 | 23 | ama | head-snap | high | head turns at 394 deg/s | <= 300 deg/s |
| 1:59.2-2:01.5 | 23 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 2:00.4-2:02.9 | 23 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 2:02.1-2:03.8 | 24 | granny | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 2:02.5-2:04.0 | 24 | teo | gaze-off-target | high | looks 76.1 deg away from the target (eyes) | <= 12 deg once settled (0.8 s) |
| 2:03.5-2:03.6 | 24 | ama | head-snap | high | head turns at 394 deg/s | <= 300 deg/s |
| 2:04.7-2:20.1 | 24 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 2:05.5-2:07.7 | 24 | granny | gaze-off-target | high | looks 50.6 deg away from the target (eyes) | <= 12 deg once settled (0.8 s) |
| 2:05.8-2:06.0 | 24 | ama | head-snap | high | head turns at 397 deg/s | <= 300 deg/s |
| 2:06.0-2:08.3 | 24 | granny | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 2:09.2-2:11.4 | 25 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 2:12.1-2:21.2 | 25 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 2:17.2-2:24.8 | 26 | granny | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 2:18.8-2:19.0 | 27 | ama | head-snap | high | head turns at 397 deg/s | <= 300 deg/s |
| 2:19.0-2:22.0 | 27 | granny | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 2:19.2-2:24.3 | 27 | granny | neck-rotation | high | head turned 90.2 deg from the chest | <= 80 deg (cervical rotation) |
| 2:19.8-2:23.0 | 27 | granny | gaze-off-target | high | looks 49.4 deg away from the target (eyes) | <= 12 deg once settled (0.8 s) |
| ... 111 more in report.json | | | | | | |

Not measured: Gaze needs declared intent: frames without a look target are only checked for range, speed and shaking. Eye direction from the eye-look shape keys uses an estimated degrees-per-weight (README); confirm with close stills.

## animals: NOT-MEASURED

animals: NOT-MEASURED (0 critical, 0 high, 0 medium, 0 low)

Numbers: `{}`

Not measured: Species-typical gait (diagonal-pair walk, hoof placement order) beyond foot support; ear and tail expressiveness quality: strips. Birds (doves) are not measured.

## faces: WARN

faces: WARN (0 critical, 0 high, 1 medium, 0 low); worst teo mouthing 3:18.3-3:19.5: mouth open outside the sung lines

Numbers: `{"teo":{"age":"toddler","blinks":53,"perMin":12.6,"closures":3,"longestGapS":18.8,"expressionStates":35,"statesPerMin":8.3,"lipLagMs":-42,"lipCorr":0.931,"lipCorrAt0":0.86,"lines":[{"t":[11.52,23.28],"lagMs":-42,"corr":0.94,"coverage":1},{"t":[23.28,29.52],"lagMs":-42,"corr":0.88,"coverage":0.99},{"t":[29.52,35.04],"lagMs":-42,"corr":0.92,"coverage":1},{"t":[35.04,40.9],"lagMs":-42,"corr":0.95,"coverage":1},{"t":[40.9,47.04],"lagMs":-42,"corr":0.92,"coverage":1},{"t":[64.16,75.52],"lagMs":-42,"corr":0.96,"coverage":1},{"t":[75.52,81.16],"lagMs":-33,"corr":0.93,"coverage":1},{"t":[81.16,87.16],"lagMs":-42,"corr":0.93,"coverage":1},{"t":[87.16,92.42],"lagMs":-50,"corr":0.88,"coverage":0.92},{"t":[93.52,98.8],"lagMs":-33,"corr":0.95,"coverage":1},{"t":[115.4,126.64],"lagMs":-42,"corr":0.94,"coverage":1},{"t":[126.64,132.7],"lagMs":-42,"corr":0.95,"coverage":1},{"t":[132.7,138.24],"lagMs":-33,"corr":0.92,"coverage":1},{"t":[138.24,141.78],"lagMs":-42,"corr":0.89,"coverage":1},{"t":[141.78,144.42],"lagMs":-42,"corr":0.95,"coverage":1},{"t":[144.42,150.48],"lagMs":-42,"corr":0.9,"coverage":1},{"t":[162.36,167.86],"lagMs":-42,"corr":0.91,"coverage":0.99},{"t":[168.64,173.9],"lagMs":-42,"corr":0.95,"coverage":0.99},{"t":[174.64,179.88],"lagMs":-42,"corr":0.94,"coverage":1},{"t":[179.88,185.94],"lagMs":-42,"corr":0.96,"coverage":1},{"t":[185.94,191.96],"lagMs":-42,"corr":0.94,"coverage":1},{"t":[191.96,198.08],"lagMs":-42,"corr":0.93,"coverage":0.99},{"t":[201.18,206.32],"lagMs":-33,"corr":0.94,"coverage":0.99},{"t":[206.32,212.44],"lagMs":-42,"corr":0.94,"coverage":1},{"t":[212.44,218.08],"lagMs":-42,"corr":0.96,"coverage":1},{"t":[218.08,224.14],"lagMs":-42,"corr":0.88,"coverage":1},{"t":[224.14,230.22],"lagMs":-42,"corr":0.91,"coverage":1},{"t":[230.22,237.04],"lagMs":-42,"corr":0.91,"coverage":0.98}]},"granny":{"age":"adult","blinks":64,"perMin":15.3,"closures":0,"longestGapS":6,"expressionStates":8,"statesPerMin":1.9},"blinkSync":{"teo+granny":0.04}}`

| When | Shot | Who | Issue | Severity | Measured | Threshold |
|---|---|---|---|---|---|---|
| 3:18.3-3:19.5 | 37 | teo | mouthing | medium | mouth open outside the sung lines | the singer's mouth moves on the sung lines only |

Not measured: Lip-sync is measured against client/src/engine/twinkle64v2-data.json (the vocal envelope the mouth track reads); viseme SHAPES (which vowel) are judged in close stills.

## contact: PASS

contact: PASS (0 critical, 0 high, 0 medium, 0 low)

Numbers: `{"teo":{"touchFrames":0,"hoverCmMax":0,"insideCmMax":0},"granny":{"touchFrames":0,"hoverCmMax":0,"insideCmMax":0},"ama":{"touchFrames":0,"hoverCmMax":0,"insideCmMax":0},"pip":{"touchFrames":0,"hoverCmMax":0,"insideCmMax":0},"declaredTouchFrames":0}`

Not measured: Finger placement on the surface (only the palm point is measured). Touches of a person's own body (hand on heart) are not classified here; the clipping gate reports hands inside clothes.
