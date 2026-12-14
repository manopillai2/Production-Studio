# Ep 56 "Joy to the World": LOCKED CONCEPT (Pass A, creative director, 12 Dec 2026)
Task: `handoffs/2026-12-12T17-11-57-creative_director-A.md`. Pass A owns the concept, story, set and cast. It wins conflicts with B (performance) and C (shot list).
Mode: complete new work (episode 56 is new and its cast is empty). The song is untouched: `music/timing.json` (289.6 s, 89.1 bpm, beat 0.673 s). No Meshy and no renders.
Engine: a new opt-in stage `setting.joy1` (files `Joy1*.js`), copied from the Toy5 / Nick12 pattern (one continuous stage, pose = f(song time)). No earlier episode changes (PROC-04).

## 1. Concept: "Mira's Echo Valley"
On a frosty, bright winter morning, Mira (4) and her puppy Pip climb the little knoll to the great tree and find a young family resting under it with a newborn baby: the King. Full of joy, Mira turns to the valley and calls "Joy!" Each place in the valley answers on its own word: the **field**, the river (**floods**), the **rocks**, the **hill** and the **plain**. Each place has a child who calls back, and each place wakes from frost into green and flowers. The children come from four directions (the "nations") to the Meeting Stone and climb up together. Each brings one small gift from their place to make a soft "room" for the baby, so we count 1 to 5. The valley blooms more with every pass: frost in pass 1, green in pass 2, full blossom in pass 3. The film ends with a rainbow, a doe and her fawn coming to visit, and everyone waving to the whole blooming valley.
Learning: echo and copying (call, then listen), the names of landforms (field, river, rocks, hill, plain), winter turning to bloom, counting gifts 1-5, and kindness (helping across, sharing, making room). Takeaway: *when joy comes, we make room and share it.*

### Concepts considered (scores 1-5; asset cost 5 = cheapest)
| # | Concept | Story | Learn | Emotion | Beauty | Feasible | Asset cost | Total |
|---|---|---|---|---|---|---|---|---|
| 1 | Village Christmas parade with instruments to a nativity in a square | 3 | 2 | 3 | 4 | 3 | 2 | 17 (too close to Deck the Halls / Jingle Bells; urban, not nature) |
| 2 | Animal choir at a pond: each animal sings a line, children conduct | 2 | 3 | 3 | 4 | 2 | 3 | 17 (animal faces cannot lip-sync: PRODUCTION-CAPABILITIES "Partial") |
| 3 | Snow-globe world: a child shakes a globe and the nativity inside comes alive | 3 | 2 | 3 | 4 | 3 | 3 | 18 (indoor, a small toy scale, close to ep55's rejected toy crèche) |
| 4 | Around the world: each pass in another land (savannah, terraces, the snowy north) | 3 | 4 | 3 | 5 | 1 | 1 | 17 (three big sets and a high caricature risk) |
| 5 | The seasons turn: one valley goes from winter to spring with no lead child | 2 | 4 | 2 | 5 | 4 | 4 | 21 (beautiful, but no film: nobody wants anything) |
| 6 | Making room: children build a soft flower bed for a baby in a garden | 3 | 3 | 4 | 3 | 5 | 5 | 23 (only one line of the song: no echo, no landforms) |
| 7 (own) | **Mira's Echo Valley**: one valley; a finder calls; each landform answers on its word with its own child; children converge and climb; gifts are counted; the valley blooms more each pass | 5 | 5 | 5 | 5 | 3 | 3 | **26** |

**Chosen: 7. It takes the bloom progression from 5 and the "prepare him room" gift ring from 6.**
Testing the choice:
(a) Is it a real film? Yes: discovery, then a call, an answer, a gathering, a climb, a welcome, gifts, a kindness, a blossom, a rainbow and visitors.
(b) Why does it beat earlier films? It is bright and daytime, in nature, and the family rests under a tree. Ep 55 (desert night journey of adults, cave stable) and the snowy village films are its opposites. The echo puts the lyric's five landforms on screen word by word, which no earlier film did.
(c) Do passes 2 and 3 go static once the King is revealed in pass 1? No. Each pass has a new place or angle, a new discovery and a new kindness:
- Pass 1, "The call": the children are the echo, in their own places, and the knoll wakes.
- Pass 2, "The welcome": the land itself answers, the gifts are laid, Lumi is cheered, and the tree blossoms.
- Pass 3, "Everyone together": a rainbow, Mary and Joseph join the song, and the quarrel is mended.
(d) Is it buildable? Yes: one terrain, three rich places (the knoll top, the bridge with the rocks, and the terrace), existing rigs (Person/Journey, kneel, crouch, seat, puppy, the Toy5Deer quadruped, the Hall50 birds) and 0 Meshy.
Main cost: the time-keyed "wake" of the ground and plants (section 6, item 2), with a fallback.

## 2. Acts (split at natural section boundaries)
| Act | Time (s) | Song | Purpose | Story beats and reveals |
|---|---|---|---|---|
| 1 The call | 0.0-43.22 | intro, V1, V2 (pass 1) | discovery | 0-10.0: Mira and Pip walk the last bend of the knoll path in frost. **R1** at 10.64 ("Joy"): she sees Mary and Joseph under the tree, surprise turning to joy. 11.7-14.0: she walks to the cradle. 14.02-15.86 ("the Lord is come"): she sees the baby. 16.4-20.2: she kneels at K3, and Mary turns the cradle's hood edge back so Mira can see. 21.76-24.52: hands on her heart, then open arms ("prepare him room"). **R2** at 24.84-27.0 ("heav'n and nature sing"): she turns to the valley, the frost melts into green around the tree, buds appear and 3 robins fly into the tree. 27.0-33.3: she walks to the brow (B3). **R3, the echo**, word by word: "fields" 33.58 (Anaya in the field, the field greens and white snowdrops pop), "floods" 34.26 (Ren on the bank, the ice rims melt and the water sparkles), "rocks" 35.36 (Kai at the Echo Rocks, moss and blue flowers spill over them), "hills" 35.82 (Lumi at her hillock, the fir drops its frost), "plains" 36.9 (the doe and fawn on the plain lift their heads). Each child lifts their arms on their word. 37.74-43.22 ("Repeat the sounding joy"): Mira cups her hands and calls, the children call back, and Anaya picks two field flowers (39.0-41.0). |
| 2 Thorns into flowers, everyone comes | 43.22-96.66 | V3, V4 (pass 1), break | helping, gathering | **V3 at the bridge.** 43.22-45.0: Ren picks a white pebble on the north bank. Kai wants to cross, but a low bare thorny tangle blocks the south end of the bridge, so he is sad and worried (45-52.8). Ren comes onto the bridge to the north side of the tangle (45-48.3). **R4** at 53.66-58.2 ("He comes to make his blessings flow"): the tangle blooms with pink-white wild roses (55.88-56.88) and its stems curl back to both sides into an open flower arch. Kai walks through its centre, and Ren holds out his hand. They meet mid-bridge by 58.96. **V4.** Hard cut at 59.44 to the terrace, where nobody is visible at the old spot. The four children walk in from four directions, from outside the frame (59.44-63.96), and meet at the Meeting Stone on "nations" (63.96). 64-66: they look up, and Mira waves them up from the brow. 66.0-96.4: they climb the path in two lanes, Ren and Kai first and Anaya and Lumi 2.4 s behind. Path flowers pop as the children pass. Pip runs down to meet them at P3 (80-84) and climbs back up with them. Mouths are closed in 75.6-96.66. |
| 3 The welcome | 96.66-161.48 | pass 2 | giving, counting, kindness | **R5** at 96.66-102.18: Mira leads them to the cradle, and on "Lord is come" (100.38) the children see the baby. Their faces are shot from the cradle side. 102.46-106.94: they kneel in the arc (K1-K5). "prepare him room" (106.94-110.84): Ren, Kai and Mira lay the pebble, pinecone and feather on slots 1-3 on "room" (110.56), so **1, 2, 3**. Anaya holds her two flowers. Lumi looks at her empty hands (110.8-113.3). **V2, the land's answer** (113.32-129.36): the children stand at their marks and turn to the valley (heading 180). On each landform word the place blooms more (stage 2, see section 4): the field turns buttercup yellow, the river sparkles, the rocks flower blue, the hillock turns pink, and 5 small birds rise from the plain. On "Repeat the sounding joy" they all do the cup-and-listen echo. **V3, Lumi cheered** (129.36-145.46): they kneel again. Lumi is sad (129.4-134.5), and Anaya notices on "thorns" (135.22). On "blessings" (142.0) Anaya gives Lumi one of her two flowers. Both lay them on "found" (144.66) on slots 4 and 5, so **4, 5**, and Mary smiles at Lumi. **V4**: they stand. On "nations" (150.02) they hold hands in the arc. On "glories" (152.0) they look up at the tree. **R6** at 160.58 ("love"): the tree bursts into full white-pink blossom, with a 2 s petal shower. |
| 4 Everyone together | 161.48-228.12 | pass 3 | joy shared by all creation | **V1**: the children face the valley, and Mary and Joseph sing too (the first time). **R7** at 175.14-177.52 ("heav'n and nature sing"): a rainbow appears in the north-west sky, behind the knoll as seen from the valley. **V2, the third echo** (177.52-193.54): full bloom stage 3. Every place is in full colour on its word, the river reflects the rainbow, and the robins fly one loop round the tree. 190-196: Pip trots behind the tree and lies down (out of frame for the climax, MOVE-06). **V3, the quarrel mended** (194.22-209.72): they kneel again. Kai stands and steps into Mira's centre spot (194.3-196). Their shoulders nearly touch, both frown ("sins" 195.44), and they turn their heads away ("sorrows" 196.78-198.6), then pout (198.96-203.2). On "He comes to make" (204.2-205.9) Mira softens, shifts 0.35 m east and pats the grass beside her: she *makes room*. On "blessings flow" (206.18-207.16) Kai kneels beside her (K3a / K3b). On "found" (208.84) they turn to each other and hug from the front, and Mary and Joseph smile. **V4, the family picture** (209.72-228.12): the children stand in the arc. On "nations" (214.3) they hold hands. 220.28-228.12 ("wonders of his love"): all heads tilt to the baby. This is the climax: no animals in frame. |
| 5 The valley in bloom | 228.12-289.6 | instrumental outro | rest, visitors, goodbye wide | 228.1-236: the children sway-step in their arc holding hands, with a small bounce on the beat. 236-244 (dip): they kneel in a hush. Mary rocks the cradle by its rocker, and one robin lands on the cradle's hood rim. **R8** at 244-252 (swell): Pip comes back to sit by Lumi (244-248). The doe and fawn walk up the path from P2 (242-256) and stop at a respectful 2+ m. The children turn, delighted, and Lumi points with her right hand. 254-262: the children walk to the brow marks (B1-B5) and face the valley. 262-268: they wave on the beat. 268-285.6 (swell): the final wide from the plain, over the river, up to the knoll. The tree is in blossom, everyone waves, the robins circle, and petals drift. Fade at 285.6. End card 286.2-289.6 (`end_seconds` 3.4). Mouths are closed for the whole act. |

**Singer map (concept level; Pass B verifies it against the voice).** The singer's identity is not confirmed (BRIEF), and in this carol everyone may sing.
- Pass 1 V1: Mira (only Mira, Mary and Joseph are present; Mary and Joseph listen).
- Pass 1 V2: Mira, plus each child in their own place on and after their word.
- Pass 1 V3: Ren and Kai (Mira is cut away).
- Pass 1 V4 and all of pass 2: every child in the scene.
- Pass 3: every child, plus Mary and Joseph.
- The baby, Pip, the deer and the birds never sing.
- Mouths are closed in 0-10.64, 75.56-96.66 and 228.12-end.
- No line is mouthed that the song lacks (STORY-03).

**Copyable gestures (concept anchors; B owns the numbers).** The same words get the same action in every pass, seen from a new angle:
- "Joy": arms up wide with a small bounce.
- "Let every heart": both hands on the heart.
- "prepare him room": arms open wide.
- "nature sing": wiggling-flower hands rising.
- "Repeat the sounding joy": cup the hands at the mouth, then a hand to the ear to listen.

## 3. Cast (code-built cartoon builder, V2 outfit path, five-finger hands; each needs a `rig` clip row in `assets` before the first draft, CAST-05)
Everyone differs in age, height, build, face, hair and silhouette (CAST-02). Faces are young, soft and joyful (CAST-01). The children come from many places and wear everyday winter clothes with small respectful touches. No costumes or caricature.
| Who | Age, height | Look (silhouette key) | Station / role | Personality, arc, habit |
|---|---|---|---|---|
| Mira (lead, finder) | 4 y, 0.98 m, sturdy | warm dark-brown skin, big curly puffs with a sunflower-yellow bow, sunflower-yellow knit coat, teal scarf, white tights, red boots | the knoll (host) | Bold and bright. Arc: discovery, then host, then a little proud (the quarrel), then kind (she makes room). Habit: bounces on her toes, cups her hands to call. |
| Kai (Mira's little brother) | 3 y, 0.90 m, chubby and round | brown skin, short tidy dark curls, red cap, leaf-green padded jacket, navy trousers, yellow boots | Echo Rocks (south bank) | Eager but small. Arc: stuck (worried), then brave (crosses), then cross (the quarrel), then glad (the hug). Habit: happy little stomps, holds the peak of his cap. Holds the pinecone from his first frame. |
| Anaya | 4.5 y, 1.02 m, slim | light-brown skin, long black hair in one low ponytail, coral long knit tunic over teal leggings, cream shawl with a teal border | Bloom Field | Gentle and generous. Arc: the first to answer, then a giver (she shares her flower). Habit: smells her flowers, slow twirls. |
| Ren | 5.5 y, 1.10 m (tallest), long-limbed | East Asian features, straight black hair with a fringe, round glasses, navy puffer jacket, grey trousers, white sneakers | river bank (north) | Careful helper. Arc: watchful, then the helper (Kai at the bridge), then leads the climb. Habit: hands on his knees to look closely, small nods. |
| Lumi (smallest) | 2.5 y, 0.84 m, roundest | pale skin, white-blonde short pigtails under a cornflower-blue knit hat with a white pompom, cream padded coat, pink scarf | Lumi's hillock (east) | Slow and tiny. Arc: last to arrive, then sad (no gift), then cheered, then the happiest dancer. Habit: claps with both hands, waddles. |
| Mary | young adult, 1.55 m, slender | soft oval face, long dark hair under a pale sky-blue headscarf, white dress, cornflower-blue mantle | log seat by the cradle | Calm and loving, never comic. Arc: resting, then welcoming each child, then smiling to the givers, then singing (pass 3). Habit: slow smiles, eyes to the baby, one hand on the cradle. |
| Joseph | adult, 1.72 m, broad | short brown curly hair (no beard: the ep55 cut rule), sand-beige robe, olive-green cloak, walking staff leaning on the tree | standing by the cradle | Quiet protector. Arc: watchful, then a welcoming nod to each arrival, then singing (pass 3). Habit: small nods, a hand on his staff. |
| Baby | swaddle prop, 0.42 m | cream-white swaddle, sleeping round face, rosy cheeks | in the cradle | Never animated beyond a tiny breathing swell. |
| Pip (Mira's puppy) | engine puppy | cream coat with a pale-caramel ear patch (not orange), red collar | follows Mira | Curious. Present from the intro; out of frame in 190-244. |
| Doe and fawn | Toy5Deer copy, doe 1.0 m and fawn 0.65 m at the shoulder | pale grey-tan coats (not orange), white tails | the plain, then the knoll in the outro | Shy and calm. Seen grazing in pass 1, so they arrive before they matter (MOVE-06). |
| 3 robins (+5 small birds pass 2) | Hall50Birds copy | grey-brown backs, red breasts | the tree, the plain | Fly only on their beats, and always land on a perch. |

## 4. Set map
Axes: x east, y up, z south. Heading 0 = north (-z), 90 = east, 180 = south, 270 = west. Units are metres.
One continuous stage. The valley floor is y 0. Walkable area: x -20..20, z -28..24. Ground y always comes from **one** height function shared by the planner and the renderer (twelve-days-cast.md "World sign y").

### Rough map (top view, north up)
```
z -110        ~~~~~~~~ North Ridge backdrop (soft blue-green hills, 18-28 h) ~~~~~~~~
z -34..-30          woods edge: birches + pines (x -20..20)
z -25                     (SINGING TREE  0,-25)          Pip's rest (1.5,-26.6)
z -22.4                   [baby-POV camera zone]
z -21      Mary log(-1.25,-20.9)  [CRADLE 0,-20.4]  Joseph(1.35,-21.2)
z -20..-19.3          S1..S5 gift slots / K1..K5 kneel arc
z -17.4              feather F        arrival lawn
z -16.2        B1 B2 B3 B4 B5 (brow marks)          P4 (3.2,-15.6)
z -14.5   ------------ plateau edge (y 1.0) ------------  P3 (5.2,-13.8)
                                                         P2 (6.8,-11.0)
z -7.5                                    terrace + P1 (6.8,-7.5) * Meeting Stone (8.6,-7.4)
z -2                                                     P0 (5.0,-2.0) lane south
z -2..9  BLOOM FIELD x -16..-4                 lane                 LUMI'S HILLOCK c(17,6)
         Anaya (-9,4)                                         Lumi (10.8,3.5)
z 12          Ren (-2.5,12)   | bridge x 0, z 12.4..18.6 |
z 13..18 ~~~~~~~~~~~~~~~~~~~~ RIVER ~~~~~~~~~~~~~~~~~~~~~~~~~
z 19.2                     bramble across the S ramp
z 20..24           Kai (2,20.4)  ECHO ROCKS (2.4..5, 20.6..23)   pine (6.5,24.5)
z 24..160         THE PLAIN    doe (-1.5,40) fawn (-0.4,40.8)
z 170          ~~~~~~~~ South Hills backdrop (14-24 h) ~~~~~~~~
```

### Terrain (one function)
| Piece | Definition |
|---|---|
| Valley floor | y 0. Soft grass with a frost layer (see "Wake" below). |
| Tree Knoll | centre (0, -21). Plateau y **1.0** for d <= 6.5. Cosine fall-off to 0 at d = 18: y = 0.5 (1 + cos(pi (d - 6.5) / 11.5)). Plateau edge (brow) at z -14.5 on the south side. |
| Knoll path | polyline P0 (5.0, 0, -2.0) -> P1 (6.8, 0.15, -7.5) -> P2 (6.8, 0.47, -11.0) -> P3 (5.2, 0.76, -13.8) -> P4 (3.2, 1.0, -15.6). 1.8 m wide. Linear ramp P1->P4 = 9.0% (P0->P1 2.6%). Cut and fill blend 1.5 m either side (a gentle sunken lane at P3, 0.14 m). Edged with low flower tufts, 0.5 m back from the edge. |
| Terrace | flat y 0.15, x 4.0..9.5, z -8.5..-5.0, blend 1.5 m. |
| Lumi's hillock | centre (17, 6), height 2.0, cosine to 0 at d = 7 (reaches z 13; does not touch the river bank at 14.5). |
| River | centre line (-40,18) (-20,16) (-8,15) (0,15.5) (8,16.3) (20,17) (40,19). 4.5 m wide; water surface y -0.25; banks slope 1 m. It passes between the hillock and the rocks without crossing either (movement.md "Landscape pieces must not intersect"). |
| The plain | flat z 24..160, open meadow. |
| Backdrops | North Ridge z -110 (x -200..200, 18-28 h), South Hills z 170 (14-24 h), low wooded hills east and west at x +-120. Sky dome r 430. |

### Places, props and clue objects
| Item | x, y, z | Facing | Size / notes |
|---|---|---|---|
| **Singing Tree** (wild-cherry type) | trunk 0, 1.0, -25.0 | - | trunk base dia 1.1, splits at 2.6; lowest bough 3.4 above the plateau; canopy centre (0, 8.0, -23), r 6.0; total 10.5 h. Bark cool grey-brown #8A7C70. Stages: bare + frost, buds, leaves + white buds, full white-pink blossom. |
| Low perch bough (robins) | -1.6, 4.4, -23.0 and 1.4, 4.6, -23.6 | - | - |
| Willow cradle on short rockers, hood at the W (head) end | 0, 1.0, -20.4 | long axis E-W | 0.80 x 0.45, rim top 0.50 above the ground, hood top 0.62; rocker knobs at x +-0.45, height 0.38. Rock animation +-4 deg. |
| Baby (swaddle prop) | 0, 1.0 + 0.40, -20.4 | head W, face up, tilted 20 deg to the S | 0.42 long |
| Moss mat (round) | 0, 1.0, -20.2 | - | r 0.95, 0.02 h, flush |
| Gift slots on the mat (count 1-5, left to right seen from the S) | S1 -0.61, 1.0, -20.06 / S2 -0.35, 1.0, -19.79 / S3 0, 1.0, -19.70 / S4 0.35, 1.0, -19.79 / S5 0.61, 1.0, -20.06 | - | 0.45 m from each matching kneel mark (kneeling reach) |
| Gifts | white river pebble 0.06 (Ren, S1); pinecone 0.08 (Kai, S2); white feather 0.13 (Mira, S3); yellow field flower 0.24 stem (Lumi, S4, from Anaya); yellow field flower 0.24 (Anaya, S5) | laid pointing at the cradle | each sits on its slot, nothing floats |
| White feather on the grass (Mira's pick-up) | F 0.25, 1.0, -17.4 | - | on her route from K3 to B3 |
| Mary's mossy log seat | -1.25, 1.0, -20.9 | Mary heading 110 | 0.9 long (along z) x 0.32 wide, seat top 0.30 (short-leg seat) |
| Joseph's mark | 1.35, 1.0, -21.2 | 240 | - |
| Joseph's staff (leans on the trunk, E side) | 0.6, 1.0, -24.5 | - | 1.6 long |
| Travellers' bundle (cloth sack + blanket roll) | -0.9, 1.0, -24.3 | - | 0.5 x 0.35 x 0.3 (tells the viewer they are travelling) |
| Kneel marks (all at y 1.0) | K1 Ren -1.00, -19.83 (h 60) / K2 Kai -0.575, -19.40 (h 30) / K3 Mira 0, -19.25 (h 0) / K4 Lumi 0.575, -19.40 (h 330) / K5 Anaya 1.00, -19.83 (h 300) | face the cradle and the N lens | 0.6 apart. Standing marks are the same points. |
| Quarrel marks (pass 3 V3) | K3a Kai -0.22, 1.0, -19.28 (h 15) / K3b Mira 0.22, 1.0, -19.25 (h 345) | - | 0.385 from K4 |
| Brow marks (pass 1 echo for Mira; outro wave for all) | B1 Ren -1.4, -16.4 / B2 Kai -0.7, -16.2 / B3 Mira 0.4, -16.0 (pass 1) and 0, -16.1 (outro) / B4 Lumi 0.7, -16.2 / B5 Anaya 1.4, -16.4; all y 1.0 | 180 | 1.6+ m inside the brow |
| Mira's greeting mark (end of break) | G 0.3, 1.0, -17.6 | 120 | - |
| Arrival marks (end of the climb) | A-Ren -0.9, -17.3 / A-Kai -0.3, -17.0 / A-Anaya 0.9, -17.4 / A-Lumi 1.6, -17.1; y 1.0 | 330 (toward the tree) | - |
| Pip's marks | Act 1 sit 1.6, 1.0, -18.9 (h 300); Act 3 sit 1.9, 1.0, -20.2 (h 240); rest behind the tree 1.5, 1.0, -26.6; outro 2.2, 1.0, -16.9 (h 180) | - | - |
| Deer marks in the outro | doe 3.6, 1.0, -18.2 (h 250); fawn 3.2, 1.0, -18.9 (h 260) | - | 2.4 m from K5, 2.9 from Joseph |
| **Meeting Stone** (flat round boulder, lichen) | 8.6, 0.15, -7.4 | - | r 0.7, 0.45 h, flat top (nobody climbs it) |
| Gather marks on the terrace (y 0.15) | Anaya 5.0, -6.4 / Ren 5.8, -6.1 / Kai 6.6, -6.2 / Lumi 7.4, -6.4 | 180 | Lumi 0.86 from the stone |
| Arrival entry points (outside the frame) | Anaya (from the field, SW) 3.5, 0.1, -4.4 / Ren 5.8, 0, -3.6 / Kai 6.6, 0, -3.7 (1 s behind Ren) / Lumi (E) 9.9, 0.15, -6.4 | - | 2.5 m each, 59.44-63.96, about 0.55 m/s |
| Valley lane | P0 (5,-2) -> (3.5,4) -> (1.2,9) -> bridge N end (0, 12.4) | - | 1.4 wide, a pale gravel strip |
| **Bloom Field** | x -16..-4, z -2..9 | rows E-W | flower rows 0.5 wide with 0.8 lanes; a low wattle edge 0.35 h on the N and E sides only |
| Anaya's mark | -9.0, 0, 4.0 | 20 | in a lane |
| **Footbridge** (wooden planks, low rails) | centre 0, 0.15, 15.5 | long axis N-S | deck 1.4 wide, z 12.4..18.6 incl. 1.5 m ramps at 10%; deck y 0.15 (water 0.4 below); rails 0.55 h on both sides |
| Ren's mark | -2.5, 0, 12.0 (bank) | 5 | pebble pick-up at -2.0, 0, 12.6 |
| **Bramble tangle** (clue object) | across the S ramp, x -0.9..0.9, z 19.2 | - | 0.55 h, 0.6 deep; plum-brown stems with small ROUNDED hooks (nothing sharp or scary). Opens to two flowering mounds at x +-1.15, leaving a 1.4 m gap; 50 pink-white wild roses scale in at 55.88-56.88; the stems part at 56.88-58.2 (soft arch, 1.1 h). |
| Kai's marks | Act 1 at the rocks 2.0, 0, 20.4 (h 355); V3 facing the bramble 0, 0, 20.3 (h 0) | - | 1.1 from the tangle |
| Ren on the bridge (V3) | 0, 0.15, 18.4 | 180 | faces Kai across the tangle |
| Meeting mid-bridge | 0, 0.15, 15.5 at 58.96 | - | - |
| **Echo Rocks** (rounded granite, moss) | R1 3.6, 0, 21.6 (r 0.9, 1.2 h) / R2 5.0, 0, 22.8 (r 1.2, 1.7 h) / R3 2.4, 0, 23.0 (r 0.6, 0.8 h) / R4 4.6, 0, 20.6 (r 0.45, 0.55 h) | - | Kai stays 1.1+ m clear of them |
| Small pine (pinecones) | 6.5, 0, 24.5 | - | 3.2 h |
| **Lumi's hillock** + frosted fir | hill centre 17, 0, 6; fir on top 17, 2.0, 6 | - | fir 3.5 h |
| Lumi's mark | 10.8, 0.01, 3.5 | 336 | flat ground at the NW foot |
| Doe and fawn on the plain | doe -1.5, 0, 40 / fawn -0.4, 0, 40.8 | 345 | grazing idle, head lift at 36.9 |
| Rainbow (sky object) | arc in the NW sky behind the knoll seen from the valley: centre (-150, -60, -180), r 170, band 6 | - | opacity 0 -> 0.35 over 175.14-177.52, then holds to the end |
| Sun | from heading 100 (ESE), elevation 38 deg at 0 s rising to 52 deg at 228 s | - | faces turned N or S both get a side key; the canopy shadow falls WNW, away from Mary, the cradle and the arc |

**Camera-safe facts for Pass C (set facts, not shots).** There are two lens sides, tied to the action:
- *To the baby*, the north lens. The baby-POV zone is x -0.6..0.6, z -22.0..-22.9, y 1.9-2.3. It is at least 1.5 m from the trunk surface (-24.45), the cradle's north edge (-20.625), Mary and Joseph (CAM-01).
- *To the world*, the south lens: the valley side, looking north at the brow and the tree.
The children's backs face the south lens whenever they kneel to the cradle. Use the north lens (or a raised south crane over their heads) for those beats.

### Wake (bloom) keys: the land's answer, one value per zone, 0 = frost, 1 = green + snowdrops, 2 = colour band, 3 = full bloom
| Zone | 0 -> 1 | 1 -> 2 | 2 -> 3 |
|---|---|---|---|
| Knoll (and the tree: bare -> buds) | 24.84-27.0 (spreads out from the trunk) | 96.66-99.0 (leaves + white buds) | 160.58 (tree full blossom) |
| Field | 33.58 (0.6 s sweep, rows nearest the knoll first) | 119.82 (buttercup yellow) | 184.04 (mixed colours) |
| River | 34.26 (ice rims fade, flowing sparkle) | 120.5 (sparkle burst) | 184.72 (rainbow reflection) |
| Rocks | 35.36 (moss + blue flowers) | 121.7 | 185.88 |
| Hillock | 35.82 (fir drops its frost, a green slope) | 122.18 (pink blossom) | 186.36 |
| Plain | 36.9 (deer lift their heads) | 123.04 (5 small birds rise and fly off frame) | 187.26 |
| Path verges | the flower tufts pop when the nearest child passes within 1.2 m (66-96) | - | - |
| Bramble | 55.88-56.88 bloom, 56.88-58.2 part | - | - |
Each pop gets a small white sparkle burst (12-20 sprites, rising 1 m, 0.8 s) on the word, and only then. Nothing keeps moving behind the action (My World kids-first rule 4).

## 5. Where everyone starts and ends each act
| Who | Act 1 (0-43.22) | Act 2 (43.22-96.66) | Act 3 (96.66-161.48) | Act 4 (161.48-228.12) | Act 5 (228.12-289.6) |
|---|---|---|---|---|---|
| Mira | starts on the path 4.66, 0.82, -14.29 (h 315) -> stops at P5 0.9, 1.0, -18.3 by 10.0 -> K3 by 14.0 (kneels) -> stands 20.2 -> B3 0.4, 1.0, -16.0 by 33.3 (picks up the feather at F on the way) | at B3 (cut away during the bridge) -> waves the children up 64-70 -> G 0.3, -17.6 by 92 | leads to K3 by 102 -> kneels -> stands (V2) -> kneels (V3) -> stands (V4) | K3 -> K3b (V3) -> standing in the arc | arc -> kneel (236) -> B3 0, -16.1 by 262 |
| Kai | at the rocks 2.0, 0, 20.4, holding the pinecone | 0, 20.3 at the bramble -> through the arch 57-58 -> mid-bridge 58.96. Cut. Terrace entry -> gather mark by 63.96 -> climb -> A-Kai by 96.4 | K2 | K2 -> K3a | arc -> B2 |
| Ren | bank mark -2.5, 0, 12.0 | pebble 43.2-45 -> bridge 0, 0.15, 18.4 by 48.3 -> mid-bridge 58.96. Cut. Terrace -> lead climber -> A-Ren | K1 | K1 | arc -> B1 |
| Anaya | field mark -9, 0, 4 (picks 2 flowers at 39-41) | off screen until the cut. Terrace entry (SW) -> gather -> climb (2.4 s behind) -> A-Anaya | K5 | K5 | arc -> B5 |
| Lumi | hillock mark 10.8, 0, 3.5 | terrace entry (E) -> gather -> climbs last -> A-Lumi | K4 | K4 | arc -> B4 |
| Mary | log seat (all film) | seat | seat | seat (sings) | seat, rocks the cradle 236-244 |
| Joseph | 1.35, 1.0, -21.2 | same | same, nods | same (sings) | same |
| Pip | follows Mira (0.8 m behind, on her left) -> sits 1.6, -18.9 -> by B3 1.2, -15.8 | runs down to P3 80-84 -> back up with the children | sits 1.9, -20.2 | rests behind the tree 1.5, -26.6 from 196 | returns 244-248 -> 2.2, -16.9 |
| Doe, fawn | grazing on the plain | same (not shown) | not shown | not shown | P2 at 242 (outside the frame) -> P3 -> P4 -> deer marks by 256 |
| Robins | fly into the tree at 25-27 -> perch boughs | perched (still) | perched | one loop round the tree 188-193, then perch | one lands on the hood rim 238-244 |

Off-screen travel: the hard cut at 59.44 (bridge -> terrace) moves Ren and Kai, and Anaya and Lumi have not been on screen since 43.2. Nobody is visible at the old spot, and every arrival is a shown walk from outside the frame (SCENE-01; movement.md "Ep 52 v7"). Every other change of place is a shown walk.
Walk budget (averages; the planner must keep the PEAK <= 0.6 m/s and turns <= 60 deg/s requested, MOVE-02 and the Home54 `slow()` lesson):
- Mira's opening: 5.5 m in 10 s = 0.55 m/s.
- Mira K3 -> B3: 3.3 m in 6 s = 0.55 m/s.
- Arrival entries: 2.5 m in 4.5 s = 0.55 m/s.
- The climb, 66.0-96.4: Ren 15.6 m = 0.51, Kai 14.5 m = 0.48, Anaya 14.4 m (starts 2.4 s later) = 0.51, Lumi 12.9 m = 0.46 m/s.
- The reveal walk, A marks -> K marks (96.7-102.2): about 2.5 m = 0.45 m/s.
- The outro walk, K -> B (254-262): 3.0-3.5 m in 8 s = 0.44 m/s.
- The deer: 8.5 m in 14 s = 0.61 m/s (an animal, not a toddler).

## 6. Code-built assets (no Meshy: paid calls 0, credits 0)
1. `Joy1Set.js`: the shared height function (knoll, path, terrace, hillock, riverbed), ground mesh, backdrops (N Ridge, S Hills, side hills), sky dome with soft static clouds, sun, the rainbow arc.
2. `Joy1Wake.js`: the per-zone wake values keyed by song time. Ground colour blend (frost #EEF1EE neutral white, then sage #9DB58A, then fresh green #7CC46A) by zone mask, instanced flowers (snowdrop white, buttercup #FFD84A, cornflower #6C9BEA, pink #F7A8C8) scaled in by their zone value, the path-verge pop trigger, sparkle bursts.
3. River: flowing water (normal-map scroll), ice-rim strips that fade, bank pebbles, sparkle sprites; the footbridge with rails and ramps.
4. Bramble: the tangle, the parting animation and 50 rose blooms.
5. Rocks: Echo Rocks (4 lumpy boulders + moss and flower wake), the Meeting Stone, the small pine with pinecones.
6. The Singing Tree: trunk and boughs (Toy5Set `trunkTree` / `bareTree` copies), canopy puffs in 4 stages, the petal shower (2 s at 160.58; gentle drift 268-285).
7. Field rows and wattle; the hillock fir (frost shedding); woods-edge birches and pines (each tree a different shape, CAST-02 "props differ").
8. Plateau props: willow cradle with hood and rockers, baby swaddle, moss mat, the 5 gifts (pebble, pinecone, feather, 2 flowers) and Anaya's two-stem posy, mossy log seat, staff, travellers' bundle.
9. Animals: Pip (engine puppy, new coat colours); doe + fawn (`Joy1Deer.js` from `Toy5Deer.js`, planted four-beat walk, presets doe and fawn); robins and small birds (`Joy1Birds.js` from `Hall50Birds.js`, flight plus perch; never hovering in the air).
10. Seven people from the cartoon builder (spec JSON: hair curly / tidy / ponytail / bob-with-fringe / pigtails, glasses, cap, hat, bow, scarf, robe and dress colours). A headscarf for Mary and a pompom hat for Lumi: if the builder lacks them, use scarf/hood and hat variants (see risks). Each gets a `rig` clip row before the first draft.
Meshy calls: **none**. Credits: **0**.

## 7. Lighting and materials (SCENE-02)
- Light: bright white daylight all film. Sun #FFFDF8 from heading 100. Hemisphere sky #DDEBFF, ground #E8EDE0. Near-white fill on faces. Neutral grade (temp 0).
- Time of day: told only by the sun height (morning to near noon). Warmth only on small objects (the robin breasts, Mira's yellow coat).
- Frost: NEUTRAL white, not blue, so frost-heavy pass-1 frames stay above r/b 0.85.
- Materials: rocks warm grey #B9B4AA with moss #8DBF6A; river teal-blue #5FB3C9; blossom white-pink #FBE3EC; sky #9CCBF2 to a #CFE6FA horizon.
- Gate: frame r/b 0.85-1.3, measured on stills of every act.

## 8. Risks and what to cut first (in this order)
1. Rainbow: cut, and the sky stays clear.
2. Doe and fawn walking up in the outro: cut to the deer grazing on the plain in the final wide; R8 becomes the robin landing.
3. Robin landing on the cradle hood: cut to the robins staying on the boughs.
4. Holding hands in the arc (150.02, 214.3, outro sway): cut to shoulder-to-shoulder sway with no hand contact.
5. Per-child path-verge flower pops: cut to the path verges waking with the knoll zone at 24.84.
6. Bramble parting animation: the bramble grows beside the S ramp (not across it). Kai is afraid of the thorns next to the ramp; it blooms and he crosses. The same story without moving stems.
7. Ground colour blend shader: use per-zone vertex colours with a fixed timed blend (one mesh per zone).
8. Mary's headscarf or Lumi's pompom if the builder lacks them: use a plain hood and a plain knit hat.

**Never cut:** the five landform answers on their words, the 1-5 gift count, Lumi cheered, the quarrel mended with "making room", the tree blossom, white light, faces to the lens.

Technical risks and their guards:
- Feet on the slopes (one height function, the twelve-days `groundY` lesson; measure foot height on the path).
- Pass-1 frost frames too blue (r/b < 0.85): neutral frost and warm clothes.
- A kneeling child reaching 0.45 m to a slot (anatomy and hand checks; if short, move the slots 0.05 m closer).
- Kids' backs to the south lens at the cradle (use the north lens or a crane; CAM-01/03).
- Adjacent kneelers 0.6 m apart, and K3a/K3b 0.44 m (capsule gate, MOVE-01).
- A head behind another head in the arc from the north lens (check-vis, CAM-03).
- The baby too small in group shots (it must be fully in frame on the "Lord is come" and "King" lines, STORY-02).
- Sparkles reading as a UI effect: keep them small, white and short.
- Planner peaks above 0.6 m/s on the climb: start it at 66.0, never later.

Not done (deliberately): nobody climbs rocks or the stone (MOVE-03); no fish leap; nobody lies down (the engine cannot); no Mary lifting the baby; no falling.

## 9. Technical prerequisites
- `setting.joy1` opt-in stage and `Joy1*.js` copies. Freeze nothing (no delivered version exists), and leave Toy5/Nick12 untouched.
- Episode 56 look: `sky`, `hills`, `trees` and `river` stay `none` in the look (the stage draws its own). `hq: true` is already set. Check it does not add warmth.
- Rig rows for 7 characters, plus puppy, deer and bird assets (CAST-05).
- Run the learnings stage briefs first: `node tools/learnings/brief.mjs plan --ep 56`, then `assets` and `build` (PROC-03).
- The PROC-05 message to other sessions before any draft.
- Gates before the delivered preview: `node tools/checks/check-all.mjs 56` (quality, clearance, motion); camera obstruction; check-vis on every group shot; hand-head and hand-body; lip-sync; r/b on stills; foot height on the slopes; walk peak and turn rate; a close still of every face and both hands.

## 10. Hand-off to B and C
- **B (performance)**: arcs and habits above; the singer map to verify against the voice; gesture numbers for the 5 copyable gestures; the reach and clearance gates for the slots (0.45 m), K3a/K3b (0.44 m) and Lumi's flower hand-over (Anaya K5 to Lumi K4, 0.61 m apart: both lean in about 0.15 m).
- **C (shots)**: about 80-110 shots on this set.
  - Pass 1 echo: from the brow looking S. The five stations lie in a 56 deg cone from (0, 2.0, -15): Anaya 25 deg left, Ren 5 deg left, Kai 3 deg right, Lumi 30 deg right, deer far centre.
  - Pass 2 echo: from the valley looking N at the arc.
  - Pass 3: close at the cradle (N lens) and the rainbow wide (S lens).
  - Reveals at the times listed in section 2.
