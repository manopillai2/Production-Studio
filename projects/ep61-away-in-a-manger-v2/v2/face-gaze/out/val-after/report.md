# V1 validation: episode 61: FAIL (PARTIAL: only gaze,faces)

Advisory for this film (not declared). Made 2026-12-17T21:39:17.276Z in 57 s: 6935 frames at 24 fps, 0:00.0-4:48.9, Manger61Stage (Motion Lab cast) (node). Counts: 1 critical, 40 high, 132 medium, 0 low.

Thresholds and their sources: tools/checks/v1-validation/README.md. Numbers never replace the watched strips (CLAUDE.md rule 13).

| Area | Status | Critical | High | Medium | Low |
|---|---|---|---|---|---|
| gaze | FAIL | 1 | 40 | 132 | 0 |
| faces | PASS | 0 | 0 | 0 | 0 |

## gaze: FAIL

gaze: FAIL (1 critical, 40 high, 132 medium, 0 low); worst teo head-snap 3:13.5-3:13.6: head turns at 775 deg/s

Numbers: `{"mary":{"targetFrames":5199,"hitRate":0.94,"headHitRate":0.9,"gazeFrom":"eyes","tolDeg":12,"medianErrDeg":4,"switches":87,"latencyMedianS":0.54,"eyeTargetCorr":0.29,"headSpeedMax":349.2},"joseph":{"targetFrames":4419,"hitRate":0.94,"headHitRate":0.95,"gazeFrom":"eyes","tolDeg":12,"medianErrDeg":4.6,"switches":97,"latencyMedianS":0.04,"eyeTargetCorr":0.15,"headSpeedMax":243.2},"ama":{"targetFrames":4092,"hitRate":0.9,"headHitRate":0.83,"gazeFrom":"eyes","tolDeg":12,"medianErrDeg":3.7,"switches":81,"latencyMedianS":0.17,"eyeTargetCorr":0.51,"headSpeedMax":564.5},"pip":{"targetFrames":4284,"hitRate":0.85,"headHitRate":0.68,"gazeFrom":"eyes","tolDeg":12,"medianErrDeg":3,"switches":81,"latencyMedianS":0.54,"eyeTargetCorr":0.81,"headSpeedMax":463},"teo":{"targetFrames":3916,"hitRate":0.81,"headHitRate":0.64,"gazeFrom":"eyes","tolDeg":12,"medianErrDeg":6.5,"switches":80,"latencyMedianS":0.58,"eyeTargetCorr":0.61,"headSpeedMax":775.2}}`

| When | Shot | Who | Issue | Severity | Measured | Threshold |
|---|---|---|---|---|---|---|
| 0:00.0-0:03.0 | 1 | teo | gaze-latency | high | never reaches point(-9.45,0.12,3.85) within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:00.0-4:48.9 |  | mary | eyes-not-tracking | medium | eye yaw follows the target's direction at corr 0.29: the eyes wander on their own | corr >= 0.3 (target-based eyes: the eyes lead and hold the target) |
| 0:00.0-0:14.0 | 1 | mary | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:00.0-4:48.9 |  | joseph | eyes-not-tracking | medium | eye yaw follows the target's direction at corr 0.15: the eyes wander on their own | corr >= 0.3 (target-based eyes: the eyes lead and hold the target) |
| 0:00.8-0:02.8 | 1 | teo | gaze-off-target | medium | looks 43.1 deg away from point(-9.45,0.12,3.85) (eyes) | <= 12 deg once settled (0.8 s) |
| 0:04.5-0:07.2 | 2 | teo | gaze-latency | high | takes 2.71 s to look at point(-9.45,0.12,3.85) | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:05.4-0:06.6 | 2 | mary | gaze-latency | medium | takes 1.17 s to look at baby | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:07.5-0:08.2 | 2 | ama | gaze-latency | high | never reaches pip within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:09.0-0:12.0 | 3 | teo | gaze-latency | high | never reaches point(-9.45,0.12,3.85) within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:11.0-0:13.5 | 3 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:11.5-0:14.5 | 4 | pip | gaze-latency | high | never reaches gift:loaf within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:12.3-0:16.0 | 4 | pip | gaze-off-target | high | looks 45.7 deg away from gift:loaf (eyes) | <= 12 deg once settled (0.8 s) |
| 0:14.0-0:16.8 | 4 | teo | gaze-latency | high | takes 2.75 s to look at gift:toy | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:14.0-0:15.5 | 4 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:14.6-0:23.8 | 4 | mary | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:14.8-0:16.0 | 4 | teo | gaze-off-target | medium | looks 22.5 deg away from gift:toy (eyes) | <= 12 deg once settled (0.8 s) |
| 0:16.9-0:24.7 | 5 | ama | gaze-latency | high | never reaches gift:posy within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:17.8-0:20.3 | 5 | ama | gaze-off-target | high | looks 71.7 deg away from gift:posy (eyes) | <= 12 deg once settled (0.8 s) |
| 0:18.8-0:20.2 | 5 | pip | gaze-off-target | medium | looks 39.7 deg away from point(0,1.2,-5.5) (eyes) | <= 12 deg once settled (0.8 s) |
| 0:20.3-0:22.6 | 5 | pip | gaze-latency | high | takes 2.38 s to look at point(0,1.2,-5.5) | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:21.3-0:22.3 | 6 | teo | gaze-latency | medium | takes 1.04 s to look at ama | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:22.5-0:26.8 | 6 | ama | gaze-off-target | high | looks 75.4 deg away from gift:posy (eyes) | <= 12 deg once settled (0.8 s) |
| 0:23.0-0:24.0 | 6 | mary | gaze-latency | medium | takes 1.04 s to look at joseph | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:23.4-0:25.0 | 6 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:23.7-0:25.4 | 6 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:26.1-0:29.9 | 7 | pip | gaze-latency | high | never reaches point(0,1.2,-5.5) within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:26.3-0:31.3 | 7 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:26.8-0:30.7 | 7 | mary | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:26.9-0:30.3 | 7 | ama | gaze-latency | high | never reaches gift:posy within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:28.3-0:29.7 | 7 | pip | gaze-off-target | medium | looks 21.6 deg away from point(0,1.2,-5.5) (eyes) | <= 12 deg once settled (0.8 s) |
| 0:28.4-0:30.7 | 7 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:28.4-0:30.8 | 7 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:28.4-0:29.6 | 7 | ama | gaze-off-target | high | looks 55.5 deg away from gift:posy (eyes) | <= 12 deg once settled (0.8 s) |
| 0:29.8-0:29.8 | 8 | ama | head-snap | high | head turns at 564 deg/s | <= 300 deg/s |
| 0:32.0-0:33.0 | 8 | teo | gaze-off-target | medium | looks 23.7 deg away from point(0,1.2,-5.5) (eyes) | <= 12 deg once settled (0.8 s) |
| 0:32.7-0:35.8 | 8 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:33.2-0:33.3 | 9 | teo | head-snap | high | head turns at 309 deg/s | <= 300 deg/s |
| 0:36.8-0:39.0 | 10 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:37.0-0:40.0 | 10 | pip | gaze-latency | high | never reaches teo within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:37.0-0:38.7 | 10 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:38.0-0:41.0 | 10 | teo | gaze-latency | high | never reaches gift:toy within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:38.3-0:40.0 | 10 | pip | gaze-off-target | medium | looks 34.8 deg away from teo (eyes) | <= 12 deg once settled (0.8 s) |
| 0:38.7-0:40.9 | 10 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:38.8-0:42.0 | 10 | teo | gaze-off-target | medium | looks 44.7 deg away from gift:toy (eyes) | <= 12 deg once settled (0.8 s) |
| 0:40.0-0:41.5 | 11 | ama | gaze-latency | medium | takes 1.5 s to look at teo | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:40.0-0:43.0 | 11 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:42.2-0:43.7 | 11 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:42.9-0:44.5 | 11 | mary | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:42.9-0:44.6 | 11 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:43.0-0:44.1 | 11 | joseph | gaze-latency | medium | takes 1.04 s to look at baby | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:44.2-0:45.6 | 12 | ama | gaze-latency | medium | takes 1.38 s to look at teo | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:44.2-0:45.6 | 12 | pip | gaze-latency | medium | takes 1.38 s to look at point(0,1.2,-5.5) | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:45.7-0:47.0 | 12 | teo | gaze-latency | medium | takes 1.29 s to look at point(0,1.2,-5.5) | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:47.0-1:22.2 | 12 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:47.9-0:50.9 | 13 | pip | gaze-latency | high | never reaches teo within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:47.9-0:49.4 | 13 | ama | gaze-latency | medium | takes 1.5 s to look at pip | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:48.2-0:50.4 | 13 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:48.7-0:50.8 | 13 | pip | gaze-off-target | medium | looks 26.8 deg away from teo (eyes) | <= 12 deg once settled (0.8 s) |
| 0:49.0-0:50.1 | 13 | mary | gaze-latency | medium | takes 1.13 s to look at baby | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 0:53.1-1:10.0 | 14 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:54.2-1:07.5 | 15 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 0:55.7-0:57.0 | 15 | mary | gaze-latency | medium | takes 1.38 s to look at baby | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:02.0-1:03.3 | 17 | mary | gaze-latency | medium | takes 1.29 s to look at baby | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:04.7-1:07.3 | 18 | mary | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:09.8-1:12.0 | 19 | teo | gaze-latency | high | never reaches star within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:09.8-1:12.0 | 19 | pip | gaze-latency | high | never reaches star within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:10.3-1:11.5 | 19 | mary | gaze-latency | medium | takes 1.25 s to look at baby | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:11.0-1:24.4 | 19 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:11.8-1:40.3 | 19 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:11.9-1:23.2 | 19 | joseph | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:15.5-1:16.7 | 20 | mary | gaze-latency | medium | takes 1.21 s to look at baby | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:26.1-1:35.8 | 23 | joseph | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:26.5-1:40.1 | 24 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:27.2-1:27.8 | 24 | pip | head-snap | high | head turns at 463 deg/s | <= 300 deg/s |
| 1:29.4-1:40.0 | 24 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:32.0-1:33.2 | 25 | mary | gaze-latency | medium | takes 1.17 s to look at baby | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:39.9-1:40.0 | 27 | ama | head-snap | high | head turns at 351 deg/s | <= 300 deg/s |
| 1:42.8-1:44.8 | 28 | pip | gaze-latency | high | takes 2 s to look at baby | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:43.0-1:45.5 | 28 | mary | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:44.1-1:45.6 | 28 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:49.4-1:49.8 | 30 | ama | neck-rotation | high | head turned 95.1 deg from the chest | <= 80 deg (cervical rotation) |
| 1:50.1-1:51.7 | 30 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:53.2-1:56.2 | 31 | teo | gaze-latency | high | never reaches kitten within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 1:53.5-1:55.5 | 31 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:56.0-2:00.4 | 31 | mary | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:57.7-1:59.4 | 32 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:58.7-2:00.3 | 32 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 1:59.8-2:00.8 | 32 | joseph | gaze-latency | medium | takes 1.04 s to look at baby | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 2:01.8-2:03.9 | 33 | pip | gaze-latency | high | takes 2.17 s to look at cow | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 2:02.6-2:03.8 | 33 | pip | gaze-off-target | medium | looks 36.9 deg away from cow (eyes) | <= 12 deg once settled (0.8 s) |
| 2:02.8-2:04.5 | 33 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 2:10.8-2:12.6 | 35 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 2:14.7-2:16.5 | 36 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 2:15.6-2:18.2 | 36 | mary | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 2:16.0-2:16.0 | 36 | mary | head-snap | high | head turns at 349 deg/s | <= 300 deg/s |
| 2:21.2-2:22.7 | 37 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 2:23.2-2:25.8 | 38 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 2:23.7-2:24.8 | 38 | joseph | gaze-latency | medium | takes 1.08 s to look at baby | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 2:27.0-2:28.7 | 39 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 2:27.9-2:29.9 | 39 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 2:28.2-2:29.6 | 39 | mary | gaze-latency | medium | takes 1.38 s to look at baby | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 2:31.2-2:32.8 | 40 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 2:31.8-2:34.2 | 40 | pip | gaze-latency | high | takes 2.33 s to look at gift:loaf | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 2:32.0-2:34.2 | 40 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 2:32.7-2:34.0 | 41 | pip | gaze-off-target | medium | looks 25.7 deg away from gift:loaf (eyes) | <= 12 deg once settled (0.8 s) |
| 2:32.8-2:33.9 | 41 | joseph | gaze-latency | medium | takes 1.04 s to look at baby | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 2:37.6-2:38.1 | 42 | pip | gaze-latency | high | never reaches baby within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 2:39.8-2:44.5 | 42 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 2:40.0-2:43.0 | 43 | ama | gaze-latency | high | never reaches gift:posy within 3 s | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 2:40.8-2:43.0 | 43 | ama | gaze-off-target | high | looks 64.3 deg away from gift:posy (eyes) | <= 12 deg once settled (0.8 s) |
| 2:41.0-2:43.5 | 43 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 2:41.2-2:41.3 | 43 | ama | head-snap | high | head turns at 379 deg/s | <= 300 deg/s |
| 2:45.6-2:48.2 | 43 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 2:48.8-2:55.0 | 44 | ama | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 2:50.3-2:52.1 | 44 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 2:50.4-2:51.6 | 44 | mary | gaze-latency | medium | takes 1.21 s to look at baby | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 2:51.7-2:53.3 | 45 | pip | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| 2:55.9-2:57.0 | 46 | joseph | gaze-latency | medium | takes 1.08 s to look at baby | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 2:56.3-2:57.5 | 46 | mary | gaze-latency | medium | takes 1.17 s to look at baby | <= 1 s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008) |
| 2:58.9-3:00.5 | 47 | teo | head-shake | medium | head yaw reverses 3 times in 1.5 s (>= 3 deg each) | <= 1.5 reversals per s (no unnecessary head shaking) |
| ... 53 more in report.json | | | | | | |

Not measured: Gaze needs declared intent: frames without a look target are only checked for range, speed and shaking. Eye direction from the eye-look shape keys uses an estimated degrees-per-weight (README); confirm with close stills.

## faces: PASS

faces: PASS (0 critical, 0 high, 0 medium, 0 low)

Numbers: `{"mary":{"age":"adult","blinks":70,"perMin":14.5,"closures":0,"longestGapS":6.3,"expressionStates":7,"statesPerMin":1.5,"lipLagMs":-42,"lipCorr":0.921,"lipCorrAt0":0.845,"lines":[{"t":[16.7,24.9],"lagMs":-42,"corr":0.9,"coverage":0.97},{"t":[24.9,32.46],"lagMs":-42,"corr":0.95,"coverage":0.99},{"t":[32.46,40],"lagMs":-42,"corr":0.92,"coverage":0.99},{"t":[40,47.84],"lagMs":-42,"corr":0.95,"coverage":0.98},{"t":[49.28,57.24],"lagMs":-42,"corr":0.9,"coverage":0.96},{"t":[57.24,65],"lagMs":-42,"corr":0.91,"coverage":0.96},{"t":[65,72.44],"lagMs":-42,"corr":0.96,"coverage":0.98},{"t":[72.44,80.74],"lagMs":-58,"corr":0.88,"coverage":0.94},{"t":[86.38,93.74],"lagMs":-33,"corr":0.9,"coverage":0.96},{"t":[94.44,101.4],"lagMs":-42,"corr":0.97,"coverage":1},{"t":[101.4,108.96],"lagMs":-42,"corr":0.93,"coverage":0.99},{"t":[108.96,117.12],"lagMs":-42,"corr":0.97,"coverage":1},{"t":[118.4,126.12],"lagMs":-50,"corr":0.89,"coverage":0.93},{"t":[126.12,134.08],"lagMs":-42,"corr":0.96,"coverage":1},{"t":[134.08,141.58],"lagMs":-42,"corr":0.96,"coverage":0.98},{"t":[142,149.8],"lagMs":-42,"corr":0.84,"coverage":0.96},{"t":[151.48,159.26],"lagMs":-42,"corr":0.89,"coverage":0.93},{"t":[159.8,166.86],"lagMs":-42,"corr":0.95,"coverage":1},{"t":[166.86,174.54],"lagMs":-42,"corr":0.95,"coverage":0.99},{"t":[174.54,182.6],"lagMs":-42,"corr":0.97,"coverage":1},{"t":[183.54,191.82],"lagMs":-42,"corr":0.83,"coverage":0.98},{"t":[192.44,199.62],"lagMs":-42,"corr":0.85,"coverage":0.92},{"t":[199.62,207.06],"lagMs":-42,"corr":0.92,"coverage":0.97},{"t":[207.52,215.04],"lagMs":-42,"corr":0.85,"coverage":0.99},{"t":[217.34,224.72],"lagMs":-42,"corr":0.91,"coverage":0.99},{"t":[224.72,232.4],"lagMs":-42,"corr":0.97,"coverage":0.98},{"t":[232.4,240.18],"lagMs":-42,"corr":0.94,"coverage":0.98},{"t":[240.72,248.16],"lagMs":-42,"corr":0.92,"coverage":0.97},{"t":[249.64,257.78],"lagMs":-50,"corr":0.9,"coverage":0.97},{"t":[257.78,265.78],"lagMs":-42,"corr":0.95,"coverage":0.94},{"t":[265.78,273.74],"lagMs":-42,"corr":0.94,"coverage":0.93},{"t":[273.74,283.54],"lagMs":-42,"corr":0.92,"coverage":0.97}]},"joseph":{"age":"adult","blinks":73,"perMin":15.2,"closures":0,"longestGapS":6,"expressionStates":13,"statesPerMin":2.7},"ama":{"age":"child","blinks":69,"perMin":14.3,"closures":0,"longestGapS":6.7,"expressionStates":22,"statesPerMin":4.6},"pip":{"age":"child","blinks":67,"perMin":13.9,"closures":0,"longestGapS":6.8,"expressionStates":24,"statesPerMin":5},"teo":{"age":"toddler","blinks":65,"perMin":13.5,"closures":0,"longestGapS":6.6,"expressionStates":32,"statesPerMin":6.6},"blinkSync":{"mary+joseph":0.04,"mary+ama":0.13,"mary+pip":0.09,"mary+teo":0.06,"joseph+ama":0.07,"joseph+pip":0.04,"joseph+teo":0.06,"ama+pip":0.16,"ama+teo":0.08,"pip+teo":0.11},"baby":{"eyesOpenS":85.9,"blinks":8,"perOpenMin":5.59}}`

Not measured: Lip-sync is measured against client/src/engine/manger61-data.json env60 (the vocal envelope the mouth track reads); viseme SHAPES (which vowel) are judged in close stills.
