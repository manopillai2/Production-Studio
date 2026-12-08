# Ep 45 Up on the Housetop, version 2 (user feedback on v1, 8 Dec 2026)

## The user's words (exact)
"as the same feedback as episode 44 version 1. I'm going to give this similar feedback here. I want you to work on the characters and the outer world. It is good. It is actually looking good. So retain this version, but I would want to see a different thing from you. A unique characters. Not all the characters should same. Not all the trees look same. Not all the houses should look same. Make it more natural. Make the walking more natural. And most of the characters are like jumping, not getting over on the bed. Things like that. I want you to definitely work on something creative. I mean, it is definitely creative, but I want you to redefine the props in the outer world, inner world, characters, and everything."
"Same feedback as episode 44 version 1" was: "I see all the characters are almost looks like the same, but only the dress colors and the hair changes. [...] I want you to work definitely on the characters, each other characters. [...] the one who is singing the song, maybe you can make him looks like Santa Claus [...] different version, different world, different characters. Each of them are unique. Make it more natural, not cartoonated."

## What this means
1. Keep v1 as it is (preview-v1 and its code stay). v2 is a clearly different film to look at: new characters, new outer world, new inner world, new props. What the user liked: it is creative and looks good.
2. Every character unique also as a black silhouette: age, height, build, face, skin, hair, clothing cut, way of moving. Santa is the only heard singer.
3. No two houses alike, no two trees alike (species, height, snow load); varied, believable props.
4. Natural, not cartoon: believable proportions and materials (wool, fur, wood, brick, snow, metal).
5. Natural movement. No hopping or popping from place to place. Walks have weight; getting into or out of bed, the sleigh or a chair is a real climb with hands and knees used, or is covered by an honest cut. Jumps only where the lyric says "out jumps", and then with a crouch and a landing.

## v1 (what to move away from)
"The Music-Box Rooftop": a toy music box on clouds, one open dollhouse, identical firs, look-alike neighbour houses, big-headed toy characters (Santa, girl Pip, two reindeer), a long copy-me play-along in one front garden. Plan: projects/ep45-up-on-the-housetop/PLAN.md.

## Song
storage/media/songs/Up on the Housetop.mp3, 170 s, untouched. One male voice sings 8.18-62.46 s; instrumental 62.5-81; near silence 81-83; second instrumental play-through 83-170 (no voice). Line times: music/timing.json. Beat 0.738 + n*0.8127 s. The wordless 108 s must carry a story with new places and actions, not one repeated dance.

## What the studio can really do
- Our browser three.js engine: PBR, HDRI light, soft shadows, AO, bloom, depth of field. No path tracing, no cloth or hair simulation. All performance is posed by code as a pure function of song time (two-bone IK, face shapes).
- People: MPFB / MakeHuman in Blender (CC0): any age, build, height, face, ethnicity; full skeleton with fingers; 52 face shapes + visemes. We add our own beard, hair, garments, fur trim, hats, boots (see projects/ep44-jingle-bells/v2/chars/build_cast.py, read only). Budget: at most 4 people.
- Animals: nothing ready; reindeer must be built by us (v1 has a toy-like one). Say how much depends on them and give a fallback framing.
- CC0 textures, HDRIs and props (Poly Haven, ambientCG) may be downloaded. No paid generation, no Meshy, no Hunyuan.
- Avoid: cloth deformation, heavy-contact hugs, fast running in close view, characters lying down under covers.

## Fixed rules
Near-white light, no orange cast (warmth only on small things). Faces readable close up. Nobody appears from nowhere, nothing passes through anything. Children are never alone on the roof or at an edge. One action per shot. Read docs/learnings/INDEX.md "Always true". Ep 44 v2 (another session, Jingle Bells, also Santa and natural people) must not look like this film: choose a distinctly different place and visual idea.
