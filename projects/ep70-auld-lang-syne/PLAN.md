DIRECTOR MODEL: Fable 5.2 (claude-fable-5-2)

# PLAN: Auld Lang Syne (ep 70), "The Daisy Cups"

Abbreviations: I = Isla, R = Rafi, P = Pip, M = Granny Mae, F = Nana Fern, T = Tam the puppy. Framing: CU = whole head; MS = medium (child 65-80% of frame height); G = group (with adults in frame: tallest adult 70-80%, children 45-55%; children only: 55-75%); INS = insert with no person in front. Coordinates are metres, x east, z south (lens side), heights above local ground. Camera notation: position (x, z, height) -> look point (x, z, height), vertical field of view. Times are song seconds from `music/timing-lines.json` and the word list in `music/voices.txt`.

## 1. Concept

One day of friendship. Granny Mae's oldest friend, Nana Fern, comes through the garden gate with her two grandchildren, and the boy carries a big cream cup with a painted daisy and a blue rim: the twin of the red-rimmed daisy cup on Granny Mae's table. The two cups stand side by side again ("auld acquaintance"), everybody is given a cup by somebody else ("a cup of kindness"), the children run the daisy hill and paddle the stream the grannies played in long ago ("we two have run about the hills"), and at lantern time five hands join in one line. The friends go home; the two daisy cups stay together on the table.

What a toddler can copy, the same every chorus:
- **The Offer** on "cup": lift a cup with two hands and hold it out to a friend, who takes it with two hands. A different giver and taker each chorus.
- **The Swing** on "auld lang syne": hands joined, one gentle forward-and-back swing per bar. A different pair each chorus, all five at the end.

Payoff named (EP69-L13): shot 43-45, all five hands joined under the lanterns, and shot 44, the five daisy cups together.

### Alternatives considered (1-5; asset cost 5 = cheapest)

| Direction | Story | Learning | Emotion | Beauty | Feasibility | Asset cost | Total |
|---|---|---|---|---|---|---|---|
| A. START default: a friend visits, cups, hill, stream, evening circle | 3 | 3 | 4 | 4 | 4 | 4 | 22 |
| B. The Daisy Cups (own): the visitor brings the twin cup; every cup is given, never taken; grannies and children mirror each other | 5 | 4 | 5 | 4 | 4 | 4 | 26 |
| C. Children only: a child who moved away comes back; no grandparents | 3 | 3 | 3 | 4 | 5 | 5 | 23 |
| D. Pets as "we two": puppy and lamb reunited, children sing | 3 | 2 | 4 | 4 | 3 | 4 | 20 |
| E. New Year's Eve lantern party in one garden, countdown | 2 | 3 | 3 | 5 | 5 | 4 | 22 |

Chosen: B on the route of A. Challenge to B: the twin cups are a grown-up idea. Answer: a toddler reads "same cup, two colours, now together" without words, and the film never depends on it; the Offer and the Swing carry the choruses alone. From C: the children get their own "we two" (Isla and Rafi), so every verse action is done by children. From E: the lantern colours repeat the five cup colours. D rejected: the measured voices are a girl and a group, and a lamb cannot offer a cup.

## 2. Cast (5 people + 1 pet; all new people, built free with the ep 65 Blender builder; 0 credits)

| Who | Age, height | Skin, hair, eyes | Clothes and accessory | Role and arc | Sings |
|---|---|---|---|---|---|
| Isla (I) | 5 y, 1.12 m, slim | light warm beige, rosy cheeks; copper-red chin-length bob with a straight fringe; green eyes | cornflower-blue pinafore dress with a white round collar, cream long sleeves, mustard tights, red wellies; accessory: red tartan hairband with a small bow | host and leader: gives the first cup, leads the walks, ends hand on heart | ALL verse lines (the one high voice) and every chorus |
| Rafi (R) | 4 y, 1.03 m, sturdy | deep brown; short black coils, higher on top; dark brown eyes | cream-and-teal striped jumper, mustard corduroy trousers, yellow wellies; accessory: teal bobble hat with a yellow pompom | the visiting friend: carries the blue cup with great care, then loosens into running and splashing | choruses only |
| Pip (P) | 2 y, 0.90 m, round | medium golden brown; straight black hair in one top sprout tied with a leaf-green scrunchie (accessory); hazel eyes | lilac quilted waistcoat over a white long-sleeve top, soft grey leggings, green wellies | Rafi's little sister: is given the little orange cup and will not let go of it; gives it twice herself (to a tired granny, to the thirsty puppy) | choruses only (simple mouth shapes) |
| Granny Mae (M) | grandmother, 1.52 m, round and soft | light beige, rosy; silver-grey hair in a low bun; grey-blue eyes | sage-green long cardigan over a cream blouse, heather-purple ankle skirt, brown lace-up shoes; accessory: red tartan shawl (same tartan as Isla's hairband) | host: walks, stands, sits once, nods, claps; lights up when she sees the blue cup | choruses only |
| Nana Fern (F) | grandmother, 1.62 m, tall and slim | deep brown; short white curls; dark brown eyes | marigold-yellow knee coat over a teal dress, cream stockings, navy shoes; accessory: small straw hat with a blue ribbon | the old friend who arrives and leaves by the gate; walks a little faster than Mae | choruses only |
| Tam (T) | puppy, 0.34 m at the shoulder | the ep 62 puppy (Biscuit model and `Dog62` poses on `Manger61Pets.posePet`), optional red collar | none | greets, leads walks, boops the cup, splashes, is given water from Pip's cup, wags at the end | never |

Checks for the builder: faces per CAST-08 (round open eyes with a big iris, no teeth, lashes or lid lines); garments one continuous surface each (CAST-09); nobody repeats Teo, Ama, Nico, Mira, Kai or Tobi (hair, colours, accessories differ); a `rig` clip row for all six before the first render (CAST-05). Hands need the ep 65 finger bones and Palm sockets.

**Measure the cast first** (hip, knee, elbow, shoulder, lips, wrist, reach) and size from it: table top = Isla's standing elbow minus 0.05 (about 0.50 m; Mae's hanging hand reaches it without bending); hill bench seat = Mae's knee height (about 0.25 m), seat depth 0.30; cup sizes below against the measured hands.

### Singer map
- Verses (V1-V5): only Isla's mouth moves, and she is in the picture on every verse line. No granny mouths a verse line.
- Choruses (C1-C5): all five people mouth; a person whose mouth is busy (sipping) does not mouth during the sip. Tam never mouths.
- 0-13.58 and 171-187.52: no mouth moves (the faint humming is not mouthed).

## 3. World map and props

One stage, one continuous day, travelled east and back. Reuse: ep 63 flora (grass, oak, hedge, far trees, daisies and meadow flowers), ep 63 far houses, ep 69 sky with day to lantern evening and fireflies, ep 69 kit (`Fable69Kit.js`) for furniture and cups, ep 69 hero plants (`Fable69Plants.js`) for the pickable daisies, ep 62 water rings (`Farm62Water.js`), ep 67 lamp glow. New code-built pieces: cottage front, gate, round table, five cups, pot, bowl, hill bench, stream channel, lantern string, path lanterns, word cards.

```
 north (z -)                       far houses and far trees all round (ring covers the south too)
 ---lane z -6.6 ------------------------------------------------------------------
 COTTAGE x -9..-3, z -9..-5.6   HEDGE z -5.4 (0.8 m), x -3..6, GATE opening x 0.8..2.4 (centre 1.6,-5.4)
   door (-6,-5.6), lit windows                                   DAISY HILL crest (8.5,-7.2) 1.5 m
                                                                 daisy patch x 6.6..8.6, z -6.0..-4.8
   lantern string poles (-2.3,-3.7),(0.3,-3.7)   meet marks      hill foot (5.0..5.9,-4.4)
   TABLE centre (-1.0,-2.6) r 0.45        kids (0.25,-3.6),(1.1,-3.7)   BENCH (5.8,-3.4) faces south
   front marks F_I (-1.48,-1.95) F_R (-0.52,-1.95)  grannies (1.5,-4.4),(2.2,-4.6)
   ARC marks x -0.25..2.68, z -3.1..-2.75     BORDER (3.0,-2.4), lanterns (3.0,-3.6),(3.0,-1.2)
                                                 path lanterns (6.2,-3.3),(4.6,-0.9)   bank marks (7.6..8.3,-2.2)
 ---------------- clear lane z -1.6..+1.2 (cameras) -------   STREAM centre z -0.4, x 7.6..16, 2.2 m wide
   oak (-4.5,+1.5), hedge z +6 (south closure)                 bends south at x 7.6; shallows (8.7,-1.25)
 south (z +, lens)
```

| Place | Coordinates and content |
|---|---|
| Terrace (garden) | Round wooden table, centre (-1.0, -2.6), radius 0.45, top about 0.50 (from the cast). Standing marks: Mae (-1.35, -3.30), Fern (-0.65, -3.30) facing south; Isla side mark (-1.72, -2.55), Rafi side mark (-0.28, -2.55); front marks F_I (-1.48, -1.95), F_R (-0.52, -1.95), bodies turned 35 degrees to the lens; Pip (0.25, -2.95). Lantern string on two poles (-2.3, -3.7) and (0.3, -3.7), five paper lanterns (red, yellow, orange, green, blue), lowest point 2.0 m or higher so no lantern sits behind a granny's head. Tam's blue enamel water bowl at (0.35, -2.2). Cottage wall with a door and two windows behind (far enough to stay background). |
| Cup spots on the table | red (-1.30, -2.70), blue (-0.70, -2.70), orange (-1.0, -2.95), cocoa pot (-1.28, -2.98), green (-1.42, -2.42) then back at (-0.78, -2.30), yellow (-1.22, -2.26). All daisies face south. |
| Gate | Hedge 0.8 m along z -5.4; opening 1.6 m wide centred (1.6, -5.4); white picket gate hinged at x 0.8, opens inward to the west, a small brass bell on it. Lane north of the hedge. |
| Lawn meet marks | Isla (0.25, -3.6), Rafi (1.1, -3.7); Mae (1.5, -4.4), Fern (2.2, -4.6), Pip (2.55, -4.75). |
| Border | A 0.25 m stone edging with lavender, crossed by the path at (3.0, -2.4); two lantern posts 0.9 m at (3.0, -3.6) and (3.0, -1.2), outside the walking lane. |
| Daisy hill | Grassy mound, crest (8.5, -7.2) 1.5 m, south slope. Hill foot marks Isla (5.0, -4.3), Rafi (5.6, -4.5). Daisy patch x 6.6..8.6, z -6.0..-4.8 (ground about 0.5 m); two pickable hero daisies at (7.0, -5.2) and (7.9, -5.3) (stem 0.14 m, head 0.06 m, from soil). Bench (5.8, -3.4) on a level shelf, 1.3 m long, faces south, low back; Fern sits west (5.5), Mae east (6.1). Bench-end marks: west (4.85, -3.35), east (6.75, -3.35). Pip's plop mark (4.9, -2.7); Tam (5.3, -2.3). |
| Stream | Channel centre line z -0.4 from x 16 to x 8.0, bending south at x 7.6; 2.2 m wide; pebble bed 0.16 below the banks, water surface 0.09 below (7 cm deep), shallows 3 cm at the north edge. Bed, water and bank are three separate height functions 3 cm or more apart (Ep 67 playbook 1). Paddle marks Isla (9.6, -0.4), Rafi (10.5, -0.45); "seas" marks Isla (9.4, -0.4), Rafi (11.6, -0.4); Pip's edge (8.7, -1.25); bank marks Fern (7.6, -2.3), Mae (8.3, -2.2). Three flat stepping stones at x 12.6-13.4 (decor only). |
| Evening arc | Mae (-0.25, -2.75), Fern (0.50, -3.00), Isla (1.28, -3.10), Pip (1.98, -3.10), Rafi (2.68, -2.95), all facing south; Tam sits at (2.3, -1.9). |
| Farewell | Leavers in the gate opening: Pip (1.1, -6.1), Fern (1.6, -6.2), Rafi (2.15, -6.1), then east along the lane. Stayers: Isla (1.4, -5.25), Mae (1.95, -5.1), Tam (0.95, -5.3). South closure for the two north-side cameras: oak (-4.5, +1.5), hedge along z +6. |

Hero props (EP69-L07; build and check before animating): five **daisy cups** of one family, cream enamel with one painted daisy (white petals, yellow centre) toward the lens and a coloured rim and handle. Big (red, blue): 0.11 m wide, 0.12 m high, one handle. Middle (yellow, green): 0.09 x 0.10, one handle. Little (orange): 0.075 x 0.08, two handles. Thick rolled rim, visible cocoa surface 1 cm under the rim, soft steam (terrace only). The cups read at group distance: if the daisy is not readable in shot 9, enlarge the cups by up to 20%, never the hands. Other props: lidded cocoa pot (static), Tam's bowl, two pickable daisies. No basket, no jug pouring, no boat, no bridge.

Decor budget: 80% of the first instinct; flowers and tufts on the action lawn and the clear lane capped at 0.17 m; nothing taller than 0.3 m within 1.5 m of any mark on the lens side. Cameras below are fixed FIRST; decor is placed after, projected through every shot (people and Tam count as blockers).

## 4. Opening 30 s plan

The song has 13.58 s of music before the first word and may not be cut (STORY-03), so "singing by 5 s" cannot be met; the START sheet records this. The intro carries one complete small story with no mouth moving: a cup, a bell, a gate, a twin cup, two reunions.

| Time | What the viewer gets |
|---|---|
| 0.0-3.0 | Subject at once: Isla's face and the red daisy cup, steaming, held to the lens; title lettering (`look.title_text` "Auld Lang Syne"). She sets it down; the gate bell swings; Tam's ears go up. |
| 3.0-7.0 | The promise kept: Nana Fern pushes the gate open, Rafi comes through carrying the blue twin cup in both hands, Pip waves, Tam bounds to them. |
| 7.0-11.0 | Interaction and discovery: Isla runs up, sees the blue cup, hands to cheeks; Rafi holds it up; she points back at the red one. |
| 11.0-13.58 | Reward: the two grannies clasp hands; Pip peeks from behind Fern. |
| 13.58-21.76 | Singing starts on the first word, Isla to the lens with the grannies hand in hand behind her; shrug on "forgot", head shake on "never", finger to temple on "mind" (copyable). |
| 21.76-29.56 | Walk to the table, each at their own pace; on "auld lang syne" the blue cup is set beside the red one and both daisies glint: a reason to see what the cups are for. |
| 29.56-33 | Chorus one begins: everyone sings; the Swing is about to be taught. |

## 5. Shot list

One table, 0 to 187.52 s, no gaps, cuts on line starts (intro and outro cuts may be nudged up to 0.3 s to the nearest bar line of `music/analysis.json`). Cameras are static unless a move is written.

| # | start-end | Objective | Place | Characters and action | Reaction | Gaze and expression | Camera | Lyric words |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.0-3.0 | Hero cup and lead singer in frame 0; the bell calls | Terrace | I at her side mark holds the red cup to the lens in two hands, sets it on its spot (lift down 1.6-2.4, release 2.5); M behind the table smooths her shawl, looks up at 2.4; T sits right, ears up 1.6, head to the gate; gate bell swings 1.4-3.0 | I gasps softly at the bell | I to the lens, proud, then toward the gate, brows up; T alert | MS (-1.55,-0.5,0.80) -> (-1.45,-2.6,0.75), 32 | (instrumental) |
| 2 | 3.0-7.0 | The friends arrive with the twin cup | Gate | F pushes the gate open with her right hand on the top rail (3.0-4.2), walks through holding P's hand; R first, the blue cup in both hands, careful small steps; P waves her free hand (5.6); F lets the gate go and waves big (5.8); T trots in from the lens side, play-bow at 5.6 | P squeals at T | R eyes on the cup, tongue-tip care, then up and a shy smile; F beaming to the lens side; P at T | G (1.3,-2.3,0.95) -> (1.6,-5.3,0.80), 40 | (instrumental) |
| 3 | 7.0-11.0 | The children meet; the same cup | Lawn | I runs in from frame left (7.0-8.4), stops at her meet mark, both hands to cheeks (9.0); R lifts the blue cup a little toward her (9.6); I points back at the table and hops (10.2); T circles them; M arrives behind, walking | I delighted surprise; R proud | each other, then I toward the table; R at I | MS two-shot (0.6,-1.4,0.80) -> (0.7,-3.65,0.70), 34 | (instrumental) |
| 4 | 11.0-13.58 | The old friends meet | Lawn | M and F reach out and clasp both hands (contact 12.0), a small shake, both nod; P, released at 11.2, half hides behind F's coat and peeks at M (12.6) | M eyes closed smile for a beat; P shy grin | M and F at each other; P at M | MS two-shot (3.2,-2.4,1.20) -> (1.85,-4.5,1.15), 30 | (instrumental) |
| 5 | 13.58-18.44 | Singing starts; the lyric shows the old friends | Lawn | I front left sings; M and F hand in hand behind right; I opens a palm toward them on "acquaintance" (16.14), shrugs with palms up on "forgot" (17.62); T sits by her | grannies look at each other and laugh silently | I to the lens, brows up on the question | MS (-0.5,-1.7,0.85) -> (0.6,-3.7,0.85), 36 | Should auld acquaintance be forgot, |
| 6 | 18.44-21.76 | "Never": two friends say no | Lawn | I and R (cup at his chest) shake heads together on "never" (18.98, 19.5); I taps her temple on "mind" (20.78); T tilts his head | R grins at I | I to R, then the lens; R to I (not mouthing) | MS two-shot (0.65,-1.6,0.80) -> (0.7,-3.65,0.78), 26 | And never brought to mind? |
| 7 | 21.76-25.84 | Walk to the table, each at their own pace | Lawn to terrace | I walks beside R singing, looking back; R careful with the cup; M and F walk side by side behind; P toddles in front with T trotting round her | P laughs at T | I back to the grannies then ahead; grannies at the children | G, walkers toward the lens (-1.4,-0.9,0.90) -> (0.6,-3.6,0.80), 44 | Should auld acquaintance be forgot, |
| 8 | 25.84-29.56 | The two daisy cups together again | Terrace | R at his side mark lowers the blue cup onto its spot (26.6-27.9, release 28.0, hands away 28.3); I at her side mark sings; both daisies glint once (28.3); the little orange cup sits between and behind them | R breathes out, proud | I at the cups, then the lens on "syne"; R at the cups | low MS over the table front (-1.0,-1.1,0.62) -> (-1.0,-2.7,0.62), 30; cups in the lower middle, faces above at the sides | And days of auld lang syne? |
| 9 | 29.56-32.8 | Chorus 1: everyone sings; "my dear" | Terrace | M and F take their marks behind the table; M pats F's forearm on "my dear" (31.9); I and R sway; P arrives at her mark; T sits front right | F covers M's hand | grannies at each other on "dear", children to the lens | G frontal (-1.0,0.9,0.95) -> (-1.0,-2.9,0.80), 40 | For auld lang syne, my dear, |
| 10 | 32.8-36.78 | The Swing is taught | Terrace front | I and R step to the front marks, join hands (33.8), swing on 34.76 and 35.6; P holds a hand out to T, who boops it with his nose (35.6); grannies sway and clap softly | P giggles | I and R at their hands, then the lens | MS (-1.0,0.2,0.80) -> (-1.0,-2.0,0.65), 36 | For auld lang syne, |
| 11 | 36.78-40.64 | The Offer is taught: Isla gives Rafi a cup | Terrace front | I lets go, turns to the table, grips the green cup in two hands on "take" (37.52), lifts, turns, holds it out on "cup" (38.56); R takes it in two hands on "kindness" (39.28); I releases (39.7) and opens her hands | R beams into the steam | I at the cup, at R, then the lens on "yet"; R at the cup then I | MS two-shot, both faces and all four hands in frame (-1.0,-0.1,0.78) -> (-1.0,-1.95,0.68), 30; CUP card top right 38.56-41.0 | We'll take a cup of kindness yet, |
| 12 | 40.64-44.12 | The grannies copy the Offer | Terrace | behind: M lifts the blue cup and holds it out to F (42.1), F takes it (42.9); front: R sniffs the steam, I sways singing; T sniffs up at the table edge; F then turns and steps toward P (43.2 on) | F touched, hand to chest | grannies at the cup and each other; I to the lens | G slightly raised (-0.6,0.6,1.15) -> (-1.0,-2.8,0.85), 38 | For auld lang syne. |
| 13 | 44.12-47.94 | "Your cup" | Terrace front | I opens a palm toward R on "your" (47.0); R raises the green cup high in two hands on "cup" (47.6); behind, P chases T two steps round the table side | R laughs | I to R; R to the cup then the lens | MS (-0.7,-0.1,0.78) -> (-0.9,-1.95,0.72), 30 | And surely you'll buy your pint cup! |
| 14 | 47.94-51.12 | "Mine": the lead singer close | Terrace front | I half-steps to the table rim, lifts the yellow cup in two hands (48.6-49.6), hugs it to her chest, lifts it a little on "mine" (50.24) | proud wriggle | to the cup, then straight to the lens, big smile | MS close on I (-1.5,-0.3,0.80) -> (-1.45,-2.0,0.78), 24 | And surely I'll buy mine! |
| 15 | 51.12-55.46 | Other thread: the little one is given her cup | Terrace east | P reaches both arms up, "me too" (51.3); F (blue cup in her left hand) lifts the little orange cup from the table (51.6-52.4), steps to P, bends a little and holds it out on "cup" (53.34); P grips both handles on "kindness" (54.06); F releases (54.5); P hugs it and turns to the lens; T watches, wagging | P pure joy | P at the cup the whole way, then the lens; F at P, tender | MS (0.9,-1.2,0.70) -> (-0.15,-3.1,0.68), 30; I's voice: I is at the left edge, singing, in frame | And we'll take a cup of kindness yet, |
| 16 | 55.46-58.64 | First taste; the cocoa moustache | Terrace | R sips (55.9), P sips (56.2), F (56.6) and M (picks the red cup 55.5, sips 57.0); P lowers her cup (57.6): a cocoa moustache; tongue tip out (58.2); I sings, cup at her chest | R points and giggles; T tilts his head | I at P, laughing eyes, then the lens | G frontal (-1.0,1.0,1.00) -> (-0.9,-2.8,0.80), 40 | For auld lang syne. |
| 17 | 58.64-62.4 | Chorus 2: the clink | Terrace | I and R touch yellow and green rims (60.74); above and behind, M and F touch red and blue rims on "dear" (61.52) | all four smile at the tiny sound | children at their cups; grannies at each other | MS four-shot, cups in the centre at two heights (-1.0,-0.4,0.90) -> (-1.0,-2.5,0.85), 32 | For auld lang syne, my dear, |
| 18 | 62.4-66.48 | Other thread: Pip's clink is the puppy | Terrace east | P toddles two steps to T, holds her cup out in both hands; T boops the cup with his nose (64.3), sneezes softly (65.2) | P squeals, bounces | P at T; T at the cup, ears forward | low MS (1.3,-0.9,0.50) -> (0.6,-2.45,0.45), 30 | For auld lang syne, |
| 19 | 66.48-70.22 | The toast: five cups up | Terrace | all five raise their cups high on "cup" (68.16), children in two hands, grannies in one; hold; lower and set them on the table (I 69.2, R 69.5, M 69.6, F 69.9); P keeps hers, hugging it | cheer | to the cups, then the lens | G frontal raised (-1.0,1.1,1.10) -> (-1.0,-2.7,0.95), 40; CUP card top right 68.16-70.2 | We'll take a cup of kindness yet, |
| 20 | 70.22-75.6 | Set off for the hill, each at their own pace | Terrace to border | I points east (70.4); I and R run toward the lens and out frame left (70.9-74.2), T ahead; M and F walk side by side; P toddles after with her cup in both hands, T runs back to fetch her | P calls after them | I ahead to the hill; grannies at the children, fond | G, walkers toward the lens along the path (5.6,-2.0,0.90) -> (1.5,-2.4,0.80), 42 | For auld lang syne. |
| 21 | 75.6-79.48 | "We two" and the run on the hills | Daisy hill | at the hill foot I takes R's hand on "two" (76.18); they run up the slope hand in hand on "run" (77.30) to the daisy patch; far hills and the daisy hill fill the frame on "hills" (78.96); T bounds beside | breathless laughing | I to R on "two", then ahead and to the lens | G (9.0,-3.4,1.00) -> (6.2,-4.9,0.90), 44 | We two have run about the hills, |
| 22 | 79.48-82.36 | Pick the daisies, in full | Daisy patch | both squat (79.7), pinch a stem on "picked" (80.08), stand with the daisy on "daisies" (80.90) and hold it up; I sniffs hers on "fine" (81.7); the stem leaves the soil only after the fingers close | R shows his to the lens | at the daisy, then the lens | full-body MS two-shot, low (7.45,-3.1,0.70) -> (7.45,-5.25,0.75), 36; DAISY card top left 80.9-82.3 | And picked the daisies fine; |
| 23 | 82.36-87.12 | Other thread: weary feet arrive | Hill bench | M and F reach the bench from frame left ("wandered" 83.86); F sits (83.4-86.4), M sits heavily on "weary" (85.26, down by 86.6); P plops onto the grass on "foot" (86.34) and pats her welly toes; T flops down; I stands right of the bench with her daisy, singing; R trots to the west bench end | M puffs her cheeks, then laughs | I at the grannies' feet then the lens; P at her boots | G (6.3,-0.9,0.90) -> (5.9,-3.5,0.70), 42 | But we've wandered many a weary foot, |
| 24 | 87.12-90.32 | Daisies for the grannies | Hill bench | I at the east end holds her daisy out to M (88.5), M takes the stem; R at the west end gives his to F (89.0); both grannies sniff | M touches I's cheek with a fingertip | children at the grannies; grannies at the daisies | MS four-shot (5.8,-1.3,0.80) -> (5.8,-3.4,0.70), 36 | Since auld lang syne. |
| 25 | 90.32-94.06 | Chorus 3: the grannies remember | Hill bench | M and F hold their daisies up side by side and lean their heads together on "dear" (92.96); a butterfly settles on M's daisy (93.0), approaching from below and beside, never across a face | eyes closed for one beat | at the daisies, then each other | MS two-shot (5.8,-1.7,0.75) -> (5.8,-3.4,0.80), 28 | For auld lang syne, my dear, |
| 26 | 94.06-97.82 | The Swing, seated: the grannies' turn | Hill bench | M and F join their near hands and swing on 95.82 and 96.78; I and R sway at the bench ends; T rolls on his back in the daisies; P gets up (96.3-97.8) with her cup | I and R copy the swing in the air | all to the lens; P at M | G (6.0,-0.6,0.90) -> (5.8,-3.3,0.65), 44 | For auld lang syne, |
| 27 | 97.82-102.5 | The Offer: Pip gives her cup to the tired granny | Hill bench east end | P at the east end lifts her cup in two hands and holds it out on "cup" (99.60); M takes it in both hands on "kindness" (100.22), sips (100.9-101.9), lowers it (102.3); I behind right watches | M "mmm", pats her chest | P at M's face, waiting; M at P | MS, both faces and the cup (6.6,-1.5,0.60) -> (6.4,-3.35,0.60), 30; CUP card top left 99.6-102.0 | We'll take a cup of kindness yet, |
| 28 | 102.5-105.46 | The stream is seen; the move is shown | Hill to stream | front: I points down at the glinting stream (102.9), I, R and T run toward the lens and the bank (103.6 on); behind: M gives the cup back to P (102.8-103.8), then M and F rise from the bench (104.0 on) | R whoops | I at the stream then back at the others | G, stream glint in the lower right (8.4,-1.3,0.95) -> (6.4,-3.3,0.70), 44 | For auld lang syne. |
| 29 | 105.46-109.24 | Paddle in the stream | Stream | I and R step down into the water facing the lens (106.2), paddle with lifted knees on "paddled" (106.96 on), rings at every step; T jumps in (107.6) with a splash; on the bank behind left, M, F and P arrive | squeals; I lifts her dress hem a little | I to her feet, then the lens on "stream" | full-body G, low (10.0,2.3,0.80) -> (10.0,-0.5,0.55), 44; STREAM card top right 108.54-110.5 | We two have paddled in the stream, |
| 30 | 109.24-112.82 | The sun, and supper time | Stream | I, body to the lens, turns her head and points at the big low sun over the cottage chimney on "sun" (110.20, profile under 1.2 s); chimney smoke rises; on the bank M rubs her tummy and beckons on "dine" (111.40); F nods; R splashes T | P copies the tummy rub | I at the sun, then at M, then the lens | G (10.9,1.6,0.80) -> (9.0,-1.2,0.90), 50; sun in the upper left third | From morning sun till dine; |
| 31 | 112.82-116.8 | "Seas between us": far apart across the water | Stream | I and R stand 2.2 m apart, each stretching both arms toward the other on "seas" (113.18) and "between" (113.96); T bounds through the gap with a big splash on "roared" (115.92) | both flinch and laugh | at each other across the water | full-body G, low so the water looks broad (10.5,2.6,0.60) -> (10.5,-0.4,0.60), 50 | But seas between us broad have roared, |
| 32 | 116.8-120.34 | Other thread: Pip fills her cup; the friends close the gap | Stream edge | P squats in the shallows and dips her cup (117.2), lifts it full (118.0); T shakes himself beside her (118.4), sparkle spray; behind right I and R wade together and join both hands (118.6); on the bank M and F turn for home hand in hand (118.6) | P squeals at the spray | P at her cup; I to the lens, singing | MS on P and T, I and R behind (7.6,0.6,0.50) -> (9.0,-1.1,0.45), 40 | Since auld lang syne. |
| 33 | 120.34-123.84 | Chorus 4: out of the water; big hand, little hand | Stream west end | I wades to the low west bank, steps out toward the lens and takes P's free hand on "dear" (122.48); R and T hop out; the sky turns gold; the grannies walk ahead, small, frame left | P looks up at I | I down at P; R at T | G (7.0,0.2,0.85) -> (8.9,-1.2,0.60), 42 | For auld lang syne, my dear, |
| 34 | 123.84-127.46 | Walk home; the lanterns wake one by one | Path | M and F in front, hand in hand, swinging gently (the Swing, walking); behind them I slow with P by the hand, R skipping with T; lanterns light at 124.44, 125.32 and the border pair at 126.22; R points at each | P "ooh" | children at each new light; grannies at each other | G shallow diagonal, walkers toward the lens (2.4,-1.7,0.95) -> (5.6,-2.4,0.80), 42 | For auld lang syne, |
| 35 | 127.46-131.98 | The Offer: a cup of water for the puppy | Border | T pants; P stops, lifts her cup in two hands and lowers it to him on "cup" (129.16); T laps (129.9-131.4), a ring in the cup; I lets go of her hand (127.6) and bends, hands on knees | P whispers face, delighted | P at T; I at P, proud | low MS (3.3,-0.3,0.55) -> (3.8,-2.35,0.50), 32; CUP card top left 129.16-131.5 | We'll take a cup of kindness yet, |
| 36 | 131.98-134.48 | Lantern terrace revealed | Terrace | the string lanterns light on "lang" (132.7); M and F at the table, M opens her arms in welcome; R at his front mark points up at the lights; cups steam | R jumps once | all up at the lanterns, then M to the lens side | G (1.6,-0.5,1.05) -> (-1.0,-2.9,0.95), 42 | For auld lang syne. |
| 37 | 134.48-136.5 | The last two arrive; fireflies | Lawn | I and P walk in hand in hand; fireflies rise round them; T trots to his bowl | I turns her head in wonder | at the fireflies, then ahead | G (-0.5,-0.6,0.80) -> (1.6,-2.4,0.70), 40 | (instrumental) |
| 38 | 136.5-140.6 | "There's a hand": the open hand | Terrace front | I and R at the front marks; I holds out her open right hand, palm up, on "hand" (138.40); her left hand goes to her heart on "friend" (139.98) | R's smile grows | I at R; R at her hand, then her face | MS two-shot, hands at chest height in the middle (-1.0,0.0,0.82) -> (-1.0,-1.95,0.74), 30; HAND card top right 138.4-139.8, FRIEND card same place 139.98-141.6 | And there's a hand, my trusty friend! |
| 39 | 140.6-144.06 | "Give me a hand": the hands meet | Terrace front | R lays his hand in hers on "hand" (141.92); her fingers close (142.3); one small swing on "thine" (142.92); behind, soft, M and F clasp hands the same way (142.5) | both laugh | at the joined hands, then each other, then the lens | closer MS (-1.0,-0.4,0.80) -> (-1.0,-1.95,0.72), 24; HAND card top right 141.92-143.6 | And give me a hand of thine! |
| 40 | 144.06-148.14 | The good-will draught: everyone drinks together | Terrace | all take their cups (144.3-145.8; P already holds hers); on "draught" (147.08) R, P, M and F drink deep, cups tilted in a row; I holds hers at her chest, singing; T laps at his bowl | I rocks on her toes | I along the row, then the lens | G frontal (-1.0,1.0,1.00) -> (-1.0,-2.8,0.80), 40 | And we'll take a right good-will draught, |
| 41 | 148.14-151.56 | Four moustaches | Terrace | cups come down (148.4): R, P, M and F all have cocoa moustaches; cups back on their spots (R 149.6, M 149.9, I 150.2; P lifts hers up to F, F takes it 149.6 and sets it down 150.6, then her own 151.2) | everyone laughs; M dabs her lip | I pointing along the row, to the lens on "syne" | MS row (-0.9,0.2,0.90) -> (-0.9,-2.7,0.80), 34 | For auld lang syne. |
| 42 | 151.56-155.5 | Chorus 5: the line forms | Terrace to lawn | all walk to the arc marks; M and F arrive first and join hands on "dear" (153.94); I takes F's hand, P's and R's hands join last (154.6-155.4); T sits front right | P looks up left and right at the big hands | at each hand as it joins, then the lens | G (0.7,0.9,1.00) -> (0.6,-2.9,0.80), 46 | For auld lang syne, my dear, |
| 43 | 155.5-160.8 | Payoff: five hands joined, the Swing | Lantern lawn | all five in an open arc facing the lens, hands joined in one chain; four slow swings (155.94, 156.84, 157.66, 158.7), bodies swaying; lanterns sway, fireflies; T wags, then trots toward the table (159.9) | P swings biggest, off the beat | to the lens; neighbours glance at each other | G frontal (1.2,1.1,1.05) -> (1.2,-3.0,0.85), 40 | For auld lang syne, |
| 44 | 160.8-165.8 | Payoff: the five daisy cups together | Table | nobody in front: red, blue, the little orange between them, yellow and green in front, pot behind, steam, lantern glow; T's nose rises at the table edge (161.5); a firefly lands on the red rim on "kindness" (163.6); T turns to his bowl and laps (164.4 on) | n/a | T at the cups, then the bowl | INS (-1.15,-1.2,0.64) -> (-1.0,-2.6,0.60), 26; CUP card top right 162.72-165.2 | We'll take a cup of kindness yet, |
| 45 | 165.8-171.0 | The big finish: hands high | Lantern lawn | the chain raises the joined hands high on "auld" (166.62), holds, lowers slowly from "lang" (168.62), and all lean their heads toward their neighbours on "syne" (170.14) | sigh of contentment | to the lens, soft smiles | G frontal (1.2,0.6,1.10) -> (1.2,-3.0,0.90), 36; push in 0.1 m/s | For auld lang syne. |
| 46 | 171.0-176.0 | Walk to the gate together | Lawn to gate | hands let go; all walk toward the lens and the gate, each at their own pace: F with P by the hand, R beside I, M behind, T ahead; the lantern table with the cups behind them | R and I bump shoulders | ahead, and at each other | G, walkers toward the lens (2.5,-5.0,1.00) -> (0.9,-3.2,0.80), 46 | (instrumental) |
| 47 | 176.0-179.5 | The children's goodbye | Gate | I and R side hug, a palm on each other's arm (176.8-178.6); P pats T's head; grannies clasp hands once more behind, soft | R presses his hat on, grins | I and R at each other; P at T | MS (2.6,-4.4,0.80) -> (1.4,-4.9,0.75), 28 | (instrumental) |
| 48 | 179.5-183.5 | The leavers wave from the gate | Gate, from the garden | F, R and P stand in the open gate facing the garden; F waves big, R waves both hands, P waves one; at 181.5 they turn and walk east along the lane | P blows a kiss | to the lens | G (1.5,-3.2,0.95) -> (1.6,-6.3,0.85), 38 | (instrumental) |
| 49 | 183.5-187.52 | Final hold: home, and the cups stay together | Gate, from the lane | I, M and T in the gate opening facing the lane; I waves (h65 wave), then hand on heart (185.4); M's palm on I's shoulder, she nods; T wags and blinks; over the hedge behind them the lantern table and the two daisy cups side by side; end text from `look.end_text` | warm stillness | to the lens | MS-G slightly raised (0.6,-7.4,1.30) -> (1.6,-5.3,0.75), 36; no pullback | (instrumental) |

49 shots. Longest run of one framing: three (9-11 are G, MS, MS two-shot; 43-45 are G, INS, G). Other-thread shots: 4, 8, 12, 15, 18, 23, 25, 27, 32, 35, 44, 48.

## 6. Movement table

Age profiles: Pip = toddler, Isla and Rafi = child, Mae and Fern = elderly. Most ids exist only in motion v2: every shot carries `motionVersion: 'v2'` (named in the delivery note). No motion code in the episode files; NEW actions are package skills with Lab scenes. On-screen walk pace, own per person: Isla 0.85 m/s (captured walk_happy), Rafi 0.70 (walk-child; 0.45 with the cup, walk_careful), Pip 0.42 (walk-toddler; s63_toddle_quick 0.6 in shot 20), Mae 0.48 (walk-elderly), Fern 0.58 (walk-elderly, longer stride). Children's runs: run-child about 1.6 m/s. No clip is sped up on screen.

| Shot / time | Character | Age profile | Action | Catalogue id or NEW | Emotion | Props and contacts |
|---|---|---|---|---|---|---|
| 1, 14, 19 | Isla | child | hold a cup up in both hands; set it on the table | h65-raise-two-mira, then h65-place-low-mira | emotion-happiness-child | palms on the cup sides, gap 1.5 cm or less; cup rests on the table before release |
| 2, 7, 8 | Rafi | child | carry the blue cup in both hands, careful walk; place it | walk-child (captured walk_careful) with h65-carry-small-melchior hands; h65-place-low-mira | emotion-calmness-child | both palms on the cup; released only on the table |
| 2 | Fern | elderly | push the gate open, walk through hand in hand with Pip | NEW (easy): arm reach and push; hand-walk-toddler on the elderly profile | emotion-happiness-adult | right palm on the gate rail before it moves; the gate follows the hand |
| 2, 7, 20, 34, 37, 46 | Pip | toddler | toddle; quick toddle | walk-toddler; captured s63_toddle_quick | emotion-excitement-child | in 2 and 46 her hand in Fern's, in 33-37 in Isla's |
| 2, 46-49 | Fern, Rafi, Pip, Isla, Mae | all | wave | captured wave_big (Fern), wave_hello (Rafi), wave_short (Pip), h65-wave-mira (Isla), wave_short (Mae) | emotion-happiness-adult / child | none |
| 3, 20, 21, 28 | Isla, Rafi | child | run, stop | run-child, captured run_stop | emotion-excitement-child | foot lock automatic; do not call lockFeet |
| 3 | Isla | child | both hands to the cheeks; point; happy hop | h65-cheeks-mira; h65-point-kai (child profile); captured r60_hop_happy | emotion-surprise-child | palms on cheeks, not into the face |
| 4, 39 | Mae + Fern | elderly | clasp both hands, small shake | NEW (medium): two-hand clasp from captured handshake. Fallback: one-hand handshake, same shot | emotion-affection-adult | palms meet, gap 1.5 cm or less |
| 4 | Pip | toddler | peek from behind Fern | captured peek_a_boo | emotion-curiosity-child | one palm on the coat |
| 5, 13 | Isla | child | open palm toward someone; shrug | h65-openpalm-mama (child profile); captured shrug | emotion-curiosity-child | none |
| 6 | Isla, Rafi | child | head shake; fingertip to temple | NEW (easy): head shake; NEW (easy): temple tap | emotion-happiness-child | fingertip beside the temple, never over the eye |
| 5-49 | Mae, Fern | elderly | walk; sway and soft clap | walk-elderly; dance-elderly | emotion-happiness-adult | none |
| 10, 21, 32 | Isla + Rafi | child | stand and run hand in hand; the Swing | h65-hold-children; h65-hold-walk-mira-tobi (run variant: NEW easy, arms only) | emotion-happiness-child | palm in palm |
| 11 | Isla to Rafi | child | the Offer: two-hand lift, turn, hold out, two-hand take | NEW (medium): offer-cup-two-hand, from h65-raise-two-mira with captured m61_give_object_R and m61_receive_object. Fallback: Isla sets the cup on the table rim in front of Rafi and he lifts it, same shot | emotion-affection-child | four palms on the cup before the giver lets go; world pose kept at hand-over |
| 12 | Mae to Fern | elderly | hand a cup over, standing | give-teddy pattern with captured m61_give_object_R, m61_receive_object. Fallback: each lifts her own cup | emotion-affection-adult | cup held by the handle; contact, then release |
| 15 | Fern to Pip | elderly, toddler | lift the little cup, bend a little, hand it down | give-teddy (adult to child) on the elderly and toddler profiles | emotion-affection-adult | Pip's palms on both handles before Fern lets go |
| 15 | Pip | toddler | both arms up, "me too" | h65-cheer-kai | emotion-excitement-child | none |
| 16, 27, 40 | Mae, Fern | elderly | drink from a cup (standing; seated upper body in 27) | drink-elderly | emotion-calmness-adult | rim within 4 cm of the lips mesh; no mouthing during the sip |
| 16, 40 | Rafi, Pip | child, toddler | drink with two hands | NEW (medium): drink-two-hand-child, from drink-elderly and the lips target of ep 69. Fallback: rim raised to the lips with a smaller tilt, face fully visible | emotion-calmness-child | both palms on the cup; rim within 4 cm of the lips |
| 17 | Isla + Rafi; Mae + Fern | child, elderly | clink two cups | NEW (medium): cup-clink. Fallback: rims stop 3 cm apart (a toast), same shot | emotion-happiness-child / adult | rims touch for 0.2 s, no pass-through |
| 19 | all | all | raise the cup high and lower it | h65-raise-two-mira (children, toddler profile for Pip); NEW (easy) one-hand raise for the grannies | emotion-excitement-child | cups upright |
| 20, 28, 32-37 | Pip | toddler | walk carrying her cup | walk-toddler with h65-carry-small-melchior hands (one handle in one hand when her other hand is held) | emotion-happiness-child | cup upright |
| 22 | Isla, Rafi | child | squat, pinch the stem, stand with the daisy, hold it up | squat-pick-child, then h65-raise-one-kai (child profile) | emotion-curiosity-child | stemGrasp fingers closed before the stem leaves the soil |
| 23, 28 | Mae, Fern | elderly | sit on the bench, later stand | sit-bench-elderly | emotion-calmness-adult | hip height checked against the seat top |
| 23, 26 | Pip | toddler | plop onto the grass, pat her boots, get up | h65-sit-floor-kai | emotion-happiness-child | palms on the boot toes |
| 24 | Isla, Rafi to Mae, Fern | child, elderly | give a daisy sideways to a seated granny | captured m61_give_object_R / m61_receive_object | emotion-affection-child | stem passes finger to finger |
| 25 | Mae, Fern | elderly | heads together | NEW (easy): seated lean | emotion-affection-adult | temples 2 cm apart, no intersection |
| 26, 34 | Mae + Fern | elderly | hands joined, the Swing seated; then walking hand in hand | h65-hold-children (elderly profiles); captured walk_hand_hold | emotion-happiness-adult | palm in palm |
| 27, 35 | Pip | toddler | the Offer: hold her cup out up to Mae; down to Tam | h65-raise-two-mira (toddler profile); NEW (easy) lower with two hands | emotion-affection-child | Mae's palms on the cup before Pip lets go; in 35 Pip never lets go |
| 29 | Isla, Rafi | child | step down 9 cm into the water and paddle with lifted knees | h65-step-down-mira-5 pattern for the step; NEW (medium): paddle-child (walk-child with raised knee lift, feet on the stream bed, a water ring per step). Fallback: stand ankle-deep and stamp-splash twice (dance-child stomp), same shot | emotion-excitement-child | feet on the bed height function, never under it |
| 30 | Isla | child | point at the sun, head turned | h65-point-kai (child profile) | emotion-curiosity-child | pointing arm on the sun's side |
| 30 | Mae | elderly | rub the tummy, beckon | NEW (easy) | emotion-happiness-adult | palm on the cardigan, not inside it |
| 31 | Isla, Rafi | child | reach both arms toward a friend | h65-open-arms-mama (child profile) | emotion-affection-child | none |
| 32 | Pip | toddler | squat and dip the cup | h65-squat-pick-kai | emotion-curiosity-child | cup rim under the water surface for 0.5 s |
| 33-37 | Isla + Pip | child, toddler | walk hand in hand at Pip's pace | h65-hold-walk-mama-kai pattern on child and toddler profiles (NEW easy variant) | emotion-affection-child | palm in palm; Isla shortens her step |
| 34 | Rafi | child | skip and point | captured walk_happy with r60_hop_happy; h65-point-kai | emotion-excitement-child | none |
| 36 | Mae | elderly | open arms in welcome | captured f62_open_arms_welcome | emotion-happiness-adult | none |
| 38 | Isla | child | hold out an open hand; hand on heart | h65-openpalm-mama; h65-heart-mira | emotion-affection-child | palm flat on the chest |
| 39 | Rafi + Isla | child | lay a hand in a hand, close, one swing | captured handshake (child profiles) | emotion-affection-child | palms touch before the fingers close |
| 42, 43, 45 | all five | all | open arc, hands joined in one chain; swing; raise and lower | NEW (hard): ring-arc-5, from the ring solver of `Rose60Dance.js` and h65-hold-children. Fallback shot 43F and 45F, same cameras: two chains, Mae + Fern hand in hand and Isla + Pip + Rafi hand in hand, 0.5 m apart, same swing and raise | emotion-happiness-child / adult | four palm-in-palm links, gap 1.5 cm or less through the swing |
| 45 | all five | all | lean heads toward the neighbours | NEW (easy) | emotion-affection-child | no head contact |
| 47 | Isla + Rafi | child | side hug | h65-hug-children | emotion-affection-child | a palm on each other's arm |
| 47 | Pip | toddler | pat the puppy | pet-child (toddler profile) | emotion-affection-child | palm on the head, not into it |
| 49 | Mae | elderly | palm on Isla's shoulder, nod | h65-embrace-shoulders (one hand) | emotion-affection-adult | palm on the shoulder |
| 1-49 | Tam | animal | trot, sit, lie, sniff, wag, play-bow (exist in `Dog62` / `Manger61Pets.posePet`); nose boop, sneeze, roll, shake, lap, pant, splash jump | animal module; the last seven are NEW (easy) pose keys | n/a | nose touches the hand or cup at the boop; paws on ground or stream bed; a water ring at each splash |

## 7. Physical interactions as chains

Every chain: rest, approach, look, reach, contact, grip, lift, carry, place, release, withdraw. Nothing moves before a hand is on it; nothing is let go in the air.

| Thing | Rest and support | Giver / mover | Taker | Times (s) |
|---|---|---|---|---|
| Red cup | Isla's hands, then the table spot | Isla places | Mae lifts it herself | place 1.6-2.5; Mae lifts 55.5, table 69.6; lifts 144.6, table 149.9; stays to the end |
| Blue cup | Rafi's hands from the gate | Rafi places 26.6-28.0 | Mae lifts and gives to Fern, contact 42.1, release 42.9 | Fern holds 42.9-69.9, table; lifts 144.9, table 151.2; stays to the end |
| Green cup | table | Isla: grip 37.52, offer 38.56 | Rafi: contact 39.28, Isla releases 39.7 | Rafi holds to 69.5, table; lifts 144.3, table 149.6 |
| Yellow cup | table | Isla lifts 48.6 | herself | table 69.2; lifts 144.5, table 150.2. Isla never drinks on a verse line |
| Orange cup | table | Fern: lift 51.6, offer 53.34 | Pip: contact 54.06, Fern releases 54.5 | Pip carries it 54.5-149.6. Pip to Mae: offer 99.60, Mae grips 100.22, Pip lets go 100.5, Mae sips, back to Pip 102.8-103.8. Dip 117.2-118.0. Held for Tam 129.16-131.4. Pip up to Fern 149.6, table 150.6 |
| Two daisies | soil of the patch | Isla, Rafi pick 80.08 | Mae 88.5, Fern 89.0 (stem to fingers) | grannies hold them to 104; left on the bench seat when they rise (104.0) |
| Gate | hinge | Fern's palm 3.0-4.2 | stays open all day | Fern closes nothing; it stays open in 46-49 |
| Hands joined | n/a | Mae-Fern 12.0; Isla-Rafi 33.8, 76.18, 118.6, 141.92; Mae-Fern seated 95.0; Isla-Pip 122.48-136; chain of five: Mae-Fern 153.94, Fern-Isla 154.4, Isla-Pip 154.8, Pip-Rafi 155.2; released 171.2 | | order of the chain west to east: Mae, Fern, Isla, Pip, Rafi |
| Tam's bowl | ground (0.35, -2.2) | nobody moves it | Tam laps 147.0, 164.4 | water ring in the bowl |

Seats and reach (from the measured cast): each granny's reach to her cup spot 0.60 m or less with a small lean; each child's reach 0.45 m or less (if not, table radius 0.40); performers 1.05 m apart where the action allows, 0.70-0.85 m in the chain (set by joined arms), 0.95 m between Isla and Rafi for hand-overs.

## 8. Lyric-to-action synchronisation

| Word (s) | What is seen on it | Shot |
|---|---|---|
| acquaintance 16.14 | open palm to the two grannies hand in hand | 5 |
| forgot 17.62; never 18.98; mind 20.78 | shrug; head shake; finger to temple | 5, 6 |
| auld lang syne 27.5-28.24 | the blue cup set beside the red one | 8 |
| my dear 31.92, 61.52, 92.96, 122.48, 153.94 | pat on the arm; granny clink; heads together; big hand takes little hand; grannies join hands | 9, 17, 25, 33, 42 |
| cup 38.56 | Offer, Isla to Rafi, CUP card | 11 |
| cup 47.60; mine 50.24 | Rafi raises his cup; Isla hugs hers | 13, 14 |
| cup 53.34 | Offer, Fern to Pip | 15 |
| cup 68.16 | five cups raised, CUP card | 19 |
| two 76.18; run 77.30; hills 78.96 | hands join; run; hills fill the frame | 21 |
| picked 80.08; daisies 80.90 | fingers close on the stem; daisy held up, DAISY card | 22 |
| weary 85.26; foot 86.34 | Mae sits heavily; Pip pats her boots | 23 |
| cup 99.60 | Offer, Pip to Mae, CUP card | 27 |
| paddled 106.96; stream 108.54 | paddling steps; STREAM card | 29 |
| sun 110.20; dine 111.40 | point at the sun; tummy rub and chimney smoke | 30 |
| seas 113.18; roared 115.92 | arms across the water; Tam's splash | 31 |
| cup 129.16 | Offer, Pip to Tam, CUP card | 35 |
| hand 138.40; friend 139.98; hand 141.92 | open hand, HAND card; hand on heart, FRIEND card; hands meet, HAND card | 38, 39 |
| draught 147.08 | four cups tilt together | 40 |
| cup 162.72 | the five daisy cups, CUP card | 44 |
| auld 166.62; syne 170.14 | joined hands high; heads lean in | 45 |

**Learning extra (chosen): five word cards.** CUP (cup picture), DAISY, STREAM (three wavy lines), HAND, FRIEND (two smiling faces). A rounded cream card with one flat picture and the word under it in dark navy rounded capitals, card height 17% of the frame height, letters 5% (readable at 640 px wide), fading in 0.25 s on the word's start and held about 2.2 s, in the clear corner named in the shot list, never over a face, hand or cup, clear of the lower 15% (captions). CUP appears on the "cup" of every chorus, the same card each time (36.78-171 s: five times). One card at a time. Built as a screen overlay in the stage (pure function of song time).

## 9. Camera plan

- Every lens is on the side the faces look, 0.50-1.30 m high; children's shots 0.55-0.95 m, group shots with adults 0.95-1.15 m, the two payoff shots raised (19 at 1.10 m, 49 at 1.30 m). No aerial shot, no shot from behind, no moving camera during an Offer, a pick, a drink or a hand-over; the only moves are the 0.1 m/s push in shot 45 and nothing else.
- Field of view 24-50 degrees as listed; reach size with the lens, not by going closer than about 1.6 m.
- Cameras were fixed before decor. The builder projects every lantern, pole, post, hedge, flower, steam puff, card, cup, person and Tam through each shot at its start, middle and end and moves or hides (fixed for the shot) whatever overlaps a face, hand, cup or card. Lantern string 2.0 m or higher; border lanterns outside the lane; Tam sits beside, never in front of, a child.
- Shots 46, 47 and 49 look south or south-west: the far-tree ring, the oak at (-4.5, +1.5) and the hedge at z +6 close that side. Shot 49: the leavers are east of x 2.6 by 183.5 and outside the frame.
- Shot 30: Isla's profile to the sun lasts under 1.2 s; if the face check flags it, turn the sun 10 degrees toward the frame centre, do not drop it from the frame.
- 6-ray lens probe on every shot (start, middle, end) before the render.

## 10. Lighting over the day and materials

Near-white key and neutral grade all day, faces bright, also at dusk (red/blue ratio 0.85-1.3); only the sky dome and small things carry colour.

| Song time | Sky and light |
|---|---|
| 0-75 | bright spring morning, high pale-blue sky, small cumulus |
| 75-105 | high noon light on the hill, shorter shadows |
| 105-120 | late afternoon: a large soft golden sun disc low in the west-north-west over the cottage; long soft shadows |
| 120-134 | dusk: peach horizon, lilac-blue above; path lanterns wake at 124.44, 125.32, 126.22; string lanterns at 132.7 |
| 134-187.52 | gentle lantern evening: deep blue sky, first stars, fireflies, lit cottage windows and far-house windows; near-white fill keeps every face readable |

Materials: enamel cups (soft highlight, painted daisy), oiled wood table and bench, wool and cotton cloth with painted weave, rubber wellies with a soft sheen, paper lanterns (warm emissive), translucent stream with pebbles, ring ripples and a light sparkle, grass and plants of the ep 63 kind growing from soil. Cocoa moustache: a soft brown decal above the lip (shots 16 on Pip to 62.4; shot 41 on four faces to 155). Face layers do not receive shadows.

## 11. Visual progression and story continuity

- **Each chorus has its own purpose**: C1 teaches the Swing and the Offer (child to child, then granny to granny); C2 is the clink and the toast and ends with the walk out; C3 belongs to the grannies on the hill and to Pip's Offer; C4 is the walk home as the lanterns wake, with the Offer to the puppy; C5 is all five hands and all five cups.
- **Places**: terrace 0-72, path 70-76, hill 75-105, stream 105-123, path 123-132, lantern terrace 132-171, gate 171-187.5. No activity runs over 40 s unchanged; the second half brings the stream, the dusk and the lanterns.
- **Every move is shown**: gate arrival (2), walk to the table (7), walk and run east (20), run down to the stream (28), out of the water (33), walk home (34, 37), walk to the gate (46), leaving along the lane (48).
- **Per character, per section** (a different action each; longest stay on one mark about 12 s):

| Section | Isla | Rafi | Pip | Mae | Fern | Tam |
|---|---|---|---|---|---|---|
| Intro | shows the cup, runs, gasps | carries the cup | waves, peeks | walks over, clasps hands | opens the gate, waves, clasps | ears up, runs, play-bow |
| V1 | sings, shrugs, taps temple | shakes head, places the cup | toddles with Tam | hand in hand, walks | hand in hand, walks | sits, tilts, trots |
| C1 | Swing, Offer | Swing, takes the cup | hand to Tam | pat, clap, gives the blue cup | takes the cup, steps to Pip | boop, sniffs the table |
| V2 | "your", "mine" | raises his cup, sips | chases Tam, is given her cup, moustache | steps west, sips | gives Pip the cup, sips | is chased, watches |
| C2 | clink, toast, points, runs | clink, toast, runs | cup clink with Tam, keeps her cup | clink, toast, walks | clink, toast, walks | boop, sneeze, leads |
| V3 | runs, picks, gives a daisy | runs, picks, gives a daisy | plops, pats boots | walks, sits, takes a daisy | walks, sits, takes a daisy | bounds, flops |
| C3 | sways, points at the stream, runs | sways, runs | gets up, Offers to Mae | heads together, Swing, sips, rises | heads together, Swing, rises | rolls in the daisies |
| V4 | paddles, points at the sun, reaches | paddles, splashes, reaches | walks down, copies the tummy rub, fills her cup | walks to the bank, beckons, turns home | walks to the bank, nods, turns home | jumps in, splash, shakes |
| C4 | steps out, leads Pip | hops out, skips, points at lights | walks with Isla, Offers water | walks ahead hand in hand, welcomes | walks ahead hand in hand | pants, laps from the cup |
| V5 | open hand, heart, sings | gives his hand, drinks | drinks, moustache, gives the cup up | clasps hands, drinks | clasps hands, drinks, sets cups down | laps at his bowl |
| C5 | walks, chain, raise | walks, chain, raise | walks, chain, big swing | first link, chain | first link, chain | sits, visits the cups, laps |
| Outro | walks, hugs, waves, hand on heart | walks, hugs, waves, leaves | pats Tam, waves, kiss, leaves | walks, palm on Isla's shoulder, nods | walks, waves, leaves | walks, is patted, wags |

- **Continuity that must hold**: clothes never change; the gate stays open from 4.2; cups are on the table or in a hand exactly as the chain table says (the pot and the bowl never move); Pip holds the orange cup in every shot from 54.5 to 149.6; the daisies are with the grannies from 88.5 and stay on the bench after 104; moustaches as listed; the sky only moves forward; the lanterns stay lit once lit; the two big cups are side by side on the table from 151.2 to the last frame.
- **Staging lines the builder can check** (playbooks): furniture sized from the measured cast; drinking aims at the real lips; every held object has a chain and a support; nothing between lens and face; children at the table stand at its sides or front marks turned to the lens, never with their backs to it; the givers at the bench stand at its ends reaching sideways; payoff shots 19, 44 and 49 raised or clear; the pick, the Offer and the paddle are shown whole and full-body; ground features are separate height functions 3 cm apart.

## 12. Facial expression and gaze

Isla: bright, open, brows up on the questions of V1, eyes to the lens on the last word of every verse line; she looks at whatever she names (cups, daisy, stream, sun, hand). Rafi: careful and shy at the gate (eyes on the cup), open laughter from the toast on. Pip: wide eyes on the cup whenever it moves; she watches faces when she gives. Mae and Fern: soft smiles, slow blinks, they look at each other on every "my dear". Listeners watch the one acting. Blinks every 3-5 s, never during a card's first second. Limits as in ep 65 (smile 0.84 or less, eye-wide 0.45 or less, no brow-down). Tam looks at the thing in play (cup, hand, splash).

## 13. Sample shots

Sample clip: shots **1, 2, 11, 14, 15, 22, 29, 34, 43** (9 whole shots, in film order), 3.00 + 4.00 + 3.86 + 3.18 + 4.34 + 2.88 + 3.78 + 3.62 + 5.30 = 33.96 s.

| Need (PRE-FLIGHT 10) | Shot |
|---|---|
| The real opening shot | 1 |
| Every place | terrace 1, 11; gate 2; hill 22; stream 29; path at dusk 34; lantern lawn 43 |
| Every character at medium or closer, face to the lens | Isla 1, 14 (the lead singer close, lip-sync); Rafi 11, 22; Pip and Fern 15; Mae 1 (behind Isla; if she reads smaller than medium, widen shot 1's field of view to 36, not the sample list); Tam 1, 2, 29 |
| The hero cup, close and moving | 1 (red), 11 (green, hand to hand), 15 (orange) |
| One group walk, each at their own pace | 34 (also 2) |
| The hardest hand action, the whole chain | 11 (the Offer); the hardest body action: 43 (chain of five) |
| The learning extra on its word | 11 (CUP), 22 (DAISY), 29 (STREAM) |
| NEW movements in the sample | Offer (11), paddle (29), chain (43), toddler hand-down (15) |

Not in the sample: sitting on the bench, drinking, the clink, the gate farewell.

## 14. Three thumbnail concepts

1. **Thumbnail A, "Two daisy cups" (chosen)**: Isla and Rafi cheek-close in the centre, each holding a big daisy cup (red, blue) toward the viewer with steam curls; Tam's head between them; the two grannies hand in hand, small, behind on the right; bright morning garden. Text: "Auld Lang Syne" and a small "Happy New Year". Faces and cups cover about 65% of the frame.
2. **Thumbnail B, "Hands together"**: the five in the lantern arc with joined hands raised, coloured lanterns above, Tam in front. Text: "Auld Lang Syne".
3. **Thumbnail C, "Splash"**: Isla and Rafi paddling, Tam mid-splash, the big sun behind. Text: "Happy New Year Song".

Choice: A. The cup is the word sung most often, the faces are large, and shots 1-3 open on exactly this picture (red cup at 0 s, blue cup at 3 s, both children together by 9 s). B is the back-up if the user wants the New Year mood; C does not say which song it is. Files are made only at final (B5c sticker style).

## 15. Duration recommendation

Duration: 3:08 (187.5 s), the whole song as given. It is the user's finished song and may not be cut or stretched (STORY-03); five verses each need their chorus. It is longer than the 2:00-2:45 experiment, so this film does not use an experiment slot; the counter stays as it is.

## 16. Creative retention plan (12 items; hypotheses, not predictions)

1. Audience and goal: ages 1-5 with a parent at New Year; "friends share and hold hands"; warm, a little funny, calm at the end.
2. Opening hook: a child's face and a steaming daisy cup in frame 0; a bell; a twin cup at the gate.
3. First 30 s: section 4.
4. Main musical hook: "For auld lang syne" (the Swing) and "a cup of kindness" (the Offer).
5. Performance: five ages move differently; Rafi goes from careful to free; Pip is always a beat late and wholehearted; grannies only walk, stand, sit once, nod, clap and hold; Tam has a job in every section.
6. Purpose of each shot: the objective column.
7. Visual developments: a new giver and taker per chorus, hill, stream, sun, dusk, lanterns one by one, fireflies, five cups together, five hands together.
8. Learning and joining in: the Swing, the Offer, shrug and head shake, five word cards, "same cup, different colour", copying Pip's tummy rub.
9. Possible drop-off moments: (a) 0-13.5 s without singing; (b) 29-70 s at one table; (c) the slow V3 line about weary feet; (d) the fourth chorus; (e) the slow last chorus and the 16.5 s outro.
10. Fixes: (a) a four-beat story with two reunions and the twin cup before the first word; (b) a different pair, a different cup and a different framing every line, Pip's cup at 53 s, the moustache at 57.6, Tam's boop at 64.3, the toast at 68.2; (c) Pip's plop and boot pat on "foot"; (d) it is a walk through waking lanterns with the Offer to the puppy; (e) the chain forms link by link, the cups insert with the firefly, hands high on the long note, then hug, wave and a last tail wag.
11. Thumbnails: section 14, choice A.
12. Duration: section 15.

## 17. Asset needs, prerequisites and checks

**Paid generation: none. 0 Meshy calls, 0 credits.** Nothing here needs approval to spend.

Built free: five people (ep 65 Blender builder, one spec file each from section 2); cottage front, hedge and gate with bell, round table, five daisy cups, pot, bowl, bench, hill and stream terrain, stepping stones, lantern string, four path lanterns, word-card overlay, sun disc, chimney smoke, moustache decals, butterfly, fireflies. Reused: ep 63 flora and far houses, ep 69 sky, kit and hero plants, ep 62 water rings, ep 62 puppy.

Technical prerequisites: `motionVersion: 'v2'` on every shot; NEW skills with Lab scenes (offer-cup-two-hand, drink-two-hand-child, cup-clink, paddle-child, ring-arc-5, two-hand clasp and the easy ones), then `node tools/motion/catalogue.mjs`; cast measured before any furniture; a canvas draw-path check for the word cards and the cup daisies; an opt-in stage setting for this episode only; `rig` rows for all six.

Quality checks (local scripts, rule 0c): `plan-check.mjs`; PRE-FLIGHT 11-18 on the sample; `check-all.mjs 70`; lens probe; blank-frame scan; projected overlap of every prop, card and body with every face box (0); palm-to-object gaps at each grab, carry and release in section 7; rim-to-lips distance on every sip; link gaps in the chain over shots 42-45; seated hip height on the bench; feet against the stream bed and the hill ground; closest body-to-body distance per shot; on-screen walk speeds against the paces in section 6; foot slide on every visible v2 walk; only Isla's mouth in verses; red/blue ratio per time of day; cup and card positions per time. Anything judged only by eye: `n/a: visual review off` (the sample sheet and the one look are the allowed exceptions).

## 18. Risks for the builder

1. **Chain of five (42-45)**: four links across three heights. Build the three-child chain first, then add the grannies; if a link will not hold through the swing, use the fallback shots 43F and 45F (two chains) and say so.
2. **The Offer (11, 15, 27)**: the cup must be in four palms before the giver lets go. The table-rim fallback keeps the lesson.
3. **Toon proportions**: children's hips are near 0.21-0.26 m; the table and bench heights in this plan are estimates until the cast is measured. Change the furniture, never the bodies.
4. **v2 walking toe defect** (open): many walks are visible (2, 7, 20, 34, 37, 46). Check feet, report it, do not patch toes per episode. Shots 20 and 34 frame the walkers from the knees up if the defect shows on the sample.
5. **Stream**: bed, water and bank must not flicker; wellies stand on the bed. If paddling steps slide, use the stamp-splash fallback.
6. **Hill slope**: runs and squats on sloped ground need the ground function under each foot; if a squat tilts, level a 0.6 m shelf under each pick mark.
7. **North-side cameras (46, 47, 49)**: the only shots that look south; dress that side after fixing them. If shot 49 cannot show the cups over the hedge, keep the people and drop the cups from that frame.
8. **Off-screen travel**: positions are continuous, but a character who is out of frame may travel faster than the on-screen pace (grannies between 72 and 83, between 119 and 131); never inside a shot.
9. **Singing while moving**: Isla sings while walking (7), running the last steps (21) and paddling (29); if lip-sync reads badly while running, start the run 0.3 s later so "We two" is sung standing.
10. **Shot 30**: three things in one frame (Isla, sun, Mae). Priority if it crowds: Isla and the sun; Mae's beckon can sit at the frame edge.

## 19. Pre-flight (lines 1-10)

1. Register: no wishes recorded. Lyric lines to shots: V1 5, 6, 7, 8; C1 9-12; V2 13-16; C2 17-20; V3 21-24; C3 25-28; V4 29-32; C4 33-36; V5 38-41; C5 42-45. Instrumental: 1-4, 37, 46-49. None unassigned.
2. Title subject (cup and lead singer) in shot 1 at 0 s, the old friends by 3 s (shot 2). Singing by 5 s is not possible: the song's first word is at 13.58 s (START line 3); the heard singer is in the picture from 13.58 (shot 5) and on every verse line. Changes through 0-45 s: 1.6, 3.0, 5.6, 7.0, 9.0, 12.0, 13.58, 16.1, 17.6, 19.0, 20.8, 21.8, 26.6, 28.3, 31.9, 33.8, 35.6, 37.5, 38.6, 42.1.
3. One day, morning to lantern evening, green season (daisies, paddling). Places: terrace, gate, hill, stream, path, lantern terrace. Second half: stream (29), dusk and lanterns (33-36). Moves shown: 2, 7, 20, 28, 33, 34, 37, 46, 48.
4. Section table in section 11; longest stay on one mark about 12 s; Tam acts in every section; grannies walk, stand, sit once, nod, clap, hold and hand a cup.
5. Nouns: cup 11, 13, 15, 19, 27, 35, 44; hills 21; daisies 22; weary foot 23; stream 29; sun and dine 30; seas 31; hand 38, 39; friend 38. Learning extra: five word cards in named corners; the pick, the Offer and the paddle shown whole.
6. Chorus purposes in section 11; no activity over 40 s; at most three shots running with one framing; other-thread shots listed under the shot list.
7. Chains in section 7; routes in sections 3 and 11; furniture from the measured cast; spacing in section 7.
8. Cameras in the shot list and section 9: face side, 0.50-1.30 m, payoff shots 19, 44, 49 raised or clear, no aerial, no move during a learning action.
9. Movement table in section 6 with ids, NEW with difficulty and fallbacks; five different walk paces.
10. Sample shots 1, 2, 11, 14, 15, 22, 29, 34, 43 = 33.96 s (section 13).

## 20. Evidence (rule ids applied)

- PROC-01, PROC-02, PROC-06, PROC-14, CREATE-01: one plan for one sample and one preview; no review loop, no predicted retention; local checks only.
- PROC-11, PROC-13: own geometry and builders only, 0 paid calls; ep 62, 63, 65, 67, 69 code reused, sources untouched.
- STORY-01, STORY-04: story, singer map, per-character table, a purpose per chorus, an action in every shot, other-thread cuts, links (arrive and leave by the gate, cups given and returned).
- STORY-03: song untouched; cuts on measured line starts; only Isla mouths verses; nobody mouths with a cup at the lips.
- TEACH-01 and EP69-L01, L03, L11, L12, L13: real cups, daisies and water in frame on their words; pick, Offer and paddle shown whole; one giver at a time; picture cards with one word; payoff in 43-45.
- CAST-01, CAST-02, CAST-05, CAST-07, CAST-08, CAST-09: five new people differing in age, height, build, skin, hair and silhouette; soft faces; cloth as single surfaces; rig rows first. CAST-03, CAST-04: n/a, no local AI generation.
- CAM-04, EP69-L05: cameras before decor, face side, all bodies and Tam as blockers, lantern heights from the sightline.
- SCENE-03, SCENE-08, EP69-L06, L07: ep 63 world from soil, hero cups ranked first, sun and cups large on their words. SCENE-07: n/a, no nativity or sleeping place.
- MOVE-01, MOVE-15, EP69-L02, L04, L08, L09: furniture and marks from measurements, lips targets, owned objects, shared motion package with a Movement table. EP69-L10: n/a, nobody sleeps.
- Ep 67 playbook items 1, 2, 3, 5, 7 and Ep 69 playbook items 1-8, 10, 11 are written as checkable lines in sections 3, 7, 9, 11, 17 (item 9, bedtime: n/a).
- Read: the handoff, BRIEF.md, START.md, REGISTER.md, LYRICS.txt, `music/timing-lines.json`, `music/voices.txt`, `music/analysis.txt`, PRE-FLIGHT.md, PREFLIGHT.md, CREATIVE-PERFORMANCE.md, MOTION-CATALOGUE.md, MOTION-WORKFLOW.md, MOTION-SYSTEM.md (versions, limits), PRODUCTION-CAPABILITIES.md, USER-PREFERENCES.md, the start-project skill, `tools/checks/plan-check.mjs`, scenes.md (both playbooks, "Ep 69 permanent learnings", "Ep 65 v1/v2/v3 feedback"), story.md and movement.md "Ep 69 permanent learnings", the ep 65 CAST.md, the ep 69 PLAN.md for format, header comments of `Fable69Kit.js`, `Stars67RSet.js`, `Farm62Water.js`.

## 21. Handoff reply

1. **Completed work**: this implementation-ready plan (concept, cast, map, opening, 49-shot list, Movement table, chains, sample shots, lighting, thumbnails, duration, retention plan, risks, pre-flight 1-10).
2. **Recommendations**: build "The Daisy Cups" as written; thumbnail A; Duration: 3:08 (187.5 s); word cards as the learning extra; sample shots 1, 2, 11, 14, 15, 22, 29, 34, 43.
3. **Evidence**: section 20; all times from `music/timing-lines.json` and `music/voices.txt`.
4. **Assumptions**: the ep 65 builder makes these five bodies with finger bones; the h65 and package skills accept them through age profiles; the ep 62 puppy can be loaded on this stage; `drink-elderly` works standing; body measurements (elbow, knee, reach) are estimates until measured; the intro bar lines (cuts at 3.0, 7.0, 11.0) are estimated from the verse length, not measured; START lines marked ASSUMED were followed, with two refinements: the supper is a garden terrace (no interior), and the evening "circle" is an open arc so nobody has their back to the lens.
5. **Unresolved issues**: singing cannot start before 13.58 s; v2 walking toe defect is open; the 12 s one-spot line is met by small re-marks at the table, which the builder must keep; group shots with adults put children at 45-55% of frame height, below the children-only target.
6. **Technical dependencies**: motion v2; NEW skills listed in section 17; new set modules; word-card overlay; cast measurements before furniture.
7. **Next actions**: save as `C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\projects\ep70-auld-lang-syne\PLAN.md`; tick PREFLIGHT.md lines 1-10 from section 19; run `node tools/checks/plan-check.mjs 70`; learnings briefs for assets and build; build cast, world and hero cups; measure; build the sample shots; send the sample and stop.
8. **Validation status**: inspected: the files in section 20. Not inspected: any picture, model or render; My World through the studio API; whether each catalogue id runs on new bodies; the puppy rig files; the beat grid of the intro. Nothing here has been built or watched, and no movement is claimed to look natural.
