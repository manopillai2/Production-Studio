# Ep 65 "O Holy Night" v2: corrections plan, lullaby mode (Creative Director, model claude-opus-5-5)

## 1. Completed work

I read the handoff, the user's feedback with its 22-item register, PLAN.md (the v1 locked concept), the PREVIEW-V1-REPORT, the word times in music/timing-lines.json, every v1 camera in v1-freeze/shots.json, CAST.md, motion/MOTION-NOTES.md (Lab pass and fail results), MOTION-WORKFLOW, MOTION-CATALOGUE, PRODUCTION-CAPABILITIES, and the learnings below. I scored five concepts, chose one, and wrote:
- a time map for every range of 0-310 s;
- the set map with coordinates;
- the animal stations;
- the new designs for Mary, Joseph, the baby and the cradle;
- the loose-hay set;
- a 66-shot table that keeps v1 shots 24-25 exactly;
- the Movement table;
- the asset list (Meshy: 0 calls, 0 credits);
- risks, a cut order and checks;
- an answer for every register item 1-22.

No files were edited, no credits spent, nothing rendered.

**Two instruction conflicts, and how I resolved them:**
- **Shot list.** The handoff says to give the concept only, with no shot list. Your task asks for a shot table, so I wrote both. Parallel passes may refine lens numbers; this plan wins on staging.
- **Rework type.** The handoff says "complete new work". PLAN.md shows the film was Opus-directed, and PROC-06 says such a rework gets corrections only. So this is a corrections pass that keeps the song, the story spine (star, path, cave, kings, Tobi's kindness), Mama, Mira, Kai, Tobi, the kings, Pip and Pita. It rebuilds 0-102 s, the cave family, the cradle and the hay, as the user ordered.

### Root causes found from the v1 data (code and cameras, not pictures)
- **Donkey hiding faces (item 2).** Pita's station was (-5.9, 0, 2.0), from v1-freeze/Holy65Set.js and Holy65Animals.js. The v1 lenses of shots 2, 5, 7 and 13 sat at (-5.53, 2.54), (-6.02, 2.92), (-5.92, 2.43) and (-5.41, 2.76), all looking at Mama's seat near (-4.1, -0.1). That put the donkey's 1.15 m body 0.5-0.9 m in front of the lens, on the line to the faces.
- **"Three people standing, bent" (items 3, 5, 6).** v1 kept Mama seated from 0 to 57 s on saddle bags whose top was her measured knee height of 0.264 m. On these short-legged rigs that reads as a crouch. Kai stood in a 14° `h65-lean-contact` lean against her knee. Every camp lens (shots 1-22) aimed at the same point, about (-4.1, 0.8, 0), so nothing changed place for 102 s.
- **Mama's hand at 1:23 (item 7).** Shot 19 (79.7-87.2 s) used the kneeling side-embrace "shoulder fallback" (`K.sideEmbrace` onShoulders). The Lab measured the palms 11.6 cm short of the backs, so the wrists bent back to reach.
- **Back-side cameras (items 13, 21).** v1 shots 41, 42 and 64 had lenses at x 5.5-7.1, z -4.1 to -6.3. That is east of and behind the kings and the cow, looking west at the backs of the crib group.
- **Crib clipping (items 11, 18, 20).** MOTION-NOTES decision 3: the crib slots were 0.65-0.72 m from the step bale, but a child can reach only 0.21-0.26 m. Children leaned and stepped into the hay crib and the baby. The 14 cm step failed the children's legs.
- **Hugs (items 15, 22).** The v1 report already listed head overlap of 2.1 cm at 208.8 s and 3.9 cm at 292.6 s. At 211 s the children's walk out crossed Mama's mark.

## 2. Recommendations and results: the plan

### 2.1 Concepts considered
Scores are 1-5 for story, learning, emotion, beauty, feasibility and cost (5 = cheapest).

| # | Concept | St | Le | Em | Be | Fe | Co | Sum | Verdict |
|---|---|---|---|---|---|---|---|---|---|
| A | v1 "Star Hill" with fixes only (camp stays, better cameras) | 3 | 4 | 3 | 4 | 5 | 5 | 24 | Rejected. The user's core complaint is the static camp, and better cameras do not cure it |
| B | **"The Goodnight Walk"** (chosen): a farm family's bedtime walk saying goodnight to the sheep and the lamb, under a lullaby sky, turns into following the star to the cave. Walking and showing to camera from frame 1, liked shots 24-25 kept, a new holy family, a rocking cradle, the baby falls asleep at the end | 5 | 5 | 5 | 5 | 4 | 4 | **28** | **Chosen** |
| C | Mary's lullaby in the cave (Mary sings, visitors arrive) | 3 | 3 | 4 | 4 | 4 | 3 | 21 | Static again; duplicates ep66 and ep61; the singer is Mama, not Mary (STORY-03) |
| D | Shepherd children's night watch (the flock, then the angels, then the cave) | 4 | 4 | 4 | 4 | 3 | 2 | 21 | Needs a new shepherd cast and flock walks. Its "goodnight to animals" beats are merged into B |
| E (own) | "Firefly lantern": one firefly leads the family from the farm to the baby and settles as the star | 4 | 3 | 4 | 5 | 3 | 4 | 23 | Abstract over 5 minutes. The hero firefly is kept inside B (Mama's palm, 15.9-23 s) |

**Why B wins:**
- It answers items 3 and 5 by construction: from 0 to 64.9 s the cast walks, stops, shows and walks again.
- It is a true lullaby: bedtime, sleepy animals, soft mist, fireflies, a rocking cradle, everyone settling.
- It flows into the liked shots 24-25 without a seam: the walk arrives at v1's walk start (-3.9, 0, 0.3) at 102.6 s at cruise.
- The cave story keeps its spine but loses every climb, crib reach and hug that clipped.

**Challenge to B, answered:**
1. *A lullaby can drift into static.* Rule: a new visible body action or camera place at least every 4 s from 0 to 64.9 s and at least every 6 s after. Something changes in every shot below.
2. *Walking plus three kids plus a donkey means occlusion.* Walking lanes are fixed. Pita always trails or parks on the side away from that stretch's lenses, with a numeric check per lens (section 2.6).
3. *The new baby rig is a risk.* There is a fallback (Movement table), but the user asked for a new baby, so it is planned as must-build.

### 2.2 Lullaby mode (visual rules for the whole film)
- **Palette:** navy and periwinkle night, silver star key, near-white light (R/B 0.85-1.3). Warmth only on small objects: the lantern on Pita, the cave lamps, fireflies, the farmhouse window.
- **Motion:** slow drifting cameras (dolly or pan at 0.05-0.15 m/s, with ease), cuts on phrase ends, no snap moves. Everyone gets sleepier through the film: yawns in gaps, slower blinks after 284 s.
- **Air:**
  - Outside: a low ground mist layer 0-0.45 m over the lane and valley, made of soft noise-animated sprites, opacity 0.25 or less. Never above 0.45 m within 2 m of a lens, so it never crosses a face.
  - Inside: a very light FogExp2 and one EngineHq shaft from the star through the cave mouth (opt-in).
- **Fireflies:** 12-20 warm points at 0.3-1.2 m along the lane verges. One hero firefly has a scripted path.
- **Ending:** the baby yawns and falls asleep, the cradle rocks slower, the children sit and nod off, then a slow pull-out to the star.

### 2.3 Act split (natural section boundaries)

| Act | Time | Place |
|---|---|---|
| 1 "Goodnight Walk" | 0-64.88 | the lane: farmhouse, sheepfold S1, well S2 |
| 2 "Goodnight, Lamb" | 64.88-102.6 | hay corner S3 |
| 3 "Led by the Light" | 102.6-163.46 | v1 path (24-25 kept), threshold, cave, kings |
| 4 "Behold" | 163.46-209.0 | the cradle |
| 5 "Love and Lullaby" | 209.0-310 | 5a outside with Tobi, 209-245.5; 5b cradle, glory, sleep, 245.5-310 |

### 2.4 Story and arcs (short)
Mama (the only singer), Mira and Kai are a farm family on the hill above Bethlehem. Pip is their puppy. Pita, their donkey, carries the lantern. Their bedtime ritual is a walk to say goodnight to the sheep and the lamb. On "Till He appeared" the star blazes. The flowers bloom, the path glows and they follow it to the cave. There Mary rocks the baby in the cradle Joseph made. The kings and little Tobi arrive. The baby notices Kai, and Mira brings him close. Kai shares his flower and the baby touches its petals. Mira brings lonely Tobi in and Kai shares the cradle side with him. Glory light fills the cave. Then everyone settles, and the baby falls asleep to Mama's last notes.

**Arcs:**
- Mama: gentle bedtime guide → wonder → reverent → joyful guide → welcoming → tender lullaby.
- Mira (bold big sister): proud star-maker → wonder → leader → helps Kai → brings Tobi in → sleepy and content.
- Kai (sleepy toddler, copies one beat late): sleepy → amazed → copy-kneel → flower finder → seen by the baby → giver → asleep against the bench.
- Tobi: lonely and tired → noticed → freed → welcomed → joy.
- Baby: awake and curious → notices Kai → touches the flower → reaches to Tobi → waves in the glory → yawns → sleeps.
- Mary: calm rocker → welcomes each visitor → beckons Kai → lullaby rocking.
- Joseph (quiet carpenter who built the cradle): welcomes at the mouth → lays the sheepskin for the children → stands beside Mary.

### 2.5 Set map
Units are metres. y is up, +x east, +z south (the main lens side). Heading 0 faces +z, 90 faces +x.

**New lane (Acts 1-2)**
- **Shelf:** extend the flat shelf west to x -20.
- **Lane:** packed earth 1.6 m wide with grass verges. Centreline (-15.0, 1.0) → (-7.0, 0.85) → (-5.45, 0.55) → (-3.9, 0.3), where it joins v1's flagstone path.
- **Remove all camp props:** tent TN, rug RG_C, saddle-bag seat MSe, bundles and jar BJ. The family now lives on the farm.

| Id | Item | Position | Size / notes |
|---|---|---|---|
| FH | Farmhouse (ep63 textured-house method), lit window, door | (-17.0, 0, -1.5), h 60 | 4 × 3.5 m, starts out of frame |
| S1 | Sheepfold: dry-stone pen, wall 0.50 m high (lower than every child's eye), gate gap at x -10.6 with a leaning wattle hurdle | x -12.2..-9.0, z -3.2..-0.4 | three ep63 sheep lie inside, breathing, at (-11.8, -1.5) h 30, (-11.3, -2.7) h -40, (-9.6, -1.1) h 120 |
| Lb1 | Awake lamb peeking over the wall | (-9.7, 0, -0.65), h 180 | east of the family line, never between a lens and a face |
| WL | Well with a stone rim (0.6 high) under the fig FG2 | well (-7.9, 0, -0.6), fig (-8.6, 0, -1.4) | fig 3 m, crown above every face line |
| AL | Almond in blossom (existing) | (-7.6, 0, 1.6) | walkers pass at 0.7 m or more |
| S3 | Hay corner: a loose hay drift (strand cards, irregular, 0.35 m high, about 1.6 × 1.0) | centre (-4.4, 0, 1.75) | the lamb Lb2 sleeps in a nest carved into it |
| Lb2 | Sleeping lamb (ep61 lamb) | (-4.4, 0, 1.6), h 90 | side profile to the south lens |
| TF | Kai's tall star-flower, bud until 92.94 | (-4.95, 0, 1.2) | stem 0.42 m, head 0.08 m |
| SF | Bloom-wave flowers along the lane's south verge | x -6.5..0, z 1.2..1.6 | 0.2 m tall or less (no face occlusion) |

**Lane marks** (walk speeds checked: toddler 0.35 m/s or less, adults 0.6 m/s or less)

| Time | Mama | Kai (hand in hand, 0.57 m south of Mama) | Mira | Pip | Pita |
|---|---|---|---|---|---|
| 0.0 (walking) | (-14.3, 1.0) h 90 | (-14.3, 1.57) | (-13.1, 0.8) | (-12.3, 1.2) | (-16.3, 0.85) |
| 11.5-28.4 stop at S1 | (-10.8, 0.85) h 170 | (-10.75, 1.4) h 175 | (-10.1, 0.55) h 190 | (-9.9, 0.1), sniffing at Lb1 | (-12.9, 0.9) h 90, stopped, out of the S1 lenses |
| 28.4-40.5 walk (4.3 m / 12.1 s = 0.35) | → (-6.9, 0.95) | → (-6.5, 1.45) | → (-6.2, 0.6) | ahead | → (-9.0, 0.5), grazes |
| 40.5-59.4 stop at S2 | (-6.9, 0.95) | (-6.5, 1.45) | (-6.2, 0.6) | (-5.6, 1.0) | (-9.0, 0.5) h 60 |
| 59.4-64.8 walk (Kai 1.7 m / 5.4 s = 0.31) | → (-5.55, 0.5) h 15, kneel mark | → (-4.95, 0.75) h 10 | → (-4.35, 0.6) h -5 | → (-3.8, 1.4), lies by the lamb | → (-7.1, -0.4) h 60, grazes upstage |
| 98.0-102.6 walk | joins Kai about 100.0, → (-3.9, 0.3) | (-4.95, 0.95) → (-3.9, 0.87) (0.23) | → (-3.2, 0.3) by 103.0 | trots ahead | → (-6.0, 1.0), joins v1 route at (-2.6, 1.5) by 110 |

From 102.6 s: the v1 walk segments, path glow and v1 shot 24-25 cameras are kept unchanged (copy the 102.6 state from v1-freeze). Pita's only change is that she enters from the lane, not the camp.

**Grotto shell** (kept: "the cave is good")
- Lip z -3.0, x 0-6.6; interior back wall z -7.0; lamps L1 and L2, hangings and drapes as in v1.
- **Every bale is removed:** crib KB, step SB, Mary's bale MS, gift bench GB, and the cow's bale bed.

**New props**

| Id | Item | Centre (x, y, z), heading | Size / notes |
|---|---|---|---|
| CR | **Lullaby cradle** (Joseph made it): oval woven-willow basket on two curved olive-wood rockers running along z (rocks side to side, ±5°), on a flat board; half-hood of willow only on the north-west quarter of the head end (behind the head as seen from south lenses); lining of cream linen with a dusty-rose hem; small sheepskin and a knitted pillow sloped 18° at the head; folded blanket at the foot; foot ledge for gifts | (3.3, 0, -5.0), long axis x (2.8..3.8 = 1.0 m), z -5.28..-4.72 | rim top 0.48; foot ledge at x 3.8, 0.42 high, 0.10 deep |
| Baby | Lies head west | head (2.95, 0.40, -5.0) | face rolled 30° toward +z, lifted by the pillow so a lens at 0.75-0.95 m sees the face over the rim |
| MSt | Mary's low three-legged stool with a sheepskin, top = new Mary's measured knee height | (3.3, 0, -5.85), h 0 | her right palm reaches the north rim at about (3.45, 0.48, -5.28); measure the reach |
| J | Joseph's standing mark | (2.15, 0, -5.75), h 30 | |
| TB | Joseph's tool bench (plank on two stones) with a mallet, a small plane and pale wood shavings (the cradle story) | (1.0, 0, -6.6) | against the west wall |
| WB | Mama's low bench for the ending, top = Mama's knee height 0.264 | (1.45, 0, -4.25), h 70 | plank 0.9 × 0.3 on two stone feet |
| SK | Folded sheepskin (Joseph carries it 145.6-150.5), laid flat | rug at (2.2, 0, -3.75) | 1.2 × 0.8 |
| GBn | Gift bench: low wooden plank with a woven cloth (no hay) | (4.35, 0, -4.85) | 0.28 high, 1.0 along z; slots move with the K marks |
| MT | Cow's wooden manger trough on legs, loose hay spilling | (5.6, 0, -6.6) | |
| Cow | Lying in loose hay | (6.1, 0, -6.2), h -100 | head about 1.9 m from the cradle and 0.6 m or more from every person, all film |
| H1 | West-wall loose hay drift | x 0.5..1.6, z -6.8..-5.8 | 0.55 high |
| H2 | Cow-bay drift | x 5.4..6.6, z -6.9..-5.6 | |
| Floor hay | Low-density loose strands lying flat (ep61 rule: never spiky) | ~60 % of the floor | clear flat disks r 0.25 at every foot mark and under the rockers |
| Other | Water jar, basket of figs on TB, two hanging lanterns on pegs (L1, L2 kept), a clay star lamp in a niche | | |

**People marks inside** (centres 0.52 m or more apart; every torso 0.30 m or more from the cradle rim; nobody east of x 5.4 or north of z -6.2 except the cow)

| Who | Mark | Notes |
|---|---|---|
| Mama | WM (1.5, 0, -4.6) h 65 | |
| Mira | MC (2.15, 0, -4.15) h 40 | |
| Kai | KW (2.55, 0, -3.75) h 20 | → KC (2.75, 0, -4.42) h 25 at the head corner, 0.30 m from the rim |
| Tobi | TC (3.85, 0, -4.42) h -25, south-east corner (from 246 s) | |
| Kings (kneel) | Balthazar (5.0, -5.15) h -80, Caspar (5.1, -4.55) h -70, Melchior (5.15, -3.95) h -60 | 0.6 m east of GBn. MOTION-NOTES item 5: gift reach 0.88 m with lean; re-measure |
| Ending seats | Mama on WB; Kai sits on SK at (1.95, 0, -3.85); Mira at (1.55, 0, -3.55); Tobi at (4.0, 0, -3.8) | the baby sight corridor x 2.55..3.65 in front of the cradle stays empty |

**Terrace (Act 5a):** TR, BN, DW, the V3 stops and the camel marks as in v1 (PLAN 2.9), with Act 5a's new exit lanes (section 2.9).

**Rough map** (north at the top)
```
z -7   [back wall: hangings  L1 ...... L2]     TB(1.0)            MT(5.6)
z -6   J Joseph(2.15)  MSt Mary(3.3)                     COW(6.1,-6.2)
z -5   H1  [CR cradle 2.8-3.8, head W]  GBn(4.35)   K_Ba(5.0) K_Ca(5.1)
z -4.4 WM Mama(1.5) MC Mira(2.15) KC(2.75)   TC Tobi(3.85)   K_Me(5.15,-3.95)
z -3.8 WB(1.45,-4.25)  SK sheepskin(2.2,-3.75)   [baby corridor x 2.55-3.65 kept clear]
z -3.0 ====lip x0 ..................... 6.6====
z -2.4 DW Pita(-1.3)  TR Tobi(-0.25)  TH marks(1-2.2)            camels (7.6-10.1) -->
z  0.3  path(-3.9,0.3)~~~> v1 glowing path to TH (shots S25-S26 kept)
z  0.6..1.6 S3: Mama(-5.55) Kai(-4.95) Mira(-4.35); lamb(-4.4,1.6); TF(-4.95,1.2)
z  1.0 LANE  FH(-17) ... S1 fold(-12.2..-9.0, north) ... S2 well(-7.9,-0.6) ... S3 ...
         x -17   -13    -10    -7    -5    -3    -1    1    3    5    7
```

### 2.6 Animal stations (no animal ever covers a face)
These rules apply to every animal frame:
- **(a)** No animal's bounding box comes within 0.2 m of the line from any lens to any visible person's eyes.
- **(b)** No lens within 3.0 m of Pita or 2.0 m of Pip, the lamb or a sheep, unless that animal is the subject.
- **(c)** Pita trails 2.0 m behind Mama while walking. When stopped, she parks on the side away from that stretch's lenses. Inside the cave act she is outside at DW.

Measure (a) and (b) with check-vis, with the animals as occluders, on every shot.

| Animal | Where | In shots | Job in each shot |
|---|---|---|---|
| Pita (donkey) | trails on the lane; S1 at (-12.9, 0.9) out of the S1 lenses; S2 grazing at (-9.0, 0.5) as the left-third background; S3 grazing upstage at (-7.1, -0.4); 104-124 the v1 route to DW (-1.3, -2.4); camels east at CA | S01, S09-S10 (walk, side profile, behind), S13 (background), S23, S25-S26, S53 (receives the bundle), S66 (outside, through the mouth) | carries the lantern; ears droop at "pining" (38 s); ears perk on "appeared" (41.4); yawns in the 28.2-31.3 gap; turns her head to the bundle at 230 s; dozes at the end |
| Pip (puppy, item 4) | always on the lens-free side, 0.6 m or more from children | see job column | trots ahead and looks back (S01); wags at Kai (S03); sniffs the lamb at the wall (S06); ears up at the star (S11); play-bow hop on "thrill" (S13); trots ahead (S16, S25); lies down nose to the lamb, 1 cm or more apart (S21); greets Tobi (S31); nuzzles Tobi's hand (S52); wags (S61); curls up at the mouth outside, chin on paws, out of the hero frame (S64) |
| Sheep ×3 and lamb Lb1 | inside the fold | S04-S08 | breathe, one lifts its head; Lb1 peeks and bleats silently at Kai (S06) |
| Lamb Lb2 | S3 hay nest | S17-S23 | sleeps, lifts its head on "angel" (76.5), flicks an ear, yawns (S21), settles |
| Cow | (6.1, -6.2), lying | inside wides only | chews, slow head lift and lower, bows its head at 187.6 |
| Camels | CA marks, east | S31, S33 | as v1 |

### 2.7 New character designs (local Blender; no paid generation)
- **Pipeline:** the ep65 `chars/` pipeline (make65.py specs + outfit65.py + cloth57 lofts + face65 + v2lib hands).
- **New files:** `mary65b.json`, `joseph65b.json` and outfit functions `outfit_mary_b`, `outfit_joseph_b`. The old mary65 and joseph65 GLBs stay for v1 (PROC-04).
- **Rig:** the same 26 MotionCast bones, finger bones, Palm sockets and morph keys as CAST.md, plus `rig` rows (CAST-05).
- **Rules:** CAST-06, 07, 08 and 09 apply. Each must differ from Mama (teal, coral, headwrap), from the ep56 v6 Mary and Joseph, and from ep66.

**Mary (new): young mother**
- Height 1.57, headRatio 0.265, build 0.84, soft round-oval face (headWide 1.04, cheekK 1.15).
- Skin warm light-olive #C99572. Iris soft hazel-green #6B7A3A, big and round (irisK 1.1). Soft arched dark-brown brows. No lashes, rest smile 0.10.
- Hair dark brown with soft waves at the forehead, and **one long loose braid over her left shoulder**, in front of the veil (a 3-bone spring chain with its own material, per the ep66 lesson).
- Costume:
  - loosely draped **oatmeal-cream linen veil** (one loft, never-level hem; no tight band);
  - **deep midnight-blue wool mantle** #2E3F6E, open at the front, with a cream border painted with tiny eight-point stars;
  - **pale-sand dress** #E9DFC8 with a **dusty-rose sash** #C98E8C;
  - wrist-length sleeves with softened hems (no rings); soft sandals.
- Habits: a slow mother's blink then a smile; her palm on the cradle rim.
- Mouth closed all film (no viseme drive).

**Joseph (new): carpenter father**
- Height 1.78, broad, sturdy.
- Warm medium-brown skin #A9714C. Amber-brown iris. Soft level brows.
- Short dark curly hair with a **rolled cream-and-indigo striped headband**. A **short rounded soft beard**: a smooth shell with no stubble texture, kept friendly per CAST-08.
- Costume:
  - knee-length natural-linen tunic #D9CBAE with sleeves rolled to the forearm (forearms show);
  - **rust-terracotta sleeveless wool over-coat** #A4553A with an olive-and-cream woven hem band;
  - leather belt with a small carpenter's pouch (a mallet handle peeks out); brown sandals.
- No staff, so his hands are free.
- Habits: a protective nod; his palm on the cradle hood post.
- Posture spec: trunk pitch 4° or less, shoulders level.

**Baby (new, `baby65b.py`, Blender, skinned rather than a node rig)**
- Why a new baby: the v1 node rig with lid shells and rigid parts reads as "artificial".
- Proportions: looks about 3 months old (more expressive than a newborn). Length 0.56, head diameter 0.14 (about 0.27 of his length). Round face, chubby cheeks, button nose.
- Eyes: **big round dark-brown eyes** with two glints, and **eyelid morphs** (`eyeBlinkL/R`, `sleepyHalf`, happy lower-lid arc).
- Mouth morphs: `smile`, `openSmile`, `coo`, `yawn`, `pout`, `suck`. Tiny brow raise.
- Hair: a soft dark-brown curl tuft.
- Clothes: a cream knitted long-sleeve gown, with a soft white-gold woven blanket (rose border) wrapped to the chest. **Both arms are free**: shoulder, elbow and wrist bones and five fingers with 2-bone curls. Legs under the blanket with a `Kick` bone.
- Breathing: a chest morph at 34/min with slow wander, a skewed inhale and occasional sighs (ep61 lesson).
- Actions: blink (every 3-6 s awake, slower when sleepy), one-hand wave, two-hand wave, reach up, open and close the fist, touch petals (0.5 cm or less), coo, smile, yawn, kick, head roll ±25°, fall asleep.
- Rule: rest it in the pillow nest of the cradle, measured face by face, with the hay and pillow carved (ep61 nestHay rule).

### 2.8 Time map 0-310 s and shot table (v2)
- "Share" = the character turns their face to the lens, gaze 10° or less, for 1 s or more, with a visible reaction or object.
- Lens values are from (x, y, z) → look (x, y, z), then fov.
- "v1 n" means v1's shot n is kept or replaced.

**Act 1 "Goodnight Walk" (lane)**

| S | Time | Lens | Action (one per shot, on the word) | Share / purpose |
|---|---|---|---|---|
| 01 | 0-4.0 | (-10.6, 0.9, 2.4) → (-13.6, 0.85, 1.0), fov 50, dolly back 0.1 m/s | The whole cast walks toward the lens out of the farmhouse lane; Pita's lantern sways; Pip trots ahead | Mira looks at the lens and waves (2.0). Cast in frame by 1 s |
| 02 | 4.0-8.0 | tracking 2.5 m ahead of Mira, (x_Mira+2.5, 0.8, 1.9) | Mira walks, lifts her straw star with both hands toward the lens | close: "look what I made" |
| 03 | 8.0-11.5 | low side track, (x, 0.6, 3.2) | Kai yawns (face only) walking hand in hand; Mama smiles down; Pip looks back and wags | Kai's yawn, then he blinks at the lens |
| 04 | 11.5-15.9 | in the fold: (-10.3, 0.85, -2.6) → (-10.5, 0.9, 0.9), fov 48 | they stop at the wall; on "O holy night" (12.0) Mama turns from the sheep to the lens, singing | Mama's face |
| 05 | 15.9-20.3 | east low face plus sky: (-8.1, 0.55, 1.7) → (-10.8, 1.3, 0.6), fov 54 | "stars" 15.9: the stars twinkle up; a firefly rises from the grass and settles on Mama's open palm (h65-openpalm-mama) at 17.9 | Kai's "o" (gap-sized, no sung mouth) |
| 05i | 18.0-20.3 (insert inside S05, or a separate cut) | (-10.6, 1.2, 1.9) → palm, fov 30 | close-up of the glowing firefly on Mama's palm | the user's "Mama shows something, then a close-up" |
| 06 | 20.3-24.06 | north fold lens, variant (-9.6, 0.8, -2.4), fov 50 | the firefly lifts off; Mira points up after it; Lb1 peeks over the wall and Kai waves at it | Kai giggles to the lens |
| 07 | 24.06-28.2 | close on Mama, (-10.2, 1.3, -1.6) → (-10.8, 1.38, 0.85), fov 34 | "dear Saviour's birth": hand on heart, she looks to the lens, then east to the faint cave glow | Mama |
| 08 | 28.2-31.34 (gap) | east, (-8.0, 0.8, 2.0) | Mira waves goodnight to the sheep, they set off; Pita yawns | Mira |
| 09 | 31.34-36.0 | south side track, (x, 0.85, 3.6), mist | "Long lay the world": walking; Kai lags, Mira comes back and takes his other hand | children chain |
| 10 | 36.0-40.5 | front, walking toward the lens, (-5.0, 0.9, 1.3) → (-7.5, 0.85, 1.0) | "pining": slow sleepy walk; Pita's ears droop; they reach the well | Kai's sleepy eyes |
| 11 | 40.5-43.5 | S2 face plus star: (-5.9, 0.6, 3.6) → (-6.6, 1.4, 0.9), fov 50 | "appeared" 41.44: **the star blazes**; all look up; Pip's ears go up | the star in frame on its word |
| 12 | 43.5-47.06 | (-5.6, 0.75, 2.6) → (-6.5, 0.7, 0.8), fov 44 | Mama crouches (h65-crouch-mama), her palm on Mira's shoulder; both look at the star | Mira turns and beams to the lens at 46 |
| 13 | 47.06-53.1 | wide south-east, (-4.6, 0.8, 3.4) | held "A": breathing only; "thrill" 49.5: Mira jumps, Kai claps, Pip play-bow hops | both children's joy |
| 14 | 53.1-57.66 | front low, (-5.2, 0.7, 2.2) | "rejoices": Mira twirls, Kai bounces, Mama laughs and claps once | Kai to the lens |
| 15 | 57.66-62.0 | (-7.4, 0.9, 3.2) → (-5.0, 1.6, -0.5), fov 54 | "breaks" 58.78: Mama points east; the valley glow (R3); they turn and start walking at 59.4 | Mama's point plus the glow |
| 16 | 62.0-64.88 | front track, (-3.4, 0.8, 1.2) | "glorious morn": walking into the light; arrive at S3 | faces lit |

**Act 2 "Goodnight, Lamb" (S3)**

| S | Time | Lens | Action | Share / purpose |
|---|---|---|---|---|
| 17 | 64.88-69.42 | south, (-4.9, 0.8, 4.0) → (-4.95, 0.7, 0.8), fov 48 | "Fall": Mama kneels on one knee (65.2-67.2); Mira kneels on both knees (66.9-68.6); full bodies, the lamb asleep in front | – |
| 18 | 69.42-72.48 | close, (-4.6, 0.6, 3.0) → Kai | "knees": Kai plops, then gets onto his knees | Mira giggles to the lens |
| 19 | 72.48-79.7 | low, looking up: (-4.95, 0.45, 3.6) → (-4.95, 1.6, 0.0), ribbons above | "angel voices": Mira cups her ear; Kai copies 0.5 s late; the lamb lifts its head | ribbons in frame on "angel" 76.46 |
| 20 | 79.7-87.2 (replaces v1 19, 1:23) | (-5.9, 0.75, 2.7) → (-5.0, 0.55, 1.2), fov 44 | "O night divine": Mama, kneeling, strokes the sleeping lamb's back (palm gap 1.5 cm or less, wrist neutral); Kai palms together and bows his head | Mama lifts her face to the lens and smiles at 84.7 |
| 21 | 87.2-92.94 | close on the lamb plus children, (-4.4, 0.5, 3.0), fov 36 | "Christ": the lamb yawns and settles; Pip curls beside it | Mira's tender look to the lens |
| 22 | 92.94-96.68 | (-5.4, 0.8, 3.0) → (-4.95, 0.5, 1.1), fov 46 | "born": the bloom wave reaches S3 at 94.0; Kai rises, steps 0.2 m, pinches the tall flower TF | Kai turns and shows it to the lens (95.8) |
| 23 | 96.68-102.08 | wide plus star, (-4.0, 0.7, 4.2) → (-4.9, 1.7, 0.4), fov 56 | "divine" top note: Mama and Mira rise; Mira holds the star high; Kai holds the flower up; Mama's hand on her heart; walk starts at 98.0 | radiant |
| 24 | 102.08-107.6 | v1 23 lens, (-1.467, 0.95, 3.296) → (-3.852, 0.951, 0.646), fov 52 | Mama takes Kai's hand (100) and they walk; Mira ahead | – |

**Act 3 "Led by the Light"**

| S | Time | Lens | Action | Share / purpose |
|---|---|---|---|---|
| 25 | 107.6-114.6 | **v1 24 KEPT exactly** | glowing path walk | liked |
| 26 | 114.6-120.86 | **v1 25 KEPT exactly** | "Led by the light" | liked |
| 27 | 120.86-124.36 | v1 26 lens (6.805, 0.9, -1.848) | arrival at TH; Joseph steps to the lip (2.6, 0, -3.2) and gives an open-palm welcome and a nod | Joseph |
| 28 | 124.36-126.3 | inside, south of the cradle: (3.1, 0.9, -2.8) → (3.2, 0.5, -5.0), fov 40 | "cradle": reveal. Mary rocks the cradle; the baby blinks and waves one hand | baby |
| 29 | 126.3-129.7 | (2.9, 1.0, -4.0) → (1.6, 1.1, -2.0), fov 46 (cradle behind the lens) | "we stand": Mama and Mira hands to hearts; Kai peeks, then steps beside Mama (not behind) | the family's faces |
| 30 | 129.7-134.68 | v1 28 | Kai tugs and points east (h65-point-kai) | – |
| 31 | 134.68-138.54 | v1 29 | "star": Mama looks up at the star | star in frame |
| 32 | 138.54-145.58 | v1 30 tracking | kings, camels, Tobi arrive; Mira smiles at Tobi; Pip greets Tobi | – |
| 33 | 145.58-152.4 | outside mouth, (3.3, 1.0, 0.4) → (3.0, 0.8, -4.6), fov 52 | the family walks in to WM, MC, KW (no step); Joseph carries the folded sheepskin from H1 and lays it at SK (147-150.5); kings to their K marks; Tobi sits on TR outside (the edge of frame through the mouth) | – |
| 34 | 152.4-155.36 | wide south, (3.3, 0.95, -0.2) → (3.3, 0.6, -5.0), fov 54 | "lowly manger": every face on the baby; kings kneel | everyone readable |
| 35 | 155.36-157.8 | (4.2, 0.9, -2.4) → (4.6, 0.5, -4.9), fov 44 | myrrh laid; Mary's thank-you nod | – |
| 36 | 157.8-161.7 | (3.9, 0.95, -2.2) → (4.4, 0.5, -4.6) | frankincense and gold; Tobi visible outside through the mouth (v1 34 idea) | – |
| 37 | 161.7-164.72 | (2.6, 0.85, -3.0) → (3.6, 0.45, -4.95), fov 40 | "friend": Mira, at the cradle foot, lays her straw star on the foot ledge (0.22 m reach); the baby smiles (R9) | Mira to the lens, proud |

**Act 4 "Behold"**

| S | Time | Lens | Action | Share / purpose |
|---|---|---|---|---|
| 38 | 164.72-168.0 (replaces v1 36 clip) | long lens, (3.7, 0.8, -2.6) → (2.9, 0.5, -4.8), fov 30 | "knows": the baby turns his head to Kai and reaches one hand up over the blanket; Kai (at KW, 0.7 m from the rim) gasps | Kai's wonder |
| 39 | 168.0-171.46 | (2.4, 1.2, -2.9) → (3.3, 1.0, -5.8), fov 40 | Mary follows the baby's look, smiles at Kai, beckons with an open palm | Mary's face, 3/4 to the lens |
| 40 | 171.46-177.72 | front, (2.3, 0.85, -2.4) → (2.6, 0.7, -4.3), fov 46 | "weakness": Mira takes Kai's hand and walks him 0.7 m to KC; Mama nods. Mira's kindness is now "I bring you", not a step | Mira proud |
| 41 | 177.72-180.66 (gap) | long lens on the baby's face, (2.9, 0.95, -2.95) → (2.95, 0.42, -4.98), fov 26 | the baby blinks twice and coos (gap) | baby close-up |
| 42 | 180.66-185.2 | (3.6, 0.8, -2.7) → (2.85, 0.55, -4.7), fov 36 (two-shot) | "Behold your King": Kai waves; the baby waves back and smiles | Kai turns to the lens and beams (183.5) |
| 43 | 185.2-187.58 (replaces v1 41 back side) | south-west, (1.7, 1.15, -2.6) → (2.8, 1.1, -5.8), fov 44 | Mary and Joseph smile at Kai; Joseph nods | faces of the holy family |
| 44 | 187.58-192.84 (replaces v1 42 back side) | wide south outside, (3.3, 1.0, -0.4) → (3.4, 0.8, -5.0), fov 56 | "lowly bend": everyone bows (family west, kings east, Mary and Joseph north); animals lower their heads | every face front or 3/4 |
| 45 | 192.84-196.46 (gap) | baby long lens | the baby kicks, opens and closes both fists, coos | baby |
| 46 | 196.46-201.48 | (3.5, 0.85, -2.8) → (2.85, 0.55, -4.6), fov 34 | "Behold": Kai shows the flower toward the baby (raised, outside the rim); the baby's eyes follow it | – |
| 47 | 201.48-205.6 | same axis, tighter, fov 28 | "before Him": Kai lowers the flower; only the stem and the flower cross the rim; the baby's fingers touch the petals (204.2) | Kai turns radiant to the lens (205) |
| 48 | 205.6-209.0 (replaces v1 46 hug) | (2.0, 0.85, -2.6) → (2.2, 0.7, -4.4) | Mama crouches beside Kai (h65-crouch-mama), palm on his shoulder; both smile at each other. No hug | warm |

**Act 5a "Love one another" (outside with Tobi)**

| S | Time | Lens | Action | Share / purpose |
|---|---|---|---|---|
| 49 | 209.0-211.12 | v1 47 lens | Mira notices Tobi alone outside | Mira's concern |
| 50 | 211.12-215.7 (replaces v1 48 clip) | outside, (0.6, 0.95, 0.7) → (1.8, 0.9, -3.2), fov 50 | "Truly": Mira and Kai walk out toward the lens on lane Lout (2.55, -3.75) → (1.9, -3.05) → (0.8, -2.35), 0.8 m or more from Mama; Mama stays at WM until 213.5, then follows 1.5 m behind | walkers face the lens |
| 51 | 215.7-219.8 | v1 49 | "love one another" | – |
| 52 | 219.8-224.98 | v1 50 lens | "love" 221.0: Mira offers her hand to Tobi; Kai waves; Mama stands upright at the lip (posture check) | Tobi's surprise |
| 53 | 224.98-228.22 | v1 51 | "peace": Pip nuzzles Tobi's hand; Tobi's first smile | Tobi smiles to the lens |
| 54 | 228.22-232.3 | v1 52 (east, Pita in profile beyond Tobi) | "Chains": Mama lifts the bundle onto Pita's saddle (h65-place-high-mama) | – |
| 55 | 232.3-237.08 | v1 53 | "brother": Tobi stands, lifts his arms lightly; Mira takes his hand (234.88); Kai and Tobi side hug (h65-hug-children, heads tipped apart) | Tobi's relief |
| 56 | 237.08-245.56 | v1 54 tracking | the three children walk in hand in hand; Mama 1.2 m behind; Melchior beckons | – |

**Act 5b "Glory and lullaby"**

| S | Time | Lens | Action | Share / purpose |
|---|---|---|---|---|
| 57 | 245.56-248.7 | (4.7, 0.85, -2.6) → (3.8, 0.7, -4.3), fov 46 | Kai leads Tobi to TC | – |
| 58 | 248.7-252.5 (replaces v1 56 clip) | long lens, (3.2, 0.8, -2.6) → (3.6, 0.55, -4.75), fov 30 | "joy": Tobi, standing at TC (no step), sees the baby; the baby reaches up with both hands | Tobi's shy joy to the lens |
| 59 | 252.5-256.0 | front wide inside, (3.0, 0.95, -1.9) | "raise we": Mama raises open palms; Mira and Kai hold hands and sway | – |
| 60 | 256.0-262.96 | outside wide, (3.3, 1.1, 0.8) → (3.3, 1.2, -4.8), fov 56 | "praise His holy name": the kings rise; Mary rocks; the first ribbons glow over the hill through the mouth | – |
| 61 | 262.96-269.72 | low south-east wide, (4.5, 0.75, -0.6) → (3.0, 0.8, -4.7), fov 56 | "Christ is the Lord": soft glory light fills the cave (gentle, no glare); the baby waves both hands | all faces lit |
| 62 | 269.72-272.58 (gap) | (2.6, 0.8, -2.5), fov 40 | the children giggle silently; the baby giggles (smile, no sound) | children to the lens |
| 63 | 272.58-277.12 (replaces v1 61-62 clip) | wide south, (3.3, 0.9, -1.4) | "praise His name": children cheer, arms up, staggered, 0.6 m or more apart, 0.35 m or more from the rim; Mama opens her arms; kings show palms at the chest | – |
| 64 | 277.12-284.0 | (2.2, 1.0, -1.8) → (2.6, 0.7, -4.6) | "power and glory": the village windows light (seen through the mouth on a 2 s insert, 279-281); the children sway; Joseph steps beside Mary | – |
| 65 | 284.0-291.04 | front, (2.6, 0.75, -1.9) → (2.3, 0.55, -4.0) | "evermore": lullaby wind-down. Mama sits on WB; Kai, Mira and Tobi sit down on the sheepskin and floor, clear of the baby corridor | Kai yawns (face) |
| 66a | 291.04-297.0 (replaces v1 64 back side) | south, (2.9, 0.8, -1.7) → (2.9, 0.6, -4.7), fov 50 | last words: Mama, seated and singing, strokes Kai's curls; Mira blinks sleepily; Mary rocks slower; the baby yawns (294) and his eyes close (294.5-297) | the whole lullaby tableau, every face visible |
| 66b | 297.0-310 (replaces v1 65 hug clip) | long-lens push-in on the sleeping baby 297-302, then a slow pull-back out through the mouth, rising to the star 302-310 | the cradle stops (298); the end card about 306.6 | rest |

Gaps (no singing mouth): 0-12.0, 28.18-31.34, 110.44-112.46, 177.72-180.66, 185.2-187.58, 192.84-196.46, 207.16-211.12, 244.26-245.56, 269.72-272.58, 295.36 on.

### 2.9 Singer map, interactions, camera rules
- **Singer:** Mama Nia only, every sung word 12.0-295.36. Envelope visemes at 85 % or more (FACE-02); in frame and readable in every sung shot. Everyone else's mouth is closed on words; coos and giggles only in gaps, mouth 0.15 or less.
- **Touches**, all with a palm gap of 1.5 cm or less (MOVE-16):

| Time | Touch |
|---|---|
| 0-11.5, 28.4-40.5 | Mama-Kai hand in hand |
| 31.3-40.5 | Mira-Kai hand in hand |
| 17.9-20.3 | Mama's palm with the firefly (a prop path, 0.5 cm above the palm) |
| 43.5-46 | Mama's palm on Mira's shoulder (crouched) |
| 79.7-86 | Mama's palm on the lamb's back, along its surface tangent, over a 15 cm arc in (ep61 rule) |
| 94.3-95.8 | Kai pinches the stem |
| 100-124 | Mama-Kai hand in hand (v1) |
| 147-150.5 | Joseph carries and places the sheepskin (rests on the floor, then release) |
| 155.8-161.7 | gifts placed on GBn |
| 161.8 | straw star on the foot ledge |
| 171.5-174 | Mira-Kai hand in hand |
| 204.2-205.2 | the baby's fingertips on the petals (0.5 cm or less) |
| 205.6-209 | Mama's palm on Kai's shoulder |
| 221-246 | Mira and Tobi hand in hand |
| 224.5-226 | Pip's nose to Tobi's fingers, 1 cm or more |
| 228.4-232.3 | the bundle onto the saddle |
| 234.9-236.5 | side hug (palms on the partner's upper arm) |
| 124-298 | Mary's palm on the rim while rocking (moving target) |
| 291-296 | Mama's palm on Kai's curls |

- **Camera rules:**
  - Every grotto lens is in the south half-plane (z greater than -4.0), within ±55° of the cradle's +z facing. No lens east of x 5.0 or west of x 0.5 inside.
  - No lens within 1.5 m of any prop in its view, within 3.0 m of Pita, or within 2.0 m of the small animals.
  - Close-ups use long lenses (fov 26-36) from 1.9 m or more, never by moving the lens into the cradle ring.
  - Hold every important interaction 3 s or more.
  - A visibly different angle at least every second shot.

### 2.10 Movement table
`motionVersion`: walks and idles on stable v1 (MOTION-NOTES decision 1: v2 soles sink 4-6 cm). The holy65 skills run on top, as in v1. Name the candidate in the delivery note.

| Shot / time | Character | Age profile | Action | Catalogue id or NEW | Emotion | Props and contacts |
|---|---|---|---|---|---|---|
| S01-S03, S09-S10, S16 | Mama + Kai | adult + toddler | hand-in-hand walk | h65-hold-walk-mama-kai | calm, sleepy | hands 1.5 cm or less |
| S01-S16 | Mira | child | walk | h65-walk-mira | bright | straw star |
| S02 | Mira | child | show the star while walking | NEW easy: h65-raise-two-mira as an upper-body layer on the walk. Fallback: she stops 2 s, raises, walks on | proud | two-hand grip |
| S03, S65, S66a | Kai | toddler | yawn | face only (h65-yawn-kai failed on the hands) | sleepy | – |
| S05 | Mama | adult | open palm, firefly lands | h65-openpalm-mama | wonder | firefly path |
| S06 | Mira | child | point up | NEW easy: point profile on a child (h65-point-kai on child sizes) | delight | – |
| S06, S42 | Kai | toddler | wave | NEW easy: s63_wave_sleepy / wave_short on the toddler profile | giggle | – |
| S07 | Mama | adult | hand on heart | h65-heart-mama | tender | – |
| S08 | Mira | child | wave goodnight | h65-wave-mira | sweet | – |
| S09 | Mira + Kai | child + toddler | Mira takes Kai's free hand while walking (three in a chain) | NEW medium (h65-hold-walk-mira-tobi sizes). Fallback: Mira walks 0.55 m beside Kai, no hold | caring | 1.5 cm |
| S11 | all | – | look up | gaze layer | surprise | – |
| S12 | Mama | adult | crouch, palm on shoulder | h65-crouch-mama | warm | palm on shoulder |
| S13 | Mira / Kai | child / toddler | jump / clap | jump-child / dance-toddler | joy | – |
| S14 | Mira / Kai / Mama | – | twirl / bounce / one clap | dance-child / dance-toddler / dance-adult (clap only) | joy | – |
| S15 | Mama | adult | point east | h65-point-mama | radiant | – |
| S17 | Mama / Mira | adult / child | kneel | kneel-adult / h65-kneel2-mira | reverent | knees clear of the hay |
| S18 | Kai | toddler | plop, then onto his knees | h65-sit-floor-kai + h65-sit-to-kneel-kai | copycat pride | – |
| S19 | Mira / Kai | child / toddler | cup ear | h65-cup-mira / h65-cup-kai | wonder | – |
| S20 | Mama | adult | kneeling stroke of the lamb | NEW medium: kneel-adult + pet-adult stroke path. Fallback: palms together, head bowed (no touch) | tender | palm on the lamb's back, wrist extension 40° or less |
| S20 | Kai | toddler | palms together, bow | h65-nod-bow-kai | reverent | – |
| S22 | Kai | toddler | rise, step 0.2 m, pinch the tall flower | h65-kneel2-kai (rise) + NEW easy pinch at 0.42 m (Lab test, because squat-pick failed) | delight | stem |
| S23 | Mira / Kai / Mama | – | raise star / raise flower / heart | h65-raise-two-mira / h65-raise-one-kai / h65-heart-mama | radiant | – |
| S27 | Joseph (new) | adult | step to the lip, open-palm welcome, nod | walk-adult + NEW easy open-palm on Joseph | welcoming | – |
| S28-S66 | Mary (new) | adult, seated | rock the cradle with a palm on the rim | NEW medium (moving-target touch). Fallback: the cradle is still and Mary smooths the blanket (smoothing-stroke-seated-adult-66) | tender | rim |
| S29 | Mama / Mira | adult / child | hand on heart | h65-heart-mama / h65-heart-mira | awe | – |
| S30 | Kai | toddler | point east | h65-point-kai | curious | – |
| S32-S33 | kings, Tobi | – | walk, carry, sit | as v1 (walk-adult, walk-elderly, basket-child, sit-chair-child) | – | – |
| S33 | Joseph | adult | carry the sheepskin, place it down | box-adult on joseph65b | caring | grips, rest, release |
| S34-S36 | kings | adult | kneel, lay gift | kneel-adult + h65-place-from-kneel (K marks re-measured) | humble | gift on GBn |
| S37 | Mira | child | lay the star on the foot ledge (0.42, reach 0.22) | h65-place-low-mira (re-targeted height) | proud | star rests |
| S39 | Mary | adult, seated | beckon, open palm | NEW easy | warm | – |
| S40 | Mira + Kai | child + toddler | walk hand in hand 0.7 m | h65-hold-walk-mira-tobi on kai sizes (NEW easy) | caring | 1.5 cm |
| S42 | baby | baby | wave, smile | NEW baby layer (new rig) | joy | – |
| S44 | all | – | bow | h65-bow-mama / mira / kai; kings by nodBow | reverent | – |
| S46-S47 | Kai | toddler | show the flower, lower it to the rim | h65-raise-one-kai + h65-place-reach-kai (re-targeted 0.48) | tender | only the flower crosses the rim |
| S47 | baby | baby | fingertips touch the petals | NEW baby layer | wonder | 0.5 cm or less |
| S48 | Mama | adult | crouch, palm on shoulder | h65-crouch-mama | love | – |
| S50, S56 | children | child / toddler | walk out, walk in hand in hand | walk-child / walk-toddler / h65-hold-walk-mira-tobi | kind | – |
| S52-S55 | Mira, Tobi, Kai, Mama | – | offer hand, stand up, side hug, lift bundle | h65-hold-children, sit-chair-child (up), h65-hug-children (fallback h65-high-five), h65-place-high-mama | kind, relief | as v1 |
| S58 | Tobi | child | stand at TC, hand on heart | h65-heart-mira on Tobi's sizes (NEW easy) | joy | – |
| S59 | Mama | adult | open palms | h65-openpalm-mama | radiant | – |
| S60 | kings | adult | rise | kneel-adult (rise) | – | – |
| S63 | children / Mama | – | cheer / open arms | h65-cheer-mira, h65-cheer-kai (Tobi on child sizes) / h65-open-arms-mama | joy | 0.6 m or more apart |
| S64 | children | – | sway | dance-child-side / dance-toddler | joy | – |
| S64 | Joseph | adult | walk 0.8 m to beside Mary | walk-adult | calm | – |
| S65 | Mama | adult | sit on WB | sit-stool-adult | tender | seat top at knee height, visible seat |
| S65 | Kai / Mira / Tobi | toddler / child | sit on the sheepskin or floor | h65-sit-floor-kai / sit-floor-child | sleepy | – |
| S66a | Mama (seated) | adult | stroke Kai's curls | emotion-affection-adult + touch 'stroke' (reach check) | tender | palm on hair |
| S66a-b | baby | baby | yawn, slow blinks, fall asleep | NEW baby layer | peace | – |
| all lane | Pip / Pita / lambs / sheep | animals | trot, play-bow / follow, ears, yawn / sleep, head lift | ep56 puppy (play-bow NEW easy; fallback wag and head tilt) / Holy65 Pita / ep61 lamb, ep63 sheep | – | – |

**Lab clips before the first full render (MOVE-15):** raise-while-walking, three-chain hand-walk, kneel-stroke-lamb, toddler tall-flower pinch, Mary's cradle rock, every new-baby action, Joseph's open-palm and sheepskin carry, Mama's seated stroke, and all ending sits on the new marks.

### 2.11 Light and materials
- **Keys:** near-white star key #F2F4FF as rim and back light; south sky fill #E8EEFF; a near-white "cradle glow" fill inside (R/B 1.2 or less).
- **Warm sources:** small only: Pita's lantern, L1 and L2, fireflies, the farmhouse window, the village windows.
- **Hay:** pale low-saturation straw (#C8B688 range), strands lying flat.
- **Wood:** olive wood with visible grain; woven willow with a painted weave.
- **Lullaby grade:** a vignette of about 0.18, bloom 0.4-0.5, slightly lower contrast after 284 s, exposure eased down 5 % in S66b.
- **Measure:** R/B and luma on the lane, S3, cave and ending frames.

### 2.12 Assets
- **Paid: none.** Meshy: 0 calls, 0 credits. Nothing paid is recommended.
- **Built in local Blender:**
  - mary65b, joseph65b, baby65b (new);
  - cradle CR (willow basket, rockers, hood, pillow, blanket, foot ledge);
  - WB bench, GBn plank bench, TB tool bench and tools, MSt stool, MT trough;
  - SK sheepskin (folded and flat states);
  - loose-hay strand drifts H1, H2, S3 and floor scatter;
  - sheepfold walls and hurdle, the well, farmhouse FH (ep63 method), the tall flower TF;
  - the lantern on Pita's saddle socket.
- **Reused:** mama65, mira65, kai65, tobi65, the kings, Pita, the ep56 puppy, ep55 camels, cow61, the ep61 lamb (×2), ep63 sheep (×3), the grotto, sky, ribbons, path glow, bloom flowers, and the ep61/ep63 flora.
- **Code:** a ground-mist sprite layer, fireflies plus the hero firefly path, and the cradle rock (a rotation about the rocker axis).

### 2.13 Technical prerequisites
1. A new opt-in stage version `holy65v2` (`Holy65v2*.js` copies). v1-freeze and the v1 stage stay untouched (PROC-04).
2. Copy the v1 state at 102.6 s (positions, headings, walk phase) so S24-S26 reproduce v1 shots 23-25 frame for frame. Diff the frames of 107.6-120.86 against v1 numerically (camera and actor transforms equal).
3. New Mary and Joseph get rig rows and morph listings, the baby a skinned rig with a rig row (CAST-05). Show them to the user in the studio without approving them (CAST-03).
4. Re-measure every grotto mark from the real meshes: cradle rim, reach to the rim and ledge, the kings' gift reach (0.88 m), seat heights.
5. The posture check (section 2.15).
6. Coordinate the server and GPU with the ep66 session (PROC-05).

### 2.14 Risks and cut order

| Risk | Prevention |
|---|---|
| New baby rig fails | Fallback: the baby65b mesh driven by simple FK arm keys; last resort, baby65 with eyelid morphs added |
| Cradle rocking clips the baby or the hay | The baby is parented to the cradle; hay cleared under the rockers |
| Three-chain hand-walk drift | Fallback: Mira walks free beside Kai |
| Mist reads grey or flat | Opacity 0.25 or less, low layer only |
| Walking shots cost GPU | Sheep and lambs use low-detail versions beyond 6 m |
| Kai's head covers the baby in the two-shots | Lenses from the south-east, check-vis 50 % visibility of both faces |

**Cut first, in order:**
1. Village windows insert
2. Three-chain hand-walk (S09)
3. Lamb stroke (use the prayer fallback)
4. Joseph's sheepskin carry (sheepskin already laid)
5. Cradle rocking (Mary strokes the blanket)
6. Firefly close-up insert

**Never cut:** walking 0-64.9 s with the shares; the star blaze; the kneel; the flower; the liked S25-S26; the new holy family; the baby's blink, wave, flower touch and sleep; south-side cameras; the lullaby ending.

### 2.15 Quality checks (numeric; picture review off, PROC-14)
- `check-all.mjs 65`
- `check-lipsync.js` (Mama 85 % or more; others 0)
- `check-vis.js` on every shot with **animals as occluders** and the baby sight corridor
- `check-camera-obstruction.js` (lens distance to Pita 3.0 m or more, to small animals and props 1.5-2.0 m or more)
- `anatomy.js`, `check-hand-body.js`, `check-hand-head.js`: wrist extension 40° or less, flexion 60° or less, no palm flips
- **NEW posture measure:** trunk pitch (hips→neck vs vertical) 6° or less and head forward 10° or less in every standing frame not declared bow, crouch or pick. Add to the episode check.mjs if anatomy.js lacks it.
- `motion.mjs`: walk 0.6 m/s or less, toddler 0.35 or less, turn 95°/s or less (declared dance twirl exempt), foot drift 1 cm or less, toe height 0 or more
- Body-to-body and body-to-cradle and baby penetration: 0 cm, or the declared touch 1.5 cm or less. Torsos 0.30 m or more from the rim.
- Palm, nose and petal gaps per touch
- Gaze 10° or less on the star, ribbon, cradle, King and knees words
- One new action per 20 s, and a change at least every 4 s from 0 to 64.9 s (counted from the timelines)
- R/B 0.85-1.3 and luma per act
- Every GLB has a rig row
- The S25-S26 transform diff against v1
- `node tools/learnings/gate.mjs 65`
- Close stills: `n/a: visual review off`.

### 2.16 Register answers 1-22

| # | Item | Fix in v2 |
|---|---|---|
| 1 | Characters do not share with the camera | Planned shares at S01 (Mira waves), S02 (star to the lens), S03, S05-S05i (firefly palm close-up), S06, S07, S12, S14, S18, S20, S22, S29, S37, S38, S42, S47, S53, S58, S62. Gaze 10° or less to the lens for 1 s or more, measured |
| 2 | The donkey hides faces (v1 2, 5, 7, 13) | Cause: Pita stood 0.5-0.9 m in front of four lenses. v2: the station table in 2.6; trails or parks away from each stretch's lenses; inside the cave act she is outside at DW; numeric rules (a) and (b) on every frame with Pita |
| 3 | No movement for 0-24 s | 0-11.5 walking; 11.5-28 the firefly, pointing, the lamb wave, hand on heart; a new action every 3-4 s (S01-S08) |
| 4 | The puppy does nothing | Pip has a job in every shot he is in (2.6) |
| 5 | Three people in one spot until 1:27 | Three places by 64.9 s (fold, well, hay corner) linked by walks; nobody stands in one spot longer than 17 s before 102 s; Mama shows the firefly, then the close-up (S05i); different lens sides per stretch |
| 6 | Mama and a child look bent | No low-seat or lean poses before 284 s; standing is upright (posture measure); the ending sits are on a visible bench or sheepskin |
| 7 | Mama's hand bent back at 1:23 | The kneeling shoulder-embrace is removed; S20 is a lamb stroke with wrist limits (fallback: prayer hands); anatomy.js wrist check |
| 8 | Keep shots 24-25 | S25-S26 = v1 24-25, same cameras and walk (state copied, transform diff) |
| 9 | New father, mother, baby | mary65b, joseph65b, baby65b (2.7), local Blender; the old GLBs untouched |
| 10 | Lullaby mode | Section 2.2: a bedtime-walk story, mist, fireflies, sleepy animals, slow cameras, the rocking cradle, the baby falls asleep |
| 11 | Child clips the baby (2:45) | No step or climb; child marks 0.30 m or more from the rim; only the flower crosses; reach measured |
| 12 | The baby's bed looks artificial | A willow rocking cradle on rockers with a lining, pillow, blanket and hood, set in loose hay; the baby carved into the nest |
| 13 | Back-side cameras (v1 41-42) | Replaced by S43 (south-west) and S44 (south wide); the south half-plane lens rule |
| 14 | An expressive, cute baby | baby65b with big eyes, eyelid morphs, free arms; blinks, waves, reaches, touches the flower, coos, yawns, sleeps; long-lens close-ups S28, S38, S41, S45, S47, S58, S66b |
| 15 | Children pass through Mama (3:31) | Exit lane Lout 0.8 m or more from WM; Mama moves only after 213.5; walk paths swept for overlap |
| 16 | Bent backbone when standing (3:40) | Trunk pitch 6° or less and head forward 10° or less on all standing frames, for every character; idle trunk lean cancelled (MOVE-05) |
| 17 | Nobody hides another face | Centres 0.52 m or more apart; a staggered horseshoe open to the south; the baby corridor kept clear; check-vis on all group shots |
| 18 | Clip when the child looks at the baby (4:09) | Tobi stands at TC without a step, torso 0.30 m or more from the rim; the baby reaches toward him |
| 19 | Cave props, natural loose hay and haze | All bales removed; loose-hay drifts and floor scatter; tool bench, trough, jar, figs, lanterns, sheepskins; ground mist outside and light haze inside |
| 20 | Clipping near the baby and cow (4:33-4:44) | Cow moved to (6.1, -6.2), head 1.9 m from the cradle; cheers spaced 0.6 m or more and 0.35 m or more from the rim |
| 21 | Back-side camera (4:51) | S66a lens from the south, (2.9, 0.8, -1.7) |
| 22 | Mom-child clipping and unclear action (4:57) | The hug is removed; a readable lullaby tableau: Mama seated, stroking Kai's curls, the baby falls asleep (S66a-b) |

## 3. Evidence
- **Files read:**
  - the handoff and USER-FEEDBACK-v1.md (all 22 items)
  - PLAN.md (whole), PREVIEW-V1-REPORT.md
  - v1-freeze/shots.json (all 65 cameras; donkey occlusion found from the shot 2/5/7/13 lens positions)
  - v1-freeze Holy65Set.js and Holy65Animals.js (Pita at (-5.9, 2.0))
  - music/timing-lines.json (every word time used)
  - chars/CAST.md, chars/specs/mary65.json, the baby65.py header
  - motion/MOTION-NOTES.md (decisions 1-5: v2 soles, child reach 0.21-0.26 m, 5 cm step limit, the shoulder-embrace palms 11.6 cm short, the squat-pick fail)
  - MOTION-WORKFLOW, MOTION-CATALOGUE, PRODUCTION-CAPABILITIES
- **Learnings read:**
  - story.md: "Ep 58 v1 lullaby", "Ep 61 v2" (actions per 20 s, gentle lullaby beats), "Ep 61 draft-11" (second place, side-by-side occlusion), "Ep 64 v2" (adult job)
  - characters.md: "Ep 61 draft-11" baby, "Ep 61 baby and crib verdict", "Ep 66" chain materials
  - movement.md: "Ep 61 v2" baby and contacts, validation, locomotion; MOVE-05 trunk lean
- **Rule ids applied, and how:**

| Rule | How it is applied |
|---|---|
| PROC-01, 02 | plan only; v2 only on the user's feedback |
| PROC-03 | lessons proposed below |
| PROC-04 | new stage and GLBs; v1 frozen |
| PROC-05 | coordinate with ep66 |
| PROC-06 | corrections pass of an Opus film |
| PROC-08 | 22-item register answered |
| PROC-09 | user times mapped to v1 shots |
| PROC-10 | every fix has a measurement in 2.15 |
| PROC-11 | local builds only |
| PROC-13 | ep61 cradle and baby lessons reused |
| PROC-14 | no picture review |
| STORY-01 | a new place per act; actions every 4-6 s; choruses progress (kneel → see the baby → glory and lullaby) |
| STORY-02 | cast in frame by 1 s; one action per shot |
| STORY-03 | Mama the only mouth |
| CAST-01, 02, 03, 05, 06, 07, 08, 09 | new designs, distinct silhouettes, rig rows, studio showing |
| CAM-01, 03 | south lenses; no animal or prop near the lens; faces visible |
| SCENE-01 | continuous walks; prop sources and sinks (sheepskin, star, flower, bundle) |
| SCENE-02 | white light |
| SCENE-03 | ep63 flora and houses; old camp props removed |
| SCENE-04 | measured occlusion |
| SCENE-05 | every character and animal has a job; pets out of the climax |
| SCENE-07 | sheltered cradle |
| SCENE-08 | star and ribbons in frame on their words |
| MOVE-01 | spacing from measured reach and heads |
| MOVE-02 | lane speeds computed |
| MOVE-03 | no climbs |
| MOVE-04, 13 | wrist and palm limits |
| MOVE-05 | upright adults |
| MOVE-09 | complaint checks |
| MOVE-11 | all classes measured |
| MOVE-14, 16 | touches table |
| MOVE-15 | Movement table |
| FACE-02, 03 | lip-sync and face layers |

## 4. Assumptions
- "Short true" = shot 2. "Haze, hay" = both loose hay and a light haze.
- The new Mary, Joseph and baby are for reuse across films, so they are built as standalone cast GLBs.
- Measured knee, seat and reach values replace my planned numbers; coordinates are planned, not proven.
- v1 shot 23 (102.1-107.6) is kept as S24 because it feeds the liked walk.

## 5. Unresolved issues
- No geometry, rig or render was inspected. Lens-to-face clearances are computed by hand and need check-vis.
- It is unknown whether the ep63 sheep and the ep61 lamb load in the holy65 stage, and what extra GPU load the lane flora adds.
- The posture measure may need to be added to the episode check.mjs.
- ep66's new holy family designs were not compared in detail. The builder should do a side-by-side check so the two don't look alike.

## 6. Technical dependencies
- Motion package v1 plus the holy65 v2 skills
- The new Lab actions in 2.10
- The Blender cast pipeline in projects/ep65-o-holy-night/chars
- Manger61Baby lessons (nestHay, breathing)
- ep61 lamb and cow, ep63 sheep, flora and house modules
- ep56 puppy
- EngineHq shafts
- tools/checks/*

## 7. Next actions
1. Builder: Mary, Joseph and the baby first, then the cradle, hay and lane set; show the cast to the user in the studio (CAST-03).
2. Run the Lab clips.
3. Build the stage with the S25-S26 state copy, make `--draft` previews, run the numeric checks in 2.15, deliver one preview with `--feedback "<the user's words>"`, report and stop.

**Proposed lessons (PROC-03):**
1. Place animal stations from the lens list. A donkey 0.5-0.9 m in front of four lenses hid every face. Check lens-to-face lines against animal boxes.
2. A seat at a short rig's knee height (0.26 m) and a 14° lean both read as "bent". Seat people visibly, or stand them upright.
3. The opening 45 s needs travel and showing to the camera. The user liked walking shots most.

## 8. Validation status
- **Inspected:** the files listed in section 3.
- **Not done:** no renders, frames, GLB or rig inspection, measurements or server calls. Visual review is off (PROC-14). Every number here is planned and must be measured by the builder.

**Key paths:**
- C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\projects\ep65-o-holy-night\v2\USER-FEEDBACK-v1.md
- C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\projects\ep65-o-holy-night\PLAN.md
- C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\projects\ep65-o-holy-night\v1-freeze\shots.json
- C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\projects\ep65-o-holy-night\v1-freeze\Holy65Set.js
- C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\projects\ep65-o-holy-night\v1-freeze\Holy65Animals.js
- C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\projects\ep65-o-holy-night\motion\MOTION-NOTES.md
- C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\projects\ep65-o-holy-night\chars\CAST.md
- C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\projects\ep65-o-holy-night\music\timing-lines.json
