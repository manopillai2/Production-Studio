# Away in a Manger: brief (new production, episode 58; user 15 Dec 2026)
User words: "here's your next project ... apply all your learnings.. get the preview, ensure no clipping issues". Song and lyrics supplied by the user (song untouched).
Song: `storage/media/songs/Away in a Manger.mp3`, 288.9 s. Carol, public domain.

## Lyrics (supplied)
V1: Away in a manger, no crib for His bed, / The little Lord Jesus laid down His sweet head. / The stars in the sky looked down where He lay, / The little Lord Jesus, asleep in the hay.
V2: The cattle are lowing, the poor baby wakes, / But little Lord Jesus no crying He makes. / I love Thee, Lord Jesus, look down from the sky, / And stay by my crib watching my lullaby.

## Song as it is really sung (measured: `music/timing.json`, `music/beats.json`; 32 lines, word times in `music/words-mix.json`)
Tempo 92.3 bpm (beat 0.65 s, first beat 0.43). A slow lullaby. FOUR passes of both verses (V1 then V2 each pass):
| pass | time | note |
|---|---|---|
| intro | 0-16.7 | instrumental |
| 1 | 16.7-80.7 | V1 16.7-47.8, V2 49.3-80.7 |
| break | 80.7-86.4 | |
| 2 | 86.4-149.8 | V1 86.4-117.1, V2 118.4-149.8 |
| break | 149.8-151.5 | |
| 3 | 151.5-215.0 | V1 151.5-182.6, V2 183.5-215.0 (V2 lines 7-8 are sung as short phrases) |
| break | 215.0-217.3 | |
| 4 | 217.3-283.5 | V1 217.3-248.2, V2 249.6-283.5 |
| outro | 283.5-288.9 | fade |
Singer identity not confirmed: everyone may sing what is heard. Four passes of the same two verses need four different purposes
(night arrives, the animals gather, the baby wakes and settles, the star blesses) with a new discovery each time (STORY-01).

## The user's cast request (five characters; one visual style)
Baby Jesus (newborn, round cheeks, tiny hands, soft dark-brown hair, peaceful sleeping, wrapped in cream linen with fabric texture); Mother Mary
(gentle young mother, warm brown eyes, dark-brown hair, compassionate smile, dusty-blue robe, ivory head covering, tender); Joseph (kind protective
young father, brown hair, neat beard, gentle eyes, beige and earthy-brown robes); Little Lamb (fluffy ivory-white, soft detailed wool, rounded ears, tiny
hooves, large innocent eyes); Gentle Cow (friendly brown-and-cream, soft face, calm affectionate). Premium, soft natural colours, historically inspired
Bethlehem clothing, rigged bodies and faces, natural joints, same identity from every angle. Avoid exaggerated cartoon proportions, plastic skin,
distorted anatomy, oversized eyes, unnecessary accessories.
**Style decision (learnings win over the word "semi-realistic"):** CAST-08 and the user's own 12-13 Dec feedback (ep 55 v8, ep 57 v3: realistic faces
read scary, "New faces looks great") = the clearly drawn face for every human (smooth skin, simple round open eyes, big iris, rosy cheeks, no lashes,
teeth, lid lines). Realism comes from cloth (CAST-09: one continuous garment surface, painted weave, seams), wool, fur and hair; proportions stay
natural and gentle, eyes not oversized. Tell the user this in the report.

## The user's environment request
Bethlehem village (sandstone houses, wooden doors, narrow paths, glowing lanterns, palms, distant hills, warm golden light in small windows); stable
exterior (stone and aged beams, thatched roof, wooden fence, scattered hay, lanterns); stable interior (spacious, cosy, wooden beams, neat straw,
wooden manger with soft hay, warm lanterns, resting areas for lamb and cow); landscape (rolling hills, grassy patches, olive trees, rocky paths, the
distant silhouette of Bethlehem); night sky (deep blue, twinkling stars, subtle clouds, ONE bright Star of Bethlehem directly above the stable).
Soft volumetric light, warm golden against deep blue, realistic shadows, depth. Authentic but colourful, magical, comforting; not dark, not cluttered,
no modern objects, consistent geometry, lighting, scale and layout throughout.
**Light rule (SCENE-02 / memory "white light"):** near-white lighting, no orange cast: lantern and window glow are small warm sources, the film itself
stays near-white (red/blue 0.85-1.3); the night is deep blue but readable, never dark.

## Audience and tone
Toddlers, bedtime. Peaceful, devotional, kind, slow. A lullaby film: story progression across the four passes, nothing frightening.

## Rules to apply
All learning rules (stage briefs), above all: PROC-01 one delivered preview v1 then STOP; CAST-08 faces; CAST-09 cloth; SCENE-07 (nativity place sheltered and
devotional from the start, varied colourful distant trees: here olive and palm, never one repeated cone); SCENE-08 (the named star large in frame on its
words, no roof over it); STORY-01/02/03; MOVE-01 (clipping: `node tools/checks/check-clipping.mjs 58` must pass before the v1 preview; Mary and Joseph
with the manger, animals beside the manger, cloth and hands, hay under the baby: design it out, declare intended touching in the contact manifest only).
Nobody floats or glides; walks planned; faces to the lens; one action per shot timed to the lyric word; the baby is seen sleeping (asleep in the hay),
wakes with the cattle (a small stir, never crying: "no crying He makes"), settles again.
Must differ from earlier films: ep 55 (desert journey, kings, night), ep 56 (bright day valley, tent), ep 57 (snowy village). Reuse the ep 55 v8 / ep 56 v6 nativity
heritage only as source of builders and learnings (PROC-13); never edit those films.

## Engine and tools we can use (do not plan beyond them)
Continuous stage, pose = function of song time (newest: `client/src/engine/Xmas57.js`, `Xmas57Set.js`, `Joy6*.js`, `Kings*.js` for the baby and the animals of ep 55,
`Joy1Deer.js` quadruped walk with planted hooves): `Person`/`Journey` rig (footfall walk, two-bone IK hands, gaze, kneel, crouch, seat, visemes, smile/joy/surprise),
drawn-face Blender character builder (`projects/ep57-we-wish-you-a-merry-christmas/chars/`, spec JSON), code-built sets/props, sky states. Characters cannot lie down
(the baby is a prop-like lying figure: see how ep 55/56 did it). No Meshy, no paid generation. Opt-in stage `setting.manger58`.
Keep it buildable for one preview: 3 people (Mary, Joseph, baby) + lamb + cow, 3-4 rich connected places (village at dusk, path/hills, stable exterior, stable interior),
about 60-75 shots over 288.9 s (slow lullaby pacing: no shot under 2 s except pickups).
