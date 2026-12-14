# We Wish You a Merry Christmas: brief (new production, episode 57; user 13 Dec 2026)
User words: "Here is the new project. Apply all the learnings and create." Song and lyric sheet supplied by the user (song untouched).
Song: `storage/media/songs/We wish you merry Christmas.mp3`, 184.8 s.

## Song as it is really sung (measured: `music/timing.json`, `music/beats.json`; two speech models agree)
Tempo 86.1 bpm (beat 0.697 s, first beat 0.412). Singer identity not confirmed: everyone may sing what is heard.
| time | heard |
|---|---|
| 0-16.9 | instrumental intro (quiet, grows) |
| 16.9-34.0 | "We wish you a Merry Christmas" x3 + "And a happy new year", twice |
| 34.0-42.4 | "May your Christmas be full of cheer" x2, "And your New Year shine bright" |
| 42.4-50.9 | refrain (We wish x3 + new year) |
| 50.9-59.3 | "With laughter and love, and stars shining above, Merry Christmas everyone, may your hearts be filled with joy" (once only) |
| 59.3-67.8 | refrain |
| 67.8-75.9 | instrumental break |
| 75.9-100.7 | "Let's share some Christmas cookies" x3 "with our friends tonight", two times over (and a third time) |
| 101.2-109.4 | refrain |
| 109.4-134.3 | cookie verse three more times |
| 134.3-150.9 | refrain x2 |
| 150.9-156.1 | short instrumental breath, "And a happy new year" at 156.1 |
| 159.1-167.4 | "May your Christmas be full of cheer" x3, "and your New Year shine bright" |
| 167.4-173.3 | "Merry Christmas everyone, and a happy New Year" |
| 173.3-184.8 | soft outro, fading |

The lyric sheet also has "Come and ring the Christmas bells" and "Let's all sing and dance together under Christmas lights". The recording does NOT
sing them. Nobody mouths them. Bell ringing and dancing under lights should still be SHOWN (the user wrote them), inside refrains and the breaks.
The cookie words fill a long stretch (75.9-134.3): it needs a real story with a new discovery each time (bake, decorate, carry, visit, share, receive).

## Audience and tone
Toddlers and small children. Warm, funny, generous: wishing people well and sharing. A small film with a beginning, middle and end.

## Rules to apply
All learning rules in the handoff. Especially: unique cast (several children, pets, a round baby-friendly Santa), one drawn cartoon face style,
five-finger soft short hands clear of clothes, near-white light (no orange cast even at night or indoors; red/blue 0.85-1.3), colourful rich
world with varied trees and houses, nobody floats or glides, walks planned, every shot shows the scene's characters with faces to the lens, no
head hidden behind another, one action per shot timed to the lyric word, each repeat of the refrain has its own purpose.
Must be clearly different from earlier films: ep 55 (desert journey, night, stable), ep 56 (bright day green valley, nativity tent), ep 52 (boy's
house at night, Santa's gifts), ep 50 (decorating one hall), ep 42/43/39 (tree and room/village bells).

## Engine and tools we can use (do not plan beyond them)
Continuous stage, pose = function of song time (newest: `client/src/engine/Joy6.js`, `Joy6Set.js`, `Joy6Hands.js`): `Person`/`Journey` rig
(footfall walk, two-bone IK hands with keyed targets, gaze blending, kneel, crouch, seat, visemes, smile/joy/surprise), drawn-face character
builder in Blender (spec JSON; `projects/ep56-joy-to-the-world/v6/chars/`), code-built props and sets, sky states, pets (puppy, kitten) and a
quadruped walk with planted hooves (deer). Characters cannot lie down. No Meshy, no paid generation. Opt-in stage `setting.xmas57`.
Keep it buildable for one preview: at most 8 people and 3 animals, 3-4 rich connected places, about 55-70 shots.
