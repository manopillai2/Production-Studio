# Ep 65 "O Holy Night" v2, Pass B (performance): lullaby rework

Model: claude-opus-5-5, one focused pass. I edited no files, spent no credits, rendered nothing and looked at no frames. I have no Bash tool, so every root cause below comes from reading the code. Each one still has to be measured (PROC-10).

## 1. Completed work

**What I read**
- The handoff and USER-FEEDBACK-v1 (the 22-item register).
- PLAN.md (v1 concept), PREVIEW-V1-REPORT, PLAN-B-performance (v1), motion/MOTION-NOTES.md and the word times.
- MOTION-WORKFLOW, MOTION-CATALOGUE, MOTION-SYSTEM limits and PRODUCTION-CAPABILITIES.
- The learnings sections listed under Evidence.

**Code read to find the causes**
- `client/src/engine/Holy65.js`: cast plan, postures, sway, bows, idle.
- `client/src/engine/Holy65Hands.js`: touches, reachLean.
- `client/src/engine/Manger58Hands.js` `reachPalm`.
- `client/src/engine/motion/v2/skills/holy65cast.js` and `holy65gesture.js`: leanContact, nodBow.
- `client/src/engine/Holy65Baby.js`.
- `client/src/engine/Sheep63.js`: an existing trunk-lean cancel that can be copied into the package.
- `projects/ep65-o-holy-night/v1-freeze/shots.json`: v1 shot times, mapped to the register.

**What this pass produces**
- Five performance directions, scored.
- The root causes of items 6, 7, 11, 15, 16, 18, 20 and 22.
- Per-character arcs and habits; a singer map check.
- A time-keyed performance track for every character and animal, with looks to the lens.
- The expressive baby's schedule.
- Contacts and keep-out zones, numeric gates and the Movement table.
- An answer for every register item 1-22.

As the handoff asked, I designed no set and no shot list. Places are named by role only: **PATH** (outdoors, walking), **DOOR** (threshold), **CRADLE** (the lullaby corner), **YARD** (just outside the door). Pass A places them and wins any conflict.

## 2. Recommendations and results

### 2.1 Directions considered (1-5; cost 5 = cheap)
| # | Direction | Story | Learning | Emotion | Beauty | Feasibility | Cost | Sum |
|---|---|---|---|---|---|---|---|---|
| A | **Walking lullaby**: the family walks in under the stars with "show-and-share" stops, kneels at the cradle, the cradle corner becomes a lullaby nest; the baby goes from awake and playful to asleep at the end | 5 | 4 | 5 | 5 | 4 | 4 | **27** |
| B | Lullaby in one room: everything at the cradle, rocking and close-ups | 2 | 3 | 4 | 4 | 5 | 5 | 23 (repeats the user's main complaint: people on one spot) |
| C | Bedtime ritual: the travelling family unpacks, beds down and tucks in next to the holy family | 4 | 4 | 4 | 4 | 2 | 3 | 21 (lying down is hard; pulls focus from the baby) |
| D (own) | Gifts for the baby: each person brings and *shows* one handmade gift (blanket, star mobile, flower; the kings' gifts) | 4 | 5 | 4 | 4 | 4 | 4 | 25 (risk: giving becomes repetitive) |
| E (own) | Lantern walk: the children light little lamps along the way, more on each chorus | 4 | 3 | 4 | 5 | 2 | 2 | 20 (fire props, a lot of new hand work) |

**Chosen: A, with D's one-gift-per-character as the engine for "show it to the camera".** Mama shows a knitted blanket, Mira her straw star, Kai a flower, the kings their gifts.

**Challenging A:**
- *Is a lullaby too slow for the user's "they must move"?* Slow is not static. Rule: every on-screen character starts a new body action at least every 8 s, and there are 11 shown walks.
- *Walking needs v1 walks*, because v2 sinks the soles 4-7 cm on this cast (MOTION-NOTES decision 1).
- *A climax that is loud but lullaby-toned:* CH3 is a soft peak (arms up once, then everyone sways) that melts into the hush.

### 2.2 Root causes found in the v1 code (to be measured, PROC-10)

**Items 6 and 16: "bent" standing and sitting**
1. **No trunk-lean cancel on this stage.**
   - Every standing person idles on `talk_listen_idle` (Holy65.js line 113). Mama sits on `sit_stool_idle` (line 212).
   - Neither has the forward-lean cancel that MOVE-05 requires. Ep 63 measured 11.7° for a standing child and 12-30° for a seated adult in captured idles.
   - `Sheep63.js` lines 318-336 already contain the fix (`trunkLean` plus a Spine/Spine1/Spine2 correction). Holy65 has nothing like it.
   - This is the most likely cause of the bent standing man at 3:40, shot 50, 219.8-224.9. Joseph stands on that idle all film, but the kings, Kai and Tobi must be measured too.
2. **`reachLean` bends the trunk up to 55°** whenever a touch is out of reach (Holy65Hands.js lines 94-104 and 161).
   - Seated Mama's touches on a 0.9 m toddler (head 4.2-6.8 s, back 33.6-39.4 s, Mira's cheek 43.6-45.8 s) all trigger it. That is why she reads as stooped in shots 1-12.
   - Her seat is low (0.264 m, Holy65.js line 40). The user could not tell whether she was sitting.
3. **Kai's sideways lean against Mama's knee** (`leanContact` 14°, 0-40 s) read as "one of the kids is bent".

**Item 7: hand bent backwards at 1:23 (83 s)**
- The touches at 80.2-87.0 (Holy65Hands.js lines 55-56) put both palms of kneeling Mama on the *tops* of the children's shoulders, palm facing down. The children stand about 0.45 m to her sides.
- `reachPalm` (Manger58Hands.js lines 83-108) forces the hand bone into the full requested palm frame. Its only limit is a 1.3 rad (74°) cap on the bend from the forearm, in any direction. There is no limit on bending the hand back or sideways, and there is no forearm twist: MOTION-SYSTEM.md says "No finger or twist bones".
- So all the forearm rotation needed to turn the palm down, plus the backward bend, lands on the wrist, which reads as the hand bent backwards.
- The children's sway (Holy65.js line 94, 82-87 s) moves the targets, and `reachLean` adds a trunk bend on top.

**Item 15: children pass through Mama at 3:31 (shot 48, 211.1-215.7)**
- Mama kneels for the hug at (1.91, -4.47) until about 211.4 s.
- Mira's exit route (1.85, -5.25) → (1.5, -4.6) and Kai's step → (2.0, -3.8) pass 0.2-0.43 m from her centre while she is still kneeling or rising (Holy65.js lines 58-64 and 79).
- No route kept clear of a kneeling person's footprint.

**Items 11 and 18: a child clips the baby (2:45 shot 36; 4:09 shot 56)**
- The step bale was moved against the crib (`STEP` x 2.61, edge 2.41; crib x 2.65-3.95; baby head x 2.9).
- A child on it stands with the tummy at the rim. Their 0.38-0.40 m heads end up 0.26-0.38 m from the baby's head while they lean in to look and reach.

**Item 20: clipping near the baby (shots 61-62, 272.6-284)**
- Tobi stands on that same step and raises his arms over the crib (cheer, 272.9 s).
- Nothing kept the cow's head swing or the cheering arms away from the cradle.

**Item 22: the final cuddle (4:57, shot 65)**
- Mama kneels facing 128°, away from the lens side. Kai faces 60°, 0.59 m away.
- Both of her palms are on his back and his palm is on her upper arm, kept apart only by `headsApart`.
- The two bodies cross each other, and neither face is readable.

### 2.3 Lullaby performance rules for the whole film
1. **Every shot needs an action, an emotion and a purpose.** Nobody on screen holds still longer than 6 s without a new body action. The sleeping baby is the only exception, and it breathes and twitches.
2. **Tempo.** Gestures ease in and out over at least 0.5 s. Body turns aim for 60°/s or less (hard cap 95°/s). Head turns aim for 120°/s or less (hard cap 300°/s). Sways follow the song's 2.0 s pulse.
3. **Looks to the lens ("sharing").**
   - Each look lasts 0.8-2.5 s, with the head turned no more than 45° from the lens and the eyes no more than 15° off it.
   - At most one look per character per 15 s, on a reaction beat.
   - Mama sings to the lens on intimate lines.
4. **SHOW beats.**
   - The object is held at 0.45-0.6 arm length forward and -0.15 to +0.1 arm length up, tilted 20° toward the lens.
   - Held for at least 2.0 s so Pass C can cut to a close-up of it.
   - The shower looks at the object, then at the lens.
5. **Group shape.** A horseshoe open to the lens. Heights rise toward the back: children sitting or kneeling at the front sides, seated adults, then the standing father to one side.
   - In the lens view each face is offset at least 1.1 head widths from any other face.
   - The cradle sits at the open centre, and nobody stands between the lens and the baby.
6. **Only the baby sleeps** (faces.md "Sleeping is for the kitten only"). The children end drowsy: slow blinks, eyes closed 1.5 s at most.
7. **Each prop has a start and an end** (SCENE-01): blanket → baby's cover; straw star → hook over the cradle; flower → baby's hand; bundle → Pita's saddle; lantern → hook by the door.

### 2.4 Characters: personality, habit, arc
| Who | Personality and habit | Arc |
|---|---|---|
| **Mama Nia** (singer, identity kept) | A warm travelling mother. Hand to heart; strokes Kai's curls; sings to the lens | weary walker with a gift → shares wonder → gives the blanket → nests at the cradle → encourages Kai → leads the kindness → hushes everyone ("shh") |
| **Mira** (4, kept) | Bold big sister. Bounces on her toes, shows things off | proud star-maker → leader with the lantern → gives her star → notices Tobi → kind → drowsy and content |
| **Kai** (3, kept) | Copies one beat late, shy, gets tired | tired → delighted (flower) → shy (hides) → brave (face to face) → gives his flower → cuddled and sleepy |
| **Tobi** (5, kept) | Shy, dutiful, tired page | alone by the door → noticed → freed of his load → welcomed → the baby reaches for him → content beside Pip |
| **Mary, NEW identity** (item 9) | Young, playful and calm; a closed smile. Palm on the cradle rim, rocking; smooths the blanket | welcomes → thanks → tucks in → shows the children where to lay the flower → tucks in the sleeping baby |
| **Joseph, NEW identity** (item 9) | Quiet and helpful; one job with his hands at a time; small nods; **stands straight** | greets them at the door and pats Pita → brings the stool → welcomes the kings → lifts Tobi's bundle → shares a look with Mary at the end |
| **Baby, NEW** (item 14) | Bright, curious, never cries | awake and watching → first wave → reaches for the star → notices Kai → grasps the flower → reaches for Tobi → waves at the glory → yawns → asleep, still alive |
| Kings (kept) | Melchior jolly (belly chuckle), Caspar eager, Balthazar calm (nods) | arrive → kneel → give gifts → bow → rise → glow → step aside |
| **Pip** (item 4) | Curious guide dog | leads the walk → sits under the stars → lies beside tired Kai → hears the kings → keeps Tobi company → nuzzles him → curls up asleep |
| **Pita** (item 2) | Patient, comic ears | follows on the far side → grazes → ears perk → watches over the half-wall → receives the bundle → dozes |
| Camels, cow | Background life only | park outside / stay in the stall, chew, lower heads, doze |

Mary and Joseph must differ from Mama Nia in silhouette, head, hair and colour (CAST-02). Mary has no headwrap; Mama has no blue. The cast builder shows both to the user in the studio before My World (CAST-03); nobody approves them for the user.

### 2.5 Singer map check
- **Mama Nia sings every word from 12.0 to 295.36.** Her mouth follows the voice loudness blended into the visemes, at 85 % or more of the sung amplitude (FACE-02). The held "A" at 47.06 and "Fall" at 64.88 follow the loudness.
- **Her mouth is closed in these gaps:** 0-12.0, 28.18-31.34, 110.44-112.46, 145.58-147.28, 151.06-152.36, 170.78-171.46, 177.72-180.66, 185.2-187.58, 192.84-196.46, 207.16-211.12, 219.22-219.8, 226.56-228.22, 231.6-232.3, 244.26-245.56, 262.4-262.96, 269.72-272.58, 276.3-277.12, and from 295.36. (145.58-147.28 and 226.56-228.22 were missing from v1's list.)
- **Everyone else keeps a closed mouth on sung words.** A giggle, a small "o" or a baby coo (0.2 or less, 0.6 s or less) happens only in gaps of 1.5 s or more.
- **The "shh" at 295.6 is silent and comes after the last word.**
- **Mama is in the picture on every sung shot (STORY-03).** That is why she walks to the DOOR at 128.4 and 212.

### 2.6 Chorus purposes and the order of passes (STORY-01)
- **CH1, MEET (64.88-110.44).** First sight, kneel, listen, give.
  - First "O night divine" (79.7): the blanket is shown to the lens and handed over.
  - "O night when Christ was born": the baby's first wave.
  - Second "O night divine" (96.68): Mira hangs her star; the baby reaches for it.
  - "O night, O night divine" (104.26): the nest settles. The stool arrives, Mama sits, the rocking begins.
- **CH2, BE BRAVE AND GIVE (163.46-207.16).**
  - Kai hides, then is noticed.
  - First "Behold" (180.66): face to face with the baby.
  - First "bend" (187.58): everyone bows.
  - Second "Behold" (196.46): the flower is shown to the lens, then to the baby.
  - Second "bend" (201.48): the flower is laid down, the baby grasps it, the side cuddle.
- **CH3, GLOW THEN HUSH (262.96-295.36).**
  - "Christ is the Lord": arms up once.
  - "Praise": everyone sways.
  - First "power and glory" (277.12): everyone settles and sits.
  - Second "power and glory" (291.04): the baby falls asleep, then the "shh".

### 2.7 Performance track (song time; "lens" = look to camera)

**Act 1, PATH: 0-64.88. The walk in (answers items 1, 3, 5, 8)**
| Time / lyric | Mama | Mira | Kai | Animals | Lens look and purpose |
|---|---|---|---|---|---|
| 0-12 intro | Walks hand in hand with Kai at 0.30 m/s, a folded blanket in her left hand; looks at the stars, then down at Kai with a smile | Skips 1.2 m ahead on the far side holding her straw star, turns and waves back (2.0-3.5) | Toddles holding hands, looks around and up | Pip trots ahead and looks back with a wag; Pita follows 1.5 m behind on the side away from the lens | Mira lens wave at 2.0-3.5. The whole cast is in frame by 3 s; walking toward or across the lens, faces readable |
| 12.0-15.6 "O holy night" | Release the hand at 10.9, stop at 11.5; sings up to the sky, then to the lens | Stops, looks up | Looks up, mouth closed | Pip sits and looks up | Mama lens at 14.0-15.2 |
| 15.9-20.3 "stars…shining" | Smiles at Mira | **SHOW**: holds the straw star up beside a sky star, then turns it to the lens (16.0-19.5) | Points up, one beat late | Pita lifts her head | Mira lens at 18.0-19.5 |
| 20.3-24.0 "It is the night" | Walks on with Kai's hand (1.1 m) | Walks beside them | Walks | Pip trots | – |
| 24.06-28.18 "dear Saviour's birth" | Release at 23.2, stop. **SHOW the blanket** (both hands) to the lens, held 24.4-27.8 for the close-up; hand to heart on "birth" | Peeks at the blanket | Strokes the blanket edge (palm within 1.5 cm) | Pip sniffs it (nose 1 cm or more from it) | Mama sings to the lens at 25-27.5 |
| 28.18-31.34 gap | Walks on 1 m | Walks | Slows and drags his feet | – | – |
| 31.34-39.98 "Long lay…pining" | Crouches to Kai (from 33.0), palm on his upper back from the side; tender | Comes back, squats and pets Pip | Plops onto the grass (31.6), yawns (face only, 37.6-38.8) | Pip lies beside Kai with his chin on his paws; Pita grazes | Kai sleepy lens at 35.0 (slow blink) |
| 39.98-47.06 "Till He appeared" | On "appeared" (41.44) all look up (star gaze 10° or less); rises to her feet (42.5-44) | Gasps (brows, eyes), stands | Pops up (42.0-43.0), gives Mama his hand back | Pip's and Pita's ears go up | Kai lens with wide eyes at 43.8-45 (mouth closed) |
| 47.06-52.72 "A thrill of hope" | Held "A": still and breathing; hand to heart | Jumps on "thrill" (49.5) | Claps and bounces (49.5-52.5) | Pip hops and wags | Kai beaming to the lens at 51-52.5 |
| 53.1-57.0 "weary world rejoices" | Walks on, smiling at the children | Skips ahead | Pinches a tall star-flower beside the path (53.4-54.6), **SHOWS it to the lens** (55.0-57.0) | Pip leads | Kai lens at 55.5-57 |
| 57.66-62.38 "yonder breaks" | **Points** ahead to the shelter light on "breaks" (58.78); walks on with Kai's other hand | Runs 2 steps ahead and looks back | Walks with the flower | Pip trots to the DOOR and sits wagging | – |
| 62.38-64.88 "glorious morn" | Arrives at the DOOR. Joseph steps out and nods; Mama nods back | Stops, peeks in | Hides behind Mama's skirt | Joseph pats Pita's neck | – |

**Act 2, CRADLE: 64.88-112.46. CH1 MEET (items 5 and 7; the shoulder embrace is removed)**
| Time / lyric | Mama | Mira | Kai | Mary, Joseph, baby | Animals; lens |
|---|---|---|---|---|---|
| 64.88-72.48 "Fall on your knees" | Walks 1.5 m in, kneels on one knee (65.4-67.4) | Kneels on both knees, one beat later (66.9-68.7) | Plops (69.5), then up onto his knees (70.4-72.0); looks to the lens proud (71) | Mary welcomes them with an open palm and a smile; the baby turns to the visitors on "knees" (69.4) | Kai lens at 71.0-72.4 |
| 72.48-79.7 "angel voices" | Palms together, looks up | Cups her ear, then looks to the lens with wide eyes (77) | Cups both ears, 0.5 s late | Baby: head up toward the sound, brows up, hands open, blinks; Joseph looks up | Pita swivels an ear; Mira lens at 77.0-78.4 |
| 79.7-87.2 "O night divine" (**1:23**) | Unfolds the blanket, **SHOWS it** (80.0-82.5), **hands it** to Mary beside the cradle, never over the baby (83.0-85.5), with eye contact | Watches, hands on her cheeks | Watches, mouth closed | Mary takes it with both hands, thank-you nod (85.0); the baby reaches toward it (84.7) | No children's shoulders are touched (item 7) |
| 87.2-95.52 "when Christ was born" | Hand to heart | Hands on her cheeks on "born" | Giggle face, looks to the lens (94) | Mary tucks the blanket over the baby (87.6-92.4). On "born" (92.94): **the baby smiles, waves both hands and kicks**. Mary looks to the lens, delighted (93.6) | Mary lens 93.6-94.8; Kai lens 94.2-95.4 |
| 96.68-102.08 "O night divine" (top note) | Hand to heart, radiant | Rises (96.9-98.2), **hangs the straw star** on the hook over the cradle on "divine" (98.3-100.2), then proud to the lens (100.6) | Points at the star | Baby's eyes follow, both hands reach up (99.5-101.5) | Mira lens 100.6-101.8 |
| 102.08-110.44 "O night, O night divine" | Rises (104.3-105.9), sits on the stool Joseph brings (106.0-107.8), puts her palm on the cradle rim | Sits in loose hay (sit-floor-child, 106) | Plops into the hay at Mama's knee (106.5), leaning 6° or less | Joseph carries the stool (102.1-105.6) and sets it down; Mary rocks the cradle (±4°); baby: slow content blinks | Pip lies at the foot of the hay, 0.8 m or more from the cradle |
| 110.44-112.46 gap | Rocks the cradle | Looks at the door | Yawns (face) | – | Pip's ears go up: he hears something |

**Act 3, DOOR, YARD and CRADLE: 112.46-163.46. Led by the light; the kings**
| Time / lyric | Mama | Mira | Kai | Tobi, kings, holy family | Animals; lens |
|---|---|---|---|---|---|
| 112.46-120.86 "Led by the light" | Rocks the cradle, sings to the children as they go | Gets up, takes the lantern from its hook, walks to the DOOR (113.0-118.5, 0.40 m/s), raises it to look out | Gets up and toddles after her (0.30 m/s) | Baby watches Mary | Pip trots to the door |
| 120.86-128.44 "glowing hearts…we stand" | **Stands on "stand"** (126.3) from the stool, hand to heart, to the lens | Waves back to Mama | Hand on heart, one beat late | Joseph nods; baby smiles at Mama (126.5) | Mama lens 126.4-128.2 |
| 128.44-138.54 "So led by light of a star" | Walks to the DOOR (128.5-131.5), looks up at the star on "star" (134.68), gaze 10° or less | Points out at the far lanterns | Points (130.6), looks to the lens excited (132); points at the star (134.8) | Kings far off, walking | Kai lens 131.8-133.2 |
| 138.54-147.28 "wise men…Orient land" | Steps 2 steps aside to clear the doorway; nods to Melchior (145.8) | **Leads them in**, lantern high, walking 1 m ahead of the kings, looking back | Walks beside Mira | Tobi in front with the bundle, glances shyly at the lens (141.5); kings side by side behind him, gifts at their chests; Joseph comes to the door and bows his head | Camels follow and park in the YARD; Pip circles Tobi once |
| 147.28-155.36 "King of kings…manger" | Walks back to her stool and sits (148-151.5) | Hangs the lantern on its hook by the door, back to her hay spot | Back to Mama's knee | Kings walk to their marks and kneel, staggered by 0.3 s (148-154.5). Tobi puts the bundle down at the door and sits in loose hay there, tired | Pip lies by Tobi |
| 155.36-163.46 "In all our trials…friend" | Sings to the baby | Watches each gift | Watches | Gifts laid from kneeling at 155.8, 157.9 and 159.9, each with Mary's thank-you nod; baby turns to each and smiles; on "friend" (161.8) the baby waves at Kai | Melchior lens chuckle 161.0-162.2 (hands only) |

**Act 4, CRADLE: 163.46-209. CH2 BE BRAVE AND GIVE (items 11, 13, 18; no step bale)**
| Time / lyric | Mama | Kai | Mira | Baby, Mary, kings | Lens |
|---|---|---|---|---|---|
| 163.46-170.78 "He knows our need" | Seated, rocking | Shy: **peeks** round Mama's knee | Looks at Kai | On "knows" (164.72) the baby turns to Kai and smiles; Mary follows the baby's look | – |
| 171.46-177.72 "weakness…no stranger" | Palm on Kai's upper back from the side, encouraging | Takes 3 steps to the cradle side (172.5-175.0) and stops 0.30 m from the rim | Smiles, open palm to Kai | Baby reaches toward Kai; Mary beckons with an open palm | – |
| 177.72-180.66 gap | – | Face 0.25 m or more from the baby's face; small "o" | – | Baby coos | – |
| 180.66-185.2 "Behold your King" | Radiant | Wonder, then a melting smile on "King" (183.46) | Beams | Baby smiles back and waves | Kai lens 185.3-187.0 (gap) |
| 187.58-192.84 "lowly bend" | Seated head bow | Toddler bow | Seated head bow | Kings bow from kneeling; Mary and Joseph bow; Tobi bows at the door | Pita, camels and cow lower their heads; Pip chin on paws |
| 192.84-196.46 gap | – | Giggles | – | **Baby coos and looks at the lens** (close-up) | Baby lens 193.5-195.5 |
| 196.46-201.0 "Behold your King" | – | **SHOWS the flower** to the lens (196.6-198.4), then to the baby | – | Baby's eyes follow the flower | Kai lens 197.0-198.4 |
| 201.48-207.16 "Before Him lowly bend" | Opens her near arm; side cuddle (205.8) | Lays the flower by the baby's hand, reaching 0.85 arm length or less (202.0-203.9); the **baby grasps it** (204.2); Kai turns radiant (205.5), steps back 2 steps and leans into Mama's side | Watches with happy eyes | Mary shows him where with a small open-palm gesture | Kai lens 205.5-206.8 |
| 207.16-211.12 gap | Cuddles | Leans in | Looks over at Tobi alone: concern (inner brows) | Baby bliss smile | – |

**Act 5a, DOOR and YARD: 211.12-245.56. Love one another (items 15, 16)**
| Time / lyric | Mama | Mira | Kai | Tobi | Joseph, animals; lens |
|---|---|---|---|---|---|
| 211.12-219.22 "Truly…one another" | Rises from the stool *after* Kai has stepped clear (211.6-213.2), then walks to the DOOR hand in hand with Kai (213.5-218.0) | Gets up and walks to Tobi on the open lane (212.0-218.8, 0.40 m/s) | Hand in hand with Mama | Looks down, alone | – |
| 219.8-226.56 "law is love…peace" | Stands upright in the doorway, singing (in frame) | Open palm to Tobi on "love" (221.0) | Waves to Tobi | Looks up, shy; first smile to the lens (226.0) | Pip nuzzles Tobi's fingers on "peace" (224.98), nose 1 cm or more away. Tobi lens 226.0-227.2 |
| 228.22-232.3 "Chains shall He break" | Watches, warm | Smiles | Watches | Watches his load go | **Joseph** walks over (226.6-228.4), lifts the bundle (228.6-230.2) and sets it on Pita's saddle (230.6-232.2). Pita turns her head, ears swivel |
| 232.3-237.08 "slave is our brother" | Crouches to child height, palm on Tobi's shoulder blade (236.0-237.0) | Takes Tobi's hand on "brother" (234.88) | High-fives Tobi (235.2) | Stands up (232.4-233.8), relief; joy to the lens (236) | Tobi lens 236.0-237.0 |
| 237.08-245.56 "in His name…cease" | Walks back in hand in hand with Kai | Walks in hand in hand with Tobi | Walks | Walks | Joseph follows them in; Pip trots alongside. Hands released 0.6 s before every stop |

**Act 5b, CRADLE: 245.56-310. Glow, then hush (items 20, 21, 22)**
| Time / lyric | Action | Lens |
|---|---|---|
| 245.56-254.1 "Sweet hymns of joy…raise we" | Tobi stands 0.30 m from the rim; on "joy" (248.7) the baby reaches both hands to him and his shyness turns to glowing joy. Mira and Kai sway hand in hand. Mama sits again and on "raise" (252.5) opens her palms softly | Tobi lens 250.0-251.4 |
| 254.1-262.4 "praise His holy name" | Kings rise (257.5-259.5). Everyone settles into the final horseshoe. Mary rocks; Joseph stands beside her with a nod | – |
| 262.96-269.72 "Christ is the Lord" | The children raise their arms once, staggered (263.2 / 263.5 / 263.9), from places 0.6 m or more from the cradle, then lower them by 267. Kings lift radiant faces with open palms. Mama opens her arms (arms only, seated). The baby waves both hands and kicks | Children lens 264.5-266.0 |
| 269.72-272.58 gap | Kai giggles, Mira giggles, Tobi laughs without sound | Kai lens 270.0-271.4 |
| 272.58-277.12 "praise His name forever" | Everyone sways on the pulse. Children: side sway. Mama: seated sway of 4° or less. Melchior's belly chuckle. Baby watches and smiles | – |
| 277.12-291.04 "power and glory" (1) | Settle. Kings step 0.8 m aside to open the frame. Kai sits in the hay leaning on Mama's knee, yawns (face). Mira sits beside her. Tobi sits with Pip and strokes him. Baby: blinks get slower (every 2 s, 0.6 s long), **yawns at 286.2-287.6**, lids half closed at 289 | – |
| 291.04-295.36 "power and glory" (2) | **The baby's eyes close at 291.5.** Mary tucks the blanket edge. Mama's arm round Kai (side cuddle facing the lens). Mira's slow blinks | – |
| 295.36-310 outro | Mama turns to the lens and gives a smiling **"shh"** (295.6-297.4, silent). The baby sleeps naturally. Mary and Joseph share a look (300). Kai's slow blinks against Mama. Pip and Tobi curled up. Pita dozes. A held, breathing tableau | Mama lens 295.6-297.4 |

### 2.8 Baby performance (item 14; a NEW baby layer)
**Expressions**
- *awake*: eyes open, big iris, blinks every 2.5-4.5 s lasting 0.12-0.18 s.
- *smile*: cheeks up; no teeth, because babies have none.
- *coo*: an "o" of 0.2 or less, in gaps only.
- *wave*: both forearms swing ±25° at the elbow, the hands flap at 2 Hz, the fingers open and close.
- *reach*: both arms toward a target, at most 0.18 m.
- *grasp*: fingers within 0.5 cm of the stem.
- *kick*: a bump in the blanket.
- *head turn*: ±30° yaw at 60°/s or less.
- *yawn*.
- *drowsy*: blinks of 0.5-0.8 s, lids half closed for 2 s or less.
- *sleep*: lids closed in a soft arc; breath 34/min (range 30-60); a lip, brow or hand twitch every 6-15 s; head roll of 5° or less; a sleep smile at 304 (faces.md "a baby that only breathes looks like a doll").

**Schedule**
- Looks at Mary until the visitors arrive. Turns to them at 69.4.
- Sound reaction at 74.4. Reaches toward the blanket at 84.7. Smile, wave and kick at 92.94. Reaches for the star at 99.5-101.5. Drowsy hint at 104-110.
- Watches the kings at 155.8, 157.9 and 159.9. Waves at Kai at 161.8. Turns to Kai at 164.72 and reaches at 171.5. Coos at 177.7. Smiles and waves at 183.46. Coo and lens look at 193.5. Follows the flower at 196.5. Grasp at 204.2. Bliss at 205-209.
- Drowsy blinks at 224.98. Reaches for Tobi at 248.7. Waves at 263-269.
- Yawns at 286.2. Asleep at 291.5. Sleep twitches at 299, 302 and 307.

**Placement needs for Pass A** (item 12; a different cradle)
- Mattress top at 0.45-0.55 m, which is a sitting adult's hand height and a toddler's chest height. No step.
- Head end raised 20-30°, so the baby's face reads with its face turned at most 35° from a lens.
- The rim is a hand surface for rocking, with a hook over the cradle at a height of 0.85 m or less for the star.
- Soft fleece and a quilt, not a hay bale. Loose hay around it, not blocks.
- The cradle rocks ±4°, and the baby and the blanket ride with it.

### 2.9 Physical interactions, keep-out zones and contacts (items 11, 15, 18, 20, 22)
**Rules for every contact**
- A palm on a surface sits 1.5 cm away or less and is never more than 1.5 cm inside it.
- The targets are planned so the shoulder-to-target distance is 0.55-0.92 arm length *from the planned mark*.
- `reachLean` is capped at 12°. Otherwise the mark moves.
- The palm direction must be reachable within the wrist limits in 2.10. No palm-down on top of a shoulder from a low or side position: use the shoulder blade from behind or the side instead.

**Contact list**
| Time | Contact |
|---|---|
| 0-10.9, 20.3-23.2, 53.6-61.8, 213.5-217.4, 237.3-244.9 | Mama-Kai hand in hand. Lanes 0.57 m apart, speeds within 5 % of each other, release 0.6 s before stops and turns |
| 24.4-27.8 | Blanket in both of Mama's hands; Kai strokes its edge |
| 33.0-39.5 | Mama, crouched, palm on Kai's upper back |
| 53.4-54.6 | Kai pinches the stem; the flower moves with his hand in the same frame |
| 83.0-85.5 | Blanket handover. Both people's palms on its grip points with a 0.5 s overlap, then release. Kept beside the cradle, never over the baby |
| 87.6-92.4 and 291-293 | Mary's tuck strokes on the blanket |
| 98.3-100.2 | Star onto the hook; it hangs from the hook |
| 104-310 | Mary's palm on the rim, following the rocking |
| 102.1-105.6 | Joseph's stool: lifted, carried and set down flat |
| 113-150 | Mira's lantern by the handle, then onto the hook |
| 155.8-161.7 | Gifts rested on their slots, released 0.4 s later |
| 202-205.2 | Flower beside the baby's hand; grasp within 0.5 cm |
| 171.5-175 and 205.8-209 | Mama's palm on Kai's upper back (seated side cuddle) |
| 228.6-232.2 | Bundle onto the saddle; it rests within 1 cm |
| 234.88-245 | Mira-Tobi hand hold, palms 0.51 m apart centre to centre |
| 235.2 | High five between Kai and Tobi |
| 236-237 | Mama's palm on Tobi's shoulder blade |
| 224.98 | Pip's nose 1 cm or more from Tobi's fingers |

**Keep-out zones (measured every frame, also between frames, as in story.md "Gate the in-between frame")**
- Body capsules stay 3 cm or more apart except at declared contacts.
- A kneeling adult's footprint is a 0.65 m radius; standing adults 0.35 m; children 0.25 m. No route enters another person's footprint while they are kneeling, rising or sitting (item 15).
- **Baby zone:** no other person's part within 0.25 m of the baby's head, and no torso within 0.30 m of the cradle rim. The only exceptions are declared hands (Mary's rim and tuck, Kai's flower lay). No arm goes over the baby. No arms raised within 0.6 m of the cradle.
- **Animals:** at least 0.5 m from people except at declared nuzzles. The cow's stall is 1.5 m or more from the cradle and its head swing stays out of every person's capsule.

### 2.10 Numeric gates (performance)
| Gate | Threshold |
|---|---|
| Trunk lean, hips to neck, forward (docs/animation/QA.md #23) | Standing: median 3° or less, p95 6° or less, for every adult (Joseph and Mama by name); children 4° / 7° or less. Seated: 8° or less. Sideways: 3° or less outside declared sways (sway 6° or less). Exempt windows: bow, kneel, crouch, place, lift |
| Head forward of the neck-over-hips line | 3 cm or less while standing |
| Wrist (hand bone against forearm) | Bending back 45° or less, bending forward 55° or less, sideways 15° toward the thumb and 25° toward the little finger, twist 20° or less, on 100 % of touch, hold and gesture frames. Extra twist goes into a forearm roll (70° or less) |
| Reach | 0.92 arm length or less from the shoulder at the planned mark; `reachLean` 12° or less |
| Walking speed | Adult 0.6 m/s or less, child 0.45, toddler 0.35. Turns 95°/s or less; foot slide 2 cm or less; walk_happy cruise only |
| Faces | In every group shot, each face 80 % or more unhidden (`check-vis.js`). The singer's face within 45° of the lens on sung lines (v1 managed only 30 of 45 shots). Anyone in a lens beat within 45° |
| Lens looks | 20-28 in the film; 1 or fewer per character per 15 s; 0.8-2.5 s each |
| Activity | For every on-screen character, a new body action every 8 s or less from 0 to 110 s, and every 12 s or less after that. A new action in every 20 s stretch, with no gesture repeated in two stretches in a row |
| Animals in front of faces | 0 % projected overlap of any animal with the lens-to-face cone of an on-screen face (item 2) |

### 2.11 Movement table (motion package; walks and idles on v1; ep 65 skills; NEW actions go in a new candidate version, because ep 65 v1 stays locked to v2)
| Time | Character | Age | Action | Catalogue id or NEW | Emotion | Props and contacts |
|---|---|---|---|---|---|---|
| 0-62, 128-131, 211-245 | Mama | adult | walk | h65-walk-mama | warm | – |
| 0-62, 213-245 | Mama + Kai | adult + toddler | hand-in-hand walk | h65-hold-walk-mama-kai | tender | palms ≤ 1.5 cm |
| 0-62, 113-150, 212-245 | Mira | child | walk, skip, look back | h65-walk-mira | bold | star / lantern |
| 2-3.5, 120.9-122 | Mira | child | look back and wave | h65-wave-mira | joy | – |
| 16-19.5 | Mira | child | show the straw star | h65-raise-two-mira | proud | pinch grip |
| 24.4-27.8, 80-82.5 | Mama | adult | show the blanket to the lens | **NEW show-two-hands-adult, easy** | proud, tender | two grips |
| 31.6, 106.5, 277 | Kai | toddler | plop onto the floor, get up | h65-sit-floor-kai | sleepy | loose hay |
| 33-39.5, 236-237 | Mama | adult | crouch, palm on the back or shoulder blade | h65-crouch-mama (with the wrist gate) | caring | palm on cloth |
| 32-39 | Mira | child | squat and pet Pip | pet-child | gentle | hand on Pip's posed head |
| 49.5 | Mira | child | jump | jump-child | joy | – |
| 49.5-52.5 | Kai | toddler | clap and bounce | dance-toddler | delight | – |
| 53.4-54.6 | Kai | toddler | pinch a tall flower | **NEW pinch-tall-flower-toddler, easy** (fallback for the failed h65-squat-pick-kai) | delight | 0.45 m stem |
| 55-57, 196.6-198.4 | Kai | toddler | show the flower | h65-raise-one-kai | proud | pinch |
| 58.78 | Mama | adult | point ahead | h65-point-mama | radiant | – |
| 62.5-64.5 | Joseph | adult | pat Pita | pet-adult | welcoming | palm on her neck |
| 65.4-67.4, 104.3 | Mama | adult | kneel on one knee, rise | kneel-adult | reverent | – |
| 66.9, 96.9 | Mira | child | kneel on both knees, rise | h65-kneel2-mira | reverent | hem to the thighs |
| 69.5-72 | Kai | toddler | from sitting up onto his knees | h65-sit-to-kneel-kai (fallback h65-nod-bow-kai) | copycat pride | – |
| 72.5-79.7 | Mira / Kai | child / toddler | cup the ear | h65-cup-mira / h65-cup-kai | wonder | – |
| 72.8-78.6 | Mama | adult | palms together | holy65 gesture `pray` (used in v1; no adult catalogue row) | awe | palms side by side |
| 83-85.5 | Mama → Mary | adult → adult (seated) | hand over the blanket | **NEW handover-cloth-adult, medium**. Fallback: Mama lays it on the rim (place-low) and Mary takes it from there | giving, thanks | grips, overlap, release, eye contact |
| 87.6-92.4, 291-293 | Mary | adult, seated | tuck the blanket | smoothing-stroke-seated-adult-66 | tender | palm on the cloth |
| 87-95, 200-204 | Mira | child | hands on the cheeks | h65-cheeks-mira | delight | – |
| 98.3-100.2 | Mira | child | hang the star on the hook | **NEW hang-high-child, medium** (hook at shoulder + 0.10 m or lower). Fallback h65-place-low-mira onto the hood rim | proud | star hangs from the hook |
| 98.4-101.6, 126.3, 255.8 | Mama / Mira / Kai | all | hand on heart | h65-heart-mama / h65-heart-mira (toddler profile for Kai) | moved | palm on clothes |
| 102.1-105.6 | Joseph | adult | carry and set down the stool | box-adult | helpful | grips on the stool |
| 106-107.8, 126.3, 148-151.5, 211.6, 247 | Mama | adult | sit on and stand from the stool | sit-stool-adult (upright skill, seat at knee height + 0-3 cm) | settled | stool |
| 106, 149, 211, 277 | Mira / Tobi | child | sit in the hay, get up | sit-floor-child | content | loose hay |
| 104-310 | Mary | adult, seated | rock the cradle with a palm on the rim | **NEW rock-cradle-seated-adult, easy** | loving | palm on the rim |
| 0-310 | Mary | adult | seated hold | sit-stool-adult (held captured frame, rate 0) | calm | – |
| 113-150 | Mira | child | lantern: lift from the hook, carry, raise, hang back | **NEW carry-lantern-child, easy-medium** (from basket-child plus a raise). Fallback: the lantern stays on its hook and Mira points | brave | handle |
| 130.6, 134.8 | Kai | toddler | point | h65-point-kai | excited | – |
| 129.7-152.4 | Kings | elderly / adult | walk with the gifts | h65-walk-melchior, h65-walk-caspar, walk-adult (Balthazar), h65-carry-small-melchior | wonder | gifts at the chest |
| 138.5-151 | Tobi | child | walk carrying the bundle, put it down | h65-walk-tobi + basket-child | tired | rope handle |
| 145.6-147, 187.6 | Kings, Joseph | adult | head bow | nodBow layer / h65-bow-mama on Joseph | respectful | – |
| 148-154.5, 257.5-259.5 | Kings | adult | kneel, rise | kneel-adult | reverent | robe at the knees |
| 155.8-161.7 | Kings | adult | lay a gift from kneeling | h65-place-from-kneel (K marks moved so the reach is 0.88 m) | humble | slot rest |
| 163.5-170.8 | Kai | toddler | peek round a seated adult's knee | **NEW peek-standing-toddler, easy** (from seated-peek-toddler-66). Fallback h65-tiptoe-kai behind Mama | shy | – |
| 172.5-175, 205.5-206.5 | Kai | toddler | 2-3 steps | walk-toddler (h65-walk-kai) | brave | – |
| 187.6-192.8 | Kai / Mira (seated) / Mama (seated) | toddler / child / adult | bow | h65-bow-kai / nodBow / nodBow | reverent | – |
| 202-203.9 | Kai | toddler | lay the flower by the baby's hand | h65-place-reach-kai (0.85 arm length or less, from the floor, no step) | tender | stem onto the quilt |
| 205.8-209, 291-310 | Mama + Kai | adult (seated) + toddler | side cuddle facing the lens | **NEW side-cuddle-seated, medium**. Fallback: h65-lean-contact (6° or less) plus a palm on his near shoulder blade | love, sleepy | palm on his back; no crossing bodies |
| 228.6-232.2 | Joseph | adult | lift the bundle onto the saddle | box-adult + h65-place-high-mama (Lab re-run on the new Joseph rig) | strong, kind | grips, then rest |
| 232.4-233.8 | Tobi | child | stand up, relief | sit-floor-child (up) + emotion-happiness-child (not the stretch, which failed) | relief | – |
| 234.9-245 | Mira + Tobi | child | hold hands, walk | h65-hold-children / h65-hold-walk-mira-tobi | brotherly | palms ≤ 1.5 cm |
| 235.2 | Kai + Tobi | toddler + child | high five | h65-high-five | joy | palms |
| 263.2-267 | Mira / Kai / Tobi | child / toddler / child | arms up once | h65-cheer-mira / h65-cheer-kai / `raise` (Tobi) | joy | 0.6 m or more from the cradle |
| 263-269 | Mama | adult, seated | open arms, arms only | h65-open-arms-mama (arms only; if the clip moves the trunk, use `raise` with open palms) | radiant | – |
| 272.6-291 | Children / Mama | child, toddler / adult | sway | dance-child-side / dance-toddler (sway only) / leanContact seated, 4° or less | joy, calm | – |
| 273 | Melchior | elderly | belly chuckle | h65-belly-melchior | jolly | – |
| 277-281 | Kings | adult | step 0.8 m aside | walk-adult | gentle | – |
| 277-310 | Tobi | child | pet Pip while sitting | pet-child | content | hand on Pip's posed head |
| 295.6-297.4 | Mama | adult | finger to the lips, "shh" | **NEW shh-adult, easy** (v1 Hands `shh` target) | tender | finger within 0.5 cm of the lips, never inside the head |
| all standing and sitting | everyone | all | upright trunk | **NEW package skill `upright` (technical)**, based on Sheep63 trunkLean | – | – |
| all hand jobs | everyone | all | wrist limits and forearm roll | **NEW package skill (technical)** | – | – |
| whole film | Baby | newborn | wave, blink, smile, coo, reach, grasp, kick, head turn, yawn, drowsy, sleep | **NEW baby layer and rig, hard**. Fallback: the baby65 node rig (one peeking hand) with eyes, smile and blinks; this is weaker than the user asked for | see 2.8 | grasp within 0.5 cm |

Animals use the animal layers, not the human package:
- Pip: trot, sit, lie, chin on paws, nuzzle, curl up.
- Pita: lateral-sequence walk, graze, ear perk and swivel, head lower, saddle receive, doze.
- Camels: pace with phase offsets, park, lower heads, yawn in gaps.
- Cow: lie, chew, ear flicks, head lift and lower, lie down to sleep at 291.

### 2.12 Answers to the register
| # | Answer |
|---|---|
| 1 | Twenty-eight timed lens looks across all characters (2.7), plus SHOW beats at 16, 24.4, 55, 80, 196.6. Gate in 2.10 |
| 2 | Shared with C. Pita always walks or stands on the side away from the lens, 1.5 m behind the last walker. Her stations are side-on behind the people. She is never inside a lens-to-face cone (0 % overlap gate). Camels stay in the YARD and the cow in its stall. C must check every frame with an animal in it |
| 3 | 0-24 s now has a walk into frame, a wave to the lens (2.0), Mama singing to the lens (14), the star shown (16-19.5) and the blanket shown (24.4) |
| 4 | Pip's job list in 2.4 and 2.7: lead the walk, sit at the stars, sniff the blanket, lie by Kai, hop, wait at the door, hear the kings, company for Tobi, nuzzle, curl up |
| 5 | 0-64.9 is a walk with 6 stops, each for a different action. 64.9-110 at the cradle has a new action every 8 s or less (kneel, listen, show, handover, tuck, hang the star, stool, settle). Mama shows the blanket at 24.4 and 80.0, then Pass C cuts to a close-up of it |
| 6 | Causes in 2.2 (uncancelled idle and sit lean, `reachLean`, 14° lean). Fix: `upright` skill, `reachLean` capped at 12°, marks within reach, Kai's lean 6° or less, the seat readable at knee height. Gate in 2.10 |
| 7 | The shoulder-top embrace at 80.2-87 is removed and replaced by the blanket handover. Wrist limits and forearm roll in the package. Shoulder touches use the shoulder blade. Wrist gate on 100 % of frames |
| 8 | Walking moments: 0-12, 20-24, 28-31, 53-64.9, 112-118, 128-131, 138-152, 211-219, 237-245 |
| 9 | New personalities and arcs for Mary, Joseph and the baby (2.4). The cast builder builds them and shows them to the user first (CAST-03). The other characters are unchanged |
| 10 | Lullaby rules (2.3): soft tempo, rocking from 104 s, the baby goes from awake to asleep, a CH3 glow that turns into a hush, the "shh" ending |
| 11 | No step at all. Children stop 0.30 m from the rim; the baby-zone gate applies (2.9) |
| 12 | Cradle requirements for Pass A (2.8): raised head end, a rim to hold, a hook, quilt and fleece, loose hay around it |
| 13 | At 184-192.8 every body faces within 45° of one lens side. The cradle is at the open centre of the horseshoe, so C can shoot from the face side |
| 14 | The baby layer, library and schedule (2.8), with lens looks at 193.5 |
| 15 | Mama now rises *after* Kai is clear (211.6). Mira leaves on the open lane. Kneeling footprints of 0.65 m are kept clear (2.9) |
| 16 | Every standing person is gated, Joseph and the kings included (median trunk lean 3° or less). Joseph is the most likely figure at 3:40 |
| 17 | Horseshoe with heights rising to the back and faces offset 1.1 head widths or more; `check-vis` gives 80 % or more visible per face |
| 18 | Tobi at 248.7 stands at the 0.30 m stand-off, with no step and no lean over the baby |
| 19 | Performance part only: the children and Tobi sit in loose hay (106, 149, 277), and Kai plops into it. Pass A replaces the hay blocks |
| 20 | Cheers happen 0.6 m or more from the cradle, once, and arms come down by 267. The cow's stall is 1.5 m or more from the cradle and its head swing stays outside people's capsules |
| 21 | 291-297 is a side cuddle facing the lens, then the "shh" to the lens. C puts the lens on the face side |
| 22 | The ending is readable: Mama hushes, Kai drowsy against her side, Mira's slow blinks, the baby asleep, Mary and Joseph share a look. No front hug, no crossing bodies |

## 3. Evidence
**Rules applied and how**
- **PROC-01, 03, 14:** a plan only, numeric gates, no picture review.
- **PROC-04 and rule 14:** NEW actions go in a new motion candidate version, and ep 65 v1's lock on v2 is untouched.
- **PROC-06:** a complete new performance.
- **PROC-08:** all 22 register items answered.
- **PROC-09:** user times mapped to v1 shots (shot 36 = 164.7-168, 48 = 211.1-215.7, 50 = 219.8-224.9, 56 = 248.7-252.5, 61-62 = 272.6-284, 64-65 = 291-310).
- **PROC-10:** every cause is flagged "to be measured".
- **STORY-01:** each chorus pass has its own purpose; new actions every 8-12 s.
- **STORY-02:** one action per beat, the cast in frame by 3 s.
- **STORY-03:** the singer map and the gap list.
- **CAST-02 and 03:** the new holy family must differ from Mama Nia and is shown to the user first.
- **CAST-05:** rig rows for the new baby, Mary and Joseph.
- **CAM-01 and 03:** headings and the horseshoe.
- **SCENE-01:** every prop has a start and an end; entrances are shown walks.
- **SCENE-05:** every character has a job; eye contact at handovers.
- **SCENE-07:** a sheltered, soft cradle.
- **SCENE-08:** looks at the star on "star".
- **MOVE-01:** keep-out zones.
- **MOVE-02:** speeds, walk_happy only, v1 walks.
- **MOVE-03:** the step-ups were removed.
- **MOVE-04 and 13:** wrist limits, gesture hand on the target's side.
- **MOVE-05:** trunk-lean cancel; Joseph's actions are hands-only jobs.
- **MOVE-09 and 11:** every movement class measured on the new rigs.
- **MOVE-14 and 16:** grips, palm gaps, rests.
- **MOVE-15:** the Movement table.
- **FACE-02:** Mama's mouth from the voice only.

**Learnings sections read**
- movement.md: "Ep 63 draft-3 feedback", "Ep 64 draft-3 feedback", "Ep 64 v5 feedback: couples", "Ep 63 v3", "Ep 63 v5", "Ep 66 Silent Night", "Ep 65 package motion".
- story.md: "Ep 58 v1: a lullaby", "Ep 61 v2", "Ep 61 draft-11", "Ep 64 v2".
- faces.md: "Sleeping is for the kitten only", "Ep 61 v2 pass" (doll-like baby).

**Files**
- C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\client\src\engine\Holy65.js (lines 40-42, 51-94, 113, 212, 258)
- C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\client\src\engine\Holy65Hands.js (lines 50-69, 94-104, 161)
- C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\client\src\engine\Manger58Hands.js (lines 83-108)
- C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\client\src\engine\Sheep63.js (lines 318-336, the lean cancel to reuse)
- C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\client\src\engine\motion\v2\skills\holy65gesture.js (leanContact, nodBow)
- C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\client\src\engine\Holy65Baby.js
- C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\projects\ep65-o-holy-night\v1-freeze\shots.json
- C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\projects\ep65-o-holy-night\motion\MOTION-NOTES.md
- C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\projects\ep65-o-holy-night\music\timing-lines.json
- C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\docs\animation\QA.md (#23, the trunk-lean measure)

## 4. Assumptions
- The structure is PATH → DOOR → CRADLE, with the kings and Tobi arriving at about 138 s. If Pass A arrives at the cradle later, the 64.9-110 beats that do not involve the baby move to an outdoor stop with the same gestures; the baby beats move with the cradle.
- Names are kept: Mary, Joseph and the baby with new identities. Mama Nia, Mira, Kai, Tobi, the kings and the animals keep their approved looks.
- The blanket gets a fold shape (folded to draped) so the tuck needs no hidden swap.
- `talk_listen_idle` really carries a forward lean on this cast. If it measures under 6°, cause 2 (reachLean) dominates.

## 5. Unresolved issues
- Every cause is from the code; none is measured yet (no Bash, no renders).
- The baby rig is NEW and hard. Its fallback (the v1 node rig with one hand) does not meet "waves hands".
- The blanket handover and the side cuddle are new two-person contacts and need Lab clips.
- Items 2, 13 and 21 also need Pass C's lenses. Items 12 and 19 need Pass A's set.

## 6. Technical dependencies
1. A new motion candidate version holding: the `upright` skill (Sheep63 trunkLean ported into the package), wrist limits with forearm and upper-arm roll, and the NEW actions (show-two-hands-adult, handover-cloth-adult, rock-cradle-seated-adult, hang-high-child, carry-lantern-child, pinch-tall-flower-toddler, peek-standing-toddler, side-cuddle-seated, shh-adult). Each gets a Lab scene and clip, `scene-check.mjs` and `catalogue.mjs`.
2. v1 walks and idles (the v2 soles sink).
3. A new stage copy for v2. The v1 freeze stays untouched.
4. A NEW baby rig and layer (code-built). New Mary and Joseph GLBs, each with a `rig` row (CAST-05).
5. Three new measuring scripts: trunk lean per frame (QA #23); wrist angles; moving-capsule clearance with kneeling footprints and the baby zone, checked at 24 fps plus the halfway frames.
6. The gaze target `lens` already exists in `Holy65.js lookPoint`.
7. **Paid Meshy: 0 calls, 0 credits. Nothing paid is needed or recommended.**

## 7. Next actions
1. The lead merges Passes A, B and C (A wins conflicts) and runs `node tools/learnings/brief.mjs rework --ep 65`.
2. Measure the four causes on the v1 stage (lean, reachLean use, wrist at 83 s, footprints at 211-215) before changing anything.
3. Build the package version and Lab clips, the new holy family and baby, then the stage. Then `--draft` previews, the numeric gates and preview v2 with `--feedback`. Then stop.
4. Proposed new learnings:
   - A palm-down shoulder touch from beside the child bends the wrist backwards on a rig with no twist bones. Limit the wrist and choose touch targets the forearm can reach naturally.
   - Exit routes must keep clear of a kneeling person's footprint until they are standing.
   - A step against the crib puts a child's head within reach of the baby. Lower the cradle to the children's height instead.

## 8. Validation status
- **Inspected:** the files listed under Evidence, by reading the code and plans.
- **Not done:** no measurements, renders, stills, Lab runs or GLB or rig checks. The new characters were not seen. Visual review is off (PROC-14).
- **Not proven:** none of the fixes is proven until it is measured on the built stage.
