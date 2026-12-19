# CMU motion capture: raw BVH set (Human Motion Library, round 1)

Downloaded 16 Dec 2026. Raw source files only: nothing has been converted, cleaned or retargeted.
Licence matrix and plan: `docs/animation/MOTION-SOURCES.md`.

## Source

- Data: Carnegie Mellon University Graphics Lab Motion Capture Database, http://mocap.cs.cmu.edu (collected 2001-2008, NSF grant EIA-0196217).
- Files: the "MotionBuilder-friendly" BVH conversion by Bruce Hahne (cgspeed.com, 2010 re-release),
  fetched file by file from the public GitHub mirror https://github.com/una-dinosauria/cmu-mocap
  (`https://raw.githubusercontent.com/una-dinosauria/cmu-mocap/master/data/<subject>/<id>.bvh`). No login.
- The original cgspeed zips (MediaFire) are listed at
  https://www.sites.google.com/a/cgspeed.com/cgspeed/motion-capture/the-motionbuilder-friendly-bvh-conversion-release-of-cmus-motion-capture-database
- `READMEFIRST-cgspeed.txt` in this folder is the converter's own README, copied unchanged.

## Licence notes, copied from the sources

CMU home page (mocap.cs.cmu.edu, read 16 Dec 2026):
> This dataset of motions is free for all uses.

CMU home page, usage box (same day):
> This data is free for use in research projects.
> You may include this data in commercially-sold products,
> but you may not resell this data directly, even in converted form.
> If you publish results obtained using this data, we would appreciate it
> if you would send the citation to your published paper to jkh+mocap@cs.cmu.edu,
> and also would add this text to your acknowledgments section:
> The data used in this project was obtained from mocap.cs.cmu.edu.
> The database was created with funding from NSF EIA-0196217.

CMU FAQ (mocap.cs.cmu.edu/faqs.php):
> How can I use this data?
> The motion capture data may be copied, modified, or redistributed without permission.

Bruce Hahne, READMEFIRST.txt (USAGE RIGHTS):
> CMU places no restrictions on the use of the original dataset, and I
> (Bruce) place no additional restrictions on the use of this particular
> BVH conversion.

cgspeed release page:
> The files are free to use worldwide for any purpose.

What this means for us: using these motions in monetised YouTube films is allowed. Do not sell or give away
the motion files themselves as a product (raw or retargeted). Keep them in the private repo. Credit is not
required for films; a line in the video description ("Some motion data from mocap.cs.cmu.edu") is a courtesy.

## Technical facts (checked from the files)

- 118 clips, 153 MB on disk (147 MiB), all valid BVH (`HIERARCHY` header checked).
- 120 fps (Frame Time .0083333) in every file. Our engine runs 30 fps: resample by 4 when baking.
- Frame 1 of every file is an added T-pose (arms 5 degrees down), facing +Z. Drop it before use.
- Skeleton: 31 joints, MotionBuilder-style names: Hips LHipJoint LeftUpLeg LeftLeg LeftFoot LeftToeBase
  RHipJoint RightUpLeg RightLeg RightFoot RightToeBase LowerBack Spine Spine1 Neck Neck1 Head
  LeftShoulder LeftArm LeftForeArm LeftHand LeftFingerBase LeftHandIndex1 LThumb (and the right side).
  No real finger motion. Units are CMU units, not metres: set the import scale by matching hip height.
- Raw optical data: expect some foot sliding, jitter and occasional bad frames (worst in low subject numbers).
- "Duration s" below counts all frames including the T-pose frame.

## Coverage and gaps

- Covered: normal, slow, fast, careful and styled walks; 90/180-degree and in-place turns; slow-walk-and-stop,
  walk-stop-walk, run-to-stop, start-to-run; sitting on high stool, stepstool, chair (143_18, 111_09), seats at
  low/medium/high height (75_17, 75_18, 75_20) and standing up; squat and kneel; bend-and-pick-up (waist and knees); carrying a box, toolbox, laundry basket,
  suitcase; idles with weight shift; conversation gestures, emotions, bow, curtsey, shrug; four waves;
  handshake, high five, hold hands and walk, comfort with hands on shoulders.
- Hug: CMU has no hug trial. Closest: 22_05 (both hands on the other person's shoulders) and 22_10
  (shelters a younger child). A hug will need Mixamo, keyframing or video capture.
- Children: every CMU performer is an adult. There is no child performer anywhere in the database.
  "Child" material here is adults acting: 142_01 "Childish" walk, 133_* "Baby Styled Walk", 111_03 crawling,
  hopscotch, peek-a-boo, ring-around-the-rosie, "I'm a little teapot", skipping (56_07).
  Retargeting adult mocap onto child proportions needs shorter steps and some exaggeration by hand.
- Carrying a baby: one trial exists, 79_89 "holding a baby" (adult with an imaginary baby, no prop data).
- Pure "start walking from standing" is not a labelled trial; most walk clips begin from a stand, so cut it from those.

## Clips

| CMU id | Group | CMU description | Frames | fps | Duration s | MB |
|---|---|---|---|---|---|---|
| 16_15 | walk-normal | walk | 472 | 120 | 3.9 | 0.35 |
| 69_01 | walk-normal | walk forward | 470 | 120 | 3.9 | 0.35 |
| 91_29 | walk-normal | NormalWalk | 2182 | 120 | 18.2 | 1.65 |
| 143_32 | walk-normal | Walk | 781 | 120 | 6.5 | 0.59 |
| 141_19 | walk-normal | Walk | 1194 | 120 | 9.9 | 0.91 |
| 16_33 | walk-slow-stop | slow walk, stop | 286 | 120 | 2.4 | 0.22 |
| 16_34 | walk-slow-stop | slow walk, stop | 348 | 120 | 2.9 | 0.26 |
| 91_10 | walk-slow | SlowWalk | 3176 | 120 | 26.5 | 2.40 |
| 120_19 | walk-slow | Walk slow | 12793 | 120 | 106.6 | 9.56 |
| 81_04 | walk-fast | walk at a brisk pace | 962 | 120 | 8.0 | 0.73 |
| 91_17 | walk-fast | QuickWalk | 1521 | 120 | 12.7 | 1.16 |
| 91_22 | walk-fast | CasualQuickWalk | 2107 | 120 | 17.5 | 1.60 |
| 142_14 | walk-fast | Rushed | 1664 | 120 | 13.9 | 1.26 |
| 77_28 | walk-careful | careful walk | 2971 | 120 | 24.7 | 2.24 |
| 77_31 | walk-careful | silent walk | 2107 | 120 | 17.5 | 1.61 |
| 91_18 | walk-careful | CarefulWalk LookingAround | 3364 | 120 | 28.0 | 2.54 |
| 139_29 | walk-careful | Sneaking | 2105 | 120 | 17.5 | 1.60 |
| 142_22 | walk-careful | Sneaky | 5222 | 120 | 43.5 | 3.96 |
| 142_01 | walk-style-kid | Childish | 5242 | 120 | 43.7 | 3.94 |
| 142_06 | walk-style-kid | Elated | 2645 | 120 | 22.0 | 2.00 |
| 142_08 | walk-style-kid | Happy | 3034 | 120 | 25.3 | 2.28 |
| 142_09 | walk-style-kid | Joy | 2667 | 120 | 22.2 | 2.02 |
| 142_13 | walk-style | Relaxed | 5160 | 120 | 43.0 | 3.87 |
| 142_15 | walk-style | Sad | 5375 | 120 | 44.8 | 4.04 |
| 142_16 | walk-style | Scared | 5819 | 120 | 48.5 | 4.41 |
| 142_19 | walk-style | Shy | 4494 | 120 | 37.4 | 3.38 |
| 142_07 | walk-style-elderly | Elderlyman | 8387 | 120 | 69.9 | 6.31 |
| 17_06 | walk-style | whistle, walk jauntily | 6201 | 120 | 51.7 | 4.66 |
| 16_17 | turn-90 | walk, 90-degree left turn | 519 | 120 | 4.3 | 0.39 |
| 16_19 | turn-90 | walk, 90-degree right turn | 411 | 120 | 3.4 | 0.31 |
| 69_20 | turn-90 | walk forward 90 degree right turn | 549 | 120 | 4.6 | 0.41 |
| 69_24 | turn-90 | walk forward 90 degree left turn | 428 | 120 | 3.6 | 0.32 |
| 69_28 | turn-90 | walk forward 90 degree smooth right turn | 465 | 120 | 3.9 | 0.35 |
| 69_31 | turn-90 | walk forward 90 degree smooth left turn | 373 | 120 | 3.1 | 0.28 |
| 69_06 | turn-repeated | walk and turn (repeated) | 5214 | 120 | 43.4 | 3.90 |
| 69_13 | turn-in-place | walk, turn in place (repeated) | 4751 | 120 | 39.6 | 3.57 |
| 69_18 | turn-in-place | turn in place (opposite direction) | 1055 | 120 | 8.8 | 0.79 |
| 91_54 | turn-180 | 180 | 679 | 120 | 5.6 | 0.52 |
| 91_56 | turn-90 | 90 | 501 | 120 | 4.2 | 0.38 |
| 133_11 | start-stop | Walk Stop Walk | 1063 | 120 | 8.8 | 0.81 |
| 143_02 | start-stop | Run to Stop | 209 | 120 | 1.7 | 0.16 |
| 143_03 | start-stop | Start to Run | 240 | 120 | 2.0 | 0.18 |
| 13_01 | sit-stand | sit on high stool, stand up | 2314 | 120 | 19.3 | 1.75 |
| 14_31 | sit-stand | sit on stepstool, stand up | 2095 | 120 | 17.4 | 1.59 |
| 14_32 | sit-stand | sit on stepstool, stand up | 2638 | 120 | 22.0 | 2.00 |
| 15_10 | sit-stand | sit on high stool, stand up | 2782 | 120 | 23.2 | 2.10 |
| 75_17 | sit-stand | medium sit | 325 | 120 | 2.7 | 0.25 |
| 75_18 | sit-stand | high sit | 304 | 120 | 2.5 | 0.23 |
| 75_20 | sit-stand | low sit | 497 | 120 | 4.1 | 0.38 |
| 111_09 | sit-stand | Get up from chair | 786 | 120 | 6.5 | 0.60 |
| 143_18 | sit-stand | Sit Down And Get Up | 753 | 120 | 6.3 | 0.57 |
| 143_19 | sit-stand | Sit On Stool And Get Up | 840 | 120 | 7.0 | 0.64 |
| 141_17 | sit-stand | Sit on Stool | 562 | 120 | 4.7 | 0.43 |
| 86_09 | sit-stand | walking, sitting, looking, stand up | 4795 | 120 | 39.9 | 3.62 |
| 22_03 | kneel | A sits, holds face in hands; B kneels, comforts A (2 subjects - subject A) | 813 | 120 | 6.8 | 0.62 |
| 69_70 | squat-pickup | walk up to object, squat, pick up object, set down in another place. | 1045 | 120 | 8.7 | 0.79 |
| 69_71 | squat-pickup | walk up to object, squat, pick up object, set down in another place | 1319 | 120 | 11.0 | 0.99 |
| 77_08 | kneel | investigating thing on ground with two hands | 1009 | 120 | 8.4 | 0.78 |
| 139_16 | getup-ground | Get Up From Ground | 654 | 120 | 5.4 | 0.50 |
| 140_08 | getup-ground | Get Up From Ground Laying on Back | 899 | 120 | 7.5 | 0.68 |
| 111_06 | getup-ground | Get up from floor | 1525 | 120 | 12.7 | 1.17 |
| 02_06 | bend-pickup | bend over, scoop up, rise, lift arm | 2236 | 120 | 18.6 | 1.69 |
| 26_09 | bend-pickup | bend, pick up | 741 | 120 | 6.2 | 0.56 |
| 26_10 | bend-pickup | bend, lift | 698 | 120 | 5.8 | 0.53 |
| 69_68 | bend-pickup | walk forward and pick up object, set down object | 825 | 120 | 6.9 | 0.62 |
| 69_72 | bend-pickup | walk up to object, pick up object, set down in another place | 1134 | 120 | 9.4 | 0.86 |
| 69_73 | bend-pickup | walk up to object, lean over, pick up object, set down in another place | 1092 | 120 | 9.1 | 0.82 |
| 115_01 | bend-pickup | Pick up box, bend from waist | 470 | 120 | 3.9 | 0.36 |
| 115_06 | bend-pickup | Picking box up, bending knees | 358 | 120 | 3.0 | 0.27 |
| 80_08 | bend-pickup | picking up something | 880 | 120 | 7.3 | 0.67 |
| 69_69 | carry | walk forward and pick up object, carry back object | 802 | 120 | 6.7 | 0.61 |
| 143_10 | carry | Walk And Pick up Tool Box | 576 | 120 | 4.8 | 0.44 |
| 143_11 | carry | Walk And Pick up Box | 658 | 120 | 5.5 | 0.50 |
| 143_13 | carry | Walk and Pick up Laundry Basket | 582 | 120 | 4.8 | 0.44 |
| 79_25 | carry | moving heavy box | 604 | 120 | 5.0 | 0.46 |
| 70_01 | carry | carry 5.5lb suitcase | 716 | 120 | 6.0 | 0.54 |
| 111_36 | carry | Walk and carry | 1466 | 120 | 12.2 | 1.13 |
| 123_07 | carry | 12.5lb | 1561 | 120 | 13.0 | 1.17 |
| 139_02 | idle | Shifting Weight | 938 | 120 | 7.8 | 0.71 |
| 140_06 | idle | Idle | 3563 | 120 | 29.7 | 2.69 |
| 140_07 | idle | Idle | 1236 | 120 | 10.3 | 0.93 |
| 141_20 | idle | Waiting | 764 | 120 | 6.4 | 0.58 |
| 40_10 | idle | wait for bus | 6215 | 120 | 51.8 | 4.67 |
| 77_02 | idle | standing | 938 | 120 | 7.8 | 0.71 |
| 18_08 | gesture | conversation - explain with hand gestures (2 subjects - subject A) | 2087 | 120 | 17.4 | 1.57 |
| 141_21 | gesture | Shrug | 273 | 120 | 2.3 | 0.21 |
| 138_11 | gesture | Story | 443 | 120 | 3.7 | 0.34 |
| 139_25 | gesture | Giving Directions | 664 | 120 | 5.5 | 0.51 |
| 79_69 | gesture | very happy | 818 | 120 | 6.8 | 0.62 |
| 79_70 | gesture | laughing | 764 | 120 | 6.4 | 0.58 |
| 79_71 | gesture | sad | 1080 | 120 | 9.0 | 0.81 |
| 79_73 | gesture | scared | 888 | 120 | 7.4 | 0.67 |
| 13_14 | gesture | laugh | 2425 | 120 | 20.2 | 1.82 |
| 141_13 | gesture | Stretch and Yawn | 369 | 120 | 3.1 | 0.29 |
| 141_26 | gesture | Curtsey | 399 | 120 | 3.3 | 0.31 |
| 111_02 | gesture | Bow | 424 | 120 | 3.5 | 0.32 |
| 141_16 | wave | Wave Hello | 300 | 120 | 2.5 | 0.23 |
| 143_25 | wave | Waving | 659 | 120 | 5.5 | 0.50 |
| 111_37 | wave | Wave | 325 | 120 | 2.7 | 0.25 |
| 13_26 | wave | direct traffic, wave | 3029 | 120 | 25.2 | 2.29 |
| 22_05 | interaction | A comforts B, puts both hands on B's shoulders (2 subjects - subject A) | 525 | 120 | 4.4 | 0.40 |
| 22_08 | interaction | hold hands, swing arms, walk (2 subjects - subject A) | 227 | 120 | 1.9 | 0.17 |
| 18_01 | interaction | walk, shake hands (2 subjects - subject A) | 304 | 120 | 2.5 | 0.23 |
| 141_22 | interaction | High Five | 199 | 120 | 1.6 | 0.16 |
| 22_10 | interaction | A shelters B, a younger child, from harm (2 subjects - subject A) | 518 | 120 | 4.3 | 0.40 |
| 79_89 | holding-baby | holding a baby | 886 | 120 | 7.4 | 0.68 |
| 75_13 | child-play | hopscotch | 374 | 120 | 3.1 | 0.29 |
| 143_31 | child-play | Hopscotch | 424 | 120 | 3.5 | 0.32 |
| 141_18 | child-play | Peek a Boo | 389 | 120 | 3.2 | 0.30 |
| 143_33 | child-play | Peek A Boo | 362 | 120 | 3.0 | 0.28 |
| 111_20 | child-play | Ring around the rosie | 1060 | 120 | 8.8 | 0.81 |
| 24_01 | child-play | nursery rhyme - "I'm a little teapot..." | 2073 | 120 | 17.3 | 1.59 |
| 143_36 | child-play | Airplane | 762 | 120 | 6.3 | 0.58 |
| 56_07 | child-play | vignettes - yawn, stretch, walk, run/jog, angrily grab, jump, skip, halt | 9421 | 120 | 78.5 | 7.16 |
| 133_21 | child-play | Walk | 787 | 120 | 6.5 | 0.59 |
| 133_01 | child-play | Walk Crawl | 1376 | 120 | 11.5 | 1.05 |
| 111_03 | child-play | Crawling | 1525 | 120 | 12.7 | 1.17 |
| 13_10 | child-play | jump up to grab, reach for, tiptoe | 2397 | 120 | 20.0 | 1.81 |

## Round 2 (16 Dec 2026, motion lab): run / jog

Same source and licence as above (GitHub mirror una-dinosauria/cmu-mocap, MotionBuilder-friendly BVH, 120 fps). Added for the
running tests of `projects/human-motion-lab/`; the library had no running clip.

| CMU id | Group | CMU description | Frames | fps | Duration s | MB |
|---|---|---|---|---|---|---|
| 35_17 | run | run/jog | 168 | 120 | 1.4 | 0.13 |
| 35_18 | run | run/jog | 176 | 120 | 1.5 | 0.14 |
| 35_22 | run | run/jog | 168 | 120 | 1.4 | 0.13 |
| 16_35 | run | run/jog, veer left | 163 | 120 | 1.4 | 0.13 |
| 16_36 | run | run/jog, veer right | 190 | 120 | 1.6 | 0.15 |
| 09_01 | run | run | 149 | 120 | 1.2 | 0.12 |
| 09_02 | run | run | 131 | 120 | 1.1 | 0.10 |
| 02_03 | run | run/jog | 174 | 120 | 1.5 | 0.14 |

## Round 3 (16 Dec 2026, ep 60 "Ring a Ring o' Roses"): clap, jump, side-step, floor, help-up, squat, wiggle, twirl

Same source and method as round 1 (GitHub mirror, file by file, no login; the mirror's folders are three digits, e.g. `data/111/111_08.bvh`).
Only the files used by the `r60_` library clips were kept (other candidates were looked at and deleted). Library ids: `r60_*` (see the manifest).

| CMU id | CMU description | Used for |
|---|---|---|
| 18_15 | chicken dance (subject A) | r60_clap_beat (claps, slowed 2.5x), r60_wiggle_bottom |
| 55_01 | dance, whirl | r60_twirl_R / r60_twirl_L |
| 16_01 | jump | r60_jump_land |
| 13_39 | jump | r60_jump_big |
| 49_02 | jump up and down, hop on one foot | r60_hop_happy |
| 91_43 | JumpSmallForward | r60_jump_forward_small |
| 111_26 | walk sideways | r60_sidestep_R / r60_sidestep_L |
| 113_14 | Ring around the rosie | r60_sit_ground_down (the "all fall down") |
| 111_08 | Get up from floor | r60_get_up_floor, r60_get_up_floor_full |
| 22_14 | alternating squats (subject A) | r60_squat_rise |
| 22_01 | B sits; A pulls up B (subject A) | r60_help_up_giver |
| 22_02 | A sits; B pulls up A (subject A) | r60_help_up_receiver |

Searched and not in CMU: clapping / applause (no trial is described as clapping; the chicken-dance claps are the closest), tiptoe walking
(only "tiptoe, reach for" 13_10/14_07/15_07), a giggle (only "laugh" 13_14-16, 14_17-19, 79_70, 80_44), a real spin on the spot with stepping
other than 55_01 (the others are jumps, kicks, ballet or acrobatics).
