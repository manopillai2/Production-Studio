# We Three Kings: brief (new production, episode 55; user 12 Dec 2026)
User words: "Here is your next project. Give me the preview." Song file and lyrics supplied by the user (untouched).
Song: `storage/media/songs/We Three Kings.mp3`, 269.3 s, made with Suno by the user. Carol by J. H. Hopkins Jr., 1857 (public domain).

## Song analysis (measured: `music/timing.json`, `music/beats.json`)
- Tempo 143.55 bpm detected (beat period 0.418 s; felt as a slow 3/4 lilt, about 72). Seconds:
- 0-21.4 instrumental intro. 21.4-40.6 V1. 41.4-62.4 Chorus. 62.7-81.8 V2 (gold). 81.8-103.2 Chorus. 103.2-106.2 short break.
  106.2-124.3 V3 (frankincense). 124.3-146 Chorus. 147.8-166.5 V4 (myrrh; quieter, darker, 148-164 is loud, 164-188 soft).
  166.5-187.6 V5. 187.6-210.4 instrumental (loud, the biggest swell 188-204). 210.4-237.2 V5 again ending in repeated Hallelujah
  (brightest 228-240). 237.2-269.3 instrumental outro, fading.
- There is NO chorus between V4 and V5 in the recording (the pasted lyrics show one); follow the recording. No chorus after the reprise either.
- Singer: one solo/group voice, identity not confirmed (pitch analysis inconclusive). Treat verses as the kings' song
  (each gift verse belongs to the king who brings it), choruses and Hallelujah as everyone. Only mouth what is heard.

## Audience and tone
Toddlers and small children. A gentle Nativity story: wonder, a long journey, giving, joy. Verse 4 speaks of bitterness, dying and the tomb:
show it quietly and tenderly (hush, deep blue night, mother holds the baby close), with no tomb, cross, blood or death imagery,
and verse 5 answers it with dawn light and joy. Reverent: holy family calm, never comic. The camels, sheep and children may be playful.

## Rules to apply
The learning rules in the handoff (all of them). Especially: unique cast, baby-film faces, white light (desert sand and night sky must not
turn orange; red/blue 0.85-1.3), nobody floats or glides, walks planned, getting on or off a camel is either shown as a staged kneel-and-climb
or not shown at all, every shot shows the characters of the scene with faces to the lens, one action per shot timed to the lyric word.

## Engine and tools we can use (do not plan beyond them)
Continuous stage, pose = function of song time (newest comparable engines: `client/src/engine/Toy5.js`, `Toy5Set.js`, `Nick12*.js`):
`Person`/`Journey` rig (footfall walk, two-bone IK hands with keyed targets, gaze blending, kneel, crouch, seat, calm face with
smile/joy/surprise and visemes), cartoon character builder (spec JSON: round head, hair styles short/tidy/pigtails/bob/ponytail/long/curly/bun,
glasses, cap, bow, crown, hat, scarf, dress/robe colours), code-built props and sets, sky states, a quadruped walk with planted hooves
(reindeer) that can be adapted to camels, sheep and a donkey. Characters cannot lie down (a baby can be a swaddled prop in a manger).
No Meshy, no paid generation. Opt-in new stage (`setting.kings1`); earlier episodes must render unchanged.
Keep the build realistic for one preview: prefer few, rich, reusable places (palace terrace, desert dunes, oasis, Bethlehem town, stable)
over many; prefer about 90-120 shots at most.
