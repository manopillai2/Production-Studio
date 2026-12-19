# V1 validation: episode 61: FAIL (PARTIAL: only animals, 12 fps)

Advisory for this film (not declared). Made 2026-12-18T00:17:36.324Z in 52 s: 3468 frames at 12 fps, 0:00.0-4:48.9, Manger61Stage (Motion Lab cast) (node). Counts: 0 critical, 1 high, 3 medium, 3 low.

Thresholds and their sources: tools/checks/v1-validation/README.md. Numbers never replace the watched strips (CLAUDE.md rule 13).

| Area | Status | Critical | High | Medium | Low |
|---|---|---|---|---|---|
| animals | FAIL | 0 | 1 | 3 | 3 |

## animals: FAIL

animals: FAIL (0 critical, 1 high, 3 medium, 3 low); worst lamb paw-floating 0:00.0-3:06.2: FL hoof 7.6 cm above the floor while standing

Numbers: `{"biscuit":{"species":"dog","footHeightCm":{"FL":{"min":0,"max":2.7},"FR":{"min":0,"max":2.3},"BL":{"min":0,"max":2.2},"BR":{"min":0,"max":2.8}},"breathsPerMin":[24,24,24,26.7,23.2,22.5,22.5,21.8,21.8,21.8,21.8,17.1,16,16],"silentWindows":0,"headSpeedMax":233.2,"reactionsPerMin":10.12},"pepper":{"species":"cat","footHeightCm":{"FL":null,"FR":null,"BL":null,"BR":null},"breathsPerMin":[21.8,21.8,21.8,21.8,21.8,25.7,21.8,21.8,21.8,21.8,21.8,21.8,21.8,21.8,21.8],"silentWindows":0,"headSpeedMax":118.4,"reactionsPerMin":36.92},"cow":{"species":"cow","footHeightCm":{"FL":{"min":0,"max":0},"FR":{"min":0,"max":0},"BL":{"min":0,"max":0.3},"BR":{"min":0,"max":0}},"breathsPerMin":[28.8,28.8,28.8,28.8,27.7,28.8,28.8,28.8,30,30,30,30,27.7,26.7,26.7],"silentWindows":0,"headSpeedMax":62.6,"reactionsPerMin":10.91},"lamb":{"species":"sheep","footHeightCm":{"FL":{"min":0,"max":7.6},"FR":{"min":0,"max":5.2},"BL":{"min":0,"max":5.2},"BR":{"min":0,"max":5.2}},"breathsPerMin":[27.7,28.8,28.8,30,30,30,30,30,30,34.3,72,28.8,27.7,21.8,21.8],"silentWindows":0,"headSpeedMax":99.7,"reactionsPerMin":14.15},"baby":{"species":"baby","breathsPerMin":[32.7,34.3,34.3,34.3,34.3,34.3,34.3,34.3,34.3,34.3,34.3,36,34.3],"silentWindows":0,"headSpeedMax":0}}`

| When | Shot | Who | Issue | Severity | Measured | Threshold |
|---|---|---|---|---|---|---|
| 0:00.0-3:06.2 | 1 | lamb | paw-floating | high | FL hoof 7.6 cm above the floor while standing | planted feet within 2 cm of the floor |
| 0:35.0-0:41.9 | 9 | baby | doll-still | medium | no head, face or hand movement for 7 s (breathing only) | small sleeping movements at least every 6 s |
| 1:40.0-2:00.0 | 27 | pepper | breath-irregular | low | no steady breathing rhythm (autocorrelation 0.27) | a regular rhythm (autocorrelation >= 0.5) |
| 3:00.0-3:06.2 | 47 | lamb | breath-irregular | low | no steady breathing rhythm (autocorrelation 0.1) | a regular rhythm (autocorrelation >= 0.5) |
| 3:06.3-3:07.4 | 48 | lamb | walk-support | medium | fewer than 2 feet on the floor while walking | >= 2 feet down in a walk (duty factor > 0.5, Hildebrand 1965) |
| 3:08.8-3:09.8 | 48 | lamb | paw-floating | medium | FL hoof 2.8 cm above the floor while standing | planted feet within 2 cm of the floor |
| 3:08.8-3:28.8 | 48 | lamb | breath-irregular | low | no steady breathing rhythm (autocorrelation 0.17) | a regular rhythm (autocorrelation >= 0.5) |

Not measured: Species-typical gait (diagonal-pair walk, hoof placement order) beyond foot support; ear and tail expressiveness quality: strips. Birds (doves) are not measured.
