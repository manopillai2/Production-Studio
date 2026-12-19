# Clipping gate: episode 60: FAIL

Server http://localhost:5198, build 8e5e64377b24130ca2e3, direction b75bacab1879144946c0, made 2026-12-18T03:15:38.063Z. Runtime 70 s.
Frames: 3120 at 24 fps (every rendered frame of 129.96 s) + 1528992 in-between samples (swept test: no step moves two nearby parts closer by more than 3 cm).
Thresholds (cm): self 1.5, handHand 2.5, body 1.5, prop 1.5, set 1.5, ground 2, layer 1.5. Manifest: projects/ep60-ringa-ringa-little-roses/clipping-contacts.json (8c25402c7ec8695460ca).

## Why it fails

- 45 visible clipping fault(s) that no contact declares (0 high, 13 medium, 32 low), in 60 time ranges

## Visible faults (45): one row per fault (the ranges of one pair that follow each other within 1 s)

| # | Time | Shots | Objects | Depth (cm) | Size at 1080p (px) | Severity | Category | Ranges | Still |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 0:20.83-0:20.92 | 7 | ama (right hand) / set (rose60 @(-0.6,0.5,-0.7)) | 2.7 | 23.1 | medium | Character-to-environment intersections | 1 | [still](stills/007-s7-20.88.jpg) `F:s7:cs:ama~set:rose60@20.75` |
| 2 | 0:21.96-0:23.83 | 8 | ama (right hand) / set (rose60 @(-0.5,0.8,-0.7)) | 1.9 | 9.4 | medium | Character-to-environment intersections | 1 | [still](stills/009-s8-23.38.jpg) `F:s8:cs:ama~set:rose60@22.00` |
| 3 | 0:22.08-0:23.17 | 8 | nico (head) / bea (right forearm) | 2.4 | 8.5 | medium | Character-to-character intersections | 1 | [still](stills/010-s8-22.46.jpg) `F:s8:cc:bea~nico@22.00` |
| 4 | 0:31.29-0:33.92 | 10-11 | pip (right forearm) / set (rose60 @(-2.2,0.5,0.5)) | 1.8 | 14.9 | medium | Character-to-environment intersections | 2 | [still](stills/018-s11-33.50.jpg) `F:s11:cs:pip~set:rose60@32.75` |
| 5 | 0:31.63-0:32.08 | 10-11 | pip (right forearm) / pip (torso) | 2.2 | 17.8 | medium | Character self-intersections | 2 | [still](stills/019-s11-31.88.jpg) `F:s11:self:pip~pip@31.75` |
| 6 | 0:33.50-0:33.73 | 11 | pip (left forearm) / pip (torso) | 5.2 | 19.1 | medium | Character self-intersections | 1 | [still](stills/020-s11-33.69.jpg) `F:s11:self:pip~pip@33.50` |
| 7 | 0:47.42-0:51.63 | 15 | granny (torso) / set (rose60 @(-3.5,0.1,-0.9)) | 2.9 | 8.1 | medium | Character-to-environment intersections | 1 | [still](stills/027-s15-48.83.jpg) `F:s15:cs:granny~set:rose60@47.50` |
| 8 | 0:51.67-0:52.17 | 16 | ama (right forearm) / ama (torso) | 2.6 | 17 | medium | Character self-intersections | 1 | [still](stills/033-s16-51.88.jpg) `F:s16:self:ama~ama@51.75` |
| 9 | 0:52.44-0:53.02 | 16 | nico (right hand) / nico (head) | 3.6 | 23 | medium | Character self-intersections | 1 | [still](stills/034-s16-52.50.jpg) `F:s16:self:nico~nico@52.50` |
| 10 | 0:54.42-1:19.00 | 17-23 | granny (torso) / set (rose60 @(-3.5,0.1,-0.9)) | 2.9 | 10.9 | medium | Character-to-environment intersections | 7 | [still](stills/035-s19-64.58.jpg) `F:s19:cs:granny~set:rose60@62.00` |
| 11 | 1:18.50-1:19.65 | 23-24 | teo (left hand) / teo (head) | 3.3 | 18.2 | medium | Character self-intersections | 2 | [still](stills/036-s24-79.13.jpg) `F:s24:self:teo~teo@79.00` |
| 12 | 1:18.63-1:19.98 | 23-24 | nico (right hand) / nico (head) | 5.7 | 29.7 | medium | Character self-intersections | 2 | [still](stills/037-s24-79.85.jpg) `F:s24:self:nico~nico@79.50` |
| 13 | 1:56.96-1:57.42 | 33 | pip (right foot) / pip (left foot) | 3.3 | 24.3 | medium | Character self-intersections | 1 | [still](stills/042-s33-117.29.jpg) `F:s33:self:pip~pip@117.00` |
| 14 | 0:00.00-0:00.54 | 1 | nico (left forearm) / nico (torso) | 2.2 | 5.6 | low | Character self-intersections | 1 | [still](stills/001-s1-0.50.jpg) `F:s1:self:nico~nico@0.00` |
| 15 | 0:00.00-0:07.21 | 1-2 | granny (torso) / set (rose60 @(-3.5,0.1,-0.9)) | 2.9 | 5.2 | low | Character-to-environment intersections | 2 | [still](stills/002-s2-6.92.jpg) `F:s2:cs:granny~set:rose60@3.50` |
| 16 | 0:06.88-0:06.96 | 2 | bea (left forearm) / bea (m_Leftarm) | 1.7 | 3.8 | low | Hair, hats, braids, clothing and accessory intersections | 1 | [still](stills/003-s2-6.88.jpg) `F:s2:acc:bea~bea:m_Leftarm@7.00` |
| 17 | 0:12.79-0:16.00 | 5 | nico (head) / bea (right forearm) | 2.7 | 7.5 | low | Character-to-character intersections | 1 | [still](stills/004-s5-13.63.jpg) `F:s5:cc:bea~nico@12.75` |
| 18 | 0:12.79-0:16.00 | 5 | granny (torso) / set (rose60 @(-3.5,0.1,-0.9)) | 2.9 | 4.7 | low | Character-to-environment intersections | 1 | [still](stills/005-s5-15.96.jpg) `F:s5:cs:granny~set:rose60@12.75` |
| 19 | 0:15.96-0:16.10 | 5-6 | pip (left forearm) / ama (right hand) | 2 | 14.7 | low | Character-to-character intersections | 2 | [still](stills/006-s6-16.04.jpg) `F:s6:cc:ama~pip@16.00` |
| 20 | 0:21.29-0:22.63 | 7-8 | pip (left hand) / set (rose60 @(-0.6,0.1,-0.7)) | 2.2 | 14 | low | Character-to-environment intersections | 2 | [still](stills/008-s7-21.46.jpg) `F:s7:cs:pip~set:rose60@21.25` |
| 21 | 0:23.08-0:25.50 | 8-9 | bea (left forearm) / bea (m_Leftarm) | 7.9 | 5.7 | low | Hair, hats, braids, clothing and accessory intersections | 3 | [still](stills/011-s8-23.08.jpg) `F:s8:acc:bea~bea:m_Leftarm@23.00` |
| 22 | 0:26.00-0:31.83 | 10 | ama (right forearm) / set (rose60 @(-1.2,0.5,-1.1)) | 2 | 6.1 | low | Character-to-environment intersections | 1 | [still](stills/012-s10-29.58.jpg) `F:s10:cs:ama~set:rose60@26.00` |
| 23 | 0:26.00-0:39.00 | 10-12 | granny (torso) / set (rose60 @(-3.5,0.1,-0.9)) | 2.9 | 6.3 | low | Character-to-environment intersections | 3 | [still](stills/013-s10-27.88.jpg) `F:s10:cs:granny~set:rose60@26.00` |
| 24 | 0:26.34-0:26.45 | 10 | pip (left foot) / pip (right foot) | 3.1 | 12.2 | low | Character self-intersections | 1 | [still](stills/014-s10-26.38.jpg) `F:s10:self:pip~pip@26.25` |
| 25 | 0:26.63-0:31.83 | 10 | teo (right hand) / set (rose60 @(-1.2,0.6,-0.5)) | 1.7 | 5.9 | low | Character-to-environment intersections | 1 | [still](stills/015-s10-29.38.jpg) `F:s10:cs:teo~set:rose60@26.75` |
| 26 | 0:27.13-0:28.42 | 10 | pip (right forearm) / set (rose60 @(-0.7,0.5,-0.2)) | 1.6 | 6.6 | low | Character-to-environment intersections | 1 | [still](stills/016-s10-27.54.jpg) `F:s10:cs:pip~set:rose60@27.25` |
| 27 | 0:31.00-0:31.21 | 10 | bea (right forearm) / bea (torso) | 1.7 | 4.5 | low | Character self-intersections | 1 | [still](stills/017-s10-31.17.jpg) `F:s10:self:bea~bea@31.00` |
| 28 | 0:35.42-0:39.25 | 12-13 | ama (right forearm) / set (rose60 @(-0.2,0.6,-0.7)) | 2 | 13.4 | low | Character-to-environment intersections | 2 | [still](stills/021-s13-39.00.jpg) `F:s13:cs:ama~set:rose60@39.00` |
| 29 | 0:35.92-0:36.00 | 12 | bea (left forearm) / bea (m_Leftarm) | 1.7 | 3.7 | low | Hair, hats, braids, clothing and accessory intersections | 1 | [still](stills/022-s12-35.96.jpg) `F:s12:acc:bea~bea:m_Leftarm@36.00` |
| 30 | 0:36.17-0:36.21 | 12 | pip (right forearm) / set (rose60 @(-1.1,0.5,-0.5)) | 1.5 | 4.7 | low | Character-to-environment intersections | 1 | [still](stills/023-s12-36.17.jpg) `F:s12:cs:pip~set:rose60@36.25` |
| 31 | 0:38.39-0:38.63 | 12 | ama (right foot) / ama (left foot) | 3.8 | 14.5 | low | Character self-intersections | 2 | [still](stills/024-s12-38.40.jpg) `F:s12:self:ama~ama@38.50` |
| 32 | 0:38.83-0:39.00 | 12 | pip (right forearm) / set (rose60 @(-0.2,0.4,-1.3)) | 1.9 | 6.1 | low | Character-to-environment intersections | 1 | [still](stills/025-s12-38.88.jpg) `F:s12:cs:pip~set:rose60@38.75` |
| 33 | 0:39.00-0:39.13 | 13 | nico (left thigh) / nico (right thigh) | 1.8 | 9.9 | low | Character self-intersections | 2 | [still](stills/026-s13-39.08.jpg) `F:s13:self:nico~nico@39.00` |
| 34 | 0:47.50-0:47.71 | 15 | ama (left foot) / ama (m_Leftshaft) | 3.3 | 13.1 | low | Hair, hats, braids, clothing and accessory intersections | 2 | [still](stills/028-s15-47.50.jpg) `F:s15:acc:ama~ama:m_Leftshaft@47.50` |
| 35 | 0:49.00-0:49.71 | 15 | pip (right thigh) / pip (m_g_pina) | 3.5 | 11.6 | low | Hair, hats, braids, clothing and accessory intersections | 3 | [still](stills/029-s15-49.33.jpg) `F:s15:acc:pip~pip:m_g_pina@49.25` |
| 36 | 0:49.06-0:49.48 | 15 | ama (left forearm) / ama (torso) | 2.2 | 8.8 | low | Character self-intersections | 1 | [still](stills/030-s15-49.17.jpg) `F:s15:self:ama~ama@49.00` |
| 37 | 0:49.08-0:49.85 | 15 | teo (left thigh) / teo (right thigh) | 2.9 | 9.9 | low | Hair, hats, braids, clothing and accessory intersections | 3 | [still](stills/031-s15-49.79.jpg) `F:s15:acc:teo~teo@49.50` |
| 38 | 0:49.42-0:50.04 | 15 | nico (right foot) / nico (m_Rightleg) | 2 | 6.2 | low | Hair, hats, braids, clothing and accessory intersections | 3 | [still](stills/032-s15-49.42.jpg) `F:s15:acc:nico~nico:m_Rightleg@49.50` |
| 39 | 1:26.75-1:26.92 | 25 | nico (right hand) / nico (head) | 1.7 | 11 | low | Character self-intersections | 1 | [still](stills/038-s25-86.83.jpg) `F:s25:self:nico~nico@86.75` |
| 40 | 1:27.21-1:35.33 | 26-27 | granny (torso) / set (rose60 @(-3.5,0.1,-0.9)) | 2.9 | 7.2 | low | Character-to-environment intersections | 2 | [still](stills/039-s27-90.71.jpg) `F:s27:cs:granny~set:rose60@90.25` |
| 41 | 1:30.27-1:30.38 | 27 | teo (head) / nico (right hand) | 2 | 6.7 | low | Character-to-character intersections | 1 | [still](stills/040-s27-90.33.jpg) `F:s27:cc:nico~teo@90.25` |
| 42 | 1:50.21-1:54.83 | 32 | granny (torso) / set (rose60 @(-3.5,0.1,-0.9)) | 3 | 6.8 | low | Character-to-environment intersections | 1 | [still](stills/041-s32-112.92.jpg) `F:s32:cs:granny~set:rose60@110.25` |
| 43 | 1:58.00-2:10.00 | 34-35 | granny (torso) / set (rose60 @(-3.5,0.1,-0.9)) | 2.9 | 6.8 | low | Character-to-environment intersections | 2 | [still](stills/043-s34-119.96.jpg) `F:s34:cs:granny~set:rose60@118.00` |
| 44 | 1:59.96-2:00.56 | 34-35 | teo (left forearm) / teo (torso) | 2 | 7.6 | low | Character self-intersections | 2 | [still](stills/044-s35-120.50.jpg) `F:s35:self:teo~teo@120.00` |
| 45 | 2:00.00-2:00.25 | 35 | ama (right forearm) / ama (torso) | 2.3 | 9.1 | low | Character self-intersections | 1 | [still](stills/045-s35-120.13.jpg) `F:s35:self:ama~ama@120.00` |

The ranges of every fault are listed below (finding ids, for waivers).

## Visible ranges, not waived (60)

| # | Time | Shot | Objects | Depth (cm) | Size at 1080p (px) | Severity | Category | Visible | Still |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 0:00.00-0:00.54 | 1 | nico (left forearm) / nico (torso) | 2.2 | 5.6 | low | Character self-intersections; also: Hair, hats, braids, clothing and accessory intersections; Walking, dancing, sitting and turning animation collisions | yes | [still](stills/001-s1-0.50.jpg) `s1:self:nico~nico@0.00` |
| 2 | 0:00.00-0:03.42 | 1 | granny (torso) / set (rose60 @(-3.5,0.1,-0.9)) | 2.9 | 4.7 | low | Character-to-environment intersections; also: Hair, hats, braids, clothing and accessory intersections; Incorrect character spacing and movement paths | yes |  `s1:cs:granny~set:rose60@0.00` |
| 3 | 0:03.42-0:07.21 | 2 | granny (torso) / set (rose60 @(-3.5,0.1,-0.9)) | 2.9 | 5.2 | low | Character-to-environment intersections; also: Hair, hats, braids, clothing and accessory intersections; Incorrect character spacing and movement paths | yes | [still](stills/002-s2-6.92.jpg) `s2:cs:granny~set:rose60@3.50` |
| 4 | 0:06.88-0:06.96 | 2 | bea (left forearm) / bea (m_Leftarm) | 1.7 | 3.8 | low | Hair, hats, braids, clothing and accessory intersections | yes | [still](stills/003-s2-6.88.jpg) `s2:acc:bea~bea:m_Leftarm@7.00` |
| 5 | 0:12.79-0:16.00 | 5 | nico (head) / bea (right forearm) | 2.7 | 7.5 | low | Character-to-character intersections | yes | [still](stills/004-s5-13.63.jpg) `s5:cc:bea~nico@12.75` |
| 6 | 0:12.79-0:16.00 | 5 | granny (torso) / set (rose60 @(-3.5,0.1,-0.9)) | 2.9 | 4.7 | low | Character-to-environment intersections; also: Hair, hats, braids, clothing and accessory intersections; Incorrect character spacing and movement paths | yes | [still](stills/005-s5-15.96.jpg) `s5:cs:granny~set:rose60@12.75` |
| 7 | 0:16.00-0:16.10 | 6 | pip (left forearm) / ama (right hand) | 2 | 14.7 | low | Character-to-character intersections; also: Collisions occurring during intermediate animation frames; Walking, dancing, sitting and turning animation collisions | yes | [still](stills/006-s6-16.04.jpg) `s6:cc:ama~pip@16.00` |
| 8 | 0:20.83-0:20.92 | 7 | ama (right hand) / set (rose60 @(-0.6,0.5,-0.7)) | 2.7 | 23.1 | medium | Character-to-environment intersections | yes | [still](stills/007-s7-20.88.jpg) `s7:cs:ama~set:rose60@20.75` |
| 9 | 0:21.29-0:21.88 | 7 | pip (left hand) / set (rose60 @(-0.6,0.1,-0.7)) | 1.8 | 14 | low | Character-to-environment intersections | yes | [still](stills/008-s7-21.46.jpg) `s7:cs:pip~set:rose60@21.25` |
| 10 | 0:21.88-0:22.63 | 8 | pip (left hand) / set (rose60 @(-0.6,0.1,-0.7)) | 2.2 | 6.9 | low | Character-to-environment intersections; also: Walking, dancing, sitting and turning animation collisions | yes |  `s8:cs:pip~set:rose60@22.00` |
| 11 | 0:21.96-0:23.83 | 8 | ama (right hand) / set (rose60 @(-0.5,0.8,-0.7)) | 1.9 | 9.4 | medium | Character-to-environment intersections; also: Walking, dancing, sitting and turning animation collisions | yes | [still](stills/009-s8-23.38.jpg) `s8:cs:ama~set:rose60@22.00` |
| 12 | 0:22.08-0:23.17 | 8 | nico (head) / bea (right forearm) | 2.4 | 8.5 | medium | Character-to-character intersections; also: Walking, dancing, sitting and turning animation collisions; Collisions occurring during intermediate animation frames | yes | [still](stills/010-s8-22.46.jpg) `s8:cc:bea~nico@22.00` |
| 13 | 0:23.08-0:23.13 | 8 | bea (left forearm) / bea (m_Leftarm) | 1.6 | 5.7 | low | Hair, hats, braids, clothing and accessory intersections; also: Walking, dancing, sitting and turning animation collisions | yes | [still](stills/011-s8-23.08.jpg) `s8:acc:bea~bea:m_Leftarm@23.00` |
| 14 | 0:26.00-0:31.83 | 10 | ama (right forearm) / set (rose60 @(-1.2,0.5,-1.1)) | 2 | 6.1 | low | Character-to-environment intersections | yes | [still](stills/012-s10-29.58.jpg) `s10:cs:ama~set:rose60@26.00` |
| 15 | 0:26.00-0:31.83 | 10 | granny (torso) / set (rose60 @(-3.5,0.1,-0.9)) | 2.9 | 6.3 | low | Character-to-environment intersections; also: Hair, hats, braids, clothing and accessory intersections; Incorrect character spacing and movement paths | yes | [still](stills/013-s10-27.88.jpg) `s10:cs:granny~set:rose60@26.00` |
| 16 | 0:26.34-0:26.45 | 10 | pip (left foot) / pip (right foot) | 3.1 | 12.2 | low | Character self-intersections; also: Collisions occurring during intermediate animation frames; Walking, dancing, sitting and turning animation collisions | yes | [still](stills/014-s10-26.38.jpg) `s10:self:pip~pip@26.25` |
| 17 | 0:26.63-0:31.83 | 10 | teo (right hand) / set (rose60 @(-1.2,0.6,-0.5)) | 1.7 | 5.9 | low | Character-to-environment intersections; also: Walking, dancing, sitting and turning animation collisions | yes | [still](stills/015-s10-29.38.jpg) `s10:cs:teo~set:rose60@26.75` |
| 18 | 0:27.13-0:28.42 | 10 | pip (right forearm) / set (rose60 @(-0.7,0.5,-0.2)) | 1.6 | 6.6 | low | Character-to-environment intersections; also: Walking, dancing, sitting and turning animation collisions | yes | [still](stills/016-s10-27.54.jpg) `s10:cs:pip~set:rose60@27.25` |
| 19 | 0:31.00-0:31.21 | 10 | bea (right forearm) / bea (torso) | 1.7 | 4.5 | low | Character self-intersections | yes | [still](stills/017-s10-31.17.jpg) `s10:self:bea~bea@31.00` |
| 20 | 0:31.29-0:31.71 | 10 | pip (right forearm) / set (rose60 @(-2.6,0.4,0.7)) | 1.8 | 5.4 | low | Character-to-environment intersections; also: Walking, dancing, sitting and turning animation collisions | yes |  `s10:cs:pip~set:rose60@31.25` |
| 21 | 0:31.83-0:32.08 | 11 | pip (right forearm) / pip (torso) | 2.2 | 17.8 | medium | Character self-intersections | yes | [still](stills/019-s11-31.88.jpg) `s11:self:pip~pip@31.75` |
| 22 | 0:32.71-0:33.92 | 11 | pip (right forearm) / set (rose60 @(-2.2,0.5,0.5)) | 1.8 | 14.9 | medium | Character-to-environment intersections; also: Walking, dancing, sitting and turning animation collisions | yes | [still](stills/018-s11-33.50.jpg) `s11:cs:pip~set:rose60@32.75` |
| 23 | 0:33.50-0:33.73 | 11 | pip (left forearm) / pip (torso) | 5.2 | 19.1 | medium | Character self-intersections; also: Walking, dancing, sitting and turning animation collisions; Collisions occurring during intermediate animation frames | yes | [still](stills/020-s11-33.69.jpg) `s11:self:pip~pip@33.50` |
| 24 | 0:35.42-0:39.00 | 12 | ama (right forearm) / set (rose60 @(-0.4,0.5,-0.8)) | 2 | 6.9 | low | Character-to-environment intersections; also: Walking, dancing, sitting and turning animation collisions | yes |  `s12:cs:ama~set:rose60@35.50` |
| 25 | 0:35.42-0:39.00 | 12 | granny (torso) / set (rose60 @(-3.5,0.1,-0.9)) | 2.9 | 5.6 | low | Character-to-environment intersections; also: Hair, hats, braids, clothing and accessory intersections; Incorrect character spacing and movement paths | yes |  `s12:cs:granny~set:rose60@35.50` |
| 26 | 0:35.92-0:36.00 | 12 | bea (left forearm) / bea (m_Leftarm) | 1.7 | 3.7 | low | Hair, hats, braids, clothing and accessory intersections | yes | [still](stills/022-s12-35.96.jpg) `s12:acc:bea~bea:m_Leftarm@36.00` |
| 27 | 0:36.17-0:36.21 | 12 | pip (right forearm) / set (rose60 @(-1.1,0.5,-0.5)) | 1.5 | 4.7 | low | Character-to-environment intersections; also: Walking, dancing, sitting and turning animation collisions | yes | [still](stills/023-s12-36.17.jpg) `s12:cs:pip~set:rose60@36.25` |
| 28 | 0:38.39-0:38.63 | 12 | ama (right foot) / ama (left foot) | 3.8 | 14.5 | low | Character self-intersections; also: Collisions occurring during intermediate animation frames; Walking, dancing, sitting and turning animation collisions | yes | [still](stills/024-s12-38.40.jpg) `s12:self:ama~ama@38.50` |
| 29 | 0:38.40-0:38.46 | 12 | ama (right shin) / ama (left foot) | 3.4 | 13 | low | Hair, hats, braids, clothing and accessory intersections; also: Collisions occurring during intermediate animation frames; Walking, dancing, sitting and turning animation collisions | yes |  deeper than declared (3 cm: garment shell over own body: shoeroll drapes on the foot) `s12:acc:ama~ama@38.50` |
| 30 | 0:38.83-0:39.00 | 12 | pip (right forearm) / set (rose60 @(-0.2,0.4,-1.3)) | 1.9 | 6.1 | low | Character-to-environment intersections; also: Walking, dancing, sitting and turning animation collisions | yes | [still](stills/025-s12-38.88.jpg) `s12:cs:pip~set:rose60@38.75` |
| 31 | 0:39.00-0:39.08 | 13 | nico (left foot) / nico (right foot) | 1.7 | 9.1 | low | Hair, hats, braids, clothing and accessory intersections | yes |  `s13:acc:nico~nico@39.00` |
| 32 | 0:39.00-0:39.25 | 13 | ama (right forearm) / set (rose60 @(-0.2,0.6,-0.7)) | 1.9 | 13.4 | low | Character-to-environment intersections; also: Walking, dancing, sitting and turning animation collisions | yes | [still](stills/021-s13-39.00.jpg) `s13:cs:ama~set:rose60@39.00` |
| 33 | 0:39.08-0:39.13 | 13 | nico (left thigh) / nico (right thigh) | 1.8 | 9.9 | low | Character self-intersections; also: Walking, dancing, sitting and turning animation collisions | yes | [still](stills/026-s13-39.08.jpg) `s13:self:nico~nico@39.00` |
| 34 | 0:47.42-0:51.63 | 15 | granny (torso) / set (rose60 @(-3.5,0.1,-0.9)) | 2.9 | 8.1 | medium | Character-to-environment intersections; also: Hair, hats, braids, clothing and accessory intersections; Incorrect character spacing and movement paths | yes | [still](stills/027-s15-48.83.jpg) `s15:cs:granny~set:rose60@47.50` |
| 35 | 0:47.50-0:47.71 | 15 | ama (left foot) / ama (m_Leftshaft) | 3.3 | 13.1 | low | Hair, hats, braids, clothing and accessory intersections; also: Walking, dancing, sitting and turning animation collisions | yes | [still](stills/028-s15-47.50.jpg) deeper than declared (3 cm: garment shell over own body: shaft drapes on the foot) `s15:acc:ama~ama:m_Leftshaft@47.50` |
| 36 | 0:49.00-0:49.71 | 15 | pip (right forearm) / pip (torso) | 2.1 | 6.9 | low | Character self-intersections; also: Walking, dancing, sitting and turning animation collisions; Collisions occurring during intermediate animation frames | yes |  `s15:self:pip~pip@49.00` |
| 37 | 0:49.06-0:49.48 | 15 | ama (left forearm) / ama (torso) | 2.2 | 8.8 | low | Character self-intersections; also: Collisions occurring during intermediate animation frames; Walking, dancing, sitting and turning animation collisions | yes | [still](stills/030-s15-49.17.jpg) `s15:self:ama~ama@49.00` |
| 38 | 0:49.33-0:49.38 | 15 | pip (right thigh) / pip (m_g_pina) | 3.5 | 11.6 | low | Hair, hats, braids, clothing and accessory intersections; also: Walking, dancing, sitting and turning animation collisions | yes | [still](stills/029-s15-49.33.jpg) deeper than declared (3.5 cm: garment shell over own body: m_g_pina drapes on the torso) `s15:acc:pip~pip:m_g_pina@49.25` |
| 39 | 0:49.38-0:49.50 | 15 | pip (left foot) / pip (m_Leftleg) | 2.3 | 7.7 | low | Hair, hats, braids, clothing and accessory intersections; also: Walking, dancing, sitting and turning animation collisions | yes |  `s15:acc:pip~pip:m_Leftleg@49.50` |
| 40 | 0:49.42-0:49.50 | 15 | nico (right foot) / nico (m_Rightleg) | 1.9 | 6.2 | low | Hair, hats, braids, clothing and accessory intersections | yes | [still](stills/032-s15-49.42.jpg) `s15:acc:nico~nico:m_Rightleg@49.50` |
| 41 | 0:49.42-0:49.85 | 15 | teo (left thigh) / teo (right thigh) | 2.9 | 9.9 | low | Hair, hats, braids, clothing and accessory intersections; also: Collisions occurring during intermediate animation frames | yes | [still](stills/031-s15-49.79.jpg) `s15:acc:teo~teo@49.50` |
| 42 | 0:49.67-0:49.76 | 15 | nico (left thigh) / nico (right thigh) | 2 | 6.1 | low | Character self-intersections; also: Collisions occurring during intermediate animation frames | yes |  `s15:self:nico~nico@49.75` |
| 43 | 0:51.67-0:52.17 | 16 | ama (right forearm) / ama (torso) | 2.6 | 17 | medium | Character self-intersections; also: Walking, dancing, sitting and turning animation collisions | yes | [still](stills/033-s16-51.88.jpg) `s16:self:ama~ama@51.75` |
| 44 | 0:52.44-0:53.02 | 16 | nico (right hand) / nico (head) | 3.6 | 23 | medium | Character self-intersections; also: Collisions occurring during intermediate animation frames | yes | [still](stills/034-s16-52.50.jpg) `s16:self:nico~nico@52.50` |
| 45 | 1:02.00-1:04.63 | 19 | granny (torso) / set (rose60 @(-3.5,0.1,-0.9)) | 2.9 | 10.9 | medium | Character-to-environment intersections; also: Hair, hats, braids, clothing and accessory intersections; Incorrect character spacing and movement paths | yes | [still](stills/035-s19-64.58.jpg) `s19:cs:granny~set:rose60@62.00` |
| 46 | 1:07.42-1:10.21 | 21 | granny (torso) / set (rose60 @(-3.5,0.1,-0.9)) | 2.9 | 8.6 | medium | Character-to-environment intersections; also: Hair, hats, braids, clothing and accessory intersections; Incorrect character spacing and movement paths | yes |  `s21:cs:granny~set:rose60@67.50` |
| 47 | 1:10.21-1:14.83 | 22 | granny (torso) / set (rose60 @(-3.5,0.1,-0.9)) | 2.9 | 6.7 | low | Character-to-environment intersections; also: Hair, hats, braids, clothing and accessory intersections; Incorrect character spacing and movement paths | yes |  `s22:cs:granny~set:rose60@70.25` |
| 48 | 1:14.83-1:19.00 | 23 | granny (torso) / set (rose60 @(-3.5,0.1,-0.9)) | 2.9 | 9.8 | medium | Character-to-environment intersections; also: Hair, hats, braids, clothing and accessory intersections; Incorrect character spacing and movement paths | yes |  `s23:cs:granny~set:rose60@74.75` |
| 49 | 1:18.50-1:19.00 | 23 | teo (left hand) / teo (head) | 3 | 12.2 | low | Character self-intersections; also: Collisions occurring during intermediate animation frames | yes |  `s23:self:teo~teo@78.50` |
| 50 | 1:18.63-1:18.75 | 23 | nico (left hand) / nico (head) | 1.9 | 7.2 | low | Character self-intersections | yes |  `s23:self:nico~nico@78.75` |
| 51 | 1:19.00-1:19.65 | 24 | teo (left hand) / teo (head) | 3.3 | 18.2 | medium | Character self-intersections; also: Collisions occurring during intermediate animation frames | yes | [still](stills/036-s24-79.13.jpg) `s24:self:teo~teo@79.00` |
| 52 | 1:19.38-1:19.98 | 24 | nico (right hand) / nico (head) | 5.7 | 29.7 | medium | Character self-intersections; also: Collisions occurring during intermediate animation frames | yes | [still](stills/037-s24-79.85.jpg) `s24:self:nico~nico@79.50` |
| 53 | 1:26.75-1:26.92 | 25 | nico (right hand) / nico (head) | 1.7 | 11 | low | Character self-intersections; also: Walking, dancing, sitting and turning animation collisions | yes | [still](stills/038-s25-86.83.jpg) `s25:self:nico~nico@86.75` |
| 54 | 1:30.21-1:35.33 | 27 | granny (torso) / set (rose60 @(-3.5,0.1,-0.9)) | 2.9 | 7.2 | low | Character-to-environment intersections; also: Hair, hats, braids, clothing and accessory intersections; Incorrect character spacing and movement paths | yes | [still](stills/039-s27-90.71.jpg) `s27:cs:granny~set:rose60@90.25` |
| 55 | 1:30.27-1:30.38 | 27 | teo (head) / nico (right hand) | 2 | 6.7 | low | Character-to-character intersections; also: Collisions occurring during intermediate animation frames | yes | [still](stills/040-s27-90.33.jpg) `s27:cc:nico~teo@90.25` |
| 56 | 1:50.21-1:54.83 | 32 | granny (torso) / set (rose60 @(-3.5,0.1,-0.9)) | 3 | 6.8 | low | Character-to-environment intersections; also: Hair, hats, braids, clothing and accessory intersections; Incorrect character spacing and movement paths | yes | [still](stills/041-s32-112.92.jpg) `s32:cs:granny~set:rose60@110.25` |
| 57 | 1:56.96-1:57.42 | 33 | pip (right foot) / pip (left foot) | 3.3 | 24.3 | medium | Character self-intersections; also: Collisions occurring during intermediate animation frames; Walking, dancing, sitting and turning animation collisions | yes | [still](stills/042-s33-117.29.jpg) `s33:self:pip~pip@117.00` |
| 58 | 1:58.00-2:00.00 | 34 | granny (torso) / set (rose60 @(-3.5,0.1,-0.9)) | 2.9 | 6.8 | low | Character-to-environment intersections; also: Hair, hats, braids, clothing and accessory intersections; Incorrect character spacing and movement paths | yes | [still](stills/043-s34-119.96.jpg) `s34:cs:granny~set:rose60@118.00` |
| 59 | 2:00.00-2:00.56 | 35 | teo (left forearm) / teo (torso) | 2 | 7.6 | low | Character self-intersections; also: Hair, hats, braids, clothing and accessory intersections; Walking, dancing, sitting and turning animation collisions; Collisions occurring during intermediate animation frames | yes | [still](stills/044-s35-120.50.jpg) `s35:self:teo~teo@120.00` |
| 60 | 2:00.00-2:00.25 | 35 | ama (right forearm) / ama (torso) | 2.3 | 9.1 | low | Character self-intersections; also: Collisions occurring during intermediate animation frames | yes | [still](stills/045-s35-120.13.jpg) `s35:self:ama~ama@120.00` |

## Hidden from the camera (31): not on screen or covered by something nearer

| # | Time | Shot | Objects | Depth (cm) | Size at 1080p (px) | Severity | Category | Visible | Note |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 0:02.23-0:02.29 | 1 | bea (right shin) / bea (left shin) | 1.8 | 4.6 | hidden | Character self-intersections; also: Collisions occurring during intermediate animation frames; Walking, dancing, sitting and turning animation collisions | no |  `s1:self:bea~bea@2.25` |
| 2 | 0:04.08-0:04.13 | 2 | bea (left foot) / set (rose60 @(-3.5,0.0,0.3)) | 1.5 | 3.2 | hidden | Character-to-environment intersections; also: Walking, dancing, sitting and turning animation collisions | no |  `s2:cs:bea~set:rose60@4.00` |
| 3 | 0:04.88-0:04.92 | 2 | bea (left foot) / set (rose60 @(-3.1,0.0,0.1)) | 1.6 | 3.4 | hidden | Character-to-environment intersections; also: Walking, dancing, sitting and turning animation collisions | no |  `s2:cs:bea~set:rose60@5.00` |
| 4 | 0:15.96-0:16.00 | 5 | pip (left forearm) / ama (right hand) | 1.7 | 4.9 | hidden | Character-to-character intersections; also: Walking, dancing, sitting and turning animation collisions | no |  `s5:cc:ama~pip@16.00` |
| 5 | 0:16.04-0:16.14 | 6 | teo (right forearm) / ama (left hand) | 1.7 | 13.5 | hidden | Character-to-character intersections; also: Walking, dancing, sitting and turning animation collisions; Collisions occurring during intermediate animation frames | no |  `s6:cc:ama~teo@16.00` |
| 6 | 0:21.71-0:21.75 | 7 | teo (right hand) / set (rose60 @(-0.7,0.6,-0.4)) | 1.5 | 15.3 | hidden | Character-to-environment intersections | no |  `s7:cs:teo~set:rose60@21.75` |
| 7 | 0:21.88-0:23.83 | 8 | granny (torso) / set (rose60 @(-3.5,0.1,-0.9)) | 2.9 | 6.7 | hidden | Character-to-environment intersections; also: Hair, hats, braids, clothing and accessory intersections; Incorrect character spacing and movement paths | no |  `s8:cs:granny~set:rose60@22.00` |
| 8 | 0:24.07-0:24.35 | 9 | bea (right forearm) / bea (torso) | 7.9 | 114.4 | hidden | Character self-intersections; also: Collisions occurring during intermediate animation frames; Hair, hats, braids, clothing and accessory intersections | no |  `s9:self:bea~bea@24.00` |
| 9 | 0:24.79-0:25.50 | 9 | bea (left forearm) / bea (m_Leftarm) | 1.8 | 28.9 | hidden | Hair, hats, braids, clothing and accessory intersections; also: Walking, dancing, sitting and turning animation collisions | no |  `s9:acc:bea~bea:m_Leftarm@24.75` |
| 10 | 0:26.42-0:26.50 | 10 | teo (left forearm) / teo (torso) | 1.5 | 5.4 | hidden | Character self-intersections; also: Hair, hats, braids, clothing and accessory intersections; Collisions occurring during intermediate animation frames | no |  `s10:self:teo~teo@26.50` |
| 11 | 0:27.38-0:27.42 | 10 | bea (right foot) / set (rose60 @(-3.1,0.0,0.1)) | 1.7 | 4.7 | hidden | Character-to-environment intersections; also: Walking, dancing, sitting and turning animation collisions | no |  `s10:cs:bea~set:rose60@27.50` |
| 12 | 0:31.63-0:31.83 | 10 | pip (right forearm) / pip (torso) | 2.1 | 6.5 | hidden | Character self-intersections; also: Walking, dancing, sitting and turning animation collisions | no |  `s10:self:pip~pip@31.75` |
| 13 | 0:31.83-0:35.42 | 11 | granny (torso) / set (rose60 @(-3.5,0.1,-0.9)) | 2.9 | 12.5 | hidden | Character-to-environment intersections; also: Hair, hats, braids, clothing and accessory intersections; Incorrect character spacing and movement paths | no |  `s11:cs:granny~set:rose60@31.75` |
| 14 | 0:34.83-0:34.88 | 11 | bea (left foot) / set (rose60 @(-3.1,0.0,0.1)) | 1.9 | 11.3 | hidden | Character-to-environment intersections; also: Walking, dancing, sitting and turning animation collisions | no |  `s11:cs:bea~set:rose60@34.75` |
| 15 | 0:38.76-0:38.85 | 12 | pip (left hand) / pip (torso) | 3.9 | 12.2 | hidden | Character self-intersections; also: Collisions occurring during intermediate animation frames; Walking, dancing, sitting and turning animation collisions | no |  `s12:self:pip~pip@38.75` |
| 16 | 0:39.07-0:39.17 | 13 | pip (left thigh) / pip (right thigh) | 1.8 | 9.9 | hidden | Character self-intersections; also: Collisions occurring during intermediate animation frames; Walking, dancing, sitting and turning animation collisions | no |  `s13:self:pip~pip@39.00` |
| 17 | 0:47.05-0:47.17 | 14 | nico (right forearm) / nico (torso) | 3.8 | 26.2 | hidden | Character self-intersections; also: Hair, hats, braids, clothing and accessory intersections; Collisions occurring during intermediate animation frames; Walking, dancing, sitting and turning animation collisions | no |  `s14:self:nico~nico@47.00` |
| 18 | 0:47.50-0:47.54 | 15 | ama (left forearm) / ama (torso) | 1.7 | 7.5 | hidden | Character self-intersections | no |  `s15:self:ama~ama@47.50` |
| 19 | 0:49.08-0:49.13 | 15 | teo (right forearm) / teo (torso) | 1.5 | 5.2 | hidden | Character self-intersections; also: Hair, hats, braids, clothing and accessory intersections | no |  `s15:self:teo~teo@49.00` |
| 20 | 0:49.67-0:49.83 | 15 | teo (left foot) / teo (m_Leftleg) | 2.7 | 9 | hidden | Hair, hats, braids, clothing and accessory intersections | no |  `s15:acc:teo~teo:m_Leftleg@49.75` |
| 21 | 0:49.92-0:50.04 | 15 | nico (left foot) / nico (m_Leftleg) | 1.6 | 5.1 | hidden | Hair, hats, braids, clothing and accessory intersections | no |  `s15:acc:nico~nico:m_Leftleg@50.00` |
| 22 | 0:53.83-0:53.88 | 16 | ama (right foot) / ama (left foot) | 1.5 | 9.7 | hidden | Hair, hats, braids, clothing and accessory intersections | no |  `s16:acc:ama~ama@53.75` |
| 23 | 0:54.42-0:57.00 | 17 | granny (torso) / set (rose60 @(-3.5,0.1,-0.9)) | 2.9 | 17.3 | hidden | Character-to-environment intersections; also: Hair, hats, braids, clothing and accessory intersections; Incorrect character spacing and movement paths | no |  `s17:cs:granny~set:rose60@54.50` |
| 24 | 0:57.00-1:02.00 | 18 | granny (torso) / set (rose60 @(-3.5,0.1,-0.9)) | 2.9 | 7.6 | hidden | Character-to-environment intersections; also: Hair, hats, braids, clothing and accessory intersections; Incorrect character spacing and movement paths | no |  `s18:cs:granny~set:rose60@57.00` |
| 25 | 1:04.63-1:07.42 | 20 | granny (torso) / set (rose60 @(-3.5,0.1,-0.9)) | 2.9 | 8.6 | hidden | Character-to-environment intersections; also: Hair, hats, braids, clothing and accessory intersections; Incorrect character spacing and movement paths | no |  `s20:cs:granny~set:rose60@64.75` |
| 26 | 1:23.54-1:25.67 | 25 | teo (head) / teo (left forearm) | 3 | 20.5 | hidden | Character self-intersections; also: Collisions occurring during intermediate animation frames; Hair, hats, braids, clothing and accessory intersections | no |  `s25:self:teo~teo@83.50` |
| 27 | 1:27.21-1:30.21 | 26 | granny (torso) / set (rose60 @(-3.5,0.1,-0.9)) | 2.9 | 6.7 | hidden | Character-to-environment intersections; also: Hair, hats, braids, clothing and accessory intersections; Incorrect character spacing and movement paths | no |  `s26:cs:granny~set:rose60@87.25` |
| 28 | 1:59.96-2:00.00 | 34 | teo (left forearm) / teo (torso) | 1.5 | 6.9 | hidden | Character self-intersections; also: Hair, hats, braids, clothing and accessory intersections; Walking, dancing, sitting and turning animation collisions | no |  `s34:self:teo~teo@120.00` |
| 29 | 2:00.00-2:10.00 | 35 | granny (torso) / set (rose60 @(-3.5,0.1,-0.9)) | 2.9 | 8.5 | hidden | Character-to-environment intersections; also: Hair, hats, braids, clothing and accessory intersections; Incorrect character spacing and movement paths | no |  `s35:cs:granny~set:rose60@120.00` |
| 30 | 2:02.21-2:02.25 | 35 | teo (left shin) / teo (right thigh) | 1.6 | 5.2 | hidden | Hair, hats, braids, clothing and accessory intersections; also: Walking, dancing, sitting and turning animation collisions | no |  `s35:acc:teo~teo@122.25` |
| 31 | 2:09.42-2:09.96 | 35 | pip (left forearm) / pip (torso) | 1.6 | 4.5 | hidden | Character self-intersections | no |  `s35:self:pip~pip@129.50` |

## Declared contacts used (15)

| Source | Who / what | Window (s) | Allowed (cm) | Deepest seen (cm) | Frames | Reason |
|---|---|---|---|---|---|---|
| manifest | nico (thigh) / nico (short60) | all-all | 3.5 | 2.8 | 98 | garment shell over own body: short60 drapes on the thigh |
| manifest | teo (foot) / teo (shaft) | all-all | 3 | 2.8 | 66 | garment shell over own body: shaft drapes on the foot |
| manifest | ama (foot) / ama (shoeroll) | all-all | 3 | 3 | 28 | garment shell over own body: shoeroll drapes on the foot |
| manifest | ama (foot) / ama (shaft) | all-all | 3 | 3 | 4 | garment shell over own body: shaft drapes on the foot |
| manifest | nico (foot) / nico (shaft) | all-all | 3.2 | 2.8 | 15 | garment shell over own body: shoe shaft over the foot |
| manifest | pip (thigh) / pip (m_g_pina) | all-all | 3.5 | 1.9 | 3 | garment shell over own body: apron drapes on the thigh |
| manifest | pip (torso) / pip (m_g_pina) | all-all | 3.5 | 2 | 1 | garment shell over own body: m_g_pina drapes on the torso |
| manifest | nico (hand|forearm) / teo (hand|forearm) | 80.16-83.2 | 3 | 2.7 | 22 | Nico and Teo hold hands (joined hands, the palms meet and the forearms touch at the clasp) |
| manifest | nico (hand|forearm) / pip (hand|forearm) | 82.7-86.3 | 3 | 2.8 | 45 | Nico and Pip hold hands in the ring (joined hands, the palms meet and the forearms touch at the clasp) |
| manifest | pip (hand|forearm) / ama (hand|forearm) | 82.7-86.3 | 3 | 2.1 | 26 | Pip and Ama hold hands in the ring (joined hands, the palms meet and the forearms touch at the clasp) |
| manifest | kitten (torso) / kitten (m_bib) | all-all | 2 | 1.8 | 24 | garment shell over own body: m_bib drapes on the torso |
| manifest | pip (hand|forearm) / nico (hand|forearm) | 115-117.3 | 3 | 2.5 | 65 | Pip and Nico hold hands (joined hands, the palms meet and the forearms touch at the clasp) |
| manifest | nico (hand|forearm) / teo (hand|forearm) | 116.3-118.5 | 3 | 2.7 | 3 | Nico and Teo hold hands (joined hands, the palms meet and the forearms touch at the clasp) |
| manifest | nico (hand|forearm) / pip (hand|forearm) | 120.2-124.3 | 3 | 2.1 | 15 | Nico and Pip hold hands in the ring (joined hands, the palms meet and the forearms touch at the clasp) |
| manifest | pip (hand|forearm) / ama (hand|forearm) | 120.2-124.3 | 3 | 1.6 | 6 | Pip and Ama hold hands in the ring (joined hands, the palms meet and the forearms touch at the clasp) |

## What was scanned

Stage: By0. Owners: nico (person), pip (person), teo (person), ama (person), granny (person), bea (person), pup (animal), kitten (animal).
Meshes: 1003 solid meshes; not solid and not tested: 6 ghost, 3 sky, 33 sprites, 2 points, 0 lines.

## Blind spots of this run

- Morph targets (face shapes, mouth, blinks) are not applied: a finger in a cheek is measured against the neutral face.
- Particles, sprites, lines and see-through effect meshes are not solid (6 ghost, 3 sky, 33 sprites, 2 points, 0 lines).
- A penetration thinner than the sample spacing (vertices 0.6 cm apart, triangle samples 1.2 cm on bodies, 1.5 cm on props and set) that has no sample inside can be missed.
- During a dissolve only the incoming shot is scanned; the outgoing shot is checked in its own frames before the dissolve.
- Visibility uses a depth buffer from the shot camera at 480x270: a clip smaller than about two pixels there can be marked visible or hidden wrongly; stills decide. Hidden findings whose points lie within one pixel of an occluding edge are flagged "hiddenBehindEdge".
- Owners outside the camera frustum are not scanned in that frame (they cannot be seen).
- Prop-to-prop pairs and floor contact do not get in-between samples; their depth is checked at every frame only.
- Some fast moments needed more than 8 in-between samples: there the largest step is 7.3 cm, so a penetration up to about 8.8 cm deep could fall between samples.
