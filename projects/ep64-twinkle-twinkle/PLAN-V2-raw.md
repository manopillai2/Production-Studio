# Ep 64 v2 "Twinkle Twinkle: Granny Rose's Lamplight Walk"
Rework requested in the user's own words (use `--feedback` with them, PROC-01): "I completely do not like the direction. I don't know what the grandma is doing from start to end, and there is some black shatter at the middle of the video ... take place in night ... the sky is beautiful, the stars are visible ... more characters if needed, more houses, make the city more colourful with street lights ..."

v1 stays frozen (PROC-04). v2 is a new opt-in stage, `setting.twinkle64v2`, built from copies named `Twinkle64V2*.js`. Kept from v1: the song, Teo, Granny, Baby Bunny, and the v1 nest/bench geometry (it passed the clipping gate).

## 0. Feedback register (PROC-08)
| # | Item | How v2 answers it |
|---|---|---|
| 1 | Looked like a green daytime garden under a mid-blue sky; stars tiny | Every shot is deep night: a navy-violet dome, 1500-3000 screen-sized stars, a Milky Way, a big crescent moon and a hero star. Light comes from practical lamps and the moon, not a day key. Night gate in section 9 |
| 2 | Granny's purpose unreadable | Granny Rose is the lamplighter of Lullaby Lane. She walks Teo home on her evening round, lights three lamps with her lantern-pole, gives Teo the last three lights to "count on", tucks him in and turns her lantern down at the end |
| 3 | "Black shatter" at about 140 s (a dark willow mass) | No drooping or dark trees anywhere. All foliage is pastel and lit. A dark-mass gate (section 9) runs on every shot |
| 4 | One small fenced garden for 251 s | Four connected places along a 20 m lane on a hillside, plus a valley town of about 70 lit houses opposite: the Square, the Moon Pond park, Lantern Lane and Granny's star garden |
| 5 | More characters, houses, colour, street lights | Adds Ama (lane neighbour, at her window), Pip (garden neighbour, at his window), Granny's kitten and a sleeping duck family. 8 unique hero houses, 12 street lamps, about 90 pastel lanterns and bulbs |

## 1. Emotion map (from the measured voice; kept from v1, design column new) and the story promise
The voice data shows a real small child. Each verse starts shy with a half-voiced first word (confidence: V1 "Twinkle" .34, V2 "Little" .47, V3 "Little" .24, V5 "Send" .08). The middles are confident long holds ("Sparkle" 2.34 s, "melody" 1.94 s, "gentle" 1.96 s). Breaths between lines are 0.6-1.2 s and make natural cut points. Energy sits at 0.14-0.19. The interlude peak (100-120 s) is the instrument, not the child. The count is rushed: "One" 141.78, "two" 143.50, "three" 143.64, only 0.14 s apart. Nothing in the data supports excitement, comedy or sadness.

| Section | Time | Measured | Feeling | Child should feel | v2 design |
|---|---|---|---|---|---|
| Intro | 0-11.52 | no voice, ~0.10 | hush, invitation | something gentle starts | Granny and Teo walk into the night square hand in hand; Granny lights the first lamp; Teo spots the faint star |
| V1 star | 11.52-47.04 | shy start, long holds | shy wonder growing into pride | "I can sing that too" | the star blooms behind him; his paint-brush arm "paints" the valley full of golden lamps; hands on heart |
| Instr. 1 | 47.04-64.16 | none | moving on | calm curiosity | hand-in-hand walk along the wall to the Moon Pond; more stars fill in |
| V2 moon | 64.16-98.80 | softest start; 1.2 s pause inside "Flowers close ... their" | hushed caring, then hope | tenderness, safety | the moon slides out of a cloud; he guides the clouds, tucks in Baby Bunny, flowers close in the pause, "shh" |
| Interlude | 98.80-115.40 | loudest stretch, but instrumental | the music lifts | small happy surprise | Baby Bunny wakes and hops after them; Granny lights the lane's first lamp |
| V3 lights | 115.40-150.48 | dip 0.11-0.13; rushed "two, three" | whispered play | joining in, counting along | lanterns light one by one as he passes; Ama waves; the colour pattern; the count lights three lanterns |
| Break | 150.48-162.36 | low | drowsiness arrives | time for bed | through the rose arch home; Granny lights her last lamp; Teo sits in the star nest |
| V4 dream | 162.36-198.08 | line ends trail; swell 180-190 | most caring verse, sung to someone smaller | tender, slowing | he sings Baby Bunny to sleep; the moon rides a cloud-boat; moonbeam; long blinks |
| Pause | 198.08-201.18 | 3.1 s silence | a breath | quiet | big silent yawn; Granny tucks the quilt |
| V5 wishes | 201.18-237.04 | "Send" barely voiced; "happy day" held | last warm promise | comfort, closure | the star twinkles back; three wish-lights fly to it; shooting star; the town's windows go dark house by house while the lamps keep it bright; he falls asleep on "day" |
| Outro | 237.04-251.76 | fades | rest | safe, asleep | Granny's hand on his shoulder; she turns her lantern down; the camera rises over the sleeping town to the star |

**Story promise:** a child watching feels that night is safe and full of friendly lights: Granny keeps us safe, and my little song makes the lights and the star shine. **Learning:** counting 1-2-3, a colour pattern (pink, yellow, blue), the bedtime routine (lights on, tuck in, everyone says goodnight, lights out), and night things (star, moon, clouds).

## 2. Concepts considered (score 1-5 for story / learning / emotion / beauty / feasibility / asset cost, where 5 = cheap)
| # | Concept | Scores | Total | Verdict |
|---|---|---|---|---|
| A | **Granny Rose's Lamplight Walk**: Granny, the town lamplighter, walks Teo home along her lamp round; four places; ends asleep in her star garden | 5/4/5/5/3/3 | **25** | Chosen base. Granny gets a readable job, a goal (home) and an arc; every place has a light job |
| B | Goodnight Wagon: Granny pulls Teo through town in a red wagon | 4/3/4/5/3/3 | 22 | The singer is seated for 200 s (static); needs vehicle cameras and a wagon contact |
| C | Star Lantern Parade: the neighbour children walk with lanterns to the hill | 4/3/4/5/2/2 | 20 | Many walkers (clipping, CAM-03), the chorus mouth rule, too exciting for a lullaby |
| D | Teo's Window: one balcony over the town | 3/3/4/4/5/4 | 23 | Repeats v1's one-place failure |
| E (own) | The Little Star Comes Down: a star-sprite guides Teo through town and back up | 4/3/4/5/3/3 | 22 | A magic sidekick competes with Granny, so her purpose blurs again |
| F | v1 concept in a night garden | 3/3/4/3/5/5 | 23 | Rejected by the user |

**Combined:** A, plus the goal "taking him home" from B, the star answering his song from E, and the ending vista over the whole town from D.

**Challenging the favourite.**
- Does the lamplighter steal focus from the singing toddler? No. Granny lights only three real lamps (intro, lane start, home). Teo's song does the bigger magic: the valley lamps, the lantern chain, the count and the wishes.
- Is the pole gesture risky? Yes. It is one new layered gesture, used three times, with a fallback (section 7).
- Is a toddler out at night unsafe to imitate? Granny holds his hand on every walk. The wall stays between him and the slope, and there is a rail at the pond. He is never alone near water.

## 3. The world: Lullaby Lane, Bunny Meadow town (code-built; metres, y up, +x east, +z south; heading 0 faces +z, 90 faces +x, 180 north, -90 west)
**Layout idea.** The lane runs along a terrace (y 0) on a hillside. North of the low wall the ground drops into a valley. Across the valley, the opposite hillside climbs with a colourful lit town, a windmill and a clock tower. Above everything are the star and the moon.
- Lenses south of a character looking north get his face, the twinkling valley town and the sky in one frame. This is the learning's "sky object behind the singer, use look-backs".
- Lenses looking south get the coloured house fronts, lit windows and neighbours.

**Sky (sky group follows the camera position, so directions stay fixed everywhere).**
- STAR: N10E, elevation 24 deg.
- MOON: crescent "cradle" at N38W, elevation 21 deg, 5 deg apparent diameter (v1 was 3.1).
- Milky Way: a great circle from NE low, through about 75 deg up, to SW low.
- Cloud-boat: azimuth -60 deg (165 s), -38 (under the moon, 179.3 s), -10 (198 s), +6 (215 s), elevation about 15 deg.
- Keep clear: no set piece, cable or cloud may sit within 4 deg of the star or moon in any frame, and no set piece may be above 8 deg elevation in azimuths -50 to +25.

```
NORTH (-z)  sky: STAR N10E el24 | MOON N38W el21 | Milky Way NE->SW | far hills z-320 (y20-28, lilac-navy)
 opposite hillside town z-40..-120, y-9..+10: ~70 lit houses, ~40 lamps, windmill (x-32,z-118), clock tower (x+28,z-112)
 valley floor z-24..-36 (river z-30, lit stone bridge x-6) - seen only from cranes
 slope 23 deg (y=-0.42(-z-2.6))
z-2.4 ==WALL L1b==|  PARK GAP x-5.2..-1.0  |[AMA's cottage x+0.4..+2.6]==T1 T2 T3(x3.0/3.6/4.2)==|ARCH x5.8|=hedge= GARDEN wall (KT kitten x9.9)
                  pond(-3,-5.6) bridge z-5.6                                          HL lamp(6.75,-1.9)  NEST*(8.0,-0.45)  bench*
                  cot*(-2.4,-3.42) V2T*(-2.45,-3.85)                                                             PIP's house x11.4..15.2 (faces W)
z 0  ----SQUARE (V1T* -6.2,-1.15)----   LP0 lane start  ---- LANTERN LANE (S24* 1.2,-0.4) (CT* 3.6,-0.95) ----
z+2.4 [H1 CLOCK x-14..-12.5][H2 CORAL BAKERY x-12.3..-8.6][H3 BUTTER x-8.6..-4.8] [H8 ROSE x-1..2.2][H9 LILAC x2.2..5.6] [GRANNY's COTTAGE x5.8..11.2, front z+2.6]
    x -12        -8      -4.6            -5..-1    0    +2        +4    +5.8      +8          +11.4
```

| Place / prop | Coordinates and size | Job in the story | Exists or build |
|---|---|---|---|
| Lane terrace | x -13..+15, z -2.4..+3.2, pale lavender-grey cobbles; pavement z +1.6..+2.4 | the walk home | build |
| North wall | z -2.4, top 0.50 (flower boxes to 0.62); gaps at the park and Ama's cottage; hedge on the garden stretch | safety edge; holds the lanterns | build |
| Slope, valley, opposite hillside, far hills | equations in the map; hillside town ~70 instanced houses (5 wall colours, 4 roof colours), ~400 window panes, ~40 lamps, windmill sails turning slowly, clock tower with a lit face | "paint the night with gold"; "keep the sleeping meadow bright" (windows go dark, lamps stay) | build |
| Square | x -12.5..-4.6; lamps L1 (-7.5, 0, +0.75) lit by Granny at 5.2 s, L1b (-11.0, 0, -1.9) and L1c (-9.6, 0, +1.9) light in the gold wave at 25.0-25.6; sundial flower bed (-9.4, 0, +0.6) r 0.9; decor bench (-10.6, 0, -1.9) | Act 1 | build |
| Hero houses (all different: walls, roof pitch, chimneys, doors, window boxes, eave bulbs) | H1 lilac clock-tower house (faces east, tower 8.5 m); H2 coral bakery with striped awning and lit star-cookie window; H3 butter-yellow; H8 rose; H9 lilac-teal; Ama's mint cottage with plum roof (north side, ridge 3.7, corner room with a lane window facing south at x +1.4, sill 0.6, and a gable window facing east at (+2.6, sill 0.6, -3.6)); Granny's sky-blue cottage with rose roof, yellow door and a round star window upstairs; Pip's peach house with teal roof (faces west, upstairs window at (+11.4, sill 2.25, -0.2), floor 1.85) | colour, life, neighbours | build (copy Farm62 `gableHouse` plus Hall50 textures) |
| Park | x -5.2..-1.0, z -2.4..-7.2. Pond centre (-3.0, -0.06, -5.6), radii 1.7 x 1.0, flat deep-teal water #1F4F6E with drawn star glints and a moon-path decal. Shore rail z -4.45, 0.30 m high. Arched footbridge z -5.6, x -4.9..-1.1 (deck 0.45, rails 0.35, a lantern at each end). Park lamp PL (-1.4, 0, -2.85), lit from 0. Blossom trees CB1 (-5.8, 0, -6.9) pink 3.5 m and LB1 (-0.4, 0, -7.2) lilac 3.2 m | Act 2 | build |
| Bunny cot BC | (-2.4, 0, -3.42); woven basket dia 0.46, rim 0.09, cushion; knitted blanket fixed on its north half | "baby bunny rests its head" | copy of v1 bunny bed, moved |
| Moonflowers MF | 11 cup-flowers in an arc at z -4.25 from x -4.2 to -1.6 (rose, butter, lilac, white, coral, sky; 0.28-0.45 tall), plus 6 by the cot | "flowers close their petals" | copy of v1 closing flowers |
| Duck family | mama plus 3 ducklings asleep at (-3.7, -0.06, -5.9), heads tucked, slow bob | everyone sleeps | exists (ep 62 GLBs) |
| LP0 | lantern post at the corner of H8, (-0.7, 0, +1.95), head at 2.0 m; Granny lights it at 113.4 s | starts the lantern chain | build |
| Lantern Lane lights | wall posts 1.9 m with festoons between them (sag 0.25), paper lanterns repeating pink #FFB3CF, butter #FFE38A, sky #A9DDFF; pastel bulb strings on the H8/H9 eaves (~40) | "little lights ... one by one ... patterns" | build (Hall50 `bulbRun` pattern) |
| Trio lantern tree LT | little curly iron tree on the wall: T1 pink (+3.0, 1.55, -2.25), T2 yellow (+3.6, 1.80, -2.25), T3 blue (+4.2, 1.55, -2.25), lanterns 0.28 m | the count; in V5 the wish-lights leave from them | build |
| Rose arch AR | x +5.8, posts at z ±1.35, top 2.3, pink climbing roses and fairy bulbs | gate home | build |
| Home lamp HL | garden lamp (+6.75, 0, -1.9), head 2.05; Granny lights it at 160.4 s | her last lamp | build |
| Star nest group | the v1 nest, bolster, pillows, rug, bunny sleep mark and Granny's bench, rotated -30 deg about the nest centre and placed at NC (+8.0, 0, -0.45). Teo then faces heading -45 (south-west) and Granny heading 45. Bench seat top 0.26-0.27 m to match `sit_chair_down` (0.60 L); re-measure her knees against the nest. Pole stand beside Granny's right front so her lantern hangs at about 1.05 m, within 0.45 m of her right shoulder. Two fairy-light crooks (v1 posts, rotated) | Acts 4-5 | copy of v1, moved |
| Kitten mark KT | on the garden wall at (+9.9, 0.5, -2.45) | Granny's cat; watches, curls up | exists (ep 61 kitten) |
| Granny's lantern-pole | dark-teal pole 1.45 m, brass hook, small glass star lantern 0.16 m (emissive plus one point light) | her job, her walking light, the face key | build |

**Materials** (colour comes from surfaces; lights stay near-white):
- Walls in saturated pastels with Hall50 plaster, brick and siding textures; roofs rose, teal, plum and mustard tile; white trims; strong door colours.
- Window panes emissive #FFF4DC, intensity 1.4 (bloom catches them), with pastel curtains so the windows are colourful.
- Grass blue-green #3E6A6E with moonlit tops.
- Tree crowns pink, lilac and mint, using the ep 61 branch-skeleton plus leaf-card method, with a minimum emissive so they never go below luma 45.
- Street-lamp posts dark teal #3E6E86 (never black) with white heads; additive light-pool decals on the cobbles.
- Water: flat material, not reflective (scenes.md "Night water").

## 4. Cast, jobs and arcs
| Character | Rig | Job and arc |
|---|---|---|
| **Teo** (only singer, about 2.5-3 years) | `v3/teo64.glb`, 0.90 m, fingers; pyjamas kept | Granny's little helper. Shy, then finds his voice with the star, cares for the bunny, leads the lights (the count), sings the bunny to sleep, sends wishes, falls asleep safe |
| **Granny Rose, the lamplighter of Lullaby Lane** (never sings, closed smile) | `v3/granny64.glb`, 1.45 m; outfit kept; **standing and walking are new on this rig** | Her round: lamp L1 (intro), LP0 (lane start), home lamp HL (break). She walks Teo home hand in hand, shows him the star and the sleeping bunny ("shh"), lets him light the last three lanterns, rests and listens, tucks him in, waves goodnight to the neighbours, then turns her lantern down: the lamplighter's last light. Arc: duty, pride, letting him shine, rest, tenderness |
| **Baby Bunny** | `babybunny64.glb` (v1 behaviours) | Asleep in the park cot (V2). Wakes on the music lift and follows Teo (interlude). Twitches its nose on each count. Sleeps beside him (V4-V5). Out of frame at the climax (MOVE-06) |
| **Ama** (about 5, lane neighbour) | ep 61 `v3/ama61.glb` (fingers). A pyjama-top re-dress is recommended (only seen chest-up) | V3 "one by one they softly shine": her window lights and she waves to Teo. V5 "keep the sleeping meadow bright": a sleepy wave goodnight, then her light goes off |
| **Pip** (toddler, garden neighbour) | ep 61 `v3/pip61.glb`; pyjama-top re-dress recommended | V4: his window lights and he peeks out and rubs an eye (no mouth movement). V5: waves goodnight, then his light goes off |
| **Kitten** (Granny's cat) | ep 61 `kitten.glb` | on the garden wall: watches them arrive, stretches, curls up asleep in V5 |
| **Duck family** | ep 62 mama plus 3 ducklings | asleep on the pond in V2 (background life) |

**Gender option (not the default):** the child's gender cannot be measured from the voice. Keep Teo unless the user asks. A toddler girl would be a new rig-v3 identity that the user must see first (CAST-03).

## 5. Singer map and interactions
**Who sings:**
- Teo sings every line, 11.52-237.04. His mouth is driven by the vocal envelope (FACE-02). Captions follow the lyric sheet ("meadow" not "metal", "greet" not "create").
- Granny, Ama, Pip and the animals never mouth anything. Pip rubs an eye instead of yawning.
- Teo yawns silently, and only in the pause (198.1).
- Teo is in the picture in every sung shot. Sky-only and bunny-only frames happen only in the interlude and the outro.

**Contacts (all declared; palm gap ≤ 1.5 cm; MOVE-14/16):**
- **C1, hand-hold on walks.** Teo's right hand in Granny's left hand: 0-3.0, 6.3-9.0, 46.3-63.3, 97.5-111.4, 115.3-121.1, 130.9-138.8, 146.0-148.5. Both bodies use their capture speeds (Teo 0.31 m/s, Granny 0.30 m/s, rate 1). Her hand is at about 0.62 m and his reach is about 0.58 (his cap is 0.645).
- Fallback: walk side by side 0.45 m apart with no contact.
- **C2, the pole.** Attached to Granny's right hand 0-161.0. Grip 0.25 m from the bottom, so while she walks the lower end is at about 0.47 m and the lantern at about 1.8 m.
- **C3, pole tip to lamp head:** no contact. The tip stops 8-12 cm below the lamp glass, then the light blooms.
- **C4, Teo strokes the bunny** 78.6-80.3 and **pats the fixed blanket** at 82.94 and 85.1.
- **C5, pole into the stand** 161.0-162.0 (put-down: it rests, then she lets go).
- **C6, strokes the bunny** 162.4-165.5 and 193-195.
- **C7, Granny draws the quilt edge** to his chest 199.2-201.0. The quilt edge vertices follow her hand.
- **C8, his arm over the bunny** 224.5-237.04.
- **C9, his head onto the pillow** 236.16-237.04.
- **C10, Granny's palm on his shoulder** 239.0-243.5 (v1 lean of about 25 deg; re-measure after the rotation).
- **C11, Granny's hand on her lantern knob** 243.5-247.0.
- **Supports:** Teo on the nest; Granny on the bench; Ama and Pip stand 5 cm behind their sills (hands free).
- **Contact-free by design:** the count (lanterns light on their own), the wishes (they rise from the trio), the bunny sniff (nose ≥ 1 cm away), every wave, and the twinkle/send gestures.

## 6. Act-by-act and line-by-line direction (word times from words.json; beat 0.737 s, bar 2.948 s)
**Marks.**
- Teo: T0 (-8.0, 0, -0.55) heading 90; L1 stop (-7.3, -0.75); V1T (-6.2, -1.15) heading 0; V2T (-2.45, -3.85) heading 0 (crouches in place); tiptoe end (-2.05, -3.7); LP0 stop (-0.5, +0.2); S24 stop (+1.2, -0.4) heading 0; CT (+3.6, -0.95) heading 0; nest sit mark TS (about (+7.65, 0.03, -0.35), heading -45).
- Granny: G0 (-8.6, -0.3) heading 90; L1 stop (-7.6, -0.25) heading 5; V1G (-6.9, -0.75) heading 55; V2G (-3.25, -3.55) heading 60; LP0 stop (-0.65, +0.95) heading 0; S24G (+0.95, -0.2) heading 60; CT-G (+2.9, -0.6) heading 60; HL stop (+6.7, -0.9) heading about 200; bench pelvis (about (+7.05, seat, -1.25), heading 45).
- Teo walks north of Granny when heading east (he is on her left), and the pole is on her right.

**Walk budget** (Teo 0.31 m/s, Granny 0.30 m/s, both rate 1; PERFORMANCE fits these with check.mjs and may move marks ≤ 0.5 m):
| Walk | Distance | Time |
|---|---|---|
| T0 to L1 stop | 0.73 m | 0-2.4 |
| L1 stop to V1T | 1.17 m | 6.3-10.1, then a 90 deg right turn 10.1-11.57 (`m64_turn_90_quick_R`) |
| V1T to (-4.6, -2.3) to (-3.4, -3.9) to V2T | 4.9 m | 47.4-63.3, turn 63.3-64.8 |
| Tiptoe to (-2.05, -3.7) | 0.43 m | 94.0-96.0 |
| Via (-1.4, -2.5) to the LP0 stop | 4.2 m | 99.0-112.6 |
| To S24 | 1.8 m | 115.3-121.1, turn 121.1-122.5 |
| To CT | 2.5 m | 130.9-138.8, turn 138.8-140.3 |
| Via the arch centre (+5.8, -0.1) to TS | 4.2 m | 146.0-159.5, then turn and sit 159.5-162.1 (`r60_sit_down_wide`) |
| Granny: CT-G to the HL stop | 3.9 m | 146.0-159.0; lights 159.0-161.0; pole to stand 161.0-162.0; sits 162.0-164.5 |
| Bunny: cot to beside Teo at LP0 | 3.3 m hop-and-pause | 105.5-113.5 |
| Bunny: on to the nest | — | 146-161.5 |

**Act 1, the Square (0-47.04).**
- 0-3.0: they walk in hand in hand, lantern glowing.
- 3.4-6.2: Granny lights L1 (bloom 5.2); Teo says "O" and bounces.
- 6.3-10.1: they walk on. At 8.85 Teo looks back over his shoulder at the faint star, which twinkles at 9.0. Granny points (9.2-10.4). He turns to face the lens.
- 11.52 "Twinkle, twinkle": twinkle hands at shoulder height.
- 15.62 "star": a look-back, and the star BLOOMS (0.8 s).
- 17.84 "Shining where the angels are": he sings to Granny with one arm up. At "angels" (21.16) a ring of 7 tiny twinkles appears round the star. Granny nods.
- 23.28 "Paint the night with gentle gold": a big slow brush arc, left to right. The valley lamps light in a wave that follows his hand (25.0-29.4), with a gold star trail across the sky. Granny lifts her lantern.
- 29.52 "Tell a tale that dreams unfold": book hands, opening on "unfold" (33.68). Granny copies with her free hand.
- 35.04 "Sparkle softly over me": small twinkles at face height, the star breathing each bar, a point to himself on "me" (40.3).
- 40.90 "Fill my heart with melody": hands on heart 42.5-44.1. Granny's hand on heart at 44.5. He takes her hand at 46.3.

**Instrumental (47.04-64.16).** They walk along the wall with the valley glittering; he swings their joined hands. Stars fill in from 1500 to 2600. The park is revealed: the pond, the bridge, the sleeping ducks, the bunny sitting up sleepily (yawn 54.5), moonflowers open, and a cloud with a silver rim (the moon is behind it, glowing from 58). He points at the bunny (56.8) and turns to the cot.

**Act 2, Moon Pond (64.16-98.80).**
- "Little moon with silver light": the cloud slides off 65.0-67.2. On "moon" (65.56) there is a look-back and an "oh" smile. A silver path appears on the pond at 67.3.
- "Guide the clouds across the night": his right palm sweeps left to right and the clouds drift with it.
- "Baby Bunny rests its head": crouch 75.6-77.0 (`m61_crouch_greet` held). The bunny circles and puts its head on its paws on "head" (80.36). Granny says "shh" at 79.0.
- "Snuggled in a cozy bed": pats at 82.94 and 85.1. The bunny breathes and flicks an ear.
- "Flowers close their petals tight": he rises 87.2-88.4 and looks back. The 11 flowers close west to east 88.5-92.4, peaking in the pause 89.42-90.62. His palms close into a bud.
- "Waiting for the morning light": hush finger at 93.5, two tiptoe steps, a proud look up at Granny (97.5), and he takes her hand.

**Interlude (98.80-115.40).**
- They walk out onto the lane.
- 103.3: the bunny's ear flicks, its eyes open, it sits up and sniffs, then hops out at 105.5.
- 109.8: Teo glances back, sees it, and grins with surprise; Granny smiles and lets it come.
- 112.0-114.0: Granny lights LP0 (113.4) and the next lantern sparks at 114.9.

**Act 3, Lantern Lane (115.40-150.48).**
- "Little lights begin to glow": lanterns and eave bulbs light one per beat as Teo passes each. His face is lit by pastel glow.
- "Dancing where the breezes blow" (121.58): a breeze sways the lanterns ±6 deg and the flowers nod. He sways with his arms a little out; Granny sways her pole.
- "One by one they softly shine": Ama's window lights at 127.0. She walks to it (127.3-128.6) and waves (129.2-131.0). Teo waves back over his shoulder (129.8), Granny nods, and they walk on.
- "Making pretty patterns fine": a chase light runs along the pink-yellow-blue pattern (134.2-137.3). He points along it with his free hand.
- "Count them with me": he looks INTO the lens on "with me" (140.34).
- "One" (141.78): one finger, PINK lights (141.85).
- "two" (143.50): two fingers, YELLOW (143.50).
- "three" (143.64): three fingers, BLUE (143.66, 0.5 s ramp).
- The bunny's nose twitches each time.
- "What a lovely sight to see": all lanterns pulse together. Arms open, a look-back at the valley and the stars. Granny's hand on heart. At 146.0 they walk toward the arch.

**Break (150.48-162.36).** Through the rose arch, the lanes glowing behind; the bunny hops ahead and the kitten stands and stretches. Granny lights her last lamp HL (blooms 160.4). Teo turns and sits against the bolster (159.5-162.1); the bunny settles 160.5-161.5. A soft bloom cut runs 160.9-162.4.

**Act 4, the Star Nest (162.36-198.08).**
- "Close your eyes, my little dear": he strokes the bunny (162.4-165.5); its eyes close on "dear" (166.82). Granny settles onto the bench.
- "Happy dreams are waiting near": he leans back into the bolster with a sleepy smile at Granny. Granny gives a tender head-tilt nod, hands folded. Pip's window lights and Pip peeks out.
- "Sail upon a cloud of white": the cloud-boat drifts in from the north-west; he points on "cloud" (177.92).
- "Through the peaceful, gentle night" (swell 180-190): the moon settles into the boat like a sail (179.3-186). The boat sails over the valley town. His hand rocks like a boat; Granny does a lullaby rock.
- "Let the moonlight softly gleam": moon +10% (186-189); a silver moonbeam on the nest (187.82-191.96); slow long blinks.
- "As you find a lovely dream": the bunny dreams (paws twitch, smile). He strokes it once more (193-195). The boat sails off toward the star. Granny leans forward, watching.

**Pause (198.08-201.18).** A big silent yawn and an eye rub with the back of his hand. Granny draws the quilt to his chest (199.2-201.0). Eye contact, and he snuggles.

**Act 5, Wishes (201.18-237.04).**
- "Twinkle, twinkle, little star": a sleepy one-hand twinkle. The star blazes a second time (201.18) and twinkles back on "star" (205.32).
- "Send your wishes near and far": an open-palm "send" (206.4). Three wish-lights (pink, yellow, blue) rise from the trio (207.0), circle over the nest on "near" (209.6), and fly over the valley to the star on "far" (211.82). A shooting star crosses 210.5-211.7. He points after it; Granny looks up.
- "Keep the sleeping meadow bright": Ama waves goodnight (212.6-214.4) and her light goes off (214.6). Pip waves (215.5-217.0) and his light goes off (217.2). The valley windows go dark in waves (60% of them; 40% stay lit so the valley never goes black). The lamps and lanterns stay on. The kitten curls up, Teo gives a tiny wave, and Granny waves back.
- "Wrap the world in tender light": moon and star +15%, Milky Way to 0.7. The whole town under the sky.
- "When the morning comes to play": he snuggles down with his arm over the bunny (224.5). A faint aqua-pink promise band appears low in the east from 226.68 (sky only, ≤ 20% of the frame).
- "We will greet a happy day": he looks at Granny on "We" (230.22) with a sleepy smile, his eyes close, and his head settles on the pillow on "day" (236.16).

**Outro (237.04-251.76).**
- 239.0-243.5: Granny's palm on his shoulder. The bunny is out of frame.
- 243.5-247.0: she turns her lantern down to 15%, and the garden falls to moon and star light.
- 247.0-251.76: the camera rises over the sleeping town to the star; a last twinkle at 250.0; fade 249.3-251.76.

**Body actions per 20 s:** Teo starts at least one new action in every 20 s stretch from 0 to 240 s. Granny starts at least one every 20 s through the outro (lamps, point, nod, book, heart, walk, shh, sway, hello, lamp, sit, nod, rock, tuck, wave, touch, knob). No gesture repeats in two consecutive stretches. Look-backs happen at 8.85, 15.62, 65.56, 88, 109.8, 129.8 and 144.8: at most one per 20 s, so they do not become a tic.

## 7. Movement requirements (MOVE-02/11/15: Lab baseline, rate 0.9-1.1, never damped, 12 fps front and side strips)
| Character | Movement | Source | Status |
|---|---|---|---|
| Teo | walk, start/stop, tiptoe | `m61_toddler_walk` (1.48 L/s = 0.31 m/s), `_start_stop`, `m61_tiptoe_walk` | exist (v1) |
| Teo | turns | `m64_turn_90_quick_R/L` | exist (v1) |
| Teo | crouch / rise | `m61_crouch_greet` | exists |
| Teo | floor sit | `r60_sit_down_wide` + `r60_sit_floor_wide` | exists; passed in v1; **re-run clipping after the rotation** |
| Teo | waves | `wave_short`, `s63_wave_sleepy` | exist |
| Teo | twinkle, paint arc, book hands, hand on heart, hush, cloud sweep, point, boat-rock, stroke, pat | hand and IK layers (v1 `Twinkle64Hands`) | exist as layers |
| Teo | **finger counts 1/2/3** and the **"send" open-palm lift** | new hand-layer poses on the rig v3 finger chains | **NEW: close stills (MOVE-13)** |
| Teo | yawn | face layer + back of hand to eye | exists (v1) |
| Granny | **standing idle** | `idle_stand_a/b` | **NEW on this rig** |
| Granny | **walk** | `walk_relaxed` (0.68 L/s x 0.45 m hips = 0.30 m/s, matches Teo); `walk_elderly` rejected (0.30 L/s = 0.14 m/s, stooped -21 deg) | **NEW on this rig** |
| Granny | **turns** | `turn_in_place_90_R/L` | **NEW on this rig** |
| Granny | **sit down** | `sit_chair_down` → `sit_chair_idle_b`, seat 0.60 L | **NEW on this rig** |
| Granny | **lamp raise** (stop, 0.4 s weight shift, both hands on the pole, right hand rises to 1.05-1.15 m (≤ shoulder 0.99 + 0.15), pole tilts about 38 deg so the tip reaches 2.05 m about 1.0 m in front, 0.6 s hold, bloom, 1.0 s lower; hand ≤ 0.4 m/s, elbows bent) | keyed layer over idle | **NEW gesture: Lab test before the draft** |
| Granny | hand-hold IK on walks | layer | **NEW** |
| Granny | quilt tuck, shoulder touch, knob | v1 layers | exist |
| Granny | wave, nods | `wave_short`, head layer | exist |
| Ama, Pip | 2-3 steps in and out of the room box, idle, `wave_short`, `s63_wave_sleepy` | child/toddler walk clips | **NEW cast in this film** |
| Bunny | sleep, wake, sit, sniff, hop-and-pause, curl, dream | v1 procedural | exist |
| Kitten | sit, tail, stand, stretch, curl | Manger61Pets / GlowPet | existing rig; behaviour copy unverified |
| Ducks | float bob, head tuck | Farm62 | existing rig; copy unverified |

**Lamp-raise fallbacks:**
1. A forearm-only raise with a 1.7 m pole.
2. Lamps light when her lantern passes within 1 m (no raise). The job still reads.

## 8. Shot list (47 shots, 0-251.76, no gaps, all ≥ 1.95 s)
"From → to" is the camera move; "look" is the aim point; lenses are solved on stills.

| # | Start-end | Framing, fov | From → to; look | Cast | Action (lyric) | Place | Light |
|---|---|---|---|---|---|---|---|
| 01 | 0.00-3.00 | MWS 42 | (-4.7, .85, -.2)→(-5.0, .85, -.25); look (-8.0, .95, -.5) | T, G | walk in hand in hand, lantern lit; lit houses, stars over roofs | Square | N0 |
| 02 | 3.00-8.85 | MS low 38 | (-6.4, .7, 2.3)→(-6.5, .72, 2.2); look (-7.4, 1.25, .2), tilt up to the lamp at 5.0 | T, G | Granny lights L1 (5.2), light pool spreads; Teo "O", bounce; walk on at 6.3 | L1 | N0 |
| 03 | 8.85-14.42 | MS 2-shot 36 | (-6.35, .68, 1.5)→(-6.35, .68, 1.25); look (-6.5, .95, -1.0) | T, G | look-back at the faint star (twinkle 9.0); Granny points; turn; "Twinkle, twinkle" | V1 | N0 |
| 04 | 14.42-17.84 | MCU low 30 | (-6.15, .5, .45); look (-6.2, 1.05, -1.2) | T, G soft | "little star": look-back, STAR BLOOMS 15.62, his face lit by the flare | V1 | N0 + star |
| 05 | 17.84-23.28 | MS 36 | (-6.75, .75, 1.75); look (-6.55, .95, -.9) | T, G | "Shining where the angels are": sings to Granny, arm up; angel twinkles 21.16; Granny nods | V1 | N0 |
| 06 | 23.28-29.52 | WIDE crane 50 | (-6.0, 1.2, 4.4)→(-6.1, 2.8, 4.9); look (-6.4, 1.6, -18)→(-6.4, 3.5, -30) | T, G | "Paint the night with gentle gold": brush arc; valley lamps wave on 25.0-29.4; gold trail | Square + vista | N0→N1 |
| 07 | 29.52-35.04 | MS SW 36 | (-7.95, .8, 1.2); look (-6.5, .85, -.95) | T, G | "Tell a tale that dreams unfold": book hands open 33.68; Granny copies | V1 | N1 |
| 08 | 35.04-40.90 | MCU 30 | (-6.3, .6, .55); look (-6.2, .78, -1.15) | T, G soft | "Sparkle softly over me": twinkles, star breathes, "me" 40.3 | V1 | N1 |
| 09 | 40.90-47.04 | MS push 38 | (-6.45, .8, 1.9)→(-6.45, .8, 1.5); look (-6.55, .85, -.95) | T, G | "Fill my heart with melody": hands on heart; Granny 44.5; takes her hand 46.3 | V1 | N1 |
| 10 | 47.04-52.94 | tracking MS 40 | (-4.3, .85, -.7)→(-3.9, .85, -1.3); look at the pair | T, G | walk along the wall; valley glitter; swinging hands | wall | N1 |
| 11 | 52.94-58.84 | HIGH WIDE 46 | (-0.6, 3.6, .8), slow pan; look (-3.4, 0, -4.2) | T, G, BB, ducks | park reveal: pond, bridge, ducks, bunny yawn 54.5, flowers, silver-rimmed cloud; point 56.8 | Park | N1 |
| 12 | 58.84-64.16 | MS low 36 | (-2.0, .55, -1.5); look (-2.7, .75, -3.8) | T, G, BB | shore path to the cot; turn 63.3; bunny nose; moon glow behind the cloud | V2T | N1→N2 |
| 13 | 64.16-69.58 | MWS 44 | (-2.05, .7, -1.35); look (-2.75, 1.4, -6)→(-2.9, 2.6, -9) | T, G, BB | "Little moon": cloud off 65.0-67.2, look-back, moon path 67.3 | V2 | N2 |
| 14 | 69.58-75.52 | MCU 32 | (-2.3, .62, -1.55); look (-2.45, .82, -3.85) | T, G left | "Guide the clouds": palm sweep, clouds drift | V2 | N2 |
| 15 | 75.52-81.16 | MS 36 | (-1.75, .6, -1.6); look (-2.4, .35, -3.45) | T, G, BB | "Baby bunny rests its head": crouch, bunny lies down 80.36; "shh" | cot | N2 |
| 16 | 81.16-87.16 | CU low 30 | (-2.15, .38, -1.75); look (-2.4, .32, -3.45) | T, BB, G soft background | "Snuggled": pats 82.94 / 85.1, breathing, ear flick | cot | N2 |
| 17 | 87.16-92.42 | MWS 44 | (-2.55, .95, -1.1); look (-2.75, .55, -4.6) | T, G, BB | "Flowers close": rise, look-back, flowers close in the pause, bud hands | V2 | N2 |
| 18 | 92.42-98.80 | MS 38 | (-1.45, .7, -2.05); look (-2.25, .7, -3.7) | T, G, BB | "Waiting for the morning light": hush, tiptoe, proud look, hand | V2 | N2 |
| 19 | 98.80-103.20 | tracking MS 40 | (+0.6, .85, .2)→(+0.4, .85, 0); look (-1.3, .8, -2.2) | T, G | walk out of the park; unlit lanterns ahead | gap | N2 |
| 20 | 103.20-107.60 | CU low bunny 34 | (-3.1, .32, -3.95); look (-2.3, .3, -3.2) | BB (T, G small in background) | bunny wakes 103.3, hops out 105.5 (music lift, moon halo +25%) | cot | N2 |
| 21 | 107.60-112.00 | tracking MS 40, lens east looking west | (+1.3, .8, .4)→(+1.0, .8, .2); look (-0.6, .6, -.9) | T, G, BB | the bunny follows; 109.8 Teo sees it, surprised grin; Granny lets it come | lane | N2 |
| 22 | 112.00-115.40 | MS low 36 | SW of LP0, solve on stills | T, G, BB | Granny lights LP0 113.4; chain sparks 114.9; Teo "O"; bunny at his feet | LP0 | N2→N3 |
| 23 | 115.40-120.96 | tracking MWS 42 | (+3.4, .85, .1)→(+3.0, .85, 0); look (+0.8, .9, -.8) | T, G, BB | "Little lights begin to glow": lanterns on per beat as he passes | lane | N3 |
| 24 | 120.96-126.64 | MS 38 | (+1.2, .7, 1.55)→(+1.2, .7, 1.35); look (+1.2, 1.0, -.8) | T, G, BB | turn to lens; "Dancing where the breezes blow": sway, lanterns swing | Ama's cottage | N3 |
| 25 | 126.64-132.70 | MS SW 36 | (+0.3, .72, 1.2); look (+1.4, 1.0, -1.6) | T, G, BB, AMA | "One by one": Ama's light 127.0, she comes and waves; Teo waves back over his shoulder | Ama's window | N3 |
| 26 | 132.70-138.24 | HIGH crane 44 | (+2.0, 4.0, 1.9)→(+2.6, 4.6, 1.4); look (+3.0, .4, -1.0) | T, G, BB, KT | "Making pretty patterns fine": colour pattern from above, chase light, pointing | lane | N3 |
| 27 | 138.24-144.42 | MS→MCU 38 | (+3.65, .62, 1.3)→(+3.65, .62, 1.0); look (+3.6, 1.05, -1.4) | T, G, BB | THE COUNT: looks into the lens 140.34; fingers 1-2-3; pink / yellow / blue at 141.85 / 143.50 / 143.66; bunny nose | CT + trio | N3 + count |
| 28 | 144.42-150.48 | WIDE pull/rise 48 | (+3.3, 1.5, 2.4)→(+3.0, 2.3, 3.1); look (+3.8, 1.4, -8)→(+4.0, 2.2, -14) | T, G, BB | "What a lovely sight": pulse, arms open, look-back at the valley, walk toward the arch 146.0 | CT→arch | N3 peak |
| 29 | 150.48-156.40 | MS 38, lens in the garden looking west | (+10.2, .8, .6); look (+5.8, 1.0, -.3) | T, G, BB, KT | through the rose arch toward the lens; bunny ahead; kitten stretches | arch | N3→N4 |
| 30 | 156.40-162.36 | MS 38 | (+7.0, .75, 1.8); look (+7.5, .6, -.7) | T, G, BB | Granny lights HL (160.4), pole to stand; Teo sits; bunny settles; bloom cut | nest | N4 |
| 31 | 162.36-167.86 | MCU 32 | (+7.25, .52, .75); look (+7.7, .5, -.45) | T, BB, G left | "Close your eyes, my little dear": stroke; eyes close 166.82 | nest | N4 |
| 32 | 167.86-173.90 | MS 36 | (+6.75, .72, 1.0); look (+7.35, .55, -.7) | T, G, BB, PIP (background) | "Happy dreams": lean back, smile; Granny's tender nod; Pip peeks | nest | N4 |
| 33 | 173.90-179.88 | low sky MWS 46 | (+7.1, .45, 1.3); look (+7.6, 4.0, -12) | T, G | "Sail upon a cloud of white": boat appears; point at 177.92 | nest | N4 |
| 34 | 179.88-185.94 | WIDE sky 50 | (+8.6, .95, 2.3); look (+6.0, 6.5, -25) | T, G, BB | "Through the peaceful, gentle night": moon in the boat; boat-rock hand; Granny rocks | nest + valley | N4 swell |
| 35 | 185.94-191.96 | MCU slightly high 30 | (+7.15, 1.05, .55); look (+7.65, .55, -.4) | T, BB, G soft | "Let the moonlight softly gleam": moonbeam 187.82; long blinks | nest | N4 beam |
| 36 | 191.96-198.08 | MS 36, lens west looking east | (+6.3, .8, .35); look (+7.9, .5, -.3) | T, G, BB, PIP | "As you find a lovely dream": bunny dreams; stroke 193-195; Pip rubs an eye | nest | N4 |
| 37 | 198.08-201.18 | MS 36 | (+6.9, .85, .95); look (+7.55, .5, -.6) | T, G, BB | silent yawn; Granny tucks the quilt; eye contact | nest | N4→N5 |
| 38 | 201.18-206.32 | MCU low 32 | (+7.4, .42, .65); look (+7.7, 1.7, -3.2) | T, G shoulder | "Twinkle, twinkle": sleepy twinkle; blaze; answer 205.32 | nest | N5 |
| 39 | 206.32-212.44 | WIDE 48 | (+8.9, 1.35, 2.2); look (+6.0, 2.4, -6) | T, G, BB | "Send your wishes near and far": send; three wish-lights near and far; shooting star | garden + lane end | N5 |
| 40 | 212.44-215.40 | MWS 40, lens SSW looking NNW | (+6.9, .9, 1.7); look (+3.5, 1.4, -4.2) | T, G, AMA (background) | "Keep the sleeping": Ama's goodnight, light off 214.6; valley windows go dark in waves | nest | N5 |
| 41 | 215.40-218.08 | MS 40, lens at the arch looking east | (+6.0, 1.0, -.2); look (+8.6, 1.2, -.4) | T, G, BB, PIP, KT | "meadow bright": Pip waves, light off 217.2; Granny waves back; kitten curls up | nest | N5 |
| 42 | 218.08-224.14 | HIGH WIDE crane 52 | (+7.8, 2.0, 3.2)→(+7.6, 6.5, 6.8); look (+6, 0, -12)→(+3, 4, -40) | all | "Wrap the world in tender light": whole town, lamps like a necklace, +15% swell | vista | N5 peak |
| 43 | 224.14-230.22 | MCU 32 | (+7.2, .5, .6); look (+7.65, .48, -.45) | T, BB, G soft | "When the morning comes to play": arm over the bunny 224.5; promise band 226.68 | nest | N5 |
| 44 | 230.22-237.04 | MS 36 | (+6.8, .7, 1.05); look (+7.35, .52, -.7) | T, G | "We will greet a happy day": looks at Granny on "We", eyes close, head on the pillow on "day" | nest | N5 |
| 45 | 237.04-243.50 | MS 36, bunny out of frame | (+6.95, .8, .9); look (+7.45, .6, -.65) | T, G | Granny's palm on his shoulder 239.0-243.5 | nest | N6 |
| 46 | 243.50-247.00 | MCU Granny + lantern 34 | south-south-west of the bench, solve on stills | G, T (asleep, right half) | she turns her lantern down to 15%; smiles at him | bench | N6 |
| 47 | 247.00-251.76 | RISING crane 50 | (+7.6, 1.2, 1.6)→(+7.4, 9.0, 2.5); look (+7.5, .3, -.5)→(+12, 40, -90) | all, town | rise to the star; twinkle 250.0; fade 249.3-251.76 | vista → star | N6 |

The sky is visible in about 40 of the 47 shots. All shots use DOF 0.25 so the town lights blur into soft bokeh. Cuts fall on line breaths or bars; the only soft transitions are the bloom cut at 160.9 and the final fade.

**Camera plan:**
- Main lenses sit at the child's eye height (0.4-0.8 m) on the side the faces point to.
- Lenses looking north give face + valley + sky; lenses looking south or west give face + houses + neighbours.
- Walks are filmed by tracking lenses ahead of the walkers.
- Cranes only at shots 06, 11, 26, 42 and 47.
- Every shot has a small move (about 6% push or rise); no static wides.
- Close-ups (fov 30-32) only on hero words.
- No prop, branch, lantern or head within 1.5 m of the lens (CAM-01). Faces are 8-17% of frame height.

## 9. Light presets and the night gate (white light: near-white sources, colour from the sky and surfaces; night = darker hemisphere)
| Preset | Time | Sky dome | Lights and grade |
|---|---|---|---|
| N0 Velvet arrival | 0-23.28 | top #141A4F, mid #24307F, horizon #4A4CA4, lavender town-glow band #8C7CCB (0.45); stars 1500 + 40 bright; Milky Way 0.35; hero star 0.35 | hemi 0.42 (sky #9AA6EE, ground #353C78); sky-glow rim #D8E2FF 0.35; rim #C8D4FF 1.0; pole-lantern point #FFF6E4 1.8 (distance 5.5) = face key; camera fill #E9EEFF 0.32; exposure 1.0, sat 1.16, contrast 1.06, vignette 0.16, bloom 0.40 (threshold 0.72), shadow lift #121838 |
| N1 Painted gold | 23.28-64.16 | stars 1500→2600 over 47-64; Milky Way 0.45 | valley lamps on; bloom 0.44 |
| N2 Silver moon | 64.16-112 | moon on | moon directional #E4EBFF 0.75 from N38W elevation 21 (back and side key); hemi 0.45; moon halo +25% 100-112 |
| N3 Lantern lane | 112-160.4 | — | the 2 nearest lanterns are real point lights, tinted ≤ 30% saturation; pools are decals; bloom 0.46 (+0.06 for 141.78-148) |
| N4 Star nest / dream | 160.4-201.18 | lilac-silver near the boat (sky #A6ACF2) | home lamp HL and the lantern in its stand (point 1.4); fairy crooks; hemi 0.48; moonbeam spot #EEF2FF 0.6 for 187.82-191.96 |
| N5 Wishes and sleep | 201.18-237.04 | Milky Way 0.65; stars 3000; hero star 1.2 | windows off 212.6-218.0; tender swell 218.08-224.14 (+15% moon and star, hemi +0.05); promise band from 226.68 |
| N6 Goodnight | 237.04-251.76 | sky stays rich, never crushed | lantern to 15% (243.5-247); exposure 1.0→0.96; fade |

**Face light rule:** Teo's face key always comes from a near-white source (lantern, lamp or moon), never from a coloured lantern above 30% saturation.

**Night gate (per-shot mid still plus each lyric-named word; 640x360):**
- Frame mean luma 55-105.
- Top 30% sky band mean luma 22-70, with B > R + 20.
- At least 80 distinct star blobs (luma ≥ 170) when the sky is in frame.
- Hero star core ≥ 6 px; moon ≥ 18 px tall on its words, with nothing over either (SCENE-08).
- Teo's face box mean luma ≥ 115, red/blue 0.85-1.3, face height ≥ 8% of the frame on sung frames.
- Pixels with luma < 20 ≤ 8% of the frame, and no connected region of luma < 28 larger than 3% (flood fill on a 160x90 downsample). This is the check that would have caught v1's willow.
- Whole frame red/blue never ≥ 1.5. Night sky frames may read below 0.85; faces are measured separately. This is a stated night exception to the 0.85 lower bound; the orange limit of SCENE-02 is kept.

## 10. Build list (code only; Meshy: 0 calls, 0 credits)
1. **Stage copies** `Twinkle64V2.js` plus Lab, Gait, Gaze, Hands, Face, Props, Bunny, opt-in `setting.twinkle64v2`. v1 files and `shots.json` stay untouched; save the v1 shots as `shots-v1.json`.
2. **`Twinkle64V2Town.js`**, exporting `OBSTACLES`, `ground()` and `support()`:
 - Terrain: terrace, slope, valley, hillside, far hills.
 - Cobbles and wall.
 - 8 hero houses: copy of `Farm62Set.gableHouse` plus Hall50 textures, merged per material.
 - 2 room boxes (Ama's corner room with 2 windows, Pip's upstairs room: wallpaper, bed corner, lamp) plus painted interior cards for the other windows (some with tiny silhouette scenes).
 - Window panes as one InstancedMesh with per-instance colour and light-off time.
 - Valley town: about 70 houses as two InstancedMeshes (walls, roofs).
 - 12 hero lamps (posts, emissive heads, glow sprites, light-pool decals) and about 40 valley lamps as Points.
 - About 90 lanterns and bulbs instanced, with per-instance colour and light-on time, and the sway done in the vertex shader on song time.
 - Trio lantern tree, rose arch, home lamp.
 - Park: pond (flat material, star glints, moon-path decal), rail, bridge, cot, 17 moonflowers.
 - 2 blossom trees (ep 61 skeleton plus leaf cards; pastel crowns; at least 3 m from any lens line).
 - Windmill with turning sails, clock tower.
 - Garden: the v1 nest group rotated -30 deg, bench at 0.26-0.27 m, pole stand, crooks, hedge, flowers.
3. **`Twinkle64V2Sky.js`**:
 - Dome colours as above; the sky group follows the camera.
 - Stars as screen-space THREE.Points with `sizeAttenuation: false`: 3000 field stars at 1.5-2.5 px and 40 bright ones at 3-5 px with a small cross flare. **Point size scales with render height** (base × height / 360) so 4K keeps the look.
 - Milky Way: a soft noise band texture in lavender-blue with faint pink dust.
 - Hero star with rays 40-70 px in wides.
 - Crescent moon 5 deg with halo and earthshine.
 - Thin clouds, CL1, cloud-boat (v1 code), gold trail, angel ring, shooting star, wish motes, promise band.
4. **Props:** lantern-pole with grip points and a lantern spring; quilt-edge tuck animation.
5. **Cast:**
 - Rig rows in `assets` for ama61 v3, pip61 v3, kitten and the ep 62 ducks (CAST-05; the engine dies silently without them).
 - Optional pyjama-top re-dress for Ama and Pip (outfit64 pipeline; close stills, CAST-06/09).
6. **Data:**
 - lamp, lantern and window on/off timelines;
 - valley wave order;
 - the new cast and singers metadata in the V1-validation adapter (the v1 lesson);
 - check.mjs walk table.
7. **Performance budget** (preview 640x360 in about 10-20 min, 6043 frames):
 - ≤ 300 draw calls, ≤ 1.2 M triangles;
 - ≤ 6 lights (hemi, moon/rim directionals, ≤ 3 point lights), 1 shadow-casting directional at 1024 for the preview;
 - ≤ 40 canvas textures at 512 px;
 - everything static is merged or instanced;
 - measure the frame time on stills before the full draft.

## 11. Risks and how they are avoided (cut order at the end)
1. Granny standing, walking and the lamp raise are new on her rig. Lab-test 12 fps strips first; fallbacks are in section 7.
2. Hand-hold walks (two moving contacts). Matched capture speeds; fallback is side by side with no contact.
3. Too dark, or too "day". Measure the night gate on stills before the first draft. Lift with the hemisphere ground, emissive surfaces and a shadow lift, never with a day key.
4. Stars vanishing at preview size. Screen-space points scaled with resolution.
5. Walk windows are tight (V3, break). PERFORMANCE fits with check.mjs; marks may move ≤ 0.5 m; never speed-scale.
6. Rotating the nest group may change v1's clean contacts. Re-run `check-clipping.mjs` and look at sit stills; never lift the sitter.
7. Ama is small in shot 40 (about 3.6% of the frame at 6-7 m). The wave and the light switching off still read. Pip is the clear goodnight in shot 41.
8. Strings or posts crossing the star or moon. The 4-deg keep-clear check on every still.
9. Too many characters. **Cut first, in order:** ducks; kitten; shooting star; bridge (decor); Pip; gold sky trail; chase light.
 **Never cut:** Granny's three lamps and her lantern-down; the hand-hold walks or their fallback; the star bloom; the moon reveal; the tuck; the bunny following; the lantern chain; the count; the sit and stroke; the cloud-boat; the quilt; the wishes; the windows going dark; the touch; the rise to the star.
10. Process conflict: PROC-07 ("an Opus-directed film gets corrections only") against the user's "rework on the direction". The user's own words win; state this in the report.

**Undecided, for the user or lead:**
- (a) Ama and Pip pyjama re-dress or approved outfits.
- (b) Keep Teo, or a toddler girl.
- (c) Whether to run a Lab review of the four new Granny movement classes before v2 or deliver v2 as their first review ("complete to v1" memory).

## 12. Quality checks to run
- Stills of all 47 shots before any draft, at the mid point and on every lyric-named word: CAM-01/03, SCENE-08, and the night gate.
- `check-vis.js` on group shots.
- `check-clipping.mjs` on every frame.
- `v1-validation.mjs 64`, with the new singer metadata.
- `check-lipsync.js` on Teo only.
- 12 fps front and side strips of every movement class, especially Granny's walk, turn, sit and lamp raise, the hand-hold walks, Teo's count fingers, the sit after the rotation, and Ama and Pip at their windows.
- Close stills of hands and faces (MOVE-13, CAST-08).
- Body actions counted per 20 s.
- Shot titles checked against the timeline events.

**Five things to check first in the render:**
1. The night read: stills at 0.5, 15.62, 65.56, 141.85, 205.32 and 220 through the night gate, and the dark-mass flood fill at 130-150 s.
2. Granny's three lamplightings (3.4-6.2, 112-114, 159-161) and her walk, as strips.
3. The count, 140.3-144.5: looks into the lens, finger poses, lantern timing to 0.1 s.
4. The hand-hold walks, 47-64 and 99-112: palm gap, arm stretch, foot slide, speed match.
5. The nest after the rotation: the sit at 159.5-162.1, the tuck at 199-201, the touch and knob at 239-247, and clipping.
---

## 3. Evidence
- **Files read:** handoff A, BRIEF.md, LYRICS.txt, `music/timing-lines.json`, `music/words.json` (all word times above), PLAN.md, `chars/CAST.md` (rig measurements), `motion/MOTION-NOTES.md`, `logs/learnings/episode-64/applied-v1.md`, `logs/ep64-twinkle-twinkle/mids.txt`, `v1-frame120.jpg` (shows the daytime-lit ground, small moon and small star), shots.json, `client/src/engine/Twinkle64Sky.js`, `client/src/engine/Hall50Village.js`, and the speeds in `tools/motion/library/library.json`:
- `walk_relaxed` 0.6765 L/s; Granny's hips are 0.4495 m, so about 0.30 m/s.
- `walk_elderly` 0.3018 L/s.
- `m61_toddler_walk` 1.4809 L/s, about 0.31 m/s.
- `walk_hand_hold` 1.06 L/s, too fast for Teo.
- `s63_wave_sleepy` and `s63_yawn_slow` exist.
- **Learnings sections read:**
- scenes.md: "White light", "Ep 45 v2/v3", "Ep 50 v2" (village life), "Ep 57 v2", "Ep 58 v1", "Ep 61 draft-11", "Ep 64 v1".
- story.md: "Reworking a delivered video", "Where Is Santa V2", "Ring Your Little Bells V2", "Christmas Tree V5" (new work), "Ep 57 v4", "Ep 58 v1", "Ep 61 v2", "Ep 61 draft-11".
- movement.md: "Ep 64 v1".
- **Rules applied:**
- PROC-01: v2 is run with `--feedback` using the user's words.
- PROC-02: preview only.
- PROC-03: lessons proposed below.
- PROC-04: v1 frozen; new opt-in copies.
- PROC-05 and PROC-12: the lead coordinates the GPU and server.
- PROC-06: Opus pass.
- PROC-07: conflict flagged.
- PROC-08: register in section 0.
- PROC-10: night gate measurements.
- PROC-11: CMU mocap and code-built assets only.
- STORY-01/02/03: a small film with arcs, the singer map, cast on screen in 3 s, the singer in every sung shot.
- CAST-01/02/03/05/07/08/09: varied cast and houses; rig rows; close stills; the re-dress flagged.
- CAM-01/03: lens side, the 1.5 m rule, every character in frame.
- SCENE-01: walks are shown, entrances are walks into frame.
- SCENE-02: near-white sources, darker hemisphere, the orange limit kept.
- SCENE-05: stations and the town's own life.
- SCENE-07: varied trees.
- SCENE-08: star and moon clear on their words.
- MOVE-01/02/03/04/05/06/09/11/13/14/15/16.
- FACE-02/03.
- GATE-03.
- Not applicable: SCENE-04 (no hiding), SCENE-06 (no emerging), PROC-09 (the user gave no timestamp), PROC-13.

## 4. Assumptions
- The "black shatter" is the willow mass at about 140 s (the lead's finding). I did not watch preview-v1.mp4.
- Granny's v3 GLB can stand and walk with the skirt following her thighs (`robeFollowsThighs`). Nothing I read shows her standing on screen.
- Ama, Pip, the kitten and the duck GLBs work with the Twinkle64 pets and people layers.
- A bench seat of 0.26-0.27 m (0.60 L) suits `sit_chair_down`. v1 used 0.17 for a seated-only Granny.
- v1's preview render time is unknown, so the 10-20 min budget is a target, not a measurement.

## 5. Unresolved issues
- Ama and Pip re-dress or not.
- Keep Teo or a toddler girl.
- Lab review of the new Granny moves before v2, or v2 as their first review.
- PROC-07 against the user's instruction (I recommend following the user).
- My World was not consulted (read-only, no server calls).
- MODEL-ORCHESTRATION.md and STUDIO-STANDARDS.md were not opened.

## 6. Technical dependencies
- Rig rows for the new cast.
- The m64 clips copied to the `storage/media/motion-library` mirror (v1 open item).
- Hand-layer poses for one/two/three fingers and "send".
- A keyed lamp-raise layer.
- Hand-hold IK.
- Screen-space star points scaled by render height.
- A sky group that follows the camera.
- Instanced window, lantern and lamp timelines.
- Singer metadata in the V1-validation adapter.
- A new night-gate script (for example `projects/ep64-twinkle-twinkle/v2/night-gate.mjs`).

## 7. Next actions
1. Save the plan as `projects/ep64-twinkle-twinkle/PLAN-V2.md`.
2. Freeze v1.
3. Builders: Town, Sky and Props in parallel; CHARACTERS: rig rows and the optional re-dress; MOTION/PERFORMANCE: the Granny Lab strips first.
4. Run a stills sweep of the 47 shots with the night gate.
5. Draft, run the gates, deliver v2 once, and stop.

**Proposed new lessons (PROC-03):**
- (1) A night film is told by a dark dome with screen-space stars and practical lights; a "day" preset with a blue sky reads as day.
- (2) The adult's purpose must be one visible job with a goal and an end action.
- (3) Gate dark connected masses (luma < 28, > 3% of the frame) on every still.

## 8. Validation status
- **Inspected:** the text files and code listed under Evidence, and one v1 frame (120 s).
- **Not inspected:** the v1 video itself, any rig in motion, Ama, Pip, kitten or duck stills, My World, and the render timing.
- Every coordinate and lens above is a plan value. Each must be confirmed by stills on the first build (CAM-01). Nothing was built, measured or rendered.

Paths:
- C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\projects\ep64-twinkle-twinkle\PLAN.md (v1)
- C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\client\src\engine\Twinkle64Sky.js
- C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\client\src\engine\Hall50Village.js
- C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\client\src\engine\Farm62Set.js
- C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\projects\ep64-twinkle-twinkle\chars\CAST.md
- C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\projects\ep64-twinkle-twinkle\motion\MOTION-NOTES.md
