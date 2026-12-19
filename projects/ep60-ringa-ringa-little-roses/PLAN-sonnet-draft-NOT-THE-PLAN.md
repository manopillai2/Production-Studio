# Ringa Ringa Little Roses: creative plan (v0, for user sign-off before any build)
Written by Sonnet 5.5 directly. The `bunny-meadow-creative-director` (Opus) agent is not in this session's agent list, and the user has not asked for subagents, so PROC-06 is NOT met: say so in the report; run the Opus pass only if the user wants it.
Direction: Cinematic. Rules applied: STORY-01/02/03, CAST-01/02/08/09, SCENE-08, MOVE-01, white light, drawn faces.

## Idea: "The Rose Ring Garden"
A sunny spring meadow garden with a ring of rose bushes (varied colours, big blooms, not one repeated shape). Three small friends (Ama, Teo, Pip) and Granny, with kitten Pepper. The song is a play-circle: each verse is a new game, and the long instrumental breaks are the children's free play and a walk, so nothing repeats for over 40 s.
Cast on screen within 3 s (STORY-02). Shared cast, same roles as every film: Ama (careful, gentle), Teo (cheeky, wiggly), Pip (smallest, keen), Granny (warm, sits on a bench with her knitting), Pepper (kitten). Spring clothes (new code-built outfits, no Meshy; no paid generation needed).
Arc: the children find a ring of rose buds still closed -> they play the circle games for each verse -> at the last "down we go" they all kneel and the whole ring of roses opens at once (cause: their final clap) -> butterflies come -> Granny's bench hug at the end, the roses glowing in white afternoon light.

## Shot map (one action per shot, timed to the lyric word)
| time | section | action | notes |
| --- | --- | --- | --- |
| 0-7.5 | intro | wide: garden, closed rose ring; Granny on bench, Pepper on the path; Ama, Teo, Pip run in from three sides | cast in frame by 3 s; named object (rose ring) fully in frame |
| 7.7-11.6 | V1 L1 "Ringa ringa little roses" | the three join hands and walk round the rose ring, side by side | every face shows; walks planned, nobody glides |
| 12.8-15.8 | L2 "Tiny flowers, tiny noses" | close: each child bends and sniffs a small rose; Pip touches nose to petal | faces big, close, bright |
| 16.3-19.8 | L3 "Clap your hands, one and two" | claps on "one" (18.3) and "two" (19.1), all three, close | beat-locked (beat 0.488 s) |
| 20.3-23.8 | L4 "Down we go, me and you!" | all crouch on "down" (20.3), Ama and Pip face each other on "me and you" | contact declared in manifest |
| 24-39 | break 1 (15 s) | they stand, Teo chases Pepper round the bushes, Pip follows, Ama picks up a fallen petal and floats it on the pond; Granny laughs | new thing every 4-5 s; no 40 s unchanged |
| 39.3-43.2 | V2 L1 "Ringa ringa round we go" | circle holding hands, turning, camera low | |
| 43.5-47.3 | L2 "Little footsteps, nice and slow" | slow tiptoe steps, close on feet in grass | |
| 47.7-51.5 | L3 "Giggle, wiggle, touch the ground" | giggle (hands on mouth), wiggle hips, touch the ground | timing estimated, shots cut on beat, verify by ear in preview |
| 51.8-55.5 | L4 "Stand back up and turn around!" | rise, one spin each | |
| 55.5-70.5 | break 2 (15 s) | the children walk the garden path; they find a closed bud, cup hands round it; first butterfly lands on the bench; Granny points | story beat: butterflies are coming |
| 70.7-74.5 | V3 L1 "Ringa ringa butterflies" | three butterflies circle the children; children turn with them | named object fully in frame |
| 74.8-78.8 | L2 "Pretty colors in the skies" | wide, butterflies rise into a bright sky | |
| 79.1-82.9 | L3 "Hold my hand and dance with me" | Ama and Pip hold hands; Teo joins | contact declared |
| 83.2-87.2 | L4 "Happy little friends are we!" | all three in a row, arms up, close faces | |
| 87.2-90.5 | short break | run back to the ring | |
| 90.7-94.9 | V4 L1 | ring walk again, bigger, Granny joins clapping on the bench | |
| 95.3-99.0 | L2 | sniff the same small roses, which now show a crack of colour | |
| 99.3-103.6 | L3 | claps "one and two", Pepper pounces on the clap | |
| 104.1-110.2 | L4 "Down we go, me and you!" | all kneel; the whole rose ring opens; petals and butterflies rise | the payoff |
| 110-130 | outro (20 s) | soft: they lie on the grass, Granny comes, hug, Pepper in lap, golden-white light, slow pull back; last 6 s hold wide | no new cast; fade at end |

## Singer map
Nobody mouths: the song's voice is a lead singer with no on-screen owner (no solo singer shown). Singing is a group song: all three children may sing together on sung lines (everyone mouths in a chorus, STORY-03); Granny only smiles and claps; instrumental sections: nobody mouths.

## Look and production
- Style: drawn-face cartoon cast (CAST-08), cloth and rose petals with painted detail; near-white light (red/blue 0.85-1.3); no orange cast.
- Characters: reuse ep 57's builders `chars/` (face, outfit) with spring outfits; rig clip rows before first draft (CAST-05). Roses: new code-built props, 6 varieties.
- Gates before delivery: `check-clipping.mjs 60`, camera obstruction, `learnings/gate.mjs 60`, check-all. Preview v1 = 640x360 via `preview.mjs 60` once; no 4K; no publishing.
- Paid generation: none planned (budget 0 calls).
- Setup still needed: studio episode id 60 (script like `setup-episode57.mjs`; needs a studio server on its own port with a STORAGE_DIR copy, never the render server), dashboard coverage and register row proposal (rule 9, proposed not made).

## Risks
- Verse 2 lines 3-4 timing is estimated (not recognised by speech model); fix by ear on first draft.
- 66 s of 130 s are instrumental: the breaks carry the story; check no action runs unchanged over 40 s.
