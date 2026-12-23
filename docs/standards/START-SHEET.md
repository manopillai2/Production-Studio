# Start sheet (template)

Copy to `projects/epNN-name/START.md` and add a last column "This film" (the choice, its evidence, ASSUMED if the default was used). The filled sheet goes into the Fable context file. Defaults here change only through section 7 of the `start-project` skill.

Read in this order: the title's nouns (who or what the song is about); every noun in the lyrics (things to show); every verb (things to do); repeated lines (the chorus); numbers, letters, colours, days, animal sounds (learning); the audio (length, tempo, first sung word, voices, instrumental gaps).

| # | Decision | Read it from | Default when unclear | Reference |
|---|---|---|---|---|
| 1 | Song type | Title, lyric content, tempo | Evergreen play rhyme | Learning or habit song: scenes.md Ep 67 and Ep 69 playbooks. Lullaby or kids' devotional: calm lullaby visuals (ep 65 v2, ep 66) |
| 2 | Who sings | Voices measured in the song: child or adult, solo or group, first sung word | One lead child sings the solo lines; the chorus is sung by all only if several voices are heard, else the lead alone and the others listen, nod, clap (ep 70); an adult voice goes to the title character or the adult | STORY-03 |
| 3 | Length | The song file as given | Never cut or stretch | CREATIVE-PERFORMANCE D (note the experiment counter) |
| 4 | Time and season | Lyric nouns: star, moon, night, sleep = night; snow, bells, Santa = winter; farm, harvest, leaves = autumn; sun, rain, flowers = spring day | Bright spring morning | ep 64 (night), ep 62 (autumn farm) |
| 5 | Places | Every place noun; song length | Two to four linked places, the second half somewhere new; under 75 s one place with two zones. Meadow or garden plus the place the lyric suggests | ep 61 (second half was repetitive) |
| 6 | Way in and out | Fixed | Arrive by gate, door, path or vehicle in the first shots; hosts see guests from afar, wave and welcome them (ep 70); leave the same way; a welcome board at a farm, shop or school | ep 62 v2 feedback |
| 7 | World look | Fixed taste, not inferred | ep 63 trees, grass, flowers, houses; 40-50% natural with bright colours; houses in view but far; flowers grow from soil; every plant kind with real petals and leaves, thin bent grass, worn irregular stones; a garden fence closed on every side a lens sees (ep 70); decor at 80% of the first instinct; the lane in front of the performers clear; never empty | ep 63; ep 69 v4 garden |
| 8 | Light | Fixed | Near-white, neutral grade, also at night and indoors; faces bright | USER-PREFERENCES |
| 9 | Interior | Lyric names a home, bed, kitchen, shop or stable | Cosy, large, detailed, decorated; a home has rooms, a washroom and a fenced garden; furniture sized from the measured cast | ep 69 v4; devotional shelter: ep 56 v6 |
| 10 | Cast list | Title and lyric characters first, then fill to 5-6 | Three children (different age and build), one grandparent or young adult, one pet. The title character is on screen in shot 1 and sings if the voice fits | CAST-01; Jingle Bells (Santa singer asked twice) |
| 11 | Children's look | Fixed taste | New designs each film: hair shape and colour, skin, build, clothes, one accessory each; not the look of the last two films; cute, soft, cartoon, realism 5 of 10 | CAST-02, CAST-07, CAST-08; ep 63 feedback |
| 12 | Hero of the song | The noun the title and chorus name most | Hero detail, its own close-up, a natural walk, an action on each of its lines; several animals each do something different | Jingle Bells horse method (MOVE-02); ep 63 sheep |
| 13 | Devotional figures | Lyric names Mary, Joseph, the baby, angels, kings | New designs for this film; a sheltered soft place; an expressive baby; lullaby pace | ep 65 v2, ep 66, ep 55 |
| 14 | Roles | The lyric's verbs, shared out | Every character has a want, a different action per section, and looks at what is sung; adults only walk, sit, nod; own stance, gestures and timing per person, equal moves only in a dance (ep 70); pets act; movement inside the first 30 s | STORY-04; ep 65 v1 feedback |
| 15 | Story | Lyric order | Arrive, do, move to place two with something new, payoff, a farewell that links back (collect, eat, wave, ride home); each chorus repeat has its own purpose | STORY-01; ep 62 ending |
| 16 | Learning extra | Scan for letters, numbers, colours, days, animal names and sounds, body actions, habits | Pick one now: corner numeral and word; colour swatch and name; letter cards on the sung letters; a picture board with few words; a name label for the hero. Lullaby and devotional: none | ep 67 labels, ep 69 boards, ep 62 letters |
| 17 | Chorus gesture | The chorus verb | One copyable gesture on its word, the same every chorus, each time in a new place or with a new discovery | Ep 67 playbook item 3 |
| 18 | Named things | Every lyric noun with its sung time | Large, in frame on its word, facing the lens; the singer looks at it | SCENE-08; ep 64 |
| 19 | Camera | Fixed taste | Faces to the lens; medium or closer for singing and learning; nothing in front; no back views; no cropped heads; at most three shots running with one framing; every 3rd-4th shot shows another thread; cameras fixed before decor | CAM-04, EP69-L05, ep 65 v3 |
| 20 | Movement | The verbs against the motion catalogue | Reuse catalogue ids; each NEW or hard action has a fallback shot and is in the sample; each child walks at its own pace | MOTION-WORKFLOW, MOVE-15 |
| 21 | Hands and things | Every hold, give, take, touch, sit, ride in the lyric | Each written as a chain with giver, taker and support; only the props the lyric needs; nothing appears or vanishes | Ep 69 playbook items 2-3; TEACH-01 |
| 22 | Opening and thumbnail | The title's promise | Title subject and singer in 0-2 s, singing by 5 s; three thumbnail concepts, one chosen | CREATIVE-PERFORMANCE B, E |
| 23 | Closest liked film | Song type | Name ONE delivered film and what is taken from it. Animal or farm: ep 62, 63. Night or sky: ep 64. Home, habits, days: ep 69 v4. Counting or colours: ep 67 v7. Devotional: ep 55, 65, 66. Garden play: ep 60, 61 | Pointing at a liked thing has worked best |
| 24 | Paid generation | The asset list against what exists | None: build in code or reuse | AGENTS.md rule 3; PROC-11 |

## When a question is allowed (rarely)
1. Paid generation is needed: state the calls and credits and wait (`new-rhyme` step 6).
2. The input cannot be used: the song file is missing or unreadable, or the lyrics belong to a different song than the audio.

Not questions:
- Small differences between lyrics and audio: the audio wins (STORY-03); write an ASSUMED line.
- A title already in the register: a new film, new episode id, new cast, the old film untouched; say so in the sample message.
- Everything else: the sample answers it.

## Track record (one row per film, skill step 27)
| Episode | Samples sent | Previews until approval | Top three kinds of correction |
|---|---|---|---|
| 71 Deck the Halls (New Year Edition) | 2 (sample-2, sample-3) | v1 delivered 22 Dec 2026, approval open | puppy legs incomplete; house and outside not rich enough; costumes not rich enough |
| 70 Auld Lang Syne | 4 sent (sample-2 to sample-5) | 3 (v3 approved 22 Dec 2026, "great job", 4K asked) | puppy legs (missing, then too big); flowers, grass and stone not natural enough; fence, clothes and path details; v1: people moving alike, chorus lip-sync, clipping |
