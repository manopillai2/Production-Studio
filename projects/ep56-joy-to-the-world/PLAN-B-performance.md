# Ep 56 "Joy to the World": PASS B, performance (creative director, 12 Dec 2026)
Task `handoffs/2026-12-12T17-11-57-creative_director-B.md`. PLAN.md (Pass A) wins conflicts, except where a mandatory rule (MOVE-02 speed, MOVE-01 capsules) forces a change; every change of this kind is listed in section 9. Times are song seconds from `music/timing.json`; the word a key lands on is in quotes. Marks, headings (0 = N, 90 = E, clockwise) and axes are those in PLAN section 4.

## 1. Conventions
- Hand targets are given in the character frame, in units of **A**: the rig-measured shoulder-to-wrist length. x is out to the gesture side, y is up from the shoulder, z is forward. Rough A values until the rigs are measured: Lumi 0.27, Kai 0.29, Mira 0.32, Anaya 0.33, Ren 0.36, Mary 0.50, Joseph 0.56 m.
- "in a-b" means the blend runs from a to b. The apex lands on the word start (gate +-0.10 s). Each gesture releases to R over 0.45 s unless stated. Gaze: the eyes blend in 0.30 s and the head follows 0.10 s later; head yaw is capped at 60 deg (beyond that the torso adds the rest, max 25 deg).
- Gestures blend BEFORE held postures (movement.md 94); while kneeling or seated, the posture owns the legs. Kneel down 1.0 s, stand up 1.0 s, crouch-pick 1.2 s (0.4 down, 0.2 to touch, 0.6 up). A step-turn in place is 2-4 planted steps at <= 85 deg/s. No arm gesture while walking (normal arm swing only).

## 2. Gesture library (the same words get the same gesture in every pass)
| Id | Name / word anchor | Hand targets (A, both hands mirrored unless stated) | Timing / extras |
|---|---|---|---|
| G1 | JOY ("Joy") | wrists (+-0.45, +0.80, +0.25); elbow pole out-down | rises over 0.30 s to the word; holds to the word end (min 0.5 s); pelvis bounce +0.025 m on the next 2 beats (adults +0.01) |
| G2 | HEART ("Let every heart") | both palms on the sternum, R over L, 0.02-0.04 m off the chest | in 0.40 s; head tilt 8 deg toward the gaze target |
| G3 | ROOM ("prepare him room") | wrists (+-0.80, +0.05, +0.40); spine back 5 deg | opens over 0.60 s, ending on "room" |
| G4 | NATURE ("nature sing") | wrists from (+-0.30, -0.55, +0.30) rising to (+-0.40, +0.70, +0.30) by the line end | target wobble +-0.025 m in x, L and R in opposite phase, period 0.337 s (half a beat) |
| G5 | CALL ("Repeat") | both hands beside the mouth corners, palm-to-face 0.03-0.05 m, 0.04 m ahead of the lips | spine 8 deg forward; in 0.35 s |
| G6 | LISTEN | the hand on the target's side cupped 0.02-0.04 m behind the ear | head tilt 12 deg away from that hand; eyes on the place being called |
| G7 | POINT | gesture hand = the target's side; wrist 0.85 along shoulder-to-target, +0.15..+0.25 up | in 0.40 s; holds >= 0.8 s |
| G8 | WAVE | hand +0.5 up, 0.6 out, elbow pole out (the learnings' wave) | forearm swing +-18 deg, one swing per beat; arrive first, then wave |
| G9 | LAY (a gift) | palm to slot + 0.03 m over 0.60 s, ending on the word; release at the word | hold 0.20 s, retract 0.50 s; the gift sits exactly on its slot |
| G10 | HOLD HANDS | grip point midway between neighbours, 0.45 m above the ground | palm gap <= 0.02 m; elbows bent |
| R | REST | free hands at 0.7 reach, elbows bent | +-0.01 m sway on the beat (never a frozen doll) |

Habits (one each per act, never on top of a word gesture): Mira bounces on her toes (+0.03 m, 2 beats); Kai holds the peak of his cap (hand on the cap, so contact is allowed) or does happy stomps; Anaya smells her posy (posy 0.05 m from the nose); Ren puts his hands on his knees with a nod; Lumi claps with both hands (palms meet at 0.30 A forward).

## 3. Singer map (verified against `timing.json` word times; the voice identity cannot be checked from the files)
| Time (s) | Lines | Mouths move | Listen only (mouth closed) |
|---|---|---|---|
| 0-10.64 | intro | nobody | all |
| 10.64-33.58 | P1 V1, V2 l.1-2 | Mira | Mary, Joseph (the children are not yet in the picture) |
| 33.58-43.22 | P1 V2 l.3-4 | Mira; each child from their own word on (Anaya 33.58, Ren 34.26, Kai 35.36, Lumi 35.82) | Mary, Joseph |
| 43.22-59.44 | P1 V3 | Ren, Kai | nobody else is on screen |
| 59.44-75.56 | P1 V4 | Ren, Kai, Anaya, Lumi; Mira when she is in frame | Mary, Joseph |
| 75.56-96.66 | break | nobody | all |
| 96.66-161.48 | pass 2 | all 5 children | Mary, Joseph (they smile) |
| 161.48-228.12 | pass 3 | all 5 children + Mary + Joseph | - |
| 228.12-289.6 | outro | nobody | all |
The baby, Pip, the deer and the birds never sing. A sad or quarrelling singer keeps singing: the brow frowns and the mouth stays >= 85 % (FACE-02); the pouts sit in the sung gaps 198.60-198.96 and 203.20-204.22. Risks: the first "Joy" (10.64) has alignment p 0.031, so confirm its onset from the vocal loudness before keying G1 to it. The song is one Suno voice or choir: the user should know that Mary and Joseph "join" in pass 3 only visually.

## 4. Act 1, The call (0-43.22): purpose DISCOVERY, the echo is born
| t (s) | Word | Who | Action | Gaze |
|---|---|---|---|---|
| 0.0-10.0 | intro | Mira | walks the path to P5 (5.5 m, 0.55 m/s); Pip 0.8 m behind on her left | path 3 m ahead; down to Pip at 4.0-5.0 (smile) |
| 0-11.4 | intro, "to the" | Mary / Joseph | Mary seated, L hand on the cradle rim (gate reach); Joseph R. From 10.9: Mary's slow smile; Joseph nods 8 deg at 11.4 | baby; Joseph -> Mira from 9.0 (he notices her first); Mary -> Mira 10.9 |
| 10.64 | "Joy" | Mira | stopped since 10.0; surprise face 10.64-11.3, then joy; G1 in 10.34-10.64 | Mary 10.64, Joseph 11.0 |
| 11.7-14.0 | "world" | Mira | walks P5 -> K3 (1.31 m, 0.57 m/s), heading 0 | the cradle |
| 14.02 | "Lord" | Mira | stops; leans 10 deg forward; hands clasped under the chin (0.03-0.05 m) | baby |
| 16.36-17.36 | "Let earth" | Mira | kneels at K3 | baby |
| 16.4-18.6 | "receive" | Mary | leans 20-25 deg, R hand turns the hood edge back; R from 18.6 | hood, then Mira 18.8 (smile) |
| 19.42 | "King" | Mira | joy peak, nod 6 deg on the word | baby |
| 20.16-24.24 | "Let every heart prepare him room" | Mira | stands at K3 (20.16-21.16); G2 in 21.36-21.76, held to 23.12; G3 in 23.64-24.24, landing on "room" | baby, then Mary 24.0 |
| 24.84-25.8 | "heaven and nature" | Mira | G4 (facing the tree; the frost wakes around the trunk) | up to the canopy; follows the robins 25.0-25.8 |
| 25.8-28.0 | "sing / Joy" | Mira | step-turn to 180 (82 deg/s). G1 is skipped in this pass (no gesture while walking): a joy face instead | the valley |
| 28.0-33.4 | "to the earth ... employ" | Mira | walks K3 -> B3' (0.4, 1.0, -16.3), 2.95 m at 0.55 m/s; arrives before "fields" | the valley |
| 33.58 / 34.26 / 35.36 / 35.82 / 36.9 | "fields / floods / rocks / hills / plains" | Anaya / Ren / Kai / Lumi / doe (fawn 37.1) | each child does G1 on their own word (rise from word - 0.30); the deer lift their heads | the knoll top (pitch +3..+6 deg) |
| 33.58-37.74 | the same | Mira | small bounce on each word; no arms (one action per shot) | snaps to each station on its word (0.30 s blend), at headings Anaya 205, Ren 185, Kai 177, Lumi 150, plain 182 |
| 37.39-40.56 | "Repeat The" | Mira / Ren, Kai, Lumi | Mira G5, then G6 (R hand) from 38.86 / the children G5 call back 38.86-40.56 | the valley / Mira |
| 39.0-41.0 | (field) | Anaya | crouch-pick: R hand on stem 1 at 39.6, stem 2 at 40.2 (posy in the R hand); up by 41.0; smells the posy 41.0-41.8 | the flowers |
| 41.70-42.0 | "joy" | Mira, Kai, Lumi | G1 (Kai keeps the pinecone in his L hand all film until 110.56) | the valley / Mira |

## 5. Act 2, Thorns into flowers, everyone comes (43.22-96.66): purpose HELPING, GATHERING
| t (s) | Word | Who | Action | Gaze |
|---|---|---|---|---|
| 40.9-43.9 | "No" | Ren | walks 0.78 m to the pebble (40.9-42.3) and crouches; R hand touches it on "No" 43.22 (attach); rises 43.22-43.9 with a nod (habit) | pebble |
| 43.9-57.3 | V3 l.1-3 | Ren | walks the bridge centre line to (0, 0.15, 17.8), heading 180: 7.4 m at 0.55 m/s | ahead; Kai from 47.0 |
| 45.06 | "sins" | Kai | worried face at (0, 0, 20.3), heading 0 | tangle top |
| 46.42-48.3 | "sorrows grow" | Kai | holds the cap peak (habit, R hand) | tangle |
| 49.08-52.84 | "thorns / infest / ground" | Kai | leans back 6 deg on "thorns" | tangle; up to Ren 50.18; down at the tangle 51.82; Ren 52.84 |
| 55.58-56.46 | "blessings" | Kai | surprise to joy; G1 (pinecone in hand), held to 56.7, then arms to swing | the roses |
| 56.9-59.3 | "far as the curse" | Kai | walks (0, 20.3) -> (0, 18.95) through the opening arch, 1.35 m at 0.56 m/s | Ren |
| 55.88-59.1 | "blessings ... is found" | Ren | watches the roses; stops at 57.3; offers his R hand (0.75 forward, -0.10 up) 57.6-58.2; steps to (0, 0.15, 18.35) 58.4-59.1 | roses, then Kai from 57.3 |
| 59.2-59.44 | - | Ren + Kai | hands meet at z 18.65, 0.52 m above the deck (Ren R, Kai R); both smile | each other |
| 59.44-63.96 | V4 l.1-2 | 4 children | enter the terrace from outside the frame (PLAN marks, 0.55 m/s); Kai starts at 59.9 and arrives at 64.4 | ahead |
| 64.0-70.0 | "prove ... glories" | Mira | G8 at B3' (8 beats) | the terrace |
| 63.96-65.9 | "nations prove" | 4 children | stop and smile; look up at 64.6; wave back G8 (one hand) 64.9-65.9 | the neighbour, then Mira |
| 66.0-96.4 | V4 + break | 4 children | the climb (PLAN lanes); arm swing only; mouths closed from 75.56 | path 3 m ahead; up to Mira at 69.68 and 74.68; Pip 81-84 |
| 86.0-90.8 | break | Mira | walks B3' -> F (1.1 m, 86.0-88.0); crouch-picks the feather (R hand, attach 88.6) 88.0-89.2; steps to G and turns to 120 (89.4-90.8) | the feather, then the climbers |
| 92.0-96.4 | break | Mira / Joseph / Mary | Mira bounces on her toes as each child arrives (planner times, about 93.5 / 94.3 / 95.5 / 96.4); Joseph nods 8 deg (0.6 s) and Mary smiles at each arrival | each arriving child |

## 6. Act 3, The welcome (96.66-161.48): purpose GIVING, COUNTING, KINDNESS
| t (s) | Word | Who | Action | Gaze |
|---|---|---|---|---|
| 96.7-102.2 | "Joy ... come" | all children | A marks -> K marks at 0.45 m/s, Mira leading; no gestures | Mira looks back at them at 97.0 (head 60 deg), then ahead |
| 100.38 | "Lord" | all children | surprise 100.38-101.0, then joy; they keep walking | baby |
| 102.46-105.76 | "Let earth ... King" | all children / Mary | kneel at K1-K5, starting 0.15 s apart (Ren first, Lumi last, done 104.0); nod 6 deg on "King" / Mary looks up and smiles | baby / the children |
| 106.54-106.94 | "Let every heart" | all children | G2, held to 109.4 | baby |
| 109.96-110.56 | "prepare Him room" | Ren, Kai, Mira | G9: pebble S1 (Ren R), pinecone S2 (Kai L), feather S3 (Mira R), released on "room": **1, 2, 3** | own slot |
| 110.8-112.3 | "that nature sing" | Lumi / Ren, Kai, Mira | palms up at (0, -0.30, +0.40), sad brow 0.6 / joy faces | her empty hands / the gifts, then each other |
| 112.3-115.8 | V2 | all children | stand 112.3-113.3, step-turn to 180 113.3-115.5 (<= 82 deg/s); Lumi later: stands 112.8-113.8, turns 113.8-115.8 (75 deg/s) | valley |
| 115.54-115.84 | "reigns" | Ren, Kai, Mira, Anaya | G1 (this pass it lands on "reigns", after the turn) | valley |
| 117.1-119.08 | "let men their songs employ" | all children | R + bounce 0.02 m on each beat | valley |
| 119.82 / 120.5 / 121.7 / 122.18 / 123.04 | "fields / floods / rocks / hills / plains" | Anaya G7 R / Ren G7 R / Kai G7 L / Lumi G7 L, raised only halfway, a first small smile / Mira G1 (the birds rise) | each owner points at their own place (the PASS 2 purpose) | everyone's gaze moves to each place on its word (0.30 s) |
| 123.67-128.9 | "Repeat the sounding joy" | all children | G5 123.67-126.6; G6 126.68-128.0; G1 in 127.94-128.24, released 128.9 | valley |
| 128.9-131.1 / 131.1-132.1 | - | all children | turn to the cradle headings / kneel | cradle |
| 129.4-134.5 | V3 l.1 | Lumi | head down 15 deg; sad brow; still sings (>= 85 %) | the 3 gifts |
| 135.22 | "thorns" | Anaya | concerned face (head 60 + torso 15 to her left) | Lumi |
| 136.3-141.3 | "infest ... comes" | Anaya | looks at her posy, back at Lumi (138.0), smiles (138.98); her L hand takes one stem from the posy, both hands at 0.35 forward (140.6-141.3) | posy, Lumi, the flower |
| 141.7-142.9 | "blessings flow" | Anaya L + Lumi R | both lean 0.15 m; hands meet at H (0.79, 1.32, -19.61) on "blessings"; transfer at 142.3; retract by 142.9. Lumi sad to joy 142.3-142.8 | the flower; Lumi -> Anaya 142.6 |
| 144.06-145.4 | "fell (found)" | Lumi R -> S4, Anaya R -> S5 / Mary | G9: **4, 5** / Mary smiles 144.7 | own slot / Lumi |
| 145.5-150.02 | "He rules ... nations" | all children | stand (145.5-146.5); G10 in the arc in 149.62-150.02, held to 156.2 | baby, the neighbours |
| 152.0-157.1 | "glories ... wonders" | all children | gaze up on "glories" (head pitch 35 + spine 10); on "wonders" release hands and G2 (156.7-157.1) | canopy, then baby |
| 160.28-160.58 | "love" | all children | the tree bursts; surprise to joy; G1, released 161.3 | canopy (0.35 s blend) |

## 7. Act 4, Everyone together (161.48-228.12): purpose JOY SHARED, MAKING ROOM
| t (s) | Word | Who | Action | Gaze |
|---|---|---|---|---|
| 161.3-163.4 | "Joy to the world" | all children / Mary, Joseph | step-turn to 180 (161.3-163.1), G1 on "world" / they sing from 161.48; Mary keeps her L hand on the cradle rim | valley / the children, baby |
| 164.46-166.6 | "Lord is come" | all children | G3 open to the valley (they announce the news) | valley |
| 170.04 | "King" | Lumi / the others | first happy clap (habit) / bounce | valley |
| 170.76-171.16 | "Let every heart" | everyone incl. Mary and Joseph | G2 (Mary R hand only) | valley / baby |
| 174.22-174.82 | "room" | all children | G3 | valley |
| 175.3-176.9 | "nature" | Lumi / Joseph / the others | Lumi looks back over her R shoulder (head 60 + torso 20) and points up with her R hand (G7, +0.6 up) 175.6-176.8 / Joseph sees it at 175.3 and smiles / the others follow Lumi's gaze 175.9-176.9 | rainbow (NW) |
| 176.04-177.4 | "nature sing" | all children | G4 | valley |
| 177.22-177.52 | "Joy" | all children | G1 (lands on "Joy" this time) | valley |
| 181.22-183.72 | "let men ..." | all children | sway + bounce on the beat | valley |
| 183.72-187.9 | "fields ... plains" | all children | ONE shared G4 rise across the five words (the PASS 3 purpose: everyone together) | gaze sweeps together: field 184.04, river 184.72, rocks 185.88, hillock 186.36, plain 187.26 |
| 187.8-192.6 | "Repeat the sounding joy" | all children | G5 187.8-189.2; G6 189.22-190.7; G1 in 191.9-192.2, released into the turn at 192.6 | valley; the robins' loop on "sounding" 190.76 |
| 192.6-194.9 | - | all children | step-turn to the cradle headings (78 deg/s) | cradle |
| 194.9-196.0 | "No more let sins" | Ren, Lumi, Anaya / Kai | kneel / 2 steps from K2 to Q (-0.30, 1.0, -19.30), heading 15, while Mira stays standing at K3 | baby / Mira's spot |
| 195.44-198.6 | "sins ... sorrows" | Mira + Kai | frown and side glance on "sins"; on "sorrows" heads turn away (Mira 50 deg E, Kai 50 deg W); arms folded 197.2-204.2 | each other, then away |
| 195.6-203.2 | "Nor thorns ... ground" | Mira + Kai / Lumi, Mary | pouting brows, still singing / Lumi worried, Mary gentle face | away / Mira and Kai |
| 204.22-206.3 | "He comes to make his" | Mira | face softens to a smile, arms unfold (204.22-204.8); side-step 0.22 m to K3b, heading 345 (204.6-205.5); kneels (205.5-206.3) | Kai |
| 205.0-205.4 / 206.2-206.6 / 206.4-207.4 | "make ... flow" | Kai | unfolds his arms / steps to K3a / kneels | Mira |
| 206.18 + 206.86 | "blessings", next beat | Mira | L palm pats the grass at (0, 1.0, -19.10), twice on the beat | the grass, then Kai |
| 208.54-210.0 | "found" | Mira + Kai | front hug: each turns the torso 40 deg toward the other, hands on the other's back; released by 210.6 | over the other's shoulder |
| 208.84 | "found" | Mary, Joseph / Lumi | smile / claps at 209.0 | the hug |
| 210.6-211.6 / 211.6-212.9 | "rules the world" | all children | stand / Kai -> K2 (0.36 m) and Mira -> K3 (0.22 m) | baby |
| 213.92-216.36 | "nations ... glories" | all children | G10, held to 228.12 | the neighbours; canopy on "glories" 216.36 |
| 220.28 | "wonders" | everyone | head roll 10 deg toward the baby; Mary and Joseph from 221.5 | baby (the climax: no animals in frame) |
| 227.2 | "love" | all children | soft joy peak; dip bounce 0.02 m | baby |

## 8. Act 5, The valley in bloom (228.12-289.6): purpose REST, VISITORS, GOODBYE (all mouths closed)
| t (s) | Who | Action | Gaze |
|---|---|---|---|
| 228.1-236.0 | children | G10 sway-step: lateral shift +-0.03 m, period 2 beats; bounce 0.02 m on the beat (Lumi 0.035 m with a head bob, the happiest dancer) | each other, then baby |
| 236.0-237.0 | children | release hands and kneel | baby |
| 236-244 | Mary | R hand on the W rocker knob, cradle rock +-4 deg, period 2 beats | baby |
| 240.5 / 241.0-242.5 | children / Lumi | see the robin land / both hands over her mouth in delight (0.02-0.04 m) | robin on the hood rim |
| 244-248 | Pip, Lumi | Pip sits at (0.95, 1.0, -19.05); Lumi pats his back with her R hand 247.0-248.5 | Pip |
| 248.5-253.0 | children | stand (248.5-249.5); turn toward the deer (249.5-251.0, Lumi 142 deg at 95 deg/s max); Lumi G7 R hand point at the doe (2.4+ m away) 251.2-252.4, claps at 253.0; the others show joy | deer, then fawn |
| 254-262 | children, Pip | walk to B1-B5 (PLAN), turn to 180 at arrival; Pip to (2.2, -16.9) | path, then valley |
| 262-268 | all | G8 on the beat (Lumi both hands; Mary seated, small) | valley / lens |
| 268-280 | children | G10 sway on the beat | valley |
| 279.7-280.0 | children | last G1 on the swell peak (adjust to the measured swell), released by 284 | valley |
| 285.6 | - | fade | - |

## 9. Changes forced on PLAN by mandatory rules (orchestrator: please confirm with A)
1. Ren's run to the bridge (PLAN 45-48.3 for about 8 m = 2.4 m/s) breaks MOVE-02. Instead he walks 43.9-57.3 to z 17.8 at 0.55 m/s (and steps to the pebble 40.9-42.3).
2. The mid-bridge meeting at 58.96 (Kai 4.8 m in under 1 s) is replaced by a meeting at the S deck end, hands touching at 59.2.
3. Mira's feather pick-up moves from Act 1 into the break (88.0-89.2, F is beside G). Her Act 1 stop becomes B3' (0.4, -16.3), so her walk stays at 0.55 m/s.
4. The quarrel: Kai at K3a (0.22 m from Mira at K3) would overlap her (capsules). He stops at Q x -0.30 instead (gap >= 0.04 m). Mira shifts 0.22 m to K3b, not 0.35 m as PLAN text says.
5. PLAN section 10's station "left/right" labels are mirrored for a lens looking S: the field (Anaya) is on the RIGHT (heading 205) and Lumi's hillock is on the LEFT (heading 150). Pass C must use the headings.
6. Pip "sits by Lumi" (244-248) does not fit his outro mark (2.9 m away). He sits at (0.95, -19.05) first and moves to the outro mark during 254-262.
7. Joseph's staff leans on the trunk, 3.4 m from his mark, so the "hand on his staff" habit is dropped and replaced by nods.
8. Turning 180 deg at <= 95 deg/s takes about 2 s. So the "Joy" G1 lands on "reigns" (pass 2 V2) and on "world" (pass 3 V1) after the turn, and is replaced by a joy face while walking in pass 1 V2.

## 10. Numeric gates (run on the first draft, before the delivered preview)
| Gate | Limit | Tool / how |
|---|---|---|
| Walk speed | peak <= 0.60 m/s, mean <= 0.55 m/s (people); deer <= 0.65 | planner self-test (MOVE-02, MOVE-09) |
| Turns | walking <= 60 deg/s requested; step-turn <= 85 planned; measured peak <= 95 deg/s | heading log |
| Head yaw rate | <= 90 deg/s (fail at 140); gaze blend >= 0.30 s | `v3/check-v3.js`-style list |
| Pose blend | >= 0.25 s on every pose or gaze change; palm speed <= 1.2 m/s; palm turn < 60 deg per 0.1 s | MOVE-05, palmLevel |
| Reach | every hand target <= 0.95 A from the shoulder. Gift slots (0.45 m from the kneel marks): if the kneeling bow (spine <= 40 deg) fails, move the slot toward the K mark (up to 0.15 m, a set change for A) or lay the gift from a crouch at L = K + 0.22 m toward the slot. Mary's hood and rocker reach: same rule (the log may move 0.15 m closer) | `palmOf` vs target, per child |
| Hand to face | 0.02-0.06 m (G5, G6, posy, delight, chin clasp), never < 0 | `check-hand-head.js` |
| Hand to body | G2 0.02-0.04 m; folded arms >= 0.01 m; no hand inside the torso | `check-hand-body.js`, `anatomy.js` |
| Contacts | palm gap <= 0.02 m (holding hands, hand-over at H, Ren-Kai, attaches); a gift on its slot within +-0.005 m (no float, no sinking); pats <= 0.01 m | contact log at each key time |
| Ground | knees and feet at the shared height-function y +-0.02 m (kneel, crouch, slopes, bridge ramp) | foot and knee height trace |
| Capsule gaps | child-child >= 0.04 m (arc 0.6 m, Q/K3, K3a/K3b 0.44 m); hug chest and head gaps >= 0.02 m; Pip >= 0.35 m; deer >= 2.0 m from any child; Kai >= 0.05 m from the bramble stems 56.9-59.3 | MOVE-01 gate |
| Gesture timing | apex within +-0.10 s of its word; beat bounces within +-0.05 s of `beats.json` | key table vs timing.json |
| Lip-sync | sung mouth >= 85 % of the vocal amplitude; viseme 0 in the closed windows of section 3 and for every non-singer | `check-lipsync.js` (FACE-02) |
| Faces on screen (with C) | face >= 85 % unoccluded; face yaw to the lens <= 45 deg on own lines; head height >= 6 % of the frame (wide), >= 15 % (group medium), >= 35 % (close); baby fully in frame at 14.02, 19.42, 100.38, 105.76, 164.76, 170.04, 220.28 | `check-vis.js` (CAM-01/03), stills |
| Idle life | every visible character: breathing + >= 1 micro-move per 2 beats | motion check |

Rules applied: STORY-01/02/03, MOVE-01/02/04/05/06/09, FACE-02, CAM-01/03, SCENE-01/05, plus movement.md lines 94-97, 176, 182, 191, 253 and 303. Unverified: the rig arm lengths A, the kneel and crouch shoulder heights, the singer's identity, and the first "Joy" onset.
