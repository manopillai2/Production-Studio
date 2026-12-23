# The user's brief for Preview V4 (22 Dec 2026, on preview v3; their words)
1. BALANCE. "The current preview is too indoor-heavy. Target approximately 60% indoor and 40% outdoor, distributing outdoor sequences throughout the song instead of concentrating them towards the ending." Suggested replacements, "adjusted naturally to the lyrics and music":
- 0:00-0:05 cinematic establishing shot of the snowy village, decorated houses, Christmas lights, before entering the house
- 0:15-0:20 children decorating a small outdoor Christmas tree
- 0:32-0:42 children dancing around a community Christmas tree while the puppy plays in the snow
- 0:45-0:50 puppy playfully chasing falling snowflakes
- 1:10-1:20 children walking and dancing along the decorated snowy street
- 1:34-1:40 New Year countdown with the village clock visible, children showing increasing excitement
- 1:41-1:52 outdoor New Year celebration with gentle colourful fireworks, balloons, festive lights
- 1:52-2:21 continue the outdoor celebration using different locations, activities and camera compositions
"Use genuinely different outdoor locations, including the village street, community Christmas tree, snowman garden, decorated house entrance, clock square and sleigh area. Physically relocate the characters. Avoid repeatedly filming around the same entrance with different camera angles."
2. ANIMATION. 0:26-0:30 party hats: "remain properly attached to the hands during pickup and placement, travel around the face naturally and settle correctly on the head without clipping, floating or teleporting". 0:36-0:46 "Remove distracting foreground poles and any objects obstructing the characters". 1:34-1:40 "Improve countdown reactions with anticipation, facial expressions, gentle movement and coordinated celebration". 1:41-1:52 "Correct inconsistent day/night lighting. Establish a logical progression towards midnight and New Year, followed by morning only where the lyrics support it". "Reduce repetitive raised-hand gestures throughout the video": clapping, waving, swaying, pointing, holding hands, interacting with surroundings. Natural walking, weight transfer, knee bending, foot planting, ankle rotation, balanced dancing. No interpenetration of body, clothing, props; no foot sliding. Accurate lip-sync, natural blinking, meaningful expressions.
3. CREATIVE. Retain characters, palette, identity. Preserve the fireplace, grandfather playing the harp, bell discovery and sharing, educational countdown, important family moments. Slow, smooth, toddler-friendly. Fill the frame, avoid empty space. Vary wide, medium, close-up, tracking, three-quarter. Continuity of positions, costumes, props, lighting. Every activity supports its lyric. No unnecessary props, excessive camera movement, visual clutter.
4. EXECUTION. "The Creative Director should review the complete timeline once, revise the shot plan and implement these changes in a single coordinated pass." Reuse approved assets and outdoor environments. Original audio, lyrics, duration, timing. ONE low-resolution Preview V4, then STOP. No 4K.

# Facts for the plan (from the implementing engineer)
- Timeline v3: 54 shots, cut times in shots.json (list below). Outdoor = 26 %, all after 100.4 s. 60/40 means about 56 s outdoors; the user's own windows add up to about 85 s, so you must choose (roughly: keep all windows, shorten some, bring some celebration beats indoors, or accept a little over 40 %). State the final share.
- Lyrics and sung times: 7.2 Deck ... | refrains | see music/words.json and deck71-data.mjs. Only Wren mouths the verse lines; all mouth refrains and "Sing we joyous".
- Time of day now: day 0-43.5, dusk to night 43.5-46.5, night to 102.4, dawn 102.4-104.2, morning from 109.5. It is a set of keys (one curve over song time), freely changeable, but must be one logical curve. Clock hands in the hall: PLAN.md. Midnight 99.67.
- The world (metres; -z = north; Deck71World.js): mansion front z -7.3, x -11..11; porch, arch z -9.7 with HAPPY NEW YEAR board; fountain (4.75,-10.55); snowman (3.75,-9.35); parked sleigh with gifts (-3.15,-10.35); big lit tree W (-7.3,-10.3, 5.2 m); frozen pond E (10.6,-10.6) and N (5.6,-21.5); community tree N (-6.2,-23, 6.4 m); 12 cottages, sweet stalls, clock tower (-17.5,-42, clock face 6.8 m up looking south), coloured trees, light strings, mountains, balloons, horse sleigh, 6 villagers (skate, sledge, wave, drive), birds.
- I can build new outdoor places anywhere on the snow (level ground is a formula). Suggested: a separate village street with cottages close on both sides, a clock square with a tower low enough that face, clock and children share one frame, an open ring round the community tree, a snowman garden, a sleigh stand. Give each a name, a size, what is on it and which way people face; exact coordinates are mine unless they matter to you. Lenses should see a different background in every place (never the mansion front, except the "decorated entrance").
- At a cut people may stand anywhere: each shot has its own marks. Inside a shot nobody jumps. The transition into and out of the house needs a reason the child understands (a door, a peek through the window, coats are the party clothes).
- Movement available (motion/v2): captured happy walk, sidestep, twirl, happy hop, sway, turn on the spot, kneel, sit, bow, lean, claps on beats, hands held while walking, point, wave, open arms, both hands on cheeks, cup ear or mouth, belly laugh, catch a flake, warm palms, carry a small thing with both hands, hang a small thing at chest height on a tree, bell in both hands. Ring dance hand in hand = walk on a circle with linked hands (feasible with 3 or 4 people, slow). Children's arms cannot reach the top of their own heads: a hat needs head bowed 25-35 degrees and hands to the brim at temple height, or somebody else puts it on (Grandpa puts Posy's on; the children help each other), which also is a family moment.
- "Raised hands": the bell-hands gesture (both hands up, shaking) runs in 20 of 54 shots and is the repetition the user sees. It may stay as the teaching gesture in at most a few refrains; give each refrain its own action.
- Foreground poles at 36-46 s: the hat rail (x 0..2.4, z -4.6, three pegs) and the lectern. Both can go once used.
- Hats: on the rail at 21.96, on heads from about 30 s; party hats are part of the look afterwards. If children are outside before 26 s they have none yet.
- Puppy: walk, trot, sit, lie, bow, roll, shake, hop, sniff, howl, tail; snapping at a flake = hop with open mouth.
- Fireworks: soft round blooms of light, slow, silent, pastel; never flashes. Balloons: hot-air balloons exist; small toy balloons on strings are easy.
- Budget: this is one build. Prefer about 45-54 shots with the existing cut times where possible; indoor shots that already work stay as they are (keep list please). A shot costs little if it reuses a place and a movement; each new prop action (tree decorating, hats) costs most.
- v3 facts to fix anyway: the wide outdoor shots were blurred by depth of field (will be off); Otto is side-on in 44.

## v3 shots (n, start, end, place, title)
1 | 0 | 2.6 | in | H/D: hall, holly, New Year at once
2 | 2.6 | 5.4 | in | H: the bare hall and the clock
3 | 5.4 | 8.28 | in | Anticipation of the first deck
4 | 8.28 | 10.9 | in | Deck the hall
5 | 10.9 | 13.5 | in | The holly, large
6 | 13.5 | 15.5 | in | Teach the Fa-la bell hands; reward
7 | 15.5 | 17.44 | in | Thread: the littlest and the pup copy
8 | 17.44 | 19.8 | in | Jolly begins
9 | 19.8 | 21.96 | in | Thread: Grandpa's surprise
10 | 21.96 | 24.2 | in | Discovery: the hat rail
11 | 24.2 | 26.3 | in | Bell hands in the new place
12 | 26.3 | 28.7 | in | Don: demonstrate, imitate
13 | 28.7 | 30.7 | in | The littlest dons
14 | 30.7 | 32.6 | in | Bell hands with hats
15 | 32.6 | 35.12 | in | Hat parade to the carol book
16 | 35.12 | 37.5 | in | Sing out
17 | 37.5 | 39.5 | in | The carol, large
18 | 39.5 | 41.6 | in | Carolers
19 | 41.6 | 44.22 | in | PAYOFF 1: the hall is decked
20 | 44.22 | 46.6 | in | Evening falls
21 | 46.6 | 50.6 | in | Shown move to the hearth
22 | 50.6 | 54.5 | in | One, two, three puffs
23 | 54.5 | 56.6 | in | Hush, then the flames rise
24 | 56.6 | 58.4 | in | See
25 | 58.4 | 61.7 | in | The blazing Yule, large
26 | 61.7 | 65.62 | in | Bell hands by the fire
27 | 65.62 | 68 | in | Strike the harp
28 | 68 | 70.16 | in | Join the chorus
29 | 70.16 | 72.4 | in | The chorus sings
30 | 72.4 | 74.46 | in | Thread: the pup sings
31 | 74.46 | 78.84 | in | Follow me
32 | 78.84 | 81.2 | in | The merry measure
33 | 81.2 | 83.44 | in | Thread: Grandpa keeps the beat
34 | 83.44 | 85.9 | in | The tale begins
35 | 85.9 | 87.66 | in | The treasure, large
36 | 87.66 | 90 | in | The bell hands explained
37 | 90 | 92.52 | in | The treasure goes to the littlest
38 | 92.52 | 94 | in | Gather under the clock
39 | 94 | 100.44 | in | LEARNING EXTRA and PAYOFF 2: 5-4-3-2-1, midnight
40 | 100.44 | 103 | OUT | Midnight outside: the moon goes
41 | 103 | 105.04 | in | The Happy New Year card
42 | 105.04 | 107 | OUT | To the door: first light
43 | 107 | 109.26 | OUT | Bell hands in the dawn light
44 | 109.26 | 110.5 | OUT | Hail
45 | 110.5 | 112 | OUT | The new, large
46 | 112 | 113.82 | OUT | Lads and lasses
47 | 113.82 | 115.9 | OUT | Bell hands on the porch; first prints
48 | 115.9 | 117.84 | OUT | Footprints
49 | 117.84 | 122.38 | OUT | All together, through the arch
50 | 122.38 | 126.78 | OUT | Bell hands on the Green
51 | 126.78 | 129 | OUT | Heedless
52 | 129 | 130.9 | OUT | Wind and weather, large
53 | 130.9 | 135.56 | OUT | The biggest Fa-la
54 | 135.56 | 140.76 | OUT | PAYOFF 3 and farewell
