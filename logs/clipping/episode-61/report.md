# Clipping gate: episode 61: FAIL

Server http://localhost:5198, build 860009425f4b59d625fd, direction 198d574cb9c447a8be69, made 2026-12-18T00:41:48.186Z. Runtime 678 s.
Frames: 6935 at 24 fps (every rendered frame of 288.92 s) + 543091 in-between samples (swept test: no step moves two nearby parts closer by more than 3 cm).
Thresholds (cm): self 1.5, handHand 2.5, body 1.5, prop 1.5, set 1.5, ground 2, layer 1.5. Manifest: projects/ep61-away-in-a-manger-v2/clipping-contacts.json (3d43edef7eccddc8044a).

## Why it fails

- 50 visible clipping fault(s) that no contact declares (1 high, 15 medium, 34 low), in 53 time ranges

## Visible faults (50): one row per fault (the ranges of one pair that follow each other within 1 s)

| # | Time | Shots | Objects | Depth (cm) | Size at 1080p (px) | Severity | Category | Ranges | Still |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 0:25.94-0:27.67 | 7 | mary (head) / set (Swaddle @(-0.2,1.0,-6.6)) | 2.4 | 33 | high | Character-to-environment intersections | 2 | [still](stills/016-s7-27.54.jpg) `F:s7:cs:mary~set:Swaddle@26.75` |
| 2 | 0:13.67-0:13.79 | 4 | teo (right hand) / set (manger61_toy @(-9.4,0.3,3.7)) | 2.9 | 17.3 | medium | Character-to-environment intersections | 1 | [still](stills/006-s4-13.71.jpg) `F:s4:cs:teo~set:manger61_toy@13.75` |
| 3 | 0:26.54-0:27.63 | 7 | mary (head) / set (HemUnder @(-0.2,1.2,-6.7)) | 2.1 | 23.8 | medium | Character-to-environment intersections | 2 | [still](stills/017-s7-26.79.jpg) `F:s7:cs:mary~set:HemUnder@26.50` |
| 4 | 0:27.50-0:27.67 | 7 | mary (head) / set (WrapUnder @(-0.3,1.0,-6.6)) | 2.1 | 30.2 | medium | Character-to-environment intersections | 1 | [still](stills/018-s7-27.54.jpg) `F:s7:cs:mary~set:WrapUnder@27.50` |
| 5 | 0:35.92-0:36.33 | 10 | teo (left hand) / set (manger61_toy @(-9.5,0.3,3.0)) | 3.5 | 22.1 | medium | Character-to-environment intersections | 1 | [still](stills/019-s10-36.17.jpg) `F:s10:cs:teo~set:manger61_toy@36.00` |
| 6 | 0:39.04-0:40.00 | 10 | teo (left forearm) / set (manger61_toy @(-9.3,0.4,3.1)) | 3.2 | 20.4 | medium | Character-to-environment intersections | 1 | [still](stills/020-s10-39.83.jpg) `F:s10:cs:teo~set:manger61_toy@39.00` |
| 7 | 0:39.08-0:40.00 | 10 | teo (right forearm) / teo (torso) | 3.4 | 19.4 | medium | Character self-intersections | 1 | [still](stills/021-s10-39.42.jpg) `F:s10:self:teo~teo@39.00` |
| 8 | 0:45.33-0:45.38 | 12 | mary (right hand) / set (Swaddle @(-0.0,0.8,-6.3)) | 1.8 | 22.6 | medium | Character-to-environment intersections | 1 | [still](stills/023-s12-45.33.jpg) `F:s12:cs:mary~set:Swaddle@45.25` |
| 9 | 0:46.63-0:46.67 | 12 | mary (right hand) / set (Swaddle @(-0.0,0.8,-6.3)) | 1.6 | 20.3 | medium | Character-to-environment intersections | 1 | [still](stills/024-s12-46.63.jpg) `F:s12:cs:mary~set:Swaddle@46.75` |
| 10 | 2:02.83-2:04.63 | 33 | pip (right forearm) / pip (torso) | 2.7 | 14.4 | medium | Character self-intersections | 1 | [still](stills/033-s33-123.25.jpg) `F:s33:self:pip~pip@122.75` |
| 11 | 2:42.17-2:42.50 | 43 | ama (head) / joseph (left hand) | 3.5 | 20.1 | medium | Character-to-character intersections | 1 | [still](stills/036-s43-162.33.jpg) `F:s43:cc:ama~joseph@162.25` |
| 12 | 2:46.04-2:46.29 | 43-44 | mary (left forearm) / joseph (right hand) | 3.4 | 21.3 | medium | Character-to-character intersections | 2 | [still](stills/038-s43-166.08.jpg) `F:s43:cc:joseph~mary@166.00` |
| 13 | 3:14.29-3:15.32 | 50-51 | teo (right foot) / teo (left foot) | 2.8 | 17.3 | medium | Character self-intersections | 2 | [still](stills/043-s51-195.25.jpg) `F:s51:self:teo~teo@195.25` |
| 14 | 3:16.90-3:16.94 | 51 | teo (left hand) / set (manger61_toy @(-0.9,0.4,-6.2)) | 2.1 | 15 | medium | Character-to-environment intersections | 1 | [still](stills/045-s51-196.90.jpg) `F:s51:cs:teo~set:manger61_toy@197.00` |
| 15 | 3:18.96-3:19.42 | 51 | teo (head) / teo (left forearm) | 3.3 | 25.3 | medium | Character self-intersections | 1 | [still](stills/046-s51-199.08.jpg) `F:s51:self:teo~teo@199.00` |
| 16 | 3:26.75-3:26.93 | 53 | joseph (right hand) / mary (left upperarm) | 6.7 | 27.1 | medium | Character-to-character intersections | 1 | [still](stills/048-s53-206.79.jpg) `F:s53:cc:joseph~mary@206.75` |
| 17 | 0:00.00-0:00.25 | 1 | mary (left forearm) / set (Swaddle @(-0.2,0.8,-6.6)) | 2.4 | 2 | low | Character-to-environment intersections | 1 | [still](stills/001-s1-0.00.jpg) `F:s1:cs:mary~set:Swaddle@0.00` |
| 18 | 0:00.00-0:00.08 | 1 | mary (left forearm) / set (WrapUnder @(-0.2,0.8,-6.7)) | 1.9 | 1.5 | low | Character-to-environment intersections | 1 | [still](stills/002-s1-0.00.jpg) `F:s1:cs:mary~set:WrapUnder@0.00` |
| 19 | 0:03.63-0:03.71 | 1 | mary (head) / set (Swaddle @(-0.2,1.0,-6.6)) | 2.3 | 1.9 | low | Character-to-environment intersections | 1 | [still](stills/003-s1-3.67.jpg) `F:s1:cs:mary~set:Swaddle@3.75` |
| 20 | 0:03.63-0:03.71 | 1 | mary (head) / set (WrapUnder @(-0.2,1.0,-6.6)) | 2.1 | 1.8 | low | Character-to-environment intersections | 1 | [still](stills/004-s1-3.67.jpg) `F:s1:cs:mary~set:WrapUnder@3.75` |
| 21 | 0:03.63-0:03.71 | 1 | mary (head) / set (HemUnder @(-0.2,1.0,-6.6)) | 2.2 | 1.8 | low | Character-to-environment intersections | 1 | [still](stills/005-s1-3.67.jpg) `F:s1:cs:mary~set:HemUnder@3.75` |
| 22 | 0:16.67-0:16.75 | 5 | mary (head) / set (Swaddle @(-0.2,0.9,-6.5)) | 1.6 | 5 | low | Character-to-environment intersections | 1 | [still](stills/007-s5-16.71.jpg) `F:s5:cs:mary~set:Swaddle@16.75` |
| 23 | 0:17.13-0:17.17 | 5 | mary (head) / set (Collar @(-0.4,1.0,-6.5)) | 1.6 | 5 | low | Character-to-environment intersections | 1 | [still](stills/008-s5-17.13.jpg) `F:s5:cs:mary~set:Collar@17.25` |
| 24 | 0:17.81-0:17.96 | 5 | mary (left forearm) / set (Swaddle @(-0.2,0.8,-6.7)) | 2.2 | 6.9 | low | Character-to-environment intersections | 1 | [still](stills/009-s5-17.85.jpg) `F:s5:cs:mary~set:Swaddle@17.75` |
| 25 | 0:19.88-0:20.88 | 5 | mary (head) / set (WrapUnder @(-0.2,1.0,-6.6)) | 2.5 | 8 | low | Character-to-environment intersections | 2 | [still](stills/010-s5-20.17.jpg) `F:s5:cs:mary~set:WrapUnder@20.00` |
| 26 | 0:19.88-0:20.92 | 5 | mary (head) / set (Swaddle @(-0.2,1.0,-6.5)) | 2.6 | 8.1 | low | Character-to-environment intersections | 2 | [still](stills/011-s5-20.17.jpg) `F:s5:cs:mary~set:Swaddle@20.00` |
| 27 | 0:19.88-0:20.92 | 5 | mary (head) / set (HemUnder @(-0.2,1.0,-6.6)) | 2.3 | 7.3 | low | Character-to-environment intersections | 2 | [still](stills/012-s5-20.17.jpg) `F:s5:cs:mary~set:HemUnder@20.00` |
| 28 | 0:23.68-0:23.92 | 6 | mary (left forearm) / set (Swaddle @(-0.2,0.8,-6.6)) | 2.1 | 13.1 | low | Character-to-environment intersections | 1 | [still](stills/013-s6-23.81.jpg) `F:s6:cs:mary~set:Swaddle@23.75` |
| 29 | 0:23.83-0:23.92 | 6 | mary (left forearm) / set (WrapUnder @(-0.2,0.8,-6.7)) | 2.1 | 13.2 | low | Character-to-environment intersections | 1 | [still](stills/014-s6-23.88.jpg) `F:s6:cs:mary~set:WrapUnder@23.75` |
| 30 | 0:23.83-0:23.96 | 6 | mary (left forearm) / set (HemUnder @(-0.2,0.9,-6.7)) | 2.1 | 10.9 | low | Character-to-environment intersections | 1 | [still](stills/015-s6-23.92.jpg) `F:s6:cs:mary~set:HemUnder@23.75` |
| 31 | 0:39.58-0:39.67 | 10 | pip (left forearm) / pip (torso) | 1.9 | 10.6 | low | Character self-intersections | 1 | [still](stills/022-s10-39.58.jpg) `F:s10:self:pip~pip@39.50` |
| 32 | 0:47.88-0:48.46 | 13 | teo (left forearm) / set (manger61_toy @(-9.3,0.4,3.1)) | 3.1 | 13.7 | low | Character-to-environment intersections | 1 | [still](stills/025-s13-47.88.jpg) `F:s13:cs:teo~set:manger61_toy@48.00` |
| 33 | 1:09.00-1:09.21 | 19 | pip (head) / ama (head) | 2.2 | 8.6 | low | Character-to-character intersections | 1 | [still](stills/026-s19-69.08.jpg) `F:s19:cc:ama~pip@69.00` |
| 34 | 1:10.04-1:10.54 | 19 | teo (left forearm) / teo (torso) | 2 | 7.7 | low | Character self-intersections | 1 | [still](stills/027-s19-70.13.jpg) `F:s19:self:teo~teo@70.00` |
| 35 | 1:11.17-1:11.75 | 19 | teo (head) / set (manger61 @(-4.4,0.6,-1.3)) | 2 | 8.8 | low | Character-to-environment intersections | 1 | [still](stills/028-s19-71.71.jpg) `F:s19:cs:teo~set:manger61@71.25` |
| 36 | 1:25.50-1:26.00 | 23 | teo (right forearm) / teo (torso) | 1.8 | 9.9 | low | Character self-intersections | 1 | [still](stills/029-s23-85.67.jpg) `F:s23:self:teo~teo@85.50` |
| 37 | 1:42.75-1:43.79 | 28 | teo (left forearm) / set (manger61_toy @(-1.0,0.4,-6.1)) | 2.9 | 2.7 | low | Character-to-environment intersections | 1 | [still](stills/030-s28-103.00.jpg) `F:s28:cs:teo~set:manger61_toy@102.75` |
| 38 | 1:47.17-1:48.79 | 29 | teo (left forearm) / teo (torso) | 2.2 | 9.5 | low | Character self-intersections | 2 | [still](stills/031-s29-108.63.jpg) `F:s29:self:teo~teo@108.50` |
| 39 | 1:55.92-1:56.71 | 31 | ama (left hand) / ama (head) | 1.6 | 4.3 | low | Character self-intersections | 1 | [still](stills/032-s31-115.96.jpg) `F:s31:self:ama~ama@116.00` |
| 40 | 2:15.33-2:15.92 | 36 | teo (left forearm) / teo (torso) | 1.5 | 3.5 | low | Character self-intersections | 1 | [still](stills/034-s36-135.83.jpg) `F:s36:self:teo~teo@135.25` |
| 41 | 2:38.54-2:39.58 | 42 | teo (left forearm) / teo (torso) | 1.9 | 6.1 | low | Character self-intersections | 1 | [still](stills/035-s42-159.21.jpg) `F:s42:self:teo~teo@158.50` |
| 42 | 2:43.88-2:44.25 | 43 | ama (head) / pip (head) | 1.9 | 12.1 | low | Character-to-character intersections | 1 | [still](stills/037-s43-164.04.jpg) `F:s43:cc:ama~pip@164.00` |
| 43 | 3:04.25-3:04.29 | 48 | teo (left forearm) / teo (torso) | 1.5 | 7 | low | Character self-intersections | 1 | [still](stills/039-s48-184.25.jpg) `F:s48:self:teo~teo@184.25` |
| 44 | 3:05.13-3:05.46 | 48 | manger61-lamb (right foot) / set (manger61 @(-2.5,0.0,-6.9)) | 1.7 | 6.2 | low | Character-to-environment intersections | 1 | [still](stills/040-s48-185.29.jpg) `F:s48:cs:manger61-lamb~set:manger61@185.25` |
| 45 | 3:07.57-3:07.64 | 48 | manger61-lamb (right foot) / set (manger61 @(-2.5,0.0,-6.9)) | 2 | 7.8 | low | Character-to-environment intersections | 1 | [still](stills/041-s48-187.58.jpg) `F:s48:cs:manger61-lamb~set:manger61@187.50` |
| 46 | 3:07.88-3:08.42 | 48 | teo (right forearm) / teo (torso) | 2 | 9.2 | low | Character self-intersections | 1 | [still](stills/042-s48-188.17.jpg) `F:s48:self:teo~teo@188.00` |
| 47 | 3:16.60-3:16.65 | 51 | teo (right forearm) / teo (torso) | 1.6 | 11.6 | low | Character self-intersections | 1 | [still](stills/044-s51-196.61.jpg) `F:s51:self:teo~teo@196.50` |
| 48 | 3:26.04-3:26.21 | 53 | ama (torso) / joseph (left hand) | 2.4 | 9.7 | low | Character-to-character intersections | 1 | [still](stills/047-s53-206.08.jpg) `F:s53:cc:ama~joseph@206.00` |
| 49 | 3:43.04-3:43.58 | 57 | teo (right hand) / manger61-lamb (head) | 1.6 | 9.3 | low | Character-to-character intersections | 1 | [still](stills/049-s57-223.54.jpg) `F:s57:cc:manger61-lamb~teo@223.00` |
| 50 | 4:13.08-4:13.13 | 65 | manger61-cow (head) / manger61-cow (Mesh) | 1.5 | 5.7 | low | Hair, hats, braids, clothing and accessory intersections | 1 | [still](stills/050-s65-253.08.jpg) `F:s65:acc:manger61-cow~manger61-cow:Mesh@253.00` |

The ranges of every fault are listed below (finding ids, for waivers).

## Visible ranges, not waived (53)

| # | Time | Shot | Objects | Depth (cm) | Size at 1080p (px) | Severity | Category | Visible | Still |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 0:00.00-0:00.25 | 1 | mary (left forearm) / set (Swaddle @(-0.2,0.8,-6.6)) | 2.4 | 2 | low | Character-to-environment intersections; also: Hair, hats, braids, clothing and accessory intersections | yes | [still](stills/001-s1-0.00.jpg) `s1:cs:mary~set:Swaddle@0.00` |
| 2 | 0:00.00-0:00.08 | 1 | mary (left forearm) / set (WrapUnder @(-0.2,0.8,-6.7)) | 1.9 | 1.5 | low | Character-to-environment intersections; also: Hair, hats, braids, clothing and accessory intersections | yes | [still](stills/002-s1-0.00.jpg) `s1:cs:mary~set:WrapUnder@0.00` |
| 3 | 0:03.63-0:03.71 | 1 | mary (head) / set (Swaddle @(-0.2,1.0,-6.6)) | 2.3 | 1.9 | low | Character-to-environment intersections | yes | [still](stills/003-s1-3.67.jpg) `s1:cs:mary~set:Swaddle@3.75` |
| 4 | 0:03.63-0:03.71 | 1 | mary (head) / set (WrapUnder @(-0.2,1.0,-6.6)) | 2.1 | 1.8 | low | Character-to-environment intersections | yes | [still](stills/004-s1-3.67.jpg) `s1:cs:mary~set:WrapUnder@3.75` |
| 5 | 0:03.63-0:03.71 | 1 | mary (head) / set (HemUnder @(-0.2,1.0,-6.6)) | 2.2 | 1.8 | low | Character-to-environment intersections | yes | [still](stills/005-s1-3.67.jpg) `s1:cs:mary~set:HemUnder@3.75` |
| 6 | 0:13.67-0:13.79 | 4 | teo (right hand) / set (manger61_toy @(-9.4,0.3,3.7)) | 2.9 | 17.3 | medium | Character-to-environment intersections | yes | [still](stills/006-s4-13.71.jpg) deeper than declared (2 cm: teo holds the toy) `s4:cs:teo~set:manger61_toy@13.75` |
| 7 | 0:16.67-0:16.75 | 5 | mary (head) / set (Swaddle @(-0.2,0.9,-6.5)) | 1.6 | 5 | low | Character-to-environment intersections | yes | [still](stills/007-s5-16.71.jpg) `s5:cs:mary~set:Swaddle@16.75` |
| 8 | 0:17.13-0:17.17 | 5 | mary (head) / set (Collar @(-0.4,1.0,-6.5)) | 1.6 | 5 | low | Character-to-environment intersections; also: Hair, hats, braids, clothing and accessory intersections | yes | [still](stills/008-s5-17.13.jpg) `s5:cs:mary~set:Collar@17.25` |
| 9 | 0:17.81-0:17.96 | 5 | mary (left forearm) / set (Swaddle @(-0.2,0.8,-6.7)) | 2.2 | 6.9 | low | Character-to-environment intersections; also: Collisions occurring during intermediate animation frames; Hair, hats, braids, clothing and accessory intersections | yes | [still](stills/009-s5-17.85.jpg) `s5:cs:mary~set:Swaddle@17.75` |
| 10 | 0:19.88-0:20.29 | 5 | mary (head) / set (WrapUnder @(-0.2,1.0,-6.6)) | 2.5 | 8 | low | Character-to-environment intersections; also: Walking, dancing, sitting and turning animation collisions | yes | [still](stills/010-s5-20.17.jpg) `s5:cs:mary~set:WrapUnder@20.00` |
| 11 | 0:19.88-0:20.29 | 5 | mary (head) / set (Swaddle @(-0.2,1.0,-6.5)) | 2.6 | 8.1 | low | Character-to-environment intersections; also: Walking, dancing, sitting and turning animation collisions; Collisions occurring during intermediate animation frames | yes | [still](stills/011-s5-20.17.jpg) `s5:cs:mary~set:Swaddle@20.00` |
| 12 | 0:19.88-0:20.29 | 5 | mary (head) / set (HemUnder @(-0.2,1.0,-6.6)) | 2.3 | 7.3 | low | Character-to-environment intersections; also: Walking, dancing, sitting and turning animation collisions | yes | [still](stills/012-s5-20.17.jpg) `s5:cs:mary~set:HemUnder@20.00` |
| 13 | 0:20.83-0:20.88 | 5 | mary (head) / set (WrapUnder @(-0.3,1.2,-6.7)) | 1.5 | 4.8 | low | Character-to-environment intersections | yes |  `s5:cs:mary~set:WrapUnder@20.75` |
| 14 | 0:23.68-0:23.92 | 6 | mary (left forearm) / set (Swaddle @(-0.2,0.8,-6.6)) | 2.1 | 13.1 | low | Character-to-environment intersections; also: Collisions occurring during intermediate animation frames; Hair, hats, braids, clothing and accessory intersections | yes | [still](stills/013-s6-23.81.jpg) `s6:cs:mary~set:Swaddle@23.75` |
| 15 | 0:23.83-0:23.92 | 6 | mary (left forearm) / set (WrapUnder @(-0.2,0.8,-6.7)) | 2.1 | 13.2 | low | Character-to-environment intersections; also: Hair, hats, braids, clothing and accessory intersections | yes | [still](stills/014-s6-23.88.jpg) `s6:cs:mary~set:WrapUnder@23.75` |
| 16 | 0:23.83-0:23.96 | 6 | mary (left forearm) / set (HemUnder @(-0.2,0.9,-6.7)) | 2.1 | 10.9 | low | Character-to-environment intersections; also: Hair, hats, braids, clothing and accessory intersections | yes | [still](stills/015-s6-23.92.jpg) `s6:cs:mary~set:HemUnder@23.75` |
| 17 | 0:25.94-0:25.98 | 7 | mary (head) / set (Swaddle @(-0.2,1.1,-6.5)) | 1.5 | 21.9 | medium | Character-to-environment intersections; also: Collisions occurring during intermediate animation frames | yes |  `s7:cs:mary~set:Swaddle@26.00` |
| 18 | 0:26.54-0:26.96 | 7 | mary (head) / set (HemUnder @(-0.2,1.2,-6.7)) | 1.7 | 23.8 | medium | Character-to-environment intersections | yes | [still](stills/017-s7-26.79.jpg) `s7:cs:mary~set:HemUnder@26.50` |
| 19 | 0:26.75-0:27.67 | 7 | mary (head) / set (Swaddle @(-0.2,1.0,-6.6)) | 2.4 | 33 | high | Character-to-environment intersections; also: Collisions occurring during intermediate animation frames | yes | [still](stills/016-s7-27.54.jpg) `s7:cs:mary~set:Swaddle@26.75` |
| 20 | 0:27.50-0:27.67 | 7 | mary (head) / set (WrapUnder @(-0.3,1.0,-6.6)) | 2.1 | 30.2 | medium | Character-to-environment intersections | yes | [still](stills/018-s7-27.54.jpg) `s7:cs:mary~set:WrapUnder@27.50` |
| 21 | 0:35.92-0:36.33 | 10 | teo (left hand) / set (manger61_toy @(-9.5,0.3,3.0)) | 3.5 | 22.1 | medium | Character-to-environment intersections; also: Hair, hats, braids, clothing and accessory intersections; Walking, dancing, sitting and turning animation collisions | yes | [still](stills/019-s10-36.17.jpg) deeper than declared (2 cm: teo holds the toy) `s10:cs:teo~set:manger61_toy@36.00` |
| 22 | 0:39.04-0:40.00 | 10 | teo (left forearm) / set (manger61_toy @(-9.3,0.4,3.1)) | 3.2 | 20.4 | medium | Character-to-environment intersections; also: Hair, hats, braids, clothing and accessory intersections; Walking, dancing, sitting and turning animation collisions | yes | [still](stills/020-s10-39.83.jpg) deeper than declared (2 cm: teo holds the toy) `s10:cs:teo~set:manger61_toy@39.00` |
| 23 | 0:39.08-0:40.00 | 10 | teo (right forearm) / teo (torso) | 3.4 | 19.4 | medium | Character self-intersections; also: Hair, hats, braids, clothing and accessory intersections | yes | [still](stills/021-s10-39.42.jpg) `s10:self:teo~teo@39.00` |
| 24 | 0:39.58-0:39.67 | 10 | pip (left forearm) / pip (torso) | 1.9 | 10.6 | low | Character self-intersections; also: Hair, hats, braids, clothing and accessory intersections | yes | [still](stills/022-s10-39.58.jpg) `s10:self:pip~pip@39.50` |
| 25 | 0:45.33-0:45.38 | 12 | mary (right hand) / set (Swaddle @(-0.0,0.8,-6.3)) | 1.8 | 22.6 | medium | Character-to-environment intersections | yes | [still](stills/023-s12-45.33.jpg) `s12:cs:mary~set:Swaddle@45.25` |
| 26 | 0:46.63-0:46.67 | 12 | mary (right hand) / set (Swaddle @(-0.0,0.8,-6.3)) | 1.6 | 20.3 | medium | Character-to-environment intersections | yes | [still](stills/024-s12-46.63.jpg) `s12:cs:mary~set:Swaddle@46.75` |
| 27 | 0:47.88-0:48.46 | 13 | teo (left forearm) / set (manger61_toy @(-9.3,0.4,3.1)) | 3.1 | 13.7 | low | Character-to-environment intersections; also: Hair, hats, braids, clothing and accessory intersections | yes | [still](stills/025-s13-47.88.jpg) deeper than declared (2 cm: teo holds the toy) `s13:cs:teo~set:manger61_toy@48.00` |
| 28 | 1:09.00-1:09.21 | 19 | pip (head) / ama (head) | 2.2 | 8.6 | low | Character-to-character intersections; also: Hair, hats, braids, clothing and accessory intersections; Incorrect character spacing and movement paths | yes | [still](stills/026-s19-69.08.jpg) `s19:cc:ama~pip@69.00` |
| 29 | 1:10.04-1:10.54 | 19 | teo (left forearm) / teo (torso) | 2 | 7.7 | low | Character self-intersections; also: Hair, hats, braids, clothing and accessory intersections | yes | [still](stills/027-s19-70.13.jpg) `s19:self:teo~teo@70.00` |
| 30 | 1:11.17-1:11.75 | 19 | teo (head) / set (manger61 @(-4.4,0.6,-1.3)) | 2 | 8.8 | low | Character-to-environment intersections; also: Walking, dancing, sitting and turning animation collisions | yes | [still](stills/028-s19-71.71.jpg) `s19:cs:teo~set:manger61@71.25` |
| 31 | 1:25.50-1:26.00 | 23 | teo (right forearm) / teo (torso) | 1.8 | 9.9 | low | Character self-intersections; also: Hair, hats, braids, clothing and accessory intersections | yes | [still](stills/029-s23-85.67.jpg) `s23:self:teo~teo@85.50` |
| 32 | 1:42.75-1:43.79 | 28 | teo (left forearm) / set (manger61_toy @(-1.0,0.4,-6.1)) | 2.9 | 2.7 | low | Character-to-environment intersections; also: Hair, hats, braids, clothing and accessory intersections | yes | [still](stills/030-s28-103.00.jpg) deeper than declared (2 cm: teo holds the toy) `s28:cs:teo~set:manger61_toy@102.75` |
| 33 | 1:47.17-1:47.54 | 29 | teo (left forearm) / teo (torso) | 2 | 6.7 | low | Character self-intersections; also: Hair, hats, braids, clothing and accessory intersections | yes |  `s29:self:teo~teo@107.25` |
| 34 | 1:48.42-1:48.79 | 29 | teo (left forearm) / teo (torso) | 2.2 | 9.5 | low | Character self-intersections; also: Hair, hats, braids, clothing and accessory intersections; Collisions occurring during intermediate animation frames; Walking, dancing, sitting and turning animation collisions | yes | [still](stills/031-s29-108.63.jpg) `s29:self:teo~teo@108.50` |
| 35 | 1:55.92-1:56.71 | 31 | ama (left hand) / ama (head) | 1.6 | 4.3 | low | Character self-intersections | yes | [still](stills/032-s31-115.96.jpg) `s31:self:ama~ama@116.00` |
| 36 | 2:02.83-2:04.63 | 33 | pip (right forearm) / pip (torso) | 2.7 | 14.4 | medium | Character self-intersections; also: Hair, hats, braids, clothing and accessory intersections | yes | [still](stills/033-s33-123.25.jpg) `s33:self:pip~pip@122.75` |
| 37 | 2:15.33-2:15.92 | 36 | teo (left forearm) / teo (torso) | 1.5 | 3.5 | low | Character self-intersections; also: Hair, hats, braids, clothing and accessory intersections | yes | [still](stills/034-s36-135.83.jpg) `s36:self:teo~teo@135.25` |
| 38 | 2:38.54-2:39.58 | 42 | teo (left forearm) / teo (torso) | 1.9 | 6.1 | low | Character self-intersections; also: Hair, hats, braids, clothing and accessory intersections | yes | [still](stills/035-s42-159.21.jpg) `s42:self:teo~teo@158.50` |
| 39 | 2:42.17-2:42.50 | 43 | ama (head) / joseph (left hand) | 3.5 | 20.1 | medium | Character-to-character intersections; also: Hair, hats, braids, clothing and accessory intersections | yes | [still](stills/036-s43-162.33.jpg) `s43:cc:ama~joseph@162.25` |
| 40 | 2:43.88-2:44.25 | 43 | ama (head) / pip (head) | 1.9 | 12.1 | low | Character-to-character intersections; also: Hair, hats, braids, clothing and accessory intersections; Incorrect character spacing and movement paths | yes | [still](stills/037-s43-164.04.jpg) `s43:cc:ama~pip@164.00` |
| 41 | 2:46.04-2:46.21 | 43 | mary (left forearm) / joseph (right hand) | 3.4 | 21.3 | medium | Character-to-character intersections; also: Hair, hats, braids, clothing and accessory intersections; Collisions occurring during intermediate animation frames | yes | [still](stills/038-s43-166.08.jpg) `s43:cc:joseph~mary@166.00` |
| 42 | 3:04.25-3:04.29 | 48 | teo (left forearm) / teo (torso) | 1.5 | 7 | low | Character self-intersections; also: Hair, hats, braids, clothing and accessory intersections | yes | [still](stills/039-s48-184.25.jpg) `s48:self:teo~teo@184.25` |
| 43 | 3:05.13-3:05.46 | 48 | manger61-lamb (right foot) / set (manger61 @(-2.5,0.0,-6.9)) | 1.7 | 6.2 | low | Character-to-environment intersections | yes | [still](stills/040-s48-185.29.jpg) `s48:cs:manger61-lamb~set:manger61@185.25` |
| 44 | 3:07.57-3:07.64 | 48 | manger61-lamb (right foot) / set (manger61 @(-2.5,0.0,-6.9)) | 2 | 7.8 | low | Character-to-environment intersections; also: Collisions occurring during intermediate animation frames; Walking, dancing, sitting and turning animation collisions | yes | [still](stills/041-s48-187.58.jpg) `s48:cs:manger61-lamb~set:manger61@187.50` |
| 45 | 3:07.88-3:08.42 | 48 | teo (right forearm) / teo (torso) | 2 | 9.2 | low | Character self-intersections; also: Hair, hats, braids, clothing and accessory intersections | yes | [still](stills/042-s48-188.17.jpg) `s48:self:teo~teo@188.00` |
| 46 | 3:15.17-3:15.32 | 51 | teo (right foot) / teo (left foot) | 2.8 | 17.3 | medium | Character self-intersections; also: Collisions occurring during intermediate animation frames | yes | [still](stills/043-s51-195.25.jpg) `s51:self:teo~teo@195.25` |
| 47 | 3:16.60-3:16.65 | 51 | teo (right forearm) / teo (torso) | 1.6 | 11.6 | low | Character self-intersections; also: Hair, hats, braids, clothing and accessory intersections; Collisions occurring during intermediate animation frames | yes | [still](stills/044-s51-196.61.jpg) `s51:self:teo~teo@196.50` |
| 48 | 3:16.90-3:16.94 | 51 | teo (left hand) / set (manger61_toy @(-0.9,0.4,-6.2)) | 2.1 | 15 | medium | Character-to-environment intersections; also: Collisions occurring during intermediate animation frames | yes | [still](stills/045-s51-196.90.jpg) deeper than declared (2 cm: teo holds the toy) `s51:cs:teo~set:manger61_toy@197.00` |
| 49 | 3:18.96-3:19.42 | 51 | teo (head) / teo (left forearm) | 3.3 | 25.3 | medium | Character self-intersections; also: Hair, hats, braids, clothing and accessory intersections; Collisions occurring during intermediate animation frames | yes | [still](stills/046-s51-199.08.jpg) `s51:self:teo~teo@199.00` |
| 50 | 3:26.04-3:26.21 | 53 | ama (torso) / joseph (left hand) | 2.4 | 9.7 | low | Character-to-character intersections; also: Hair, hats, braids, clothing and accessory intersections | yes | [still](stills/047-s53-206.08.jpg) `s53:cc:ama~joseph@206.00` |
| 51 | 3:26.75-3:26.93 | 53 | joseph (right hand) / mary (left upperarm) | 6.7 | 27.1 | medium | Character-to-character intersections; also: Hair, hats, braids, clothing and accessory intersections; Collisions occurring during intermediate animation frames | yes | [still](stills/048-s53-206.79.jpg) `s53:cc:joseph~mary@206.75` |
| 52 | 3:43.04-3:43.58 | 57 | teo (right hand) / manger61-lamb (head) | 1.6 | 9.3 | low | Character-to-character intersections; also: Collisions occurring during intermediate animation frames | yes | [still](stills/049-s57-223.54.jpg) `s57:cc:manger61-lamb~teo@223.00` |
| 53 | 4:13.08-4:13.13 | 65 | manger61-cow (head) / manger61-cow (Mesh) | 1.5 | 5.7 | low | Hair, hats, braids, clothing and accessory intersections | yes | [still](stills/050-s65-253.08.jpg) `s65:acc:manger61-cow~manger61-cow:Mesh@253.00` |

## Hidden from the camera (36): not on screen or covered by something nearer

| # | Time | Shot | Objects | Depth (cm) | Size at 1080p (px) | Severity | Category | Visible | Note |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 0:05.33-0:05.38 | 2 | ama (right thigh) / ama (m_g_tunic) | 2 | 10.8 | hidden | Hair, hats, braids, clothing and accessory intersections | no |  `s2:acc:ama~ama:m_g_tunic@5.25` |
| 2 | 0:16.33-0:16.75 | 5 | mary (head) / set (WrapUnder @(-0.3,0.9,-6.5)) | 1.7 | 5.3 | hidden | Character-to-environment intersections | no |  `s5:cs:mary~set:WrapUnder@16.25` |
| 3 | 0:17.92-0:17.96 | 5 | mary (left forearm) / set (HemUnder @(-0.3,0.8,-6.7)) | 1.5 | 4.8 | hidden | Character-to-environment intersections; also: Hair, hats, braids, clothing and accessory intersections | no |  `s5:cs:mary~set:HemUnder@18.00` |
| 4 | 0:20.79-0:20.92 | 5 | mary (head) / set (HemUnder @(-0.3,1.2,-6.7)) | 1.8 | 5.6 | hidden | Character-to-environment intersections | no |  `s5:cs:mary~set:HemUnder@20.75` |
| 5 | 0:20.83-0:20.92 | 5 | mary (head) / set (Swaddle @(-0.2,1.1,-6.6)) | 1.6 | 5.1 | hidden | Character-to-environment intersections | no |  `s5:cs:mary~set:Swaddle@20.75` |
| 6 | 0:27.50-0:27.63 | 7 | mary (head) / set (HemUnder @(-0.3,1.0,-6.6)) | 2.1 | 29.7 | hidden | Character-to-environment intersections | no |  `s7:cs:mary~set:HemUnder@27.50` |
| 7 | 0:29.02-0:29.13 | 8 | mary (head) / set (Swaddle @(-0.2,0.9,-6.5)) | 1.8 | 11.5 | hidden | Character-to-environment intersections; also: Collisions occurring during intermediate animation frames; Walking, dancing, sitting and turning animation collisions | no |  `s8:cs:mary~set:Swaddle@29.00` |
| 8 | 0:58.04-0:58.13 | 16 | dog (left foot) / dog (right foot) | 1.5 | 4.3 | hidden | Character self-intersections | no |  `s16:self:dog~dog@58.00` |
| 9 | 0:59.33-0:59.38 | 16 | ama (left foot) / set (manger61 @(-7.3,-0.1,1.2)) | 1.5 | 5.6 | hidden | Character-to-environment intersections; also: Walking, dancing, sitting and turning animation collisions | no |  `s16:cs:ama~set:manger61@59.25` |
| 10 | 1:23.50-1:23.64 | 23 | ama (left forearm) / pip (right forearm) | 1.9 | 7.4 | hidden | Character-to-character intersections; also: Hair, hats, braids, clothing and accessory intersections; Incorrect character spacing and movement paths; Walking, dancing, sitting and turning animation collisions; Collisions occurring during intermediate animation frames | no |  `s23:cc:ama~pip@83.50` |
| 11 | 1:41.75-1:41.96 | 27 | joseph (right hand) / mary (left hand) | 2.8 | 10.8 | hidden | Character-to-character intersections; also: Hair, hats, braids, clothing and accessory intersections | no |  `s27:cc:joseph~mary@101.75` |
| 12 | 1:41.75-1:41.96 | 27 | mary (right hand) / set (manger61 @(0.0,0.6,-6.6)) | 1.7 | 7.8 | hidden | Character-to-environment intersections | no |  `s27:cs:mary~set:manger61@101.75` |
| 13 | 1:41.96-1:42.08 | 28 | joseph (right hand) / mary (left forearm) | 2.6 | 2.2 | hidden | Character-to-character intersections; also: Hair, hats, braids, clothing and accessory intersections | no |  `s28:cc:joseph~mary@102.00` |
| 14 | 1:41.96-1:42.00 | 28 | mary (right hand) / set (manger61 @(0.0,0.6,-6.6)) | 1.6 | 1.4 | hidden | Character-to-environment intersections | no |  `s28:cs:mary~set:manger61@102.00` |
| 15 | 1:48.53-1:48.57 | 29 | ama (head) / joseph (left hand) | 1.5 | 5.1 | hidden | Character-to-character intersections; also: Hair, hats, braids, clothing and accessory intersections; Collisions occurring during intermediate animation frames | no |  `s29:cc:ama~joseph@108.50` |
| 16 | 1:49.06-1:49.13 | 30 | teo (torso) / set (manger61_toy @(-1.0,0.2,-6.1)) | 2.3 | 29.2 | hidden | Character-to-environment intersections; also: Incorrect character spacing and movement paths; Collisions occurring during intermediate animation frames; Walking, dancing, sitting and turning animation collisions | no |  `s30:cs:teo~set:manger61_toy@109.00` |
| 17 | 1:49.19-1:49.29 | 30 | joseph (left hand) / ama (head) | 2.2 | 21.8 | hidden | Character-to-character intersections; also: Hair, hats, braids, clothing and accessory intersections; Collisions occurring during intermediate animation frames; Walking, dancing, sitting and turning animation collisions | no |  `s30:cc:ama~joseph@109.25` |
| 18 | 1:49.69-1:49.75 | 30 | teo (torso) / set (manger61_toy @(-1.0,0.2,-6.1)) | 1.8 | 23 | hidden | Character-to-environment intersections; also: Incorrect character spacing and movement paths; Collisions occurring during intermediate animation frames; Walking, dancing, sitting and turning animation collisions | no |  `s30:cs:teo~set:manger61_toy@109.75` |
| 19 | 1:54.08-1:54.46 | 31 | teo (right forearm) / teo (torso) | 1.8 | 7.4 | hidden | Character self-intersections; also: Hair, hats, braids, clothing and accessory intersections | no |  `s31:self:teo~teo@114.00` |
| 20 | 2:15.98-2:16.96 | 36 | joseph (right hand) / mary (left forearm) | 2.7 | 5.4 | hidden | Character-to-character intersections; also: Collisions occurring during intermediate animation frames; Hair, hats, braids, clothing and accessory intersections | no |  `s36:cc:joseph~mary@136.00` |
| 21 | 2:17.17-2:17.29 | 36 | teo (left forearm) / teo (torso) | 1.7 | 3.8 | hidden | Character self-intersections; also: Hair, hats, braids, clothing and accessory intersections | no |  `s36:self:teo~teo@137.25` |
| 22 | 2:27.50-2:27.58 | 39 | teo (left forearm) / teo (torso) | 1.6 | 22.4 | hidden | Character self-intersections; also: Hair, hats, braids, clothing and accessory intersections | no |  `s39:self:teo~teo@147.50` |
| 23 | 2:28.71-2:28.88 | 39 | teo (left forearm) / teo (torso) | 1.7 | 24.3 | hidden | Character self-intersections; also: Hair, hats, braids, clothing and accessory intersections | no |  `s39:self:teo~teo@148.75` |
| 24 | 2:35.92-2:36.21 | 41 | pip (left hand) / set (manger61 @(0.7,0.5,-6.3)) | 1.7 | 11 | hidden | Character-to-environment intersections | no |  `s41:cs:pip~set:manger61@156.00` |
| 25 | 2:37.83-2:37.88 | 42 | mary (right hand) / set (manger61 @(0.0,0.6,-6.6)) | 1.5 | 4.7 | hidden | Character-to-environment intersections | no |  `s42:cs:mary~set:manger61@157.75` |
| 26 | 2:41.67-2:41.71 | 43 | teo (left forearm) / teo (torso) | 1.5 | 16.9 | hidden | Character self-intersections; also: Hair, hats, braids, clothing and accessory intersections | no |  `s43:self:teo~teo@161.75` |
| 27 | 2:43.06-2:43.10 | 43 | ama (right forearm) / ama (torso) | 1.5 | 9.1 | hidden | Character self-intersections; also: Hair, hats, braids, clothing and accessory intersections; Collisions occurring during intermediate animation frames | no |  `s43:self:ama~ama@163.00` |
| 28 | 2:46.21-2:46.29 | 44 | mary (left forearm) / joseph (right hand) | 2.1 | 2 | hidden | Character-to-character intersections; also: Hair, hats, braids, clothing and accessory intersections; Collisions occurring during intermediate animation frames | no |  `s44:cc:joseph~mary@166.25` |
| 29 | 2:53.92-2:54.00 | 45 | teo (left forearm) / teo (torso) | 1.6 | 2.9 | hidden | Character self-intersections; also: Hair, hats, braids, clothing and accessory intersections | no |  `s45:self:teo~teo@174.00` |
| 30 | 3:10.42-3:10.58 | 49 | teo (left forearm) / set (manger61_toy @(-1.5,0.4,-6.2)) | 2.7 | 23.1 | hidden | Character-to-environment intersections; also: Hair, hats, braids, clothing and accessory intersections | no |  deeper than declared (2 cm: teo holds the toy) `s49:cs:teo~set:manger61_toy@190.50` |
| 31 | 3:14.29-3:14.83 | 50 | teo (left forearm) / teo (torso) | 2 | 15 | hidden | Character self-intersections; also: Hair, hats, braids, clothing and accessory intersections | no |  `s50:self:teo~teo@194.25` |
| 32 | 3:17.88-3:17.92 | 51 | teo (left hand) / set (manger61 @(-0.7,0.5,-6.3)) | 1.7 | 12.7 | hidden | Character-to-environment intersections | no |  `s51:cs:teo~set:manger61@198.00` |
| 33 | 3:23.00-3:27.08 | 53 | camera (near plane) / set (manger61 @(0.0,2.3,-5.6)) | 11.8 | 2852.2 | hidden | Camera near-plane intersections | no |  `s53:near:camera~set:manger61@203.00` |
| 34 | 3:32.83-3:32.88 | 55 | teo (left foot) / teo (right foot) | 1.5 | 27.6 | hidden | Character self-intersections | no |  `s55:self:teo~teo@212.75` |
| 35 | 3:56.54-3:57.29 | 61 | joseph (right hand) / mary (left forearm) | 2.8 | 5.1 | hidden | Character-to-character intersections; also: Hair, hats, braids, clothing and accessory intersections | no |  `s61:cc:joseph~mary@236.50` |
| 36 | 4:04.21-4:04.44 | 62 | teo (right forearm) / teo (head) | 2.1 | 12.6 | hidden | Character self-intersections; also: Hair, hats, braids, clothing and accessory intersections; Collisions occurring during intermediate animation frames | no |  `s62:self:teo~teo@244.25` |

## Declared contacts used (5)

| Source | Who / what | Window (s) | Allowed (cm) | Deepest seen (cm) | Frames | Reason |
|---|---|---|---|---|---|---|
| stage | ama (hand|forearm) / set:manger61_posy | 4.6-165.3 | 2 | 1.8 | 391 | ama holds the posy |
| stage | teo (hand|forearm) / set:manger61_toy | 12.600000000000001-34.199999999999996 | 2 | 2 | 174 | teo holds the toy |
| stage | mary (hand|forearm) / set:hayManger | 28.3-33.6 | 4 | 3 | 323 | Mary lays, strokes, tucks the baby or rests on the rim |
| manifest | pepper / set | all-all | 4 | 1.7 | 16 | KB: Pepper lies in the hay bed of her wicker basket (thin hay gives way) |
| stage | pip (hand|forearm) / set:manger61_loaf | 8.8-156 | 2 | 1.8 | 9 | pip holds the loaf |

## What was scanned

Stage: J2t. Owners: mary (person), joseph (person), ama (person), pip (person), teo (person), dog (animal), manger61-lamb (person), manger61-cow (person), pepper (person).
Meshes: 733 solid meshes; not solid and not tested: 17 ghost, 6 sky, 30 sprites, 2 points, 0 lines.

## Blind spots of this run

- Morph targets (face shapes, mouth, blinks) are not applied: a finger in a cheek is measured against the neutral face.
- Particles, sprites, lines and see-through effect meshes are not solid (17 ghost, 6 sky, 30 sprites, 2 points, 0 lines).
- A penetration thinner than the sample spacing (vertices 0.6 cm apart, triangle samples 1.2 cm on bodies, 1.5 cm on props and set) that has no sample inside can be missed.
- During a dissolve only the incoming shot is scanned; the outgoing shot is checked in its own frames before the dissolve.
- Visibility uses a depth buffer from the shot camera at 480x270: a clip smaller than about two pixels there can be marked visible or hidden wrongly; stills decide. Hidden findings whose points lie within one pixel of an occluding edge are flagged "hiddenBehindEdge".
- Owners outside the camera frustum are not scanned in that frame (they cannot be seen).
- Prop-to-prop pairs and floor contact do not get in-between samples; their depth is checked at every frame only.
- Some fast moments needed more than 8 in-between samples: there the largest step is 4.3 cm, so a penetration up to about 5.8 cm deep could fall between samples.
