# V1 validation: episode 62: FAIL

**MANDATORY** for this film (projects/ep62-old-macdonald-farm/v1-validation.json). Made 2026-12-19T05:31:36.944Z in 77 s: 5000 frames at 24 fps, 0:00.0-3:28.3, page runtime (window.__sceneEngine.glow) (page). Counts: 206 critical, 1299 high, 385 medium, 610 low.

Thresholds and their sources: tools/checks/v1-validation/README.md. Numbers never replace the watched strips (CLAUDE.md rule 13).

| Area | Status | Critical | High | Medium | Low |
|---|---|---|---|---|---|
| movement | FAIL | 0 | 58 | 77 | 0 |
| foot-sliding | FAIL | 203 | 913 | 189 | 432 |
| clipping | FAIL | 0 | 243 | 0 | 178 |
| attachment | FAIL | 0 | 1 | 2 | 0 |
| gaze | FAIL | 3 | 80 | 115 | 0 |
| animals | NOT-MEASURED | 0 | 0 | 0 | 0 |
| faces | FAIL | 0 | 1 | 1 | 0 |
| contact | FAIL | 0 | 3 | 1 | 0 |

## movement: FAIL

movement: FAIL (0 critical, 58 high, 77 medium, 0 low); worst ama stride-vs-leg 0:04.8-0:18.0: 20 cm steps at 0.37 m/s, leg 21.9 cm: 1.81x the Froude prediction (11.1 cm, 3.37 steps/s)

Numbers: `{"macdonald":{"age":"adult","leg":0.41,"walks":[{"t":[8.13,9.63],"v":1.37,"cadence":3,"stepCm":45.6,"predStepCm":37.4,"stepRatio":1.22,"froude":0.47,"swingKneeL":66.7,"swingKneeR":73.6},{"t":[21.58,31.42],"v":0.66,"cadence":1.86,"stepCm":35.4,"predStepCm":24.1,"stepRatio":1.47,"froude":0.11,"pelvisYaw":11.1,"pelvisList":13.7,"bobLeg":0.12,"sway":4.9,"transfer":0.33,"swingKneeL":76.5,"swingKneeR":71},{"t":[35.38,38.04],"v":0.58,"cadence":1.97,"stepCm":29.6,"predStepCm":22.4,"stepRatio":1.32,"froude":0.08,"pelvisYaw":11.2,"pelvisList":13.2,"bobLeg":0.11,"sway":4.7,"transfer":0.33,"swingKneeL":75.6,"swingKneeR":69},{"t":[60.71,62.75],"v":0.52,"cadence":1.64,"stepCm":31.6,"predStepCm":20.8,"stepRatio":1.52,"froude":0.07,"pelvisYaw":5.8,"pelvisList":13.9,"bobLeg":0.11,"sway":5.2,"transfer":-0.06,"swingKneeL":73.4,"swingKneeR":68.2},{"t":[88.46,91.13],"v":0.57,"cadence":2,"stepCm":28.5,"predStepCm":22.1,"stepRatio":1.29,"froude":0.08,"pelvisYaw":11.3,"pelvisList":12.9,"bobLeg":0.11,"sway":4.3,"transfer":0.31,"swingKneeL":73.2,"swingKneeR":68.9},{"t":[116.08,117.71],"v":0.52,"cadence":2.12,"stepCm":24.4,"predStepCm":20.8,"stepRatio":1.17,"froude":0.07,"swingKneeL":72.8,"swingKneeR":67.7},{"t":[142.38,144.83],"v":0.56,"cadence":1.75,"stepCm":32.4,"predStepCm":22,"stepRatio":1.47,"froude":0.08,"pelvisYaw":11.6,"pelvisList":13.1,"bobLeg":0.11,"sway":4.5,"transfer":0.32,"swingKneeL":75.4,"swingKneeR":68.8},{"t":[167.42,168.88],"v":1.4,"cadence":2.29,"stepCm":61.3,"predStepCm":37.9,"stepRatio":1.62,"froude":0.49,"swingKneeL":69.4,"swingKneeR":75},{"t":[171.79,179.92],"v":0.65,"cadence":1.89,"stepCm":34.4,"predStepCm":23.9,"stepRatio":1.44,"froude":0.11,"pelvisYaw":12.8,"pelvisList":13.3,"bobLeg":0.11,"sway":5.7,"transfer":0.21,"swingKneeL":76.7,"swingKneeR":70.6},{"t":[204.71,206.17],"v":0.42,"cadence":1.55,"stepCm":27.4,"predStepCm":18.5,"stepRatio":1.48,"froude":0.04,"swingKneeL":74.5,"swingKneeR":68.1}],"playRate":1,"stepCv":0.29,"turnRateP99":84.9,"crouches":[{"t":[185.88,188],"dropCm":9.1,"knee":82.7,"descentS":1.58,"corr":0.97}]},"ama":{"age":"child","leg":0.22,"walks":[{"t":[4.79,17.96],"v":0.37,"cadence":1.86,"stepCm":20,"predStepCm":11.1,"stepRatio":1.81,"froude":0.06,"pelvisYaw":48.9,"pelvisList":13.2,"bobLeg":0.73,"sway":4.7,"transfer":0.56,"swingKneeL":96.6,"swingKneeR":73.8},{"t":[35.33,42.79],"v":0.38,"cadence":1.94,"stepCm":19.4,"predStepCm":11.1,"stepRatio":1.74,"froude":0.07,"pelvisYaw":12.4,"pelvisList":13.5,"bobLeg":0.12,"sway":3.4,"transfer":0.53,"swingKneeL":85,"swingKneeR":71.7},{"t":[57.38,61.58],"v":0.35,"cadence":1.79,"stepCm":19.7,"predStepCm":10.7,"stepRatio":1.84,"froude":0.06,"pelvisYaw":13,"pelvisList":14.1,"bobLeg":0.12,"sway":3.9,"transfer":0.46,"swingKneeL":85.4,"swingKneeR":70.9},{"t":[86.46,93.79],"v":0.37,"cadence":1.81,"stepCm":20.2,"predStepCm":11,"stepRatio":1.85,"froude":0.06,"pelvisYaw":12.3,"pelvisList":13.4,"bobLeg":0.12,"sway":4.4,"transfer":0.45,"swingKneeL":85.3,"swingKneeR":70.8},{"t":[114.5,119],"v":0.35,"caden`

| When | Shot | Who | Issue | Severity | Measured | Threshold |
|---|---|---|---|---|---|---|
| 0:04.8-0:18.0 |  | ama | stride-vs-leg | high | 20 cm steps at 0.37 m/s, leg 21.9 cm: 1.81x the Froude prediction (11.1 cm, 3.37 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 0:05.7-0:16.3 |  | nico | stride-vs-leg | high | 18.4 cm steps at 0.35 m/s, leg 20.5 cm: 1.8x the Froude prediction (10.2 cm, 3.44 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 0:06.3-0:10.7 |  | pip | stride-vs-leg | high | 17.6 cm steps at 0.31 m/s, leg 19 cm: 1.94x the Froude prediction (9.1 cm, 3.47 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 0:06.3-0:10.7 |  | pip | cadence-for-age | medium | 1.79 steps/s (107/min) for a child | 1.8-2.9 steps/s for a child (Perry & Burnfield 2010; Sutherland 1980) |
| 0:06.3-0:09.8 |  | pip+nico | lockstep | medium | 6 consecutive foot strikes of pip and nico within 2 frames | < 6 strikes in lockstep |
| 0:08.1-0:09.6 |  | macdonald | cadence-for-age | high | 3 steps/s (180/min) for a adult | 1.4-2.2 steps/s for a adult (Perry & Burnfield 2010; Sutherland 1980) |
| 0:09.2-0:15.3 |  | teo | stride-vs-leg | high | 16 cm steps at 0.3 m/s, leg 17.1 cm: 1.96x the Froude prediction (8.1 cm, 3.65 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 0:09.2-0:15.3 |  | teo | cadence-for-age | high | 1.86 steps/s (112/min) for a toddler | 2.2-3.4 steps/s for a toddler (Perry & Burnfield 2010; Sutherland 1980) |
| 0:14.6-0:28.7 |  | pip | stride-vs-leg | high | 18 cm steps at 0.32 m/s, leg 19 cm: 1.96x the Froude prediction (9.2 cm, 3.51 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 0:14.6-0:28.7 |  | pip | cadence-for-age | medium | 1.8 steps/s (108/min) for a child | 1.8-2.9 steps/s for a child (Perry & Burnfield 2010; Sutherland 1980) |
| 0:14.7-0:18.0 |  | pip+nico | lockstep | medium | 6 consecutive foot strikes of pip and nico within 2 frames | < 6 strikes in lockstep |
| 0:18.0-0:30.2 |  | teo | stride-vs-leg | high | 17 cm steps at 0.31 m/s, leg 17.1 cm: 2.04x the Froude prediction (8.3 cm, 3.7 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 0:18.0-0:30.2 |  | teo | cadence-for-age | high | 1.81 steps/s (109/min) for a toddler | 2.2-3.4 steps/s for a toddler (Perry & Burnfield 2010; Sutherland 1980) |
| 0:18.0-0:28.8 |  | pip+teo | lockstep | medium | 20 consecutive foot strikes of pip and teo within 2 frames | < 6 strikes in lockstep |
| 0:21.4-0:25.5 |  | ama+pip | lockstep | medium | 7 consecutive foot strikes of ama and pip within 2 frames | < 6 strikes in lockstep |
| 0:21.4-0:25.5 |  | ama+teo | lockstep | medium | 7 consecutive foot strikes of ama and teo within 2 frames | < 6 strikes in lockstep |
| 0:21.6-0:31.4 |  | macdonald | stride-vs-leg | medium | 35.4 cm steps at 0.66 m/s, leg 40.8 cm: 1.47x the Froude prediction (24.1 cm, 2.73 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 0:27.5-0:38.8 |  | nico | stride-vs-leg | high | 19.5 cm steps at 0.35 m/s, leg 20.5 cm: 1.91x the Froude prediction (10.2 cm, 3.44 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 0:32.6-0:38.0 |  | macdonald+ama | lockstep | medium | 11 consecutive foot strikes of macdonald and ama within 2 frames | < 6 strikes in lockstep |
| 0:33.7-0:35.7 |  | pip | stretched-stride | medium | route / captured distance k = 0.826: every stride squeezed 17% | k 1 +-0.1 |
| 0:34.0-0:36.0 |  | pip | stride-vs-leg | high | 15.1 cm steps at 0.28 m/s, leg 19 cm: 1.79x the Froude prediction (8.4 cm, 3.31 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 0:35.2-0:37.8 |  | macdonald | stretched-stride | medium | route / captured distance k = 0.867: every stride squeezed 13% | k 1 +-0.1 |
| 0:35.3-0:42.8 |  | ama | stride-vs-leg | high | 19.4 cm steps at 0.38 m/s, leg 21.9 cm: 1.74x the Froude prediction (11.1 cm, 3.38 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 0:35.5-0:40.5 |  | ama+nico | lockstep | medium | 9 consecutive foot strikes of ama and nico within 2 frames | < 6 strikes in lockstep |
| 0:36.7-0:42.4 |  | teo | stride-vs-leg | high | 16.5 cm steps at 0.3 m/s, leg 17.1 cm: 2.02x the Froude prediction (8.1 cm, 3.65 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 0:36.7-0:42.4 |  | teo | cadence-for-age | high | 1.8 steps/s (108/min) for a toddler | 2.2-3.4 steps/s for a toddler (Perry & Burnfield 2010; Sutherland 1980) |
| 0:53.8-1:01.5 |  | teo | stride-vs-leg | high | 16.7 cm steps at 0.3 m/s, leg 17.1 cm: 2.03x the Froude prediction (8.2 cm, 3.68 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 0:53.8-1:01.5 |  | teo | cadence-for-age | high | 1.82 steps/s (109/min) for a toddler | 2.2-3.4 steps/s for a toddler (Perry & Burnfield 2010; Sutherland 1980) |
| 0:55.0-1:04.6 |  | pip | stride-vs-leg | high | 17.9 cm steps at 0.32 m/s, leg 19 cm: 1.94x the Froude prediction (9.2 cm, 3.51 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 0:57.4-1:01.6 |  | ama | stride-vs-leg | high | 19.7 cm steps at 0.35 m/s, leg 21.9 cm: 1.84x the Froude prediction (10.7 cm, 3.29 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 0:57.4-1:01.6 |  | ama | cadence-for-age | medium | 1.79 steps/s (107/min) for a child | 1.8-2.9 steps/s for a child (Perry & Burnfield 2010; Sutherland 1980) |
| 1:00.2-1:02.5 |  | nico | stretched-stride | medium | route / captured distance k = 0.822: every stride squeezed 18% | k 1 +-0.1 |
| 1:00.5-1:02.4 |  | macdonald | stretched-stride | medium | route / captured distance k = 0.783: every stride squeezed 22% | k 1 +-0.1 |
| 1:00.5-1:03.0 |  | nico | stride-vs-leg | high | 16 cm steps at 0.29 m/s, leg 20.5 cm: 1.74x the Froude prediction (9.2 cm, 3.2 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 1:00.7-1:02.8 |  | macdonald | stride-vs-leg | medium | 31.6 cm steps at 0.52 m/s, leg 40.8 cm: 1.52x the Froude prediction (20.8 cm, 2.48 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 1:00.7-1:02.8 |  | macdonald | weight-transfer | medium | pelvis does not shift over the stance foot (corr -0.06) | corr(lateral pelvis, stance side) >= 0.3 |
| 1:09.2-1:13.3 |  | teo | stride-vs-leg | high | 16.1 cm steps at 0.29 m/s, leg 17.1 cm: 2x the Froude prediction (8 cm, 3.62 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 1:09.2-1:13.3 |  | teo | cadence-for-age | high | 1.81 steps/s (108/min) for a toddler | 2.2-3.4 steps/s for a toddler (Perry & Burnfield 2010; Sutherland 1980) |
| 1:17.0-1:23.0 |  | ama+pip | unison | medium | ama and pip move limbs in unison (corr 1 over 3 s) | corr <= 0.9 (people never move as copies) |
| 1:17.0-1:22.0 |  | ama+nico | unison | medium | ama and nico move limbs in unison (corr 1 over 3 s) | corr <= 0.9 (people never move as copies) |
| 1:17.0-1:22.0 |  | pip+nico | unison | medium | pip and nico move limbs in unison (corr 0.99 over 3 s) | corr <= 0.9 (people never move as copies) |
| 1:24.2-1:34.9 |  | nico | stride-vs-leg | high | 19.5 cm steps at 0.35 m/s, leg 20.5 cm: 1.9x the Froude prediction (10.2 cm, 3.44 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 1:26.5-1:33.8 |  | ama | stride-vs-leg | high | 20.2 cm steps at 0.37 m/s, leg 21.9 cm: 1.85x the Froude prediction (11 cm, 3.35 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 1:26.6-1:35.8 |  | ama+nico | lockstep | medium | 17 consecutive foot strikes of ama and nico within 2 frames | < 6 strikes in lockstep |
| 1:27.0-1:33.0 |  | ama+nico | unison | medium | ama and nico move limbs in unison (corr 0.96 over 3 s) | corr <= 0.9 (people never move as copies) |
| 1:27.7-1:29.7 |  | teo | stretched-stride | medium | route / captured distance k = 0.826: every stride squeezed 17% | k 1 +-0.1 |
| 1:28.0-1:29.9 |  | teo | stride-vs-leg | high | 14.5 cm steps at 0.27 m/s, leg 17.1 cm: 1.9x the Froude prediction (7.6 cm, 3.5 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 1:28.0-1:29.9 |  | teo | cadence-for-age | high | 1.85 steps/s (111/min) for a toddler | 2.2-3.4 steps/s for a toddler (Perry & Burnfield 2010; Sutherland 1980) |
| 1:28.3-1:30.8 |  | macdonald | stretched-stride | medium | route / captured distance k = 0.864: every stride squeezed 14% | k 1 +-0.1 |
| 1:28.9-1:31.2 |  | pip | stretched-stride | medium | route / captured distance k = 0.776: every stride squeezed 22% | k 1 +-0.1 |
| 1:29.2-1:31.5 |  | pip | stride-vs-leg | high | 14.2 cm steps at 0.26 m/s, leg 19 cm: 1.75x the Froude prediction (8.1 cm, 3.23 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 1:48.2-1:59.0 |  | pip | stride-vs-leg | high | 17.4 cm steps at 0.33 m/s, leg 19 cm: 1.87x the Froude prediction (9.3 cm, 3.53 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 1:50.2-1:59.0 |  | teo | stride-vs-leg | high | 16.9 cm steps at 0.3 m/s, leg 17.1 cm: 2.05x the Froude prediction (8.2 cm, 3.69 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 1:50.2-1:59.0 |  | teo | cadence-for-age | high | 1.8 steps/s (108/min) for a toddler | 2.2-3.4 steps/s for a toddler (Perry & Burnfield 2010; Sutherland 1980) |
| 1:54.5-1:59.0 |  | ama | stride-vs-leg | high | 19 cm steps at 0.35 m/s, leg 21.9 cm: 1.77x the Froude prediction (10.7 cm, 3.3 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 1:55.7-1:57.7 |  | nico | stretched-stride | medium | route / captured distance k = 0.868: every stride squeezed 13% | k 1 +-0.1 |
| 1:55.9-1:57.5 |  | macdonald | stretched-stride | medium | route / captured distance k = 0.779: every stride squeezed 22% | k 1 +-0.1 |
| 1:56.0-1:57.9 |  | nico | stride-vs-leg | high | 17.1 cm steps at 0.32 m/s, leg 20.5 cm: 1.78x the Froude prediction (9.6 cm, 3.29 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 1:58.9-2:02.6 |  | pip+teo | lockstep | medium | 7 consecutive foot strikes of pip and teo within 2 frames | < 6 strikes in lockstep |
| 1:58.9-2:02.9 |  | ama+pip | lockstep | medium | 6 consecutive foot strikes of ama and pip within 2 frames | < 6 strikes in lockstep |
| 1:58.9-2:02.9 |  | ama+teo | lockstep | medium | 6 consecutive foot strikes of ama and teo within 2 frames | < 6 strikes in lockstep |
| 1:59.0-2:03.0 |  | ama+pip | unison | medium | ama and pip move limbs in unison (corr 0.94 over 3 s) | corr <= 0.9 (people never move as copies) |
| 2:10.0-2:16.0 |  | ama+pip | unison | medium | ama and pip move limbs in unison (corr 0.99 over 3 s) | corr <= 0.9 (people never move as copies) |
| 2:10.0-2:17.0 |  | ama+nico | unison | medium | ama and nico move limbs in unison (corr 1 over 3 s) | corr <= 0.9 (people never move as copies) |
| 2:10.0-2:16.0 |  | pip+nico | unison | medium | pip and nico move limbs in unison (corr 0.99 over 3 s) | corr <= 0.9 (people never move as copies) |
| 2:10.0-2:16.0 |  | ama+teo | unison | medium | ama and teo move limbs in unison (corr 0.92 over 3 s) | corr <= 0.9 (people never move as copies) |
| 2:10.0-2:14.0 |  | pip+teo | unison | medium | pip and teo move limbs in unison (corr 0.92 over 3 s) | corr <= 0.9 (people never move as copies) |
| 2:10.0-2:14.0 |  | teo+nico | unison | medium | teo and nico move limbs in unison (corr 0.91 over 3 s) | corr <= 0.9 (people never move as copies) |
| 2:11.7-2:17.0 |  | ama+nico | lockstep | medium | 6 consecutive foot strikes of ama and nico within 2 frames | < 6 strikes in lockstep |
| 2:18.3-2:24.6 |  | teo | stride-vs-leg | high | 16.5 cm steps at 0.3 m/s, leg 17.1 cm: 2.01x the Froude prediction (8.2 cm, 3.66 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 2:18.3-2:24.6 |  | teo | cadence-for-age | high | 1.82 steps/s (109/min) for a toddler | 2.2-3.4 steps/s for a toddler (Perry & Burnfield 2010; Sutherland 1980) |
| 2:18.8-2:24.5 |  | pip | stride-vs-leg | high | 17.7 cm steps at 0.32 m/s, leg 19 cm: 1.95x the Froude prediction (9.1 cm, 3.48 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 2:18.8-2:24.5 |  | pip | cadence-for-age | medium | 1.79 steps/s (107/min) for a child | 1.8-2.9 steps/s for a child (Perry & Burnfield 2010; Sutherland 1980) |
| 2:19.4-2:24.6 |  | nico | stride-vs-leg | high | 17.2 cm steps at 0.34 m/s, leg 20.5 cm: 1.71x the Froude prediction (10 cm, 3.4 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 2:19.4-2:27.7 |  | pip+nico | lockstep | medium | 15 consecutive foot strikes of pip and nico within 2 frames | < 6 strikes in lockstep |
| 2:19.5-2:27.8 |  | teo+nico | lockstep | medium | 16 consecutive foot strikes of teo and nico within 2 frames | < 6 strikes in lockstep |
| 2:19.6-2:24.6 |  | ama | stride-vs-leg | high | 19 cm steps at 0.36 m/s, leg 21.9 cm: 1.76x the Froude prediction (10.8 cm, 3.31 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 2:20.6-2:22.5 |  | macdonald+teo | lockstep | medium | 6 consecutive foot strikes of macdonald and teo within 2 frames | < 6 strikes in lockstep |
| 2:20.6-2:22.5 |  | macdonald+nico | lockstep | medium | 6 consecutive foot strikes of macdonald and nico within 2 frames | < 6 strikes in lockstep |
| 2:21.1-2:27.7 |  | pip+teo | lockstep | medium | 12 consecutive foot strikes of pip and teo within 2 frames | < 6 strikes in lockstep |
| 2:22.2-2:24.5 |  | macdonald | stretched-stride | medium | route / captured distance k = 0.853: every stride squeezed 15% | k 1 +-0.1 |
| 2:22.4-2:24.8 |  | macdonald | stride-vs-leg | medium | 32.4 cm steps at 0.56 m/s, leg 40.8 cm: 1.47x the Froude prediction (22 cm, 2.57 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 2:22.5-2:25.4 |  | macdonald+ama | lockstep | medium | 6 consecutive foot strikes of macdonald and ama within 2 frames | < 6 strikes in lockstep |
| 2:25.0-2:28.0 |  | ama+pip | unison | medium | ama and pip move limbs in unison (corr 0.92 over 3 s) | corr <= 0.9 (people never move as copies) |
| 2:25.0-2:28.0 |  | ama+nico | unison | medium | ama and nico move limbs in unison (corr 0.92 over 3 s) | corr <= 0.9 (people never move as copies) |
| 2:25.0-2:28.0 |  | pip+nico | unison | medium | pip and nico move limbs in unison (corr 0.96 over 3 s) | corr <= 0.9 (people never move as copies) |
| 2:25.0-2:28.0 |  | ama+teo | unison | medium | ama and teo move limbs in unison (corr 0.9 over 3 s) | corr <= 0.9 (people never move as copies) |
| 2:34.0-2:37.0 |  | pip+nico | unison | medium | pip and nico move limbs in unison (corr 0.9 over 3 s) | corr <= 0.9 (people never move as copies) |
| 2:41.3-2:50.0 |  | nico | stride-vs-leg | high | 19.5 cm steps at 0.35 m/s, leg 20.5 cm: 1.91x the Froude prediction (10.2 cm, 3.43 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 2:41.3-2:50.0 |  | nico | cadence-for-age | medium | 1.79 steps/s (107/min) for a child | 1.8-2.9 steps/s for a child (Perry & Burnfield 2010; Sutherland 1980) |
| 2:43.2-2:43.9 |  | macdonald | stretched-stride | high | route / captured distance k = 0.253: every stride squeezed 75% | k 1 +-0.1 |
| 2:43.8-2:50.0 |  | ama | stride-vs-leg | high | 19.8 cm steps at 0.36 m/s, leg 21.9 cm: 1.82x the Froude prediction (10.9 cm, 3.33 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 2:45.2-2:50.0 |  | teo | stride-vs-leg | high | 16.4 cm steps at 0.29 m/s, leg 17.1 cm: 2.03x the Froude prediction (8.1 cm, 3.64 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 2:45.2-2:50.0 |  | teo | cadence-for-age | high | 1.79 steps/s (108/min) for a toddler | 2.2-3.4 steps/s for a toddler (Perry & Burnfield 2010; Sutherland 1980) |
| 2:45.3-2:59.0 |  | teo+nico | lockstep | medium | 18 consecutive foot strikes of teo and nico within 2 frames | < 6 strikes in lockstep |
| 2:46.0-2:52.0 |  | teo+nico | unison | medium | teo and nico move limbs in unison (corr 0.97 over 3 s) | corr <= 0.9 (people never move as copies) |
| 2:47.4-2:48.9 |  | macdonald | stride-vs-leg | high | 61.3 cm steps at 1.4 m/s, leg 40.8 cm: 1.62x the Froude prediction (37.9 cm, 3.7 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 2:47.4-2:48.9 |  | macdonald | cadence-for-age | medium | 2.29 steps/s (137/min) for a adult | 1.4-2.2 steps/s for a adult (Perry & Burnfield 2010; Sutherland 1980) |
| 2:49.1-2:51.4 |  | pip | stretched-stride | high | route / captured distance k = 1.264: every stride stretched 26% | k 1 +-0.1 |
| 2:49.3-2:51.6 |  | pip | stride-vs-leg | high | 17.3 cm steps at 0.41 m/s, leg 19 cm: 1.64x the Froude prediction (10.6 cm, 3.85 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 2:50.0-2:57.0 |  | ama+nico | unison | medium | ama and nico move limbs in unison (corr 1 over 3 s) | corr <= 0.9 (people never move as copies) |
| 2:50.1-2:55.9 |  | ama+teo | lockstep | medium | 6 consecutive foot strikes of ama and teo within 2 frames | < 6 strikes in lockstep |
| 2:50.1-2:58.5 |  | ama+nico | lockstep | medium | 12 consecutive foot strikes of ama and nico within 2 frames | < 6 strikes in lockstep |
| 2:51.8-2:59.9 |  | macdonald | stride-vs-leg | medium | 34.4 cm steps at 0.65 m/s, leg 40.8 cm: 1.44x the Froude prediction (23.9 cm, 2.72 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 2:51.8-2:59.9 |  | macdonald | weight-transfer | medium | pelvis does not shift over the stance foot (corr 0.21) | corr(lateral pelvis, stance side) >= 0.3 |
| 2:57.3-3:03.8 |  | teo | stride-vs-leg | high | 16.2 cm steps at 0.3 m/s, leg 17.1 cm: 1.98x the Froude prediction (8.2 cm, 3.67 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 2:57.3-3:03.8 |  | teo | cadence-for-age | high | 1.86 steps/s (111/min) for a toddler | 2.2-3.4 steps/s for a toddler (Perry & Burnfield 2010; Sutherland 1980) |
| 2:57.4-3:00.6 |  | nico | stretched-stride | medium | route / captured distance k = 0.891: every stride squeezed 11% | k 1 +-0.1 |
| 2:57.8-3:00.9 |  | nico | stride-vs-leg | high | 16.6 cm steps at 0.32 m/s, leg 20.5 cm: 1.71x the Froude prediction (9.7 cm, 3.32 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 2:57.8-3:00.9 |  | nico | weight-transfer | medium | pelvis does not shift over the stance foot (corr 0.26) | corr(lateral pelvis, stance side) >= 0.3 |
| 2:57.8-3:05.4 |  | ama+pip | lockstep | medium | 16 consecutive foot strikes of ama and pip within 2 frames | < 6 strikes in lockstep |
| 2:58.0-3:06.0 |  | ama+pip | unison | medium | ama and pip move limbs in unison (corr 1 over 3 s) | corr <= 0.9 (people never move as copies) |
| 2:59.1-3:04.6 |  | ama | stride-vs-leg | high | 19.3 cm steps at 0.36 m/s, leg 21.9 cm: 1.77x the Froude prediction (10.9 cm, 3.33 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 2:59.1-3:04.5 |  | pip | stride-vs-leg | high | 16.6 cm steps at 0.32 m/s, leg 19 cm: 1.82x the Froude prediction (9.1 cm, 3.47 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 3:12.5-3:18.1 |  | teo | stride-vs-leg | high | 14.9 cm steps at 0.3 m/s, leg 17.1 cm: 1.82x the Froude prediction (8.2 cm, 3.67 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 3:12.5-3:18.1 |  | teo | cadence-for-age | medium | 2.02 steps/s (121/min) for a toddler | 2.2-3.4 steps/s for a toddler (Perry & Burnfield 2010; Sutherland 1980) |
| 3:12.7-3:20.3 |  | pip | stride-vs-leg | high | 16 cm steps at 0.32 m/s, leg 19 cm: 1.75x the Froude prediction (9.1 cm, 3.48 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 3:14.2-3:21.2 |  | nico | stride-vs-leg | high | 18.9 cm steps at 0.34 m/s, leg 20.5 cm: 1.89x the Froude prediction (10 cm, 3.4 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 3:14.2-3:21.2 |  | nico | cadence-for-age | medium | 1.8 steps/s (108/min) for a child | 1.8-2.9 steps/s for a child (Perry & Burnfield 2010; Sutherland 1980) |
| 3:14.3-3:18.4 |  | teo+nico | lockstep | medium | 9 consecutive foot strikes of teo and nico within 2 frames | < 6 strikes in lockstep |
| ... 15 more in report.json | | | | | | |

Not measured: Anticipation and follow-through quality are judged in 12 fps strips (only their symptoms are measured: crouch timing, turn rate, pops in motion-qa).

## foot-sliding: FAIL

foot-sliding: FAIL (203 critical, 913 high, 189 medium, 432 low); worst macdonald foot-slide 0:00.0-0:08.6: left foot drifts 101.9 cm from where it planted, in one stance of 8.67 s (peak 26.1 cm/frame)

Numbers: `{"macdonald":{"Left":{"stances":79,"slidingStances":55,"worstStepCm":102.5,"worstFrameCm":26.2,"worstFrameAt":167.67,"skatingPct":5.8},"Right":{"stances":83,"slidingStances":50,"worstStepCm":67.3,"worstFrameCm":9.7,"worstFrameAt":9.38,"skatingPct":6.3}},"ama":{"Left":{"stances":94,"slidingStances":81,"worstStepCm":73.9,"worstFrameCm":4.4,"worstFrameAt":207.21,"skatingPct":22.4},"Right":{"stances":124,"slidingStances":92,"worstStepCm":71.8,"worstFrameCm":4.6,"worstFrameAt":42.67,"skatingPct":8.3}},"pip":{"Left":{"stances":98,"slidingStances":89,"worstStepCm":73.3,"worstFrameCm":3.6,"worstFrameAt":208.29,"skatingPct":20.1},"Right":{"stances":129,"slidingStances":98,"worstStepCm":39.1,"worstFrameCm":3.6,"worstFrameAt":208.29,"skatingPct":7.6}},"teo":{"Left":{"stances":101,"slidingStances":87,"worstStepCm":74.8,"worstFrameCm":3.6,"worstFrameAt":208.29,"skatingPct":15.9},"Right":{"stances":121,"slidingStances":93,"worstStepCm":71.8,"worstFrameCm":3.6,"worstFrameAt":208.29,"skatingPct":8.6}},"nico":{"Left":{"stances":87,"slidingStances":78,"worstStepCm":74.8,"worstFrameCm":5.4,"worstFrameAt":208.08,"skatingPct":20.6},"Right":{"stances":123,"slidingStances":88,"worstStepCm":69,"worstFrameCm":4.5,"worstFrameAt":144.5,"skatingPct":8.3}}}`

| When | Shot | Who | Issue | Severity | Measured | Threshold |
|---|---|---|---|---|---|---|
| 0:00.0-0:08.6 |  | macdonald | foot-slide | critical | left foot drifts 101.9 cm from where it planted, in one stance of 8.67 s (peak 26.1 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:00.0-0:02.2 |  | ama | foot-slide | critical | left foot drifts 9.3 cm from where it planted, in one stance of 2.21 s (peak 3.1 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:00.0-0:09.5 |  | teo | foot-slide | critical | left foot drifts 6.6 cm from where it planted, in one stance of 9.54 s (peak 2.4 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:00.0-0:01.8 |  | teo | foot-slide | critical | right foot drifts 6.4 cm from where it planted, in one stance of 1.79 s (peak 1.6 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:00.0-0:03.0 |  | nico | foot-slide | critical | left foot drifts 5.6 cm from where it planted, in one stance of 3.04 s (peak 2.5 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:00.0-0:05.7 |  | nico | foot-slide | critical | right foot drifts 5.8 cm from where it planted, in one stance of 5.71 s (peak 1.4 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:00.0-0:02.1 |  | macdonald | foot-slide | high | right foot drifts 2.5 cm from where it planted, in one stance of 2.13 s (peak 1.2 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:00.0-0:02.1 |  | macdonald | foot-spin | high | right foot turns 20.8 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:00.0-0:02.2 |  | ama | foot-spin | high | left foot turns 24.1 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:00.0-0:00.6 |  | pip | foot-slide | high | left foot drifts 1.7 cm from where it planted, in one stance of 0.63 s (peak 0.9 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:00.0-0:00.6 |  | pip | foot-spin | high | left foot turns 23.4 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:00.0-0:09.5 |  | teo | foot-spin | high | left foot turns 122.5 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:00.0-0:03.0 |  | nico | foot-spin | high | left foot turns 22.5 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:00.0-0:05.7 |  | nico | foot-spin | high | right foot turns 34.8 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:00.0-3:28.3 |  | macdonald | skating-ratio | medium | left foot: 5.8% of planted frames slide > 0.5 cm/frame | <= 2% of planted frames |
| 0:00.0-3:28.3 |  | macdonald | skating-ratio | medium | right foot: 6.3% of planted frames slide > 0.5 cm/frame | <= 2% of planted frames |
| 0:00.0-3:28.3 |  | ama | skating-ratio | medium | left foot: 22.4% of planted frames slide > 0.5 cm/frame | <= 2% of planted frames |
| 0:00.0-3:28.3 |  | ama | skating-ratio | medium | right foot: 8.3% of planted frames slide > 0.5 cm/frame | <= 2% of planted frames |
| 0:00.0-3:28.3 |  | pip | skating-ratio | medium | left foot: 20.1% of planted frames slide > 0.5 cm/frame | <= 2% of planted frames |
| 0:00.0-3:28.3 |  | pip | skating-ratio | medium | right foot: 7.6% of planted frames slide > 0.5 cm/frame | <= 2% of planted frames |
| 0:00.0-3:28.3 |  | teo | skating-ratio | medium | left foot: 15.9% of planted frames slide > 0.5 cm/frame | <= 2% of planted frames |
| 0:00.0-0:01.8 |  | teo | foot-spin | medium | right foot turns 15.4 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:00.0-3:28.3 |  | teo | skating-ratio | medium | right foot: 8.6% of planted frames slide > 0.5 cm/frame | <= 2% of planted frames |
| 0:00.0-3:28.3 |  | nico | skating-ratio | medium | left foot: 20.6% of planted frames slide > 0.5 cm/frame | <= 2% of planted frames |
| 0:00.0-3:28.3 |  | nico | skating-ratio | medium | right foot: 8.3% of planted frames slide > 0.5 cm/frame | <= 2% of planted frames |
| 0:00.6-0:04.2 |  | pip | foot-slide | critical | right foot drifts 7.7 cm from where it planted, in one stance of 3.63 s (peak 1.2 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:00.6-0:04.2 |  | pip | foot-spin | high | right foot turns 53.4 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:00.7-0:06.5 |  | pip | foot-slide | critical | left foot drifts 9.7 cm from where it planted, in one stance of 5.83 s (peak 2.6 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:00.7-0:06.5 |  | pip | foot-spin | high | left foot turns 88.9 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:01.3-0:02.5 |  | ama | foot-spin | high | right foot turns 20.2 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:01.9-0:03.3 |  | teo | foot-slide | high | right foot drifts 2.6 cm from where it planted, in one stance of 1.46 s (peak 1.1 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:01.9-0:03.3 |  | teo | foot-spin | medium | right foot turns 15.9 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:02.4-0:04.9 |  | ama | foot-slide | critical | left foot drifts 8.3 cm from where it planted, in one stance of 2.54 s (peak 3.9 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:02.4-0:04.9 |  | ama | foot-spin | medium | left foot turns 10.2 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:02.7-0:05.0 |  | ama | foot-slide | high | right foot drifts 3.9 cm from where it planted, in one stance of 2.33 s (peak 2 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:02.7-0:05.0 |  | ama | foot-spin | medium | right foot turns 17.7 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:03.1-0:05.9 |  | nico | foot-slide | critical | left foot drifts 9.8 cm from where it planted, in one stance of 2.83 s (peak 3.5 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:03.1-0:05.9 |  | nico | foot-spin | high | left foot turns 54 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:03.5-0:09.3 |  | teo | foot-slide | critical | right foot drifts 6.5 cm from where it planted, in one stance of 1.54 s (peak 1 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:03.5-0:09.3 |  | teo | foot-spin | high | right foot turns 55 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:04.3-0:04.5 |  | pip | foot-spin | high | right foot turns 24.5 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:04.6-0:06.2 |  | pip | foot-spin | medium | right foot turns 16.6 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:05.0-0:05.2 |  | ama | foot-slide | high | left foot drifts 3.6 cm from where it planted, in one stance of 0.25 s (peak 1.8 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:05.1-0:05.8 |  | ama | foot-slide | high | right foot drifts 3.9 cm from where it planted, in one stance of 0.71 s (peak 1.7 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:05.3-0:05.5 |  | ama | skims-floor | low | left foot travels at 1.08 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:05.6-0:06.3 |  | ama | foot-slide | high | left foot drifts 3 cm from where it planted, in one stance of 0.75 s (peak 1.6 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:05.8-0:06.5 |  | nico | foot-slide | high | right foot drifts 2.5 cm from where it planted, in one stance of 0.71 s (peak 1.6 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:05.8-0:06.1 |  | ama | skims-floor | low | right foot travels at 1.14 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:06.0-0:06.3 |  | nico | skims-floor | low | left foot travels at 0.87 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:06.1-0:06.9 |  | ama | foot-slide | high | right foot drifts 4.9 cm from where it planted, in one stance of 0.79 s (peak 2.1 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:06.3-0:07.0 |  | nico | foot-slide | high | left foot drifts 2.7 cm from where it planted, in one stance of 0.75 s (peak 1.7 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:06.4-0:07.0 |  | pip | foot-slide | high | right foot drifts 2.5 cm from where it planted, in one stance of 0.71 s (peak 1.3 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:06.5-0:06.8 |  | nico | skims-floor | low | right foot travels at 1.04 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:06.5-0:06.8 |  | pip | skims-floor | low | left foot travels at 0.91 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:06.6-0:07.5 |  | ama | foot-slide | critical | left foot drifts 8.2 cm from where it planted, in one stance of 0.88 s (peak 2 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:06.9-0:07.6 |  | pip | foot-slide | high | left foot drifts 2.8 cm from where it planted, in one stance of 0.75 s (peak 1.4 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:06.9-0:07.2 |  | ama | skims-floor | low | right foot travels at 1.24 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:07.1-0:07.4 |  | pip | skims-floor | low | right foot travels at 0.96 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:07.3-0:08.0 |  | ama | foot-slide | critical | right foot drifts 6.2 cm from where it planted, in one stance of 0.75 s (peak 1.9 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:07.4-0:08.2 |  | nico | foot-slide | high | left foot drifts 4.7 cm from where it planted, in one stance of 0.79 s (peak 2.2 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:07.5-0:07.7 |  | nico | foot-slide | high | right foot drifts 4.1 cm from where it planted, in one stance of 0.25 s (peak 2.1 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:07.5-0:08.2 |  | pip | foot-slide | high | right foot drifts 3.3 cm from where it planted, in one stance of 0.75 s (peak 1.2 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:07.5-0:07.8 |  | ama | skims-floor | low | left foot travels at 0.84 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:07.6-0:08.0 |  | pip | skims-floor | low | left foot travels at 0.94 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:07.7-0:08.0 |  | nico | skims-floor | low | right foot travels at 1.45 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:07.8-0:08.5 |  | ama | foot-slide | high | left foot drifts 3.4 cm from where it planted, in one stance of 0.79 s (peak 2.3 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:07.8-0:08.5 |  | ama | foot-spin | medium | left foot turns 13 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:08.0-0:08.6 |  | nico | foot-slide | critical | right foot drifts 6.6 cm from where it planted, in one stance of 0.67 s (peak 1.8 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:08.0-0:08.8 |  | pip | foot-slide | high | left foot drifts 3.2 cm from where it planted, in one stance of 0.79 s (peak 1.9 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:08.2-0:08.5 |  | nico | skims-floor | low | left foot travels at 0.72 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:08.2-0:08.5 |  | pip | skims-floor | low | right foot travels at 0.97 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:08.5-0:09.1 |  | ama | foot-slide | high | right foot drifts 3.1 cm from where it planted, in one stance of 0.71 s (peak 1.8 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:08.5-0:09.3 |  | nico | foot-slide | high | left foot drifts 2.2 cm from where it planted, in one stance of 0.79 s (peak 1.9 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:08.5-0:09.3 |  | nico | foot-spin | medium | left foot turns 12.6 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:08.6-0:09.3 |  | pip | foot-slide | high | right foot drifts 2.9 cm from where it planted, in one stance of 0.75 s (peak 1.5 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:08.6-0:08.9 |  | ama | skims-floor | low | left foot travels at 0.98 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:08.6-0:08.8 |  | macdonald | foot-slide | critical | right foot drifts 7.5 cm from where it planted, in one stance of 0.17 s (peak 6.2 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:08.8-0:08.9 |  | macdonald | foot-slide | critical | left foot drifts 5.7 cm from where it planted, in one stance of 0.17 s (peak 4.2 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:08.8-0:09.1 |  | pip | skims-floor | low | left foot travels at 0.95 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:08.9-0:14.3 |  | macdonald | foot-slide | critical | right foot drifts 64.5 cm from where it planted, in one stance of 5.46 s (peak 9.7 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:08.9-0:09.7 |  | ama | foot-slide | high | left foot drifts 3.1 cm from where it planted, in one stance of 0.79 s (peak 1.8 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:09.0-0:14.3 |  | macdonald | foot-slide | critical | left foot drifts 59.6 cm from where it planted, in one stance of 5.29 s (peak 8.9 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:09.0-0:14.3 |  | macdonald | foot-spin | high | left foot turns 22.8 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:09.1-0:09.8 |  | pip | foot-slide | high | left foot drifts 2.6 cm from where it planted, in one stance of 0.75 s (peak 1.4 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:09.2-0:09.5 |  | ama | skims-floor | low | right foot travels at 1.13 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:09.3-0:09.5 |  | pip | skims-floor | low | right foot travels at 0.93 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:09.4-0:10.0 |  | teo | foot-slide | medium | right foot drifts 1.2 cm from where it planted, in one stance of 0.71 s (peak 1.1 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:09.5-0:10.2 |  | ama | foot-slide | high | right foot drifts 3.2 cm from where it planted, in one stance of 0.75 s (peak 1.4 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:09.5-0:09.8 |  | nico | foot-slide | critical | right foot drifts 5.3 cm from where it planted, in one stance of 0.25 s (peak 2 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:09.5-0:09.8 |  | teo | skims-floor | low | left foot travels at 0.85 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:09.6-0:10.4 |  | nico | foot-slide | high | left foot drifts 4.1 cm from where it planted, in one stance of 0.79 s (peak 1.8 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:09.7-0:10.0 |  | ama | skims-floor | low | left foot travels at 1.11 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:09.8-0:10.2 |  | nico | skims-floor | low | right foot travels at 1.08 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:09.8-0:10.4 |  | pip | foot-slide | high | right foot drifts 4.4 cm from where it planted, in one stance of 0.63 s (peak 1.4 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:09.9-0:10.6 |  | teo | foot-slide | high | left foot drifts 2.5 cm from where it planted, in one stance of 0.75 s (peak 1.2 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:10.0-0:10.8 |  | ama | foot-slide | high | left foot drifts 3.6 cm from where it planted, in one stance of 0.75 s (peak 1.5 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:10.1-0:10.4 |  | teo | skims-floor | low | right foot travels at 0.87 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:10.2-0:10.9 |  | nico | foot-slide | high | right foot drifts 3.2 cm from where it planted, in one stance of 0.75 s (peak 1.5 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:10.3-0:11.3 |  | pip | foot-slide | critical | left foot drifts 5.6 cm from where it planted, in one stance of 1.08 s (peak 1 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:10.3-0:10.6 |  | ama | skims-floor | low | right foot travels at 1.13 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:10.4-0:11.2 |  | teo | foot-slide | high | right foot drifts 3 cm from where it planted, in one stance of 0.79 s (peak 1.2 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:10.4-0:10.7 |  | nico | skims-floor | low | left foot travels at 1.01 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:10.5-0:10.7 |  | pip | skims-floor | low | right foot travels at 0.68 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:10.6-0:11.3 |  | ama | foot-slide | critical | right foot drifts 6.7 cm from where it planted, in one stance of 0.75 s (peak 1.9 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:10.6-0:11.3 |  | ama | foot-spin | medium | right foot turns 13.6 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:10.6-0:11.0 |  | teo | skims-floor | low | left foot travels at 0.85 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:10.8-0:11.5 |  | nico | foot-slide | high | left foot drifts 2.6 cm from where it planted, in one stance of 0.75 s (peak 1.5 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:10.8-0:11.3 |  | pip | foot-slide | medium | right foot drifts 1.3 cm from where it planted, in one stance of 0.58 s (peak 1.8 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:10.8-0:11.1 |  | ama | skims-floor | low | left foot travels at 1.03 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:11.0-0:11.3 |  | nico | skims-floor | low | right foot travels at 1.06 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:11.0-0:11.8 |  | teo | foot-slide | high | left foot drifts 2.3 cm from where it planted, in one stance of 0.79 s (peak 1.7 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:11.2-0:11.9 |  | ama | foot-slide | high | left foot drifts 3.8 cm from where it planted, in one stance of 0.75 s (peak 1.6 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:11.2-0:11.5 |  | teo | skims-floor | low | right foot travels at 0.87 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:11.3-0:12.0 |  | nico | foot-slide | high | right foot drifts 3.1 cm from where it planted, in one stance of 0.79 s (peak 1.4 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:11.4-0:11.7 |  | ama | skims-floor | low | right foot travels at 1.14 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:11.5-0:11.8 |  | nico | skims-floor | low | left foot travels at 1.03 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:11.6-0:12.3 |  | teo | foot-slide | high | right foot drifts 4 cm from where it planted, in one stance of 0.75 s (peak 1.7 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:11.6-0:13.2 |  | pip | foot-slide | high | left foot drifts 4.6 cm from where it planted, in one stance of 1.58 s (peak 2.6 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:11.7-0:13.7 |  | pip | foot-slide | high | right foot drifts 1.7 cm from where it planted, in one stance of 2.04 s (peak 0.5 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:11.8-0:12.5 |  | ama | foot-slide | high | right foot drifts 3.6 cm from where it planted, in one stance of 0.75 s (peak 1.9 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| ... 1617 more in report.json | | | | | | |

Not measured: Feet hidden under a robe still count (the slide is in the skeleton); whether it is visible is the strip review.

## clipping: FAIL

clipping: FAIL (0 critical, 243 high, 0 medium, 178 low); worst film clipping-gate 0:00.0-0:00.0: clipping gate FAIL: 241 visible clipping fault(s) that no contact declares (102 high, 77 medium, 62 low), in 387 time ranges

Numbers: `{"gate":{"status":"FAIL","at":"2026-12-18T21:18:35.600Z","counts":{"faults":373,"visibleFaults":241,"confirmedFaults":241,"findings":680,"visible":387,"confirmed":387,"waived":0,"hidden":293,"hiddenBehindEdge":6,"declaredContacts":2},"frames":5000,"fps":24,"tauCm":{"self":1.5,"handHand":2.5,"body":1.5,"prop":1.5,"set":1.5,"ground":2,"layer":1.5},"partial":null},"waivers":0,"belowFloorCm":{"macdonald.Left":0,"macdonald.Right":0,"ama.Left":0,"ama.Right":0,"pip.Left":0,"pip.Right":0,"teo.Left":0,"teo.Right":0,"nico.Left":0,"nico.Right":0}}`

| When | Shot | Who | Issue | Severity | Measured | Threshold |
|---|---|---|---|---|---|---|
| 0:00.0-0:00.0 |  | film | clipping-gate | high | clipping gate FAIL: 241 visible clipping fault(s) that no contact declares (102 high, 77 medium, 62 low), in 387 time ranges | gate PASS: zero confirmed clipping |
| 0:00.0-0:07.6 | 2 | ama+set | clip:cs | high | head / farm62_busDoor @(0.8,0.9,6.9) 17.1 cm VISIBLE (s1:cs:ama~set:farm62_busDoor@2.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:00.0-0:05.8 | 2 | patch+set | clip:cs | high | torso / farm62 @(3.3,0.3,4.6) 5.5 cm VISIBLE (s1:cs:patch~set:farm62@0.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:00.0-0:03.0 | 2 | nico | clip:self | high | right hand / head 4.7 cm VISIBLE (s1:self:nico~nico@1.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:00.0-0:00.0 |  | film | clipping-stale | high | the clipping report is stale: the app build changed (bda398126a1588ffff6b -> 432578140bd2075b4373) | the clipping report matches this build, direction, manifest and scanner |
| 0:00.0-0:01.2 | 2 | ama | clip:self | low | right hand / torso 2.7 cm (hidden from the shot camera) (s1:self:ama~ama@0.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:00.0-0:00.9 | 2 | pip | clip:self | low | right hand / head 2.9 cm (hidden from the shot camera) (s1:self:pip~pip@0.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:00.0-0:00.2 | 2 | ama+biscuit | clip:cc | low | left hand / head 4.9 cm (hidden from the shot camera) (s1:cc:ama~biscuit@0.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:00.0-0:01.0 | 2 | nico+biscuit | clip:cc | low | right hand / head 4.4 cm (hidden from the shot camera) (s1:cc:biscuit~nico@0.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:00.1-0:00.3 | 2 | macdonald+set | clip:cs | high | head / farm62_busDoor @(1.0,0.9,6.9) 2.5 cm VISIBLE (s1:cs:macdonald~set:farm62_busDoor@0.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:00.8-0:04.3 | 2 | nico+set | clip:cs | high | left hand / farm62_busDoor @(1.0,0.9,6.9) 2.5 cm VISIBLE (s1:cs:nico~set:farm62_busDoor@0.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:00.9-0:01.0 | 2 | macdonald | clip:self | high | right hand / head 2.4 cm VISIBLE (s1:self:macdonald~macdonald@0.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:01.1-0:02.1 | 2 | ama+biscuit | clip:cc | low | left hand / head 10.1 cm (hidden from the shot camera) (s1:cc:ama~biscuit@1.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:01.3-0:01.6 | 2 | teo+set | clip:cs | low | left foot / farm62_busBody @(0.8,0.2,7.8) 1.7 cm (hidden from the shot camera) (s1:cs:teo~set:farm62_busBody@1.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:01.4-0:01.9 | 2 | nico+ama | clip:cc | high | head / head 7 cm VISIBLE (s1:cc:ama~nico@1.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:01.4-0:02.7 | 2 | pip+teo | clip:cc | low | left forearm / right forearm 3.9 cm (hidden from the shot camera) (s1:cc:pip~teo@1.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:01.5-0:03.0 | 2 | nico | clip:acc | low | left upperarm / m_g_Leftsleeve60 2.1 cm (hidden from the shot camera) (s1:acc:nico~nico:m_g_Leftsleeve60@1.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:01.9-0:07.6 | 2 | macdonald+set | clip:cs | high | torso / farm62_busRamp @(0.9,0.7,6.5) 17 cm VISIBLE (s1:cs:macdonald~set:farm62_busRamp@4.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:02.0-0:02.4 | 2 | pip+set | clip:cs | low | right foot / farm62_busBody @(0.8,0.2,7.8) 1.8 cm (hidden from the shot camera) (s1:cs:pip~set:farm62_busBody@2.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:02.5-0:04.0 | 2 | macdonald+ama | clip:cc | high | left hand / head 17.2 cm VISIBLE (s1:cc:ama~macdonald@2.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:02.7-0:03.4 | 2 | macdonald | clip:acc | low | right shin / m_g_Rightturn57 1.8 cm (hidden from the shot camera) (s1:acc:macdonald~macdonald:m_g_Rightturn57@2.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:03.0-0:03.2 | 2 | teo+set | clip:cs | low | left foot / farm62_busBody @(0.8,0.2,7.8) 1.7 cm (hidden from the shot camera) (s1:cs:teo~set:farm62_busBody@3.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:03.0-0:06.1 | 2 | pip | clip:self | low | right hand / torso 2 cm (hidden from the shot camera) (s1:self:pip~pip@3.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:03.1-0:04.0 | 2 | nico+ama | clip:cc | low | right hand / left upperarm 5.2 cm (hidden from the shot camera) (s1:cc:ama~nico@3.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:03.1-0:03.2 | 2 | ama+biscuit | clip:cc | low | left forearm / head 2.2 cm (hidden from the shot camera) (s1:cc:ama~biscuit@3.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:03.8-0:05.5 | 2 | nico | clip:self | low | right hand / torso 2.7 cm (hidden from the shot camera) (s1:self:nico~nico@3.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:03.8-0:04.3 | 2 | nico+biscuit | clip:cc | low | right hand / head 4.5 cm (hidden from the shot camera) (s1:cc:biscuit~nico@3.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:04.1-0:04.9 | 2 | ama | clip:self | low | right hand / torso 2.6 cm (hidden from the shot camera) (s1:self:ama~ama@4.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:04.2-0:04.2 | 2 | nico+macdonald | clip:cc | low | head / left forearm 1.6 cm (hidden from the shot camera) (s1:cc:macdonald~nico@4.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:04.9-0:05.2 | 2 | ama+biscuit | clip:cc | low | left hand / head 9.5 cm (hidden from the shot camera) (s1:cc:ama~biscuit@5.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:05.0-0:05.2 | 2 | macdonald | clip:acc | low | right shin / m_g_Rightturn57 1.8 cm (hidden from the shot camera) (s1:acc:macdonald~macdonald:m_g_Rightturn57@5.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:06.1-0:10.0 | 3 | nico+set | clip:cs | high | head / farm62_busBody @(0.8,0.9,7.8) 12.9 cm VISIBLE (s2:cs:nico~set:farm62_busBody@6.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:07.1-0:07.8 | 3 | nico+macdonald | clip:cc | high | left hand / torso 8.5 cm VISIBLE (s2:cc:macdonald~nico@7.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:07.2-0:07.3 | 3 | ama+nico | clip:cc | high | left forearm / right hand 2 cm VISIBLE (s2:cc:ama~nico@7.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:07.3-0:07.4 | 3 | macdonald | clip:acc | low | right shin / m_g_Rightturn57 1.8 cm (hidden from the shot camera) (s2:acc:macdonald~macdonald:m_g_Rightturn57@7.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:08.0-0:08.0 | 3 | macdonald | clip:acc | low | left shin / m_g_Leftturn57 1.7 cm (hidden from the shot camera) (s2:acc:macdonald~macdonald:m_g_Leftturn57@8.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:08.4-0:16.3 | 3 | nico+ama | clip:cc | high | head / head 15.3 cm VISIBLE (s4:cc:ama~nico@12.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:09.3-0:10.4 | 4 | pip+set | clip:cs | high | torso / farm62_busBody @(1.1,0.5,7.0) 10.4 cm VISIBLE (s3:cs:pip~set:farm62_busBody@9.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:09.3-0:09.8 | 4 | macdonald+set | clip:cs | high | left foot / farm62_busRamp @(0.6,0.1,6.7) 5.2 cm VISIBLE (s3:cs:macdonald~set:farm62_busRamp@9.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:09.3-0:12.0 | 4 | macdonald+nico | clip:cc | high | right forearm / head 18.9 cm VISIBLE (s3:cc:macdonald~nico@9.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:09.4-0:10.7 | 4 | ama+set | clip:cs | high | head / farm62 @(0.8,1.1,5.6) 10 cm VISIBLE (s3:cs:ama~set:farm62@9.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:09.4-0:10.5 | 4 | macdonald | clip:acc | high | right shin / m_g_Rightturn57 1.9 cm VISIBLE (s3:acc:macdonald~macdonald:m_g_Rightturn57@10.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:09.4-0:10.5 | 4 | macdonald+ama | clip:cc | high | right hand / head 11.6 cm VISIBLE (s3:cc:ama~macdonald@9.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:10.1-0:10.3 | 4 | macdonald | clip:self | low | right foot / left foot 3.9 cm (hidden from the shot camera) (s3:self:macdonald~macdonald@10.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:11.5-0:13.5 | 4 | teo+set | clip:cs | high | head / farm62_busBody @(0.8,0.9,7.8) 17.6 cm VISIBLE (s3:cs:teo~set:farm62_busBody@11.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:11.7-0:11.8 | 4 | nico | clip:acc | low | right upperarm / m_g_Rightsleeve60 1.8 cm (hidden from the shot camera) (s3:acc:nico~nico:m_g_Rightsleeve60@11.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:12.2-0:13.2 | 4 | macdonald | clip:acc | high | right forearm / m_Rightarm 1.9 cm VISIBLE (s4:acc:macdonald~macdonald:m_Rightarm@12.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:12.3-0:25.5 | 5 | patch+set | clip:cs | high | torso / farm62 @(3.3,0.3,4.6) 5.6 cm VISIBLE (s4:cs:patch~set:farm62@12.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:12.3-0:12.4 | 5 | macdonald+set | clip:cs | high | head / m_hat_1 @(0.1,1.5,6.0) 10.7 cm VISIBLE (s4:cs:macdonald~set:m_hat_1@12.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:12.3-0:19.0 | 5 | 1+0 | clip:animal | low | torso / other 9.9 cm (hidden from the shot camera) (s4:animal:0~1@12.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:12.3-0:19.4 | 5 | 1+set | clip:animal | low | other / farm62 @(-5.2,0.6,5.6) 6.6 cm (hidden from the shot camera) (s4:animal:1~set:farm62@12.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:12.6-0:12.8 | 5 | nico | clip:acc | high | right upperarm / m_g_Rightsleeve60 1.6 cm VISIBLE (s4:acc:nico~nico:m_g_Rightsleeve60@12.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:12.6-0:12.8 | 5 | macdonald+nico | clip:cc | low | left hand / torso 2.5 cm (hidden from the shot camera) (s4:cc:macdonald~nico@12.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:12.9-0:13.9 | 5 | ama+biscuit | clip:cc | high | right forearm / head 10.1 cm VISIBLE (s4:cc:ama~biscuit@12.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:12.9-0:14.3 | 5 | nico+set | clip:cs | high | head / farm62 @(-0.8,1.1,5.6) 14.4 cm VISIBLE (s4:cs:nico~set:farm62@13.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:13.8-0:14.0 | 5 | macdonald+set | clip:cs | high | head / m_hat_1 @(0.1,1.5,5.5) 13.3 cm VISIBLE (s4:cs:macdonald~set:m_hat_1@13.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:15.1-0:18.0 | 5 | macdonald+biscuit | clip:cc | high | right thigh / head 10 cm VISIBLE (s4:cc:biscuit~macdonald@15.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:15.1-0:15.2 | 5 | teo | clip:acc | low | left foot / m_Leftleg 1.6 cm (hidden from the shot camera) (s4:acc:teo~teo:m_Leftleg@15.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:15.1-0:17.3 | 5 | teo | clip:self | low | right forearm / torso 7.6 cm (hidden from the shot camera) (s4:self:teo~teo@15.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:15.4-0:17.6 | 5 | ama+set | clip:cs | high | head / farm62 @(-1.4,1.1,4.8) 12.2 cm VISIBLE (s4:cs:ama~set:farm62@15.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:15.4-0:16.4 | 5 | teo+set | clip:cs | low | torso / farm62_leaf @(0.4,0.2,6.4) 4.8 cm (hidden from the shot camera) (s4:cs:teo~set:farm62_leaf@15.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:15.6-0:15.7 | 5 | macdonald | clip:acc | low | left shin / m_g_Leftturn57 1.5 cm (hidden from the shot camera) (s4:acc:macdonald~macdonald:m_g_Leftturn57@15.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:16.0-0:23.2 | 5 | nico+set | clip:cs | high | head / farm62 @(-1.4,1.1,4.8) 5.7 cm VISIBLE (s4:cs:nico~set:farm62@16.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:16.4-0:20.9 | 5 | pip+teo | clip:cc | high | head / head 16.6 cm VISIBLE (s5:cc:pip~teo@19.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:17.4-0:18.8 | 5 | pip+set | clip:cs | high | left foot / farm62_busRamp @(0.6,0.1,6.3) 2 cm VISIBLE (s4:cs:pip~set:farm62_busRamp@17.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:18.0-0:18.5 | 5 | macdonald+set | clip:cs | high | head / farm62 @(-0.8,1.1,5.6) 19.1 cm VISIBLE (s4:cs:macdonald~set:farm62@18.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:18.1-0:25.5 | 5 | teo | clip:self | high | right forearm / torso 3.9 cm VISIBLE (s5:self:teo~teo@19.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:18.2-0:18.7 | 5 | macdonald | clip:acc | high | left shin / m_g_Leftturn57 2.1 cm VISIBLE (s4:acc:macdonald~macdonald:m_g_Leftturn57@18.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:18.4-0:18.5 | 5 | nico+macdonald | clip:cc | low | head / left hand 1.8 cm (hidden from the shot camera) (s4:cc:macdonald~nico@18.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:18.6-0:19.0 | 5 | biscuit+macdonald | clip:cc | low | tail / left shin 2.4 cm (hidden from the shot camera) (s4:cc:biscuit~macdonald@18.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:19.0-0:20.1 | 6 | macdonald+biscuit | clip:cc | high | right thigh / head 9.8 cm VISIBLE (s5:cc:biscuit~macdonald@19.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:19.1-0:19.5 | 6 | 0+1 | clip:animal | low | other / other 7.6 cm (hidden from the shot camera) (s5:animal:0~1@19.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:19.5-0:20.5 | 6 | ama+set | clip:cs | low | left thigh / farm62 @(-1.8,0.1,4.6) 2.1 cm (hidden from the shot camera) (s5:cs:ama~set:farm62@19.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:21.2-0:21.5 | 6 | macdonald | clip:acc | low | right shin / m_g_Rightturn57 1.8 cm (hidden from the shot camera) (s5:acc:macdonald~macdonald:m_g_Rightturn57@21.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:21.7-0:21.7 | 6 | 0 | clip:acc | low | head / Mesh 1.7 cm (hidden from the shot camera) (s5:acc:0~0:Mesh@21.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:21.8-0:25.5 | 6 | pip+teo | clip:cc | low | head / head 5.1 cm (hidden from the shot camera) (s5:cc:pip~teo@21.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:22.0-0:24.0 | 6 | ama | clip:self | high | right hand / torso 2.9 cm VISIBLE (s5:self:ama~ama@22.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:22.1-0:35.7 | 6 | ama+set | clip:cs | high | left foot / farm62 @(-2.0,0.0,4.7) 6 cm VISIBLE (s7:cs:ama~set:farm62@32.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:23.3-0:25.1 | 6 | nico+ama | clip:cc | high | left hand / torso 9.3 cm VISIBLE (s5:cc:ama~nico@23.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:24.8-0:24.8 | 6 | biscuit | clip:self | high | left foot / right foot 1.5 cm VISIBLE (s5:self:biscuit~biscuit@24.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:24.9-0:25.2 | 6 | biscuit+set | clip:cs | low | tail / farm62 @(-1.4,0.3,5.6) 2.4 cm (hidden from the shot camera) (s5:cs:biscuit~set:farm62@25.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:25.1-0:28.1 | 6 | ama | clip:self | high | left forearm / torso 9.4 cm VISIBLE (s5:self:ama~ama@25.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:25.1-0:25.5 | 6 | nico+pip | clip:cc | low | head / head 8 cm (hidden from the shot camera) (s5:cc:nico~pip@25.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:26.0-0:30.6 | 7 | pip+nico | clip:cc | high | head / head 19 cm VISIBLE (s6:cc:nico~pip@26.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:27.1-0:37.1 | 7 | teo | clip:self | high | right forearm / torso 3.3 cm VISIBLE (s7:self:teo~teo@32.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:27.6-0:27.7 | 7 | teo+ama | clip:cc | low | left hand / torso 2.4 cm (hidden from the shot camera) (s6:cc:ama~teo@27.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:27.8-0:27.8 | 7 | 0 | clip:acc | low | head / Mesh 1.6 cm (hidden from the shot camera) (s6:acc:0~0:Mesh@27.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:29.0-0:29.1 | 7 | ama | clip:self | low | right hand / torso 2.5 cm (hidden from the shot camera) (s6:self:ama~ama@29.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:30.0-0:32.8 | 7 | 0 | clip:self | high | left shin / right shin 2.8 cm VISIBLE (s6:self:0~0@30.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:31.7-0:35.7 | 7 | 0+set | clip:animal | high | head / farm62 @(-4.1,0.6,3.0) 11.3 cm VISIBLE (s7:animal:0~set:farm62@32.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:32.2-1:03.5 | 8 | patch+set | clip:cs | high | torso / farm62 @(3.3,0.3,4.6) 5.5 cm VISIBLE (s7:cs:patch~set:farm62@32.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:33.1-0:34.1 | 8 | teo | clip:acc | high | right upperarm / m_g_Rightsleeve60 2.4 cm VISIBLE (s7:acc:teo~teo:m_g_Rightsleeve60@33.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:33.9-0:34.9 | 8 | macdonald | clip:acc | low | right shin / m_g_Rightturn57 1.8 cm (hidden from the shot camera) (s7:acc:macdonald~macdonald:m_g_Rightturn57@34.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:33.9-0:34.1 | 8 | 1 | clip:self | high | right foot / left foot 3.4 cm VISIBLE (s7:self:1~1@34.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:33.9-0:34.6 | 8 | biscuit+set | clip:cs | low | tail / farm62 @(-1.4,0.3,5.6) 2.5 cm (hidden from the shot camera) (s7:cs:biscuit~set:farm62@34.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:34.1-0:35.9 | 8 | 0 | clip:self | low | left shin / right thigh 6.7 cm (hidden from the shot camera) (s7:self:0~0@34.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:35.2-0:35.2 | 8 | 1 | clip:self | low | right foot / left foot 1.7 cm (hidden from the shot camera) (s7:self:1~1@35.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:35.2-0:37.1 | 8 | 1+0 | clip:animal | high | head / other 15.8 cm VISIBLE (s7:animal:0~1@35.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:36.1-0:41.4 | 8 | ama+teo | clip:cc | high | torso / head 17.8 cm VISIBLE (s8:cc:ama~teo@38.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:36.3-0:36.5 | 8 | macdonald | clip:acc | low | left shin / m_g_Leftturn57 1.8 cm (hidden from the shot camera) (s7:acc:macdonald~macdonald:m_g_Leftturn57@36.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:37.0-0:37.9 | 8 | pip+set | clip:cs | high | left hand / farm62 @(-2.4,0.3,3.0) 5 cm VISIBLE (s7:cs:pip~set:farm62@37.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:37.3-0:38.1 | 8 | 1 | clip:self | high | left shin / right shin 6.2 cm VISIBLE (s7:self:1~1@37.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:37.7-0:52.7 | 8 | teo | clip:self | high | right forearm / torso 3.9 cm VISIBLE (s8:self:teo~teo@38.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:37.9-0:38.1 | 8 | macdonald | clip:acc | high | right forearm / m_Rightarm 1.9 cm VISIBLE (s8:acc:macdonald~macdonald:m_Rightarm@38.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:38.2-0:39.0 | 9 | macdonald+set | clip:cs | high | right hand / m_hat_1 @(-0.6,1.6,2.7) 3.3 cm VISIBLE (s8:cs:macdonald~set:m_hat_1@38.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:38.2-0:38.2 | 9 | 0 | clip:acc | high | head / Mesh 1.8 cm VISIBLE (s8:acc:0~0:Mesh@38.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:38.5-0:38.7 | 9 | biscuit+macdonald | clip:cc | high | head / left thigh 3.5 cm VISIBLE (s8:cc:biscuit~macdonald@38.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:39.4-0:39.8 | 9 | ama+biscuit | clip:cc | low | right hand / head 10 cm (hidden from the shot camera) (s8:cc:ama~biscuit@39.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:39.4-0:40.2 | 9 | teo+biscuit | clip:cc | high | torso / head 10 cm VISIBLE (s8:cc:biscuit~teo@39.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:39.6-0:41.3 | 9 | ama+set | clip:cs | high | torso / farm62_leaf @(-1.9,0.3,2.6) 5.8 cm VISIBLE (s8:cs:ama~set:farm62_leaf@39.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:39.8-0:41.3 | 9 | ama+pip | clip:cc | high | left hand / torso 9.8 cm VISIBLE (s8:cc:ama~pip@39.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:40.2-0:48.3 | 9 | pip | clip:self | high | right hand / torso 2.3 cm VISIBLE (s8:self:pip~pip@40.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:40.3-0:42.5 | 9 | teo+pip | clip:cc | high | head / head 17.4 cm VISIBLE (s8:cc:pip~teo@40.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:40.7-0:58.2 | 9 | nico | clip:self | high | right hand / torso 2.8 cm VISIBLE (s9:self:nico~nico@41.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:41.1-0:41.9 | 9 | biscuit+set | clip:cs | high | head / farm62 @(-2.4,0.3,3.3) 4.9 cm VISIBLE (s8:cs:biscuit~set:farm62@41.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:43.6-0:44.1 | 10 | 0 | clip:acc | low | head / Mesh 2 cm (hidden from the shot camera) (s9:acc:0~0:Mesh@43.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:43.8-0:45.5 | 10 | 2+set | clip:animal | low | torso / farm62 @(-5.2,0.0,0.1) 9 cm (hidden from the shot camera) (s9:animal:2~set:farm62@43.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:44.2-0:44.3 | 10 | 1 | clip:acc | low | head / Mesh_8 1.6 cm (hidden from the shot camera) (s9:acc:1~1:Mesh_8@44.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:44.6-0:44.7 | 10 | ama | clip:self | low | left foot / right foot 1.6 cm (hidden from the shot camera) (s9:self:ama~ama@44.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:45.8-0:51.4 | 11 | 3+set | clip:animal | low | torso / farm62 @(-5.0,-0.1,0.3) 4.3 cm (hidden from the shot camera) (s11:animal:3~set:farm62@48.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| ... 301 more in report.json | | | | | | |

Not measured: Mesh-against-mesh interpenetration is measured by the clipping gate only (not re-measured here).

## attachment: FAIL

attachment: FAIL (0 critical, 1 high, 2 medium, 0 low); worst ball floating-object 2:42.9-2:43.3: ball rests 16.1 cm above the surface below it, not held

Numbers: `{"tuft":{"heldFrames":0,"worstGripCm":0,"worstGripAt":null,"floatCmMax":0,"holds":[]},"ball":{"heldFrames":65,"worstGripCm":1.2,"worstGripAt":162.08,"floatCmMax":16.1,"holds":[{"who":"pip","hand":"both","t":[159.46,162.08],"lagFrames":0,"lagCorr":1,"slipCm":0}]}}`

| When | Shot | Who | Issue | Severity | Measured | Threshold |
|---|---|---|---|---|---|---|
| 2:42.9-2:43.0 | 38 | ball | release-snap | medium | ball moves 27.4 cm in the 2 frames after pip lets go | <= 1 cm (it is already resting when released) |
| 2:42.9-2:43.3 | 38 | ball | floating-object | high | ball rests 16.1 cm above the surface below it, not held | <= 1.5 cm above its support when put down |
| 2:43.4-2:46.8 | 39 | ball | sunk-object | medium | ball bottom 7.1 cm below the surface it rests on | <= 1.5 cm |

Not measured: Finger closure round a held object (no finger contact model): close stills.

## gaze: FAIL

gaze: FAIL (3 critical, 80 high, 115 medium, 0 low); worst teo head-snap 1:21.3-1:21.6: head turns at 2614 deg/s

Numbers: `{"macdonald":{"targetFrames":1076,"hitRate":0.81,"headHitRate":0.63,"gazeFrom":"eyes","tolDeg":12,"medianErrDeg":5.1,"switches":22,"latencyMedianS":0.92,"eyeTargetCorr":0.83,"headSpeedMax":1860.1},"ama":{"targetFrames":1278,"hitRate":0.71,"headHitRate":0.57,"gazeFrom":"eyes","tolDeg":12,"medianErrDeg":7.9,"switches":23,"latencyMedianS":1.13,"eyeTargetCorr":0.78,"headSpeedMax":435.7},"pip":{"targetFrames":1098,"hitRate":0.66,"headHitRate":0.51,"gazeFrom":"eyes","tolDeg":12,"medianErrDeg":5.8,"switches":24,"latencyMedianS":9,"eyeTargetCorr":0.42,"headSpeedMax":994.2},"teo":{"targetFrames":1513,"hitRate":0.71,"headHitRate":0.59,"gazeFrom":"eyes","tolDeg":12,"medianErrDeg":6.6,"switches":28,"latencyMedianS":1.96,"eyeTargetCorr":0.81,"headSpeedMax":2613.6},"nico":{"targetFrames":1254,"hitRate":0.78,"headHitRate":0.62,"gazeFrom":"eyes","tolDeg":12,"medianErrDeg":5.7,"switches":21,"latencyMedianS":0.96,"eyeTargetCorr":0.72,"headSpeedMax":493.2}}`

| When | Shot | Who | Issue | Severity | Measured | Threshold |
|---|---|---|---|---|---|---|
| 0:00.0-3:28.3 |  | ama | gaze-hit-rate | medium | eyes on the declared target in 71% of settled frames (head within 20 deg: 57%) | >= 80% within 12 deg (eyes) |
| 0:00.0-3:28.3 |  | pip | gaze-hit-rate | medium | eyes on the declared target in 66% of settled frames (head within 20 deg: 51%) | >= 80% within 12 deg (eyes) |
| 0:00.0-0:04.2 | 1 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:00.0-3:28.3 |  | teo | gaze-hit-rate | medium | eyes on the declared target in 71% of settled frames (head within 20 deg: 59%) | >= 80% within 12 deg (eyes) |
| 0:00.0-3:28.3 |  | nico | gaze-hit-rate | medium | eyes on the declared target in 78% of settled frames (head within 20 deg: 62%) | >= 80% within 12 deg (eyes) |
| 0:00.3-0:19.0 | 1 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:00.7-0:02.6 | 1 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:02.7-0:04.6 | 1 | nico | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:04.2-0:06.2 | 1 | teo | gaze-latency | high | takes 1.96 s to look at the new target | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:04.2-0:05.6 | 1 | pip | gaze-latency | medium | takes 1.38 s to look at the new target | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:04.2-0:05.6 | 1 | nico | gaze-latency | medium | takes 1.42 s to look at the new target | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:04.8-0:07.3 | 1 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:05.0-0:06.1 | 1 | teo | gaze-off-target | high | looks 71 deg away from the target (eyes) | <= 12 deg once settled (0.8 s) |
| 0:05.5-0:18.6 | 1 | nico | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:06.6-0:11.8 | 2 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:08.5-0:15.3 | 2 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:11.4-0:15.5 | 3 | macdonald | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:15.0-0:18.0 | 4 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:16.1-0:35.0 | 4 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:17.4-0:18.2 | 4 | macdonald | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:17.5-0:18.5 | 4 | teo | gaze-latency | medium | takes 1.08 s to look at the new target | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:18.9-0:36.6 | 4 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:20.3-0:21.9 | 5 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:21.8-0:24.5 | 5 | macdonald | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:22.6-0:25.6 | 5 | ama | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:23.3-0:23.3 | 5 | macdonald | head-snap | high | head turns at 337 deg/s | <= 300 deg/s |
| 0:23.5-0:25.7 | 5 | nico | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:24.2-0:24.2 | 5 | ama | head-snap | high | head turns at 402 deg/s | <= 300 deg/s |
| 0:24.4-0:25.8 | 5 | ama | gaze-off-target | medium | looks 38.6 deg away from the target (eyes) | <= 12 deg once settled (0.8 s) |
| 0:25.3-0:31.7 | 5 | macdonald | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:26.8-0:29.0 | 6 | macdonald | gaze-latency | high | takes 2.21 s to look at the new target | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:27.3-0:29.2 | 6 | nico | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:27.6-0:28.7 | 6 | macdonald | gaze-off-target | high | looks 55.4 deg away from the target (eyes) | <= 12 deg once settled (0.8 s) |
| 0:28.5-0:29.6 | 6 | ama | gaze-latency | medium | takes 1.13 s to look at the new target | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:30.1-0:38.6 | 6 | nico | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:33.6-0:34.5 | 7 | pip | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:33.6-0:34.5 | 7 | teo | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:33.6-0:34.5 | 7 | nico | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:33.6-0:35.1 | 7 | ama | gaze-latency | medium | takes 1.46 s to look at the new target | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:34.0-0:38.8 | 7 | macdonald | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:35.7-0:47.8 | 7 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:35.9-0:51.0 | 7 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:37.9-0:39.5 | 7 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:39.2-0:40.7 | 8 | nico | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:39.8-0:40.0 | 8 | pip | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:45.6-0:48.5 | 10 | macdonald | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:45.9-0:46.7 | 10 | macdonald | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:49.4-0:50.8 | 11 | ama | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:50.0-0:52.0 | 11 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:50.4-0:51.6 | 11 | nico | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:52.4-1:06.6 | 11 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:52.7-0:54.5 | 11 | macdonald | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:53.2-1:02.5 | 11 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:53.6-1:07.8 | 11 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:55.4-0:58.0 | 12 | macdonald | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:55.5-0:56.5 | 12 | macdonald | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:59.3-1:05.9 | 13 | macdonald | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:59.7-1:03.8 | 13 | nico | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:04.6-1:06.3 | 14 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:05.0-1:06.8 | 14 | nico | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:07.1-1:08.2 | 14 | pip | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:07.3-1:08.3 | 14 | ama | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:07.8-1:30.7 | 15 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:08.5-1:09.4 | 15 | nico | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:09.8-1:11.8 | 15 | nico | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:12.2-1:15.1 | 16 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:13.7-1:15.6 | 16 | teo | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:14.5-1:15.5 | 17 | teo | gaze-off-target | high | looks 88.4 deg away from the target (eyes) | <= 12 deg once settled (0.8 s) |
| 1:15.4-1:25.7 | 17 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:15.5-1:16.2 | 17 | pip | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:15.5-1:16.1 | 17 | teo | head-snap | high | head turns at 551 deg/s | <= 300 deg/s |
| 1:16.1-1:17.0 | 17 | nico | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:16.2-1:17.8 | 17 | teo | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:17.8-1:18.3 | 17 | teo | head-snap | high | head turns at 424 deg/s | <= 300 deg/s |
| 1:18.4-1:19.8 | 18 | teo | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:18.4-1:23.5 | 18 | nico | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:18.5-1:19.8 | 18 | macdonald | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:19.4-1:23.4 | 18 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:19.8-1:19.9 | 18 | teo | head-snap | high | head turns at 345 deg/s | <= 300 deg/s |
| 1:21.3-1:21.6 | 18 | teo | head-snap | critical | head turns at 2614 deg/s | <= 300 deg/s |
| 1:21.4-1:24.4 | 18 | teo | gaze-latency | high | takes 2.96 s to look at the new target | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:22.3-1:23.4 | 19 | teo | gaze-off-target | high | looks 64.8 deg away from the target (eyes) | <= 12 deg once settled (0.8 s) |
| 1:22.9-1:31.9 | 19 | macdonald | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:23.4-1:24.3 | 19 | pip | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:23.4-1:24.3 | 19 | ama | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:23.4-1:24.8 | 19 | nico | gaze-latency | medium | takes 1.33 s to look at the new target | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:24.0-1:24.6 | 19 | macdonald | head-snap | critical | head turns at 1860 deg/s | <= 300 deg/s |
| 1:24.1-1:24.1 | 19 | pip | head-snap | high | head turns at 374 deg/s | <= 300 deg/s |
| 1:24.6-1:24.6 | 19 | ama | head-snap | high | head turns at 436 deg/s | <= 300 deg/s |
| 1:24.6-1:36.0 | 19 | nico | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:24.7-1:24.7 | 19 | teo | head-snap | high | head turns at 535 deg/s | <= 300 deg/s |
| 1:25.1-1:34.8 | 19 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:26.0-1:26.4 | 20 | ama | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:26.4-1:32.5 | 20 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:31.2-1:33.9 | 21 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:31.7-1:32.4 | 21 | teo | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:36.0-1:36.8 | 22 | teo | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:37.3-1:39.3 | 22 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:37.5-1:40.2 | 22 | nico | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:38.8-1:41.1 | 22 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:44.9-1:46.4 | 23 | macdonald | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:46.9-1:48.2 | 24 | ama | gaze-latency | medium | takes 1.29 s to look at the new target | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:48.1-2:02.5 | 24 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:49.0-1:51.8 | 24 | nico | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:49.8-1:56.2 | 24 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:50.0-1:55.0 | 24 | pip | gaze-off-target | high | looks 69.2 deg away from the target (eyes) | <= 12 deg once settled (0.8 s) |
| 1:50.4-1:55.4 | 24 | teo | gaze-off-target | high | looks 65.5 deg away from the target (eyes) | <= 12 deg once settled (0.8 s) |
| 1:52.8-1:57.4 | 25 | macdonald | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:53.4-1:59.3 | 25 | nico | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:54.0-1:55.4 | 25 | ama | gaze-off-target | high | looks 49.8 deg away from the target (eyes) | <= 12 deg once settled (0.8 s) |
| 1:54.3-1:56.0 | 25 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:57.1-2:05.9 | 26 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:57.3-1:59.7 | 26 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 2:01.5-2:05.6 | 27 | nico | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 2:03.1-2:05.8 | 27 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 2:08.3-2:09.5 | 29 | teo | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 2:08.7-2:14.3 | 29 | nico | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 2:08.8-2:09.8 | 29 | nico | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 2:09.2-2:10.3 | 29 | pip | gaze-latency | medium | takes 1.08 s to look at the new target | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 2:09.9-2:29.0 | 29 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| ... 78 more in report.json | | | | | | |

Not measured: Gaze needs declared intent: frames without a look target are only checked for range, speed and shaking. Eye direction from the eye-look shape keys uses an estimated degrees-per-weight (README); confirm with close stills.

## animals: NOT-MEASURED

animals: NOT-MEASURED (0 critical, 0 high, 0 medium, 0 low)

Numbers: `{}`

Not measured: Species-typical gait (diagonal-pair walk, hoof placement order) beyond foot support; ear and tail expressiveness quality: strips. Birds (doves) are not measured.

## faces: FAIL

faces: FAIL (0 critical, 1 high, 1 medium, 0 low); worst macdonald mouthing 1:24.7-1:26.2: mouth open 0.12 without a sung line

Numbers: `{"macdonald":{"age":"adult","blinks":52,"perMin":15,"closures":0,"longestGapS":5.9,"expressionStates":13,"statesPerMin":3.7},"ama":{"age":"child","blinks":52,"perMin":15,"closures":0,"longestGapS":8,"expressionStates":19,"statesPerMin":5.5,"lipLagMs":-42,"lipCorr":0.849,"lipCorrAt0":0.643,"lines":[{"t":[12.22,15.64],"lagMs":-33,"corr":0.86,"coverage":1},{"t":[16.14,18.3],"lagMs":-42,"corr":0.75,"coverage":1},{"t":[19.04,21.94],"lagMs":-42,"corr":0.89,"coverage":1},{"t":[22.52,24.9],"lagMs":-42,"corr":0.76,"coverage":1},{"t":[25.5,27.16],"lagMs":-42,"corr":0.92,"coverage":1},{"t":[30.48,31.96],"lagMs":-50,"corr":0.74,"coverage":0.97},{"t":[32.2,34.78],"lagMs":-42,"corr":0.84,"coverage":0.98},{"t":[35.22,37.34],"lagMs":-42,"corr":0.83,"coverage":1},{"t":[37.96,41.24],"lagMs":-50,"corr":0.74,"coverage":1},{"t":[41.68,43.94],"lagMs":-42,"corr":0.76,"coverage":1},{"t":[44.7,47.58],"lagMs":-42,"corr":0.81,"coverage":0.98},{"t":[48.12,50.48],"lagMs":-33,"corr":0.71,"coverage":1},{"t":[50.48,52.38],"lagMs":-42,"corr":0.89,"coverage":1},{"t":[54.3,55.96],"lagMs":-42,"corr":0.88,"coverage":0.97},{"t":[57.82,60.4],"lagMs":-42,"corr":0.85,"coverage":1},{"t":[60.92,62.96],"lagMs":-33,"corr":0.73,"coverage":1},{"t":[63.54,66.8],"lagMs":-42,"corr":0.78,"coverage":1},{"t":[67.36,69.68],"lagMs":-42,"corr":0.77,"coverage":1},{"t":[70.32,73.1],"lagMs":-42,"corr":0.87,"coverage":1},{"t":[73.72,75.92],"lagMs":-42,"corr":0.77,"coverage":1},{"t":[75.92,78.1],"lagMs":-42,"corr":0.81,"coverage":1},{"t":[78.1,79.62],"lagMs":-42,"corr":0.89,"coverage":1},{"t":[79.88,81.58],"lagMs":-42,"corr":0.92,"coverage":1},{"t":[83.36,86.02],"lagMs":-42,"corr":0.91,"coverage":1},{"t":[86.34,88.58],"lagMs":-42,"corr":0.86,"coverage":1},{"t":[95.78,98.82],"lagMs":-42,"corr":0.8,"coverage":1},{"t":[99.4,101.56],"lagMs":-42,"corr":0.89,"coverage":1},{"t":[101.56,105.18],"lagMs":-42,"corr":0.9,"coverage":0.93},{"t":[105.72,107.73],"lagMs":-33,"corr":0.85,"coverage":1},{"t":[108.34,110],"lagMs":-50,"corr":0.72,"coverage":1},{"t":[111.74,113.54],"lagMs":-33,"corr":0.91,"coverage":0.97},{"t":[115.38,117.94],"lagMs":-42,"corr":0.87,"coverage":1},{"t":[118.36,120.62],"lagMs":-42,"corr":0.85,"coverage":1},{"t":[121.12,124.4],"lagMs":-42,"corr":0.85,"coverage":1},{"t":[124.92,127.26],"lagMs":-42,"corr":0.8,"coverage":1},{"t":[127.26,130.76],"lagMs":-42,"corr":0.89,"coverage":1},{"t":[131.12,133.32],"lagMs":-33,"corr":0.84,"coverage":1},{"t":[133.92,135.52],"lagMs":-42,"corr":0.84,"coverage":1},{"t":[135.74,137.22],"lagMs":-42,"corr":0.75,"coverage":1},{"t":[137.48,139.16],"lagMs":-42,"corr":0.79,"coverage":1},{"t":[139.16,140.66],"lagMs":-33,"corr":0.89,"coverage":1},{"t":[141,143.58],"lagMs":-42,"corr":0.87,"coverage":1},{"t":[144.16,146.18],"lagMs":-42,"corr":0.87,"coverage":1},{"t":[146.56,150.02],"lagMs":-42,"corr":0.9,"coverage":0.96},{"t":[150.56,152.7],"lagMs":-42,"corr":0.82,"coverage":1},{"t":[152.7,156.44],"lagMs":-42,"corr":0.77,"coverage":0.97},{"t":[156.86,159.22],"lagMs":-33,"corr":0`

| When | Shot | Who | Issue | Severity | Measured | Threshold |
|---|---|---|---|---|---|---|
| 1:24.7-1:26.2 | 19 | macdonald | mouthing | high | mouth open 0.12 without a sung line | non-singers' mouths <= 0.05 (STORY-03) |
| 3:23.2-3:24.4 | 48 | teo | mouthing | medium | mouth open outside the sung lines | the singer's mouth moves on the sung lines only |

Not measured: Lip-sync is measured against client/src/engine/farm62-data.json (the vocal envelope the mouth track reads); viseme SHAPES (which vowel) are judged in close stills.

## contact: FAIL

contact: FAIL (0 critical, 3 high, 1 medium, 0 low); worst pip contact-hover 2:38.5-2:38.8: left palm 9 cm above the ball during a declared touch

Numbers: `{"macdonald":{"touchFrames":0,"hoverCmMax":0,"insideCmMax":0},"ama":{"touchFrames":0,"hoverCmMax":0,"insideCmMax":0},"pip":{"touchFrames":134,"hoverCmMax":92.8,"insideCmMax":7.1},"teo":{"touchFrames":0,"hoverCmMax":0,"insideCmMax":0},"nico":{"touchFrames":0,"hoverCmMax":0,"insideCmMax":0},"declaredTouchFrames":134}`

| When | Shot | Who | Issue | Severity | Measured | Threshold |
|---|---|---|---|---|---|---|
| 2:38.4-2:38.5 | 37 | pip | contact-onset | medium | left hand reaches the ball at 0.61 m/s | <= 0.5 m/s at contact (a reach slows to ~0 at the touch) |
| 2:38.5-2:38.8 | 37 | pip | contact-hover | high | left palm 9 cm above the ball during a declared touch | palm surface within 1.5 cm of the touched surface (high >= 3) |
| 2:42.5-2:43.9 | 38 | pip | contact-hover | high | left palm 92.8 cm above the ball during a declared touch | palm surface within 1.5 cm of the touched surface (high >= 3) |
| 2:42.9-2:43.2 | 38 | pip | contact-inside | high | right palm ~7.1 cm inside the ball (suspected; see the clipping gate) | <= 1.5 cm in |

Not measured: Finger placement on the surface (only the palm point is measured). Touches of a person's own body (hand on heart) are not classified here; the clipping gate reports hands inside clothes.
