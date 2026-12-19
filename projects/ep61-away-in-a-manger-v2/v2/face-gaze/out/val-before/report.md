# V1 validation: episode 61: FAIL (PARTIAL: only gaze,faces)

Advisory for this film (not declared). Made 2026-12-17T21:18:23.537Z in 50 s: 6935 frames at 24 fps, 0:00.0-4:48.9, Manger61Stage (Motion Lab cast) (node). Counts: 11 critical, 93 high, 180 medium, 0 low.

Thresholds and their sources: tools/checks/v1-validation/README.md. Numbers never replace the watched strips (CLAUDE.md rule 13).

| Area | Status | Critical | High | Medium | Low |
|---|---|---|---|---|---|
| gaze | FAIL | 11 | 88 | 173 | 0 |
| faces | FAIL | 0 | 5 | 7 | 0 |

## gaze: FAIL

gaze: FAIL (11 critical, 88 high, 173 medium, 0 low); worst mary head-snap 0:23.2-0:23.3: head turns at 751 deg/s

Numbers: `{"mary":{"targetFrames":6543,"hitRate":0.04,"headHitRate":0.07,"gazeFrom":"eyes","tolDeg":12,"medianErrDeg":25.7,"switches":23,"latencyMedianS":1.42,"eyeTargetCorr":0.03,"headSpeedMax":750.9},"joseph":{"targetFrames":6074,"hitRate":0.29,"headHitRate":0.91,"gazeFrom":"eyes","tolDeg":12,"medianErrDeg":14.3,"switches":36,"latencyMedianS":0.46,"headSpeedMax":601.3},"ama":{"targetFrames":5344,"hitRate":0.64,"headHitRate":0.81,"gazeFrom":"eyes","tolDeg":12,"medianErrDeg":8.8,"switches":130,"latencyMedianS":0,"eyeTargetCorr":0.07,"headSpeedMax":1150.5},"pip":{"targetFrames":5428,"hitRate":0.62,"headHitRate":0.87,"gazeFrom":"eyes","tolDeg":12,"medianErrDeg":9.4,"switches":122,"latencyMedianS":0.13,"eyeTargetCorr":-0.05,"headSpeedMax":1220},"teo":{"targetFrames":5291,"hitRate":0.34,"headHitRate":0.47,"gazeFrom":"eyes","tolDeg":12,"medianErrDeg":25.3,"switches":112,"latencyMedianS":0.17,"eyeTargetCorr":-0.05,"headSpeedMax":1231.4}}`

| When | Shot | Who | Issue | Severity | Measured | Threshold |
|---|---|---|---|---|---|---|
| 0:00.0-4:48.9 |  | mary | gaze-hit-rate | high | eyes (estimated from shape keys) on the declared target in 4% of settled frames (head within 20 deg: 7%) | >= 80% within 12 deg (eyes) |
| 0:00.0-4:48.9 |  | teo | gaze-hit-rate | high | eyes (estimated from shape keys) on the declared target in 34% of settled frames (head within 20 deg: 47%) | >= 80% within 12 deg (eyes) |
| 0:00.0-4:48.9 |  | mary | eyes-not-tracking | medium | eye yaw follows the target's direction at corr 0.03: the eyes wander on their own | corr >= 0.3 (target-based eyes: the eyes lead and hold the target) |
| 0:00.0-0:14.5 | 1 | mary | head-shake | medium | head yaw reverses 4 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:00.0-4:48.9 |  | joseph | gaze-hit-rate | medium | eyes (estimated from shape keys) on the declared target in 29% of settled frames (head within 20 deg: 91%) | >= 80% within 12 deg (eyes) |
| 0:00.0-4:48.9 |  | ama | gaze-hit-rate | medium | eyes (estimated from shape keys) on the declared target in 64% of settled frames (head within 20 deg: 81%) | >= 80% within 12 deg (eyes) |
| 0:00.0-4:48.9 |  | ama | eyes-not-tracking | medium | eye yaw follows the target's direction at corr 0.07: the eyes wander on their own | corr >= 0.3 (target-based eyes: the eyes lead and hold the target) |
| 0:00.0-4:48.9 |  | pip | gaze-hit-rate | medium | eyes (estimated from shape keys) on the declared target in 62% of settled frames (head within 20 deg: 87%) | >= 80% within 12 deg (eyes) |
| 0:00.0-4:48.9 |  | pip | eyes-not-tracking | medium | eye yaw follows the target's direction at corr -0.05: the eyes wander on their own | corr >= 0.3 (target-based eyes: the eyes lead and hold the target) |
| 0:00.0-0:03.5 | 1 | pip | head-shake | medium | head yaw reverses 4 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:00.0-4:48.9 |  | teo | eyes-not-tracking | medium | eye yaw follows the target's direction at corr -0.05: the eyes wander on their own | corr >= 0.3 (target-based eyes: the eyes lead and hold the target) |
| 0:00.3-0:03.3 | 1 | ama | gaze-latency | high | never reaches point(-8.4,0.15,4.9) within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:00.3-0:02.8 | 1 | pip | gaze-latency | high | takes 2.5 s to look at point(-10.5,0.55,2.4) | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:00.3-0:03.3 | 1 | teo | gaze-latency | high | never reaches point(-9.45,0.12,3.85) within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:00.3-0:01.8 | 1 | mary | gaze-latency | medium | takes 1.42 s to look at baby | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:01.1-0:12.6 | 1 | teo | gaze-off-target | high | looks 55.5 deg away from point(-9.45,0.12,3.85) (eyes) | <= 12 deg once settled (0.8 s) |
| 0:01.1-0:07.5 | 1 | ama | gaze-off-target | medium | looks 35.7 deg away from point(-8.4,0.15,4.9) (eyes) | <= 12 deg once settled (0.8 s) |
| 0:01.1-0:02.7 | 1 | pip | gaze-off-target | medium | looks 36.2 deg away from point(-10.5,0.55,2.4) (eyes) | <= 12 deg once settled (0.8 s) |
| 0:01.9-0:03.5 | 1 | mary | gaze-off-target | medium | looks 44.8 deg away from baby (eyes) | <= 12 deg once settled (0.8 s) |
| 0:07.5-0:10.8 | 2 | ama | gaze-latency | high | never reaches pip within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:07.6-0:07.7 | 3 | ama | head-snap | high | head turns at 376 deg/s | <= 300 deg/s |
| 0:08.4-0:10.0 | 3 | mary | gaze-off-target | medium | looks 45.6 deg away from baby (eyes) | <= 12 deg once settled (0.8 s) |
| 0:08.7-0:12.0 | 3 | ama | gaze-off-target | high | looks 137.8 deg away from pip (eyes) | <= 12 deg once settled (0.8 s) |
| 0:09.2-0:11.7 | 3 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:11.0-0:13.5 | 3 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:12.0-0:15.0 | 4 | ama | gaze-latency | high | never reaches teo within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:12.3-0:16.0 | 4 | pip | gaze-off-target | high | looks 91 deg away from gift:loaf (eyes) | <= 12 deg once settled (0.8 s) |
| 0:12.8-0:16.0 | 4 | ama | gaze-off-target | high | looks 136.4 deg away from teo (eyes) | <= 12 deg once settled (0.8 s) |
| 0:13.0-0:16.0 | 4 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:13.1-0:17.7 | 4 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:13.9-0:15.4 | 4 | mary | gaze-off-target | medium | looks 44.4 deg away from baby (eyes) | <= 12 deg once settled (0.8 s) |
| 0:14.0-0:16.3 | 4 | teo | gaze-latency | high | takes 2.25 s to look at gift:toy | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:14.8-0:16.0 | 4 | teo | gaze-off-target | high | looks 52.5 deg away from gift:toy (eyes) | <= 12 deg once settled (0.8 s) |
| 0:15.8-0:31.6 | 4 | mary | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:16.0-0:19.0 | 4 | ama | gaze-latency | high | never reaches gift:posy within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:16.1-0:16.2 | 5 | pip | head-snap | high | head turns at 303 deg/s | <= 300 deg/s |
| 0:16.7-0:19.8 | 5 | pip | gaze-latency | high | never reaches point(0,1.2,-5.5) within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:16.8-0:29.6 | 5 | ama | gaze-off-target | high | looks 88.6 deg away from gift:posy (eyes) | <= 12 deg once settled (0.8 s) |
| 0:18.8-0:23.3 | 5 | pip | gaze-off-target | medium | looks 34 deg away from point(0,1.2,-5.5) (eyes) | <= 12 deg once settled (0.8 s) |
| 0:19.0-0:21.2 | 5 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:20.4-0:22.0 | 5 | mary | gaze-off-target | medium | looks 42.3 deg away from baby (eyes) | <= 12 deg once settled (0.8 s) |
| 0:21.6-0:24.3 | 6 | joseph | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:22.6-0:24.2 | 6 | joseph | gaze-latency | high | takes 1.54 s to look at mary | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:23.0-0:27.2 | 6 | mary | gaze-latency | high | never reaches joseph within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:23.2-0:23.3 | 6 | mary | head-snap | critical | head turns at 751 deg/s | <= 300 deg/s |
| 0:23.7-0:25.4 | 6 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:24.4-0:24.6 | 6 | mary | head-snap | high | head turns at 559 deg/s | <= 300 deg/s |
| 0:24.9-0:26.4 | 6 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:25.0-0:27.4 | 7 | mary | gaze-off-target | medium | looks 44.9 deg away from baby (eyes) | <= 12 deg once settled (0.8 s) |
| 0:26.2-0:27.2 | 7 | teo | gaze-off-target | medium | looks 26.3 deg away from ama (eyes) | <= 12 deg once settled (0.8 s) |
| 0:26.3-0:30.0 | 7 | pip | gaze-off-target | medium | looks 34.7 deg away from point(0,1.2,-5.5) (eyes) | <= 12 deg once settled (0.8 s) |
| 0:28.2-0:30.7 | 7 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:28.4-0:30.8 | 7 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:28.6-0:28.8 | 8 | mary | head-snap | high | head turns at 348 deg/s | <= 300 deg/s |
| 0:29.7-0:29.8 | 8 | ama | head-snap | critical | head turns at 1037 deg/s | <= 300 deg/s |
| 0:30.2-0:33.2 | 8 | mary | gaze-latency | high | never reaches baby within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:31.0-1:23.3 | 8 | mary | gaze-off-target | medium | looks 39.5 deg away from baby (eyes) | <= 12 deg once settled (0.8 s) |
| 0:31.9-0:33.1 | 8 | teo | gaze-off-target | medium | looks 33.2 deg away from point(0,1.2,-5.5) (eyes) | <= 12 deg once settled (0.8 s) |
| 0:32.7-0:35.8 | 8 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:33.7-0:36.4 | 9 | pip | gaze-latency | high | takes 2.67 s to look at star | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:34.8-0:36.3 | 9 | pip | gaze-off-target | medium | looks 34.9 deg away from star (eyes) | <= 12 deg once settled (0.8 s) |
| 0:35.5-0:35.6 | 9 | teo | head-snap | high | head turns at 333 deg/s | <= 300 deg/s |
| 0:36.3-0:37.5 | 10 | joseph | gaze-off-target | medium | looks 20.8 deg away from baby (eyes) | <= 12 deg once settled (0.8 s) |
| 0:36.9-0:43.7 | 10 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:37.0-0:41.6 | 10 | pip | gaze-latency | high | never reaches teo within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:37.0-0:38.8 | 10 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:37.5-0:37.5 | 10 | pip | head-snap | high | head turns at 338 deg/s | <= 300 deg/s |
| 0:38.0-0:41.5 | 10 | teo | gaze-latency | high | never reaches gift:toy within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:38.4-0:40.0 | 10 | pip | gaze-off-target | medium | looks 40.6 deg away from teo (eyes) | <= 12 deg once settled (0.8 s) |
| 0:38.5-0:38.5 | 10 | teo | head-snap | high | head turns at 362 deg/s | <= 300 deg/s |
| 0:38.6-0:40.9 | 10 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:39.4-0:42.0 | 10 | teo | gaze-off-target | high | looks 82.1 deg away from gift:toy (eyes) | <= 12 deg once settled (0.8 s) |
| 0:39.4-0:41.6 | 10 | joseph | gaze-off-target | medium | looks 20 deg away from baby (eyes) | <= 12 deg once settled (0.8 s) |
| 0:40.3-0:43.5 | 11 | ama | gaze-latency | high | never reaches teo within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:40.3-0:40.5 | 11 | teo | head-snap | high | head turns at 357 deg/s | <= 300 deg/s |
| 0:40.4-0:40.5 | 11 | ama | head-snap | high | head turns at 352 deg/s | <= 300 deg/s |
| 0:41.4-0:47.8 | 11 | ama | gaze-off-target | high | looks 51.4 deg away from teo (eyes) | <= 12 deg once settled (0.8 s) |
| 0:42.0-0:42.1 | 11 | teo | head-snap | critical | head turns at 855 deg/s | <= 300 deg/s |
| 0:42.2-0:43.8 | 11 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:43.1-0:46.0 | 11 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:44.5-0:46.8 | 12 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:48.1-0:48.2 | 13 | pip | head-snap | high | head turns at 422 deg/s | <= 300 deg/s |
| 0:48.2-0:51.2 | 13 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:48.7-0:48.8 | 13 | ama | head-snap | high | head turns at 456 deg/s | <= 300 deg/s |
| 0:48.7-0:50.6 | 13 | teo | gaze-off-target | medium | looks 21.5 deg away from point(0,1.2,-5.5) (eyes) | <= 12 deg once settled (0.8 s) |
| 0:51.4-0:52.5 | 14 | pip | gaze-off-target | medium | looks 22.1 deg away from teo (eyes) | <= 12 deg once settled (0.8 s) |
| 0:51.9-1:22.2 | 14 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:53.1-0:54.8 | 14 | pip | gaze-latency | high | never reaches cow within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:53.4-1:24.8 | 14 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:53.6-0:54.8 | 14 | joseph | gaze-off-target | medium | looks 19.4 deg away from baby (eyes) | <= 12 deg once settled (0.8 s) |
| 0:53.7-1:07.5 | 14 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:58.4-0:59.5 | 16 | joseph | gaze-off-target | medium | looks 20.9 deg away from baby (eyes) | <= 12 deg once settled (0.8 s) |
| 1:05.0-1:07.3 | 18 | mary | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:08.1-1:10.8 | 18 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:09.4-1:12.7 | 19 | ama | gaze-latency | high | never reaches star within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:09.4-1:12.3 | 19 | pip | gaze-latency | high | never reaches star within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:09.4-1:12.3 | 19 | teo | gaze-latency | high | never reaches star within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:10.2-1:10.5 | 19 | joseph | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:10.3-1:12.4 | 19 | ama | gaze-off-target | medium | looks 34.8 deg away from star (eyes) | <= 12 deg once settled (0.8 s) |
| 1:10.3-1:12.0 | 19 | pip | gaze-off-target | medium | looks 44 deg away from star (eyes) | <= 12 deg once settled (0.8 s) |
| 1:10.3-1:12.0 | 19 | teo | gaze-off-target | medium | looks 41.5 deg away from star (eyes) | <= 12 deg once settled (0.8 s) |
| 1:11.8-1:40.3 | 19 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:11.9-1:23.2 | 19 | joseph | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:25.4-1:35.8 | 23 | joseph | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:25.6-1:26.6 | 23 | joseph | gaze-latency | high | never reaches ama within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:26.4-1:26.7 | 24 | ama | gaze-latency | high | never reaches the new target within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:26.5-1:40.7 | 24 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:26.6-1:26.8 | 24 | joseph | head-snap | high | head turns at 348 deg/s | <= 300 deg/s |
| 1:27.6-1:27.7 | 24 | pip | head-snap | high | head turns at 355 deg/s | <= 300 deg/s |
| 1:28.8-1:40.5 | 24 | mary | gaze-off-target | medium | looks 30.6 deg away from baby (eyes) | <= 12 deg once settled (0.8 s) |
| 1:29.4-1:40.0 | 24 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:38.4-1:40.4 | 26 | joseph | gaze-latency | high | takes 2 s to look at baby | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:39.9-1:40.0 | 27 | ama | head-snap | high | head turns at 343 deg/s | <= 300 deg/s |
| 1:40.5-1:44.6 | 27 | mary | gaze-latency | high | never reaches ama within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:40.6-1:40.7 | 27 | mary | head-snap | high | head turns at 333 deg/s | <= 300 deg/s |
| 1:41.4-1:44.4 | 27 | joseph | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:42.0-1:42.0 | 28 | mary | head-snap | high | head turns at 340 deg/s | <= 300 deg/s |
| 1:42.1-1:43.7 | 28 | teo | gaze-off-target | medium | looks 19.9 deg away from baby (eyes) | <= 12 deg once settled (0.8 s) |
| 1:42.1-1:44.0 | 28 | joseph | gaze-off-target | medium | looks 29 deg away from baby (eyes) | <= 12 deg once settled (0.8 s) |
| 1:42.5-2:15.1 | 28 | mary | gaze-off-target | medium | looks 33.4 deg away from baby (eyes) | <= 12 deg once settled (0.8 s) |
| ... 152 more in report.json | | | | | | |

Not measured: Gaze needs declared intent: frames without a look target are only checked for range, speed and shaking. Eye direction from the eye-look shape keys uses an estimated degrees-per-weight (README); confirm with close stills.

## faces: FAIL

faces: FAIL (0 critical, 5 high, 7 medium, 0 low); worst joseph frozen-face 0:00.0-1:23.3: no expression change for 83.3 s (smile, brows, eyes, mouth)

Numbers: `{"mary":{"age":"adult","blinks":92,"perMin":19.1,"closures":0,"longestGapS":5.4,"expressionStates":4,"statesPerMin":0.8,"lipLagMs":-42,"lipCorr":0.943,"lipCorrAt0":0.867,"lines":[{"t":[16.7,24.9],"lagMs":-42,"corr":0.94,"coverage":0.97},{"t":[24.9,32.46],"lagMs":-42,"corr":0.95,"coverage":0.99},{"t":[32.46,40],"lagMs":-42,"corr":0.92,"coverage":0.99},{"t":[40,47.84],"lagMs":-42,"corr":0.95,"coverage":0.98},{"t":[49.28,57.24],"lagMs":-42,"corr":0.95,"coverage":0.95},{"t":[57.24,65],"lagMs":-42,"corr":0.96,"coverage":0.96},{"t":[65,72.44],"lagMs":-42,"corr":0.96,"coverage":0.98},{"t":[72.44,80.74],"lagMs":-42,"corr":0.93,"coverage":0.94},{"t":[86.38,93.74],"lagMs":-33,"corr":0.94,"coverage":0.96},{"t":[94.44,101.4],"lagMs":-42,"corr":0.96,"coverage":1},{"t":[101.4,108.96],"lagMs":-42,"corr":0.93,"coverage":0.99},{"t":[108.96,117.12],"lagMs":-42,"corr":0.97,"coverage":1},{"t":[118.4,126.12],"lagMs":-50,"corr":0.94,"coverage":0.93},{"t":[126.12,134.08],"lagMs":-42,"corr":0.96,"coverage":1},{"t":[134.08,141.58],"lagMs":-42,"corr":0.96,"coverage":0.98},{"t":[142,149.8],"lagMs":-42,"corr":0.92,"coverage":0.96},{"t":[151.48,159.26],"lagMs":-42,"corr":0.93,"coverage":0.93},{"t":[159.8,166.86],"lagMs":-42,"corr":0.95,"coverage":1},{"t":[166.86,174.54],"lagMs":-42,"corr":0.95,"coverage":0.99},{"t":[174.54,182.6],"lagMs":-42,"corr":0.97,"coverage":1},{"t":[183.54,191.82],"lagMs":-42,"corr":0.91,"coverage":0.98},{"t":[192.44,199.62],"lagMs":-50,"corr":0.93,"coverage":0.92},{"t":[199.62,207.06],"lagMs":-42,"corr":0.91,"coverage":0.97},{"t":[207.52,215.04],"lagMs":-42,"corr":0.92,"coverage":0.99},{"t":[217.34,224.72],"lagMs":-42,"corr":0.95,"coverage":0.99},{"t":[224.72,232.4],"lagMs":-42,"corr":0.97,"coverage":0.98},{"t":[232.4,240.18],"lagMs":-42,"corr":0.94,"coverage":0.98},{"t":[240.72,248.16],"lagMs":-42,"corr":0.93,"coverage":0.97},{"t":[249.64,257.78],"lagMs":-42,"corr":0.95,"coverage":0.97},{"t":[257.78,265.78],"lagMs":-42,"corr":0.95,"coverage":0.94},{"t":[265.78,273.74],"lagMs":-42,"corr":0.95,"coverage":0.93},{"t":[273.74,283.54],"lagMs":-42,"corr":0.95,"coverage":0.96}]},"joseph":{"age":"adult","blinks":84,"perMin":17.4,"closures":0,"longestGapS":5.5,"expressionStates":3,"statesPerMin":0.6},"ama":{"age":"child","blinks":87,"perMin":18.1,"closures":0,"longestGapS":5.5,"expressionStates":10,"statesPerMin":2.1},"pip":{"age":"child","blinks":89,"perMin":18.5,"closures":0,"longestGapS":5.5,"expressionStates":12,"statesPerMin":2.5},"teo":{"age":"toddler","blinks":86,"perMin":17.9,"closures":0,"longestGapS":5.5,"expressionStates":13,"statesPerMin":2.7},"blinkSync":{"mary+joseph":0.05,"mary+ama":0.07,"mary+pip":0.06,"mary+teo":0.05,"joseph+ama":0.06,"joseph+pip":0.04,"joseph+teo":0.06,"ama+pip":0.06,"ama+teo":0.05,"pip+teo":0.08},"baby":{"eyesOpenS":85.9,"blinks":8,"perOpenMin":5.59}}`

| When | Shot | Who | Issue | Severity | Measured | Threshold |
|---|---|---|---|---|---|---|
| 0:00.0-1:23.3 | 1 | joseph | frozen-face | high | no expression change for 83.3 s (smile, brows, eyes, mouth) | the face changes within 8 s (>= 0.02/s summed weight; 20 s = high) |
| 0:00.0-0:16.7 | 1 | mary | frozen-face | medium | no expression change for 16.7 s (smile, brows, eyes, mouth) | the face changes within 8 s (>= 0.02/s summed weight; 20 s = high) |
| 0:00.0-0:10.8 | 1 | pip | frozen-face | medium | no expression change for 10.8 s (smile, brows, eyes, mouth) | the face changes within 8 s (>= 0.02/s summed weight; 20 s = high) |
| 0:00.0-0:14.3 | 1 | teo | frozen-face | medium | no expression change for 14.3 s (smile, brows, eyes, mouth) | the face changes within 8 s (>= 0.02/s summed weight; 20 s = high) |
| 0:12.3-0:33.7 | 4 | ama | frozen-face | high | no expression change for 21.4 s (smile, brows, eyes, mouth) | the face changes within 8 s (>= 0.02/s summed weight; 20 s = high) |
| 0:13.4-0:33.7 | 4 | pip | frozen-face | high | no expression change for 20.3 s (smile, brows, eyes, mouth) | the face changes within 8 s (>= 0.02/s summed weight; 20 s = high) |
| 0:16.4-0:33.7 | 5 | teo | frozen-face | medium | no expression change for 17.3 s (smile, brows, eyes, mouth) | the face changes within 8 s (>= 0.02/s summed weight; 20 s = high) |
| 1:26.8-2:44.3 | 24 | joseph | frozen-face | high | no expression change for 77.5 s (smile, brows, eyes, mouth) | the face changes within 8 s (>= 0.02/s summed weight; 20 s = high) |
| 2:46.4-4:48.9 | 44 | joseph | frozen-face | high | no expression change for 100.8 s (smile, brows, eyes, mouth) | the face changes within 8 s (>= 0.02/s summed weight; 20 s = high) |
| 3:26.5-3:40.2 | 53 | teo | frozen-face | medium | no expression change for 13.7 s (smile, brows, eyes, mouth) | the face changes within 8 s (>= 0.02/s summed weight; 20 s = high) |
| 3:55.0-4:03.4 | 60 | teo | frozen-face | medium | no expression change for 8.4 s (smile, brows, eyes, mouth) | the face changes within 8 s (>= 0.02/s summed weight; 20 s = high) |
| 4:27.7-4:46.3 | 70 | teo | frozen-face | medium | no expression change for 9.8 s (smile, brows, eyes, mouth) | the face changes within 8 s (>= 0.02/s summed weight; 20 s = high) |

Not measured: Lip-sync is measured against client/src/engine/manger61-data.json env60 (the vocal envelope the mouth track reads); viseme SHAPES (which vowel) are judged in close stills.
