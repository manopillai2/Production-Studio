# V1 validation: episode 63: FAIL

**MANDATORY** for this film (projects/ep63-baa-baa-black-sheep/v1-validation.json). Made 2026-12-18T19:34:47.752Z in 118 s: 4311 frames at 24 fps, 0:00.0-2:59.6, page runtime (window.__sceneEngine.glow) (page). Counts: 2 critical, 56 high, 118 medium, 119 low.

Thresholds and their sources: tools/checks/v1-validation/README.md. Numbers never replace the watched strips (CLAUDE.md rule 13).

| Area | Status | Critical | High | Medium | Low |
|---|---|---|---|---|---|
| movement | WARN | 0 | 0 | 23 | 0 |
| foot-sliding | FAIL | 1 | 3 | 12 | 0 |
| clipping | WARN | 0 | 0 | 1 | 119 |
| attachment | FAIL | 1 | 4 | 13 | 0 |
| gaze | FAIL | 0 | 18 | 55 | 0 |
| animals | NOT-MEASURED | 0 | 0 | 0 | 0 |
| faces | WARN | 0 | 0 | 2 | 0 |
| contact | FAIL | 0 | 31 | 12 | 0 |

## movement: WARN

movement: WARN (0 critical, 0 high, 23 medium, 0 low); worst teo stretched-stride 0:00.8-0:08.2: route / captured distance k = 1.156: every stride stretched 16%

Numbers: `{"teo":{"age":"toddler","leg":0.17,"walks":[{"t":[1.21,8.63],"v":0.38,"cadence":3.2,"stepCm":11.8,"predStepCm":9.4,"stepRatio":1.26,"froude":0.09,"pelvisYaw":43.5,"pelvisList":9.4,"bobLeg":0.04,"sway":6,"transfer":0.83,"swingKneeL":115.1,"swingKneeR":126.7},{"t":[21.04,30.17],"v":0.38,"cadence":3.15,"stepCm":12.1,"predStepCm":9.5,"stepRatio":1.28,"froude":0.09,"pelvisYaw":23.7,"pelvisList":9.3,"bobLeg":0.19,"sway":7.3,"transfer":0.83,"swingKneeL":108.1,"swingKneeR":103.2},{"t":[43.79,47.79],"v":0.38,"cadence":3.13,"stepCm":12.1,"predStepCm":9.4,"stepRatio":1.29,"froude":0.09,"pelvisYaw":23.7,"pelvisList":10.1,"bobLeg":0.18,"sway":6.2,"transfer":0.82,"swingKneeL":103.3,"swingKneeR":102},{"t":[51.96,56.83],"v":0.37,"cadence":3.16,"stepCm":11.6,"predStepCm":9.2,"stepRatio":1.26,"froude":0.08,"pelvisYaw":23.9,"pelvisList":9.3,"bobLeg":0.04,"sway":6.6,"transfer":0.81,"swingKneeL":109.7,"swingKneeR":124.5},{"t":[62.67,63.63],"v":0.29,"cadence":3.2,"stepCm":9.1,"predStepCm":8,"stepRatio":1.13,"froude":0.05,"swingKneeL":111.2,"swingKneeR":99.6},{"t":[63.79,65],"v":0.29,"cadence":3.2,"stepCm":9.2,"predStepCm":8.1,"stepRatio":1.14,"froude":0.05,"swingKneeL":121.4,"swingKneeR":115.3},{"t":[75.71,87.58],"v":0.39,"cadence":3.21,"stepCm":12.3,"predStepCm":9.6,"stepRatio":1.27,"froude":0.09,"pelvisYaw":23.8,"pelvisList":9.8,"bobLeg":0.04,"sway":8.5,"transfer":0.82,"swingKneeL":102.1,"swingKneeR":101.9},{"t":[114.33,126.79],"v":0.39,"cadence":3.19,"stepCm":12.2,"predStepCm":9.6,"stepRatio":1.27,"froude":0.09,"pelvisYaw":24,"pelvisList":9.8,"bobLeg":0.04,"sway":6.8,"transfer":0.8,"swingKneeL":109.8,"swingKneeR":129.1},{"t":[134.92,152.67],"v":0.39,"cadence":3.18,"stepCm":12.3,"predStepCm":9.6,"stepRatio":1.28,"froude":0.09,"pelvisYaw":24.2,"pelvisList":9.8,"bobLeg":0.2,"sway":7.8,"transfer":0.82,"swingKneeL":135.8,"swingKneeR":106.3},{"t":[154.54,156.54],"v":0.34,"cadence":3.13,"stepCm":10.9,"predStepCm":8.8,"stepRatio":1.23,"froude":0.07,"pelvisYaw":23.9,"pelvisList":9,"bobLeg":0.04,"sway":6.4,"transfer":0.83,"swingKneeL":105.2,"swingKneeR":104.3}],"playRate":1,"stepCv":0.1,"turnRateP99":85.6,"crouches":[{"t":[156.71,157.21],"dropCm":16.7,"knee":114.4,"descentS":0.5,"corr":0.88},{"t":[156.71,179.58],"dropCm":16.7,"knee":99.7,"descentS":2.13,"corr":0.54}]},"granny":{"age":"adult","leg":0.38,"walks":[],"playRate":1,"turnRateP99":0,"crouches":[]},"ama":{"age":"child","leg":0.22,"walks":[{"t":[33.88,35.21],"v":0.34,"cadence":2.53,"stepCm":13.3,"predStepCm":10.4,"stepRatio":1.28,"froude":0.05,"swingKneeL":108.9,"swingKneeR":109},{"t":[35.46,49.63],"v":0.48,"cadence":2.47,"stepCm":19.5,"predStepCm":12.9,"stepRatio":1.51,"froude":0.11,"pelvisYaw":18.7,"pelvisList":13.9,"bobLeg":0.06,"sway":4.6,"transfer":0.78,"swingKneeL":108,"swingKneeR":118.1},{"t":[72.58,73.88],"v":0.34,"cadence":2.57,"stepCm":13.4,"predStepCm":10.6,"stepRatio":1.27,"froude":0.06,"swingKneeL":110,"swingKneeR":103.1},{"t":[74.13,82.08],"v":0.47,"cadence":2.39,"stepCm":19.8,"predStepCm":12.7,"stepRati`

| When | Shot | Who | Issue | Severity | Measured | Threshold |
|---|---|---|---|---|---|---|
| 0:00.8-0:08.2 |  | teo | stretched-stride | medium | route / captured distance k = 1.156: every stride stretched 16% | k 1 +-0.1 |
| 0:20.7-0:29.7 |  | teo | stretched-stride | medium | route / captured distance k = 1.166: every stride stretched 17% | k 1 +-0.1 |
| 0:32.3-0:49.3 |  | nico | stride-vs-leg | medium | 18.4 cm steps at 0.46 m/s, leg 20.5 cm: 1.54x the Froude prediction (11.9 cm, 3.82 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 0:35.5-0:49.6 |  | ama | stride-vs-leg | medium | 19.5 cm steps at 0.48 m/s, leg 21.9 cm: 1.51x the Froude prediction (12.9 cm, 3.74 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 0:35.6-0:48.4 |  | ama+nico | lockstep | medium | 32 consecutive foot strikes of ama and nico within 2 frames | < 6 strikes in lockstep |
| 0:43.4-0:47.6 |  | teo | stretched-stride | medium | route / captured distance k = 1.178: every stride stretched 18% | k 1 +-0.1 |
| 0:51.6-0:56.4 |  | teo | stretched-stride | medium | route / captured distance k = 1.126: every stride stretched 13% | k 1 +-0.1 |
| 1:14.1-1:22.1 |  | ama | stride-vs-leg | medium | 19.8 cm steps at 0.47 m/s, leg 21.9 cm: 1.55x the Froude prediction (12.7 cm, 3.7 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 1:14.5-1:22.1 |  | nico | stride-vs-leg | medium | 17.9 cm steps at 0.44 m/s, leg 20.5 cm: 1.52x the Froude prediction (11.8 cm, 3.78 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 1:14.7-1:17.1 |  | ama+nico | lockstep | medium | 6 consecutive foot strikes of ama and nico within 2 frames | < 6 strikes in lockstep |
| 1:15.3-1:27.4 |  | teo | stretched-stride | medium | route / captured distance k = 1.201: every stride stretched 20% | k 1 +-0.1 |
| 1:18.3-1:23.9 |  | ama+nico | lockstep | medium | 11 consecutive foot strikes of ama and nico within 2 frames | < 6 strikes in lockstep |
| 1:42.0-1:45.0 |  | teo+nico | unison | medium | teo and nico move limbs in unison (corr 0.91 over 3 s) | corr <= 0.9 (people never move as copies) |
| 1:42.0-1:45.0 |  | ama+nico | unison | medium | ama and nico move limbs in unison (corr 0.95 over 3 s) | corr <= 0.9 (people never move as copies) |
| 1:48.7-1:56.2 |  | ama | stride-vs-leg | medium | 17.9 cm steps at 0.46 m/s, leg 21.9 cm: 1.43x the Froude prediction (12.6 cm, 3.67 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 1:51.0-1:59.5 |  | nico | stride-vs-leg | medium | 18 cm steps at 0.45 m/s, leg 20.5 cm: 1.53x the Froude prediction (11.8 cm, 3.78 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 1:54.0-2:06.4 |  | teo | stretched-stride | medium | route / captured distance k = 1.179: every stride stretched 18% | k 1 +-0.1 |
| 2:04.3-2:08.2 |  | ama | stride-vs-leg | medium | 16.5 cm steps at 0.44 m/s, leg 21.9 cm: 1.35x the Froude prediction (12.2 cm, 3.6 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 2:06.2-2:11.5 |  | nico | stride-vs-leg | medium | 15.7 cm steps at 0.43 m/s, leg 20.5 cm: 1.37x the Froude prediction (11.5 cm, 3.72 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 2:14.6-2:32.3 |  | teo | stretched-stride | medium | route / captured distance k = 1.189: every stride stretched 19% | k 1 +-0.1 |
| 2:19.2-2:52.9 |  | nico | stride-vs-leg | medium | 18.1 cm steps at 0.46 m/s, leg 20.5 cm: 1.51x the Froude prediction (12 cm, 3.82 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 2:22.6-2:52.0 |  | ama | stride-vs-leg | medium | 19.3 cm steps at 0.49 m/s, leg 21.9 cm: 1.49x the Froude prediction (13 cm, 3.75 steps/s) | step 0.75-1.33x the leg-length prediction (Alexander 1984); high outside 0.6-1.6 |
| 2:36.7-2:59.6 |  | teo | crouch-coordination | medium | hip height and knee bend move together only at corr 0.54 | corr(hip height, -knee flexion) >= 0.7 (the legs carry the descent) |

Not measured: Anticipation and follow-through quality are judged in 12 fps strips (only their symptoms are measured: crouch timing, turn rate, pops in motion-qa).

## foot-sliding: FAIL

foot-sliding: FAIL (1 critical, 3 high, 12 medium, 0 low); worst ama foot-slide 1:46.6-1:47.5: right foot drifts 9.7 cm from where it planted, in one stance of 0.88 s (peak 0.1 cm/frame)

Numbers: `{"teo":{"Left":{"stances":157,"slidingStances":3,"worstStepCm":4.2,"worstFrameCm":0.9,"worstFrameAt":64.04,"skatingPct":0.1},"Right":{"stances":156,"slidingStances":8,"worstStepCm":1.9,"worstFrameCm":1.7,"worstFrameAt":64.75,"skatingPct":0.4}},"granny":{"Left":{"stances":0,"slidingStances":0,"worstStepCm":0,"worstFrameCm":0,"worstFrameAt":0,"skatingPct":0},"Right":{"stances":0,"slidingStances":0,"worstStepCm":0,"worstFrameCm":0,"worstFrameAt":0,"skatingPct":0}},"ama":{"Left":{"stances":124,"slidingStances":2,"worstStepCm":1.5,"worstFrameCm":0.7,"worstFrameAt":128.29,"skatingPct":0.1},"Right":{"stances":112,"slidingStances":2,"worstStepCm":9.7,"worstFrameCm":0.7,"worstFrameAt":164.29,"skatingPct":0.1}},"nico":{"Left":{"stances":135,"slidingStances":1,"worstStepCm":1.5,"worstFrameCm":0.5,"worstFrameAt":104.96,"skatingPct":0},"Right":{"stances":123,"slidingStances":0,"worstStepCm":0.9,"worstFrameCm":0.4,"worstFrameAt":124.21,"skatingPct":0}}}`

| When | Shot | Who | Issue | Severity | Measured | Threshold |
|---|---|---|---|---|---|---|
| 0:16.0-0:19.9 |  | teo | foot-slide | medium | right foot drifts 1 cm from where it planted, in one stance of 4 s (peak 0.5 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:38.1-0:42.3 |  | teo | foot-slide | medium | left foot drifts 1.1 cm from where it planted, in one stance of 4.29 s (peak 0.1 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 0:46.1-0:46.4 |  | teo | foot-slide | medium | right foot drifts 1.1 cm from where it planted, in one stance of 0.38 s (peak 0.5 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 1:00.8-1:02.7 |  | teo | foot-slide | medium | right foot drifts 1 cm from where it planted, in one stance of 2 s (peak 0.5 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 1:01.8-1:03.5 |  | ama | foot-slide | medium | right foot drifts 1 cm from where it planted, in one stance of 1.79 s (peak 0.3 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 1:04.5-1:05.5 |  | teo | foot-slide | high | right foot drifts 1.7 cm from where it planted, in one stance of 1 s (peak 1.7 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 1:09.0-1:10.9 |  | teo | foot-slide | high | right foot drifts 1.9 cm from where it planted, in one stance of 1.96 s (peak 1.6 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 1:28.3-1:34.3 |  | ama | foot-slide | medium | left foot drifts 1 cm from where it planted, in one stance of 6.08 s (peak 0.5 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 1:31.2-1:34.6 |  | teo | foot-slide | medium | right foot drifts 1.1 cm from where it planted, in one stance of 3.46 s (peak 0.9 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 1:34.7-1:36.0 |  | teo | foot-slide | medium | right foot drifts 1.1 cm from where it planted, in one stance of 1.33 s (peak 0.2 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 1:46.6-1:47.5 |  | ama | foot-slide | critical | right foot drifts 9.7 cm from where it planted, in one stance of 0.88 s (peak 0.1 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 1:47.1-1:47.6 |  | teo | foot-slide | medium | left foot drifts 1.5 cm from where it planted, in one stance of 0.5 s (peak 0.5 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 2:07.9-2:09.8 |  | ama | foot-slide | medium | left foot drifts 1.5 cm from where it planted, in one stance of 1.96 s (peak 0.7 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 2:21.3-2:21.6 |  | teo | foot-slide | high | left foot drifts 4.2 cm from where it planted, in one stance of 0.29 s (peak 0.7 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 2:36.2-2:59.6 |  | teo | foot-slide | medium | right foot drifts 1.4 cm from where it planted, in one stance of 23.42 s (peak 0.5 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |
| 2:52.6-2:54.0 |  | nico | foot-slide | medium | left foot drifts 1.5 cm from where it planted, in one stance of 1.46 s (peak 0.3 cm/frame) | <= 1 cm per stance (high >= 1.5, critical >= 5); <= 0.5 cm per 24-fps frame |

Not measured: Feet hidden under a robe still count (the slide is in the skeleton); whether it is visible is the strip review.

## clipping: WARN

clipping: WARN (0 critical, 0 high, 1 medium, 119 low); worst nico below-floor 2:11.4-2:11.5: right foot 2.8 cm below the floor

Numbers: `{"gate":{"status":"PASS","at":"2026-12-18T19:32:31.783Z","counts":{"faults":229,"visibleFaults":159,"confirmedFaults":0,"findings":424,"visible":265,"confirmed":0,"waived":265,"hidden":159,"hiddenBehindEdge":1,"declaredContacts":20},"frames":4311,"fps":24,"tauCm":{"self":1.5,"handHand":2.5,"body":1.5,"prop":1.5,"set":1.5,"ground":2,"layer":1.5},"partial":null},"waivers":265,"belowFloorCm":{"teo.Left":0,"teo.Right":0,"granny.Left":0,"granny.Right":0,"ama.Left":0,"ama.Right":0,"nico.Left":0,"nico.Right":2.8}}`

| When | Shot | Who | Issue | Severity | Measured | Threshold |
|---|---|---|---|---|---|---|
| 0:00.5-0:00.6 | 2 | teo | clip:acc | low | left foot / m_Leftshaft 1.6 cm (hidden from the shot camera) (s1:acc:teo~teo:m_Leftshaft@0.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:00.6-0:00.6 | 2 | granny+set | clip:cs | low | left hand / sheep63_blanket @(-3.7,0.6,-6.0) 1.6 cm (hidden from the shot camera) (s1:cs:granny~set:sheep63_blanket@0.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:02.5-0:02.5 | 2 | granny+set | clip:cs | low | left hand / sheep63_blanket @(-3.7,0.6,-6.0) 1.7 cm (hidden from the shot camera) (s1:cs:granny~set:sheep63_blanket@2.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:08.0-0:08.1 | 4 | granny+set | clip:cs | low | left hand / sheep63_blanket @(-3.7,0.6,-6.0) 1.9 cm (hidden from the shot camera) (s3:cs:granny~set:sheep63_blanket@8.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:13.1-0:13.3 | 5 | teo | clip:self | low | left hand / torso 1.8 cm (hidden from the shot camera) (s4:self:teo~teo@13.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:22.4-0:25.4 | 8 | ama | clip:self | low | right hand / torso 3.3 cm (hidden from the shot camera) (s7:self:ama~ama@22.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:22.4-0:25.4 | 8 | nico | clip:self | low | right hand / torso 2.6 cm (hidden from the shot camera) (s7:self:nico~nico@22.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:22.4-0:25.4 | 8 | ama+set | clip:cs | low | head / sheep63_hedge @(-6.8,1.1,2.4) 8.8 cm (hidden from the shot camera) (s7:cs:ama~set:sheep63_hedge@22.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:23.7-0:23.9 | 8 | 0+set | clip:animal | low | right thigh / sheep63 @(-2.2,0.3,-4.0) 2.1 cm (hidden from the shot camera) (s7:animal:0~set:sheep63@23.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:25.5-0:25.9 | 9 | 0 | clip:self | low | left shin / right thigh 2.8 cm (hidden from the shot camera) (s8:self:0~0@25.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:26.5-0:26.6 | 9 | 0 | clip:self | low | right thigh / left thigh 1.9 cm (hidden from the shot camera) (s8:self:0~0@26.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:29.6-0:29.7 | 10 | granny+set | clip:cs | low | right hand / m_hat_2 @(-3.8,0.7,-5.7) 2 cm (hidden from the shot camera) (s9:cs:granny~set:m_hat_2@29.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:30.4-0:30.5 | 10 | granny+set | clip:cs | low | right forearm / m_hat_1 @(-3.5,0.9,-5.3) 2.7 cm (hidden from the shot camera) (s9:cs:granny~set:m_hat_1@30.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:31.4-0:32.5 | 10 | 0 | clip:self | low | right thigh / left thigh 2.4 cm (hidden from the shot camera) (s9:self:0~0@31.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:34.8-0:34.9 | 11 | teo | clip:acc | low | left foot / m_Leftleg 1.8 cm (hidden from the shot camera) (s10:acc:teo~teo:m_Leftleg@34.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:36.0-0:36.1 | 12 | granny+set | clip:cs | low | left hand / sheep63_blanket @(-3.7,0.6,-6.0) 1.6 cm (hidden from the shot camera) (s11:cs:granny~set:sheep63_blanket@36.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:38.1-0:38.4 | 12 | 0 | clip:self | low | right thigh / left thigh 1.9 cm (hidden from the shot camera) (s11:self:0~0@38.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:39.5-0:39.6 | 13 | 0+set | clip:animal | low | left foot / sheep63_mat @(-2.4,0.0,-5.9) 1.5 cm (hidden from the shot camera) (s12:animal:0~set:sheep63_mat@39.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:41.6-0:42.3 | 13 | 0+set | clip:animal | low | right foot / sheep63_mat @(-2.4,0.0,-5.9) 1.8 cm (hidden from the shot camera) (s12:animal:0~set:sheep63_mat@41.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:41.6-0:42.0 | 13 | 0+ground | clip:animal | low | left foot / sheep63_patio @(-4.3,0.0,-5.9) 2.7 cm (hidden from the shot camera) (s12:animal:0~ground:sheep63_patio@41.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:42.5-0:42.6 | 14 | teo | clip:acc | low | left foot / m_Leftleg 1.5 cm (hidden from the shot camera) (s13:acc:teo~teo:m_Leftleg@42.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:43.5-0:43.5 | 14 | granny+set | clip:cs | low | left hand / sheep63_blanket @(-3.7,0.6,-6.0) 1.9 cm (hidden from the shot camera) (s13:cs:granny~set:sheep63_blanket@43.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:47.6-0:48.0 | 16 | 0+set | clip:animal | low | left thigh / sheep63 @(-2.2,0.3,-4.0) 3.7 cm (hidden from the shot camera) (s15:animal:0~set:sheep63@47.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:57.8-0:58.2 | 19 | 0 | clip:self | low | left shin / right thigh 3.8 cm (hidden from the shot camera) (s18:self:0~0@57.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 0:59.4-0:59.5 | 19 | teo | clip:acc | low | left foot / m_Leftleg 1.6 cm (hidden from the shot camera) (s18:acc:teo~teo:m_Leftleg@59.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:01.8-1:02.0 | 19 | teo | clip:acc | low | left foot / m_Leftleg 2.2 cm (hidden from the shot camera) (s18:acc:teo~teo:m_Leftleg@61.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:02.0-1:02.1 | 19 | teo | clip:self | low | right hand / torso 4.1 cm (hidden from the shot camera) (s18:self:teo~teo@62.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:02.1-1:02.4 | 19 | teo+set | clip:cs | low | right forearm / m_hat_1 @(-1.7,0.5,-4.1) 2.8 cm (hidden from the shot camera) (s18:cs:teo~set:m_hat_1@62.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:02.9-1:03.0 | 19 | teo+set | clip:cs | low | right hand / m_hat_2 @(-1.7,0.4,-4.1) 1.7 cm (hidden from the shot camera) (s18:cs:teo~set:m_hat_2@63.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:03.6-1:05.0 | 19 | teo+set | clip:cs | low | right forearm / m_hat_1 @(-1.3,0.5,-4.1) 2.9 cm (hidden from the shot camera) (s18:cs:teo~set:m_hat_1@63.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:07.0-1:07.0 | 19 | teo | clip:acc | low | left foot / m_Leftleg 1.9 cm (hidden from the shot camera) (s18:acc:teo~teo:m_Leftleg@67.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:09.7-1:10.0 | 20 | teo+set | clip:cs | low | right forearm / m_hat_2 @(-1.7,0.4,-4.1) 2.4 cm (hidden from the shot camera) (s19:cs:teo~set:m_hat_2@69.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:11.5-1:11.5 | 21 | granny+set | clip:cs | low | left hand / sheep63_blanket @(-3.7,0.6,-6.0) 1.6 cm (hidden from the shot camera) (s20:cs:granny~set:sheep63_blanket@71.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:11.8-1:13.3 | 21 | teo+set | clip:cs | low | torso / m_hat_2 @(-1.9,0.4,-4.2) 5.5 cm (hidden from the shot camera) (s20:cs:teo~set:m_hat_2@71.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:12.1-1:12.3 | 21 | teo | clip:acc | low | left foot / m_Leftleg 2 cm (hidden from the shot camera) (s20:acc:teo~teo:m_Leftleg@72.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:24.6-1:25.0 | 27 | nico | clip:acc | low | left foot / m_Leftleg 2.1 cm (hidden from the shot camera) (s26:acc:nico~nico:m_Leftleg@84.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:26.4-1:26.5 | 27 | nico | clip:self | low | left hand / torso 1.7 cm (hidden from the shot camera) (s26:self:nico~nico@86.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:27.0-1:29.3 | 28 | nico+set | clip:cs | low | left hand / m_pom @(1.2,0.3,-1.2) 2.5 cm (hidden from the shot camera) (s27:cs:nico~set:m_pom@87.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:29.2-1:29.4 | 28 | nico | clip:acc | low | left foot / m_Leftleg 2 cm (hidden from the shot camera) (s27:acc:nico~nico:m_Leftleg@89.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:31.7-1:31.8 | 29 | teo | clip:acc | low | left foot / m_Leftleg 1.7 cm (hidden from the shot camera) (s28:acc:teo~teo:m_Leftleg@91.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:34.0-1:34.1 | 29 | 0 | clip:self | low | left shin / right thigh 2.5 cm (hidden from the shot camera) (s28:self:0~0@94.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:34.8-1:34.8 | 30 | teo | clip:acc | low | left foot / m_Leftleg 1.6 cm (hidden from the shot camera) (s29:acc:teo~teo:m_Leftleg@94.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:41.5-1:41.5 | 32 | clover+set | clip:cs | low | head / sheep63 @(1.7,0.1,-6.8) 2.1 cm (hidden from the shot camera) (s31:cs:clover~set:sheep63@101.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:43.5-1:43.8 | 32 | teo | clip:self | low | head / left forearm 1.9 cm (hidden from the shot camera) (s31:self:teo~teo@103.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:44.9-1:45.0 | 33 | nico | clip:acc | low | right thigh / m_g_Rightshort60 2.3 cm (hidden from the shot camera) (s32:acc:nico~nico:m_g_Rightshort60@105.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:47.8-1:48.0 | 33 | teo | clip:acc | low | left foot / m_Leftleg 1.6 cm (hidden from the shot camera) (s32:acc:teo~teo:m_Leftleg@107.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:48.8-1:48.9 | 34 | granny+set | clip:cs | low | left hand / sheep63_blanket @(-3.7,0.6,-6.0) 1.6 cm (hidden from the shot camera) (s33:cs:granny~set:sheep63_blanket@108.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:49.6-1:49.8 | 34 | nico | clip:acc | low | left thigh / m_g_Leftshort60 2.7 cm (hidden from the shot camera) (s33:acc:nico~nico:m_g_Leftshort60@109.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:50.4-1:50.6 | 34 | nico | clip:acc | low | left thigh / m_g_Leftshort60 2.7 cm (hidden from the shot camera) (s33:acc:nico~nico:m_g_Leftshort60@110.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:51.3-1:51.5 | 34 | nico | clip:acc | low | left thigh / m_g_Leftshort60 2.2 cm (hidden from the shot camera) (s33:acc:nico~nico:m_g_Leftshort60@111.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:52.2-1:52.7 | 34 | nico | clip:acc | low | left thigh / m_g_Leftshort60 2.2 cm (hidden from the shot camera) (s33:acc:nico~nico:m_g_Leftshort60@112.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:53.4-1:53.9 | 35 | nico | clip:acc | low | left thigh / m_g_Leftshort60 2.4 cm (hidden from the shot camera) (s34:acc:nico~nico:m_g_Leftshort60@113.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:54.2-1:54.3 | 35 | ama+set | clip:cs | low | left forearm / m_hat_2 @(-0.8,0.4,-4.1) 2 cm (hidden from the shot camera) (s34:cs:ama~set:m_hat_2@114.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 1:59.6-2:00.5 | 36 | clover+set | clip:cs | low | tail / sheep63 @(1.7,0.1,-6.8) 2 cm (hidden from the shot camera) (s36:cs:clover~set:sheep63@120.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:02.1-2:02.3 | 37 | nico+ama | clip:cc | low | left forearm / head 8.8 cm (hidden from the shot camera) (s36:cc:ama~nico@122.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:03.9-2:04.0 | 38 | nico+set | clip:cs | low | right forearm / m_hat_2 @(-0.1,0.0,-4.6) 2.1 cm (hidden from the shot camera) (s37:cs:nico~set:m_hat_2@124.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:07.2-2:07.8 | 38 | nico | clip:acc | low | left thigh / m_g_Leftshort60 2.5 cm (hidden from the shot camera) (s37:acc:nico~nico:m_g_Leftshort60@127.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:07.5-2:07.7 | 38 | 0+set | clip:animal | low | tail / m_hat_2 @(-0.2,0.4,-5.9) 4.5 cm (hidden from the shot camera) (s37:animal:0~set:m_hat_2@127.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:08.4-2:08.6 | 38 | nico | clip:acc | low | right thigh / m_g_Rightshort60 2.2 cm (hidden from the shot camera) (s37:acc:nico~nico:m_g_Rightshort60@128.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:08.7-2:09.2 | 39 | ama+set | clip:cs | low | head / m_hat_1 @(0.2,0.9,-5.8) 17.2 cm (hidden from the shot camera) (s38:cs:ama~set:m_hat_1@128.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:08.7-2:09.1 | 39 | teo+ama | clip:cc | low | head / head 5.8 cm (hidden from the shot camera) (s38:cc:ama~teo@128.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:09.4-2:09.6 | 39 | 0+set | clip:animal | low | tail / m_hat_2 @(-0.2,0.3,-6.0) 4.6 cm (hidden from the shot camera) (s38:animal:0~set:m_hat_2@129.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:11.4-2:11.5 | 38 | nico | below-floor | medium | right foot 2.8 cm below the floor | <= 1.5 cm (gate floors 2 cm) |
| 2:12.8-2:15.5 | 40 | clover+set | clip:cs | low | torso / m_hat_1 @(1.6,0.0,-6.3) 2.9 cm (hidden from the shot camera) (s39:cs:clover~set:m_hat_1@132.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:15.5-2:15.9 | 40 | nico | clip:acc | low | right thigh / m_hips 2.5 cm (hidden from the shot camera) (s39:acc:nico~nico:m_hips@135.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:16.2-2:16.6 | 40 | clover+set | clip:cs | low | tail / sheep63 @(1.7,0.1,-6.8) 2.2 cm (hidden from the shot camera) (s39:cs:clover~set:sheep63@136.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:17.1-2:17.2 | 41 | ama | clip:self | low | left thigh / right thigh 1.6 cm (hidden from the shot camera) (s40:self:ama~ama@137.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:17.4-2:18.7 | 41 | teo+set | clip:cs | low | torso / m_hat_2 @(0.1,0.4,-4.7) 2 cm (hidden from the shot camera) (s40:cs:teo~set:m_hat_2@137.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:17.8-2:17.9 | 41 | ama | clip:acc | low | left thigh / right thigh 1.8 cm (hidden from the shot camera) (s40:acc:ama~ama@137.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:18.3-2:18.8 | 41 | nico | clip:acc | low | left thigh / right thigh 1.6 cm (hidden from the shot camera) (s40:acc:nico~nico@138.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:18.4-2:18.7 | 41 | nico | clip:self | low | right thigh / left thigh 1.7 cm (hidden from the shot camera) (s40:self:nico~nico@138.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:19.2-2:19.3 | 42 | ama | clip:self | low | right thigh / left thigh 1.8 cm (hidden from the shot camera) (s41:self:ama~ama@139.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:22.4-2:22.9 | 43 | nico | clip:acc | low | left thigh / m_g_Leftshort60 2.5 cm (hidden from the shot camera) (s42:acc:nico~nico:m_g_Leftshort60@142.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:23.5-2:23.7 | 43 | nico | clip:acc | low | left thigh / m_g_Leftshort60 2.5 cm (hidden from the shot camera) (s42:acc:nico~nico:m_g_Leftshort60@143.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:24.3-2:24.5 | 43 | nico | clip:acc | low | left thigh / m_g_Leftshort60 2.5 cm (hidden from the shot camera) (s42:acc:nico~nico:m_g_Leftshort60@144.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:24.8-2:25.1 | 44 | teo+set | clip:cs | low | left upperarm / m_hat_2 @(-1.6,0.4,-3.5) 3.1 cm (hidden from the shot camera) (s43:cs:teo~set:m_hat_2@144.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:25.1-2:25.3 | 44 | nico | clip:acc | low | left thigh / m_g_Leftshort60 2.5 cm (hidden from the shot camera) (s43:acc:nico~nico:m_g_Leftshort60@145.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:26.0-2:26.1 | 44 | nico | clip:acc | low | left thigh / m_g_Leftshort60 2.5 cm (hidden from the shot camera) (s43:acc:nico~nico:m_g_Leftshort60@146.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:26.3-2:27.6 | 44 | teo+set | clip:cs | low | torso / m_hat_2 @(-2.3,0.4,-3.7) 1.8 cm (hidden from the shot camera) (s43:cs:teo~set:m_hat_2@146.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:26.8-2:27.3 | 44 | nico | clip:acc | low | left thigh / m_g_Leftshort60 2.5 cm (hidden from the shot camera) (s43:acc:nico~nico:m_g_Leftshort60@146.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:29.6-2:29.7 | 45 | granny | clip:acc | low | right forearm / m_Rightarm 1.5 cm (hidden from the shot camera) (s44:acc:granny~granny:m_Rightarm@149.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:29.9-2:30.0 | 45 | granny+set | clip:cs | low | left hand / sheep63 @(-3.6,0.5,-6.2) 2.8 cm (hidden from the shot camera) (s44:cs:granny~set:sheep63@149.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:30.8-2:31.0 | 45 | granny+set | clip:cs | low | left hand / sheep63_blanket @(-3.7,0.6,-6.0) 2.9 cm (hidden from the shot camera) (s44:cs:granny~set:sheep63_blanket@150.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:31.7-2:31.9 | 45 | granny+set | clip:cs | low | left hand / sheep63 @(-3.6,0.5,-6.2) 2.9 cm (hidden from the shot camera) (s44:cs:granny~set:sheep63@151.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:32.3-2:32.3 | 46 | teo+set | clip:cs | low | torso / m_hat_2 @(-3.4,0.5,-5.4) 1.5 cm (hidden from the shot camera) (s45:cs:teo~set:m_hat_2@152.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:32.4-2:32.6 | 46 | teo | clip:self | low | left forearm / torso 4.1 cm (hidden from the shot camera) (s45:self:teo~teo@152.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:32.5-2:32.6 | 46 | granny+set | clip:cs | low | right hand / sheep63 @(-4.0,0.5,-5.9) 1.6 cm (hidden from the shot camera) (s45:cs:granny~set:sheep63@152.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:33.7-2:33.7 | 46 | granny+set | clip:cs | low | left hand / sheep63_blanket_corner @(-3.4,0.6,-6.2) 2.1 cm (hidden from the shot camera) (s45:cs:granny~set:sheep63_blanket_corner@153.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:34.6-2:35.6 | 46 | granny+set | clip:cs | low | left forearm / m_hat_2 @(-3.1,0.9,-5.9) 4.3 cm (hidden from the shot camera) (s45:cs:granny~set:m_hat_2@155.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:34.8-2:34.9 | 46 | granny | clip:self | low | right forearm / torso 7.3 cm (hidden from the shot camera) (s45:self:granny~granny@154.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:35.5-2:35.5 | 46 | granny+teo | clip:cc | low | left forearm / head 3.3 cm (hidden from the shot camera) (s45:cc:granny~teo@155.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:35.6-2:35.8 | 46 | teo+set | clip:cs | low | right foot / sheep63 @(-3.0,0.1,-6.0) 2.1 cm (hidden from the shot camera) (s45:cs:teo~set:sheep63@155.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:36.9-2:37.4 | 46 | teo+ground | clip:cs | low | left foot / sheep63_patio @(-4.3,0.0,-5.9) 3 cm (hidden from the shot camera) (s45:cs:teo~ground:sheep63_patio@157.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:37.1-2:59.6 | 46 | teo | clip:acc | low | left shin / right thigh 3.8 cm (hidden from the shot camera) (s46:acc:teo~teo@157.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:37.1-2:37.4 | 46 | teo | clip:self | low | left foot / right thigh 3.8 cm (hidden from the shot camera) (s45:self:teo~teo@157.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:37.5-2:37.9 | 47 | sheep63_teddy+teo | clip:cc | low | tail / right forearm 2.8 cm (hidden from the shot camera) (s46:cc:sheep63_teddy~teo@157.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:38.3-2:38.4 | 47 | granny+set | clip:cs | low | left hand / m_hat_2 @(-3.3,0.7,-5.9) 3.1 cm (hidden from the shot camera) (s46:cs:granny~set:m_hat_2@158.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:40.8-2:45.3 | 48 | teo+ground | clip:cs | low | left foot / sheep63_patio @(-4.3,0.0,-5.9) 2.9 cm (hidden from the shot camera) (s47:cs:teo~ground:sheep63_patio@160.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:42.0-2:42.2 | 48 | granny+set | clip:cs | low | left hand / m_hat_2 @(-3.2,0.7,-6.2) 3.1 cm (hidden from the shot camera) (s47:cs:granny~set:m_hat_2@162.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:43.0-2:43.0 | 48 | granny+teo | clip:cc | low | left hand / head 1.6 cm (hidden from the shot camera) (s47:cc:granny~teo@163.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:43.8-2:44.1 | 48 | granny+set | clip:cs | low | left forearm / m_hat_1 @(-3.4,0.7,-6.1) 3.9 cm (hidden from the shot camera) (s47:cs:granny~set:m_hat_1@163.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:43.9-2:44.0 | 48 | granny+teo | clip:cc | low | left hand / head 2 cm (hidden from the shot camera) (s47:cc:granny~teo@164.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:44.8-2:44.9 | 48 | teo+granny | clip:cc | low | head / left hand 1.6 cm (hidden from the shot camera) (s47:cc:granny~teo@164.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:45.8-2:45.8 | 49 | granny+teo | clip:cc | low | left hand / head 1.8 cm (hidden from the shot camera) (s48:cc:granny~teo@165.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:46.6-2:46.8 | 49 | granny+set | clip:cs | low | left forearm / m_hat_1 @(-3.4,0.8,-6.1) 4 cm (hidden from the shot camera) (s48:cs:granny~set:m_hat_1@166.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:47.6-2:47.7 | 49 | granny+teo | clip:cc | low | left hand / head 1.8 cm (hidden from the shot camera) (s48:cc:granny~teo@167.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:48.5-2:48.7 | 49 | granny+set | clip:cs | low | left hand / m_hat_2 @(-3.3,0.7,-6.1) 2.6 cm (hidden from the shot camera) (s48:cs:granny~set:m_hat_2@168.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:49.5-2:49.6 | 49 | granny+teo | clip:cc | low | left hand / head 1.9 cm (hidden from the shot camera) (s48:cc:granny~teo@169.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:50.4-2:51.0 | 49 | granny+set | clip:cs | low | left hand / m_hat_2 @(-3.3,0.7,-6.1) 2.6 cm (hidden from the shot camera) (s48:cs:granny~set:m_hat_2@170.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:50.5-2:50.5 | 49 | granny+teo | clip:cc | low | left hand / head 1.7 cm (hidden from the shot camera) (s48:cc:granny~teo@170.50) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:50.7-2:53.9 | 50 | teo | clip:self | low | left foot / right thigh 3.8 cm (hidden from the shot camera) (s49:self:teo~teo@170.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:50.7-2:53.9 | 50 | teo+ground | clip:cs | low | left foot / sheep63_patio @(-4.3,0.0,-5.9) 2.9 cm (hidden from the shot camera) (s49:cs:teo~ground:sheep63_patio@170.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:51.0-2:51.0 | 50 | granny | clip:acc | low | left forearm / m_Leftarm 1.8 cm (hidden from the shot camera) (s49:acc:granny~granny:m_Leftarm@171.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:52.3-2:52.5 | 50 | granny+set | clip:cs | low | right hand / sheep63 @(-4.0,0.5,-5.9) 2 cm (hidden from the shot camera) (s49:cs:granny~set:sheep63@172.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:57.0-2:57.0 | 51 | granny+teo | clip:cc | low | left hand / head 2 cm (hidden from the shot camera) (s50:cc:granny~teo@177.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:57.1-2:59.6 | 52 | ama | clip:self | low | right hand / torso 3.3 cm (hidden from the shot camera) (s51:self:ama~ama@177.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:57.1-2:59.6 | 52 | nico | clip:self | low | right hand / torso 3.1 cm (hidden from the shot camera) (s51:self:nico~nico@177.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:57.1-2:59.6 | 52 | teo+ground | clip:cs | low | left foot / sheep63_patio @(-4.3,0.0,-5.9) 2.9 cm (hidden from the shot camera) (s51:cs:teo~ground:sheep63_patio@177.25) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:57.9-2:58.0 | 52 | granny+set | clip:cs | low | left hand / m_hat_2 @(-3.3,0.7,-6.1) 1.5 cm (hidden from the shot camera) (s51:cs:granny~set:m_hat_2@178.00) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |
| 2:58.8-2:58.9 | 52 | granny+set | clip:cs | low | left hand / m_hat_2 @(-3.3,0.7,-6.0) 1.8 cm (hidden from the shot camera) (s51:cs:granny~set:m_hat_2@178.75) | no interpenetration > gate tau (1.5 cm); hidden ones are listed, not blocking |

Not measured: Mesh-against-mesh interpenetration is measured by the clipping gate only (not re-measured here).

## attachment: FAIL

attachment: FAIL (1 critical, 4 high, 13 medium, 0 low); worst teo grip-gap 2:11.1-2:13.6: teddy 9.7 cm off teo's hands while carried

Numbers: `{"teddy":{"heldFrames":483,"worstGripCm":9.7,"worstGripAt":133.58,"floatCmMax":0,"holds":[{"who":"teo","hand":"both","t":[131.04,133.58],"lagFrames":1,"lagCorr":0.88,"slipCm":15.7},{"who":"teo","hand":"Left","t":[134.67,152.08],"lagFrames":0,"lagCorr":0.93,"slipCm":7.9}]},"blanket":{"heldFrames":48,"worstGripCm":3.8,"worstGripAt":27.33,"floatCmMax":0,"holds":[{"who":"granny","hand":"both","t":[25.46,27.38],"lagFrames":0,"lagCorr":0.99,"slipCm":3}]},"r1":{"heldFrames":2,"worstGripCm":0,"worstGripAt":null,"floatCmMax":0,"holds":[]},"b1":{"heldFrames":409,"worstGripCm":1.4,"worstGripAt":73.42,"floatCmMax":0,"holds":[{"who":"teo","hand":"Left","t":[73.04,85.38],"lagFrames":0,"lagCorr":1,"slipCm":3.3},{"who":"nico","hand":"Left","t":[86.46,91],"lagFrames":0,"lagCorr":1,"slipCm":0.7}]},"b2":{"heldFrames":428,"worstGripCm":1.1,"worstGripAt":88.5,"floatCmMax":0,"holds":[{"who":"teo","hand":"Right","t":[73.75,88.96],"lagFrames":0,"lagCorr":0.99,"slipCm":2.9},{"who":"ama","hand":"Right","t":[90.04,92.5],"lagFrames":0,"lagCorr":0.79,"slipCm":1.5}]},"y1":{"heldFrames":141,"worstGripCm":0,"worstGripAt":null,"floatCmMax":21.4,"holds":[{"who":"ama","hand":"Right","t":[122.38,128.17],"lagFrames":0,"lagCorr":1,"slipCm":0.8}]},"y2":{"heldFrames":182,"worstGripCm":0,"worstGripAt":null,"floatCmMax":38.2,"holds":[{"who":"ama","hand":"Left","t":[122.67,130.17],"lagFrames":0,"lagCorr":1,"slipCm":1.4}]},"y3":{"heldFrames":188,"worstGripCm":0,"worstGripAt":null,"floatCmMax":0,"holds":[{"who":"nico","hand":"Right","t":[124.25,132],"lagFrames":0,"lagCorr":1,"slipCm":0.5}]}}`

| When | Shot | Who | Issue | Severity | Measured | Threshold |
|---|---|---|---|---|---|---|
| 0:27.1-0:27.4 | 8 | granny | grip-gap | high | blanket 3.8 cm off granny's hands while carried | palm surface <= 1.5 cm from the object (high >= 3; user: <= 3 cm) |
| 0:30.2-0:30.3 | 9 | r1 | release-snap | medium | r1 moves 34.6 cm in the 2 frames after granny lets go | <= 1 cm (it is already resting when released) |
| 1:12.3-1:13.0 | 20 | r1 | sunk-object | medium | r1 bottom 4.6 cm below the surface it rests on | <= 1.5 cm |
| 1:13.0-1:25.4 | 20 | teo | grip-slip | medium | b1: palm-to-surface distance changes 3.3 cm during one hold | <= 3 cm p-p (the object does not move in the hand) |
| 1:31.8-1:31.9 | 28 | b1 | release-snap | medium | b1 moves 5.9 cm in the 2 frames after nico lets go | <= 1 cm (it is already resting when released) |
| 1:33.3-1:33.4 | 28 | b2 | release-snap | medium | b2 moves 6.5 cm in the 2 frames after ama lets go | <= 1 cm (it is already resting when released) |
| 2:01.3-2:02.0 | 36 | b2 | sunk-object | medium | b2 bottom 42.6 cm below the surface it rests on | <= 1.5 cm |
| 2:03.3-2:03.8 | 36 | b1 | sunk-object | medium | b1 bottom 9 cm below the surface it rests on | <= 1.5 cm |
| 2:09.8-2:10.3 | 38 | y1 | sunk-object | medium | y1 bottom 4.7 cm below the surface it rests on | <= 1.5 cm |
| 2:10.5-2:59.6 | 38 | y1 | floating-object | high | y1 rests 21.4 cm above the surface below it, not held | <= 1.5 cm above its support when put down |
| 2:11.0-2:11.1 | 38 | y2 | release-snap | medium | y2 moves 19.2 cm in the 2 frames after ama lets go | <= 1 cm (it is already resting when released) |
| 2:11.0-2:59.6 | 38 | y2 | floating-object | high | y2 rests 38.2 cm above the surface below it, not held | <= 1.5 cm above its support when put down |
| 2:11.0-2:13.6 | 38 | teo | object-lag | high | teddy follows teo's hand 1 frame(s) late (velocity corr 0.88) | a held object moves in the same frame as the hand (lag 0) |
| 2:11.0-2:13.6 | 38 | teo | grip-slip | medium | teddy: palm-to-surface distance changes 15.7 cm during one hold | <= 3 cm p-p (the object does not move in the hand) |
| 2:11.1-2:13.6 | 38 | teo | grip-gap | critical | teddy 9.7 cm off teo's hands while carried | palm surface <= 1.5 cm from the object (high >= 3; user: <= 3 cm) |
| 2:12.8-2:59.6 | 39 | y3 | sunk-object | medium | y3 bottom 42.8 cm below the surface it rests on | <= 1.5 cm |
| 2:14.7-2:32.1 | 39 | teo | grip-slip | medium | teddy: palm-to-surface distance changes 7.9 cm during one hold | <= 3 cm p-p (the object does not move in the hand) |
| 2:35.2-2:59.6 | 45 | blanket | sunk-object | medium | blanket bottom 6.6 cm below the surface it rests on | <= 1.5 cm |

Not measured: Finger closure round a held object (no finger contact model): close stills.

## gaze: FAIL

gaze: FAIL (0 critical, 18 high, 55 medium, 0 low); worst teo head-snap 0:29.6-0:29.6: head turns at 361 deg/s

Numbers: `{"teo":{"targetFrames":2005,"hitRate":0.89,"headHitRate":0.68,"gazeFrom":"eyes","tolDeg":12,"medianErrDeg":3.8,"switches":55,"latencyMedianS":0.13,"eyeTargetCorr":0.92,"headSpeedMax":398},"granny":{"targetFrames":2915,"hitRate":0.91,"headHitRate":0.92,"gazeFrom":"eyes","tolDeg":12,"medianErrDeg":2.4,"switches":53,"latencyMedianS":0,"eyeTargetCorr":0.88,"headSpeedMax":189.8},"ama":{"targetFrames":1104,"hitRate":0.89,"headHitRate":0.75,"gazeFrom":"eyes","tolDeg":12,"medianErrDeg":5.8,"switches":19,"latencyMedianS":0.21,"eyeTargetCorr":0.87,"headSpeedMax":373.5},"nico":{"targetFrames":1419,"hitRate":0.9,"headHitRate":0.73,"gazeFrom":"eyes","tolDeg":12,"medianErrDeg":6.2,"switches":21,"latencyMedianS":0.17,"eyeTargetCorr":0.61,"headSpeedMax":302.8}}`

| When | Shot | Who | Issue | Severity | Measured | Threshold |
|---|---|---|---|---|---|---|
| 0:00.3-0:04.0 | 1 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:01.0-0:12.4 | 1 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:01.5-0:04.1 | 1 | nico | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:05.0-0:07.3 | 1 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:05.3-0:07.6 | 2 | nico | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:09.1-0:12.8 | 3 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:10.6-0:13.3 | 3 | nico | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:13.1-0:15.8 | 4 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:13.8-0:16.1 | 4 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:14.4-0:16.8 | 4 | nico | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:16.3-2:59.6 | 5 | granny | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:17.0-0:20.5 | 5 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:18.1-0:21.5 | 5 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:19.8-0:22.4 | 5 | nico | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:22.0-0:32.5 | 6 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:22.5-0:24.9 | 7 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:23.6-0:25.9 | 7 | nico | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:26.9-0:30.3 | 8 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:28.1-0:48.6 | 8 | nico | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:29.0-0:31.5 | 9 | granny | gaze-off-target | medium | looks 36.3 deg away from the target (eyes) | <= 12 deg once settled (0.8 s) |
| 0:29.6-0:29.6 | 9 | teo | head-snap | high | head turns at 361 deg/s | <= 300 deg/s |
| 0:30.7-0:30.8 | 9 | teo | head-snap | high | head turns at 308 deg/s | <= 300 deg/s |
| 0:32.0-0:48.6 | 9 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:33.7-0:51.3 | 10 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:50.7-0:54.7 | 16 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:52.2-0:58.3 | 16 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:55.4-0:58.4 | 18 | nico | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:56.5-1:01.0 | 18 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:59.9-1:01.8 | 18 | nico | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:01.8-1:05.3 | 18 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:02.6-1:04.1 | 18 | ama | gaze-off-target | medium | looks 41.7 deg away from the target (eyes) | <= 12 deg once settled (0.8 s) |
| 1:03.5-1:05.1 | 18 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:03.6-1:04.7 | 18 | nico | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:05.8-1:06.8 | 18 | ama | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:06.0-1:10.5 | 18 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:06.8-1:09.1 | 18 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:08.1-1:24.5 | 18 | nico | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:10.2-1:22.5 | 19 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:11.8-1:12.2 | 20 | teo | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:13.0-1:13.1 | 20 | teo | head-snap | high | head turns at 398 deg/s | <= 300 deg/s |
| 1:14.0-1:15.2 | 21 | teo | gaze-latency | medium | takes 1.17 s to look at the new target | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:14.7-1:28.6 | 21 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:27.9-1:30.3 | 27 | nico | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:29.4-1:34.0 | 27 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:30.8-1:32.7 | 27 | nico | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:36.6-1:42.5 | 29 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:36.9-1:42.1 | 29 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:38.0-1:42.2 | 29 | nico | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:44.4-1:51.0 | 31 | nico | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:45.7-2:02.9 | 32 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:50.4-2:11.5 | 33 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:51.6-1:59.8 | 33 | nico | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:52.4-1:52.4 | 33 | teo | head-snap | high | head turns at 308 deg/s | <= 300 deg/s |
| 2:01.5-2:58.3 | 36 | nico | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 2:03.3-2:04.0 | 36 | nico | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 2:03.6-2:11.3 | 36 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 2:07.5-2:07.5 | 37 | teo | head-snap | high | head turns at 349 deg/s | <= 300 deg/s |
| 2:13.5-2:38.8 | 39 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 2:14.3-2:17.8 | 39 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 2:19.5-2:53.8 | 41 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 2:21.0-2:21.1 | 41 | ama | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 2:21.2-2:21.3 | 41 | teo | head-snap | high | head turns at 308 deg/s | <= 300 deg/s |
| 2:22.3-2:22.8 | 42 | ama | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 2:24.3-2:24.7 | 42 | nico | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 2:29.5-2:32.8 | 44 | granny | gaze-off-target | medium | looks 30.8 deg away from the target (eyes) | <= 12 deg once settled (0.8 s) |
| 2:34.6-2:36.7 | 45 | granny | gaze-off-target | medium | looks 31.4 deg away from the target (eyes) | <= 12 deg once settled (0.8 s) |
| 2:35.8-2:35.9 | 45 | teo | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 2:42.8-2:45.0 | 47 | teo | gaze-off-target | medium | looks 26.4 deg away from the target (eyes) | <= 12 deg once settled (0.8 s) |
| 2:52.0-2:52.2 | 49 | ama | head-snap | high | head turns at 373 deg/s | <= 300 deg/s |
| 2:53.7-2:53.8 | 49 | nico | head-snap | high | head turns at 303 deg/s | <= 300 deg/s |
| 2:54.4-2:54.5 | 50 | ama | head-snap | high | head turns at 330 deg/s | <= 300 deg/s |
| 2:56.3-2:57.1 | 50 | granny | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 2:56.5-2:58.8 | 50 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |

Not measured: Gaze needs declared intent: frames without a look target are only checked for range, speed and shaking. Eye direction from the eye-look shape keys uses an estimated degrees-per-weight (README); confirm with close stills.

## animals: NOT-MEASURED

animals: NOT-MEASURED (0 critical, 0 high, 0 medium, 0 low)

Numbers: `{}`

Not measured: Species-typical gait (diagonal-pair walk, hoof placement order) beyond foot support; ear and tail expressiveness quality: strips. Birds (doves) are not measured.

## faces: WARN

faces: WARN (0 critical, 0 high, 2 medium, 0 low); worst teo mouthing 2:40.2-2:40.8: mouth open outside the sung lines

Numbers: `{"teo":{"age":"toddler","blinks":42,"perMin":14,"closures":1,"longestGapS":18.3,"expressionStates":19,"statesPerMin":6.3,"lipLagMs":-42,"lipCorr":0.881,"lipCorrAt0":0.776,"lines":[{"t":[7.24,11.5],"lagMs":-33,"corr":0.84,"coverage":0.95},{"t":[12.54,14.92],"lagMs":-42,"corr":0.94,"coverage":1},{"t":[14.92,19.58],"lagMs":-33,"corr":0.94,"coverage":1},{"t":[20.54,23.2],"lagMs":-33,"corr":0.87,"coverage":1},{"t":[24.2,26.9],"lagMs":-42,"corr":0.89,"coverage":1},{"t":[28.5,30.92],"lagMs":-42,"corr":0.94,"coverage":0.98},{"t":[30.92,35.5],"lagMs":-42,"corr":0.94,"coverage":0.99},{"t":[35.5,39.46],"lagMs":-42,"corr":0.91,"coverage":1},{"t":[40.46,43.72],"lagMs":-33,"corr":0.77,"coverage":0.99},{"t":[44.42,47.1],"lagMs":-42,"corr":0.95,"coverage":1},{"t":[47.1,51.56],"lagMs":-42,"corr":0.94,"coverage":1},{"t":[52.36,55.18],"lagMs":-33,"corr":0.83,"coverage":1},{"t":[55.18,59.92],"lagMs":-42,"corr":0.95,"coverage":0.99},{"t":[60.5,62.98],"lagMs":-50,"corr":0.85,"coverage":1},{"t":[62.98,68.22],"lagMs":-33,"corr":0.97,"coverage":0.99},{"t":[68.4,71.26],"lagMs":-33,"corr":0.92,"coverage":0.98},{"t":[104.6,108.32],"lagMs":-33,"corr":0.76,"coverage":0.97},{"t":[109.32,111.72],"lagMs":-42,"corr":0.54,"coverage":0.98},{"t":[112.72,116.44],"lagMs":-33,"corr":0.92,"coverage":1},{"t":[117.04,119.94],"lagMs":-33,"corr":0.94,"coverage":1},{"t":[119.94,123.7],"lagMs":-42,"corr":0.94,"coverage":1},{"t":[125.08,127.66],"lagMs":-42,"corr":0.89,"coverage":0.98},{"t":[128.66,132.78],"lagMs":-42,"corr":0.93,"coverage":1},{"t":[132.78,136.44],"lagMs":-42,"corr":0.94,"coverage":0.99},{"t":[136.44,140.58],"lagMs":-42,"corr":0.74,"coverage":1},{"t":[141.46,143.78],"lagMs":-25,"corr":0.93,"coverage":1},{"t":[144.78,148.36],"lagMs":-42,"corr":0.88,"coverage":1},{"t":[149.34,152.04],"lagMs":-42,"corr":0.96,"coverage":1},{"t":[152.04,156.1],"lagMs":-33,"corr":0.89,"coverage":1},{"t":[157.34,160.18],"lagMs":-42,"corr":0.96,"coverage":0.97},{"t":[160.78,164.94],"lagMs":-42,"corr":0.91,"coverage":0.97},{"t":[165.26,170.66],"lagMs":-33,"corr":0.92,"coverage":0.99},{"t":[177.12,179.16],"lagMs":267,"corr":0.34,"coverage":0.63}]},"granny":{"age":"adult","blinks":47,"perMin":15.7,"closures":0,"longestGapS":6,"expressionStates":4,"statesPerMin":1.3},"ama":{"age":"child","blinks":46,"perMin":15.4,"closures":0,"longestGapS":6,"expressionStates":9,"statesPerMin":3},"nico":{"age":"child","blinks":40,"perMin":13.4,"closures":0,"longestGapS":6.7,"expressionStates":15,"statesPerMin":5},"blinkSync":{"teo+granny":0.07,"teo+ama":0.05,"teo+nico":0.05,"granny+ama":0.02,"granny+nico":0,"ama+nico":0.1}}`

| When | Shot | Who | Issue | Severity | Measured | Threshold |
|---|---|---|---|---|---|---|
| 2:40.2-2:40.8 | 46 | teo | mouthing | medium | mouth open outside the sung lines | the singer's mouth moves on the sung lines only |
| 2:57.1-2:59.2 |  | teo | lip-coverage | medium | mouth open on 63% of the voiced frames of this line | >= 70% (FACE-02) |

Not measured: Lip-sync is measured against client/src/engine/sheep63-data.json (the vocal envelope the mouth track reads); viseme SHAPES (which vowel) are judged in close stills.

## contact: FAIL

contact: FAIL (0 critical, 31 high, 12 medium, 0 low); worst granny contact-hover 0:24.5-0:25.1: right palm 12.8 cm above the blanket during a declared touch

Numbers: `{"teo":{"touchFrames":192,"hoverCmMax":138.7,"insideCmMax":12.5},"granny":{"touchFrames":213,"hoverCmMax":680.8,"insideCmMax":8.6},"ama":{"touchFrames":137,"hoverCmMax":93.4,"insideCmMax":10.7},"nico":{"touchFrames":113,"hoverCmMax":223.5,"insideCmMax":12.8},"handovers":[{"object":"b1","from":"teo","to":"nico","at":85.42,"sharedS":0},{"object":"b2","from":"teo","to":"ama","at":89,"sharedS":0},{"object":"y1","from":"ama","to":"teo","at":128.21,"sharedS":0}],"declaredTouchFrames":655}`

| When | Shot | Who | Issue | Severity | Measured | Threshold |
|---|---|---|---|---|---|---|
| 0:24.5-0:25.1 | 7 | granny | contact-hover | high | right palm 12.8 cm above the blanket during a declared touch | palm surface within 1.5 cm of the touched surface (high >= 3) |
| 0:27.4-0:29.1 | 8 | granny | contact-hover | high | right palm 117.4 cm above the r1 during a declared touch | palm surface within 1.5 cm of the touched surface (high >= 3) |
| 0:28.3-0:28.3 | 8 | granny | contact-onset | medium | right hand reaches the r1 at 0.55 m/s | <= 0.5 m/s at contact (a reach slows to ~0 at the touch) |
| 0:29.1-0:29.5 | 9 | granny | contact-inside | high | right palm ~8.6 cm inside the r1 (suspected; see the clipping gate) | <= 1.5 cm in |
| 0:29.4-0:29.8 | 9 | granny | contact-onset | medium | right hand reaches the r1 at 3.45 m/s | <= 0.5 m/s at contact (a reach slows to ~0 at the touch) |
| 0:29.7-0:30.3 | 9 | granny | contact-hover | high | left palm 34 cm above the r1 during a declared touch | palm surface within 1.5 cm of the touched surface (high >= 3) |
| 1:12.0-1:13.0 | 20 | teo | contact-hover | high | left palm 25.5 cm above the b1 during a declared touch | palm surface within 1.5 cm of the touched surface (high >= 3) |
| 1:12.7-1:12.8 | 20 | teo | contact-onset | medium | right hand reaches the b2 at 0.56 m/s | <= 0.5 m/s at contact (a reach slows to ~0 at the touch) |
| 1:12.8-1:13.4 | 20 | teo | contact-inside | high | right palm ~12.5 cm inside the b2 (suspected; see the clipping gate) | <= 1.5 cm in |
| 1:24.8-1:24.8 | 26 | nico | contact-onset | medium | left hand reaches the b1 at 0.95 m/s | <= 0.5 m/s at contact (a reach slows to ~0 at the touch) |
| 1:24.8-1:26.3 | 26 | nico | contact-hover | high | left palm 223.5 cm above the b1 during a declared touch | palm surface within 1.5 cm of the touched surface (high >= 3) |
| 1:25.4-1:25.4 | 26 | teo+nico | handover | high | b1 passes from teo to nico with 0 s of both holding it | both hands on it >= 0.15 s (no teleport between hands) |
| 1:28.4-1:28.4 | 27 | ama | contact-onset | medium | right hand reaches the b2 at 0.63 m/s | <= 0.5 m/s at contact (a reach slows to ~0 at the touch) |
| 1:28.4-1:30.0 | 27 | ama | contact-hover | high | right palm 93.4 cm above the b2 during a declared touch | palm surface within 1.5 cm of the touched surface (high >= 3) |
| 1:29.0-1:29.0 | 27 | teo+ama | handover | high | b2 passes from teo to ama with 0 s of both holding it | both hands on it >= 0.15 s (no teleport between hands) |
| 1:31.0-1:31.4 | 28 | nico | contact-onset | medium | right hand reaches the b1 at 6.29 m/s | <= 0.5 m/s at contact (a reach slows to ~0 at the touch) |
| 1:31.0-1:31.8 | 28 | nico | contact-hover | high | left palm 34.3 cm above the b1 during a declared touch | palm surface within 1.5 cm of the touched surface (high >= 3) |
| 1:31.3-1:31.3 | 28 | nico | contact-inside | high | left palm ~12.8 cm inside the b1 (suspected; see the clipping gate) | <= 1.5 cm in |
| 1:32.5-1:32.9 | 28 | ama | contact-onset | medium | right hand reaches the b2 at 4.08 m/s | <= 0.5 m/s at contact (a reach slows to ~0 at the touch) |
| 1:32.5-1:32.8 | 28 | ama | contact-inside | high | right palm ~5.7 cm inside the b2 (suspected; see the clipping gate) | <= 1.5 cm in |
| 1:32.9-1:33.3 | 28 | ama | contact-hover | high | left palm 28 cm above the b2 during a declared touch | palm surface within 1.5 cm of the touched surface (high >= 3) |
| 2:01.3-2:01.7 | 36 | ama | contact-onset | medium | left hand reaches the y2 at 4.44 m/s | <= 0.5 m/s at contact (a reach slows to ~0 at the touch) |
| 2:01.3-2:02.6 | 36 | ama | contact-hover | high | right palm 69.7 cm above the y1 during a declared touch | palm surface within 1.5 cm of the touched surface (high >= 3) |
| 2:01.8-2:02.5 | 36 | ama | contact-inside | high | right palm ~6.9 cm inside the y1 (suspected; see the clipping gate) | <= 1.5 cm in |
| 2:03.2-2:03.3 | 36 | nico | contact-onset | medium | right hand reaches the y3 at 0.74 m/s | <= 0.5 m/s at contact (a reach slows to ~0 at the touch) |
| 2:03.3-2:03.8 | 36 | nico | contact-hover | high | right palm 104.8 cm above the y3 during a declared touch | palm surface within 1.5 cm of the touched surface (high >= 3) |
| 2:03.8-2:04.2 | 37 | nico | contact-inside | high | right palm ~9.4 cm inside the y3 (suspected; see the clipping gate) | <= 1.5 cm in |
| 2:07.6-2:08.6 | 37 | teo | contact-hover | high | right palm 138.7 cm above the y1 during a declared touch | palm surface within 1.5 cm of the touched surface (high >= 3) |
| 2:08.2-2:08.2 | 37 | ama+teo | handover | high | y1 passes from ama to teo with 0 s of both holding it | both hands on it >= 0.15 s (no teleport between hands) |
| 2:08.7-2:09.3 | 38 | teo | contact-inside | high | right palm ~10.8 cm inside the y1 (suspected; see the clipping gate) | <= 1.5 cm in |
| 2:09.4-2:10.7 | 38 | teo | contact-hover | high | left palm 20.2 cm above the teddy during a declared touch | palm surface within 1.5 cm of the touched surface (high >= 3) |
| 2:10.2-2:10.2 | 38 | ama | contact-onset | medium | left hand reaches the y2 at 1.22 m/s | <= 0.5 m/s at contact (a reach slows to ~0 at the touch) |
| 2:10.2-2:10.8 | 38 | ama | contact-inside | high | left palm ~10.7 cm inside the y2 (suspected; see the clipping gate) | <= 1.5 cm in |
| 2:10.8-2:11.0 | 38 | ama | contact-hover | high | left palm 18.7 cm above the y2 during a declared touch | palm surface within 1.5 cm of the touched surface (high >= 3) |
| 2:10.8-2:11.0 | 38 | teo | contact-inside | medium | right palm ~2 cm inside the teddy (suspected; see the clipping gate) | <= 1.5 cm in |
| 2:12.0-2:12.0 | 38 | nico | contact-onset | medium | right hand reaches the y3 at 2.02 m/s | <= 0.5 m/s at contact (a reach slows to ~0 at the touch) |
| 2:12.1-2:12.8 | 38 | nico | contact-hover | high | right palm 119.9 cm above the y3 during a declared touch | palm surface within 1.5 cm of the touched surface (high >= 3) |
| 2:13.6-2:13.8 | 39 | teo | contact-hover | high | left palm 4.4 cm above the teddy during a declared touch | palm surface within 1.5 cm of the touched surface (high >= 3) |
| 2:13.9-2:14.1 | 39 | teo | contact-inside | high | left palm ~5.3 cm inside the teddy (suspected; see the clipping gate) | <= 1.5 cm in |
| 2:32.4-2:32.5 | 45 | teo | contact-inside | high | left palm ~4.8 cm inside the teddy (suspected; see the clipping gate) | <= 1.5 cm in |
| 2:32.6-2:33.0 | 45 | teo | contact-hover | high | left palm 11.1 cm above the teddy during a declared touch | palm surface within 1.5 cm of the touched surface (high >= 3) |
| 2:33.8-2:34.3 | 45 | granny | contact-hover | high | right palm 8.5 cm above the blanket during a declared touch | palm surface within 1.5 cm of the touched surface (high >= 3) |
| 2:34.8-2:35.3 | 45 | granny | contact-hover | high | right palm 680.8 cm above the blanket during a declared touch | palm surface within 1.5 cm of the touched surface (high >= 3) |

Not measured: Finger placement on the surface (only the palm point is measured). Touches of a person's own body (hand on heart) are not classified here; the clipping gate reports hands inside clothes.
