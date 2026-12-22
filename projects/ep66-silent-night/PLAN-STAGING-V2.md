# Ep 66 "Silent Night": Pass S plan for staging, performance and shots
  
  I edited no files, spent no credits and rendered nothing. I looked at the stills you named (sheet66, sheet65, e66_59).
  
  ## 0. Why the frames failed, and the geometry that causes it
  - **Glory faces the wrong way at the stool and at the camp.** In the shelter the lenses must sit east (azimuth -68..+44). The stool GS (-1.70,-0.80), heading -42, makes her face south-west, so she shows her back to every east lens (sheet shots 9-12). At the camp, G2 heading 180 points her north at the shepherds, so south lenses see her back and north lenses see the shepherds' backs. At 59 s the lens looked past her.
  - **The baby shots left the singer out.** Inserts at fov 20 (shots 8, 11, 109) framed only Mary's hood and the baby, with Glory out of frame.
  - **Her gaze looks away on almost every line.** Silent66Gaze moves Glory's head to sky, baby, ama, teo, hostB, shelter or lantern every 1-2 s inside sung lines, and the head carries 50% or more of each shift.
  - **The fix is one geometry rule.** The singer is placed so the listeners or the named thing are beside her or behind her, never between her and the lens. Inside the shelter she sits west of the baby (the tableau side). At the camp she stands on the lens side of the shepherds, so their faces turn toward the lens when they look at her.
  
  ## (a) Singer map
  - **Rule:** one heard voice means one moving mouth. words.json is a single word stream with no overlapping words, the stem is one solo voice, and the analysis has no second line. So Glory sings all 18 lines and nobody else mouths anything.
  - **The hosts do not sing on "Heavenly hosts sing hallelujah".** They show it with their bodies: hands clasped, then open arms and wings. A second singer needs a second voice in the audio (STORY-03).
  - **On every sung frame (12.32-48.44, 51.54-86.04, 106.74-129.98, 131.14-142.5):**
    - Glory's head is in frame and at least 8% of frame height (43 px or more at 540).
    - Her face is within 60° of the lens on at least 85% of the frames of each line, and never more than 100°.
    - The one exception is a sky word, where an over-the-shoulder view up to 115° is allowed if paired with a face shot (ep 64 rule). This plan uses none.
  - **Off-lens looks while singing:** at most one per line, only on the named word, 1.0 s or less, with the head carrying 40% or less (the eyes lead).
  - **Listeners:**
    - Their faces are within 100° of the lens (profile allowed, back not).
    - Jaw stays at 0.05 or less and all visemes at 0.
    - A gasp "O" is allowed only on "quake" (59.3) and "God" (114.3): mouthWow 0.15 or less, 0.8 s or less.
    - Yawns happen only in instrumentals (Teo at 95.1).
  - **Free of the singer rule:** 0-12.32, 48.44-51.54, 86.04-106.74 and 142.5-149.92. These are the only places for baby-only, star-only or Joseph-only shots.
  
  ## (b) Acting beats per line. `[id]` = catalogue action, `NEW-e` = easy helper in Silent66Hands
  | Line / t | Glory (sings) | Mary | Joseph | Ama | Teo | Grandpa | Pets |
  |---|---|---|---|---|---|---|---|
  | intro 0-12.32 | Heels swing on the Star Stone; points at the doves 2.6-4.6; slides down 4.4-5.4; walks to G1 5.4-11.0; little wave to Joseph at 11.2 (wave) | Rocks the baby (side sway, existing) | Carries the lantern, hangs it 8.8-10.8 (existing); turns to Glory at 11.0, welcomes her with an open palm (offer NEW-e) | - | - | - | Doves fly in over Glory and land 2.0-5.3; Hazel flicks an ear at 3.1 |
  | L0 12.32 | At G1: hands clasped; looks at Mary on "holy" 16.4 (0.8 s); starts walking in at 17.6 | Looks up at Glory at 16.6 | Stands by the north pole, nods at 13.0 | | | | |
  | L1 18.02 | Walks in toward the lens [walk-child], 0.55 m/s, arrives GI 24.2 | Smiles (welcome) | Out of frame | | | | |
  | L2 24.02 | Turns to 120; looks at Mary on "mother" 27.2, then the baby on "child" 28.84; open palm toward the baby 28.8-29.9 (offer NEW-e) | Eyebrow flash; lifts the baby a little toward Glory (lean +6, 27.3-28.6) | | | | | Hazel lifts his head toward them 26.6-30.6 (retimed) |
  | L3 29.94 | Sits cross-legged at GI 30.2-32.4 (existing sitPose cross); leans in on "tender" 33.3; clasp | Smoothing stroke 33.6-35.4 [smoothing-stroke-seated-adult-66] | | | | | Baby's eyes open halfway at 31.8; Hazel's tail swish 30-37 |
  | L4 36.08 | Pillow hands at the cheek on "Sleep", 37.0-39.0 (pillow NEW-e) | Rocks; looks at the baby | Walks in along the north wall 35.6-41.4, sits at JL 41.4-42.9 [sit-stool-adult] | | | | Baby yawns and is asleep by 39.18 |
  | L5 42.2 | Pillow again 42.6-44.0; rises 44.2-45.2; tiptoes out 45.2 (m61_tiptoe_walk) | Nods to Glory at 46.0 | Dozes from 44.6 (existing) | | | | Hazel's head goes down to sleep at 40.6 (was 44) |
  | gap 48.44 | Looks back, small wave at 49.1 [h65-wave-mira], leaves frame on the south side | Smiles | Asleep | | | | |
  | L6 51.54 | Walks up into the camp from the path to G2 (arrives 55.6); turns to -115 (55.7-57.3); clasp | | | Asleep, hand on the lamb | Asleep against Grandpa | Asleep | Biscuit lifts his head at 54.0; lamb flicks an ear |
  | L7 57.58 | On "quake" 59.3: wings open [wings-open-fold-66] plus arms open | | | Wakes 57.6; hands to cheeks 59.4-62.4 (existing) | Peeks from behind Grandpa's arm 59.4-62.6 [seated-peek-toddler-66] | Head up 57.9; leans back -14 at 59.3; hand on heart 59.4-61.4 (heart NEW-e) | Ewes lift their heads to Glory at 59.3; Biscuit sits up |
  | L8 63.3 | Arms up 63.4-68.9 (armsUp NEW-e); looks up on "heaven" 66.82 | | | Clasp 63.6-68.8; looks at the light above Glory | Points up 64.0-65.6 (moved from 68.0) | Looks up, smiles | Lamb stands its ears up |
  | L9 69.18 | Presents the hosts with her left arm back 70.6-72.2 (present NEW-e); turns to the ridge 72.3; claps on 73.02 and 73.9 | | | Watches Glory 69.2-72.3, then the hosts; clasp | Claps (existing) | Nods | Hosts walk over the crest 67.9-71.1, open arms 72.3-75.0, flutter 74.4; Biscuit wags |
  | L10 75.18 | Turns to -35, points at the shelter 76.0-79.2 (existing); hand on heart 79.4-81.0 | | | Stands 80.3, picks up the basket [basket-child] | Stands 80.6 | Stands 76.5-80.5 [sit-floor-elderly] | Lamb stands 80.6 |
  | L11 81.2 | Beckons "come" 81.6-83.6 (beckon NEW-e); walks 1 m to the path 83.8-86.0; folds wings 84.6 | | | Basket on her arm | Takes Grandpa's hand 84.4 (link, existing) | Same | Biscuit trots ahead |
  | instr. 86.04-106.74 | Leads down the path in front | Looks up when Joseph calls (99.4) | Waits at the north pole; beckons the group 99.4-101.8 (beckon) | Walks beside Teo | Hand in hand; yawn 95.1-96.9 [h65-yawn-kai] | Hand in hand; looks down at Teo and nods 96.0 | Lamb and Biscuit trot alongside, then lie down at LB and DB |
  | L12 106.74 | At G4, heading -150: open palm guiding the visitors 107.0-110.0 (offer); turns to 75 at 110.3 | Welcome face; looks at each visitor | Walks along the north wall to JK 110.3-120.3 | Tiptoes in (existing) | Tiptoes in (existing) | Tiptoes in; kneels at GK 109.0-111.0 [kneel-adult] | |
  | L13 112.42 | Clasp; looks at the baby on "God" 114.3 (0.9 s) | Leans in 113.6 (existing) | Arrives behind Mary | Clasp | Hands to cheeks 114.3-115.8 (cheeks) | Palm on Teo's shoulder 114.5-118 (shoulder NEW-e) | Baby's eyes fully open at 114.3 |
  | L14 118.28 | Hand on heart on "face" 123.0 (heart) | Radiant | Smiles, nods 121 | Shy smile | Beams | Wonder | Hazel noses toward the baby 119.2-122.6 (retimed); first smile at 123.0 |
  | L15 124.18 | Arms open 127.4-129.9; looks at the dawn on "dawn" 126.32 (0.9 s) | Looks at the dawn | Looks at the dawn | | Points to the dawn 124.4-126.2 (moved) | | |
  | L16 131.14 | Clasp | Thanks Ama: lean 9 and nod 132.9-134.7 (existing) | | Lays the fleece 130.8-132.6 [fleece-two-palms-child-66] | Watches Ama | Looks at Ama | |
  | L17 135.44 | Wings and arms open 135.4-139.0 (existing); sits cross-legged at G4 139.2-141.6 | Radiant | Hand on heart | Clasp | Waves to the baby 136.4-138.5 (existing) | Reverent | |
  | outro 142.5 | Lap; sleepy; eyes close at 149 | Smoothing stroke on the fleece 142.6-144.4 | | Sleepy | Leans on Grandpa from 140.5 (was 143.8) | Tender | Doves tuck their heads; lamb asleep |
  
  ### Exact changes to Silent66Lab.js
  Pace is set by `arrive`; speeds are 0.6 m/s or less (MOVE-02).
  - **MARKS**
    - Add `GI: [-2.55, 1.2, 100]`.
    - G2 keeps its position; the heading after arrival becomes -115.
    - G4 is used at heading -150 from 106.3 to 110.3, then 75.
  - **WALKS**
    - `glory_a`: start [3.05,1.545,-110], end 17.6, `W(5.4,[[1.0,0.92]],11.0,-95)`.
    - `glory_a2`: start [1.0,0.92,-95], end 30.2, `W(17.6,[[-1.6,1.35],[-2.4,1.3],[-2.55,1.2]],24.2,120)`.
    - `glory_b`: start [-2.55,1.2,100], end 52, `W(45.2,[[-1.6,1.45],[-0.3,1.4],[0.9,2.2]],51.4,undefined,{clip:'m61_tiptoe_walk'})`.
    - `glory_c`: start [12.0,-18.4,121], end 89, `W(51.6,[[13.9,-19.7]],55.6)`, `T(55.7,-115)`, `T(72.3,80)`, `T(75.3,-35)`, `W(83.8,[[12.9,-19.4]],86.0,-107)`. That is 4 turns, each 145° or less over 1.5 s or more, so 95°/s or less.
    - Remove `glory_d`. In `glory_e`, `teo_e`, `ama_e` and `grandpa_e`, set the walk start to 89.1 (arrive 94.1). buildBody already moves the start to a calm pace.
    - `glory_g`: start [-0.6,1.6,-100], end 160, `W(102.1,[[-1.2,1.9],[-2.75,1.95]],106.3,-150)`, `T(110.3,75)`. Delete `glory_h`.
    - `teo_g`, `ama_g` and `grandpa_g` end at the mouth: walk start 101.8, arrive 106.0. Keep their `_h` tracks.
    - `joseph_a`: keep `W(1.0 ..8.8,150)`; replace the rest with `T(11.0,-8)` and `W(35.6,[[0.2,-2.3],[-1.1,-2.45]],41.4,0)`.
    - `joseph_b`: start [1.4,-1.85,140], end 160, `W(110.3,[[0.0,-2.3],[-1.7,-2.2],[-2.6,-1.1]],120.3,100)`. Delete `joseph_c`.
  - **tracksFor**
    - glory:
      - `[0,0,sit SS {s:1-span(t,4.4,5.4), kick:1-span(t,4.2,4.4)}]`
      - `[5.4,.35,walk glory_a]`, `[17.6,0,walk glory_a2]`
      - `[30.2,.6,sit(GI,100,0,{s:span(30.2,32.4)*(1-span(44.2,45.2)),cross:true,feetZ:.12,lean:9*span(33.3,34.3)*(1-span(36,37))})]`
      - `[45.2,.35,walk glory_b]`, `[51.45,0,glory_c]`, `[89,0,glory_e]`, `[94.1,0,glory_f]`, `[102.0,0,glory_g]`
      - `[139.0,.4,sit(G4,75,0,{s:span(139.2,141.6),cross:true})]`
    - joseph: walk 0, then sit JL at 41.4, then `[99.0,0,walk joseph_b]`.
    - mary: add `+6*span(27.3,27.9)*(1-span(28.6,29.2))` to `lean`.
    - grandpa: lean `-9*(1-span(57.9,59.5)) - 5*win(59.3,60.4)`; kneel `span(t,109.0,111.0)`.
    - Teo's peek moves to 59.4.
  - **Silent66.js `present()`:** Glory hidden 99.0-102.0 (was 99-103). Joseph is visible from 99.0.
  - **Silent66Hands JOBS**
    - New helpers, each a palm goal of about 4 lines like `clasp`:
      - `offer(side,target)`: palm up, 0.8 of arm length toward the target, curl 0.05.
      - `pillow`: both palms beside the right cheek, head roll +12.
      - `heart`: right palm 3 cm in front of the sternum.
      - `armsUp`: both hands 0.15 m above the shoulders, slightly forward.
      - `present(side,target)`: one arm out to the side and back at 110° from forward, palm up.
      - `beckon`: right hand at chest height, palm toward self, curl pulses at 1.2 Hz.
      - `shoulder(other)`: palm on the other person's LeftShoulder.
      - `wave(t0)`: give the existing wave a start-time parameter.
    - glory rows, in this order: `[2.6,4.6,point R doves]`, `[11.2,12.2,wave]`, `[12.4,17.4,clasp]`, `[28.8,29.9,offer R baby]`, `[32.6,42.4,clasp]`, `[42.6,44.0,pillow]`, `[49.1,49.9,wave]`, `[52.3,55.4,clasp]`, `[59.3,63.0,openArms]`, `[63.4,68.9,armsUp]`, `[70.6,72.2,present L hostB]`, `[72.6,74.6,clap]`, `[76.0,79.2,point R shelter]`, `[79.4,81.0,heart]`, `[81.6,83.6,beckon]`, `[107.0,110.0,offer R baby]`, `[110.8,122.8,clasp]`, `[123.0,125.0,heart]`, `[127.4,129.9,openArms]`, `[130.2,135.0,clasp]`, `[135.4,139.0,openArms]`, `[141.6,160,lap]`.
    - Others follow the table above.
  - **Silent66Animals**
    - Donkey: `look` window 26.6-30.6, `down` from 40.6, `nose` 119.2-122.6.
    - Ewes: `look:'glory'` 59.3-63.3.
    - Lamb: look at Glory 57.6-60.
    - Biscuit: head up 54.0 and sit-up at 59.3 via the ep 61 posePet states. If posePet has no sit state, use a head lift plus tail wag.
  
  ## (c) Shot table, 0-149.92
  Positions are in metres: shelter floor y 0, camp shelf y 3.0, ridge crest y 6. "Glory" gives her distance and face angle to the lens. All transitions are cuts. Every lens and look point must be checked against the new set (step 4 below).
  
  | # | t0-t1 | Subject and action | from | look | fov | Glory |
  |---|---|---|---|---|---|---|
  | 1 | 0-5.4 | Glory on the Star Stone, doves fly over her, she slides down; town on the hill behind | (0.45,0.75,0.95) | (6.0,1.5,3.0) | 46 | 2.8 m, 7° |
  | 2 | 5.4-8.2 | Joseph carries the lantern out; doves settle on the lip; Mary and baby inside | (4.4,1.3,-0.9) | (-1.6,1.3,-1.4) | 50 | out (instr.) |
  | 3 | 8.2-12.32 | Glory walks to the awning; Joseph hangs the lantern, turns, open palm | (-1.6,1.05,-0.6) | (3.0,1.0,0.2) | 50 | 5.2→3.0 m, ~10° |
  | 4 | 12.32-18.02 | L0 at G1, clasp, sings to us; slow push in | (-1.85,.95,1.35)→(-1.6,.95,1.3) | (1.0,0.85,0.9) | 44 | 2.9 m, 14° |
  | 5 | 18.02-24.02 | L1 walks in from the bright mouth, head to the lens | (-1.2,1.15,-2.2) | (0.6,0.95,1.2) | 50 | 3.8→3.6 m, 45→46° (head) |
  | 6 | 24.02-27.2 | L2 arrives at GI and turns; Mary looks up | (0.07,1.0,-1.57) | (-2.45,0.8,0.45) | 44 | 3.8 m, 17° |
  | 7 | 27.2-29.94 | "mother and child": look, offer, Mary lifts the baby, Hazel's head up | (0.85,0.95,1.33) | (-2.5,0.8,0.35) | 44 | 3.4 m, 37° |
  | 8 | 29.94-33.34 | Glory sits; the baby's eyes open; low intimate | (0.8,0.7,0.05) | (-2.45,0.65,0.35) | 44 | 3.5 m, 9° |
  | 9 | 33.34-36.08 | Lean-in "tender"; Mary strokes | (0.1,1.45,-1.5) | (-2.45,0.65,0.5) | 44 | 3.8 m, 36° |
  | 10 | 36.08-39.18 | Pillow hands, baby yawns | (0.32,0.8,2.54) | (-2.45,0.7,0.3) | 46 | 3.2 m, 35° |
  | 11 | 39.18-42.2 | Wide calm shelter; Joseph sits at JL; Hazel sleeps | (2.4,1.45,0.3) | (-2.4,0.75,-0.2) | 50 | 5.0 m, 0° |
  | 12 | 42.2-45.46 | Pillow, then Glory rises; gentle high view | (0.8,1.7,-0.5) | (-2.5,0.6,0.4) | 46 | 3.8 m, 17° |
  | 13 | 45.46-48.44 | Tiptoes toward the lens; Mary nods | (2.6,0.95,1.2) | (-1.5,0.8,1.2) | 44 | 5.2→3.3 m, ~5° |
  | 14 | 48.44-51.54 | Look back, wave, leaves frame on the south side | (1.9,1.0,0.1) | (-1.2,0.85,1.0) | 46 | instr. |
  | 15 | 51.54-55.6 | L6 walks into the sleeping camp; star top-left, hamlet below it | (17.9,4.1,-19.6) | (12.4,3.8,-20.1) | 40 | 6.0→4.0 m, 28→4° |
  | 16 | 55.6-57.58 | Turns to the sleepers, slightly high wide | (10.8,4.6,-18.6) | (13.4,3.6,-21.2) | 48 | 3.4 m, 35° |
  | 17 | 57.58-61.0 | **L7 "quake": wings open; Teo peeks, Ama's cheeks, Grandpa leans back; faces to us** | (10.3,3.95,-19.3) | (13.3,3.75,-21.2) | 44 | 3.6 m, 33° |
  | 18 | 61.0-63.3 | "the sight": shepherds' view of Glory with wings, fire in front, town behind | (13.3,3.85,-22.7) | (14.1,3.95,-19.3) | 46 | 3.1 m, 54° |
  | 19 | 63.3-69.18 | L8 arms up, light streams above her; low angle tilts up to "heaven" | (10.9,3.4,-20.2) | (14.4,4.7,-20.9)→(14.4,4.8,-21.0) | 50 | 3.0 m, 10° |
  | 20 | 69.18-72.28 | L9 hosts appear on the ridge behind her; she presents them; Ama watches her | (10.0,3.9,-18.6) | (17.0,5.0,-20.0) | 44 | 4.05 m, 10° |
  | 21 | 72.28-75.18 | "hallelujah": Glory and the shepherds face the hosts; claps; ewe and Biscuit in the foreground | (17.6,3.75,-19.0) | (13.2,3.75,-21.3) | 44 | 3.8 m, 1° |
  | 22 | 75.18-78.34 | L10 everyone turns to the valley; Glory points; Grandpa stands | (11.0,4.3,-17.4) | (13.6,3.7,-21.4) | 50 | 3.7 m, 17° |
  | 23 | 78.34-81.2 | "is born": hand on heart; Ama takes the basket; Teo stands; MCU, low | (12.3,3.45,-17.3) | (13.6,3.8,-21.0) | 44 | 2.9 m, 1° |
  | 24 | 81.2-86.04 | L11 beckons, steps toward the path, wings fold; slow pull back | (10.6,3.6,-17.2)→(10.3,3.7,-16.8) | (13.0,3.7,-20.6) | 46 | 4.1→3.2 m, 35° (head) |
  | 25 | 86.04-89.0 | Star over the shelter, hamlet beyond, the star's beam brightens (no people) | (10.4,4.6,-19.6) | (0.0,3.0,0.0) | 50 | instr. |
  | 26 | 89.0-94.1 | Walkers side by side down the path toward us; lamb and Biscuit | (5.0,1.6,-7.0) | (7.0,2.4,-12.6) | 46 | instr. |
  | 27 | 94.1-99.0 | Lower path, 3/4 front; Teo yawns, Grandpa nods; town on the terraced hill behind | (2.0,1.3,-7.4) | (6.5,1.4,-6.6) | 46 | instr. |
  | 28 | 99.0-102.0 | Joseph at the north pole beckons; Mary looks up; Hazel wakes | (4.2,1.35,-3.6) | (0.2,1.1,-0.8) | 46 | instr. |
  | 29 | 102.0-106.74 | Glory comes in first to G4; visitors reach the mouth; pets lie down | (-1.2,1.15,-2.2) | (0.2,1.0,1.4) | 50 | instr. |
  | 30 | 106.74-110.22 | L12 visitors tiptoe in past her; she guides with an open palm | (-1.2,1.15,-2.2) | (-1.4,0.9,1.6) | 50 | 4.4 m, 37° |
  | 31 | 110.22-112.42 | Tableau forms, Grandpa kneels, Glory turns to 75 | (0.8,1.7,-0.5) | (-2.5,0.6,0.6) | 48 | 3.8 m, 50° |
  | 32 | 112.42-115.38 | L13 the baby opens his eyes; Teo's cheeks; Grandpa's hand on his shoulder | (0.95,1.0,0.55) | (-2.3,0.7,0.5) | 44 | 3.95 m, 36° |
  | 33 | 115.38-118.28 | "pure light": halo rises; Joseph arrives behind Mary | (0.55,1.3,-0.95) | (-2.4,0.65,0.55) | 46 | 4.4 m, 56° |
  | 34 | 118.28-121.02 | L14 beams; Teo leans; Hazel noses toward the baby; low | (0.55,0.7,2.05) | (-2.3,0.75,0.5) | 44 | 3.3 m, 13° |
  | 35 | 121.02-124.18 | First smile on "face"; Glory's hand on heart; push in | (0.95,1.0,0.3)→(0.75,.98,.35) | (-2.1,0.6,0.45) | 44 | 4.0 m, 30° |
  | 36 | 124.18-126.32 | L15 Teo points to the dawn; dawn light on the faces | (0.41,1.0,2.27) | (-2.5,0.85,0.75) | 48 | 3.2 m, 9° |
  | 37 | 126.32-129.98 | The dawn through the mouth, everyone 3/4; Glory turns her head to us on "grace" | (-1.2,1.15,-2.2) | (-0.2,1.1,1.9) | 52 | 4.4 m, 62→27° |
  | 38 | 129.98-133.06 | L16 Ama lays the fleece (the giver seen from the front) | (0.85,0.75,1.33) | (-2.3,0.65,0.6) | 44 | 3.6 m, 25° |
  | 39 | 133.06-135.44 | Mary thanks Ama: two profiles facing each other | (0.95,1.0,0.55) | (-2.4,0.7,0.4) | 44 | 3.95 m, 36° |
  | 40 | 135.44-138.74 | L17 wings and arms open; Teo waves; whole family plus Hazel | (1.35,1.05,1.78) | (-2.5,0.85,0.9) | 50 | 4.1 m, 17° |
  | 41 | 138.74-142.5 | Glory sits down; Teo leans on Grandpa; MCU | (0.41,0.9,2.27) | (-2.6,0.6,1.2) | 44 | 3.2 m, 9° |
  | 42 | 142.5-146.0 | Close-up of the baby asleep under the fleece; Mary's stroke | (0.95,.85,.55)→(0.7,.83,.55) | (-2.05,0.55,0.4) | 44 | outro |
  | 43 | 146.0-149.92 | Glory and Teo close, then pull back to everyone asleep at dawn, pets in the foreground | (0.55,.75,2.05)→(2.4,1.4,1.4) | (-2.6,.6,1.3)→(-2.3,.8,.6) | 44→50 | outro |
  
  - **Rules the table follows:**
    - No lens looks at a back.
    - No more than two neighbouring shots share an angle, and those that do differ in height or size.
    - A close shot comes at least every 6 s in the seated scenes.
    - Lenses are 2.8 m or more from faces, fov 40-52, and tilt up 22° or less.
    - The 41-99 s window never uses the N-inside lens (-1.2,1.15,-2.2), because Joseph sits at JL right beside it.
  - **New marks (not in the existing set): GI (-2.55,1.2) and the walk points above.** They do not move existing set pieces, but tell the landscape builder about them.
  - **Places that must be dressed with depth:**
    - The shelter interior behind shots 6-12 and 31-41: back wall at x -4.2 with cloth, niches and lamps.
    - The camp backgrounds: the windbreak behind 16-18, the ridge behind 19-20, the valley and hamlet behind 15 and 25, the town behind 1, 3, 4, 18 and 27.
  
  ## (d) Mouths and faces: what is wrong in the code and the concrete change
  1. **The mouth hangs half open between words.** `mouthTrackVoice` (Nick12Mouth) returns `viseme_aa:0.6L, jaw:0.34L` for any t inside a line span, even between words. `DATA.env60` comes from the full mix (no vocal stem), so piano and pads keep L at about 0.2-0.5. The mouth stays half open through every breath (14.84-15.92, 20.9-21.44, 109.22-110.22, 115.38-116.38, 132.14-132.56, 138.32-138.74). Because shapeW is only 0.12, syllables barely change the shape, so it reads as a frozen open mouth.
     - Change, in `Silent66Face.buildMouth` (wrapping the call; the shared Nick12Mouth stays untouched):
       - Return `null` unless t is in [w.start-0.06, w.end+0.04] of a word.
       - Inside a word, multiply jaw and aa by `0.45+0.55*sin(PI*u)` per syllable (u = position inside that syllable).
       - Scale by 1.35, capped at jaw 0.42 and aa 0.75.
     - Then run `tools/checks/check-lipsync.js` on all 18 lines (FACE-02: 85% or more of the amplitude).
  2. **The smile flattens the mouth into a slit.** `sm = min(0.88, …)*(1-0.25*talk)` lets radiant, proud and singJoy (SM 0.55-0.80) pull the lips wide while she sings. At preview size the mouth becomes a slit.
     - Change: for Glory, when `talk>0.05`, use `sm=min(sm,0.32)`, `mouthGrin=0`, and `cheekSquint` at 0.30 or less.
  3. **Her head tilts away from the lens while she sings.** Expression pitch and roll reach awe -12°, reverent +12°, curious roll 11° and sleepy 12°. `sway()` in Silent66Gaze adds 3.2° of roll at 1/3 Hz over 12.3-18, 36.1-45.4 and 106.7-113, which reads as a metronome. Together they tip the chin away and hide the mouth.
     - Change: on sung lines, cap |pitch| at 6° and |roll| at 5°. Set sway to 1.2°, and only on words that last 1.2 s or longer.
  4. **Glory's gaze table looks away.**
     - Change: rebuild her rows from 12.32 to 142.5 with `'camera'` as the default. Keep only these off-lens looks, each 1.0 s or less with head share 0.4:
       - 16.4 mary, 27.2 mary, 28.84 baby, 31.8 baby
       - 39.18 baby (seated, then back to the lens), 52.94 grandpa
       - 66.82 sky = V(12.0,7.0,-19.0), which is up and toward lens 19
       - 71.24 hostB, 77.58 shelter (the lens is that way)
       - 114.3 baby, 117.26 baby, 123.0 baby, 126.32 dawn, 132.56 ama
     - For t 63-69.2, set the 'sky' target for the others to V(13.9,7.5,-19.3), above Glory, so their faces turn toward lenses 17 and 19.
  5. **Listeners' mouths look like singing.** mouthWow from 'awe' is about 0.27 on Ama and Teo.
     - Change: cap it at 0.15 during sung lines, with no gasp longer than 0.8 s.
  6. **The line 10-11 word times in the data may not match the audio.** silent66-data.json invents a second "Christ the Saviour is born" (82.3-86.04, p 0.9), but words.json has one held "is" from 78.34 to 85.32.
     - Change: measure 81-86 with check-lipsync. If there are no syllable onsets, use the words.json times (one held vowel) so the mouth sings nothing the voice lacks (STORY-03).
  7. **New measured check:** Glory's head is 8% of frame height or more on every sung frame, and her facing angle is 60° or less on 85% or more of them.
  
  ## Checks, risks, budget
  - **Checks, all numeric (rule 0c):**
    - Facing angle and head-size log per sung second (Glory) and per head per shot (no head over 100° in frame).
    - Occlusion rays from the lens to every face, with all people and animals counted as occluders (CAM-04).
    - Walk speed 0.6 m/s or less, turns 95°/s or less.
    - Palm gap 1.5 cm or less for link, shoulder and fleece.
    - Lipsync on 18 lines; R/B ratio 0.85-1.3.
    - Visibility switches only off-frame (Glory 99-102, ellipsis cuts at 51.54, 89.0 and 102.0).
  - **Risks:**
    - Shot 15: the star sits at the frame corner. If the margin is under 2°, drop the star from that shot (it is fully in shot 25).
    - Shots 18 and 37: Glory's face angle is 54-62°. If measured above 60°, rotate her body heading by 10°.
    - Lenses 4 and 6 are near the basket and the awning pole: keep 0.6 m clearance and move the lens 0.4 m or less if needed.
  - **Budget, about 2 h:** Lab tracks 30 min, 8 hand helpers 30 min, gaze and face 25 min, direction.mjs table 15 min, checks 20 min.
  - **Assets:** none; 0 Meshy credits.
  - **Movement:** every action reuses an existing catalogue id or skill. The only new parts are the 8 easy palm-goal helpers and the retimed windows above; no hard new movement.
  
  **Learning rules applied:**
  - STORY-03: singer map; one voice, one mouth.
  - STORY-04: every shot has an action and every pet has a beat.
  - CAM-03 and CAM-04: faces to the lens, all bodies count as occluders, no backs.
  - SCENE-01: walk-in and walk-out entrances, ellipsis only at cuts.
  - SCENE-08: the named thing is in frame on its word with the singer's look (mother, child, heaven, hosts, the shelter for Saviour, light, face, dawn).
  - FACE-01 and FACE-02: mouth gate and amplitude, head-size gate.
  - MOVE-02 and MOVE-05: pace caps; adults only walk, look, sit, nod and use palms.
  - From docs/learnings/scenes.md:
    - Ep 64 camera angles: 2.8 m or more, fov 44-60, 22° or less up. Kept, except fov 40 on shot 15, a 6 m wide, so Glory stays above 8% of frame height.
    - Ep 64 v3: a close shot every 6 s in seated scenes.
    - Ep 64 v5: angle variety, a shot of "the sight", every supporting character has a job.
    - Ep 57 v2: walkers side by side with the lens in front.
    - Ep 62 d5: the lens in front of the giver for the fleece.
    - Ep 58 v1: choose the lens for the singer's face.
    - Ep 65 v1: no backs, an action in every shot.
  
  Files read (none changed):
  - C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\projects\ep66-silent-night\RCA-PREVIEW-V1.md
  - C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\projects\ep66-silent-night\REWORK-CHECKLIST.md
  - C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\projects\ep66-silent-night\BUILD-CONTRACT.md
  - C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\projects\ep66-silent-night\PLAN.md
  - C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\projects\ep66-silent-night\direction.mjs
  - C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\client\src\engine\Silent66Lab.js
  - C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\client\src\engine\Silent66Face.js
  - C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\client\src\engine\Silent66Hands.js
  - C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\client\src\engine\Silent66Gaze.js
  - C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\client\src\engine\Silent66Animals.js
  - C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\client\src\engine\Silent66.js
  - C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\client\src\engine\silent66-data.json
