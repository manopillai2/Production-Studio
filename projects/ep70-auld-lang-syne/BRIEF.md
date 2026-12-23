# Auld Lang Syne: brief (NEW production, episode 70, 22 Dec 2026, first film of the start-project flow)

## The user's words
Title, song file and lyrics only (LYRICS.txt). Everything else is settled in START.md (lines marked ASSUMED may be challenged with a reason) and REGISTER.md. Goal of the user: v1 approved with far fewer previews. The lessons of all earlier feedback are in START.md, PRE-FLIGHT.md and the learnings brief.

## Song (untouched, 187.52 s). Line times: music/timing-lines.json; every word: music/voices.txt (last line; medium model); LYRICS.txt
| Span (s) | What |
|---|---|
| 0-13.5 | instrumental intro, NO voice (isolated vocal track is silent) |
| 13.6-29.5 V1 | 29.6-44.1 C1 |
| 44.1-58.5 V2 | 58.6-73.7 C2 |
| 75.6-90.3 V3 (hills, daisies, weary foot) | 90.3-105.1 C3 |
| 105.5-119.7 V4 (stream, morning sun till dine, seas) | 120.3-134.5 C4 |
| 136.5-151.5 V5 (hand, trusty friend, good-will draught) | 151.6-171 C5, slower and bigger |
| 171-187.5 | instrumental outro, a little humming at most |
Gaps between lines over 0.6 s: [(101.68, 102.5), (112.0, 112.82), (119.7, 120.34), (131.26, 131.98), (134.48, 136.5), (154.82, 155.5), (159.9, 160.8), (165.04, 165.8)]
Loudness rises gently, strongest at 150-180 s. Verses: one high female voice, nearly mono; choruses: a wide group.
"Auld lang syne" = good old times. "Pint cup" and "draught" are warm cocoa or milk for this film, never alcohol.

## Engine and build facts for the plan
- One stage per film (Auld70*.js), one continuous performance, pure function of song time; shots differ in camera. Metres, y up, +x east, +z south = the lens side.
- Reusable code: ep 63 flora (grass, oak, far trees, hedge, daisies and other flowers), far houses, sky with day and lantern evening, ep 69 cosy furniture kit and wash of props, ep 62 pond water with ripples, ep 67 stars hillside with a footbridge (Stars67RSet).
- New people are free: ep 65 Blender builder (spec files: height, build, skin, hair, clothes; toon body, soft round face). Children about 0.9-1.15 m with big heads (head 0.35-0.40 of height; elbow about 0.5 of height), adults 1.5-1.7 m. Say per person: age, height, skin, hair shape and colour, eye colour, clothes with colours, one accessory. A new person costs about as much work as a small set piece: at most 5 people.
- Pets that exist: puppy (ep 60, 61, 62 biscuit), kitten (ep 61), rabbit (ep 63, 69), lamb (ep 61, 63), donkey (ep 66). Animals that walk well: rabbit hop, lamb, donkey, puppy.
- Movement: docs/animation/MOTION-CATALOGUE.md. Water: feet standing or stepping in 6-8 cm of water is feasible (medium); swimming is not. A joined-hands circle of up to 5 standing people, swinging arms, is feasible (hard: needs IK between hands, give a fallback). Running children: run-child exists.
- About 45-55 shots; no camera behind heads; no paid generation.
