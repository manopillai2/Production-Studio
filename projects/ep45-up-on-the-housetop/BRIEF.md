# Brief: "Up on the Housetop" (episode 45) - NEW PRODUCTION, 7 Dec 2026

## What the user asked (own words, 7 Dec 2026)
"This is a new episode for you. Create a preview, make it be more creative. It's a mail voice. Call the Opus director and complete the
task. Make it more creative. Run the local character creation engine and get the characters and the surroundings and everything created.
Let me see the preview. Yeah, make it unique, make it more creative."

Reading: a brand-new, unique, very creative film. Male voice. Characters AND surroundings made with our own local tools.

## My World (studio guide)
Ages 1-5. Warm, cheerful, gentle, slow and clear. Soft rounded colourful 3D cartoon: big expressive eyes, friendly smiles, bright pastels,
no photorealism, nothing scary. Permanent: LIGHT IS NEAR WHITE (never orange cast), also at night; warmth only on small objects.

## Lyrics (traditional, public domain; given by the user)
Ho, ho, ho! who wouldn't go! (x2) / Up on the house top, click, click, click / Down thro' the chimney with good Saint Nick. /
Up on the house top reindeer pause / Out jumps good old Santa Claus / Down thro' the chimney with lots of toys /
All for the little ones, Christmas joys. / Ho, ho, ho (x2) / Up on the house top, click ... good Saint Nick.

## Song (measured; use untouched, whole file)
`storage/media/songs/Up on the Housetop.mp3`, 170.0 s, pulse 73.8 bpm (beat 0.813 s, half-beat 0.406 s), first beat 0.738 s.
One male voice. Word times: `music/timing.json` (beats `music/beats.json`).
| Time (s) | What is heard |
|---|---|
| 0 - 8.2 | instrumental intro |
| 8.2 - 12.7 / 13.3 - 16.9 | "Ho, ho, ho! who wouldn't go!" twice |
| 17.5 - 25.4 | "Up on the house top, click, click, click (19.8, 20.2, 20.7) / Down thro' the chimney with good Saint Nick" |
| 27.5 - 32.1 | "Up on the house top reindeer pause" |
| 32.1 - 36.3 | "Out jumps good old Santa Claus" ("jumps" 33.0) |
| 36.9 - 40.6 | "Down thro' the chimney with lots of toys" |
| 40.6 - 45.1 | "All for the little ones, Christmas joys" |
| 45.1 - 49.4 / 50.3 - 54.0 | "Ho, ho, ho! who wouldn't go!" twice |
| 54.3 - 62.5 | "Up on the house top, click, click, click (56.9, 57.3, 57.8) / Down thro' the chimney with good Saint Nick" |
| 62.5 - 81.0 | instrumental, same band (a short loud/quiet dip at 75-76) |
| 81 - 83 | near silence: the music stops and starts again |
| 83 - 170 | NO VOICE: a second, instrumental play-through. Louder blocks about 117-126, 133-144 and 152-161; softer 111-117, 144-152, 161-168; ends 170 |
So 107 s of 170 s have no words. This is the biggest creative problem and chance of the film: give the wordless half a real story act and/or a
play-along (the child clicks, claps, "ho ho ho"), never filler, never repeating earlier shots. Lyric captions exist only for the sung lines.

## Characters and surroundings: local creation only
- USE our own cartoon builder (Blender script, our geometry, publishable): `characters/build_cartoon.py` in this folder (copy of the Lab
  builder; specs like `../Bunny Meadow Studio-Next/tools/local-ai/cartoon/specs/*.json`). It builds people and four-legged animals from a spec:
  Mixamo-style rig, face shape keys (blink, brows, smile) and mouth VISEMES (true lip-sync), seconds to build. Look pictures:
  `../Bunny Meadow Studio-Next/lab/images/*-turnaround.png`. Honest limits: smooth toy-like shapes, ball heads, tube limbs, mitten hands,
  no cloth folds, no fur. We CAN extend it (beard, hat, coat trim, belt, boots, sack, nightwear, antlers, hooves, harness, proportions,
  colours) and add engine materials (felt, knit, paper, wood). Design a style in which these shapes look INTENDED, not cheap.
  Say exactly what each character needs (shapes, colours, height).
- Surroundings, houses, roofs, chimney, rooms, sleigh, toys, sky: built in code in the browser engine (three.js), procedural textures.
- DO NOT USE Hunyuan3D picture-to-3D (licence forbids public showing in EU/UK/Korea). No Meshy credits approved (0). No older Meshy characters.
- Do not reuse earlier films' sets (cosy snow lane, cottage, toy shop, lantern house, old oak, farmhouse). Another film made today
  ("Jingle Bells", episode 44) has its own sleigh ride: do not make a sleigh-ride-through-snow film.

## Engine facts
- Browser three.js. This film gets its own opt-in stage (`setting.roof`): one engine module owns the set, the characters and one
  continuous performance as a function of song time; shots only choose cameras (the pattern that worked, learnings story.md "What worked").
- Free in code: sets, props, instanced particles, procedural textures, character poses from scratch each frame with two-bone IK for hands
  and feet, quadruped gait, morph-target lip-sync from word times, cutaway houses, free cameras.
- Render tier `look.hq` available (supersampling, MSAA, 4096 shadows, ambient occlusion, reflections). RTX 5060 Ti 16 GB.
- Not available: cloth/fluid/fur simulation, global illumination, true volumetrics, motion capture.
- Delivery now: ONE low-quality preview v1 (max 960x540). Channel package and 4K only after the user approves.
- Build size: ONE build session. Prefer one strong idea, few sets, 3-5 characters done well over many things done badly.

## Quality gates the plan must respect (measured before delivery)
Lip movement on the singer only (chorus: those the plan names); faces to the lens on singing lines; every cast member of a scene visible;
nobody appears from nowhere, glides or teleports; nothing passes through anything (a chimney must really fit who goes down it);
hands never in heads or bodies; no machine-like snaps; camera never inside or behind geometry; red/blue ratio of frames 0.85-1.3;
one clear action per shot timed to the word; named object fully in frame; each chorus visibly different.
