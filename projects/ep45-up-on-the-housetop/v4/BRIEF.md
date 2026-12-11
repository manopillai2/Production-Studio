# Up on the Housetop version 4 (user feedback on version 3, 8 Dec 2026)
Base = version 3 "Storybook Hill" (`../v3/PLAN.md`, `../v3/direction.mjs`, `client/src/engine/Toy45*.js`, `setting.toy`). v1, v2, v3 stay untouched.

## The user's words
`USER-FEEDBACK.txt` (this film): next version; apply the latest Jingle Bells feedback, "almost all" applies; FOCUS ON THE INDOOR: more Christmas vibe; reduce the tension on every face; "introduce some more".

`../../ep44-jingle-bells/v4/USER-FEEDBACK.txt` (Jingle Bells, verbatim): "This version is way better for the babies to enjoy, but I would also introduce few more characters, like few more kids or pets, and the outdoor ground is actually very much empty. But you can introduce some props, like some pond, some well... review it and actually get it way more corrected. And the faces of all the characters looks matured... slightly reduce that tension on the face, and you can maybe bring some joiners. And Santa can be a fatter... a fatty guy... the woman who is trying to get into the cart, check her walking, which is not normal... everybody who is getting onboarded to the cart, they are like flying. They are not actually onboarding. Have some steps on the cart, and let it be a very natural moment... introduce few more colors, like pink trees. Maybe introduce some fall season vibe in the outdoor. And... the dancing that they do feels kind of robotic. Correct that as well."

## The points for THIS film
1. Indoor much more Christmas (the main focus): this is where the user wants the effort.
2. Every face relaxed, younger, happy.
3. A few more characters: kids and/or pets (they join in).
4. Santa fatter, round and jolly.
5. Outdoor ground less empty: props (pond, well, etc.).
6. More colour outdoors: pink trees, an autumn touch WITH the snow.
7. Walking natural; climbing into the sleigh by real steps, one foot at a time, hands holding.
8. No robotic movement.

## Build lead's review of version 3 (frames and numbers)
- Indoor: large bare cream walls and wide plank floor; table and bench plain; tree small in frame; hearth black and cold; furniture reads as blocks.
- Faces: MPFB adults look old and stern (narrow eyes, long nose, tight mouth); children better. Wide-lid and inner-brow weights held all the time can read as tension.
- Santa: normal waist in a straight coat.
- Boarding (117.35-120.4 s): root interpolated along arcs from ground to board to floor to seat: no real foot placement. Jump-out (32-33.75 s) and chimney also root arcs.
- Idle/gesture: linear blends to hand targets, claps and waves on pure sines.
- Several wide shots with small figures (house outside, goodbye, gate).

## What can be done (plan inside this)
- Copy Toy45*.js into new files (opt-in `setting.toy4`). One continuous stage, pose = function of song time; two-bone IK arms and legs, planted-foot walking, face shape weights, gaze.
- People: our Blender builders. MPFB CC0 (`../v3/chars/build_cast.py`: eye enlargement, head-bone scale in engine; garments can have a belly) OR our own cartoon builder `../characters/build_cartoon.py` (fully our geometry: toddlers, adults, animals incl. bunny, puppy, kitten; round faces, big eyes, face and mouth shape keys, same bone names). Say which characters use which; the cartoon builder gives younger relaxed faces for new children and pets, and could replace others if the mix reads as one world.
- Props and set: our own procedural three.js geometry. No paid generation (Meshy 0), no downloads, no Hunyuan.
- Song unchanged (170 s, voice 8.18-62.46 s, only Santa sings). Indoor acts: 25.4-27.46, 40.6-70, 152-165. Near-white light always: Christmas warmth through colour and small lights, never an orange cast.
- One continuous build session: prefer a few strong changes done well over many thin ones.
