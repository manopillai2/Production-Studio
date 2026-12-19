# V1 validation: episode 61: FAIL (PARTIAL: only animals)

Advisory for this film (not declared). Made 2026-12-18T00:25:15.448Z in 79 s: 6935 frames at 24 fps, 0:00.0-4:48.9, Manger61Stage (Motion Lab cast) (node). Counts: 0 critical, 1 high, 3 medium, 1 low.

Thresholds and their sources: tools/checks/v1-validation/README.md. Numbers never replace the watched strips (CLAUDE.md rule 13).

| Area | Status | Critical | High | Medium | Low |
|---|---|---|---|---|---|
| animals | FAIL | 0 | 1 | 3 | 1 |

## animals: FAIL

animals: FAIL (0 critical, 1 high, 3 medium, 1 low); worst lamb paw-floating 3:05.0-3:06.2: BL hoof 5.1 cm above the floor while standing

Numbers: `{"biscuit":{"species":"dog","footHeightCm":{"FL":{"min":0,"max":3},"FR":{"min":0,"max":2.3},"BL":{"min":0,"max":2.2},"BR":{"min":0,"max":3.1}},"breathsPerMin":[24,24,24,26.7,23.2,22.5,22.2,21.8,21.8,21.8,22.2,17.1,16,16],"silentWindows":0,"headSpeedMax":233.7,"reactionsPerMin":10.12},"pepper":{"species":"cat","footHeightCm":{"FL":null,"FR":null,"BL":null,"BR":null},"breathsPerMin":[22.2,22.2,21.8,22.2,22.2,25.7,22.2,22.2,21.8,21.8,22.2,22.2,21.8,22.2,21.8],"silentWindows":0,"headSpeedMax":121.8,"reactionsPerMin":37.4},"cow":{"species":"cow","footHeightCm":{"FL":{"min":-1.5,"max":-1.4},"FR":{"min":-1.5,"max":-1.4},"BL":{"min":-1.6,"max":-1.6},"BR":{"min":-1.6,"max":-1.6}},"breathsPerMin":[],"silentWindows":15,"headSpeedMax":60.8,"reactionsPerMin":9.38},"lamb":{"species":"sheep","footHeightCm":{"FL":{"min":-1,"max":5.1},"FR":{"min":-1,"max":5.1},"BL":{"min":-0.8,"max":5.1},"BR":{"min":-0.8,"max":5.1}},"breathsPerMin":[28.2,28.8,28.8,29.4,30,30,30,30,30,30.6,30.6,28.8,27.7,22.2,22.2],"silentWindows":0,"headSpeedMax":161.7,"reactionsPerMin":13.56},"baby":{"species":"baby","breathsPerMin":[32.7,34.3,34.3,34.3,35.1,35.1,34.3,33.5,34.3,34.3,34.3,35.1,34.3],"silentWindows":0,"headSpeedMax":0}}`

| When | Shot | Who | Issue | Severity | Measured | Threshold |
|---|---|---|---|---|---|---|
| 0:00.0-4:48.9 | 1 | cow | no-breathing | medium | no breathing motion (chest/body signal p-p 3.4e-9) | visible breathing at 26-50 breaths/min (cow) |
| 0:35.0-0:42.0 | 9 | baby | doll-still | medium | no head, face or hand movement for 7 s (breathing only) | small sleeping movements at least every 6 s |
| 1:40.0-2:00.0 | 27 | pepper | breath-irregular | low | no steady breathing rhythm (autocorrelation 0.26) | a regular rhythm (autocorrelation >= 0.5) |
| 3:05.0-3:06.2 | 48 | lamb | paw-floating | high | BL hoof 5.1 cm above the floor while standing | planted feet within 2 cm of the floor |
| 3:06.3-3:07.4 | 48 | lamb | walk-support | medium | fewer than 2 feet on the floor while walking | >= 2 feet down in a walk (duty factor > 0.5, Hildebrand 1965) |

Not measured: Species-typical gait (diagonal-pair walk, hoof placement order) beyond foot support; ear and tail expressiveness quality: strips. Birds (doves) are not measured.
