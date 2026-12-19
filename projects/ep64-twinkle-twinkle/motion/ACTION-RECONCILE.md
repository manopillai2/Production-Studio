# Ep 64 shots-plan action reconcile (18 Dec 2026, PERFORMANCE builder)
Source: shots-plan/S1..S5.json `action` fields vs `Twinkle64.js` timelines/LOOK/touches. All of it is untested in the Lab; v1 is its first review. Headings are now the PLAN's constants in `timelines()`, not the set marks' `h` (the set's C_T mark carried 137 for the whole 104-150 s; `hAfter` was never read). Y = implemented, P = partly, N = no.

| Shot | Action | Done | How |
|---|---|---|---|
| S1 0-2.69 | Granny points LEFT arm at star 0.8; Teo looks up 1.2, back 1.9; she nods 2.1; first step 2.4 | Y | Granny Left point 0.5-2.9; Teo LOOK star 1.2, granny 1.9; NODS granny 2.0; 150 deg pre-turn from 0 so the step starts at 2.4 |
| S1 2.69-11.52 | walk 0.45 m/s; star look 8.8; 170 deg turn 9.6 to face south | Y/P | 0.43 m/s, arrives 9.18 (0.4 s late, allowed); turn 9.6 to heading 10 |
| S1 11.52-17.84 | twinkle fingers 11.52-14.42; 15.62 look back over LEFT shoulder, point LEFT index; face to lens 17.22 | Y | both hands twinkle 11.3-14.8; Left point 15.2+; LOOK lens 11.52, star 15.62, lens 17.22 (the head-yaw limit is the Gaze layer's) |
| S1 17.84-23.28 | left arm up-and-back to star; sparkles (set); glance to lens 22.02 | Y | Left point holds to 22.6; LOOK lens 22.02 |
| S1 23.28-29.52 | LEFT open palm arc 0.30 m, eyes follow hand | Y | Left reach arc 22.9-29.9 (was Right); LOOK hand:Left 23.28 |
| S1 29.52-35.04 | lean 5 deg to Granny; her palms together 33.06, open 33.68, Teo copies 34.1 | Y | the 40 deg body turns at 29.6/36.0 are removed (Granny is at heading ~11 from A_T; they broke CAM-01); lean layer 29.8; both book-hand touches |
| S1 35.04-40.9 | look up into lens (pitch ~28), twinkle at face height drifting down; 40.3 fingertips to chest | Y | new look target `lensUp` (camera + 2.2 m up); drift touches; heart 40.0 |
| S1 40.9-47.04 | both palms to heart 42.5-44.1; Granny palm to heart 44.5; Teo look-check at bunny 44.8, face into lens | Y | heart touches; LOOK bunny 44.8, lens 45.6 |
| S2 47.04-55.89 | bunny yawn 47.0; Teo notices 48.4; walks to B_T toward the lens | P | walk starts 48.4 (pre-turn 1.2 s), arrives 55.22 |
| S2 55.89-58.84 | turn 73 -> -45, crouch 56.0-58.5 | P | crouch down 56.5 (0.5 s late: walk + 118 deg turn at <= 95 deg/s cannot fit before; a later by 0.5 s is inside the allowance) |
| S2 58.84-64.16 | stroke 60.0-62.5; glance up at the cloud 62.5-63.4; back with inhale 63.6 | Y | pet 59.4-63.4; LOOK cb 62.5, bunny 63.6; inhale 63.6 |
| S2 64.16-69.58 | glance up and back over RIGHT shoulder on 'moon' 65.56, back to lens/bunny by 67.30 | Y | LOOK moon 65.56 (was: moon held 62.5-75.5), bunny 66.8, lens 67.3 |
| S2 69.58-75.52 | right index up-and-back 71.50, arm down by 74.5, face stays to lens | Y | point MOON 70.9-75.0 (was 69.3-76.0); look lens held |
| S2 75.52-81.16 | bunny lies down 78.56-81.16, tender look | Y | Bunny LIE window now starts 78.56; LOOK bunny |
| S2 81.16-87.16 | pats 81.2 and 85.1, softest smile | Y | blanket pats (palm gap by the exact grip); mood |
| S2 87.16-93.52 | rises and turns to flowers/lens; watches wave 88.5-92.4; 'shh' 92.5-93.4 | P | rise 87.2-88.1, turn to heading 15 at 88.1 (the plan's "~95" is a profile to the south lens, so I kept CAM-01); LOOK flowers 88.0, lens 91.48; shh touch 92.3-93.7 |
| S2 93.52-98.8 | tiptoe B_T -> B_T2 94.0-97.0 heading 41; proud glance to Granny 97.4-98.4 | Y | walk 94.0 face 41 (tiptoe clip, 0.25 m/s); LOOK granny 97.4 |
| S3 98.8-103.2 | walk 99.0 to C_T heading 50; look back at bunny 101.0 | Y | walk 99.0-103.56 (0.42 m/s); LOOK bunny 100.8 |
| S3 103.2-112 | watches the bunny hop; 109.5 glance back to lens; 110.3 back to the hollow | Y | turn to 137 at 104.0 (plan/set C_T heading); LOOK lens 109.5, hollow 110.3 |
| S3 112-115.4 | turns 137 -> 20 112.0-113.2; half-squat right palm low 113.2-113.6; sniff 113.5-114.7 (nose >= 1 cm); straightens 114.7-115.3; inhale 114.9 | P | turn at 111.6 (117 deg needs 1.4 s at 84 deg/s: lead's "start ~111.7"); half crouch via CROUCH clip dur .5 / hold / rise 114.7-115.4; hand offer touch 112.3-115.6; nearest hand to bunny nose 7.7 cm |
| S3 115.4-121.58 | glance back over LEFT shoulder one beat at first light 116.8; open palms at chest on 'glow' 120.04 | Y | LOOK lights 116.8-117.9 then lens; both-palm chest touch 119.4-121.5 (new) |
| S3 121.58-126.64 | breeze sway 2-beat, arms out | Y | arms-out sway 121.5-126.4 + 2-beat rock layer |
| S3 126.64-132.7 | cupped hands toward the nearest light on 'one' 129.2 (>= 0.3 m); focus to Teo 131.36 | Y | cupped reach now both hands 126.8-132.4; LOOK lens 131.36 |
| S3 132.7-138.24 | glance back over LEFT shoulder on 'pretty' 134.18; twinkle at face height to lens | Y | LOOK fstar 134.0 for 1.2 s then lens; the 140 deg body turn at 131.6/137.4 removed (CAM-01); twinkle raised to face height |
| S3 138.24-144.42 | lens 140.34-141.78; one finger 141.85, two 143.50, three 143.70 | P | LOOK lens to 141.6, then F1/F2/F3; touches point F1 141.6, F2 143.25, F3 143.5 (a pointing finger at each light: no distinct 1/2/3 finger counts: the hand layer has one 'point' pose, needs a finger-count pose) |
| S3 144.42-150.48 | arms open + look up 146.72-148.82; bunny sits up (bunny builder) | Y | arms-open 146.3-149.4; LOOK star 146.72 |
| S4 150.48-153.51 | Teo looks to bunny and sets off home 150.6 | P | walk starts 150.0 (0.6 s early) on a straight 3.32 m route (was 3.75 via two waypoints) so he arrives 158.96 |
| S4 153.51-162.36 | 82 deg turn 159.0-159.9; staged sit 159.9-162.2 | P | turn 159.0; sit act starts ~160.2 (0.3 s late): `r60_sit_down_wide` is the stand-in for `m64_sit_*` |
| S4 162.36-167.86 | left-hand strokes 162.4-165.5; bunny eyes close 166.82 | Y | pet 162.0-165.8; bunny EYES_SHUT 166.8 |
| S4 167.86-174.64 | lean back, sleepy smile to Granny 168.64; Granny hand on heart 172.16 | Y | LOOK granny 168.64; Granny heart now 171.6-174.4 (was 168.8) |
| S4 174.64-179.88 | right index at cloud-boat 177.92, face to lens 179.32 | Y | point CB 177.0-180.0; LOOK cb 177.4, lens 179.32 |
| S4 179.88-185.94 | palm-down boat wave, biggest rock, peak 183.08 | Y | reach glide 180.2-186.0 (s 0.32 +- 0.2, so the forearm stays out of the body); SWELL 179.9-185.9 |
| S4 185.94-191.96 | looks at moon 187.82, lens by 188.7 with one slow blink | Y | LOOK moon 187.82, lens 188.7; heavy blink 185.6 / 191.5 (HEAVY list; add 188.7 if wanted) |
| S4 191.96-198.08 | stroke 193.74-195.0 | Y | pet 193.0-195.4 |
| S5 198.08-201.18 | silent yawn + eye rub 198.1-199.2; Granny offers clock 199.2, taken 200.3 with eye contact, nod | Y | yawn window 198.1-199.3; cheek touch; clock swap 200.2 (GiftTracks); Granny reach stops 12 cm in front of her belly so the wrist is not inside her body (set's tin cup is only 16 cm from her pelvis: lead/set to move TC >= 0.30 m east) |
| S5 201.18-206.32 | left-hand twinkle; eyes lift 204.08; star twinkles 205.32; lens by 206.0 | Y | LOOK lens 201.18, star 204.08, lens 206.0 |
| S5 206.32-212.44 | clock held up/out; seeds from 207.0; tilt follows seeds to the star 209.27-211.82 | Y | right hold 206.3-212.4; seed update 207.0; LOOK clock 209.27, star 211.82 |
| S5 212.44-218.08 | stem laid on the quilt 213.0-214.0; eyes follow the seeds 215-217 | P | clock rest key 213.2; LOOK garden 215.0. The right hand's lay-down motion is the GiftTracks hand fit, not a keyed reach |
| S5 218.08-224.14 | arms open on 'Wrap' 218.08, self-hug on 'world' 220.9 | Y | open-wide to in reach 218.1-223.2 |
| S5 224.14-230.22 | left arm over the bunny 224.5, snuggle 10 deg | Y | pet bunnyRest 224.5-237.2, lean 10 deg |
| S5 230.22-237.04 | glance to Granny 230.22, bunny 231.9, proud smile lens 234.76; head to pillow 236.16, eyes close 236.6 | Y | LOOK table; headDrop 236.2-237.0; ASLEEP 236.6 (was 240.5) |
| S5 237.04-243.67 | Granny leans ~25 deg at 239.0, LEFT palm on his right shoulder 239.6-243.5 | Y | Granny touch is now Left (was Right) 239.0-243.7; lean 26 deg |
| S5 243.67-246.62 | Granny turns the lantern knob down 243.7-246.4 with the right hand | Y | point3 243.5-246.8 |
| S5 246.62-251.76 | camera/fade/star | n/a | camera/set |

## Needs a new clip or pose (not timeline/layer work)
- distinct finger-count poses (1, 2, 3 fingers at 141.85 / 143.50 / 143.70) in the hand layer
- a real m64 staged floor-sit (159.9-162.2) and half-squat (113.2-113.6); the CROUCH clip is used shortened
- Granny `m64_seated_*` gestures (currently IK-only)

## Open items for the lead
- the plan's S2 87-88 turn to "~95" and S3 104-112 heading 137 are away from the south lens; I used 15 and 137 (137 is the plan's own value for the bunny-watching beat)
- the set's tin cup should be >= 0.30 m east of Granny's pelvis; its mark `C_T` should read heading 20 (or be ignored: the stage no longer reads it)
