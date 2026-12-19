# V1 validation: episode 63: FAIL (PARTIAL: only attachment, 12 fps)

**MANDATORY** for this film (projects/ep63-baa-baa-black-sheep/v1-validation.json). Made 2026-12-18T21:14:11.597Z in 120 s: 2156 frames at 12 fps, 0:00.0-2:59.6, page runtime (window.__sceneEngine.glow) (page). Counts: 1 critical, 4 high, 11 medium, 0 low.

Thresholds and their sources: tools/checks/v1-validation/README.md. Numbers never replace the watched strips (CLAUDE.md rule 13).

| Area | Status | Critical | High | Medium | Low |
|---|---|---|---|---|---|
| attachment | FAIL | 1 | 4 | 11 | 0 |

## attachment: FAIL

attachment: FAIL (1 critical, 4 high, 11 medium, 0 low); worst teo grip-gap 2:11.1-2:13.6: teddy 9.7 cm off teo's hands while carried

Numbers: `{"teddy":{"heldFrames":242,"worstGripCm":9.7,"worstGripAt":133.58,"floatCmMax":0,"holds":[{"who":"teo","hand":"both","t":[131.08,133.58],"lagFrames":1,"lagCorr":0.89,"slipCm":15.6},{"who":"teo","hand":"Left","t":[134.75,152.08],"lagFrames":0,"lagCorr":0.88,"slipCm":5.1}]},"blanket":{"heldFrames":24,"worstGripCm":3.8,"worstGripAt":27.33,"floatCmMax":0,"holds":[{"who":"granny","hand":"both","t":[25.5,27.33],"lagFrames":0,"lagCorr":1,"slipCm":3}]},"r1":{"heldFrames":1,"worstGripCm":0,"worstGripAt":null,"floatCmMax":0,"holds":[]},"b1":{"heldFrames":205,"worstGripCm":1.4,"worstGripAt":73.33,"floatCmMax":0,"holds":[{"who":"teo","hand":"Left","t":[73.08,85.33],"lagFrames":0,"lagCorr":1,"slipCm":3.3},{"who":"nico","hand":"Left","t":[86.5,91],"lagFrames":0,"lagCorr":1,"slipCm":0.7}]},"b2":{"heldFrames":214,"worstGripCm":1.1,"worstGripAt":88.5,"floatCmMax":0,"holds":[{"who":"teo","hand":"Right","t":[73.83,88.92],"lagFrames":0,"lagCorr":0.99,"slipCm":2.8},{"who":"ama","hand":"Right","t":[90.08,92.5],"lagFrames":0,"lagCorr":0.9,"slipCm":1.4}]},"y1":{"heldFrames":71,"worstGripCm":0,"worstGripAt":null,"floatCmMax":24.8,"holds":[{"who":"ama","hand":"Right","t":[122.42,128.17],"lagFrames":0,"lagCorr":1,"slipCm":0.9}]},"y2":{"heldFrames":91,"worstGripCm":0,"worstGripAt":null,"floatCmMax":31.1,"holds":[{"who":"ama","hand":"Left","t":[122.75,130.17],"lagFrames":0,"lagCorr":1,"slipCm":1.3}]},"y3":{"heldFrames":94,"worstGripCm":0,"worstGripAt":null,"floatCmMax":0,"holds":[{"who":"nico","hand":"Right","t":[124.33,132],"lagFrames":0,"lagCorr":1,"slipCm":0.6}]}}`

| When | Shot | Who | Issue | Severity | Measured | Threshold |
|---|---|---|---|---|---|---|
| 0:27.2-0:27.3 | 8 | granny | grip-gap | high | blanket 3.8 cm off granny's hands while carried | palm surface <= 1.5 cm from the object (high >= 3; user: <= 3 cm) |
| 0:30.2-0:30.4 | 9 | r1 | release-snap | medium | r1 moves 32.8 cm in the 2 frames after granny lets go | <= 1 cm (it is already resting when released) |
| 1:13.1-1:25.3 | 20 | teo | grip-slip | medium | b1: palm-to-surface distance changes 3.3 cm during one hold | <= 3 cm p-p (the object does not move in the hand) |
| 1:33.3-1:33.5 | 28 | b2 | release-snap | medium | b2 moves 5.3 cm in the 2 frames after ama lets go | <= 1 cm (it is already resting when released) |
| 2:01.4-2:02.0 | 36 | b2 | sunk-object | medium | b2 bottom 38.2 cm below the surface it rests on | <= 1.5 cm |
| 2:03.5-2:03.8 | 36 | b1 | sunk-object | medium | b1 bottom 3.9 cm below the surface it rests on | <= 1.5 cm |
| 2:09.8-2:10.3 | 38 | y1 | sunk-object | medium | y1 bottom 4.6 cm below the surface it rests on | <= 1.5 cm |
| 2:10.3-2:32.8 | 38 | y1 | floating-object | high | y1 rests 24.8 cm above the surface below it, not held | <= 1.5 cm above its support when put down |
| 2:11.0-2:59.6 | 38 | y2 | floating-object | high | y2 rests 31.1 cm above the surface below it, not held | <= 1.5 cm above its support when put down |
| 2:11.1-2:13.6 | 38 | teo | grip-gap | critical | teddy 9.7 cm off teo's hands while carried | palm surface <= 1.5 cm from the object (high >= 3; user: <= 3 cm) |
| 2:11.1-2:13.6 | 38 | teo | object-lag | high | teddy follows teo's hand 1 frame(s) late (velocity corr 0.89) | a held object moves in the same frame as the hand (lag 0) |
| 2:11.1-2:13.6 | 38 | teo | grip-slip | medium | teddy: palm-to-surface distance changes 15.6 cm during one hold | <= 3 cm p-p (the object does not move in the hand) |
| 2:12.8-2:59.6 | 39 | y3 | sunk-object | medium | y3 bottom 26.2 cm below the surface it rests on | <= 1.5 cm |
| 2:14.8-2:32.1 | 39 | teo | grip-slip | medium | teddy: palm-to-surface distance changes 5.1 cm during one hold | <= 3 cm p-p (the object does not move in the hand) |
| 2:32.9-2:59.6 | 45 | y1 | sunk-object | medium | y1 bottom 4.3 cm below the surface it rests on | <= 1.5 cm |
| 2:35.3-2:59.6 | 45 | blanket | sunk-object | medium | blanket bottom 6.6 cm below the surface it rests on | <= 1.5 cm |

Not measured: Finger closure round a held object (no finger contact model): close stills.
