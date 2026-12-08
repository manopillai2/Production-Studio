# Ep 44 Jingle Bells, version 2: a NEW film (user, 8 Dec 2026)

## The user's words
"I see all the characters are almost looks like the same, but only the dress colors and the hair changes. [...] I want you to work definitely on the characters, each other characters. [...] maybe the one who is singing the song, maybe you can make him looks like Santa Claus, something like that. And also, I would definitely want to see the different version. Something, obviously retain the version 1 [...] but still, I would want to see a different version, different world, different characters. Each of them are unique. Make it more natural, not cartoonated."

## Required
1. A different world, different story idea, different cast from version 1. Version 1 ("The Christmas Table Ride": a miniature table-top world, Mr. Jingle, three look-alike children, a pony) is the thing to move away from.
2. The lead singer is clearly Santa Claus (male voice in the song). Children sing the chorus with him.
3. EVERY character unique at a glance, also as a black silhouette: age, height, build, face shape, skin, hair, clothing cut, way of moving. Colour and hair alone do not count.
4. NATURAL, not cartoon: real human proportions, believable materials (wool, velvet, fur, wood, snow, metal), real-world light behaviour. Not a toy or miniature world.
5. Song untouched: `storage/media/songs/Jingle Bells.mp3`, 147.6 s. Word times: `client/src/engine/jingle-data.json` and `projects/ep44-jingle-bells/music/`.
6. Near-white light in the whole film (permanent rule): no orange cast, warmth only on small things. Night may be blue-white but faces stay readable.
7. Audience: young children and their families on YouTube. Creative, distinctive, stylish: the song is very popular, so the direction is judged hard.

## What the studio can really do (do not plan beyond this)
- Renderer: our browser three.js engine: PBR materials, HDRI environment light, soft shadows, ambient occlusion, bloom, depth of field. No path tracing, no cloth or hair simulation.
- People: MPFB / MakeHuman in Blender (CC0, publishable). Strong: any age, sex, build, height, face shape, ethnicity; full skeleton with fingers; 52 face shapes plus visemes. Weak as installed: 10 hair styles, modern clothes only, flat skin, no beard. We can build our own: beard and hair geometry, garments shaped from the body surface with real fabric textures, fur trim, hats, boots, shawls.
- Evidence of today's raw quality: `docs/local-studio/evidence/acceptance-adult-male.jpg` and `acceptance-toddler-girl.jpg`.
- Free CC0 textures, HDRIs and props (Poly Haven, ambientCG) may be downloaded. No paid generation (no Meshy), no Hunyuan.
- Animals: nothing ready. A horse must be built by us or found as CC0 and checked; say how much of the film depends on it and give a fallback framing.
- Budget of characters: at most 5 people plus 1 horse. Fewer and better is preferred.
- Performance is a pure function of song time (one continuous stage; shots only choose cameras): walks, sits, reins, bells, snow, lip-sync, gaze, expressions are posed by code with two-bone IK. Avoid actions that need cloth deformation, hugs with heavy body contact, running at speed in close view, or characters lying down.

## Kids-first and craft rules that still apply
Read `docs/learnings/INDEX.md` "Always true". One action per shot; singers face the lens on their lines; only the heard singer's mouth sings; nobody appears from nowhere; nothing passes through anything; adults move like people, not machines; varied choruses.
