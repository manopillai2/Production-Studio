# V1 validation: episode 62: FAIL

**MANDATORY** for this film (projects/ep62-old-macdonald-farm/v1-validation.json). Made 2026-12-18T21:20:00.615Z in 85 s: 5000 frames at 24 fps, 0:00.0-3:28.3, page runtime (window.__sceneEngine.glow) (page). Counts: 193 critical, 1284 high, 567 medium, 574 low.

Thresholds and their sources: tools/checks/v1-validation/README.md. Numbers never replace the watched strips (CLAUDE.md rule 13).

| Area | Status | Critical | High | Medium | Low |
|---|---|---|---|---|---|
| movement | FAIL | 0 | 35 | 80 | 0 |
| foot-sliding | FAIL | 189 | 924 | 370 | 396 |
| clipping | FAIL | 0 | 243 | 1 | 178 |
| attachment | FAIL | 0 | 1 | 2 | 0 |
| gaze | FAIL | 4 | 77 | 112 | 0 |
| animals | NOT-MEASURED | 0 | 0 | 0 | 0 |
| faces | FAIL | 0 | 1 | 1 | 0 |
| contact | FAIL | 0 | 3 | 1 | 0 |

## movement: FAIL

movement: FAIL (0 critical, 35 high, 80 medium, 0 low); worst nico stride-vs-leg 0:05.9-0:15.9: 18.9 cm steps at 0.36 m/s, leg 20.5 cm: 1.84x the Froude prediction (10.3 cm, 3.46 steps/s)

Numbers: `{"macdonald":{"age":"adult","leg":0.41,"walks":[{"t":[2.79,5.5],"v":0.37,"cadence":1.9,"stepCm":19.4,"predStepCm":17.1,"stepRatio":1.14,"froude":0.03,"pelvisYaw":8.3,"pelvisList":10.1,"bobLeg":0.27,"sway":6.4,"transfer":0.69,"swingKneeL":80.8,"swingKneeR":74.2},{"t":[7.29,9.08],"v":0.39,"cadence":2.25,"stepCm":17.4,"predStepCm":17.6,"stepRatio":0.99,"froude":0.04,"swingKneeL":67.2,"swingKneeR":56.8},{"t":[12.46,16.25],"v":0.42,"cadence":1.93,"stepCm":21.9,"predStepCm":18.5,"stepRatio":1.19,"froude":0.04,"pelvisYaw":8.7,"pelvisList":10.7,"bobLeg":0.08,"sway":7.8,"transfer":0.73,"swingKneeL":69.7,"swingKneeR":75.5},{"t":[19.46,22.54],"v":0.43,"cadence":1.48,"stepCm":29.4,"predStepCm":18.8,"stepRatio":1.57,"froude":0.05,"pelvisYaw":14.1,"pelvisList":13.4,"bobLeg":0.07,"sway":9.3,"transfer":0.61,"swingKneeL":55.9,"swingKneeR":65.5},{"t":[33.96,39.13],"v":0.3,"cadence":1.41,"stepCm":21.5,"predStepCm":15.2,"stepRatio":1.42,"froude":0.02,"pelvisYaw":14,"pelvisList":12,"bobLeg":0.07,"sway":8.1,"transfer":0.76,"swingKneeL":58.1,"swingKneeR":67},{"t":[60.63,64.33],"v":0.29,"cadence":1.26,"stepCm":22.7,"predStepCm":14.6,"stepRatio":1.55,"froude":0.02,"pelvisYaw":12.6,"pelvisList":11.4,"bobLeg":0.06,"sway":8,"transfer":0.75,"swingKneeL":58,"swingKneeR":66.3},{"t":[88.46,93.5],"v":0.3,"cadence":1.38,"stepCm":22,"predStepCm":15.2,"stepRatio":1.45,"froude":0.02,"pelvisYaw":13.8,"pelvisList":12.2,"bobLeg":0.07,"sway":8.2,"transfer":0.76,"swingKneeL":58.1,"swingKneeR":67},{"t":[116.08,119.08],"v":0.28,"cadence":1.5,"stepCm":18.9,"predStepCm":14.5,"stepRatio":1.3,"froude":0.02,"pelvisYaw":13.3,"pelvisList":11,"bobLeg":0.07,"sway":8.6,"transfer":0.73,"swingKneeL":57.3,"swingKneeR":66.4},{"t":[141.75,146.42],"v":0.3,"cadence":1.38,"stepCm":22,"predStepCm":15.2,"stepRatio":1.45,"froude":0.02,"pelvisYaw":13.1,"pelvisList":12.5,"bobLeg":0.07,"sway":8.8,"transfer":0.7,"swingKneeL":57.9,"swingKneeR":66.9},{"t":[167.42,168.79],"v":1.49,"cadence":2.29,"stepCm":65,"predStepCm":39.3,"stepRatio":1.66,"froude":0.55,"swingKneeL":69.3,"swingKneeR":75},{"t":[172.13,173.54],"v":0.59,"cadence":2.32,"stepCm":25.4,"predStepCm":22.5,"stepRatio":1.13,"froude":0.09,"swingKneeL":62.4,"swingKneeR":59.8},{"t":[173.79,179.08],"v":0.47,"cadence":1.83,"stepCm":25.7,"predStepCm":19.7,"stepRatio":1.3,"froude":0.06,"pelvisYaw":12.5,"pelvisList":12.3,"bobLeg":0.08,"sway":6.8,"transfer":0.76,"swingKneeL":70.7,"swingKneeR":76.7},{"t":[204.79,206.83],"v":0.33,"cadence":1.96,"stepCm":16.8,"predStepCm":15.9,"stepRatio":1.06,"froude":0.03,"pelvisYaw":8.2,"pelvisList":11.7,"bobLeg":0.06,"sway":6.6,"transfer":0.72,"swingKneeL":69.8,"swingKneeR":73.9}],"playRate":1,"stepCv":0.47,"turnRateP99":78.3,"crouches":[{"t":[185.88,188],"dropCm":9.1,"knee":82.7,"descentS":1.58,"corr":0.97}]},"ama":{"age":"child","leg":0.22,"walks":[{"t":[5.17,6.46],"v":0.34,"cadence":2.53,"stepCm":13.5,"predStepCm":10.5,"stepRatio":1.29,"froude":0.05,"swingKneeL":63.9,"swingKneeR":68.5},{"t":[6.79,17.54],"v":0.38,"cadence":1.95,"st`

| When | Shot | Who | Issue | Severity | Measured | Threshold |
|---|---|---|---|---|---|---|
| 0:02.5-0:04.9 |  | macdonald | stretched-stride | medium | route / captured distance k = 0.76: every stride squeezed 24% | k 1 +-0.1 |
| 0:05.9-0:15.9 |  | nico | stride-vs-leg | high | 18.9 cm steps at 0.36 m/s, leg 20.5 cm: 1.84x the Froude prediction (10.3 cm, 3.46 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 0:06.4-0:11.3 |  | pip | stride-vs-leg | high | 15.5 cm steps at 0.26 m/s, leg 19 cm: 1.92x the Froude prediction (8.1 cm, 3.21 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 0:06.4-0:11.3 |  | pip | cadence-for-age | medium | 1.67 steps/s (100/min) for a child | 1.8-2.9 steps/s for a child (Perry & Burnfield 2010; Sutherland 1980) |
| 0:06.8-0:17.5 |  | ama | stride-vs-leg | high | 19.6 cm steps at 0.38 m/s, leg 21.9 cm: 1.75x the Froude prediction (11.3 cm, 3.41 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 0:07.1-0:09.1 |  | macdonald | stretched-stride | medium | route / captured distance k = 0.819: every stride squeezed 18% | k 1 +-0.1 |
| 0:07.3-0:09.1 |  | macdonald | cadence-for-age | medium | 2.25 steps/s (135/min) for a adult | 1.4-2.2 steps/s for a adult (Perry & Burnfield 2010; Sutherland 1980) |
| 0:12.6-0:16.3 |  | macdonald+teo | lockstep | medium | 7 consecutive foot strikes of macdonald and teo within 2 frames | < 6 strikes in lockstep |
| 0:17.0-0:29.5 |  | pip | stride-vs-leg | high | 18.2 cm steps at 0.33 m/s, leg 19 cm: 1.94x the Froude prediction (9.3 cm, 3.54 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 0:17.4-0:18.7 |  | teo | stride-vs-leg | medium | 11.6 cm steps at 0.29 m/s, leg 17.1 cm: 1.44x the Froude prediction (8.1 cm, 3.64 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 0:19.5-0:22.5 |  | macdonald | stride-vs-leg | medium | 29.4 cm steps at 0.43 m/s, leg 40.8 cm: 1.57x the Froude prediction (18.8 cm, 2.31 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 0:19.5-0:22.3 |  | macdonald | stretched-stride | medium | route / captured distance k = 0.874: every stride squeezed 13% | k 1 +-0.1 |
| 0:20.7-0:25.5 |  | ama+teo | lockstep | medium | 8 consecutive foot strikes of ama and teo within 2 frames | < 6 strikes in lockstep |
| 0:23.7-0:37.6 |  | nico | stride-vs-leg | high | 15.6 cm steps at 0.26 m/s, leg 20.5 cm: 1.85x the Froude prediction (8.4 cm, 3.03 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 0:23.7-0:37.6 |  | nico | cadence-for-age | medium | 1.63 steps/s (98/min) for a child | 1.8-2.9 steps/s for a child (Perry & Burnfield 2010; Sutherland 1980) |
| 0:25.5-0:29.5 |  | ama+pip | lockstep | medium | 8 consecutive foot strikes of ama and pip within 2 frames | < 6 strikes in lockstep |
| 0:25.9-0:34.2 |  | macdonald+ama | lockstep | medium | 7 consecutive foot strikes of macdonald and ama within 2 frames | < 6 strikes in lockstep |
| 0:33.3-0:36.0 |  | pip+nico | lockstep | medium | 6 consecutive foot strikes of pip and nico within 2 frames | < 6 strikes in lockstep |
| 0:34.0-0:39.1 |  | macdonald | stride-vs-leg | medium | 21.5 cm steps at 0.3 m/s, leg 40.8 cm: 1.42x the Froude prediction (15.2 cm, 2.01 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 0:35.6-0:38.0 |  | pip | stretched-stride | medium | route / captured distance k = 0.856: every stride squeezed 14% | k 1 +-0.1 |
| 0:36.0-0:38.3 |  | pip | stride-vs-leg | high | 14.8 cm steps at 0.25 m/s, leg 19 cm: 1.86x the Froude prediction (8 cm, 3.18 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 0:36.0-0:38.3 |  | pip | cadence-for-age | medium | 1.71 steps/s (103/min) for a child | 1.8-2.9 steps/s for a child (Perry & Burnfield 2010; Sutherland 1980) |
| 0:37.2-0:43.0 |  | ama | stride-vs-leg | high | 20.7 cm steps at 0.39 m/s, leg 21.9 cm: 1.83x the Froude prediction (11.4 cm, 3.43 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 0:37.2-0:38.5 |  | teo | stride-vs-leg | medium | 11.2 cm steps at 0.3 m/s, leg 17.1 cm: 1.37x the Froude prediction (8.1 cm, 3.66 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 0:52.8-0:54.1 |  | teo | stride-vs-leg | medium | 11 cm steps at 0.29 m/s, leg 17.1 cm: 1.36x the Froude prediction (8.1 cm, 3.64 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 0:55.3-1:06.6 |  | pip | stride-vs-leg | high | 15.9 cm steps at 0.28 m/s, leg 19 cm: 1.89x the Froude prediction (8.4 cm, 3.31 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 0:57.0-1:06.6 |  | pip | cadence-for-age | medium | 1.75 steps/s (105/min) for a child | 1.8-2.9 steps/s for a child (Perry & Burnfield 2010; Sutherland 1980) |
| 0:57.8-1:00.5 |  | ama | stride-vs-leg | high | 18.7 cm steps at 0.36 m/s, leg 21.9 cm: 1.73x the Froude prediction (10.8 cm, 3.32 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 0:59.2-1:02.5 |  | ama+teo | lockstep | medium | 7 consecutive foot strikes of ama and teo within 2 frames | < 6 strikes in lockstep |
| 0:59.9-1:03.2 |  | nico | stretched-stride | medium | route / captured distance k = 0.873: every stride squeezed 13% | k 1 +-0.1 |
| 1:00.3-1:03.6 |  | nico | stride-vs-leg | high | 13.6 cm steps at 0.22 m/s, leg 20.5 cm: 1.76x the Froude prediction (7.7 cm, 2.85 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 1:00.3-1:03.6 |  | nico | cadence-for-age | medium | 1.62 steps/s (97/min) for a child | 1.8-2.9 steps/s for a child (Perry & Burnfield 2010; Sutherland 1980) |
| 1:00.4-1:04.0 |  | macdonald | stretched-stride | medium | route / captured distance k = 0.884: every stride squeezed 12% | k 1 +-0.1 |
| 1:00.6-1:04.3 |  | macdonald | cadence-for-age | medium | 1.26 steps/s (76/min) for a adult | 1.4-2.2 steps/s for a adult (Perry & Burnfield 2010; Sutherland 1980) |
| 1:00.6-1:04.3 |  | macdonald | stride-vs-leg | medium | 22.7 cm steps at 0.29 m/s, leg 40.8 cm: 1.55x the Froude prediction (14.6 cm, 1.96 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 1:17.0-1:23.0 |  | ama+pip | unison | medium | ama and pip move limbs in unison (corr 1 over 3 s) | corr <= 0.9 (people never move as copies) |
| 1:17.0-1:22.0 |  | ama+nico | unison | medium | ama and nico move limbs in unison (corr 1 over 3 s) | corr <= 0.9 (people never move as copies) |
| 1:17.0-1:22.0 |  | pip+nico | unison | medium | pip and nico move limbs in unison (corr 0.99 over 3 s) | corr <= 0.9 (people never move as copies) |
| 1:26.1-1:37.8 |  | nico | stride-vs-leg | high | 16.4 cm steps at 0.28 m/s, leg 20.5 cm: 1.85x the Froude prediction (8.9 cm, 3.13 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 1:26.1-1:37.8 |  | nico | cadence-for-age | medium | 1.69 steps/s (101/min) for a child | 1.8-2.9 steps/s for a child (Perry & Burnfield 2010; Sutherland 1980) |
| 1:26.9-1:32.6 |  | ama | stride-vs-leg | high | 19.9 cm steps at 0.38 m/s, leg 21.9 cm: 1.78x the Froude prediction (11.2 cm, 3.39 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 1:27.7-1:29.6 |  | teo | stretched-stride | medium | route / captured distance k = 0.821: every stride squeezed 18% | k 1 +-0.1 |
| 1:28.5-1:33.5 |  | macdonald | cadence-for-age | medium | 1.38 steps/s (83/min) for a adult | 1.4-2.2 steps/s for a adult (Perry & Burnfield 2010; Sutherland 1980) |
| 1:28.5-1:33.5 |  | macdonald | stride-vs-leg | medium | 22 cm steps at 0.3 m/s, leg 40.8 cm: 1.45x the Froude prediction (15.2 cm, 2.01 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 1:28.5-1:32.0 |  | pip+teo | lockstep | medium | 7 consecutive foot strikes of pip and teo within 2 frames | < 6 strikes in lockstep |
| 1:28.9-1:31.7 |  | pip | stretched-stride | medium | route / captured distance k = 0.809: every stride squeezed 19% | k 1 +-0.1 |
| 1:29.3-1:31.5 |  | pip | stride-vs-leg | medium | 10.6 cm steps at 0.23 m/s, leg 19 cm: 1.4x the Froude prediction (7.5 cm, 3.07 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 1:45.0-1:57.8 |  | pip | stride-vs-leg | high | 16.5 cm steps at 0.28 m/s, leg 19 cm: 1.96x the Froude prediction (8.4 cm, 3.31 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 1:46.7-1:57.8 |  | pip | cadence-for-age | medium | 1.69 steps/s (101/min) for a child | 1.8-2.9 steps/s for a child (Perry & Burnfield 2010; Sutherland 1980) |
| 1:49.3-1:50.5 |  | teo | stride-vs-leg | medium | 11.4 cm steps at 0.29 m/s, leg 17.1 cm: 1.41x the Froude prediction (8.1 cm, 3.64 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 1:51.2-2:02.6 |  | pip+teo | lockstep | medium | 19 consecutive foot strikes of pip and teo within 2 frames | < 6 strikes in lockstep |
| 1:53.3-1:54.6 |  | ama | cadence-for-age | medium | 3.31 steps/s (199/min) for a child | 1.8-2.9 steps/s for a child (Perry & Burnfield 2010; Sutherland 1980) |
| 1:54.9-1:57.8 |  | ama | stride-vs-leg | high | 17.5 cm steps at 0.36 m/s, leg 21.9 cm: 1.61x the Froude prediction (10.9 cm, 3.33 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 1:55.7-2:02.9 |  | ama+pip | lockstep | medium | 12 consecutive foot strikes of ama and pip within 2 frames | < 6 strikes in lockstep |
| 1:55.9-1:58.8 |  | macdonald | stretched-stride | medium | route / captured distance k = 0.881: every stride squeezed 12% | k 1 +-0.1 |
| 1:56.4-1:58.3 |  | nico | stride-vs-leg | medium | 9.6 cm steps at 0.18 m/s, leg 20.5 cm: 1.38x the Froude prediction (6.9 cm, 2.65 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 1:57.0-2:00.0 |  | ama+teo | unison | medium | ama and teo move limbs in unison (corr 0.95 over 3 s) | corr <= 0.9 (people never move as copies) |
| 1:57.0-2:02.9 |  | ama+teo | lockstep | medium | 9 consecutive foot strikes of ama and teo within 2 frames | < 6 strikes in lockstep |
| 1:58.0-2:03.0 |  | ama+pip | unison | medium | ama and pip move limbs in unison (corr 0.98 over 3 s) | corr <= 0.9 (people never move as copies) |
| 2:10.0-2:14.0 |  | ama+pip | unison | medium | ama and pip move limbs in unison (corr 0.99 over 3 s) | corr <= 0.9 (people never move as copies) |
| 2:10.0-2:14.0 |  | ama+nico | unison | medium | ama and nico move limbs in unison (corr 0.99 over 3 s) | corr <= 0.9 (people never move as copies) |
| 2:10.0-2:14.0 |  | pip+nico | unison | medium | pip and nico move limbs in unison (corr 0.99 over 3 s) | corr <= 0.9 (people never move as copies) |
| 2:10.0-2:14.0 |  | ama+teo | unison | medium | ama and teo move limbs in unison (corr 0.92 over 3 s) | corr <= 0.9 (people never move as copies) |
| 2:10.0-2:13.0 |  | pip+teo | unison | medium | pip and teo move limbs in unison (corr 0.92 over 3 s) | corr <= 0.9 (people never move as copies) |
| 2:10.0-2:14.0 |  | teo+nico | unison | medium | teo and nico move limbs in unison (corr 0.93 over 3 s) | corr <= 0.9 (people never move as copies) |
| 2:17.3-2:18.5 |  | teo | stride-vs-leg | medium | 11.7 cm steps at 0.3 m/s, leg 17.1 cm: 1.44x the Froude prediction (8.1 cm, 3.64 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 2:18.5-2:23.4 |  | pip | stride-vs-leg | high | 15.8 cm steps at 0.28 m/s, leg 19 cm: 1.85x the Froude prediction (8.5 cm, 3.33 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 2:18.5-2:23.4 |  | pip | cadence-for-age | medium | 1.79 steps/s (108/min) for a child | 1.8-2.9 steps/s for a child (Perry & Burnfield 2010; Sutherland 1980) |
| 2:18.5-2:23.4 |  | nico | stride-vs-leg | high | 14.5 cm steps at 0.26 m/s, leg 20.5 cm: 1.69x the Froude prediction (8.6 cm, 3.06 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 2:20.1-2:23.5 |  | ama | stride-vs-leg | high | 17.6 cm steps at 0.37 m/s, leg 21.9 cm: 1.61x the Froude prediction (11 cm, 3.35 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 2:20.8-2:25.9 |  | ama+teo | lockstep | medium | 11 consecutive foot strikes of ama and teo within 2 frames | < 6 strikes in lockstep |
| 2:21.2-2:28.3 |  | pip+nico | lockstep | medium | 11 consecutive foot strikes of pip and nico within 2 frames | < 6 strikes in lockstep |
| 2:21.8-2:26.4 |  | macdonald | cadence-for-age | medium | 1.38 steps/s (83/min) for a adult | 1.4-2.2 steps/s for a adult (Perry & Burnfield 2010; Sutherland 1980) |
| 2:21.8-2:26.4 |  | macdonald | stride-vs-leg | medium | 22 cm steps at 0.3 m/s, leg 40.8 cm: 1.45x the Froude prediction (15.2 cm, 2.01 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 2:22.0-2:25.9 |  | ama+nico | lockstep | medium | 9 consecutive foot strikes of ama and nico within 2 frames | < 6 strikes in lockstep |
| 2:22.4-2:28.8 |  | pip+teo | lockstep | medium | 10 consecutive foot strikes of pip and teo within 2 frames | < 6 strikes in lockstep |
| 2:22.5-2:25.9 |  | ama+pip | lockstep | medium | 8 consecutive foot strikes of ama and pip within 2 frames | < 6 strikes in lockstep |
| 2:22.7-2:27.8 |  | teo+nico | lockstep | medium | 9 consecutive foot strikes of teo and nico within 2 frames | < 6 strikes in lockstep |
| 2:25.0-2:28.0 |  | pip+nico | unison | medium | pip and nico move limbs in unison (corr 0.95 over 3 s) | corr <= 0.9 (people never move as copies) |
| 2:38.7-2:48.8 |  | nico | stride-vs-leg | high | 15.5 cm steps at 0.26 m/s, leg 20.5 cm: 1.83x the Froude prediction (8.5 cm, 3.03 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 2:38.7-2:48.8 |  | nico | cadence-for-age | medium | 1.66 steps/s (99/min) for a child | 1.8-2.9 steps/s for a child (Perry & Burnfield 2010; Sutherland 1980) |
| 2:42.6-2:43.9 |  | ama | cadence-for-age | high | 3.43 steps/s (206/min) for a child | 1.8-2.9 steps/s for a child (Perry & Burnfield 2010; Sutherland 1980) |
| 2:43.2-2:43.9 |  | macdonald | stretched-stride | high | route / captured distance k = 0.517: every stride squeezed 48% | k 1 +-0.1 |
| 2:44.1-2:45.4 |  | teo | stride-vs-leg | medium | 11.1 cm steps at 0.3 m/s, leg 17.1 cm: 1.37x the Froude prediction (8.1 cm, 3.65 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 2:44.3-2:48.8 |  | ama | stride-vs-leg | high | 19.3 cm steps at 0.38 m/s, leg 21.9 cm: 1.74x the Froude prediction (11.1 cm, 3.38 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 2:47.4-2:48.8 |  | macdonald | stride-vs-leg | high | 65 cm steps at 1.49 m/s, leg 40.8 cm: 1.66x the Froude prediction (39.3 cm, 3.78 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 2:47.4-2:48.8 |  | macdonald | cadence-for-age | medium | 2.29 steps/s (137/min) for a adult | 1.4-2.2 steps/s for a adult (Perry & Burnfield 2010; Sutherland 1980) |
| 2:47.6-2:57.3 |  | teo+nico | lockstep | medium | 12 consecutive foot strikes of teo and nico within 2 frames | < 6 strikes in lockstep |
| 2:47.8-2:58.5 |  | ama+nico | lockstep | medium | 16 consecutive foot strikes of ama and nico within 2 frames | < 6 strikes in lockstep |
| 2:48.0-2:57.0 |  | ama+nico | unison | medium | ama and nico move limbs in unison (corr 1 over 3 s) | corr <= 0.9 (people never move as copies) |
| 2:48.0-2:52.0 |  | teo+nico | unison | medium | teo and nico move limbs in unison (corr 0.94 over 3 s) | corr <= 0.9 (people never move as copies) |
| 2:48.1-2:55.9 |  | ama+teo | lockstep | medium | 10 consecutive foot strikes of ama and teo within 2 frames | < 6 strikes in lockstep |
| 2:49.0-2:52.0 |  | ama+teo | unison | medium | ama and teo move limbs in unison (corr 0.93 over 3 s) | corr <= 0.9 (people never move as copies) |
| 2:49.1-2:51.4 |  | pip | stretched-stride | high | route / captured distance k = 1.265: every stride stretched 26% | k 1 +-0.1 |
| 2:49.3-2:51.6 |  | pip | stride-vs-leg | high | 17.4 cm steps at 0.41 m/s, leg 19 cm: 1.64x the Froude prediction (10.6 cm, 3.86 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 2:52.1-2:53.5 |  | macdonald | cadence-for-age | medium | 2.32 steps/s (139/min) for a adult | 1.4-2.2 steps/s for a adult (Perry & Burnfield 2010; Sutherland 1980) |
| 2:57.4-3:00.6 |  | nico | stretched-stride | medium | route / captured distance k = 0.891: every stride squeezed 11% | k 1 +-0.1 |
| 2:57.5-2:58.8 |  | teo | stride-vs-leg | medium | 11.7 cm steps at 0.3 m/s, leg 17.1 cm: 1.44x the Froude prediction (8.1 cm, 3.65 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 2:57.8-3:00.9 |  | nico | stride-vs-leg | high | 16.6 cm steps at 0.32 m/s, leg 20.5 cm: 1.71x the Froude prediction (9.7 cm, 3.33 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 2:58.0-3:05.0 |  | ama+pip | unison | medium | ama and pip move limbs in unison (corr 1 over 3 s) | corr <= 0.9 (people never move as copies) |
| 2:59.2-3:04.1 |  | ama+pip | lockstep | medium | 10 consecutive foot strikes of ama and pip within 2 frames | < 6 strikes in lockstep |
| 2:59.3-3:04.8 |  | pip | stride-vs-leg | high | 18.1 cm steps at 0.33 m/s, leg 19 cm: 1.96x the Froude prediction (9.3 cm, 3.52 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 3:00.9-3:04.9 |  | ama | stride-vs-leg | high | 21.3 cm steps at 0.37 m/s, leg 21.9 cm: 1.94x the Froude prediction (11 cm, 3.36 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 3:00.9-3:04.9 |  | ama | cadence-for-age | medium | 1.73 steps/s (104/min) for a child | 1.8-2.9 steps/s for a child (Perry & Burnfield 2010; Sutherland 1980) |
| 3:01.0-3:04.8 |  | pip | cadence-for-age | medium | 1.8 steps/s (108/min) for a child | 1.8-2.9 steps/s for a child (Perry & Burnfield 2010; Sutherland 1980) |
| 3:12.9-3:20.3 |  | pip | stride-vs-leg | high | 17.9 cm steps at 0.33 m/s, leg 19 cm: 1.91x the Froude prediction (9.4 cm, 3.55 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 3:16.0-3:21.3 |  | nico | stride-vs-leg | high | 17.1 cm steps at 0.35 m/s, leg 20.5 cm: 1.67x the Froude prediction (10.3 cm, 3.45 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 3:18.9-3:24.5 |  | ama | stride-vs-leg | high | 19.2 cm steps at 0.37 m/s, leg 21.9 cm: 1.73x the Froude prediction (11.1 cm, 3.38 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 3:19.6-3:20.6 |  | teo | stretched-stride | high | route / captured distance k = 0.614: every stride squeezed 39% | k 1 +-0.1 |
| 3:24.5-3:26.3 |  | macdonald | stretched-stride | high | route / captured distance k = 0.619: every stride squeezed 38% | k 1 +-0.1 |
| 3:26.8-3:28.3 |  | nico | stiff-knee | medium | right knee bends at most 33.2 deg in swing | >= 45 deg peak swing flexion (~60 deg, Kadaba 1990) |
| 3:26.9-3:28.3 |  | pip | stride-vs-leg | high | 26.3 cm steps at 0.53 m/s, leg 19 cm: 2.13x the Froude prediction (12.3 cm, 4.26 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 3:26.9-3:28.3 |  | pip | stiff-knee | medium | right knee bends at most 32.4 deg in swing | >= 45 deg peak swing flexion (~60 deg, Kadaba 1990) |
| 3:27.0-3:28.3 |  | teo | stiff-knee | high | left knee bends at most 7.3 deg in swing | >= 45 deg peak swing flexion (~60 deg, Kadaba 1990) |
| 3:27.0-3:28.3 |  | ama | stiff-knee | high | right knee bends at most 28.9 deg in swing | >= 45 deg peak swing flexion (~60 deg, Kadaba 1990) |

Not measured: Anticipation and follow-through quality are judged in 12 fps strips (only their symptoms are measured: crouch timing, turn rate, pops in motion-qa).

## foot-sliding: FAIL

foot-sliding: FAIL (189 critical, 924 high, 370 medium, 396 low); worst macdonald foot-slide 0:00.0-0:02.7: left foot drifts 5.2 cm from where it planted, in one stance of 2.75 s (peak 1 cm/frame)

Numbers: `{"macdonald":{"Left":{"stances":87,"slidingStances":56,"worstStepCm":102.6,"worstFrameCm":26.2,"worstFrameAt":167.67,"skatingPct":5.7},"Right":{"stances":87,"slidingStances":52,"worstStepCm":63.2,"worstFrameCm":14.3,"worstFrameAt":19.75,"skatingPct":4.7}},"ama":{"Left":{"stances":111,"slidingStances":92,"worstStepCm":71.5,"worstFrameCm":5,"worstFrameAt":208.08,"skatingPct":20.6},"Right":{"stances":132,"slidingStances":99,"worstStepCm":69.9,"worstFrameCm":3.8,"worstFrameAt":6.46,"skatingPct":9.3}},"pip":{"Left":{"stances":111,"slidingStances":99,"worstStepCm":72.1,"worstFrameCm":3.6,"worstFrameAt":208.29,"skatingPct":18.3},"Right":{"stances":123,"slidingStances":98,"worstStepCm":73.2,"worstFrameCm":4.4,"worstFrameAt":208.13,"skatingPct":9.1}},"teo":{"Left":{"stances":143,"slidingStances":125,"worstStepCm":74.7,"worstFrameCm":3.6,"worstFrameAt":208.29,"skatingPct":15.8},"Right":{"stances":156,"slidingStances":127,"worstStepCm":71.3,"worstFrameCm":3.6,"worstFrameAt":208.29,"skatingPct":10.3}},"nico":{"Left":{"stances":105,"slidingStances":84,"worstStepCm":69.5,"worstFrameCm":4.9,"worstFrameAt":207.75,"skatingPct":17.2},"Right":{"stances":133,"slidingStances":89,"worstStepCm":73.6,"worstFrameCm":3.6,"worstFrameAt":208.29,"skatingPct":8.5}}}`

| When | Shot | Who | Issue | Severity | Measured | Threshold |
|---|---|---|---|---|---|---|
| 0:00.0-0:02.7 |  | macdonald | foot-slide | critical | left foot drifts 5.2 cm from where it planted, in one stance of 2.75 s (peak 1 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:00.0-0:02.2 |  | ama | foot-slide | critical | left foot drifts 9.3 cm from where it planted, in one stance of 2.21 s (peak 3.1 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:00.0-0:09.2 |  | teo | foot-slide | critical | left foot drifts 6.6 cm from where it planted, in one stance of 9.25 s (peak 2.4 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:00.0-0:01.8 |  | teo | foot-slide | critical | right foot drifts 6.4 cm from where it planted, in one stance of 1.79 s (peak 1.6 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:00.0-0:03.0 |  | nico | foot-slide | critical | left foot drifts 5.6 cm from where it planted, in one stance of 3.04 s (peak 2.5 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:00.0-0:06.3 |  | nico | foot-slide | critical | right foot drifts 6.8 cm from where it planted, in one stance of 6.33 s (peak 2.3 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:00.0-0:02.6 |  | macdonald | foot-slide | high | right foot drifts 2.5 cm from where it planted, in one stance of 2.67 s (peak 1.7 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:00.0-0:02.6 |  | macdonald | foot-spin | high | right foot turns 20.8 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:00.0-0:02.2 |  | ama | foot-spin | high | left foot turns 24.1 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:00.0-0:00.6 |  | pip | foot-slide | high | left foot drifts 1.7 cm from where it planted, in one stance of 0.63 s (peak 0.9 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:00.0-0:00.6 |  | pip | foot-spin | high | left foot turns 23.4 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:00.0-0:09.2 |  | teo | foot-spin | high | left foot turns 122.5 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:00.0-0:03.0 |  | nico | foot-spin | high | left foot turns 22.5 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:00.0-0:06.3 |  | nico | foot-spin | high | right foot turns 52.4 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:00.0-0:02.7 |  | macdonald | foot-spin | medium | left foot turns 14.5 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:00.0-3:28.3 |  | macdonald | skating-ratio | medium | left foot: 5.7% of planted frames slide > 0.5 cm/frame | <= 2% of planted frames |
| 0:00.0-3:28.3 |  | macdonald | skating-ratio | medium | right foot: 4.7% of planted frames slide > 0.5 cm/frame | <= 2% of planted frames |
| 0:00.0-3:28.3 |  | ama | skating-ratio | medium | left foot: 20.6% of planted frames slide > 0.5 cm/frame | <= 2% of planted frames |
| 0:00.0-3:28.3 |  | ama | skating-ratio | medium | right foot: 9.3% of planted frames slide > 0.5 cm/frame | <= 2% of planted frames |
| 0:00.0-3:28.3 |  | pip | skating-ratio | medium | left foot: 18.3% of planted frames slide > 0.5 cm/frame | <= 2% of planted frames |
| 0:00.0-3:28.3 |  | pip | skating-ratio | medium | right foot: 9.1% of planted frames slide > 0.5 cm/frame | <= 2% of planted frames |
| 0:00.0-3:28.3 |  | teo | skating-ratio | medium | left foot: 15.8% of planted frames slide > 0.5 cm/frame | <= 2% of planted frames |
| 0:00.0-0:01.8 |  | teo | foot-spin | medium | right foot turns 15.4 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:00.0-3:28.3 |  | teo | skating-ratio | medium | right foot: 10.3% of planted frames slide > 0.5 cm/frame | <= 2% of planted frames |
| 0:00.0-3:28.3 |  | nico | skating-ratio | medium | left foot: 17.2% of planted frames slide > 0.5 cm/frame | <= 2% of planted frames |
| 0:00.0-3:28.3 |  | nico | skating-ratio | medium | right foot: 8.5% of planted frames slide > 0.5 cm/frame | <= 2% of planted frames |
| 0:00.6-0:04.2 |  | pip | foot-slide | critical | right foot drifts 7.7 cm from where it planted, in one stance of 3.63 s (peak 1.2 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:00.6-0:04.2 |  | pip | foot-spin | high | right foot turns 53.4 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:00.7-0:06.7 |  | pip | foot-slide | critical | left foot drifts 9.2 cm from where it planted, in one stance of 6.04 s (peak 2.6 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:00.7-0:06.7 |  | pip | foot-spin | high | left foot turns 88.9 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:01.3-0:02.5 |  | ama | foot-spin | high | right foot turns 20.2 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:01.9-0:03.3 |  | teo | foot-slide | high | right foot drifts 2.6 cm from where it planted, in one stance of 1.46 s (peak 1.1 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:01.9-0:03.3 |  | teo | foot-spin | medium | right foot turns 15.9 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:02.4-0:05.3 |  | ama | foot-slide | critical | left foot drifts 9.4 cm from where it planted, in one stance of 2.92 s (peak 3.9 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:02.4-0:05.3 |  | ama | foot-spin | high | left foot turns 27.4 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:02.7-0:04.9 |  | ama | foot-spin | high | right foot turns 33.5 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:02.7-0:04.9 |  | ama | foot-slide | high | right foot drifts 4.7 cm from where it planted, in one stance of 2.29 s (peak 2.5 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:02.7-0:02.9 |  | macdonald | skims-floor | low | right foot travels at 1.15 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:02.8-0:03.2 |  | macdonald | foot-slide | high | left foot drifts 2.1 cm from where it planted, in one stance of 0.38 s (peak 1.3 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:02.9-0:03.8 |  | macdonald | foot-slide | critical | right foot drifts 5.2 cm from where it planted, in one stance of 0.92 s (peak 1.3 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:03.1-0:05.6 |  | nico | foot-slide | critical | left foot drifts 9.7 cm from where it planted, in one stance of 2.54 s (peak 3.4 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:03.1-0:05.6 |  | nico | foot-spin | high | left foot turns 56.3 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:03.5-0:09.5 |  | teo | foot-slide | critical | right foot drifts 6.5 cm from where it planted, in one stance of 1.54 s (peak 1 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:03.5-0:04.4 |  | macdonald | foot-slide | high | left foot drifts 1.5 cm from where it planted, in one stance of 0.92 s (peak 1.7 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:03.5-0:09.5 |  | teo | foot-spin | high | right foot turns 58 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:04.3-0:04.5 |  | pip | foot-spin | high | right foot turns 24.5 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:04.5-0:04.8 |  | macdonald | skims-floor | low | left foot travels at 1.14 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:04.6-0:06.1 |  | pip | foot-slide | high | right foot drifts 1.9 cm from where it planted, in one stance of 1.54 s (peak 1.3 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:04.8-0:05.4 |  | macdonald | foot-slide | critical | left foot drifts 5.5 cm from where it planted, in one stance of 0.63 s (peak 1.5 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:05.0-0:05.1 |  | macdonald | foot-slide | high | right foot drifts 3.5 cm from where it planted, in one stance of 0.17 s (peak 2 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:05.0-0:05.6 |  | ama | foot-slide | medium | right foot drifts 1.2 cm from where it planted, in one stance of 0.58 s (peak 0.8 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:05.3-0:05.5 |  | ama | skims-floor | low | left foot travels at 0.94 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:05.5-0:06.0 |  | ama | foot-slide | high | left foot drifts 2.5 cm from where it planted, in one stance of 0.5 s (peak 1.9 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:05.6-0:05.9 |  | ama | skims-floor | low | right foot travels at 1.1 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:06.0-0:06.7 |  | ama | foot-slide | critical | right foot drifts 7.1 cm from where it planted, in one stance of 0.79 s (peak 3.8 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:06.0-0:06.2 |  | nico | skims-floor | low | left foot travels at 0.91 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:06.3-0:06.7 |  | nico | foot-slide | medium | left foot drifts 1.2 cm from where it planted, in one stance of 0.46 s (peak 0.8 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:06.3-0:06.7 |  | nico | foot-spin | medium | left foot turns 14.5 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:06.3-0:06.6 |  | nico | skims-floor | low | right foot travels at 0.98 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:06.4-0:07.2 |  | ama | foot-slide | high | left foot drifts 3.7 cm from where it planted, in one stance of 0.83 s (peak 2 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:06.4-0:07.2 |  | ama | foot-spin | high | left foot turns 30.1 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:06.5-0:07.3 |  | pip | foot-slide | high | right foot drifts 2.3 cm from where it planted, in one stance of 0.79 s (peak 1.4 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:06.8-0:07.1 |  | pip | skims-floor | low | left foot travels at 0.81 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:07.0-0:07.7 |  | ama | foot-slide | critical | right foot drifts 7.2 cm from where it planted, in one stance of 0.79 s (peak 2 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:07.1-0:07.8 |  | pip | foot-slide | high | left foot drifts 2.9 cm from where it planted, in one stance of 0.75 s (peak 1.3 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:07.1-0:07.9 |  | nico | foot-slide | high | left foot drifts 2.7 cm from where it planted, in one stance of 0.79 s (peak 2.3 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:07.1-0:07.8 |  | pip | foot-spin | medium | left foot turns 14 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:07.3-0:07.7 |  | pip | skims-floor | low | right foot travels at 0.84 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:07.4-0:07.8 |  | macdonald | foot-slide | high | left foot drifts 1.9 cm from where it planted, in one stance of 0.38 s (peak 1.3 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:07.5-0:08.2 |  | macdonald | foot-slide | high | right foot drifts 4.2 cm from where it planted, in one stance of 0.75 s (peak 1.4 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:07.5-0:08.3 |  | ama | foot-slide | high | left foot drifts 4.4 cm from where it planted, in one stance of 0.75 s (peak 2.2 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:07.5-0:08.3 |  | ama | foot-spin | medium | left foot turns 10.5 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:07.7-0:08.4 |  | nico | foot-slide | critical | right foot drifts 8.4 cm from where it planted, in one stance of 0.75 s (peak 2 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:07.7-0:08.6 |  | pip | foot-slide | high | right foot drifts 2 cm from where it planted, in one stance of 0.92 s (peak 2.2 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:07.7-0:08.6 |  | pip | foot-spin | medium | right foot turns 12.1 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:07.9-0:08.2 |  | pip | skims-floor | low | left foot travels at 0.85 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:07.9-0:08.2 |  | nico | skims-floor | low | left foot travels at 0.68 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:08.1-0:09.0 |  | macdonald | foot-slide | critical | left foot drifts 13.2 cm from where it planted, in one stance of 0.96 s (peak 3.9 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:08.2-0:09.0 |  | nico | foot-slide | high | left foot drifts 2.6 cm from where it planted, in one stance of 0.79 s (peak 2.1 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:08.2-0:09.0 |  | nico | foot-spin | medium | left foot turns 13.1 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:08.3-0:09.2 |  | pip | foot-slide | high | left foot drifts 3.1 cm from where it planted, in one stance of 1 s (peak 1.5 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:08.3-0:09.2 |  | pip | foot-spin | medium | left foot turns 11.5 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:08.3-0:08.8 |  | ama | foot-slide | high | right foot drifts 4.2 cm from where it planted, in one stance of 0.58 s (peak 1.5 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:08.3-0:08.5 |  | ama | skims-floor | low | left foot travels at 0.97 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:08.6-0:09.0 |  | pip | skims-floor | low | right foot travels at 0.81 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:08.7-0:09.4 |  | ama | foot-slide | high | left foot drifts 3.1 cm from where it planted, in one stance of 0.75 s (peak 2.2 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:08.9-0:09.2 |  | ama | skims-floor | low | right foot travels at 1.15 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:09.0-0:09.8 |  | pip | foot-slide | high | right foot drifts 2.2 cm from where it planted, in one stance of 0.79 s (peak 1.4 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:09.2-0:09.9 |  | ama | foot-slide | high | right foot drifts 2.9 cm from where it planted, in one stance of 0.75 s (peak 1.4 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:09.3-0:09.6 |  | pip | skims-floor | low | left foot travels at 0.82 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:09.3-0:09.5 |  | nico | foot-slide | critical | right foot drifts 6.4 cm from where it planted, in one stance of 0.25 s (peak 2.5 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:09.4-0:10.1 |  | nico | foot-slide | high | left foot drifts 4.1 cm from where it planted, in one stance of 0.75 s (peak 1.9 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:09.4-0:10.1 |  | nico | foot-spin | medium | left foot turns 11.5 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:09.4-0:09.8 |  | teo | foot-slide | high | left foot drifts 3 cm from where it planted, in one stance of 0.46 s (peak 2 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:09.4-0:09.7 |  | ama | skims-floor | low | left foot travels at 1.17 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:09.5-0:09.6 |  | macdonald | foot-slip | medium | left foot jumps 2.2 cm in one frame while planted | <= 1.2 cm per 24-fps frame |
| 0:09.5-0:09.9 |  | nico | skims-floor | low | right foot travels at 1.13 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:09.6-0:10.5 |  | pip | foot-slide | high | left foot drifts 2.8 cm from where it planted, in one stance of 0.88 s (peak 2.8 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:09.6-0:10.5 |  | pip | foot-spin | medium | left foot turns 13.8 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:09.7-0:09.9 |  | macdonald | foot-slide | critical | left foot drifts 9.2 cm from where it planted, in one stance of 0.21 s (peak 9.6 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:09.8-0:10.5 |  | ama | foot-slide | high | left foot drifts 3.7 cm from where it planted, in one stance of 0.75 s (peak 1.9 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:09.8-0:10.1 |  | teo | foot-slide | medium | right foot drifts 1.4 cm from where it planted, in one stance of 0.42 s (peak 1 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:09.8-0:10.0 |  | pip | skims-floor | low | right foot travels at 0.83 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:09.9-0:10.6 |  | nico | foot-slide | high | right foot drifts 3.3 cm from where it planted, in one stance of 0.75 s (peak 1.4 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:10.0-0:10.3 |  | ama | skims-floor | low | right foot travels at 1.16 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:10.0-0:11.6 |  | macdonald | foot-slide | critical | left foot drifts 57.8 cm from where it planted, in one stance of 1.67 s (peak 12.2 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:10.0-0:11.6 |  | macdonald | foot-spin | high | left foot turns 20.6 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:10.0-0:10.5 |  | teo | foot-slide | high | left foot drifts 2.7 cm from where it planted, in one stance of 0.46 s (peak 1.9 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:10.0-0:10.4 |  | macdonald | skims-floor | low | right foot travels at 0.82 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:10.1-0:10.4 |  | nico | skims-floor | low | left foot travels at 1.06 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:10.2-0:11.1 |  | pip | foot-slide | critical | right foot drifts 6.3 cm from where it planted, in one stance of 0.96 s (peak 2.2 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:10.3-0:11.0 |  | ama | foot-slide | critical | right foot drifts 6.4 cm from where it planted, in one stance of 0.75 s (peak 1.8 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:10.3-0:11.0 |  | ama | foot-spin | medium | right foot turns 14.3 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:10.4-0:10.8 |  | teo | foot-slide | medium | right foot drifts 1.2 cm from where it planted, in one stance of 0.42 s (peak 0.7 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:10.5-0:11.2 |  | macdonald | foot-slide | critical | right foot drifts 27.7 cm from where it planted, in one stance of 0.75 s (peak 14 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:10.5-0:11.2 |  | macdonald | foot-spin | high | right foot turns 70.9 deg flat on the floor | a flat planted foot turns <= 10 deg (pivots happen on the ball, heel up) |
| 0:10.5-0:11.2 |  | nico | foot-slide | high | left foot drifts 3 cm from where it planted, in one stance of 0.75 s (peak 1.5 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:10.5-0:10.8 |  | ama | skims-floor | low | left foot travels at 1.06 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:10.5-0:10.7 |  | pip | skims-floor | low | left foot travels at 0.97 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| 0:10.7-0:11.0 |  | nico | skims-floor | low | right foot travels at 1.09 m/s within 2 cm of the floor (no lift) | a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992) |
| ... 1759 more in report.json | | | | | | |

Not measured: Feet hidden under a robe still count (the slide is in the skeleton); whether it is visible is the strip review.

## clipping: FAIL

clipping: FAIL (0 critical, 243 high, 1 medium, 178 low); worst film clipping-gate 0:00.0-0:00.0: clipping gate FAIL: 241 visible clipping fault(s) that no contact declares (102 high, 77 medium, 62 low), in 387 time ranges

Numbers: `{"gate":{"status":"FAIL","at":"2026-12-18T21:18:35.600Z","counts":{"faults":373,"visibleFaults":241,"confirmedFaults":241,"findings":680,"visible":387,"confirmed":387,"waived":0,"hidden":293,"hiddenBehindEdge":6,"declaredContacts":2},"frames":5000,"fps":24,"tauCm":{"self":1.5,"handHand":2.5,"body":1.5,"prop":1.5,"set":1.5,"ground":2,"layer":1.5},"partial":null},"waivers":0,"belowFloorCm":{"macdonald.Left":3.9,"macdonald.Right":0,"ama.Left":0,"ama.Right":0,"pip.Left":0,"pip.Right":0,"teo.Left":0,"teo.Right":0,"nico.Left":0,"nico.Right":0}}`

| When | Shot | Who | Issue | Severity | Measured | Threshold |
|---|---|---|---|---|---|---|
| 0:00.0-0:00.0 |  | film | clipping-gate | high | clipping gate FAIL: 241 visible clipping fault(s) that no contact declares (102 high, 77 medium, 62 low), in 387 time ranges | gate PASS: zero confirmed clipping |
| 0:00.0-0:07.6 | 2 | ama+set | clip:cs | high | head / farm62_busDoor @(0.8,0.9,6.9) 17.1 cm VISIBLE (s1:cs:ama~set:farm62_busDoor@2.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:00.0-0:05.8 | 2 | patch+set | clip:cs | high | torso / farm62 @(3.3,0.3,4.6) 5.5 cm VISIBLE (s1:cs:patch~set:farm62@0.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:00.0-0:03.0 | 2 | nico | clip:self | high | right hand / head 4.7 cm VISIBLE (s1:self:nico~nico@1.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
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
| 0:04.8-0:05.4 | 1 | macdonald | below-floor | high | left foot 3.9 cm below the floor | <= 1.5 cm (gate floors 2 cm) |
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
| 0:09.4-0:09.4 | 3 | macdonald | below-floor | medium | left foot 2.3 cm below the floor | <= 1.5 cm (gate floors 2 cm) |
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
| ... 302 more in report.json | | | | | | |

Not measured: Mesh-against-mesh interpenetration is measured by the clipping gate only (not re-measured here).

## attachment: FAIL

attachment: FAIL (0 critical, 1 high, 2 medium, 0 low); worst ball floating-object 2:42.9-2:43.3: ball rests 16.1 cm above the surface below it, not held

Numbers: `{"tuft":{"heldFrames":0,"worstGripCm":0,"worstGripAt":null,"floatCmMax":0,"holds":[]},"ball":{"heldFrames":65,"worstGripCm":1.2,"worstGripAt":162.08,"floatCmMax":16.1,"holds":[{"who":"pip","hand":"both","t":[159.46,162.08],"lagFrames":0,"lagCorr":1,"slipCm":0}]}}`

| When | Shot | Who | Issue | Severity | Measured | Threshold |
|---|---|---|---|---|---|---|
| 2:42.9-2:43.0 | 38 | ball | release-snap | medium | ball moves 25.6 cm in the 2 frames after pip lets go | <= 1 cm (it is already resting when released) |
| 2:42.9-2:43.3 | 38 | ball | floating-object | high | ball rests 16.1 cm above the surface below it, not held | <= 1.5 cm above its support when put down |
| 2:43.4-2:46.8 | 39 | ball | sunk-object | medium | ball bottom 7.1 cm below the surface it rests on | <= 1.5 cm |

Not measured: Finger closure round a held object (no finger contact model): close stills.

## gaze: FAIL

gaze: FAIL (4 critical, 77 high, 112 medium, 0 low); worst teo head-snap 1:21.3-1:21.6: head turns at 2614 deg/s

Numbers: `{"macdonald":{"targetFrames":1231,"hitRate":0.7,"headHitRate":0.56,"gazeFrom":"eyes","tolDeg":12,"medianErrDeg":6.5,"switches":20,"latencyMedianS":1,"eyeTargetCorr":0.82,"headSpeedMax":1861.8},"ama":{"targetFrames":1307,"hitRate":0.66,"headHitRate":0.42,"gazeFrom":"eyes","tolDeg":12,"medianErrDeg":9.5,"switches":23,"latencyMedianS":1.13,"eyeTargetCorr":0.84,"headSpeedMax":445.8},"pip":{"targetFrames":1064,"hitRate":0.64,"headHitRate":0.51,"gazeFrom":"eyes","tolDeg":12,"medianErrDeg":7.4,"switches":21,"latencyMedianS":1.25,"eyeTargetCorr":0.48,"headSpeedMax":994.2},"teo":{"targetFrames":1541,"hitRate":0.68,"headHitRate":0.59,"gazeFrom":"eyes","tolDeg":12,"medianErrDeg":7.7,"switches":27,"latencyMedianS":1.79,"eyeTargetCorr":0.84,"headSpeedMax":2613.6},"nico":{"targetFrames":1123,"hitRate":0.7,"headHitRate":0.49,"gazeFrom":"eyes","tolDeg":12,"medianErrDeg":6.9,"switches":22,"latencyMedianS":1.38,"eyeTargetCorr":0.74,"headSpeedMax":390.4}}`

| When | Shot | Who | Issue | Severity | Measured | Threshold |
|---|---|---|---|---|---|---|
| 0:00.0-3:28.3 |  | macdonald | gaze-hit-rate | medium | eyes on the declared target in 70% of settled frames (head within 20 deg: 56%) | >= 80% within 12 deg (eyes) |
| 0:00.0-3:28.3 |  | ama | gaze-hit-rate | medium | eyes on the declared target in 66% of settled frames (head within 20 deg: 42%) | >= 80% within 12 deg (eyes) |
| 0:00.0-3:28.3 |  | pip | gaze-hit-rate | medium | eyes on the declared target in 64% of settled frames (head within 20 deg: 51%) | >= 80% within 12 deg (eyes) |
| 0:00.0-0:04.2 | 1 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:00.0-3:28.3 |  | teo | gaze-hit-rate | medium | eyes on the declared target in 68% of settled frames (head within 20 deg: 59%) | >= 80% within 12 deg (eyes) |
| 0:00.0-3:28.3 |  | nico | gaze-hit-rate | medium | eyes on the declared target in 70% of settled frames (head within 20 deg: 49%) | >= 80% within 12 deg (eyes) |
| 0:00.3-0:13.0 | 1 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:00.7-0:02.6 | 1 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:02.7-0:04.6 | 1 | nico | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:03.4-0:08.5 | 1 | macdonald | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:04.2-0:06.0 | 1 | teo | gaze-latency | high | takes 1.79 s to look at the new target | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:04.2-0:05.5 | 1 | pip | gaze-latency | medium | takes 1.29 s to look at the new target | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:04.2-0:05.6 | 1 | nico | gaze-latency | medium | takes 1.38 s to look at the new target | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:04.8-0:07.2 | 1 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:05.2-0:26.8 | 1 | nico | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:06.7-0:11.0 | 2 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:08.4-0:09.7 | 2 | macdonald | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:08.8-0:14.9 | 2 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:09.4-0:09.4 | 3 | nico | head-snap | high | head turns at 302 deg/s | <= 300 deg/s |
| 0:10.5-0:10.5 | 3 | macdonald | head-snap | high | head turns at 335 deg/s | <= 300 deg/s |
| 0:12.6-0:17.8 | 4 | macdonald | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:13.7-0:38.3 | 4 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:14.0-0:18.9 | 4 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:15.5-0:35.3 | 4 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:17.4-0:20.4 | 4 | macdonald | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:17.5-0:18.7 | 4 | teo | gaze-latency | medium | takes 1.21 s to look at the new target | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:17.5-0:18.5 | 4 | ama | gaze-latency | medium | takes 1.04 s to look at the new target | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:18.3-0:23.0 | 4 | macdonald | gaze-off-target | high | looks 68.2 deg away from the target (eyes) | <= 12 deg once settled (0.8 s) |
| 0:21.1-0:22.3 | 5 | ama | gaze-off-target | medium | looks 30.9 deg away from the target (eyes) | <= 12 deg once settled (0.8 s) |
| 0:22.6-0:25.6 | 5 | ama | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:23.1-0:25.8 | 5 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:24.2-0:24.2 | 5 | ama | head-snap | high | head turns at 446 deg/s | <= 300 deg/s |
| 0:24.4-0:25.8 | 5 | ama | gaze-off-target | medium | looks 43.4 deg away from the target (eyes) | <= 12 deg once settled (0.8 s) |
| 0:26.9-0:28.5 | 6 | nico | gaze-off-target | high | looks 47.7 deg away from the target (eyes) | <= 12 deg once settled (0.8 s) |
| 0:28.5-0:29.6 | 6 | ama | gaze-latency | medium | takes 1.13 s to look at the new target | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:29.5-0:35.3 | 6 | macdonald | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:30.7-0:34.3 | 6 | nico | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:33.6-0:34.5 | 7 | pip | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:33.6-0:34.5 | 7 | teo | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:33.6-0:34.5 | 7 | nico | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:33.6-0:34.9 | 7 | ama | gaze-latency | medium | takes 1.29 s to look at the new target | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:34.5-0:34.5 | 7 | pip | head-snap | high | head turns at 379 deg/s | <= 300 deg/s |
| 0:34.5-0:40.6 | 7 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:35.4-0:38.4 | 7 | nico | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:36.1-1:06.6 | 7 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:37.8-0:42.4 | 7 | macdonald | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:39.2-0:40.7 | 8 | nico | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:39.4-0:41.9 | 8 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:41.4-0:45.8 | 8 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:43.2-0:45.0 | 9 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:45.5-0:48.1 | 10 | macdonald | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:45.9-0:46.7 | 10 | macdonald | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:49.4-0:50.8 | 11 | ama | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:50.4-0:51.7 | 11 | nico | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:53.8-1:05.4 | 11 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:54.8-1:01.8 | 12 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:55.0-0:58.0 | 12 | macdonald | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:55.5-0:56.5 | 12 | macdonald | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:59.6-1:05.2 | 13 | nico | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:00.5-1:02.0 | 13 | macdonald | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:04.6-1:06.3 | 14 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:06.3-1:14.1 | 14 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:07.3-1:08.3 | 14 | ama | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:08.5-1:31.0 | 15 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:08.5-1:09.4 | 15 | nico | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:11.9-1:13.7 | 16 | macdonald | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:12.1-1:16.6 | 16 | nico | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:12.2-1:15.1 | 16 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:13.7-1:15.6 | 16 | teo | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:14.5-1:15.5 | 17 | teo | gaze-off-target | high | looks 88.4 deg away from the target (eyes) | <= 12 deg once settled (0.8 s) |
| 1:15.2-1:17.7 | 17 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:15.5-1:16.2 | 17 | pip | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:15.5-1:16.1 | 17 | teo | head-snap | high | head turns at 551 deg/s | <= 300 deg/s |
| 1:16.1-1:17.0 | 17 | nico | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:16.2-1:17.8 | 17 | teo | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:17.8-1:18.3 | 17 | teo | head-snap | high | head turns at 424 deg/s | <= 300 deg/s |
| 1:18.4-1:19.8 | 18 | teo | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:18.4-1:23.5 | 18 | nico | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:18.5-1:19.8 | 18 | macdonald | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:19.4-1:27.0 | 18 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:19.8-1:19.9 | 18 | teo | head-snap | high | head turns at 345 deg/s | <= 300 deg/s |
| 1:19.8-1:25.7 | 18 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:21.3-1:21.6 | 18 | teo | head-snap | critical | head turns at 2614 deg/s | <= 300 deg/s |
| 1:21.4-1:24.4 | 18 | teo | gaze-latency | high | takes 2.96 s to look at the new target | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:22.3-1:23.4 | 19 | teo | gaze-off-target | high | looks 64.8 deg away from the target (eyes) | <= 12 deg once settled (0.8 s) |
| 1:22.9-1:29.8 | 19 | macdonald | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:23.4-1:24.3 | 19 | pip | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:23.4-1:26.4 | 19 | ama | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:23.4-1:24.7 | 19 | nico | gaze-latency | medium | takes 1.29 s to look at the new target | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:24.0-1:24.6 | 19 | macdonald | head-snap | critical | head turns at 1862 deg/s | <= 300 deg/s |
| 1:24.1-1:24.1 | 19 | pip | head-snap | high | head turns at 379 deg/s | <= 300 deg/s |
| 1:24.1-1:27.1 | 19 | nico | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:24.7-1:24.7 | 19 | teo | head-snap | high | head turns at 535 deg/s | <= 300 deg/s |
| 1:27.7-1:32.2 | 20 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:28.0-1:34.0 | 20 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:28.8-1:39.2 | 20 | nico | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:30.7-1:34.5 | 21 | macdonald | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:31.7-1:32.4 | 21 | teo | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:36.0-1:36.8 | 22 | teo | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:37.3-1:39.3 | 22 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:38.8-1:40.9 | 22 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:41.6-1:44.3 | 23 | nico | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:43.5-1:44.8 | 23 | pip | gaze-latency | medium | takes 1.25 s to look at the new target | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:44.2-2:02.5 | 23 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:46.9-1:48.2 | 24 | ama | gaze-latency | medium | takes 1.29 s to look at the new target | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:47.7-1:52.3 | 24 | pip | gaze-off-target | high | looks 77.6 deg away from the target (eyes) | <= 12 deg once settled (0.8 s) |
| 1:48.4-1:59.2 | 24 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:49.2-1:51.5 | 24 | nico | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:49.3-1:55.0 | 24 | teo | gaze-off-target | high | looks 62.2 deg away from the target (eyes) | <= 12 deg once settled (0.8 s) |
| 1:52.5-2:05.9 | 25 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:52.6-1:55.4 | 25 | ama | gaze-off-target | high | looks 67.6 deg away from the target (eyes) | <= 12 deg once settled (0.8 s) |
| 1:54.5-1:57.3 | 25 | nico | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:54.7-1:56.4 | 25 | macdonald | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:57.4-2:00.3 | 26 | macdonald | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:59.1-2:01.2 | 26 | nico | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 2:03.1-2:05.8 | 27 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 2:03.5-2:05.0 | 27 | nico | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 2:08.3-2:09.5 | 29 | teo | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 2:08.8-2:09.8 | 29 | nico | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 2:09.9-2:29.0 | 29 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| ... 73 more in report.json | | | | | | |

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

contact: FAIL (0 critical, 3 high, 1 medium, 0 low); worst pip contact-hover 2:38.5-2:38.8: left palm 10.1 cm above the ball during a declared touch

Numbers: `{"macdonald":{"touchFrames":0,"hoverCmMax":0,"insideCmMax":0},"ama":{"touchFrames":0,"hoverCmMax":0,"insideCmMax":0},"pip":{"touchFrames":134,"hoverCmMax":97.1,"insideCmMax":7.3},"teo":{"touchFrames":0,"hoverCmMax":0,"insideCmMax":0},"nico":{"touchFrames":0,"hoverCmMax":0,"insideCmMax":0},"declaredTouchFrames":134}`

| When | Shot | Who | Issue | Severity | Measured | Threshold |
|---|---|---|---|---|---|---|
| 2:38.5-2:38.8 | 37 | pip | contact-hover | high | left palm 10.1 cm above the ball during a declared touch | palm surface within 1.5 cm of the touched surface (high >= 3) |
| 2:38.9-2:39.0 | 37 | pip | contact-inside | medium | left palm ~1.9 cm inside the ball (suspected; see the clipping gate) | <= 1.5 cm in |
| 2:42.5-2:43.9 | 38 | pip | contact-hover | high | right palm 97.1 cm above the ball during a declared touch | palm surface within 1.5 cm of the touched surface (high >= 3) |
| 2:42.9-2:43.2 | 38 | pip | contact-inside | high | right palm ~7.3 cm inside the ball (suspected; see the clipping gate) | <= 1.5 cm in |

Not measured: Finger placement on the surface (only the palm point is measured). Touches of a person's own body (hand on heart) are not classified here; the clipping gate reports hands inside clothes.
