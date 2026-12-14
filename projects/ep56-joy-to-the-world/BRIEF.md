# Joy to the World: brief (new production, episode 56; user 12 Dec 2026)
User words: "here's the next project for you.. load the skills and complete the preview and let me know." Song file and lyrics supplied by the user (untouched).
Song: `storage/media/songs/Joy to the World.mp3`, 289.6 s, made with Suno. Carol: Isaac Watts, 1719 (public domain).

## Song analysis (measured: `music/timing.json`, `music/beats.json`)
- Tempo 89.1 bpm (beat period 0.673 s). Loud and even, a bright anthem.
- 0-10.6 instrumental intro.
- Pass 1: V1 10.6-27.0, V2 27.0-43.2, V3 43.2-59.0, V4 59.4-75.6.
- 75.6-96.7 instrumental break.
- Pass 2: V1 96.7-113.3, V2 113.3-129.4, V3 129.4-145.5, V4 145.5-161.5.
- Pass 3 (no break): V1 161.5-177.5, V2 177.5-193.5, V3 194.2-209.7, V4 209.7-228.1.
- 228.1-289.6 instrumental outro (dip 236-244, swells 244-252 and around 268, fades at 288).
- Singer: identity not confirmed (solo or group). Everyone may sing the words in this carol; only mouth what is heard.

## Audience and tone
Toddlers and small children. Joy, welcome, nature singing back. Gentle Christmas: the King is the baby welcomed with love.
Verse 3 (sins, sorrows, thorns, curse) is shown only kindly: thorny bare brambles bursting into flowers, a sad child cheered, a quarrel mended.
No cross, blood, death, serpent or frightening imagery. "Nations" = children from many places, dressed with respect, not caricatures.
"Fields and floods, rocks, hills and plains repeat the sounding joy" is an echo the children can see and copy.

## Rules to apply
All learning rules in the handoff. Especially: unique cast, baby-film faces, white light (no orange cast, red/blue 0.85-1.3), nobody floats or glides
(a flying bird or butterfly may), walks planned, every shot shows the scene's characters with faces to the lens, one action per shot timed to the
lyric word, each of the three passes has its own purpose and new discoveries (same copyable gestures, new places or angles).
Must be clearly different from earlier films, including ep 55 We Three Kings (desert journey, night, stable): prefer a bright daytime nature world.

## Engine and tools we can use (do not plan beyond them)
Continuous stage, pose = function of song time (newest comparable engines: `client/src/engine/Toy5.js`, `Toy5Set.js`, `Nick12*.js`):
`Person`/`Journey` rig (footfall walk, two-bone IK hands with keyed targets, gaze blending, kneel, crouch, seat, calm face with
smile/joy/surprise and visemes), cartoon character builder (spec JSON: round head, hair styles short/tidy/pigtails/bob/ponytail/long/curly/bun,
glasses, cap, bow, crown, hat, scarf, dress/robe colours), code-built props and sets, sky states, pets (puppy, kitten) and a quadruped walk with
planted hooves. Characters cannot lie down. No Meshy, no paid generation. Opt-in new stage (`setting.joy1`); earlier episodes must render unchanged.
Keep the build realistic for one preview: few rich reusable places, about 80-110 shots.
