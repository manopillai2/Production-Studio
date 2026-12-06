# PLAN "Peekaboo Valley": Where Is Santa? episode 4 (Opus creative director, pass A, 6 Dec 2026)
Companion plans: PLAN-B-PERFORMANCE.md (performance gates, G-HEAD) and PLAN-C-CAMERA-LIGHT.md (camera and light grammar). This plan wins conflicts. Nothing in it has been measured: every coordinate is blocking that must be confirmed by probes and checks.

## 1. Concept and why it beats V1-V6
Santa plays peekaboo with the family across ONE sunny snowy valley, from bright afternoon through golden hour to sunset, ending at a lilac dusk with the first star. Every chorus asks "Where is Santa?". He is hidden behind a real thing and the viewer can usually spot him. On every "Santa's here!" he pops up for real, each time closer: 21 m, 9 m, 4.6 m, 3.3 m, face to face (0.6 m), then flying 3 m overhead. Verses deliver the clues: footprints, hat and boots, ears that turn out to be the reindeer's, his mitten, the pat. He is caught at 92.7 s. The instrumental is together time. The final chorus is his goodbye: the sleigh takes off into the sunset, circles and swoops over the family, village windows light as it leaves.
Why it beats V1-V6: peekaboo is a game 1-3 year olds know; the shrinking distance teaches near/far without words; the search is SHARED (family and Santa play together, faces show delight throughout, not Mommy's complicity); different world, light and ending (sunlit valley with pond, birch copse, red family sledge; afternoon to dusk; ends with a departure, not an arrival plus presents). First frame: extreme wide bright afternoon valley with sledge track and long blue shadows, unmistakable vs V1-V6 (blue-hour village, window, toy shop, stable, plaza tree).
Options weighed (1-5): A snow-day garden 22; B frozen-lake skating 20 (no skating locomotion); C night lantern walk 21 (too dark, too close to V2); D Santa's lost things 20 (hand-overs); E Peekaboo Valley 28 (chosen, taking the sledge from A and the reflective pond from B as scenery only); F family hides and Santa seeks 21 (lyric mismatch). Challenges to E: six pop-ups could read as one repeat (each differs in distance, gesture, side, light); Santa moves between hiding places off screen (limit: two unseen moves, recorded); takeoff is new engine work (flight canter and path code exist in Santa2/Santa3Deer; cut-first fallback).

## 2. Story map (song seconds)
| Section | Time | Place | What happens |
|---|---|---|---|
| Intro | 0-8.20 | Sledge Hill Foot | Bright afternoon, family just sledged down. On bell accents (6.60-7.65) the girl hears far bells and looks north |
| C1 | 8.20-17.70 | Hill Foot | "Where?" starts the game. 15.52-17.66 Santa rises behind the Far Boulder 21 m away, arms up, waves |
| Breath | 17.70-19.32 | Hill Foot | Kids jump with joy; Santa ducks |
| V1 | 19.32-27.06 | Pond south shore | Footprints start by their sledge; girl kneels at one. "Which way?" toes point screen-left; she points, boy runs ahead |
| C2 | 27.32-36.75 | Shore walk | Follow the trail; viewer spots his hat bobbing behind the Big Drift across the ice. Pops up 9 m away at 35.6 |
| V2 | 38.06-45.92 | Across the pond | He steps out: points at RED HAT (38.06), stamps BLACK BOOTS (39.24/39.60), belly-wiggle "show", waves a big hello; family waves back; he trots into the copse |
| C3 | 46.78-55.66 | Copse entry | Searching birches: wrong guess (boy peeks behind a thin birch). He pops up behind the Log Pile 4.6 m away at 54.52 |
| V3 | 56.80-65.20 | Sleigh back | Sleigh found. Two long ears rise above its back curl (58.16): the reindeer! It peeks round (59.08); munching hay |
| C4 | 65.20-74.68 | Reindeer | Girl sings to the reindeer. It looks at the hay bale (69.0), bells jingle beside them (70.92), Santa pops up behind the bale 3.3 m away at 73.12 |
| V4 | 75.76-83.94 | Bale | Red mitten waves over the bale top. He stands, walks round the bale, pats the reindeer at 82.5 and 83.62 |
| C5 | 83.94-93.96 | Round the sleigh | Last trick: he tiptoes behind the sleigh while they look at the reindeer; gone at 85.2 (viewer sees him sneak). Bells 89.94, he walks out 91.0, they meet 92.74-93.6 |
| Instrumental | 93.96-111.28 | Copse to Sunset Meadow | Santa kneels, shared joy, beckons, climbs into the sleigh. Reindeer walks, trots (106.65), canters, takes off at 110.9 into the sunset. Family stops by the little fir |
| Final chorus | 111.28-124.28 (voice to ~127.5) | Sunset Meadow | He is in the sky. Small sleigh circling; swoops low, sparkles fall, fir lights come on at 122.48, "Santa's here!" overhead |
| Outro | 127.50-144.16 | Valley | He circles away; village windows light on the jingle accents (128.05-130.70). Boy finds two presents under the fir. Goodbye waves, first star, end-title hold |

## 3. Singer map
- GIRL sings every lyric word (word-timed mouth from timing.json words, opening 0.06 s before each word, closed in gaps; jaw/round/cheek 1.1/0.6/0.6). On held "here" (122.48) mouth stays open until vocal loudness falls (~127.5).
- Boy and Mommy: sing5:false, listen:0, jaw 0 all film; joy/wonder faces only; on "Ho, ho, ho" they bounce with closed mouths (Mommy only in the final chorus). Santa never mouths (no laugh where "Ho ho ho" is heard; instrumental belly bounce has closed lips).
- Instrumental mouths closed; run singers.py on 95.28-106.38 (f0 314 phrase) and 109.4-111.3 ("oh" run in words-mix); if voice, girl sings "oo" in shots 39-41.
- Recorded exceptions (girl's face > 45 deg from camera on a sung line): OTS clue shots 4, 13, 22, 30, 45, plus 33 and 37. Inserts with girl out of frame: 6, 14, 16, 23, 31 (each <= 2.8 s).
- Reactions: boy first (0.15 s), girl 0.25 s, Mommy 0.40 s; no two heads move together.

## 4. Characters
Sizes from ep02 probe (re-probe; probe Santa and reindeer first with probe-heights.js): Mommy H 1.56 shoulder 1.094 arm 0.486 head centre 1.352; Girl 1.02 / 0.576 / 0.253 head r 0.168; Boy 0.94 / 0.499 / 0.240 head r 0.160.
- GIRL (~4, singer, the noticer): wonder -> focused searching -> laughing at the tricks -> tenderness at the pat -> joy at the catch -> happy-wistful goodbye. Finds the prints, trail direction, mitten. Walk 0.45-0.50 m/s with a joy burst every 2.4 s and a 2.2 cm bounce every 4.2 s. Kneels at the prints (19.6) and the presents (132.8).
- BOY (~3, the runner): excitement, wrong guesses (birch 49.6, bale 87.4), first to see the ears (points 58.3), meets Santa with a jump, finds the presents (131.5). Runs 0.8-1.0 m/s ONLY at 25.4-27.3 and 106.7-108.4; else walks 0.45.
- MOMMY (play partner): playful exaggerated look-arounds, kneels beside the girl at the prints, smiles at the reindeer, hand on heart at the meeting, waves looking at Santa, joins the bounce in the final chorus. Walks <= 0.6 m/s on the far side from the camera; never between camera and a child.
- SANTA (playful host -> gentle friend -> departing hero): pop-up = rise from crouch, arms ~20 deg above shoulder with elbows bent, then wave beside the shoulder in front of the body. Gestures: point at hat (hand >= 0.15 m from head), two boot stamps with snow puffs, belly wiggle, tiptoe, one-knee kneel (93.5-94.9), beckon (99.6), reins. "Wink" = head tilt plus nod. Walk: steadyCoat, stride 0.3 x H, <= 0.7 m/s; tiptoe stride 0.22 x H, heel lift 3.8 cm. Crouch-hide = kneel v1 + 25 deg forward spine pitch (new small pose; probe). Code-built mittens on wrist bones all film.
- REINDEER (card 203, Santa3Deer interface; model cards/168): shy muncher, curious peeker, helper (its gaze tells where Santa is), bliss under the pat, proud flyer. Munch 1.2 Hz with hay wisp on the jaw; blinks every 3-4 s; ear flicks; collar bells swing on head shakes (70.92, 89.94). Harnessed all film. Walk four-beat 0.35-0.45 m/s planted hooves; trot 1.4; flight canter cycle 1.0-1.1 s (Santa2 flight). Out of frame in meeting shots 37-38.
- Copyable chorus actions (identical every chorus; nothing raised beside a head; no cupped ears, no hands over eyes): "Where is Santa? Where, oh where?" palms up at waist, look left (+0.8 s) then right (+1.7 s); "Can you spot him over there?" one slow point at the real target with the hand on the target's side; "Ho, ho, ho!" hands on tummy, three 2 cm knee bounces on the three hos; "The bells are near" head tilt 10 deg, eyes up, hands together at chest; "Look who's coming! Santa's here!" arms open at chest height, 3 cm hop on "here".

## 5. Set map (metres; x east, z south toward main camera, y up; all code-built in one scene)
Ground and sky: flat action area x -24..+12, z -10..+6. Sledge hill rises east of x 12 (0 to 5 m by x 26, with a sledge groove). Ring of low hills from r 30 m (2-7 m high, haze). North ridge behind B1. Village: 5 cottages (4-6 m wide, 14 windows) on far east hill x 38-52, z -26..-34, on terrain 6-9 m up. Sky dome with keyed gradient, sun disc in the west (direction (-1,0,-0.25)), pink cloud sprites from 84 s, first star at (35 deg, ENE) from 128 s.
- P1 SLEDGE HILL FOOT: marks girl (5.4,0.8), boy (6.3,1.2), Mommy (7.2,0.3). Red wooden sledge 1.0 x 0.45 x 0.25 with curled runners at (7.6,0,-0.8). Split-rail fence 0.7 m high at z -3.2 for x 6-11 (north, never camera side).
- B1 FAR BOULDER: snow-capped rock 1.5 h x 2.4 w x 1.6 d at (8.0,0,-20.0). Santa crouches at (8.0,0,-21.0).
- P2 POND: ice ellipse centre (0,0.01,-3.0), radii x 4.0 z 2.6, snowy rim bank 0.25 m. Two bough firs (Bells3Fir copy, 3.5 m) at (-4.8,-7.5) and (4.6,-7.2).
- FOOTPRINTS: ~30 boot prints 0.30 x 0.12 m with heel, each on a 2 cm fresh-snow mound, spaced 0.55 m alternating +-0.12 m, toes point -x. Path (4.9,0.4) along the south shore to (0.4,0.2), round the west end at (-4.2,-2.0), north to the drift's west end (-2.0,-6.6). Family walks on the south side, feet >= 0.15 m from any print.
- D1 BIG DRIFT: 1.5 h x 3.6 long(x) x 1.8 d at (-0.6,0,-6.9). Santa crouches (-0.4,-7.9), steps out to (-2.4,-6.8). Shore stop marks girl (0.4,1.0), boy (1.2,1.4), Mommy (1.9,0.6); distance to Santa ~9 m.
- P3 BIRCH COPSE: 10 birches (white bark, dark marks via canvas texture, 6-8 m, trunks 0.18-0.30 m, twig crowns with snow) at (-4.6,-6.0), (-6.8,-6.6), (-9.2,-6.4), (-11.8,-5.8), (-13.6,-4.6), (-13.2,-7.8), (-15.0,-6.0), (-3.8,-4.8), (-2.4,-3.0) (the wrong-guess birch), (-17.5,5.5). Keep x -24..-12, z -3..+3 free (takeoff lane) and nothing south of z +1 in x -12..-2. Copse entry mark: girl (-3.6,-0.2).
- LOG PILE: 2.6 x 1.0 x 1.40 m (long axis x), end-grain texture, snow caps, at (-5.4,0,-3.6). Santa crouches (-5.4,-4.5).
- SLEIGH: swan type, crimson clearcoat lacquer with raised gold scroll, moss-green velvet seat. Length 1.8 (x -8.0..-6.2), width 1.1, axis z -1.6; side panels 0.75, seat 0.55, gold step on the south side at (-7.1,0.3,-1.0). The high back curl faces EAST; its height from the probe: kid eye 0.76 + (reindeer ear tip raised - 0.76) x (d_back/d_head) - 0.05, about 0.95-1.0 m; top tapers to 0.7 m wide. Deep-green velvet sack with gold tie on the rear deck below the curl top (never a round shape near a search spot). Shafts 0.9 m.
- REINDEER centre (-9.4,0,-1.6) facing -x. "Ears" viewpoint: girl at (-4.4,-1.1), 1.8 m from the curl.
- HAY SLED AND BALE: sled 1.8 x 1.2 x 0.15; round bale diameter 1.1, length 1.6 along x, centre (-10.6,0.70,-3.1) spanning x -11.4..-9.8, z -3.65..-2.55. Bale top = Santa's crouched hat top + 0.08 (probe; expect ~1.25-1.35). Reindeer munches at its south face (head (-10.4,0.8,-2.45)); Santa crouches (-10.6,-3.95). C4 marks girl (-8.9,-0.5), boy (-9.6,-0.3), Mommy (-8.4,0.5). Pat spot (-9.45,-2.95) facing SW; forehead target (-9.85,1.12,-2.75), shoulder gap ~0.45 m.
- P4 SUNSET MEADOW: little decorated fir (Glow7Fir/Bells3Fir copy) 1.6 m, snow on boughs, 40 warm bulbs, 0.14 m gold star, 6 red bows at (-14.5,0,3.2). Presents 0.26 x 0.20 x 0.24 red with gold ribbon at (-14.0,3.9) and 0.22 x 0.18 x 0.22 teal with silver ribbon at (-14.9,3.8), shown from 131.0. Watch marks girl (-13.4,2.0), boy (-13.2,3.0), Mommy (-12.4,3.9). Takeoff path (-9.4,-1.6) -> (-12.5,-1.2) -> (-16,0.2), lift at (-22,2.0); clears the bale by 0.35 m and the family by >= 3.5 m.
- Walk budget: kids P1 -> shore stop 5.0 m 22.8-33.2 (0.48); shore -> copse entry 4.2 m 46.9-55.6 (0.48); entry -> ears viewpoint 1.25 m 55.9-58.2 (0.54, skip); viewpoint -> C4 mark 3.9 m 58.9-67.0 (0.48); meeting step 0.9 m 91.6-93.4 (0.5); to watch point 5.5 m 100.0-111.2 (0.49). Santa: pat route 1.86 m 79.9-82.5 (0.7); tiptoe 3.6 m 84.2-89.3 (0.7); meet 3.15 m 89.4-93.9 (0.7).
- Unseen moves (stated limit): Santa B1 -> D1 (18.6-27.3) and Log Pile -> bale (55.9-66.0), with Santa in no camera and no sightline.

## 6. Shot list (53 shots). Camera = eye (x,y,z) -> target, vertical fov. G girl, B boy, M Mommy, S Santa, R reindeer.
| # | Time | Lyric / music | Camera | One action | In frame | Clue / props |
|---|---|---|---|---|---|---|
| 1 | 0.00-4.20 | intro | Extreme wide crane (16,7,14) to (13,3,9.5), target (2,0.6,-3), fov 40 | G throws arms up "wheee" on accent 2.05 beside the sledge | G B M tiny, valley | Sledge, track |
| 2 | 4.20-8.20 | intro bells | Medium three-shot on the ice (3.6,0.85,-1.8) to (6.3,0.75,0.7), fov 34 | G hears bells 6.6, head lifts north; B 6.75, M 7.0 | G B M | Sledge |
| 3 | 8.20-10.66 | Where is Santa? Where, oh where? | MCU (5.0,0.80,-0.9) to G head, fov 26 | Palms up, look left 9.0, right 9.9 | G | - |
| 4 | 10.66-12.84 | Can you spot him over there? | OTS behind G's right (6.3,0.95,2.2) to B1 (8,0.8,-20), fov 16 | Points on "spot" 11.22 | G cheek, boulder | B1 (25% of frame) |
| 5 | 12.84-14.90 | Ho, ho, ho! The bells are near | Medium (4.4,0.75,-1.2) to (5.9,0.6,1.0), fov 32 | Tummy bounces 13.04/13.26/13.40, listen tilt 13.96 | G B | - |
| 6 | 14.90-17.70 | Look who's coming! Santa's here! | Tele (6.0,1.0,1.6) to (8,1.0,-20.4), fov 13 | S rises 15.52-16.4, arms up 16.68, wave 17.12 | S (36% height) | B1 |
| 7 | 17.70-19.32 | breath | Medium-wide (2.8,1.1,-2.6) to (6.2,0.7,0.8), fov 38 | Kids jump (0.03 m) and point north | G B M | - |
| 8 | 19.32-22.60 | Footprints in the fluffy snow | Low close (3.3,0.30,1.9) to (4.6,0.05,0.6), fov 34, rack to G 21.26 | G kneels at the first print 19.6-20.4 | Prints, G | >= 3 prints |
| 9 | 22.60-27.32 | Which way do those footsteps go? | Front medium-wide (3.4,0.9,4.6) to (4.4,0.6,0.8), fov 38 | G stands, looks along trail 23.8, points screen-left (right hand) 24.4; B runs 2 m ahead 25.4 | G B M | 8 prints, toes visible |
| 10 | 27.32-29.72 | Where is Santa? Where, oh where? | Tracking ahead-left (0.2,0.95,3.6) to (-0.6,0.95,3.4), fov 36 | Walking: small palms up, look left/right | G B M | Trail |
| 11 | 29.72-32.10 | Can you spot him over there? | High wide (7.5,5.2,7.0) to (-0.5,0.4,-4.0), fov 40 | S's hat bobs behind D1 (viewer spots it); family watch the prints | All small | D1, pond |
| 12 | 32.10-33.82 | Ho, ho, ho! The bells are near | On the ice (0.6,0.8,-2.2) to (0.9,0.65,1.2), fov 32 | Tummy bounces 32.18/32.26/32.48, tilt 33.04 | G B | - |
| 13 | 33.82-38.06 | Look who's coming! Santa's here! + gap | OTS low (1.1,0.9,2.3) to (-1.5,1.0,-7.4), fov 24 | S pops up 35.6, waves 36.24; G turns 3/4 laughing 37.0 | G, S | D1 |
| 14 | 38.06-40.40 | Red hat, black boots | Full (-1.6,0.95,-2.6) to (-2.4,0.9,-6.8), fov 30 | Points at hat 38.2-38.9; stamps 39.24, 39.60 | S | Hat and boots |
| 15 | 40.40-42.70 | what a show | MCU kids from the west (-1.4,0.75,-1.6) to (0.7,0.65,1.2), fov 28 | Kids copy his belly wiggle | G B | - |
| 16 | 42.70-44.60 | Santa waves a big | Medium (-0.8,1.2,-3.4) to (-2.4,1.3,-6.8), fov 26 | Two slow waves (0.9 s each) from 43.08 | S | - |
| 17 | 44.60-46.78 | hello! | Over S's shoulder (1.8,1.3,-7.8) to (0.6,0.8,1.0), fov 34 | Family waves back (G 44.9, B 45.1, M 45.3); S turns and trots off left 45.9 | S back, G B M faces | - |
| 18 | 46.78-48.68 | Where is Santa? Where, oh where? | Copse-interior wide (-7.8,1.2,-0.6) to (-2.5,0.8,0.2), fov 38, birch edges | Family enters toward camera; palms up | G B M | Log pile |
| 19 | 48.68-50.86 | Can you spot him over there? | High secret side (-6.8,3.0,-6.9) to (-4.6,0.7,-1.6), fov 38 | G points at the wrong birch 49.28; B runs to it and peeks | S crouched, G B | Pile edge |
| 20 | 50.86-52.90 | Ho, ho, ho! The bells are near | Medium (-5.6,0.75,1.9) to (-3.2,0.6,-0.4), fov 32 | Tummy bounces, tilt 52.0 | G B | - |
| 21 | 52.90-56.20 | Look who's coming! Santa's here! | Low reverse past the pile end (-6.9,1.3,-5.6) to (-4.0,0.9,-0.8), fov 34 | S rises 53.6, arms up 54.52, looks to camera 55.14, ducks 55.8 | S, G B M | Log pile |
| 22 | 56.20-58.76 | Two long ears | Low OTS behind G (-3.6,0.85,-0.2) to (-6.6,0.95,-1.7), fov 28 | Ears rise above the curl 58.16; kids freeze | G cheek, sleigh | Sleigh back and ears |
| 23 | 58.76-60.96 | peek round the sleigh | Tele MCU (-4.6,0.9,-0.4) to (-8.4,1.1,-1.0), fov 18 | R peeks round 59.08, blinks 59.9, ear flick 60.3 | R head, sleigh | Ears |
| 24 | 60.96-63.36 | Santa's reindeer | Ahead of walkers (-9.6,0.9,1.9) to (-6.2,0.75,-0.7), fov 34 | Family walks along the sleigh toward camera, delighted | G B M, R edge | Sleigh |
| 25 | 63.36-65.20 | munching hay! | Medium (-10.0,0.95,0.9) to (-10.0,0.8,-2.3), fov 34 | R chews (1.2 Hz); B enters 64.2 laughing | R, B G | Hay bale |
| 26 | 65.20-67.62 | Where is Santa? Where, oh where? | MCU (-10.6,0.85,0.5) to (-8.5,0.75,-0.4), fov 28 | G sings to R, palms up; R's head turns to her | G, R head | - |
| 27 | 67.62-69.82 | Can you spot him over there? | Low two-shot (-9.9,0.8,0.9) to (-8.9,0.75,-0.4), fov 30 | R looks at the bale 69.0; kids follow its gaze (B 69.15, G 69.25) | G B, R head | - |
| 28 | 69.82-71.74 | Ho, ho, ho! The bells are near | Medium-close (-9.2,0.95,0.3) to collar (-10.0,0.95,-1.6), fov 30 | Tummy bounces 70.04, then R shakes, bells jingle 70.92 | R collar, G B | Bells (>= 3% of frame) |
| 29 | 71.74-74.68 | Look who's coming! Santa's here! | Wide from the bale's west (-12.6,1.0,-1.6) to (-9.8,1.0,-2.2), fov 40 | S rises, arms up 73.12, laugh-wave 74.12, ducks 74.5 | S, R, G B faces | Bale |
| 30 | 74.68-77.66 | See that mitten | OTS behind G (-8.3,0.95,0.4) to (-10.6,1.4,-3.1), fov 22 | Mitten rises over the bale top 76.4, waves 77.08 | G cheek, mitten | Mitten |
| 31 | 77.66-79.50 | soft and red? | Close (-9.9,1.55,-1.9) to (-10.6,1.45,-3.2), fov 30 | Mitten squeezes on "soft" 78.42, waves on "red" 79.12, lifts away 79.4 | Mitten, sleeve | Mitten (20% of frame) |
| 32 | 79.50-81.74 | Santa pats a | Medium (-7.0,1.25,-2.0) to (-9.9,1.1,-3.0), fov 34 | S rises and walks round the bale end; R's head turns to him | S, R, bale | - |
| 33 | 81.74-83.94 | reindeer's head | Two-shot from the SW (-10.9,1.0,-0.6) to (-9.7,1.1,-2.8), fov 32 | Pats at 82.5 and 83.62; R closes eyes and leans in | S, R head, G B | Mitten on forehead |
| 34 | 83.94-86.46 | Where is Santa? Where, oh where? | Medium (-10.4,0.85,1.6) to (-9.0,0.7,-0.5), fov 32 | Kids turn from R to where S was at 85.2: gone, palms up. S sneaks across the background | G B, S far | - |
| 35 | 86.46-89.05 | Can you spot him over there? | High wide (-3.2,4.6,4.2) to (-8.2,0.5,-1.8), fov 40 | S tiptoes along the sleigh's north side (viewer spots him); B points at the bale (wrong) | All | Sleigh |
| 36 | 89.05-90.98 | Ho, ho, ho! The bells are near | Medium from the west (-12.0,0.9,0.9) to (-9.1,0.75,-0.6), fov 34 | Tummy bounces; R shakes its bells 89.94; heads begin to turn 90.4 | G B, R | Bells |
| 37 | 90.98-92.70 | Look who's coming! | Raised side (-7.6,2.2,3.6) to (-7.4,0.8,-0.8), fov 38 | S walks out from behind the sleigh, arms opening; kids walk to him | S, G B | - |
| 38 | 92.70-95.40 | Santa's here! | Reverse past S's shoulder (-6.7,1.45,-1.0) to (-6.8,0.95,-0.9) as he kneels, target (-8.5,0.75,-0.3), fov 32 | Kids arrive, arms up 93.2, hop 93.3; S kneels 93.5-94.9 | S shoulder, G B faces | - |
| 39 | 95.40-98.40 | instrumental | Group (-9.6,0.95,2.4) to (-7.8,0.75,-0.3), fov 36 | S belly-laughs (closed lips); kids at his sides bounce; M at the right, hand on heart | S G B M | - |
| 40 | 98.40-102.95 | instrumental | Wide (-6.0,1.5,6.0) to (-7.6,0.8,-1.2), fov 38 | S rises, beckons 99.6, walks to the step, boot on the step 102.2 (cut) | All, sleigh | Sleigh, sack |
| 41 | 102.95-106.65 | instrumental | Tracking ahead (-12.8,0.9,1.4) to (-14.0,0.9,1.8), target the seat, fov 34 | S seated with reins, waves 104.55; R walks 103.4; family alongside | S R G B M | Sleigh |
| 42 | 106.65-109.05 | instrumental | Side wide pan (-14.0,1.2,6.5), fov 40 | R trots, bells swing; kids run, stop at the fir and wave | All | Fir |
| 43 | 109.05-111.28 | instrumental build | Low wide into the sun (-13.2,0.45,4.6) to (-24,2.5,0.8), fov 42 | Canter; lift-off 110.9 with a sparkle burst | Sleigh, R, fir | Sleigh |
| 44 | 111.28-114.10 | Where is Santa? Where, oh where? | Low three-shot (-16.2,0.7,3.6) to (-13.0,0.95,2.8), fov 36 | Palms up, scanning the sky left/right | G B M | Fir |
| 45 | 114.10-116.26 | Can you spot him over there? | Low OTS (-12.6,0.55,1.6) to (-20,7,-8), fov 40 | G points up 114.7 at the small circling sleigh | G, sleigh (>= 3%, trail 15% of width) | Sleigh |
| 46 | 116.26-118.24 | Ho, ho, ho! The bells are near | Three-shot from the SW (-15.2,0.95,5.6) to (-13.0,0.85,3.0), fov 34 | All three bounce (M for the first time); tilt 117.38 | G B M | - |
| 47 | 118.24-120.80 | Look who's coming! | Low wide (-11.0,0.5,6.4) to (-18,2.4,-2.0), fov 44 | Sleigh swoops toward them to 2.8 m, passes over 120.5 | G B M faces up, sleigh | Sleigh |
| 48 | 120.80-122.48 | (held gap) | Aerial tracking, offset (+0.4,+0.6,+3.2) from the sleigh, fov 34 | S waves big to the family below | S, R | Sleigh |
| 49 | 122.48-127.50 | Santa's here! (held) | Three-shot push (-16.0,0.9,3.0) to (-15.6,0.9,3.0), target (-13.0,0.95,2.9), fov 36 | Sparkles fall; fir lights come on 122.48; G sings with arms open; B hops 123.0; M hand on heart; sleigh climbs in the background | G B M, fir, sleigh | Fir lights |
| 50 | 127.50-131.20 | outro jingle | High crane (-20,6,12) to (-20,8,12), target (6,2,-8), fov 42 | Village windows ignite 128.05/128.55/129.10/129.65/130.15/130.70 as the sleigh circles | Valley, family tiny | Houses |
| 51 | 131.20-135.55 | outro | Low medium (-15.9,0.55,4.6) to (-14.4,0.4,3.4), fov 34 | B points at the presents 131.5; kids kneel beside them (B 132.4, G 132.8) | G B, fir | Presents |
| 52 | 135.55-140.50 | outro | Three-shot push (-16.4,1.0,2.6) to (-16.0,1.0,2.7), fov 36 | Goodbye waves: G 136.0 (right hand), B 136.4 (left), M 136.9 looking at the sleigh | G B M | - |
| 53 | 140.50-144.16 | last notes | Wide (-18.6,1.4,6.8) to (-13.0,1.6,2.0), fov 40 | Waves slow; sparkle arc reaches the first star; last 1.5 s still. Heads in the lower 45% (end title) | G B M, fir, star | Star |
Notes: no three neighbouring shots share side, height band and size; shortest shots 7 (1.62 s) and 48 (1.68 s); cuts inside a line at 16/17 and 31/32.

## 7. Chorus purposes
| Chorus | Purpose | Distance to Santa | Camera signature | Light layer |
|---|---|---|---|---|
| C1 | The game begins | 21 m (tele) | Ice-level three-shot, tele pop | White-gold afternoon, sun 32 deg |
| C2 | Follow the trail | 9 m across the ice | High wide spot, then ice-level front | Afternoon, long blue shadows |
| C3 | Search the copse: the wrong guess | 4.6 m | Copse-interior wide, high secret side | Golden hour 14 deg, shafts between birches |
| C4 | The reindeer helps | 3.3 m | Gaze-follow two-shot, bells close-up | Deep gold |
| C5 | The last trick and the catch | 0.6 m | Sneak high wide, reverse past his shoulder | Sunset 4 deg, pink sky |
| C6 | Goodbye in the sky | 3 m overhead, flying | Low looking up, aerial | Dusk lilac, sparkle, fir lights |

## 8. Measurable gates (5 fps unless stated; run on the final direction; re-run hiding and anatomy last)
- G1 Clue in frame: named object wholly inside |NDC| <= 0.95 from its word to +1.0 s, >= 6% frame height, inside the focus band. Extra minimums: prints >= 3 each >= 2.5% width; mitten >= 8% (20% in shot 31); ears >= 3%; bells >= 3%; sleigh in sky >= 3%; B1 and D1 wholly in frame.
- G2 Heads on screen (check-vis.js, reindeer head added as a body): head distance >= 1.5 x summed radii; 0 failures on sung lines and every group shot; ray test 0 hidden heads.
- G3 Hiding (check-hide.js adapted): each searcher (G,B,M) 35 deg half-angle head cone, 9 Santa body points, real set as occluder, 0 clear rays in windows 8.20-15.50 (B1), 27.3-35.5 (D1), 48.7-53.6 (log pile), 55.9-66.0 and 66.0-73.0 and 74.5-79.4 (bale; arm/mitten points allowed 76.4-79.4), 84.2-90.9 (gaze and heading). Fix order: gaze/heading, crouch, Santa's mark, occluder size. NEVER the camera.
- G4 Santa walk: stride 0.30 x H (tiptoe 0.22, heel lift 3.6-4.0 cm), <= 0.70 m/s, foot slide <= 2 cm per plant, belt tilt <= 3 deg in 8 close-ups from behind across one cycle for each walk (45.9, 79.9, 84.2, 89.4, 99.6). ~4 steps for the 1.86 m pat route, 9 tiptoe, 6 meeting walk.
- G5 Hands: check-hand-head.js 0 frames with any hand/finger vertex inside any head (G-HEAD); hands >= 8 cm from their own face surface (hat point 15 cm); anatomy.js against ep 42 (wrist roll <= 26 deg, bend <= 34 deg); check-x.js 0 confirmed arm crossings; gesture hand on the target side 100%; pop-up arms <= 20 deg above shoulder.
- G6 Camera: lens >= 0.45 m from any solid (snow included), >= 0.8 m from heads (hard 0.55); fov <= 50 within 1.5 m of a face; check-camera-obstruction frameBlocked 0 on sung/clue frames (<= 15% elsewhere), nearPlane 0, headHidden 0 on sung frames; check-actors-in-frame after every camera change.
- G7 Shot length >= 1.6 s; neighbours differ by >= 0.3 m eye or 10 deg yaw; each chorus differs from the previous in >= 2 of side, height band, size.
- G8 Singer: girl's mouth open only within word windows (lead 0.06 s); boy, Mommy, Santa jaw 0 all frames; girl in frame >= 75% of sung time; face <= 45 deg from camera >= 80% of her in-frame sung time (only listed exceptions); chin >= -0.70 NDC, head top <= 0.94.
- G9 Faces at peaks: at 35.6, 54.5, 58.2, 73.1, 82.5, 92.7, 120.5, 122.5 the reacting child's face <= 45 deg from camera and >= 8% frame height (15% in shots 3, 26, 38).
- G10 Speeds: kids <= 0.5 m/s (boy runs <= 1.0 only in the two windows); Mommy <= 0.6; reindeer walk 0.35-0.45, trot <= 1.4, canter <= 3.2; head turns <= 200 deg/s, look keys >= 0.8 s; nobody holds a spot > 12 s except Santa crouching and the watch point (which carries gestures).
- G11 Contact: pat mitten-to-forehead gap 0-10 mm at 82.50 +-0.15 and 83.62 +-0.15, penetration <= 5 mm, >= 3 cm from eyes/antlers/ears; kneeling knees within +-2 cm of snow; feet >= 0.15 m from prints; custom clearance against drift, logs, bale, sled, sleigh, birches, fir (clearance.mjs skips winter pieces); takeoff path >= 0.35 m from bale and birches.
- G12 Particles: flake/sparkle pixels in face boxes <= 1% on sung words; no flake within 0.8 m of lens; no breath puff over a mouth.
- G13 Light: face luma 115-205 (>= 100 at dusk); clipped pixels <= 2%; skin hue shift <= 8 deg; a shaft adds <= 3 L* inside face boxes; world light changes by lighting.keys over >= 3 s, cue ramps 0.8 s.
- G14 Reactions on events 6.6, 15.52, 35.6, 54.0, 58.16, 69.0, 73.0, 76.4, 85.2, 90.4, 110.9, 120.5, 131.5: B 0.15 +-0.05 s, G 0.25 +-0.05, M 0.40 +-0.10.
- G15 Asset gate BEFORE animating: close-up stills of birch, sleigh with Santa seated, bale, ice, fir and reindeer next to the girl's close-up.
- G16 Determinism: same frame rendered twice dE < 1. Plus check-all.mjs 4, then a muted 2 fps sheet that must tell the story without sound.

## 9. Light, colour, materials, render tier, budget
| Window | Sun (elev, colour) | Sky | Exposure | Accents |
|---|---|---|---|---|
| 0-46 | 32 deg, #FFF1D6, from the west | Clear blue to pale cyan | 1.08 | Diamond-dust glints |
| 46-84 | 14 deg, #FFD39A | Warm azure, gold rim | 1.10 | Shafts in the copse, gold bells |
| 84-112 | 4 deg, #FFB070 | Peach west, rose clouds, lilac east | 1.12 | Breath puffs (Santa 3.2 s, reindeer 2.6 s), flakes start, sleigh lantern #FFB066 from 103 |
| 112-144 | 1 deg to below horizon; key = warm glow from the camera side | Lilac/rose with the first star | 1.14 | Sparkle trail, fir bulbs, village windows |
Character key from the camera side 25-45 deg off axis; warm fill keeps faces off the sun-side shadow; snow bounce #E8E4F4 at 0.6-0.7 of the key; coloured light never on skin; bloom threshold >= 0.85, strength <= 0.4. Pass C (PLAN-C-CAMERA-LIGHT.md) gives the exact per-section hex and grade values: where the two differ, use pass C's light values and this plan's timing windows.
Materials: snow soft blue-white with sparkle normals; ice MeshPhysical roughness 0.10 clearcoat 1 faint scratch normal blue tint; birch bark texture; sleigh lacquer clearcoat 0.8 with real gold metal (no fake glints); hay warm straw fibres (alpha cards on the bale skin); logs end-grain; velvet sack and wool mitten with sheen.
hq per shot group (look.hq: ss 2, MSAA 8, 4096 shadows, aniso 16): wides 1, 11, 18, 35, 40, 50: AO 0.45/0.40, live env over the ice when the pond is >= 3% of frame (envAt 0.3 m above the ice toward the camera, envRate 2), shafts only 42 (k 0.35) and 43 (k 0.5), particles 2,500 glints 0-46 s, 3,000 flakes 46-84 s, 6,000 flakes 84-144 s. Mediums AO 0.45/0.30 (0.50 on log pile and bale), live env in 28 and 36 (envAt 0.25 m in front of the bells, envRate 6 during shakes) and in 41 (sleigh gold), bell glows attack 0.25 s decay 0.9 s radius 0.6 m not on skin. MCUs 3, 26, 31: AO 0.30/0.12, env off, no shafts. 43-53: sparkle trail 1,200 points, fir 40 bulbs ramp 0.8 s at 122.48, village windows 14. DOF teaching and chorus lines 0.6; shot 31 at 1.8 with explicit focus. EngineHq has no particles: all flakes, glints, breath, sparkle are instanced/Points geometry in the set code (alpha-tested flakes with depthWrite, additive sparkle).
Budget at 960x540, 24 fps (3,460 frames), estimate: GPU frame ~10-18 ms (2x supersampling = 1920x1080 internal, MSAA 8; the 4K hq proof measured 38-47 ms); env cube +2-3 ms avg; posing 5 rigs + reindeer ~10-15 ms; JPEG capture ~15-25 ms; total ~50-90 ms per frame: 3-5.5 min of frames plus ~2 min load/encode = 5-8 min per full preview. VRAM < 3 GB of 16, RAM ~4-5 GB of 21. Not measured: run tools/resources.mjs on a 10 s draft first.

## 10. Assets (all code-built; Meshy 0 calls, 0 credits)
Characters: items 124 (Santa, steadyCoat), 121/123/122, reindeer card 203 (existing Meshy rig, model cards/168). Santa's mittens are the existing code mittens. New code: terrain with sledge hill and groove; sky dome with keys; pond ice and banks; Far Boulder; Big Drift; 10 birches (instanced twigs); 2 bough firs and the little decorated fir (copies); log pile; hay sled and bale with straw cards; sleigh (fork of Santa2Set: colours, east-facing curl from the probe, step); sack; harness reuse (Santa3Deer); footprint mounds; red sledge; split-rail fence; 5 cottages; 2 presents; particle systems (glints, flakes, breath, sparkle, bell glows). No case for Meshy: a generated birch/sleigh/bale would be one solid piece and could not carry measured curl height, sightline volumes or light controls.

## 11. Risks and what to cut first
Crouched Santa may not hide behind a bale low enough for the mitten to show: probe first; fallback bale top = crouched hat top + 0.08, mitten waves only 0.12 m above it. Takeoff path and canter (reuse Santa2 flight): fallback shots 42-43 end at the canter and flight starts across a cut at 111.0. Climbing into the sleigh: fallback cut at 102.95 to him seated. Profiles in meeting shots limited to shot 37 (1.7 s). Ice env cube showing wrong reflections: lower clearcoat, envAt near the camera side. Fast head turns at the meeting: look keys >= 0.8 s.
CUT IN THIS ORDER: presents (51 becomes a three-shot wave), village windows, aerial shot 48 (use 47 longer), boy's wrong-guess runs, breath puffs, shafts. NEVER CUT: the singer map, six pop-ups at shrinking distances, prints/hat/boots/ears/mitten/pat on their words, measured hiding, faces at the peaks, takeoff or flight.

## 12. Technical dependencies and next actions
New opt-in files: `Santa7.js` (story cues, forking Santa6, Santa3Deer and the Santa2 sleigh/seat/flight), `Santa7Set.js` (valley), `Santa7Fx.js` (particles), plus a word data file from timing.json. Santa3Deer hard-codes cards/168 (restored). Probes: Santa, reindeer, curl formula, crouch-lean. lighting.keys per window; camera path-style keys for shots 10, 41, 42, 48, 50. Copies of check-hide, check-vis (with reindeer head), check-hand-head, check-x set to episode 4.
Next: 1 probes and asset gate (G15); 2 grey block-through of the 53 shots, contact sheet, check-hide, check-vis, obstruction; 3 dressing and light; 4 all gates, --draft previews only, then preview-v1 at 960x540 and STOP.

## 13. Learnings applied (director)
INDEX "Always true" (hiding measured, heads on screen, camera obstruction, one preview, kids first, singer rules, asset gate); scenes.md Santa V2/V3/V5/V6, Santa (30 Nov), Bells V3, Treehouse V6/V7, Tree v1 rework, Project 06 round 6; movement.md Little by Little V5, Tree V5, Generated four-legged animals, Hand side and arm crossing, LbL V6 X hands, animal rules, Bells V3 look keys; faces.md Santa V3, LbL V5; story.md Santa V2 (small film), Lantern Tree new work; ep02/ep03 notes (body probe, hq budget, no particles in EngineHq).
