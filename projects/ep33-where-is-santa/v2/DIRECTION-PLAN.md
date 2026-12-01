<!-- Written by the creative director subagent; model(s) in its transcript: claude-opus-5-5 -->
# Where Is Santa? Version 2: creative direction, "The Surprise We Share"

I wrote this plan without editing anything. All times are song seconds; video time is song time plus 5 s. I judged Version 1 from the two contact sheets, the cue sheet and the QA report. I have not heard the song or watched Version 1 playing.

## 1. What went wrong in Version 1, and why

**What fails on screen.** I confirm all 21 problems in the brief. These are additional:
- **Christmas is missing.** There is no Christmas tree, no Christmas lights and no snowfall you can see. The light is flat and overcast, and the sky is white. Nothing says "Christmas Eve".
- **The sizes don't agree.** The sleigh is taller than the children and as tall as the cottage walls. The houses look like toy boxes. The mitten is bigger than the reindeer's head and covers its eye.
- **The search makes no sense.** Santa sits 3 m from the children for the whole film. "Can you spot him?" points at something that was in view from the first frame, so there is nothing to look for.
- **The sleigh outshines the faces.** A big red slab is the brightest, most saturated thing in about 60% of frames. The My World rule says the characters must be.
- **The same few camera set-ups repeat.** About 70% of frames are one of three set-ups: shop medium, plaza wide, sleigh close. Children are often seen from behind, and backs of heads fill the foreground around 1:45-1:55.
- **The reindeer is not an animal or a puller.** It has cat whiskers and rabbit ears, its legs are never seen, and it slides to its marks. There is no harness, so nothing connects it to the sleigh.
- **The footprints look like blue stickers.** They run toward the camera instead of leading to Santa.
- **The title sits on top of the story** and the channel package is missing.
- **The long music-only parts are dead time.** The 18 s instrumental is waiting and the 20 s outro is one static wave.
- **Santa never stands or walks, and never meets the family.** The final reveal is a head rising behind a box.

**Root causes, set against the brief's list.**

| Cause | Verdict | Evidence |
|---|---|---|
| Inadequate creative planning | Main cause | The V1 brief chose "hide Santa in one sleigh". The plan was a cue sheet (what is visible on each line), a format that cannot describe a journey, a geography or a character's goal. |
| Failure to use existing capabilities | Yes | Walk, kneel, mood, lip-sync, keyed gaze and `Cine.js` lighting all existed and went unused. The Santa rig was never tested standing or walking. |
| Incorrect use of the rig | Yes | Santa was lowered to hip height behind the rail. Boots, sleeve and mitten were separate props pushed through a hole cut in the sleigh. That hole is a visibility workaround, not an asset defect. |
| Rules applied as a template | Yes | The kids-first rules (open stage, at most three things, midday light) and "never mouth an unsupported solo" were applied in their most static form. One measured voice became "nobody sings". |
| Poor blocking, repeated shots | Yes | With no zones there was no walking, so all the movement was turning and pointing. |
| Missing quality checks | Yes | The checks only counted defects (overlaps, slides). Nothing checked for progress, variety, lip-sync, performance or beauty. Review was done from still frames. |
| Not following instructions | Yes | The channel package is an "Always true" rule in `docs/learnings/INDEX.md`. It was dropped because of a "fits within the song" reading; the video can be longer than the song. |

**New checks to add for Version 2 (built as tools, not just written down):**
1. A sightline raycast: during every hiding interval, the line from each child's eyes to Santa's head box must be blocked.
2. A walk-budget check: distance divided by time is at most 0.45 m/s for the family.
3. No character holds one spot for more than 12 s, except the window act and planned watching.
4. No camera set-up is used more than twice unless the repeat is deliberate.
5. A mouth-activity check against the singer map.
6. A brightness floor on faces in every shot.
7. A check that the intro and end card are present.
8. A muted 2-frames-per-second sheet must tell the story without sound.

## 2. Direction options

Scores are 1 to 5. For cost, 5 means no paid assets.

| Option | Idea | Story | Learn | Emotion | Beauty | Feasible | Cost | Total |
|---|---|---|---|---|---|---|---|---|
| A Night village adventure | Arrival, footprints, clues, tree; Santa unseen until the end | 4 | 4 | 3 | 4 | 4 | 5 | 24 |
| B Home to village | Lit window, then out through the door | 4 | 3 | 4 | 4 | 3 | 5 | 23 |
| C/D One village, several zones | House, shop, stable, plaza as linked stops | 3 | 3 | 3 | 4 | 4 | 5 | 22 |
| E Child's-eye mystery | Over-shoulder shots, clue close-ups, reactions | 3 | 4 | 4 | 3 | 4 | 5 | 23 |
| F Hide-and-seek | Santa moves between spots | 4 | 3 | 4 | 3 | 3 | 5 | 22 |
| G1 (mine) **The Surprise We Share** | The viewer, then Mommy, are let in on Santa's surprise. The children follow a trail that gets shorter every chorus. Santa lights the great tree, and the children find him under its star. | 5 | 5 | 5 | 5 | 3 | 5 | **28** |
| G2 (mine) Snow-globe night | The girl shakes a snow globe, the camera dives into the village, and the ending pulls back out | 4 | 2 | 4 | 5 | 2 | 5 | 22 |

G2 is rejected: refractive glass and a change of scale are hard to build, and 1-3-year-olds may not know which world is real.

**Chosen: G1 as the spine,** built on A/D's village of zones, B's window opening and E's camera grammar.

Why G1 is strongest:
- **The viewer is in on the joke.** Children aged 1-5 love knowing more than the characters ("He's there! Look down!"). This turns "Can you spot him over there?" into a real question for the viewer at home. The tree they find him under is built in code (section 7).
- **Every "Santa's here!" is true on screen.** Nothing announces him before he is shown.
- **Mommy stops being passive.** She leads the song, and at verse 2 she alone sees Santa and agrees to keep his surprise.
- **Progress you can see.** The distance between the family and Santa shrinks every chorus: the sky, a whole village, a shop corner, a stable wall, a tree trunk, face to face.
- **Lighting tells the story.** The film starts in cool blue hour and ends in the warm gold of the tree Santa lights.
- **The music drives the movement.** Each chorus is travel (searching) and each verse is a stop (discovering).

## 3. World plan

**One continuous village**, compact enough for real toddler walks: about 18 m of family path. It feels large because the lanes turn corners and there are three layers of background. x is east and z is south, in metres. All positions are rough first blocking, to be tuned with the sightline and walk-budget checks.

```
 z  x: -12      -10   -8  -7  -6     -4.5  -2.5 -1.5   0          +3.8        +9.5   +11
 -6   hill terraces: 8 hazed cottages, fir forest, church gable, moon WSW, stars
 -4.5                                          [ STABLE  x 0..+3.8 ] lantern      bench
 -2  [ HOME  bay W(-10) door D(-8) ] [fir   ] [TOY SHOP] alley  sleigh+deer along   * GREAT TREE
 -1.0  (facade line, picket hedge)    clump F  window S   C  yard  south wall; hay   (+11,-2) h 7 m
0   ===== lane =================================  stone wall    rack at corner K    PLAZA
 +0.6                                                + fir        (+3.8,-0.8)        final marks
 +3.5  ~~~~ fir row ~~~~ meadow gate (-9.8) ~~~~                                     (+9.5,+0.8)
 +4.5  MEADOW, landing L (-10,+4.5)
 +8    back track (reindeer and sleigh, off-screen) -----> enters the plaza from the south-east
 camera side: snow banks, one framing fir, nothing tall
```

| Zone | Contents | Used (song s) |
|---|---|---|
| Z1 Home | Gabled cottage with a bay window. The window seat is low enough for toddler eyes (lesson). A shallow room box is behind the glass (lamp, framed picture, small indoor tree). Red round-top door with a wreath, porch lantern, picket fence | 3-29 |
| Z2 Meadow and lane | Landing meadow behind a fir row. A boot-print trail along the lane. A clump of three big firs with a lamp hides the lane beyond the house | 5-33 |
| Z3 Toy shop | Striped awning. A lit window display with four toys (teddy, rocking horse, drum, toy train). The train moves only during verse 2. Side alley lamp. A 1.3 m snowy stone wall plus a fir hide the yard from the lane | 30-52 |
| Z4 Stable yard | Timber stable with a red door, a warm lantern and a hay rack at the south-east corner K. Sleigh and reindeer parked along its south wall | 48-94 |
| Z5 Plaza | 7 m great tree on a low stone ring with four light bands and a star. Four big plain presents on its west side. Bench, one lamp | Visible over roofs from Z2 on; final from 94 |

**Camera rule (adopted from the draft):** the camera stays south of the action looking north, within about 50 degrees. The journey always moves screen-right. Exceptions:
- The window point-of-view shots look south.
- "Secret side" shots show Santa from behind his hiding place. Every one of them keeps the occluder's edge in frame (corner, wall or trunk), so toddlers see that he is behind something.

**Light per act.** Start around exposure 1.14 and front key 2.7, then judge. Faces always get a warm key from the camera side, and no coloured light falls on skin.

| Act | Song s | Sky | Warm key source | Accent |
|---|---|---|---|---|
| 1 Home | 0-27 | Cobalt to lilac horizon, big soft moon WSW (rim) | Window and door spill | Gold sleigh trail |
| 2 Lane and shop | 27-47 | Periwinkle, first stars | Lamp posts, shop window | Toy display glow |
| 3 Stable | 47-91 | Deeper blue, moon rim on the reindeer | Lantern amber | Bells glint |
| 4 Plaza | 91-144 | Deep blue, stars | The tree, growing band by band | The star |

Lights:
- One shadow-casting light (moon). One warm fill that follows the shot. At most two point lights per zone.
- Bulbs and windows are emissive with halo sprites.
- The tree gets one warm light whose strength steps up with each band.

**Background movement:**
- About 220 large, slow snowflakes, none closer than 1.5 m to the lens.
- Chimney puffs, only in wide shots.
- Bells swing like pendulums only when the reindeer moves.
- The toy train runs only during verse 2.
- Tree bulbs glow steadily, with no twinkle.
- Nothing else moves behind an action.

**Keep clear:**
- The lane, with a 1 m ring around every mark and walk.
- Nothing between the camera and a face.
- No round, red or brown shapes near a spot the viewer is asked to search (lesson: in V1 a sack read as a head).
- The bottom 30% of the frame, for captions.

## 4. "Santa's here" versus the reveal

The song announces "Santa's here!" six times, starting at 15 s, so the plan separates two audiences:
- **The viewer sees Santa on every "Santa's here!"** Each time he appears whole, upright and smiling, closer to the family than before, doing something new.
- **The children's search gets closer in clear steps:**
- Chorus 1: sparkles in the sky.
- Chorus 2: nothing; the boy just misses him.
- Chorus 3: the sleigh.
- Chorus 4: the reindeer and its bells.
- Verse 4: the mitten.
- Chorus 5: a glimpse of red going behind the tree, and the first lights.
- Final chorus: his boots, then Santa himself, with the star.

| "Santa's here!" (song s) | What the viewer sees |
|---|---|
| 16.4 | Santa, just landed, walks toward the camera and waves |
| 35.7 | Peeks from the toy-shop alley, smiles at the camera |
| 55.0 | Hides at the stable corner, winks |
| 74.0 | Listens to the children laughing, hand on heart |
| 92.0 | His mitten on the trunk lights the first band |
| 121.96 | Face to face with the family; the star lights |

**There are no partial peeks.** Santa is never hat-only or eyes-only, and never crouched behind a rail. When he is hidden, he is fully hidden by a real corner, wall or trunk, standing naturally. The secret-side shots prove that.

**Safety:** Santa's finger-to-lips "surprise" gesture goes only to Mommy, as one adult to another about a surprise for her children that is revealed in minutes. Toward the viewer he only waves and winks, so he never asks a child to keep a secret.

## 5. Singer map, listening, character arcs

**Lead singer: Mommy, on every lyric line.** One high voice (310-350 Hz) is equally plausible for a woman or a child. Mommy as lead:
- fixes the "passive mother" problem;
- matches the verses, which are a caregiver's questions and pointing-out ("See that mitten?", "Which way…?");
- is what makes verse 2 work, because she describes the Santa only she can see.

**The children learn the song as the film goes** (toddlers join the hooks first):

| Section | Who mouths |
|---|---|
| Chorus 1 | Mommy only |
| Chorus 2 | Boy joins "Ho, ho, ho!" |
| Chorus 3 | Girl joins "Ho, ho, ho!" too |
| Choruses 4 and 5 | Both children also sing "Where, oh where?" |
| Final chorus (112-124.2) | All three sing every line, the "Santa's here" note held to its end |
| Verses | Mommy only |
| Instrumental (95.3-106.4 wordless line included) | All mouths rest |

- **Santa never mouths.** A high voice is wrong for him. He laughs with his body: belly bounce, shoulders, closed smiling lips.
- **Mommy's face must be readable:** 3/4 or better on at least one line of every section. Keep singing shots at medium-close, not extreme close-up (spelling-based visemes). Time the visemes to the word times in `../CUE-SHEET.md`.
- **Fallback if the user hears a child:** the girl becomes lead and the structure stays. At verse 2, the girl sees Santa and keeps the surprise for her brother, and Mommy reacts without singing.
- **Open item for the user's ear:** does the intro have audible sleigh bells? If yes, the girl's head-lift at 6.2 lands on the first bell; if not, on the first melodic phrase.

**Listening rules:**
- When Mommy sings, the children look at her on the first word: eyes lead, the head follows 0.15-0.3 s later. Then they look at the thing she names.
- When the children sing, Mommy watches them with a proud smile.
- Listeners blink at phrase ends and give small nods on bar starts, each with its own size and delay. No two heads ever move together; offsets are 0.2-0.5 s.

**Fixed actions for the same words** (copyable, and safe near big toddler heads; nothing raised beside the head):
- "Where, oh where?": palms up at waist height, look left then right.
- "Over there": one slow point at the real target.
- "Ho, ho, ho!": both hands on the tummy, three small knee bounces.
- "The bells are near": head tilt with one finger raised (listening).
- "Santa's here!": arms open at chest height. Used in the final chorus.
- While walking, only gaze and one arm move. The full action is done standing still.

| Character | Personality and want | Arc | Signature behaviour |
|---|---|---|---|
| Girl (~4, the noticer) | Careful, observant; wants to work it out | Wonder, focused curiosity, delight, tenderness, joy | First to see the sleigh in the sky, the toe direction, the sleigh and the mitten. Traces the trail on the glass. First to offer a gentle palm |
| Boy (~3, the enthusiast) | Bouncy, imitates; wants to be first | Excitement, puzzled (just misses Santa), delight, pride, joy | First out of the door, first to sing "Ho, ho, ho!". Looks a beat late at verse 2. Counts the tree bands on his fingers. **Spots the boots and finds Santa** |
| Mommy (lead singer, guide) | Warm, playful, protective; wants them to discover it themselves | Anticipation, complicity, calm guidance, moved | Kneels at the window, opens the door, keeps the surprise, kneels to show gentle hands at the reindeer, hand to heart at the star, shares a knowing smile with Santa |
| Santa | Jolly, unhurried, kind; wants to bring light and joy and care for his friend | Merry arrival, playful surprise, tenderness (the pat), grateful meeting | Belly laugh, peekaboo wave, heel-toe "show", tiptoe gait, kneels to child level. Always smiling, always in warm light |
| Reindeer (one) | Gentle, curious, a helper | Proud flier, hungry muncher, shy peek, curious sniff, blissful under the pat, guide to the tree, trusting nuzzle | Ear flicks, slow blinks, looks back at the children, shakes its bells, breath puffs |

One reindeer is enough: the lyric says "a reindeer's head", toddlers can follow one animal, and quality matters more than a team.

## 6. Shot list (0-144.16)

Before the song: intro card `assets/brand/v2/07-intro` (5 s), then a 0.4 s dip into shot 1.

Key: M = Mommy, G = girl, B = boy, S = Santa, R = reindeer. [M], [M+B] and so on = who lip-syncs. EL = camera eye height in metres. L1-L4 = light acts. Every transition is a clean cut unless stated. Family walk speeds are 0.35-0.45 m/s.

| # | Time | Lyric [singer] | Where | Action, gaze, face | Camera / light | Learning · risk |
|---|---|---|---|---|---|---|
| 1 | 0-3.4 | intro | Village from the meadow's south-east | Warm windows, dark great tree over the roofs. 1.0-3.2: the sleigh's lantern glint and reindeer silhouette cross the moon right to left, descending. Title lettering 0.4-3.0 in the sky | Extreme wide, slow crane down EL 6→4; L1 | Night, moon. Title clear of moon and sleigh; sleigh at least 5% of frame width |
| 2 | 3.4-5.6 | intro | Sky over roofs | Hero flight: S seated (pelvis on seat, boots on floor, reins in both mittens), belly laugh. R in a slow bounding canter; shafts rigid; bells swing; gold trail | Side medium-wide tracking at sleigh height; moon rim, lantern key on S | Santa, sleigh, reindeer pulling. Seat contact, shafts clear of flanks, rein ends |
| 3 | 5.6-8.2 | intro | Bay window, outside | G kneels on the window seat. A gold glow crosses her face (6.2); eyes then head follow it up. Brows up, lips part (wonder), palms to the glass | Medium close, EL 1.1, 5% push; warm interior key | Looking up. No reflections; window bars (mullions) clear of the face |
| 4 | 8.2-10.66 | Where is Santa? Where, oh where? [M] | Window | M comes in and kneels beside G (8.2-9.0), sings to her with a playful head tilt. B climbs on at G's other side (9.0-10.2), palms up | Medium three-shot from outside, locked; L1 | "Where" gesture. Three faces unblocked in a 2.4 m bay; kneel on the seat |
| 5 | 10.66-12.84 | Can you spot him over there? [M] | G's point of view through the window | Sleigh circles low and glides down behind the fir row. Touchdown hidden (12.0); a soft snow-and-sparkle puff rises. G's pointing hand enters low left (11.2) | POV, slow tilt down; L1 | Sky to ground. Flight path at least 0.5 m clear of firs and roofs |
| 6 | 12.84-14.9 | Ho, ho, ho! The bells are near [M] | Meadow behind the firs | Sleigh slides to rest (13.1). R trots 3 strides and halts, shakes its head: bells swing. S laughs with his body, rises, steps onto the gold side step (13.9-14.9) | Medium-wide, EL 1.0, slight push; lantern | Bells. Stopping gait; stand-up from the seat; boot on the step, no penetration |
| 7 | 14.9-17.7 | Look who's coming! Santa's here! [M] | Meadow gate, looking north-west | S steps down (15.2), walks toward the camera, peekaboo wave to the viewer on "here" (16.4). Behind him across the lane: the lit window, three faces gazing UP at the sparkles | Medium-wide, low; pan with him; L1 | The viewer knows. Children's gaze set to the sky; Santa's walk at 1.2 m/s, no foot slide. R must not start moving in this shot |
| 8 | 17.7-19.75 | (breath) | Lane before the window | S crosses the foreground left to right along the hedge. The children above still look up. B's eyes begin to drift down (19.3) | Medium-wide from the lane's south edge, locked | Up versus down comedy |
| 9 | 19.75-21.4 | Footprints in the fluffy snow, [M] | Lane | Insert: deep fresh boot prints, heel and toe clear, toes pointing right. S's boots leave frame right (19.9) | Low close, lateral dolly right; window spill grazes the prints | Footprints. Each print appears only after its boot lifts |
| 10 | 21.4-23.3 | (…snow) [M] | Window | Both children look down: G gasps, B presses his nose to the glass. M sings, watching their faces | Medium-close two-shot over the sill, EL 1.0 | Discovery; mother listening |
| 11 | 23.44-26.9 | Which way do those footsteps go? [M] | Window | M close, singing the question. G traces the trail on the glass left to right (24.0-25.2); B's head follows her finger. G looks to M (25.4); M nods toward the door. The children climb down and move right (25.0-27.4) | Medium close, then hold as they exit right; L1 | Direction: toes point the way. Finger on glass within 5 mm |
| 12 | 27.0-29.85 | Where is Santa? Where, oh where? [M] | Front door, lane | Door swings in (27.5). B steps out first, G beside the trail, M holds the door then follows, singing. At the prints, B does palms up and looks left, then right | Medium-wide, EL 0.9; door spill, L2 lamps begin | "Where" gesture. Door clear of bodies; walk beside the prints, never on them |
| 13 | 29.85-31.9 | Can you spot him over there? [M] | High, south-east of the clump | Family small at left following the trail round the clump. Beyond the shop corner, S (small, red, alley lamp) waits at the side door | High wide, EL 6, locked; L2 | The viewer spots him. Sightline blocked; Santa at least 5% of frame height |
| 14 | 32.15-33.82 | Ho, ho, ho! The bells are near, [M+B] | Lane by the clump | They stop. B sings "Ho, ho, ho!" with tummy bounces (the first child singing). G giggles at him. Both tilt their heads to listen; M smiles at B | Medium front, EL 0.9 | Walk-to-stop blend; B's three "o" shapes |
| 15 | 33.92-36.75 | Look who's coming! Santa's here! [M] | Shop alley (secret side) | S peeks round the corner toward the lane (corner edge in frame left, family tiny beyond), turns to the camera, peekaboo smile (35.7). The family reaches the shop window by 37.5 | Medium, EL 1.3; alley lamp | Secret-side convention. Hat never visible from the lane |
| 16 | 36.75-38.0 | (gap) | Inside the toy display | The children's faces lit gold through the glass; the toy train circles in soft foreground; joy. M behind them | Camera in the display looking out, EL 0.9; shop light is the key | Toys. Clean glass; train path clear |
| 17 | 38.0-41.75 | Red hat, black boots, what a show, [M] | Shop corner, from M's eye-line | S leans out: red hat first (38.0). Steps fully out on "black boots" (39.1). Hands on belly, small jolly heel-toe tap (39.6-41.4) | Medium-full, EL 1.5; slow tilt from hat to boots 38.9-39.6; L2 | Red, hat, black, boots. Standing foot planted |
| 18 | 41.75-44.4 | Santa waves a big hello! [M] | Shop front | M close: surprise (brows up, hand to chest), singing. Reverse at 42.6: S's big slow wave to her, then finger to lips and a nod toward the children | M close, then S medium; L2 | Waving; a surprise between adults. Coat stretch: wave no higher than the shoulder |
| 19 | 44.4-46.75 | (hello!) [M] | Shop front, wider | M waves back small at chest height, nods, smiles. B turns (45.0) just as S ducks back (44.9). B sees the empty corner, looks up at M, puzzled; M shrugs playfully. G is still enchanted by the toys | Medium-wide, EL 1.0 | "Just missed him". Sightline from B blocked from 44.9 |
| 20 | 46.75-48.95 | Where is Santa? Where, oh where? [M] | Lane, S to C (2.2 m) | G spots new tiptoe prints (shorter stride) going round the corner, points down and leads. M sings while walking | Side tracking medium-full, EL 0.9 | Following a trail. Walk facing within 25° of the path |
| 21 | 48.95-50.86 | Can you spot him over there? [M] | High over the stable roof | Family rounding the wall end. In the yard: the sleigh (rear toward them), R at the hay rack. S tiptoes round corner K (49.2-50.6). G spots the SLEIGH and points (50.0) | High wide, EL 5; L2 to L3 | Sleigh found. Only three things in frame; sightline |
| 22 | 51.05-52.8 | Ho, ho, ho! The bells are near, [M+B+G] | Wall end C | Stop: both children sing "Ho, ho, ho!" (G joins) with tummy bounces, then listen: bells tinkle beyond the sleigh | Medium front | Repeat, with growth |
| 23 | 53.05-55.7 | Look who's coming! Santa's here! [M] | Plaza side of the stable (secret) | S, back to the east wall, peeks at the children nearing the sleigh (corner edge in frame, dark tree behind him), turns, slow wink (55.0) | Medium, EL 1.4; lantern plus moon rim | Tree seeded. Tiptoe settle; no slide |
| 24 | 55.7-59.3 | Two long ears peek round the sleigh, [M] | Behind the sleigh (C to R, 1.7 m, by 56.5) | Over the sleigh's high curled back two leaf-shaped ears rise (57.4) and flick (58.2), antler tips behind. The children freeze, eyes wide; B bounces on his toes | Low medium, EL 0.85, locked; guessing pause 57.4-59.1 | Guess the animal. Ears must read as deer in a solid-black silhouette test |
| 25 | 59.3-61.0 | (…round the sleigh) [M] | Same axis, wider | R's head comes round the side of the sleigh back (neck turned about 90°), friendly eyes on the children, a wisp of hay in its mouth; joy | Medium-wide | Reveal. Head at least 5 cm clear of the sleigh |
| 26 | 61.0-65.15 | Santa's reindeer munching hay! [M] | R close, then the family | R's face 3/4: slow chew (about 1.2 Hz), hay wisp shortens, blink, ears relaxed, breath puff. 63.0: the family walks along the sleigh's side to the shafts (2.4 m, 60.5-66.2), laughing; M sings | R close, then medium tracking; L3 | Reindeer, eating hay. Hay fixed to the jaw; 0.4 m from the sleigh |
| 27 | 65.2-67.62 | Where is Santa? Where, oh where? [M; G+B on "Where, oh where?"] | Beside the shafts | M kneels (65.4-66.2) and shows a flat open palm, low. G copies. R turns its head back and lowers its nose to her palm, stopping 4 cm away; breath puff | Medium side, EL 0.8 | Gentle hands with animals. Nose-to-palm gap 3-5 cm; antlers at least 0.4 m from heads |
| 28 | 67.62-69.82 | Can you spot him over there? [M] | Behind R's head | R lifts its head and looks forward at corner K. The children's eyes follow its look (G first, B 0.4 s later). The corner shows a lantern and the hay rack, nothing else | Over R's neck, then a slow pan to K, EL 1.1 | Following a gaze; gaze targets match |
| 29 | 70.02-71.74 | Ho, ho, ho! The bells are near, [M+B+G] | Beside R | R shakes its head gently: the collar bells jingle right in front of the children ("the bells are near!"). Tummy bounces, singing, laughter | Medium-close, bells in foreground right | Where the bell sound comes from. Antler swing no more than 10° |
| 30 | 71.76-74.68 | Look who's coming! Santa's here! [M] | Secret side of K | S listens to the laughter, hand on heart, eyes closing happily, then a warm look to the viewer | Medium close, EL 1.5 | Warmth. Santa's generated face can't do much: act with eyes and head tilt |
| 31 | 74.68-77.4 | See that mitten, soft and red? [M] | Children's side, toward K | R is back at the hay rack. From round the corner a red mitten with a fluffy white cuff slides into view (75.9) and hovers near its forehead. G sees it first: gasp, points (76.6). M's knowing smile | Medium-wide, EL 0.9 | Mitten, red. Mitten about 0.22 m against a 0.30 m head; never over the eyes |
| 32 | 77.4-79.54 | (…soft and red?) [M] | Mitten | Insert: thumb, soft wool, fluffy cuff, the red sleeve and wrist clearly attached; a tiny hover before the pat | Close, shallow depth of field, EL 1.0 | "Soft". Mitten attached to the arm |
| 33 | 79.54-83.9 | Santa pats a reindeer's head. [M] | Plaza side of K (Santa's side) | The full pat (section 7): look, smile, shoulder, elbow, wrist; contact 81.2, second pat 82.2. R closes its eyes and leans in, ears ease back. Withdraw 83.0-83.9 | Medium two-shot, S 3/4, R's head in profile, EL 1.2; L3 | Kindness to animals. Contact within 5 mm, no penetration; at least 3 cm from eyes, ears and antlers |
| 34 | 83.94-86.5 | Where is Santa? Where, oh where? [M+B+G] | Children's side | G turns to M: "it's him!" (joy). They walk round K (2.8 m, 84.2-90.5) singing; palms up as they arrive | Side tracking, EL 0.9; L3 to L4 | Excitement, together |
| 35 | 86.5-88.84 | Can you spot him over there? [M] | From K, looking east | The plaza opens: the great tree, and a red figure slipping behind its trunk (86.8-88.2). G's pointing arm enters low left | Over the shoulder with G's cheek visible, EL 0.9 | The children's first glimpse. Santa readable when small; no back of head filling the frame |
| 36 | 89.05-90.84 | Ho, ho, ho! The bells are near, [M+B+G] | Plaza edge | Tummy bounces facing the tree; R jingles behind them, also looking at the tree | Medium front | Repeat |
| 37a | 90.98-92.2 | Look who's coming! [M] | Behind the tree (secret) | S's mitten on the trunk among the low branches; warm light spreads from his hand along band 1 | Close, EL 1.0 | Cause and effect: Santa lights the tree |
| 37b | 92.2-93.96 | Santa's here! [M] | Plaza | Band 1 glows (ramp 0.8 s); the family's faces turn warm | Wide, family foreground left, tree right; L4 | First light. No flash |
| 38 | 93.96-99.5 | instrumental | Plaza | Walk to the tree (K to marks, 4.9 m, 94-110). R walks alongside pulling the sleigh, 0.9 m from B. Band 2 at the bar near 97.5; B holds up two fingers | Wide crane up EL 1.5→4, side-front; L4 | The reindeer leads, the sleigh follows. Four-beat walk; hooves locked; sleigh clears the stable wall |
| 39 | 99.5-105.5 | wordless line | Plaza | Side tracking: M holds G's hand (optional), B beside R's shoulder looks up at it and it looks down at him. Band 3 near 101.5; B shows three fingers | Side tracking, medium-full, EL 0.9 | Counting. Hand-hold contact measured, or drop it |
| 40 | 105.5-109.0 | instrumental | Plaza | Close on the children slowing, lit by the tree, wonder. Band 4 near 106.5; B shows four fingers, beaming | Close, slow push | Count to four. Finger poses |
| 41 | 109.0-112.12 | instrumental | Tree | Low view of the whole tree: four bands lit, star dark. Family stops at its marks; R and the sleigh stop at right | Low wide, slow tilt up to the dark star | The dark star is the question |
| 42 | 112.12-114.2 | Where is Santa? Where, oh where? [all three] | Tree front | All sing; palms up; staggered looks around the tree | Medium three-shot, tree soft-focus lights behind; tree is the key | Final question. Three mouths in time |
| 43 | 114.2-116.26 | Can you spot him over there? [all] | Under the tree | B spots two black boots under the lowest branches at the tree's east side and points. His payoff | Low over-the-shoulder beside B (profile and point), EL 0.5 | Callback to "black boots". Boots clear; body hidden behind the trunk |
| 44 | 116.4-118.24 | Ho, ho, ho! The bells are near, [all] | Tree front | Tummy bounces, then a listening tilt; R shakes its bells at the right | Medium-wide | Repeat |
| 45 | 118.24-119.56 | Look who's coming! [all] | Tree side | S steps out from behind the tree into the warm light, two slow steps, smiling | Wide, EL 1.0 | Branches clear of S |
| 46 | 119.56-121.96 | (pause) | Children | B's mouth opens into a round "oh!" of wonder, then joy. G clasps her hands under her chin. M at frame edge, hand to heart, a knowing smile to S | Close two-shot, slow push | Reaction before the payoff. These mouths are expressions, not singing |
| 47 | 121.96-124.2 | Santa's here! (held) [all] | Tree | Star lights (121.96-122.8 soft ramp). S opens his arms (moderate, below the shoulder). The children start toward him (122.3) | Hero wide at child eye level, slow push; brightest moment | Meeting. Santa's coat stretch; star in frame |
| 48 | 124.2-129.5 | voice tail to 127.5 | Tree | S kneels on one knee (124.4-126.0). The children stop at arm's length (0.6 m). He waves "a big hello" to them (127.0); B waves back first, then G. Mouths closed after 127.5 | Medium, EL 0.9 | Greeting at child level. Belly-thigh clipping in the kneel |
| 49 | 129.5-135.0 | outro | Tree | R steps in beside S (1.2 m) and lowers its head. S pats once (the validated pat, contact 131.0). G offers a flat palm, as M showed her; R nuzzles it (contact 133.0), eyes closing. B giggles; M kneels behind the children | Medium close, EL 0.9 | The gentle-hands payoff. Contact measured |
| 50 | 135.0-139.5 | outro | Tree | Group: S kneeling, children, M kneeling, R behind. M and S exchange a smile (135.3). Everyone waves goodbye to the viewer, each at their own tempo | Wide group, level EL 1.0 | Goodbye. No overlaps |
| 51 | 139.5-144.16 | last notes | Village | Waves slow down. Crane up past the lit star into the moonlit snowy sky, mirroring shot 1. Hold the star for the last 1.2 s | Crane EL 1→9; dip through soft white into end card B (5 s) | Calm ending. No motion jump on the last frame |

**Walk budget (family):**

| Walk | Distance | Time (song s) | Speed |
|---|---|---|---|
| Door to shop window | 3.9 m | 27.8-37.5 | 0.40 m/s |
| Shop window to wall end | 2.2 m | 46.8-51.0 | 0.52 m/s |
| Wall end to sleigh rear | 1.7 m | 52.8-56.5 | 0.46 m/s |
| Sleigh rear to shafts | 2.4 m | 60.5-66.2 | 0.42 m/s |
| Shafts round corner K | 2.8 m | 84.2-90.5 | 0.44 m/s |
| K to the tree marks | 4.9 m | 94-110 | 0.31 m/s |

The shop-to-wall walk is over the 0.45 m/s check; shorten it during blocking (about 1.9 m) or extend the walk window.

**Santa's off-screen walks:** about 1.2 m/s, brisk and jolly. The tiptoe sections are about 0.8 m/s.

**Reindeer's off-screen route:** meadow to stable by about 45 s. It must stay out of every camera view in shots 8-21 and out of every character's sightline.

## 7. Design notes

**Meshy: zero calls recommended.** Everything below is code-built in new opt-in V2 engine files, and V1 stays unchanged. If the code-built reindeer fails its still-image gate, the only paid quote would be one reindeer: a preview image (3 credits) plus image-to-3D (30). Rigging it would need the studio's skin-weight joint mapping (the kitten route), and it would lose the jaw and eyelid control the munch and the pat need. So code-built is better on function.

| Asset | Route | Why |
|---|---|---|
| Reindeer | Code (`Santa2Deer.js` as base) | Jaw, lids, ears and four-leg control are required |
| Sleigh and harness | Code | Exact seat, floor and shaft attachment points |
| Mitten | Code | Simple shape; worn on the real hand bone |
| Tree, village | Code, instanced | Lights must be controllable; memory limits |

**Reindeer (one function of time, one pose input)**
- **Size, relative to the cast:** shoulder about 0.9 times the girl's height (about 0.85 m). Head top at Mommy's chest. Antler tips below Mommy's chin. Body length about 1.1 m.
- **Body:** deep chest, high withers, slimmer hips, short upturned white tail. Coat warm caramel with a cream belly, bib, muzzle and rump. Velvet sheen; no fur simulation. Torso and neck are continuous lofted surfaces with no capsule seams.
- **Head:**
- rounded skull and a tapered muzzle;
- **dark brown nose, not red** (avoid any Rudolph association);
- big dark eyes with highlights, upper and lower lids;
- a jaw for chewing;
- small brow-shadow arcs.
- **Ears:** leaf-shaped, about 0.16 m, set sideways at 55-70 degrees from vertical, cream inside. They are "long" but never rabbit-like.
- **Antlers:** soft velvet, three rounded tines each side, about 0.35 m tall and narrow, so they don't crowd the frame or clash with the children.
- **Legs:**
- Front: shoulder, elbow tucked behind, knee (carpus) that folds backward when lifted, cannon, fetlock, split dark hoof.
- Hind: hip, stifle forward near the belly, hock pointing back, cannon, fetlock, hoof.
- Use a two-bone solve plus a fetlock and hoof orientation rule, with joint swellings.
- **Gaits:**
- Walk: four-beat sequence (left hind, left fore, right hind, right fore), about 65% of the cycle on the ground, stride about 0.32 m at 0.35-0.4 m/s. A hoof on the ground stays locked in place. A head nod on each front footfall. Ease in and out over two strides; finish square.
- Turns: step through a shallow arc, never spin on the spot.
- Flight canter: about 1.0-1.1 s cycle. The front pair gathers and reaches, the hind pair follows a third of a cycle later, the back flexes and the body rises about 4 cm. On approach, the cycle slows toward 1.3 s.
- **Idle and acting:**
- Breathing and weight shift (one hind hoof resting); blinks; separate ear flicks; tail twitch.
- Breath puffs as sprites.
- Chewing at about 1.2 Hz with the hay wisp fixed to the jaw.
- Head aimed at targets: hay rack, a child's palm, Santa, a gaze point.

**Sleigh**
- Classic swan sleigh, about 2.0 m long and 1.1 m wide. Two gold runners with curled fronts on real struts. A gold side step on the left strut at about 0.3 m.
- Closed S-curved side panels with **no openings**. The side dips lowest at the seat for stepping out.
- High curled back (about 1.1 m above the ground, tall enough to hide the reindeer's head until it peeks). A front dash with a curl and a small gold lantern.
- **Colours:** deep crimson lacquer with clearcoat and raised gold scrollwork (sculpted, not painted strokes). The **interior and seat are moss-green velvet**, so Santa's bright red coat separates from the sleigh.
- A cloth sack with ribbon-tied presents on the rear deck only.
- **Sizes come from Santa's measured rig:**
- seat height above the floor equals his seated knee height;
- seat depth at least his thigh length;
- knees bent about 90-100°, boots flat on the floor with the footboard angled about 10°;
- side panel top at his lower chest, so his forearms can rest on it.
- Measure his skin against the seat, floor and both panels from the side and from above before animating.

**Harness (rigid, so it cannot pass through the body)**
- A padded red collar at the neck base with five gold bells that swing like pendulums (about ±15°, damped).
- A red saddle pad with a girth band. The band is a ring following the body surface at a fixed position, 1 cm out.
- **Two curved wooden shafts with gold caps** run from brackets on the sleigh front (about 0.45 m high) to tug loops on the saddle pad. They pass outside the flanks with at least 6 cm clearance through every gait. The sleigh hinges at the loops in pitch and yaw.
- A bridle as fixed straps on the head, with rings at the muzzle.
- **Reins:** two tubes from the bit rings, through rings on the saddle, to Santa's mittens. Sag is computed from a fixed length each frame. When Santa is out, the rein ends hang on a dash hook.
- **The reindeer stays harnessed all film.** On the ground the sleigh follows like a trailer (it turns along the path the reindeer has taken), so the pull is visible at walking pace in shots 38-41.

**Flight and landing, step by step (song s)**
1. 0-3.4: one path spline. The sleigh enters from the frame edge, never popping in, and crosses the moon. It follows the reindeer along the path at the shaft spacing. Pitch at most 12°, bank at most 10°.
2. 3.4-10.5: passes over the roofs and the house, then makes one wide, gentle descending circle over the meadow. The path stays at least 0.5 m from every roof, fir and chimney (check by sampling the whole path).
3. 10.5-12.0: final glide at about 8°. The reindeer slows its canter, reaches its forelegs forward and tucks its hind legs; the sleigh tilts 3° nose-up.
4. 12.0: hooves touch first, runners 0.3 s later. Snow-and-sparkle puff.
5. 12.0-13.1: the sleigh slides about 1.5 m while the reindeer trots 3 strides, walks 2, and stops square. The sleigh rocks back 1.5° and settles.
6. Sparse gold trail throughout; flakes about 0.2 m, fading in 1.5 s.

**Santa's step-out (13.2-15.2)**
1. Reins to the hook. Hands on the side rail (13.2).
2. Lean forward and rise; pelvis leaves the seat; standing on the floor by 13.9.
3. Turn 60° toward the low side.
4. Left boot steps over onto the side step (14.2-14.6), right hand still on the rail.
5. Step down to the snow (14.8-15.2). Weight moves over the planted foot.

Every frame must show no leg passing through the panel.

Fallback: start shot 6 framed so he is already on the step, but the engine still plays every phase (no teleport).

**Mitten (one design, worn all film)**
- About 0.22 m long. A rounded, slightly flattened palm pouch. A separate-looking thumb at about 35°, blended at its base. A thick fluffy white cuff: a rounded ring with soft noise.
- Matte red wool with a fine knit texture, matching his coat trim.
- It rides the real hand bone; the thumb part follows the thumb bone. The bare fingers are curled and shrunk inside, and a skin check confirms no fingertip pokes through.
- This replaces V1's separate sleeve-and-mitten prop.

**The pat (verse 4; repeated in shot 49)**
- Place Santa's mark so his shoulder-to-forehead distance is about 0.8 of his measured arm length. Add a small spine lean; never stretch the arm.

| Step | Song s | What happens |
|---|---|---|
| 1 | 79.6 | Eyes then head turn to the reindeer (eyes lead by 0.15 s); he smiles (lids half-close, cheeks lift) |
| 2 | 80.2 | Weight shifts to the near foot; 8° lean toward the corner |
| 3 | 80.3-81.1 | Shoulder lifts 10° first, then the elbow bends and opens; wrist stays within ±15-25°, palm down. The mitten arcs to a hover 8 cm above the contact pad |
| 4 | 81.1-81.25 | Descends along the head surface onto the pad: forehead midline, below and between the antler bases, above the eyes. Palm squashes about 3% |
| 5 | 81.2 | The reindeer reacts: lids close over 0.3 s, head lifts 1.5-2 cm into the hand, ears rotate back 20°, tail flicks |
| 6 | 81.25-82.9 | 5 cm stroke toward the antler bases (stays at least 3 cm below them), lift 3 cm, second pat at 82.2, rest |
| 7 | 83.0-83.9 | Withdraw back along the approach arc. The reindeer's eyes reopen at 83.4 and its head follows the hand 3 cm |

Check every frame from 80.3 to 83.9:
- mitten within 5 mm of the head at contact, never inside;
- at least 3 cm from eyes and antlers, at least 2 cm from ears;
- wrist and forearm within the anatomy limits.

**The tree:**
- 7 m tall, drooping scalloped tiers with snow caps (instanced, three branch-cluster shapes).
- Four separate bands of warm white-gold bulbs with dark gaps between them, plus gold baubles and a few red bows.
- A gold star. Band and star brightness ramp over 0.8 s or more, with no flashing.
- The lowest branches sit about 0.4 m up, so the boots show on the east side, away from the presents.

**Village beauty, where the effort goes:**
- Every house has a different width, roof pitch and number of storeys.
- Thick rounded snow rolls on roofs with icicle beads.
- Mullioned windows with warm graded interiors; stone bases, timber trim, chimneys.
- Firs come in three drooping shapes, each leaning slightly differently.
- Three depth layers: a framing fir or fence, the action, then bluer hazed hills.

**Footprints:** real dents in the snow: a displaced strip about 2.5 cm deep, a blue-violet floor and a bright raised lip, lit by low grazing light. Santa's boot print is about 0.30 m with a heel. Prints are spawned from his actual foot-plant times.

**Build order and gates:**
1. Still images of the reindeer (with silhouette test), the sleigh with Santa seated, the tree and the home.
2. Motion tests:
 - reindeer walk, canter, munch and pat;
 - Santa stand-up, step-out, brisk walk, tiptoe, kneel and wave;
 - Mommy's lip-sync and the children's "Ho, ho, ho".
3. Grey block-through of all 52 shots with the sightline and walk-budget checks, plus a muted story review.
4. Dressing and lighting.
5. All checks, then render.

If time runs short, cut in this order: the hand-hold, the boy's finger counting, chimney puffs, shot 49's nuzzle. Never cut: the flight, the window act, the walks, the pat, lip-sync, the tree bands and star, the cards.

## 8. Most likely ways this looks bad, and how to prevent each

| Risk | Prevention |
|---|---|
| The night looks muddy; faces dim or blue | Warm key from the camera side in every shot. Snow luminous periwinkle, never grey. Brightness floor checked on face crops at full resolution, per act |
| Everything glows and the image washes out | High bloom threshold. Only light sources bloom. One hot warm source per frame. No twinkling |
| Village or sleigh still look like blocks (V1) | Spend on silhouettes: bevels, snow rolls, raised gold trim, haze, depth of field. Approve the home, sleigh and tree stills before any animation |
| Reindeer looks like jointed sausages, a toy or a rabbit | Continuous surfaces. Black-silhouette test. Footfall order and hoof locking. Head nod tied to footfalls. Two-stride eases |
| Flight looks like a toy on a wire | The sleigh follows on the same path. Canter matched to speed. Bank and tilt follow the path. Reins sag. Eased descent |
| Santa's generated face looks flat beside the code-built children | Keep him at medium distance. Act with eyes, head and belly. No mouth close-ups (the beard covers it) |
| Lip-sync looks like a puppet | Medium-close shots at most. Visemes hand-timed to the word times. Vowel-dependent opening. Check 15+ mouth crops, walking and still. Mouths fully closed in gaps |
| Three mouths for one voice sound wrong to parents | Group singing only on the hooks and in the final chorus. The user listens and can set the children to "hooks only" |
| The "secret side" confuses toddlers | The hiding object always in frame, the family visible beyond it when possible. Santa always smiling and warm |
| Characters crab-walk or slide | The existing walk turns only halfway to its heading: start and end facing within 25° of travel. Measure planted-foot drift; walk-budget check |
| Hands go into big heads | No hands near the head in any copied action. Gestures at waist or chest. Anatomy check on all four humans |
| The hiding fails at a single frame | Sightline raycast over every hiding interval; adjust the marks, not the camera |
| Snowflakes or bulbs flicker at 4K | Flakes at least 6 px, bulbs at least 8 px, steady glow, nothing smaller than a pixel |
| Glass hides faces in the window act | No reflections on the glass, frost only at the edges, window bars clear of faces |
| Coat stretches or clips on Santa | Arms open below the shoulder and wave beside it. Test the kneel early. Fallback: a deep lean |
| Repeated compositions creep back | Every chorus's "spot him" wide is shot from a new place. Set-up reuse check |
| The laptop runs out of memory | Instancing, merged static meshes, one shadow light, cheaper far scenery. Measure the heaviest tree shot early. Segmented detached render |
| The paper coordinates are wrong on screen | They are blocking only. Keep the story beats and lyric times; move marks freely in grey block-through |

## 9. Changes from the earlier draft

**Kept from the draft (genuinely good):**
- One reindeer, rigid shafts, zero Meshy calls.
- Chorus as travel, verse as discovery (we reached this independently).
- Palms-up "where?" and tummy-bounce "Ho, ho, ho". I replaced my own hand-above-brows look, because a hand near a big toddler head risks clipping.
- The camera-south, screen-right journey rule.
- Real-dent footprints, walked beside, not through.
- The engine fact that walk facing must stay within 25° of travel.
- Tree bands, and the star on "Santa's here".
- Snowflake limits. The "no position held over 12 s" and muted-review checks. Still-image gates.

**Changed or rejected:**
- **Lead singer: girl only → Mommy leads and the children join the hooks.** This fixes the passive mother, powers Mommy's verse-2 complicity, and gives a learn-to-join arc. The girl remains the fallback.
- **Santa "unaware", meeting and waving to the children at 34-45 s → hidden until the final chorus.** In the draft the children have found him by 45 s, so "Where is Santa?" is empty for 80 s. Replaced by the viewer-knows structure and steadily closer glimpses.
- **Tree bands lit by clues (footprints, etc.) → lit by Santa's mitten on the trunk, then counted during the walk.** A toddler can see the cause; the counting (1-4) is kept.
- **Dropped mitten returned by the boy → the mitten is the patting hand.** The draft splits verse 4 into two focal points and needs a held prop and a handover (grips are only partly supported). It also shows Santa's bare generated hand, which V1 had to cover. Kindness is carried instead by gentle hands with the reindeer, paid off in the nuzzle.
- **Tiny map (3.4 m tree, 3.6 m from the home) → a 7 m landmark tree visible over the roofs,** and a compact path with real corners so the search is genuine.
- **Family outdoors from 8.2 s → a 19 s window act.** It adds the "look up / look down" comedy and the finger-on-glass trail, and uses the house properly.
- **No sit-to-stand → Santa's step-out is shown,** using a side step built into the sleigh. The brief asks for transitions; there is a fallback framing.
- **Reindeer unharnessed when parked → harnessed all film,** so the ground pull is visible and the final group includes the sleigh.
- **Reindeer shoulder 0.72 m → about 0.85 m,** so its ears can peek over the sleigh back while staying below Mommy's face.
- **Added:** the sightline raycast and walk-budget tools; the safety rule that "shh" goes only to Mommy; the dark-brown, non-red nose.

**Files relevant to the plan:**
- C:\Users\atcha\OneDrive\Desktop\Projects\Production Studio\projects\ep33-where-is-santa\v2\BRIEF.md
- C:\Users\atcha\OneDrive\Desktop\Projects\Production Studio\projects\ep33-where-is-santa\CUE-SHEET.md (word times for the visemes)
- C:\Users\atcha\OneDrive\Desktop\Projects\Production Studio\client\src\engine\Santa2Set.js and Santa2Deer.js (drafts to adapt to this map and these specs)
- C:\Users\atcha\OneDrive\Desktop\Projects\Production Studio\docs\learnings\scenes.md ("Where Is Santa?" and Orange Peel lessons)
- C:\Users\atcha\OneDrive\Desktop\Projects\Production Studio\docs\learnings\story.md ("What worked" for multi-character stories)
