# Brief: "Jingle Bells" (episode 44) - NEW PRODUCTION, 7 Dec 2026

## What the user asked (own words, 7 Dec 2026)
"here we are going to create Jingle Bell song ... which is traditional, which is public domain ... here is a chance for you to prove me
how good you are in terms of adopting to the previous learnings, all the learnings, and applying your skills, applying what we are
actually trying to achieve, which is described in the my word. Try to use the local character creation ability, because now we have that
technology with us. ... Call the Opus director to do a very creative direction. It's a male voice, so you can do something like Santa,
who is singing the song, and the children are chorusing with him. Maybe like more creative. ... we need something creative, because this
is a traditional, very popular song. So we are going to be challenged on our direction. So make it more creative, and try to be unique.
Try to be fashion. ... give me the best first preview version."

Reading: a brand-new, unique, stylish film (not another cosy snow lane with a sleigh). Male lead singer on screen (Santa-like is the
user's example), children as the chorus. Characters made with OUR LOCAL creation tools.

## My World (studio guide)
Ages 1-5. Warm, cheerful, gentle, slow and clear. Soft rounded colourful 3D cartoon: big expressive eyes, friendly smiles, bright pastels,
no photorealism, nothing scary. Permanent: LIGHT IS NEAR WHITE (never orange cast), warmth only on small objects.

## Song (measured; use untouched)
`storage/media/songs/Jingle Bells.mp3`, 147.6 s, felt pulse about 74 bpm (beat 0.813 s; half-beat 0.406 s for steps and bell shakes),
first beat 0.549 s. One male voice. Word and line times: `music/timing.json`, `music/words-mix.json`; beats `music/beats.json`.
| Time | Section |
|---|---|
| 0 - 12.6 | instrumental intro |
| 12.6 - 38.0 | Verse 1 (dashing through the snow ... a sleighing song tonight) |
| 39.0 - 64.0 | Chorus, sung twice (39-50.8 and 52-64) |
| 64.0 - 67.3 | short break |
| 67.3 - 92.8 | Verse 2 (a day or two ago ... Miss Fanny Bright ... the horse was lean ... drifted bank ... we got upsot) |
| 94.2 - 105.9 | Chorus once |
| 107.0 - 132.0 | Verse 3 (now the ground is white ... bobtailed bay ... crack! you'll take the lead); 107-119 is a quieter breakdown |
| 132.3 - 138.6 | "Jingle bells, jingle bells, jingle all the way" |
| 138.6 - 147.6 | instrumental ending |
Verse 3 "Take the girls tonight" and verse 2 "Miss Fanny Bright was seated by my side" are old-fashioned adult wording: show them
innocently (friends joining a ride, everyone together), never as romance. "Crack!" must not be a whip on an animal.
Singer map: the man sings everything; the children may mouth the choruses (the user asked for a children's chorus). Nobody else
mouths solo lines.

## Characters: local creation (the main new capability, and its real limits)
- USE: our own cartoon builder (Blender script, our geometry only, so publishable):
  `../Bunny Meadow Studio-Next/tools/local-ai/cartoon/build_cartoon.py` + `make-specs.mjs`. It builds people and four-legged animals from a
  spec: rig with Mixamo-style bones, face shape keys (blink, brows, smile) and mouth VISEMES (so true shape-key lip-sync), 1-2 MB, seconds
  to build. Look pictures: `../Bunny Meadow Studio-Next/lab/images/*-turnaround.png` (open pony, toddler-girl, cap-boy, school-girl,
  dog, bunny, adult-male if present). Honest limits: smooth toy-like shapes, ball heads, tube limbs, mitten hands (one index and a thumb
  bone), no cloth folds, no fur. The build session CAN extend the builder for this film (new outfit parts, beard, hats, scarves, a better
  horse head and mane, harness, proportions, colours) and add materials/textures in the engine (felt, knit, wood, etc). Design a world and
  a style in which these characters look INTENDED and fashionable, not cheap. Say exactly what each character needs (shapes, colours).
- DO NOT USE: Hunyuan3D picture-to-3D (licence forbids public showing in EU/UK/Korea), see
  `docs/local-studio/COMMERCIAL-LICENSING-REGISTER.md`. No Meshy budget is approved (0 credits): everything is built locally.
- The older Meshy characters (Meadow Santa, Glow girl/boy/mommy) exist but the user asked for local creation; reusing one needs a strong reason.
- Never reuse earlier films' props or sceneries; this must look new.

## Engine facts
- Browser three.js. This film gets its own opt-in stage (`setting.jingle`): one engine module owns the set, the characters and one
  continuous performance as a function of song time; shots only choose cameras (the pattern that worked, see story.md "What worked").
- Free to build in code: sets, props, vehicles, particles (instanced), procedural textures, character poses from scratch each frame with
  two-bone IK for hands and feet, quadruped gait, morph-target lip-sync from word times.
- Render tier `look.hq` available (supersampling, MSAA, 4096 shadows, ambient occlusion, reflections, light shafts), RTX 5060 Ti 16 GB.
- Not available: cloth/fluid/fur simulation, global illumination, true volumetrics, motion capture.
- Delivery now: ONE low-quality preview v1 (max 960x540). Channel package and 4K only after the user approves.

## Quality gates the plan must respect (all measured before delivery)
Lip movement on singers only; faces to the lens on singing lines; every cast member of a scene visible (no head hidden); nobody appears
from nowhere or glides; nothing passes through anything; hands never in heads or bodies; no machine-like snaps; camera never inside or
behind geometry; red/blue ratio of frames 0.85-1.3; one clear action per shot timed to the word; each chorus visibly different.
