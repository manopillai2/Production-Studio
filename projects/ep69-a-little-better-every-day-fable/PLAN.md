DIRECTOR MODEL: Fable 5.2 (claude-fable-5-2)

# PLAN: A Little Better Every Day (ep 69), "The Flower Week"

Abbreviations: T = Teo, N = Nico, A = Ama, B = Baby Bunny, Td = Teddy. G = group framing (children 55-75% of frame height), M = medium (character 65-80%), CU = whole head, forehead to chin, INS = insert with no person in front. Times are song seconds from `music/words.json`.

## 1. Concept

One week in a real family home and its fenced garden. Along the sunny house wall stands the **Week Flower Bed**: seven real plants with stems, each with one plain wooden day sign (one icon plus the day name). Each verse opens on that day's sign and closed bud, the children do the day's habit, and the bud opens. "A little better every day" becomes something a toddler can see and count: 0 to 7 flowers. The Baby Bunny copies every habit in its own bunny way (second story thread). The film ends on the next morning, New Year's Day, with all seven in bloom.

Rule of the film: **a cut to a day sign means a night has passed; everything else is walked.** Inside a day, journeys are shown.

Signature move for the title line ("the Grow"): crouch small on "little", rise on "better", arms open high on "day". Easy for toddlers to copy; it returns bigger in each chorus.

### Alternatives considered (1-5; asset cost 5 = cheapest)

| Direction | Story | Learning | Emotion | Beauty | Feasibility | Asset cost | Total |
|---|---|---|---|---|---|---|---|
| A. The Flower Week (own): seven day signs, a flower opens per habit, bunny copies | 5 | 5 | 4 | 5 | 4 | 3 | 26 |
| B. Sticker calendar on the playroom wall, a sticker per day | 3 | 5 | 3 | 3 | 5 | 4 | 23 |
| C. One real day, morning to night, days only as captions | 4 | 2 | 4 | 4 | 4 | 4 | 22 |
| D. Toy train with seven wagons, one habit object loaded per day | 4 | 4 | 4 | 3 | 2 | 2 | 19 |
| E. Bunny as pupil: the children teach the bunny each habit, no board | 4 | 3 | 5 | 3 | 3 | 4 | 22 |

Chosen: A, taking from E the bunny that copies each habit and from C the light that moves from morning to moonlit night within the week. Challenge to A: twelve visits to the flower bed could feel repetitive. Answer: day-sign inserts are plain and frontal (learning); bloom inserts are short, at a 3/4 angle, each with a different small event (alone, bunny watching, bubble, bunny nose touch); Saturday and Sunday open inside the recap bridge as its climax. B was rejected as indoor and flat, D for a hard prop with little habit value, C because it does not teach day names.

## 2. Cast and look

Children stay cartoon-cute with drawn friendly faces (CAST-08: round open eyes, no teeth, no lashes); the world is believable.

| Who | Age read | Build and look | Role and arc |
|---|---|---|---|
| Teo (T) | toddler, 0.90 m, head ratio 0.40 | curly mop, oatmeal jumper, teal dungaree shorts, white canvas shoes; pyjamas at Sunday (sky-blue top, moon-print trousers) | the littlest: watches, tries, gets there; owns the watering can and Teddy; falls asleep on Sunday |
| Nico (N) | about 4, 1.08 m | round blue glasses, freckles, lilac tee, navy shorts | the helper: turns the tap, carries the plate and the basket |
| Ama (A) | about 5, 1.15 m | braids with mint bows, coral pinafore, white tee, mint socks | the leader: shows each habit first, points, counts |
| Baby Bunny (B) | 0.24 m sitting | cream-white, caramel saddle and ear tips (`babybunny64`) | copies each habit; touches buds with its nose; the comic thread |
| Teddy (Td) | 0.32 m | oatmeal plush, cornflower foot patch (`teddy63`) | Teo's companion; tidied on Saturday, hugged on Sunday |

No adults (keeps the frame at child height; nothing an adult would do is needed).

Cast files (0 Meshy credits):
- Use the newest approved builds of Teo, Ama and Nico with five-finger hands in everyday clothes (MOVE-09). If only the ep 63 builds (26 bones, mitten hands) exist in these clothes, rebuild `teo69`, `ama69`, `nico69` on the ep 66 rig v3 pipeline (71 bones, five fingers, `projects/ep66-silent-night/chars/`) with the ep 63 outfits (`outfit63.py`). Fallback if the rebuild fails: ep 63 GLBs as they are; say so in the report.
- Teo's pyjamas: `storage/media/episode-64-cast/v3/teo64.glb` (59 bones). Swap the whole GLB only on the cut to shot 44 and back on the cut to shot 47.
- Every character needs its `rig` clip row before the first render (CAST-05).

World look: ep 63 plants (oak, hawthorn hedge, lawn tufts, buttercup, daisy, clover: copy `Sheep63Flora.js` patterns), real rooms with four walls, real furniture proportions, matte paint, wood grain, tiles, woven rug. Near-white light everywhere (SCENE-02).

### Environments and map (x east, z south; lens mostly south of the action looking north)

```
 north wall z -4.2
 +-----------+-------------+---------+------------+
 | KITCHEN   | PLAYROOM    | BATH    | BEDROOM    |
 | counters N| rug, chest, | vanity N| bed along N|
 | child     | low shelf   | +mirror | window N   |
 | table S   | door S      | tub E   | (moon)     |
 +-----------+----DOOR-----+---------+------------+ z 0 (south wall, per-shot hide list)
 x -5.0    -2.0   porch    1.4      3.2          6.2
                   |        [== WEEK FLOWER BED ==]  x 1.2..6.2, z 0.25..0.60
   wash stand      | path       Mon Tue Wed Thu Fri Sat Sun
   (x -3.4, z 2.6) |
   LAWN (x -1..3, z 3..6)        OAK + swing (x 4.6, z 5.6), sapling (x 3.4, z 5.0)
 ---picket fence + gate (x -0.3, z 9), hedge beyond, bunting on the fence---
```

- **Week Flower Bed**: raised wooden planter 5.0 m long, soil top 0.30 m, front ledge 0.14 m. Seven stations at 0.74 m pitch (wide, so a single-sign close-up shows no neighbour). Each station: a plant (stem 0.22 m with two leaves, bud at 0.52 m, bloom 0.16 m across) and behind it a white sign on a stake, sign 0.30 x 0.34 m, bottom edge 0.62 m (above the open bloom, never covered). Sign = one flat icon (0.20 m) plus the day name in rounded dark-navy letters (0.06 m). Nothing else on it. No roof over the bed. The interior hide list also hides the bed when the lens is south of the bathroom or bedroom.
- Blooms: Mon red, Tue orange, Wed yellow, Thu pink, Fri purple, Sat blue, Sun white.
- **Bathroom**: vanity rim 0.80 m on the north wall, wide mirror above (0.95-1.75 m), one tall tap, three cups; a wooden step bench (step 0.15, top 0.30, 0.9 m long) for Ama and Nico and a toddler tower with rails (platform 0.42) for Teo; bathtub on the east wall with a stool and a rubber duck; towel hooks and a frosted window on the south wall. Standing heights on the steps: Ama mouth about 1.16, Nico 1.09, Teo 1.05: a near-level row in the mirror.
- **Garden wash stand** (a real children's garden sink): wooden frame, shallow enamel basin (rim 0.42 m, 0.08 deep), brass tap on a post at the east end (spout 0.60 m), soap bar in a dish, towel on a hook, a log seat beside it. Children stand on the north side facing south to the lens.
- **Kitchen**: adult counters and a window on the north wall; in front a child table (top = Teo's standing elbow, about 0.34 m: measure) with two chairs (seat tops from the measured knees: Nico 0.147, Ama 0.156). Teo stands at the east end.
- **Playroom**: woven rug, wooden toy chest (lid held open), low shelf (0.45 m), a low stool, six toys only: three soft blocks, a wooden train, a picture book, the little ball.
- **Bedroom**: bed along the north wall, headboard west, puffy quilt, pillow; window (1.2 x 1.1 m) on the north wall east of the pillow with a large full moon in it; bunny basket on the rug at the foot of the bed.
- **Garden**: oak (ep 63 tree), a small sapling in a soil ring beside it (the "small" tree), big ball 0.30 m, little ball 0.08 m, picket fence with gate, coloured flag bunting on the fence (no lettering). Lawn flowers on the action lawn capped at 0.17 m.

## 3. Opening 30 s plan

The song has a 10.2 s instrumental lead-in that cannot be cut (STORY-03), so "singing by 2-5 s" is not possible. Instead the first 10 s carry a complete small event: interaction, reaction and payoff (MOVE-09, ep 68 lesson). The title lettering (`look.title_text`) gives the song identity from frame 0.

| Time | What the viewer gets |
|---|---|
| 0.0-3.4 | Subject at once: three children and the bunny already at the flower bed, moving on the beat. Teo holds the yellow watering can; the bunny hops in to his feet by 1.5 s. Title on screen. |
| 3.4-6.8 | Interaction: Teo waters the Monday bud; the bunny sits up tall and sniffs it. |
| 6.8-10.2 | Reaction and small payoff: the bud wiggles and one leaf unfurls (not open yet: a promise). The bunny's ears pop up; the children laugh and turn to the lens. |
| 10.2-13.3 | Singing starts on the first word, to the lens. Reward: Nico tugs a cord and the coloured bunting swings up along the fence. |
| 13.3-15.9 | Discovery: Ama shows the row of seven signs: seven things to learn. |
| 15.9-18.5 | Gentle surprise and imitation: Teo stomps on "feet", wiggles fingers on "hands"; the bunny thumps a foot too. |
| 18.5-22.8 | "Let's explore": hand in hand up the path to the porch; the home is revealed while walking toward the lens (no empty establishing view). |
| 22.8-30.6 | Participation: clap on each "every day", then a turn each on "sing, smile, laugh, play". |
| 30.6-33.8 | The Grow move, taught for the first time: a reason to wait for it again. |

## 4. Shot list (0 to 185.2 s)

One action per row on its lyric word. Every sung row shows at least two children singing as a group, except action moments where a mouth is busy (brush, bite, drink, yawn) and the plain sign inserts.

| # | Time (s) | Lyric | Objective and the one action | Who does what (each different) | Props | Camera | Gaze, expression, reaction |
|---|---|---|---|---|---|---|---|
| 1 | 0.0-3.4 | (instrumental) | Subject and song at once: the bunny joins the children at the buds | T holds the can in both hands, bounces; A kneels and pats soil at Tuesday's plant; N holds Td up to "see"; B hops in from the right to T's feet | watering can, 7 buds, signs | G, frontal 3/4 from the south-west, children beside the stations, not in front of signs; slow push | all look at B then at the Monday bud; open smiles; T delighted |
| 2 | 3.4-6.8 | (instrumental) | Teo waters the Monday bud | T tilts the can, water falls on the soil; B sits up tall and sniffs the bud; A and N lean in | can, water stream, Monday plant | M on T and bud, B low left; static | T tongue-tip concentration, eyes on the bud; B nose twitch |
| 3 | 6.8-10.2 | (instrumental) | The bud wiggles and a leaf unfurls | B ears pop upright; T gasps, hands to cheeks; N laughs; A turns to the lens and beckons | Monday plant | M-G, slight pull to include all | surprise then laughter; at 9.6 all look into the lens |
| 4 | 10.2-13.3 | Happy New Year, come and play | Sing to the viewer; bunting goes up | A waves "come"; N pulls the cord (bunting rises behind); T waves with the free hand; B hops a half circle | bunting, cord | G frontal, eye height 0.8 m; static | to the lens, big smiles, brows up |
| 5 | 13.3-15.9 | Something new to learn today | Ama shows the seven signs | A points along the row; N counts on fingers; T tiptoes to look; B on the ledge end | 7 signs | oblique row, Monday near, children on the lens side at the Monday end, beside; slow track 0.3 m | A looks at signs then lens; curiosity |
| 6 | 15.9-18.5 | Little feet and little hands | Stomp on "feet", wiggle on "hands" | T stomps twice then wiggles fingers high; A taps toes; N claps hands; B thumps a hind foot | none | full-body M on T, A and N behind left and right in 3/4 | T looks at his feet, then hands, then lens; giggle at B's thump |
| 7 | 18.5-22.8 | Let's explore our happy land | Walk hand in hand to the house | A and N hand in hand, T toddles beside holding A's other hand; B hops ahead on the path | path, porch, house | G retreating in front of the walkers, house and tree behind; wide only here | look ahead and at each other; excited |
| 8 | 22.8-30.6 | Every day, every day / We can learn a little way / Sing and smile and laugh and play | Clap on each "every day", then one turn each | claps at 23.7 and 24.9 (all, different heights); "little way": three small steps on the spot; "sing" A cups hands round the mouth; "smile" N fingers to cheeks; "laugh" T belly laugh; "play" B jumps | porch step | G frontal on the lawn before the porch; slow 4 degree pan left to right following the turns | to the lens; each watches the one whose turn it is |
| 9 | 30.6-33.8 | A little better every day | The Grow move, first time | all crouch (31.0), rise (31.3), arms open high (32.8); T slightly late, copies A | none | G, low lens 0.6 m, slight tilt up with the rise | T looks at A to copy, then proud at the lens |
| 10 | 33.8-36.2 | (gap) | Go indoors: walk through the open door | A first, N second, T last waving back at the lens; B hops over the threshold | door, porch | G 3/4 from the south-east, door frame behind them, faces in profile to 3/4 | T looks back at the lens and waves |
| 11 | 36.2-38.1 | Monday, Monday | Plain Monday sign and closed bud | nobody | sign: toothbrush icon + "Monday" | INS frontal, static, sign 45% of frame height | n/a (morning light) |
| 12 | 38.1-41.6 | here we go / Brush our teeth from top to low | Heads rise at the mirror, then brush top to low | A, N then T (last, curls first) step up; each lifts a brush; strokes up at "top" (40.6), down at "low" (41.2); T in small circles | 3 brushes (red, blue, yellow), 3 cups, tap | see-through mirror view from the north wall, G of three heads and hands, tap below the mouths; static | eyes to their own mirror image (the lens); cheerful; N watches T kindly |
| 13 | 41.6-44.2 | Brush, brush, shiny white | The bunny "brushes" too | B on the tub stool rubs its front teeth with both paws on each "brush" (41.6, 43.0); duck beside it | stool, rubber duck, tub | M on B, child height, bathroom tiles behind | B eyes wide, whiskers forward; one blink |
| 14 | 44.2-47.0 | Keep our little smiles so bright | Brushes into cups, three bright smiles | A and N drop brushes in cups; T has a foam dot on his nose; A wipes it with a fingertip; glint on "bright" (46.4) | cups, foam dot, glint | mirror view, tighter G | closed-lip beaming smiles (no teeth); T crosses eyes at the dot, then laughs |
| 15 | 47.0-49.3 | (gap) | Monday's flower opens (count 1) | nobody; the red bloom opens in 1.2 s, petals settle | Monday plant | INS 3/4, shallow focus, six buds soft behind | n/a |
| 16 | 49.3-51.0 | Tuesday, Tuesday | Plain Tuesday sign and bud | nobody | sign: two hands with bubbles + "Tuesday" | INS frontal, static | n/a (midday light) |
| 17 | 51.0-54.5 | time to play / Wash the little germs away | Muddy palms, then the tap runs | all show muddy palms to the lens (51.1-51.9); N turns the tap lever (52.0): water runs; T steps to the basin and puts both hands under; A picks up the soap | mud-pie pans, wash stand, tap, soap | G from the south, basin low in frame, tap at the east edge, nothing before hands | "uh-oh" faces at the mud, then eager; T looks at the water |
| 18 | 54.5-57.3 | Soap and water, rub, rub, rub | Soap, then three rubs | A gives the soap to T (54.5); T rubs palms on 56.5, 56.8, 57.1; foam grows; N waits with the towel | soap, foam, water | M on T, hands and face both in frame, lens 0.9 m high looking 12 degrees down | T eyes on his hands; A nods along; N smiles |
| 19 | 57.3-59.8 | Little fingers, scrub, scrub, scrub | Fingers scrub; the bunny washes its face | N scrubs with laced fingers on 58.8, 59.3, 59.6; T rinses and holds up clean hands; A dries hers on the towel; B on the log seat washes its face with both paws | towel, log seat | G, B at frame left on the log, clear of hands | T proud at his clean palms, shows the lens; laughter at B |
| 20 | 59.8-62.2 | (gap) | Tuesday's flower opens (count 2) | B on the ledge end watches, ears up; a soap bubble drifts past and pops | Tuesday plant, bubble | INS 3/4 from the other side than shot 15 | B follows the bubble, blinks at the pop |
| 21 | 62.2-64.0 | Wednesday, Wednesday | Plain Wednesday sign and bud | nobody | sign: child with arms up + "Wednesday" | INS frontal, static | n/a |
| 22 | 64.0-67.5 | stretch up high / Reach your fingers to the sky | Arms up, fingers to the sky | all stretch up (64.2); on "sky" (67.0) A on tiptoe, N fingers spread, T leans back to look up and wobbles | lawn, open sky | full-body G, low lens 0.5 m, slow tilt up so the sky fills the top third on "sky" | look up at their fingers and the sky; T open-mouthed wonder |
| 23 | 67.5-70.2 | Bend down low and touch your toes | Each touches toes in their own way | A folds from the hips; N squats and holds his shoes; T squats low and pats his toes twice; B flattens on the grass | lawn | full-body G, 3/4 from the south-east, lens 0.45 m so faces stay visible | look at toes; T peeks up at the lens and grins |
| 24 | 70.2-73.2 | Up and down, that's how it goes | Up, down, up with a jump | up (70.2), down (71.1), jump on "goes" (72.4): A and N jump, T does his little two-foot hop; B hops | lawn | full-body G frontal, static | joy; eyes to the lens on the jump |
| 25 | 73.2-74.7 | (gap) | Wednesday's flower opens (count 3) | nobody; quick opening (0.8 s) | Wednesday plant | INS 3/4, three blooms in line | n/a |
| 26 | 74.7-79.8 | Every day, every day / We can learn a little way | Follow-the-bunny parade round the oak | B leads in hops; A skips; N marches with high knees; T toddles fast at the back; claps on each "every day" | oak, sapling, swing (still) | G leading the parade on a slow arc, faces to the lens | they watch B; laughing |
| 27 | 79.8-82.4 | Sing and smile and laugh and play | Play at the tree: peek-a-boo | T peeks round the trunk at B (peek on "laugh"); A twirls on "smile"; N hop-claps on "play" | oak trunk | G, trunk at the frame edge, never before a face | T squeals at B; B ears back then forward |
| 28 | 82.4-88.2 | A little better every day / (gap) | The Grow move at the flower bed, then count three blooms | walk the last two steps in; Grow (82.9 to 84.6); in the gap A points at blooms 1, 2, 3 and each bobs as she points; T claps; N holds up three fingers | 3 blooms, 4 buds | G from the south-west, children beside the bed at the Thursday end, blooms and signs clear | pride; A looks at each bloom then the lens |
| 29 | 88.2-89.7 | Thursday, Thursday | Plain Thursday sign and bud | nobody | sign: apple + "Thursday" | INS frontal, static | n/a (afternoon light) |
| 30 | 89.7-93.5 | yummy food / Healthy snacks to feel so good | The fruit plate arrives at the table | N walks two steps from the counter and sets the plate down, then sits; A (seated) rubs her tummy; T (standing at the table end) reaches both hands toward the plate; B waits by T's feet | plate with 2 apples, apple slices, carrot sticks; jug; 3 cups | G from the south, table low, kitchen counters and window behind | eyes on the plate; anticipation; A looks to the lens on "yummy" |
| 31 | 93.5-96.0 | Crunch an apple, take a bite | Bite the apple on its words | A lifts the apple in both hands, bites on "crunch" (93.5): bitten apple, cheek chews; N bites a slice on "bite" (95.6); T watches A and copies the chew with nothing | apple (whole to bitten), slice | M two-shot A and N, T's face at the right edge | A eyes shut with pleasure for a beat; N nods |
| 32 | 96.0-98.7 | Drink some water, feel just right | Teo drinks with both hands | T lifts the two-handled cup from the table to his mouth (96.0-97.4), sets it down, sighs "ahh"; B nibbles a carrot stick by his feet; A and N sing | two-handled cup, carrot | M on T with the table edge, B at lower left | T eyes over the cup rim to the lens; content smile |
| 33 | 98.7-101.1 | (gap) | Thursday's flower opens (count 4) | nobody; a butterfly lands on the new bloom | Thursday plant | INS 3/4 | n/a |
| 34 | 101.1-102.6 | Friday, Friday | Plain Friday sign and bud | nobody | sign: big ball and little ball + "Friday" | INS frontal, static | n/a |
| 35 | 102.6-106.3 | look and see / Big and small around the tree | Big tree and small tree | N shades his eyes and looks (102.6); A spreads her arms at the oak on "big" (103.7); T crouches by the sapling and pinches finger and thumb on "small" (104.5); tilt up the oak on "tree" (105.9) | oak, sapling | G with both trees, low lens; slow tilt up 8 degrees | A looks up the trunk; T looks at the sapling then at A |
| 36 | 106.3-109.0 | Big round ball and little ball | Big ball up, then little ball up | A lifts the big ball overhead (106.3-107.7); T raises the little ball on "little ball" (107.9); N points from one to the other | big ball 0.30 m, little ball 0.08 m | M two-shot A and T side by side, both balls against the sky | A puffs her cheeks at the weight; T proud |
| 37 | 109.0-112.1 | We can learn about them all | Roll the big ball; the bunny pushes the little one | A squats and rolls the big ball to N, who stops it with two hands; B noses the little ball to T, who squats and picks it up | both balls | full-body G, 3/4 from the south-east | eyes follow the balls; T laughs at B |
| 38 | 112.1-113.4 | (gap) | Friday's flower opens (count 5) | B on the ledge touches the bud with its nose; it opens | Friday plant | INS 3/4, B beside the stem, sign clear | B sneezes softly, ears flop |
| 39 | 113.4-115.1 | Saturday, Saturday | Plain Saturday sign and bud | nobody | sign: toy box + "Saturday" | INS frontal, static | n/a (late afternoon) |
| 40 | 115.1-118.6 | toys away / Keep them safe for another day | The messy rug; everyone starts | N lifts the basket by its handle; A squats to the blocks; T picks Td up off the stool; B sniffs the train | 3 blocks, train, book, little ball, basket, chest, shelf, stool | wide G of the rug from the south (the "before" frame) | "oh dear" then eager; looks at the toys |
| 41 | 118.6-121.2 | Pick them up and put them there | Pick up on "pick", put in on "put" | A picks a block (118.6-119.8) and places it in the chest (120.2-121.2); N sets the basket on the shelf; T seats Td on the shelf; B pushes a soft block to the chest | chest, shelf | M on A at the chest, N and T behind at the shelf in 3/4 | eyes on the hands and the target; T pats Td's head |
| 42 | 121.2-123.9 | A tidy room shows we care | The tidy room (same frame as shot 40) and a high five | A and T high five; N hands on hips, proud; T takes Td back in his arm and yawns | tidy rug, closed chest | wide G, same lens as shot 40; window light lower | pride; T's yawn starts the bedtime mood |
| 43 | 123.9-125.7 | Sunday, Sunday | Plain Sunday sign and bud at dusk | nobody; first star above the wall | sign: crescent moon + "Sunday" | INS frontal, static, dusk sky, near-white key | n/a |
| 44 | 125.7-129.4 | moon so bright / Hug your teddy, say goodnight | Point at the moon, hug Teddy, wave goodnight | T (pyjamas, sitting up in bed) turns and points at the moon (125.8-127.1), turns back and hugs Td (127.1-128.3); A and N at the bedside wave on "goodnight"; B sits in its basket | bed, quilt, Td, moon in window | G from the south-east: T right of centre, moon large in the window upper right, siblings left in 3/4; static | T looks at the moon (profile, under 1 s), then cheek on Td; soft smiles |
| 45 | 129.4-132.2 | Close your eyes and rest your head | Yawn, eyes close, head to the pillow | T yawns (129.6), eyes close (130.4), sinks back onto the pillow (131.7); A smooths the quilt with two palms | pillow, quilt | M on T, slow push 0.2 m | T sleepy, lids slow; A tender |
| 46 | 132.2-137.1 | Snuggle in your little bed / (gap) | Everyone settles; the night passes | T asleep, Td under his arm; B yawns, curls up, lids close; A and N tiptoe out, finger to lips; in the gap the lens drifts to the window: the moon sinks, the sky turns morning blue | basket, window, moon | G then slow move to the window (the one long calm shot) | calm; N looks back once and smiles |
| 47 | 137.1-142.4 | Monday, Tuesday, Wednesday too / Thursday, Friday, sing with you | Recap: travel along the row, each bloom answers its name | nobody in front; each bloom bobs and its sign tips forward a little on its word (137.1, 138.4, 139.0, 139.8, 141.0); on "sing with you" the lens reaches the children (day clothes) standing beside the Saturday station, singing; T holds Td | 5 blooms, 2 buds | INS track west to east at sign height, steady 0.55 m/s, ends as G | morning light; children look from the row to the lens |
| 48 | 142.4-145.0 | Saturday and Sunday come | The last two flowers open | Saturday's bud opens on 142.4; B touches Sunday's bud and it opens on 144.0; A gasps, N points, T bounces | Sat and Sun plants | M-G from the south-west, children on the lens side at the far east end, beside | surprise and delight; eyes on the blooms |
| 49 | 145.0-147.5 | Seven days of learning fun | All seven in bloom (count 7) | all three jump and cheer beside the row; B hops along the ledge | 7 blooms, 7 signs | oblique row, Sunday near, Monday far; children at the near end beside | cheering to the lens |
| 50 | 147.5-150.3 | Up and down, big and small | Four words, four shapes | all reach up (147.5), fold down (148.5); A makes herself big, arms wide (149.2); T curls up small (149.6); N shows big then small with his hands | lawn | full-body G frontal | playful; T peeks out from his "small" |
| 51 | 150.3-154.6 | We can learn and love them all / (gap) | Group hug | A and N side hug; T hugs Td and leans on A; B hops into the middle; in the gap B shakes its ears, all laugh and spring apart to dance | Td | M-G, slow push | affection; eyes closed for one beat, then laughter |
| 52 | 154.6-162.4 | Every day, every day / We can learn a little way / Sing and smile and laugh and play | Celebration dance, each child a different dance | T bounce, clap, stomp; A clap, hop, twirl; N step-touch and wiggle; claps land on each "every day"; on "play" A and N join hands and side-step while T lifts Td high; B jumps through | bunting, 7 blooms at the side | full-body G frontal on the lawn, slow arc 10 degrees; flower bed in the left background | to the lens and to each other; big joy |
| 53 | 162.4-165.9 | A little better every day | The Grow move, biggest: the flowers sway with it | all crouch, rise, arms high on "day" (164.5); the seven blooms lean toward them; soap bubbles drift up | blooms, bubbles | G, low lens, tilt up with the rise | proud, to the lens |
| 54 | 165.9-170.9 | Happy New Year, hip hooray / Learning something new each day | Cheer on "hooray", then show the seven | all cheer and jump on "hooray" (167.5); N sweeps a hand along the seven flowers on "each day"; B on the ledge | bunting, 7 blooms | G frontal, then 5 degree pan toward the row | elated; N looks along the row |
| 55 | 170.9-174.0 | Little dreams and skies of blue | Look up to the blue sky | T hugs Td cheek to cheek on "dreams"; all look up on "skies"; tilt up to blue sky, two small clouds, bubbles | sky, bubbles | G in the lower half, tilt up 15 degrees | dreamy, soft smiles, eyes to the sky |
| 56 | 174.0-179.3 | Happy days for me and you | "Me" to the chest, "you" to the viewer | all put a hand on the chest on "me" (177.4) and point to the lens on "you" (178.7); B looks at the lens | none | G, closer (children about 72%), static | direct, warm, to the lens |
| 57 | 179.3-185.2 | (tail) | Final hold: wave goodbye | all wave (different waves); at 183.9 B flops one ear and blinks; T blows a kiss; end text from `look.end_text` | 7 blooms in a row behind, clear of the heads | G hold, no pullback; flowers placed from this camera | affection, to the lens; nobody mouths the faint tail word |

57 shots, 19 of them short plain inserts; the 38 performance shots average about 4 s and the important interactions hold 3 s or more.

## 5. Movement table

Age profiles: Teo = toddler, Nico and Ama = child. Most ids exist only in motion v2, so every shot carries `motionVersion: 'v2'` (name it in the delivery note). Bunny and Teddy are not in the human catalogue; the bunny is pose-keyed from the bones and poses in `projects/ep64-twinkle-twinkle/chars/CAST.md` in its own animal module.

| Shot / time | Character | Age profile | Action | Catalogue id or NEW | Emotion | Props and contacts |
|---|---|---|---|---|---|---|
| 1, 4, 8, 52 | Teo | toddler | bounce, clap, stomp on the beat | dance-toddler | emotion-happiness-child | claps: palms meet on the "every day" words |
| 2 | Teo | toddler | tilt the watering can with both hands | NEW (easy): pour-can-toddler, built on teddy-toddler's two-hand hold | emotion-curiosity-child | both palms on the can (handle and body), gap 1.5 cm or less; water stream ends on the soil |
| 3 | Teo | toddler | both hands to the cheeks | h65-cheeks-mira (toddler profile) | emotion-surprise-child | palms on cheeks, not into the face |
| 4, 57 | Ama, Nico, Teo | child, toddler | wave | h65-wave-mira; captured wave_short, wave_big for variety | emotion-happiness-child | none |
| 4 | Nico | child | pull the bunting cord down | NEW (easy): arm reach and pull, standing | emotion-excitement-child | right hand closed on the cord knot; cord follows the hand |
| 5, 28, 54 | Ama, Nico | child | point at a sign or bloom | h65-point-kai (child profile), captured point_direction | emotion-curiosity-child | pointing hand on the target's side |
| 5, 12 | Teo | toddler | rise on tiptoe | h65-tiptoe-kai | emotion-curiosity-child | none |
| 6 | Teo | toddler | stomp twice, wiggle fingers | dance-toddler (stomp section) + NEW (easy) finger wiggle | emotion-happiness-child | feet planted between stomps |
| 7 | Ama + Nico | child | walk hand in hand | h65-hold-walk-mira-tobi | emotion-excitement-child | palm to palm, gap 1.5 cm or less |
| 7, 26 | Teo | toddler | toddler walk; quick toddle | walk-toddler; captured s63_toddle_quick | emotion-excitement-child | in shot 7 his hand in Ama's (reach checked: his hand at 0.30 m, hers at 0.40 m) |
| 8 | Ama | child | cup hands round the mouth | h65-cup-mira (both hands variant: NEW easy) | emotion-happiness-child | hands beside the mouth, never over it |
| 8, 14 | Nico | child | fingertips to cheeks | h65-cheeks-mira | emotion-happiness-child | fingertips touch |
| 8 | Teo | toddler | belly laugh | captured f62_belly_laugh, laugh | emotion-happiness-child | none |
| 9, 28, 53 | all | child, toddler | the Grow: crouch, rise, arms open high | NEW (medium): grow-rise = captured r60_squat_rise + h65-cheer-mira / h65-cheer-kai | emotion-excitement-child | feet planted; fallback: h65-cheer only |
| 10, 30, 47 | all | child, toddler | walk (shown journeys: door, counter to table, to the bed) | walk-child, walk-toddler | emotion-happiness-child | walk 0.6 m/s or less, turns 95 deg/s or less, own lane each, 0.38 m apart or more |
| 12 | Ama, Nico | child | step up the two-step bench | stairs-up-child | emotion-happiness-child | feet on step 0.15 then 0.30 |
| 12 | Teo | toddler | climb the toddler tower holding the rail | stairs-up-toddler | emotion-excitement-child | hand on the rail, same foot leads |
| 12, 14 | Ama, Nico, Teo | child, toddler | brush teeth: up on "top", down on "low"; Teo small circles; brush into the cup | NEW (medium): brush-teeth | emotion-happiness-child | brush gripped in the right hand; bristles 0-1 cm from the closed lips, never inside the head; left hand on the vanity rim; the brush drops into its own cup |
| 14 | Ama | child | wipe the foam dot from Teo's nose | NEW (easy): fingertip touch | emotion-affection-child | index tip to his nose tip, gap 1 cm or less, then away |
| 17 | all | child, toddler | show both palms | h65-openpalm-mama (child and toddler profiles) | emotion-surprise-child | mud decals on the palms |
| 17 | Nico | child | turn the tap lever | NEW (easy): reach and quarter turn | emotion-calmness-child | palm on the lever; water starts on the turn |
| 18 | Ama to Teo | child, toddler | hand the soap over | captured m61_give_object_R, m61_receive_object (hand-over pattern of give-teddy) | emotion-affection-child | soap held, eye contact, contact then release |
| 18, 19 | Teo, Nico | toddler, child | wash: hands under the stream, rub palms x3, lace and scrub fingers x3, rinse | NEW (medium to hard): wash-hands | emotion-curiosity-child | palm to palm 0-1 cm; hands 8 cm under the spout, above the rim so the lens sees them; foam grows with each rub and is gone after the rinse. Fallback: rub only (no laced fingers), fingers shown by spreading them under the water |
| 19 | Ama | child | dry hands on the towel | NEW (easy) | emotion-calmness-child | both hands on the hanging towel, towel moves with them |
| 22, 50 | Ama, Nico, Teo | child, toddler | stretch up high | h65-stretch-tobi; Ama adds h65-tiptoe-kai | emotion-happiness-child | none |
| 23, 50 | Ama | child | fold from the hips and touch toes | NEW (medium): toe-touch-child from captured bend_pick_up (not damped) | emotion-happiness-child | fingertips on the shoe tops |
| 23, 37 | Nico, Ama | child | squat, hands to shoes / to the ball | squat-pick-child | emotion-happiness-child | palms on the shoes; on the ball in 37 |
| 23, 37, 50 | Teo | toddler | toddler squat, pat toes / pick the little ball / curl small | h65-squat-pick-kai | emotion-happiness-child | palms on the shoes; ball lifted with the hand in the same frame |
| 24, 49, 54 | Ama, Nico | child | jump and land | jump-child | emotion-excitement-child | foot lock automatic (do not call lockFeet) |
| 24, 49, 54 | Teo | toddler | two-foot toddler hop | jump-toddler | emotion-excitement-child | as above |
| 26 | Ama | child | skip | captured walk_happy with r60_hop_happy | emotion-happiness-child | none |
| 26 | Nico | child | march | walk-child (captured walk_brisk) | emotion-happiness-child | none |
| 27 | Teo | toddler | peek round the trunk | captured peek_a_boo | emotion-surprise-child | one palm on the bark, gap 1.5 cm or less |
| 27, 52 | Ama | child | clap, hop, twirl | dance-child | emotion-happiness-child | none |
| 27, 52 | Nico | child | step-touch, wiggle, hop-clap | dance-child-steps | emotion-happiness-child | none |
| 30 | Nico | child | carry the plate two steps, set it down, sit | box-adult pattern on the child profile: NEW (easy) carry-plate-child; then sit-chair-child | emotion-happiness-child | both hands under the plate rim; plate rests on the table before release |
| 30-32 | Ama | child | seated (already seated at the cut) | sit-chair-child (seated hold) | emotion-happiness-child | hip height checked against the seat top |
| 31 | Ama, Nico | child | bite: apple from plate to mouth and back; slice to mouth | eat-child with an apple prop | emotion-happiness-child | Ama both hands on the apple; apple 0-1 cm from the lips on "crunch"; whole apple swapped for the bitten one while at the mouth; back onto the plate |
| 32 | Teo | toddler | drink from a two-handled cup, standing | NEW (easy to medium): drink-toddler-two-hand, from drink-elderly | emotion-calmness-child | both palms on the handles; rim at the lower lip on "drink"; cup back on the table |
| 35 | Nico | child | shade the eyes and look | NEW (easy), over emotion-curiosity-child | emotion-curiosity-child | hand at the brow, not over the eyes |
| 35, 50 | Ama | child | arms wide: "big" | h65-open-arms-mama (child profile) | emotion-excitement-child | none |
| 36 | Ama | child | lift the big ball overhead with both hands | h65-raise-two-mira | emotion-excitement-child | palms on the ball's two-hand anchors |
| 36 | Teo | toddler | raise the little ball high in one hand | h65-raise-one-kai | emotion-happiness-child | ball in the palm, follows the hand |
| 37 | Ama to Nico | child | roll the big ball and stop it | NEW (easy): squat-pick-child reversed (captured squat_place_down) + push | emotion-happiness-child | ball rolls by distance / radius; Nico's two palms stop it |
| 40, 41 | Nico | child | basket by the handle: lift, walk, set on the shelf | basket-child | emotion-happiness-child | handle in the hand; basket rests on the shelf |
| 40, 41 | Ama | child | squat, pick a block, place it in the chest | squat-pick-child, then h65-place-low-mira | emotion-happiness-child | block in both palms; rests on the toys inside the chest |
| 40-42 | Teo | toddler | lift Teddy off the stool, seat him on the shelf, take him back | teddy-toddler | emotion-affection-child | chest-hug grip (0, 0.15, 0.07 in Teddy's space) |
| 42 | Ama + Teo | child, toddler | high five | h65-high-five | emotion-excitement-child | palms meet |
| 42 | Nico | child | hands on hips | captured idle_hands_on_hips | emotion-happiness-child | palms on the hips, not inside the shorts |
| 42, 45 | Teo | toddler | yawn | h65-yawn-kai | emotion-sleepiness-child | hand near the mouth, not on it |
| 44 | Teo | toddler | seated in bed (legs under the quilt): turn and point at the moon | h65-point-kai on a seated base (h65-sit-floor-kai hold) | emotion-curiosity-child | left hand points (moon on his left) |
| 44, 51, 55 | Teo | toddler | hug Teddy | teddy-toddler (hold) | emotion-affection-child | both forearms round Teddy, cheek to his head |
| 44 | Ama, Nico | child | sleepy wave | captured s63_wave_sleepy | emotion-calmness-child | none |
| 45 | Ama | child | smooth the quilt with two palms | fleece-two-palms-child-66 | emotion-affection-child | palms on the quilt surface |
| 45, 46 | Teo | toddler | recline from sitting onto the pillow, eyes closed | NEW (medium): recline-in-bed (upper body only; quilt covers the hips) | emotion-sleepiness-child | head rests on the pillow, no sinking in. Fallback: cut from the yawn to Teo already lying |
| 46 | Ama, Nico | child | tiptoe out | captured m61_tiptoe_walk | emotion-calmness-child | finger near the lips, not on them |
| 51 | Ama + Nico | child | side hug | h65-hug-children | emotion-affection-child | a palm on each other's arm |
| 51 | Teo | toddler | lean against Ama | h65-lean-contact (standing variant: NEW easy) | emotion-affection-child | shoulder to her side |
| 52 | Ama + Nico | child | hands joined, side-steps | h65-hold-children + dance-child-side | emotion-happiness-child | palms together |
| 56 | all | child, toddler | hand on heart, then point to the lens | h65-heart-mira, h65-point-kai | emotion-affection-child | palm flat on the chest |
| 1-57 | Bunny | animal | hop, sit up tall, sniff, thump, paw face-wash, flatten, nose-push, yawn, curl, ear flop | animal module, pose-keyed (hop, sniff, yawn, loaf poses exist; face-wash, sit-up, nose-push are NEW easy) | n/a | paws on the ground or ledge; nose on the bud, ball or block at contact |

## 6. Lyric-to-action synchronisation, day by day

Each day: sign insert on the two sung day words, habit on its words, bloom in the gap after. The sign is frontal, alone, unmoving: one icon, one word.

| Day | Sign (icon + word) | Sync points (s) | Place and light | Bloom |
|---|---|---|---|---|
| Monday | toothbrush, "Monday" | step up 38.1-39.0 "here we go"; brush up 40.6 "top", down 41.2 "low"; bunny paws 41.6 and 43.0 "brush"; smiles and glint 46.4 "bright" | bathroom, morning | red, 47.0-49.3 |
| Tuesday | two hands with bubbles, "Tuesday" | muddy palms 51.1 "time to play"; tap on 52.0 "wash"; soap 54.5; rubs 56.5, 56.8, 57.1; scrubs 58.8, 59.3, 59.6 | garden wash stand, midday | orange, 59.8-62.2 |
| Wednesday | child with arms up, "Wednesday" | arms up 64.2; fingers and sky 67.0; down 68.1, toes 69.7; up 70.2, down 71.1, jump 72.4 | lawn, bright morning | yellow, 73.2-74.7 |
| Thursday | apple, "Thursday" | plate down 90.2 "food"; bite 93.5 "crunch" and 95.6 "bite"; cup to lips 96.0-97.4 "drink some water" | kitchen, afternoon | pink, 98.7-101.1 |
| Friday | big ball and little ball, "Friday" | look 102.6; big 103.7; small 104.5; tree 105.9; big ball up 106.3-107.7; little ball up 107.9-108.9 | oak and sapling, afternoon | purple, 112.1-113.4 |
| Saturday | toy box, "Saturday" | pick 118.6-119.8; put 120.2-121.2; tidy reveal 121.5 | playroom, late afternoon | blue, in the bridge at 142.4 |
| Sunday | crescent moon, "Sunday" | moon and point 125.8-127.1; hug 127.1-128.3; wave 128.5-129.2; eyes close 130.4; head down 131.7; snuggle 132.2 | bedroom, moonlit night | white, in the bridge at 144.0 |

Bridge: each bloom answers its own name once (bob 15-20% and settle, one flower per word time, never one block of events).

## 7. Visual progression and story continuity

- **Flower count**: 0 (0-47 s), 1 (48), 2 (61), 3 (74), 4 (100), 5 (113), 6 (142.4), 7 (144). Every sign insert and every garden shot shows the right count for its time; one state function of song time drives all seven plants.
- **Chorus purposes**: chorus 1 teaches the clap and the Grow at the porch; chorus 2 is a parade round the oak ending in a count of three blooms; the final chorus is a dance where each child dances differently and the flowers sway with the Grow.
- **Places**: garden, porch, bathroom, wash stand, lawn, oak, kitchen, oak and sapling, playroom, bedroom, garden. No place holds more than about 25 s in one stretch (STORY-01: no activity over 40 s unchanged).
- **Day and night**: Monday morning through Saturday late afternoon by sun angle and window sky only; the key light stays near-white. Sunday: dusk sign, moonlit bedroom (readable, never crushed). Shot 46 shows the night passing in the window; the bridge is the next morning.
- **Clothes**: the same day clothes in every day scene. Teo wears pyjamas only in shots 44-46 (bed); day clothes again from shot 47 (a new morning). Ama and Nico keep day clothes: they put the little one to bed first.
- **Props keep owner and place**: the watering can stays by the Monday station; Teo's brush is yellow, Nico's blue, Ama's red; the little ball of Friday is one of Saturday's toys; Teddy goes from Nico's hands (shot 1) to the playroom stool, the shelf, Teo's arm, the bed, and back to the garden in Teo's arm.
- **Links between scenes**: the door walk (10) leads into Monday; mud pies give the reason to wash; the parade (26-28) carries the children from the lawn to the bed; Teo's yawn (42) leads to Sunday; the tiptoe exit and the window (46) lead to the morning.
- **Bunny thread**: on screen in about every third performance shot with its own action (13, 19, 20, 23, 26, 32, 37, 38, 41, 46, 48).

### Singer map
The measured voice is one high voice of unconfirmed age: staged as the three children singing together. All three mouth every sung line they are on screen for, except a child whose mouth is busy (brushing, biting, drinking, yawning) or who is asleep (Teo from 130.4 to 137.1). No solo close-up of one child mouthing alone. The bunny and Teddy never mouth. Nobody mouths the faint tail word at 183.9.

### Camera plan
- Lens at child eye height (0.5-0.95 m), fov 35-50, looking no more than 20 degrees up. Frame by height share (CAM-05): CU whole head; M 65-80%; G 55-75%; 5-10% margins. Reach the share with the lens, not by moving closer than about 1.8 m.
- The lens is always on the side the faces look. No shot from behind. Bathroom: a see-through mirror view from the north wall (not a reflection: say so in the report).
- Slow intended moves only: push or track at 0.15 m/s or less (the bridge track 0.55 m/s along a still subject), pans 6 degrees/s or less. Most shots are static.
- The lower 15% of the frame stays free of hands and learning actions (captions).
- Decoration is placed after the cameras: project every post, tap, cup, sign stake, trunk and bunting pole through each shot and move anything within 10% of the frame width of a face, hand or learning action. Bodies and the bunny count as occluders.
- Sign inserts: the same frontal framing all seven times (recognition); bloom inserts alternate sides.

### Physical interactions
Watering can pour; brush at the lips; fingertip to nose; tap lever; soap hand-over; palms rubbing under running water; towel; plate carried and set down; apple to mouth with a visible bite; two-handled cup to the lips; big ball lifted, rolled and stopped; little ball raised and picked up; block picked and placed; basket carried; Teddy lifted, seated, hugged; high five; quilt smoothed; hand in hand walk; side hug. Each is measured as in MOVE-14 and MOVE-16 (palm gap 1.5 cm or less, object moves with the hand, rests on a support when released).

### Lighting and materials
Near-white key and neutral grade in all scenes (red/blue ratio 0.85-1.3). Interiors: window key plus soft fill, contact shadows under furniture. Night: darker hemisphere, near-white moon key through the window, faces readable. Materials: matte wall paint, glazed tiles and enamel (soft highlights), oiled wood grain, terracotta, woven rug, brushed-cotton quilt, plush, real cloth costumes (CAST-09). Water: thin translucent stream with a scrolling texture and ring ripples in the basin (pattern of `Farm62Water.js`); foam as small white blobs on the hands. Face layers `receiveShadow = false` (FACE-03).

## 8. Thumbnail concepts

1. **Thumbnail A, "Seven flowers" (chosen)**: Teo in the centre with the yellow watering can, Ama and Nico cheek-close on either side, the bunny in front, a row of bright blooms with two readable signs behind. Title "Days of the Week", sub "A Little Better Every Day". It is exactly what shots 1-3 open on.
2. **Thumbnail B, "Brush, brush"**: the three faces in the mirror view with toothbrushes, the foam dot on Teo's nose, the bunny on the stool. Title "Monday to Sunday".
3. **Thumbnail C, "Goodnight moon"**: Teo in pyjamas hugging Teddy, big moon in the window, the bunny in its basket. Title "7 Days Song". Calmer and less true to the lively opening.

Choice: A. Big faces, one clear object, the recognisable category words, and the opening keeps its promise. Files are made only at final (rule 0), B5c sticker style.

## 9. Duration recommendation

Duration: 3:05 (185 s), the full song. Reasons: it is the user's finished song and stays untouched (STORY-03); it is an educational days-of-the-week song with seven verses that cannot lose a day (exception in CREATIVE-PERFORMANCE D). The 2:00-2:45 experiment counter is not used by this film.

## 10. Creative retention plan (12 items; hypotheses, not predictions)

1. Audience and goal: ages 1-5; "I can do it too, and a little more each day"; warm, proud, calm at the end.
2. Opening hook: children, bunny and watering can in frame 0; a bud that wiggles but does not open yet.
3. First 30 s: section 3.
4. Main musical hook: "every day, every day" (clap) and "a little better every day" (the Grow).
5. Performance: three ages move differently; Teo is always a little late and proud; listeners react; faces to the lens on sung lines.
6. Purpose of each shot: the objective column of section 4.
7. Visual developments: a new place per day, a new bloom per day, light moving to moonlight and back to morning.
8. Learning and joining in: day names read from one plain sign each; counting blooms 1-7; clap, stomp, stretch, toe touch, big and small; the Grow.
9. Possible drop-off moments: (a) 0-10 s with no singing; (b) seven verses of the same shape, 36-135 s; (c) twelve visits to the flower bed; (d) the calm Sunday verse; (e) the long outro and tail.
10. Fixes: (a) a full mini-story with a payoff before 10 s; (b) a different room, lens side and habit each day, the bunny's own gag each day, chorus 2 as a parade in the middle; (c) plain signs kept under 2 s, bloom inserts each with a different small event, the last two blooms saved for the bridge; (d) the moon reveal, the bunny's yawn and the night passing in the window; (e) the bridge climax (seven in bloom) directly after Sunday, then a dance with three different dances, "me and you" to the lens, and one last bunny gag at 183.9.
11. Thumbnails: section 8, choice A.
12. Duration: section 9.

## 11. Asset needs, prerequisites and checks

Paid generation: none. 0 Meshy calls, 0 credits.

Code-built, new (0 credits): Week Flower Bed (planter, 7 plants with bud-to-bloom state, 7 sign textures on canvas); house with four rooms from one layout file (walls facing inward, per-shot hide list); vanity, mirror frame, step bench, toddler tower, tub, stool, duck, 3 brushes, 3 cups; wash stand, tap, soap, towel, log seat, mud pans; child table, 2 chairs, plate, apples (whole and bitten), slices, carrot sticks, jug, cups (one two-handled); big and little ball, sapling; toy chest, shelf, basket, blocks, train, book; bed, quilt, pillow, window, moon, bunny basket; bunting; watering can; bubbles, butterfly. Reused: ep 63 flora and sky patterns, `babybunny64`, `teddy63`, the children (section 2).

Technical prerequisites:
- `motionVersion: 'v2'` on every shot; new human actions are built as package skills with Lab scenes, then `node tools/motion/catalogue.mjs`. No motion code in episode files.
- Measure the cast first; size steps, seats, table, basin and signs from the measurements (MOVE-01).
- A canvas draw-path check for the sign textures (the node stage has no canvas).
- `number_cues` in the look: recommend removing them for this film. The signs carry the day names and the flowers carry the count; a number badge over a plain sign would clutter it.
- Opt-in stage setting for this episode only (rule 4).

Quality checks to run (local scripts only, rule 0c): `plan-check.mjs`; `check-all.mjs 69`; framing shares and margins for every shot (CAM-05); `check-faces.mjs` (no back of head; shot 44 point under the limit); occlusion with all bodies and the bunny as blockers (CAM-04); palm-to-object gaps and object offsets (MOVE-14, MOVE-16); seated hip height against the seat tops; head heights against the mirror; closest pair of children 0.38 m or more on walks; walk speed and turn limits; feet in every visible v2 walk; lip-sync check; red/blue ratio per scene; ground drawn under every mark; flower count per time. Anything only judged by eye: `n/a: visual review off`.

## 12. Risks for the builder

1. **Wash-hands (shots 18-19)** is the hardest new action: two hands in mutual contact under a stream. Simplify to palm rubbing only if lacing fingers fails; keep the hands above the basin rim.
2. **Brush at the mouth**: faces have no teeth (CAST-08). The brush works at closed lips; "shiny white" is read from the foam and the glint. Do not add teeth.
3. **Mirror view**: the step-up happens behind the vanity; only heads rise. If a head row is cut, lower the lens, not the children.
4. **v2 walking toe defect** (open): keep visible walks short (shots 7, 10, 26, 30), check feet, report it. Do not patch toes per episode.
5. **Recline in bed**: upper body only under a quilt. Fallback: cut to Teo already lying.
6. **Shot 44**: Teo's turn to the moon is a profile for under 1 s; if `check-faces.mjs` flags it, turn the bed 15 degrees toward the lens rather than dropping the moon from the frame.
7. **Set size**: four rooms and a garden is a lot. Order if time runs short: garden and flower bed, bathroom, bedroom, kitchen, playroom. Background detail in the kitchen and playroom can be simple; proportions cannot.
8. **Finger-rig rebuild of the children** may fail: fall back to the ep 63 GLBs and say so.
9. **Short inserts**: 1.4-1.5 s blooms (shots 25, 38) need the opening to finish in 0.8 s; if it reads as a pop, start the opening 0.4 s before the cut.
10. **Seated children**: check hip height after any chair change; Teo stands at the table by design (no toddler sit in the package).

## 13. Evidence (rule ids applied)

- PROC-01, PROC-02, PROC-14, CREATE-01: one plan, written for one preview v1; no review loop, no predicted retention; checks are local scripts.
- PROC-06: a complete new direction from a blank page; only the song and the approved identities are kept. Nothing from ep 67 or ep 68 project folders, logs or engine files was opened.
- PROC-11, PROC-13: own geometry only, 0 paid calls; approved cast builders reused, sources never edited.
- STORY-01: story progression, singer map, per-character arcs, a purpose per chorus, links between scenes, no activity over 40 s.
- STORY-03: song untouched, shots placed on measured word times; group singing only; nobody mouths with a busy mouth or the tail word.
- STORY-04: an action in every shot; the bunny thread about every third performance shot; named things on screen on their words.
- CAST-01, CAST-02, CAST-07, CAST-08, CAST-09: three children of different age, build, hair and silhouette; drawn friendly faces, no teeth; real cloth; one style for pets and people.
- CAST-05: rig rows before the first render; cast measured before furniture.
- CAM-04, CAM-05: no rear shots, occluders include bodies and the bunny, height-share targets, decoration placed after cameras.
- SCENE-03: ep 63 plants; ground proof; props of an old place removed.
- SCENE-08: one plain close-up per sung day word, sign facing the lens with nobody in front, no roof over the bed; moon large and in frame on its word with the singer looking at it; home is rooms plus a fenced garden; steps for reach.
- MOVE-01, MOVE-15: furniture sized from measured bodies; Movement table with catalogue ids, NEW actions with difficulty and fallbacks, age mechanics per child.
- SCENE-07: n/a as a nativity rule; its sleeping-place part is applied to the bedroom (sheltered, soft bedding).
- CAST-03, CAST-04: n/a: no local AI generation in this plan.
- Topic sections read: scenes.md "Ep 68 v2", "Ep 68 v3", "Ep 67 v3 framing", "Ep 65 v1 feedback", "Ep 65 v2 feedback", "Ep 64 draft-3 feedback", "Ep 64 camera angles", "Ep 57 v2"; movement.md "Ep 68 v2", "Ep 68 v3", "Ep 67 v2"; story.md "Ep 57 v4 review", "Ep 61 v2", "Ep 61 draft-11". Lessons carried in: stools instead of lifting, seats at knee height, food starting on a plate, the see-through mirror view, a sign close-up per day word, individual response per counted item, a final hold instead of a pullback, lanes for walkers.
- Files read: the handoff, BRIEF.md, LYRICS.txt, `music/analysis.txt`, `music/words.json`, CREATIVE-PERFORMANCE.md, MOTION-CATALOGUE.md, MOTION-WORKFLOW.md, MOTION-RULES.md, MOTION-SYSTEM.md "Known limitations", USER-PREFERENCES.md, PRODUCTION-CAPABILITIES.md, learnings INDEX.md, the CAST.md of ep 63-66, `tools/checks/plan-check.mjs`, STUDIO-STANDARDS "Thumbnails".

## 14. Handoff reply

1. **Completed work**: one implementation-ready plan (this document).
2. **Recommendations**: build "The Flower Week" as written; thumbnail A; Duration: 3:05 (185 s); remove `number_cues`.
3. **Evidence**: section 13; all times from `music/words.json`.
4. **Assumptions**: finger-rig builds of the three children in everyday clothes exist or can be rebuilt at 0 credits; the h65 skills accept other child bodies through age profiles; the bunny can be pose-keyed as in ep 64; the voice is treated as a children's group.
5. **Unresolved issues**: singing cannot start before 10.2 s (the song's lead-in); the mirror view is a see-through view, not a reflection; v2 walking toe defect is open; Ama and Nico have no pyjamas (by design).
6. **Technical dependencies**: motion v2, new skills (brush-teeth, wash-hands, grow-rise, toe-touch-child, drink-toddler-two-hand, recline-in-bed and the easy ones in section 5), the new set modules, sign canvas textures.
7. **Next actions**: save as `C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\projects\ep69-a-little-better-every-day-fable\PLAN.md`; run `node tools/checks/plan-check.mjs 69`; learnings briefs for assets and build; measure the cast; build set, skills and Lab clips; one preview v1; report; stop.
8. **Validation status**: inspected: the files listed in section 13. Not inspected: any picture, model or render (rule 0c); My World through the studio API; the engine set modules beyond their header comments; whether each catalogue id runs on these bodies. Nothing here has been built or watched, and no movement is claimed to look natural.

Correction in this resend: the pyjama swap in section 2 now names the right cuts (shot 44 in, shot 47 out), matching the shot list and section 7. The first send said shots 41 and 44.