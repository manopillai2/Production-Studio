# Ep 51 clearance baseline: v1

Generated 2026-12-10T05:33 by `node tools/checks/twelve-clearance.mjs --serve 5251 --tag v1 --baseline` (step 0.1 s, 0-305 s, 464 static obstacle volumes + cows and the toboggan per frame). Full list: CLEARANCE-v1.txt / .json.

## Counts by class
| class | intervals | samples | seconds |
|---|---:|---:|---:|
| body-obstacle | 393 | 7407 | 740.7 |
| actor-actor | 187 | 1229 | 122.9 |
| seat-and-cow | 32 | 6429 | 642.9 |
| sled-riders | 4 | 176 | 17.6 |
| hand-behind | 534 | 1698 | 169.8 |
| held-prop | 0 | 0 | 0 |

## Intervals by actor group
| class | kids | Nana | pipers | drummers | maids | ladies | lords | animals |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| body-obstacle | 84 | 3 | 1 | 4 | 297 | 1 | 0 | 3 |
| actor-actor | 11 | 0 | 0 | 0 | 1 | 174 | 0 | 1 |
| seat-and-cow | 13 | 2 | 0 | 0 | 16 | 0 | 0 | 1 |
| sled-riders | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| hand-behind | 393 | 9 | 0 | 0 | 40 | 16 | 76 | 0 |
| held-prop | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |

## Body-vs-obstacle and seat by obstacle category
| category | intervals | samples | worst cm |
|---|---:|---:|---:|
| cow | 166 | 2860 | 16.5 |
| prop | 138 | 416 | 20.6 |
| sign | 57 | 1850 | 29.1 |
| sled | 25 | 2100 | 18.5 |
| stool | 16 | 4425 | 10.6 |
| lane-post | 11 | 27 | 27.3 |
| building | 8 | 58 | 25.0 |
| fence | 2 | 2094 | 16.4 |
| pond | 2 | 6 | 5.5 |

## Worst 40 events
| # | time (s) | class | who | object | worst | detail |
|--:|---|---|---|---|---|---|
| 1 | 286.6-288.1 (peak 287.2) | actor-actor | Juno | Poppy | 34.1 cm | head x head 34cm; torso x head 19cm; torso x RUpperArm 16cm |
| 2 | 51.0-53.7 (peak 52.7) | actor-actor | Juno | Poppy | 31.5 cm | head x head 31cm; head x torso 14cm; torso x torso 13cm |
| 3 | 156.1-158.7 (peak 157.6) | actor-actor | g9_0 | g9_1 | 31.4 cm | head x head 31cm; head x torso 8cm; LShin x RShin 5cm |
| 4 | 224.0-227.5 (peak 224.6) | actor-actor | g9_3 | g9_4 | 31.3 cm | head x head 31cm; LShin x RShin 10cm; torso x head 10cm |
| 5 | 254.0-258.5 (peak 256.4) | actor-actor | Juno | Nana | 30.1 cm | head x head 30cm; head x torso 22cm; torso x torso 12cm |
| 6 | 165.2-166.2 (peak 165.7) | body-obstacle | Juno | sign 9 board | 29.1 cm | head [sign] |
| 7 | 69.6-70.3 (peak 70.0) | body-obstacle | Juno | lane post 4 | 27.3 cm | head [lane-post] |
| 8 | 23.3-31.3 (peak 24.0) | body-obstacle | Poppy | sign 3 board | 27.1 cm | head [sign] |
| 9 | 47.6-48.4 (peak 48.0) | body-obstacle | Juno | sign 4 board | 27.1 cm | head [sign] |
| 10 | 96.2-105.7 (peak 96.7) | body-obstacle | Poppy | sign 7 board | 26.7 cm | head [sign] |
| 11 | 125.1-137.5 (peak 137.0) | actor-actor | Poppy | Bo | 26.6 cm | torso x head 27cm; torso x torso 18cm; head x head 18cm |
| 12 | 211.4-222.0 (peak 211.9) | body-obstacle | Poppy | sign 11 board | 26.4 cm | head [sign] |
| 13 | 253.7-259.2 (peak 258.7) | actor-actor | Juno | Poppy | 26.0 cm | head x head 26cm; torso x head 13cm; RUpperArm x head 5cm |
| 14 | 55.1-63.0 (peak 62.7) | body-obstacle | Poppy | sign 5 board | 25.9 cm | head [sign] |
| 15 | 38.1-47.5 (peak 47.0) | body-obstacle | Poppy | sign 4 board | 25.9 cm | head [sign] |
| 16 | 73.6-83.7 (peak 74.1) | body-obstacle | Poppy | sign 6 post | 25.3 cm | head [sign] |
| 17 | 289.2-299.9 (peak 290.1) | sled-riders | Juno | Nana | 25.2 cm | head x head 25cm; torso x head 9cm; torso x torso 7cm |
| 18 | 63.9-65.8 (peak 65.1) | body-obstacle | Poppy | ring stand | 25.0 cm | torso [building] |
| 19 | 73.6-83.8 (peak 74.1) | body-obstacle | Poppy | sign 6 board | 24.9 cm | head [sign] |
| 20 | 261.2-263.1 (peak 261.9) | actor-actor | g9_5 | g9_6 | 24.3 cm | head x head 24cm; torso x RUpperArm 8cm; torso x RForearm 6cm |
| 21 | 254.0-258.6 (peak 254.2) | actor-actor | Poppy | Nana | 24.2 cm | head x torso 24cm; head x head 24cm; torso x torso 7cm |
| 22 | 147.9-154.8 (peak 148.4) | body-obstacle | Poppy | sign 9 post | 24.2 cm | head [sign] |
| 23 | 0.0-5.1 (peak 2.2) | body-obstacle | Poppy | sign 1 board | 23.9 cm | head [sign] |
| 24 | 11.2-18.9 (peak 11.8) | body-obstacle | Poppy | sign 2 board | 23.9 cm | head [sign] |
| 25 | 177.3-183.5 (peak 177.8) | body-obstacle | Poppy | sign 10 post | 23.6 cm | head [sign] |
| 26 | 120.7-129.8 (peak 121.2) | body-obstacle | Poppy | sign 8 board | 23.4 cm | head [sign] |
| 27 | 147.8-154.9 (peak 148.4) | body-obstacle | Poppy | sign 9 board | 23.3 cm | head [sign] |
| 28 | 177.2-186.4 (peak 177.8) | body-obstacle | Poppy | sign 10 board | 23.1 cm | head [sign] |
| 29 | 96.6-103.3 (peak 96.7) | body-obstacle | Poppy | sign 7 post | 22.8 cm | head [sign] |
| 30 | 294.9-294.9 (peak 294.9) | body-obstacle | Juno | lane post 7 | 22.5 cm | head [lane-post] |
| 31 | 120.8-122.9 (peak 121.2) | body-obstacle | Poppy | sign 8 post | 22.5 cm | head [sign] |
| 32 | 11.4-13.5 (peak 11.8) | body-obstacle | Poppy | sign 2 post | 22.3 cm | head [sign] |
| 33 | 38.2-40.1 (peak 38.6) | body-obstacle | Poppy | sign 4 post | 22.2 cm | head [sign] |
| 34 | 55.2-62.9 (peak 55.6) | body-obstacle | Poppy | sign 5 post | 22.2 cm | head [sign] |
| 35 | 23.9-24.2 (peak 24.0) | body-obstacle | Poppy | sign 3 post | 22.2 cm | head [sign] |
| 36 | 109.7-110.3 (peak 110.1) | body-obstacle | Juno | sign 7 board | 22.2 cm | head [sign] |
| 37 | 211.8-212.3 (peak 211.9) | body-obstacle | Poppy | sign 11 post | 21.8 cm | head [sign] |
| 38 | 199.1-199.7 (peak 199.4) | body-obstacle | Poppy | field banner pole | 20.6 cm | head [prop] |
| 39 | 2.0-4.4 (peak 2.1) | body-obstacle | Poppy | sign 1 post | 20.3 cm | head [sign] |
| 40 | 214.8-215.2 (peak 214.8) | body-obstacle | Piper11 | music stand pole | 20.3 cm | torso [prop] |

## Measures (max per group)
- **kids**: hand behind shoulder plane (frac of H) 0.2909 @220.7s (Poppy)
- **maids**: hand behind shoulder plane (frac of H) 0.1514 @224.8s (g8_0)
- **ladies**: hand behind shoulder plane (frac of H) 0.0809 @151.6s (g9_2)
- **lords**: hand behind shoulder plane (frac of H) 0.1147 @258.6s (g10_1)
- **pipers**: hand behind shoulder plane (frac of H) 0 @0s (); fife to nearest hand (m) 0.0142 @227.2s (Piper4)
- **Nana**: hand behind shoulder plane (frac of H) 0.1188 @290.3s (Nana)
- **drummers**: hand behind shoulder plane (frac of H) 0 @0s (); stick to its hand (m) 0.0008 @304.6s (Drummer2)

## Limits
bodies are capsules/spheres built from the real skeleton bones (radii = 70-80th percentile of the skinned vertices around each bone in the bind pose), not the skinned mesh: cloth (skirts, capes), hair, hats, fingers and toes are not measured. The head sphere is the mean of the head/hair vertices. Crowd figures expose no ankle/toe bone: the shin ends at the probe foot point. Obstacles are boxes/cylinders/capsules/ellipsoids read from TwelveWorld.js (see the obstacle list at the top of pageMain); scatter trees (woods), the background village, roof overhangs, snow drifts, fairy lights and bunting are not modelled. Lane posts replicate buildLane() (laneSamples is not exported). Pond rim stones are approximated (RNG sizes). Hand-held props measured: fife and drum sticks only (other props are not parented to a figure or are not exposed). No camera data: every violation is counted, on-camera or not. Hands are the probe hand points, not palm centres.