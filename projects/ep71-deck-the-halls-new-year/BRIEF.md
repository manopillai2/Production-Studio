# Deck the Halls (New Year Edition): context for the one plan (ep 71, NEW production, 22 Dec 2026)

## The user's words
"Deck the Halls - New year edition" + the song file + the lyrics (LYRICS.txt). Nothing else. Settled decisions: START.md. Wishes: REGISTER.md (R1).

## A new episode on its own
The user, 22 Dec 2026: "consider this as new epdisode, there's no need for you to compare or anything to do with our previous deck the walls.." No comparison with, or reference to, any earlier Deck the Halls film.
Ep 70 "Auld Lang Syne" is being made at the same time by another session: green meadow, stream, friendship story. Keep this film snowy and indoors.

## Song (untouched, music/song-original.mp3, 140.76 s; word times music/words.json; one beat 0.55 s)
| Span (s) | What is heard |
|---|---|
| 0-8.28 | instrumental lead-in |
| 8.28-44.22 | VERSE 1: holly 8.28 / fa la 13.5 / jolly 17.44 / fa la 21.96 / gay apparel 26.3 / fa la 30.7 / carol 35.12 / fa la 39.5 |
| 44.22-56.6 | instrumental break, 12.4 s (short hush at 54.5-54.9) |
| 56.6-92.52 | VERSE 2: blazing Yule 56.6 / fa la 61.7 / harp 65.62 / fa la 70.16 / merry measure 74.46 / fa la 78.84 / Yuletide treasure 83.44 / fa la 87.66 |
| 92.52-100.44 | instrumental break, 7.9 s |
| 100.44-135.56 | VERSE 3 (louder): old year 100.44 / fa la 105.04 / hail the new 109.26 / fa la 113.82 / all together 117.84 / fa la 122.38 / wind and weather 126.78 / fa la 130.9 |
| 135.56-140.76 | instrumental tail |
Singer map: START.md line 2. "gay" = merry, "troll" = sing out, "Yule" = the big winter fire log, "measure" = a dance.

## Cast that can be built (Blender, local, 0 credits)
Builder `projects/ep66-silent-night/chars/` (rig v3, 71 bones, five fingers, 42 face shapes, lip-sync) and the ep 65 / ep 57 clothes code. New specs and clothes per character are possible: hair, skin, build, one-surface garments (coats, jumpers, dresses, dungarees, robes, scarves). Honest limits: no cloth or hair simulation; hats and capes are separate rigid or skinned pieces.
Measured sizes to plan furniture from (m; a new child of the same height comes out the same):
| Height | eye | shoulder | elbow | hip | arm | seat top |
|---|---|---|---|---|---|---|
| 0.90 (toddler) | 0.70 | 0.50 | 0.39 | 0.21 | 0.24 | 0.124 |
| 1.05 | 0.84 | 0.62 | 0.49 | 0.25 | 0.32 | 0.143 |
| 1.15 | 0.93 | 0.69 | 0.54 | 0.27 | 0.36 | 0.156 |
| 1.55 (grandparent) | 1.32 | 1.05 | 0.85 | 0.48 | 0.50 | 0.269 |
Pets that exist and act: puppy, kitten (`episode-57-cast-v4`), Biscuit the puppy (`episode-62-cast`), baby bunny (`episode-64-cast/babybunny64`, hop, sit, nose, ears).

## Engine
Browser three.js. One opt-in stage `setting.deck71` (new files Deck71*.js) owning the set, the cast and ONE continuous performance as a function of song time; shots choose cameras. Newest pattern: ep 69 (Fable69*.js). Reusable world code: ep 57 winter village (Xmas57*), ep 63/69 plants. Free in code: sets, props, particles (snow, sparkle, confetti, gentle fireworks high and far), painted textures, two-bone IK for hands, free cameras. Not available: cloth, fluid or fur simulation, real flame (layered cards + flicker).
Corner number labels exist (`look.number_cues`).

## Budget and limits
0 paid credits. One build session: 2-3 strong sets, at most 5 people and 1-2 pets, 40-55 shots. The sample clip (24-36 s in whole shots) goes to the user first, so mark the sample shots carefully.
Toddlers 1-5: nothing scary at midnight (no bangs, no dark), near-white light also at night.
