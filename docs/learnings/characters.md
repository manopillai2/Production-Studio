
## Ep 5 final (7 Dec 2026): shadow band across a toon face, silent words
- A dark band over Holly's nose was room shadow (lamps, beams) on the face. Proven by rendering once with receiveShadow off. Toon heads should not receive room shadows: actor.noShade9 (Oak9.js).
- A word the aligner gave no time (start null: 'cosy', 'robin') closed the mouth for that word AND the word before it: actor.fill9 fills the gap (wordMouth7). Check every new oak6-data for null word times.
- add() helpers that copy an actor from another shot also copy sing5:false: the singer went silent for a whole line. Never copy singing flags.
- Lip gate for scene-engine films: during loud audio the singer's mouth must not be shut (share of loud frames < 0.15 per line). Loudness correlation alone is misleading with word-driven mouths (tools/checks/check-lipsync-scene.js reports it for information).

## Ep 56 v2: "move the realism from 1 to 5 of 10" (user, 12 Dec 2026)
The user liked v1 and asked for grade 5 realism in surroundings, characters and living beings, still for kids.
- What gave the step up: MPFB people with photo skins, real eyes and five-finger rigs at near-real head size; CC0 Poly Haven photo textures and an HDR sky; instanced 3D grass, branching trees with leaf cards, reflective water; shell fur on the deer. Recipe: `projects/ep56-joy-to-the-world/v2/`, `client/src/engine/Joy2*.js`.
- Tight shell clothes over an anatomical child body showed chest contours in close shots. Fix: `plain_front` on every child's top, then `relax_front`, thickness at least 0.014.
- Short skirts weighted to the hips let the thigh through when a child knelt. Fix: front vertices follow the thighs from high up.
- With full finger bones the engine's grip adds to the baked curl and makes claws: relaxed hands get no extra grip.
- A baby lying in a crib: tuck the limbs inside a lathe wrap, cap on the head, roll the face about 35 degrees toward the lens, pale the skin; judge from a top-down still.

## Ep 55 v2 realism 5 (12 Dec 2026)
User on v1 (code-built cartoon cast): "So much cartoonated ... I want the grade number 5 ... we are migrating, we are transforming slowly"; direction, places and camera "perfect".
- Swap only the cast, opt-in per shot (`kings1Cast: 'real'`); the v1 film stays reproducible and the direction is untouched.
- MPFB people at head ratio about 0.165 (adults) keep the old heights and load on the same stage; smaller heads raise the eyes, so re-check tents and kneeling frames.
- Animals: one smooth skinned mesh per animal generated in three.js on the old pose groups keeps every walk, rope and hoof contact unchanged (`Kings2Beast.js`).
- Children at head ratio 0.25-0.28 on thin necks read as dolls in mid shots; thicken and shorten the neck and lower the ratio before the first draft.
- Sleeve cuff trims wider than the wrist read as rings at 640x360.

## Ep 55 v4: softer faces (12 Dec 2026)
User on v3: "Work on everyones face, kids shows are very matured suttle it down.. also other characters face suttle it down as these for kids".
- What read grown-up: narrow lidded eyes, long spiky lashes, strong brows, long nose and chin, drawn moustache strands, painted skin creases, half-lidded animals.
- Fix (opt-in `kings1Cast: 'soft'`, cast folder episode-55-cast-v3, `specs-soft/`, `SoftBeast`): eye scale 1.45, head ratio +8%, skin picture blurred 0.6 and faded to its mean, brows lighter, lashes removed, moustache removed, beard length halved, animals eyes 1.32x with bigger catchlights and open lids, head 1.08x.
- Do not push chin and nose as hard on children (chin-height-decr 0.6 gave a pinched muzzle; 0.1 is right), and do not shorten lash meshes by moving their vertices (they broke into lines across the face): remove them.

## Ep 55 v5: expressions (12 Dec 2026)
User on v4: "Also improve the expressions". A fixed smile with a few short joy windows reads as blank. Now (`Kings3Face.js`, opt-in `kings1Face: 'lively'`): a mood timeline from the lyrics (wonder, delight, tender, sad, happy) with a per-person scale and reaction delay, brow lifts on sung words, lowered lids for tenderness. Faces are small in wide shots: expressions mostly read in the closer ones.

## Ep 56 v4: younger faces (user: "suttle down the maturity in everyone face and improve the expression as these are for kids", 12 Dec 2026)
- What read as adult: dark arched brows, male skin maps on boys (beard shadow), long heavy lashes on boys, small eyes on a long chin.
- Fix (`projects/ep56-joy-to-the-world/v4/chars`): head-age-decr, round head, chin/nose targets down, eyes grown 1.17 (adults 1.08), larger iris, head scale x1.11, brows thinned to 55% and raised 6 mm, skin map blended 75% toward a blur, female skin maps for Kai and Ren.
- Full cheek targets made pouches beside a small mouth: kids 0.14. The short chin let teeth poke through the lip in open shapes: teeth scaled 0.84 and set back 5 mm.
- Cycles on the CPU renders a 14-face before/after sheet in about a minute without taking the graphics card.
- The movement checks also run on the CPU (`--use-angle=swiftshader`), about 9 minutes, when another session holds the card.

## Ep 55 v6: a step more cartoon (12 Dec 2026)
User on v5: "What is meant is less the maturity in reality, to make it slightly more cartoony.. but not extreme like v1". "Too mature" meant too realistic, not too old. Level about 3.5 of 10 (v1 = 1, v2 = 5). Opt-in `kings1Cast: 'toon'` (episode-55-cast-v4, `specs-toon/`, `ToonBeast`): head ratio 0.22-0.335, eyes warped larger with smaller irises (more white), smooth skin, smaller noses, animals with white big eyes and 1.22x heads. Cutting the nose by 0.85 gave snub muzzles: 0.45 adults, 0.15 children.

## Ep 55 v8: children's faces must not look scary (12 Dec 2026)
User on v7: "Kids faces looks scary". What did it: a realistic MPFB child face (painted skin, dark-rimmed staring eyes with white all round the iris, a small jutting mouth) on an oversized cartoon head. Fix: the two children only, on the code-built smooth face of v1 (`chars/build_cartoon.py`), heads and eyes smaller than v1 (`chars/make_kids_v5.py`, episode-55-cast-v5), opt-in `kings1Kids: 'cute'`; the expression track stops widening their eyes. Do not warp a realistic child face towards cartoon: between the two it turns uncanny.
User on the new children: "New faces looks great, also do the similar changes for all characters". All seven people and the baby now use the drawn face, adults with smaller heads (0.245-0.27) and eyes than v1. One face style for the whole cast.

## Ep 56 v6: hands (user, 2026-12-13)
- User pointed at 3:20: thin dark fingers, nails and crossed arms read as claws stuck in the dress. Fix: fingers short, round and close together, no nails or knuckle tint (`v6/chars/v2lib.py`).
- `Joy6Hands.js` measures each body at rest and keeps hand targets outside it; near the middle the hands turn forward and up, side by side. Check: `v6/check-hands.mjs` (share of film with a hand more than 2 cm inside clothes).
- The "folded" pose must not cross the arms over the chest of a short-armed child.

## Ep 55 carried back from ep 56 (13 Dec 2026)
- Ep 55's drawn cast uses the same hand builder ep 56 started from (`projects/ep55-we-three-kings/chars/v2lib.py`: long thin fingers, pale nails). Its delivered 4K shows it (king with the jar, 2:30). The film is approved and stays unchanged.
- For any new ep 55 version, or a new film copied from ep 55: take the hands from `ep56 v6/chars/v2lib.py` and `Joy6Hands.js` (soft short fingers, one skin tone, clear of clothes), then check the hands holding the gifts.
- What ep 55 v8 gave ep 56 and the user accepted: the drawn face on every character, colour from the surfaces under white light. Start a new nativity film from the ep 56 v6 cast and set, not from ep 55's.

## Ep 57 v1: coats (13 Dec 2026)
- A short coat on a seated character needs its own lap weights (front skirt about 0.5 on the thighs).
- The sleeve's rounded end can show as a knob past the cuff (ep 56 builder has the same geometry): trim_sleeves() in ep57 chars.
- Coats make kneeling knees push through: plan crouches (<= 0.2), not kneels.

## Ep 57 v2: costumes as real cloth, eight different faces (14 Dec 2026)
User on v1: Granny's costume "is not kind of a cloth", it has step-by-step ledges; wants very detailed, cherishable costumes and people who each look unique.
- What made the ledges: garments ray-cast onto a stack of other garments (`panel57`), a `Robe` radius with a kink, level trim bands, one-sine pleats and a level hem. Never project a garment onto a stack of garments: one loft per garment (clearance to the under-body only, PCHIP profile, smoothed, never-level hem), envelope for aprons and pockets. Ep 56 v6's builder has the same `Robe`.
- Cloth reads from painted colour and normal atlases at metre coordinates (knit, cord, felt, herringbone, seams, stitches, embroidery) plus sewn-on pockets and buttons. Recipe: `projects/ep57-we-wish-you-a-merry-christmas/chars/cloth57.py`, `outfit57.py`.
- A face layer that is flat (zero area) in its basis shape (closed-mouth teeth and tongue) shades as speckle when a morph opens it: give the basis a tiny height.
- Smile corners above about 0.15 head half-heights turn a narrow mouth into a tall U with strands to the nose.
- (Superseded by Ep 57 v3: differing lids, teeth and marks made the faces scary.) Faces differ only if head shape, eye lids, brows, nose, mouth, teeth and marks differ; check a grey bald sheet (`stills.py ... bald`) and `checks.py`.

## Ep 57 v3: unique faces must stay friendly (14 Dec 2026)
User on v2: "Perfect, but the faces looks scary. Change it". v1 faces were friendly (round open eyes, big iris, small closed smile).
- What made v2 scary: uniqueness through eye shape. Almond, tilted, flat-topped or lowered lids (`eyeTop/eyeBot/eyeTilt/eyeH` < 1) read as half-shut, sly or glaring; a smaller iris left white that flashed on side glances; a squint that lowered the upper lid; laughs drawn as closed lids with a squint added on top (two lid morphs add up to a thin black slit); a gap tooth read as a fang, a mole as a blemish; dimple crescents, laugh lines and teeth in open mouths.
- Fix (`chars/make.py` V3 block, `face57.py`, cast `episode-57-cast-v3`): every eye round and open (lid values 1, tilt 0), iris 1.08-1.12 of the white, no teeth, closed rest mouth, no mole, dimples or crinkles, freckles light and warm, head shapes 65% of v2's difference from round, no darkening round the eyes. Uniqueness kept by eye size, iris colour, brows, head and cheek shape, hair.
- A happy eye is the round top with the LOWER edge rising into an upward arc (`eyeSquint` in v3); never a lowered upper lid. A closed eye is one soft upward arc, and a blink scales the squint down instead of adding to it.
- Engine (`Xmas57Face.js` v3): no brow-down, eyeWide <= 0.45, gaze keys <= 0.6, no eyeDroop, laughs with open crescent eyes, singers' happy eyes never part-closed, smaller grin, laugh and "oh" mouths.
- Check: a sheet of every face in neutral, smile, laugh, wonder, blink and side glance beside the liked version (`chars/facesheet.py`, `v3/face-sheet.png`).

## Ep 61 draft-11 (17 Dec 2026)
- Pet detail without breaking shots (v2b-dogcat, `projects/ep61-away-in-a-manger-v2/chars/pets_v2b.py`): import the cast GLB (`bone_heuristic='BLENDER'`, round-trips rest TRS exactly), keep every mesh, morph and bone, and ADD skinned detail (fur tufts copying the nearest source vertex's weights, per-paw pad meshes named like the existing paws so the contact checks count them). Extra bones only as children colinear with their parent and with the parent's roll (EarL2 / Tail3): the parent keeps its rest, the child's turn axes mean the same, old poses stay valid.
- Fur tufts must skip the underside (normal z < -0.3) and the lower legs: the first build put tufts 2.5-5 mm under the lying / curled dog. Measure "lowest vertex of all meshes" old vs new in stand, sit, lie, curl before wiring.
- Blender stray objects (a 2 m Icosphere from a startup add-on) appear on import with `use_empty=True`; remove unparented meshes before export.
- Detailed baby (v2b-baby, `projects/ep61-away-in-a-manger-v2/chars/baby61.py` -> `storage/media/episode-61-cast/baby61.glb`): build a replacement model IN THE OLD CODE MODEL'S FRAME at unit size and scale the group, so every analytic outline (sdf, underside, grips, hay nest) keeps working; reparent the glb head under the old neck group and the glb hand under the old hand group so the old animation drives them unchanged. Keep the old path behind a flag (M61_BABY_OLD).
- Layered cloth sits up to 1.3 cm over the analytic lathe: measure "glb vertex sdf > 0" before trusting the old outline, then add the cloth's reach per (u, th) bin to the sdf. Keep wraps and hem bands off the underside where hands support the body (palm gap went 1.1 -> 2.3 cm while hems reached the bottom).
- Blender script pitfall: write every scale/offset in ONE coordinate convention (a three-to-blender helper for positions but raw scale tuples swapped the depth and up axes: irises poked through the closed lids). Render a close still after every build.

## Ep 61 baby and crib verdict (17 Dec 2026)
- The baby is a main character: a smooth swaddle tube with a small face is not enough at the hero close shot. Newborn proportions (head about a quarter), a bigger rounder body, layered cross-wrap flaps with rolled edges, a collar at the face, a gathered foot end, a visible hand, a woven texture with a colour border, and expressions timed to the lyrics.
- The crib the user wants for the stable: a hay-bale platform (stacked bales, twine, soft nest, cloth lining), no wood at all. Straw is flat soft strands lying along the surface, never spiky upright sticks, and not a smooth cream pillow.

## Ep 63 draft-3 feedback (18 Dec 2026): sheep look, hat stand, buttocks
- A black sheep must not be near-black: charcoal wool base (#34363F) with lighter tips (#5B6172) and silver, lighter brown-charcoal face, ears and muzzle, face colour never spilling onto the chest. Near-black wool with a normal map loses all form in white light and reads as "a blob, not a sheep". A sheep needs: cloud-like body much bigger than the head, thin dark legs visible under the wool, big floppy ears set low, short tail.
- Buttocks: "no part sticks out when he stands straight". Measure each lower garment's rear depth against the upper-back line in rest pose and cap it at the back line plus about 1 cm (ep 63: pinafore 11.9 cm vs back line 9.2 cm; overall seat similar; flattened rear vertices to 15-20% beyond the back line). A binary GLB can be reshaped by editing POSITION floats and accessor min/max, no Blender rebuild. A garment bulging behind the pelvis shows as "buttocks" standing and balloons in spine bends and crouches. Archive side and back stills of every kid (stills-body/).
- A hat stand must be a real object: a wooden hall stand with turned posts, cross feet, a carved beam, iron hooks with hats hanging by the crown; a white fence with bowls was rejected ("no hat stand in the world looks like that"). Prop height is scaled to the SMALLEST actor (toddler 0.90 m: beam 0.62 m; at 0.72 m it covered his mouth), and a stand facing the camera stays open under the beam.

## Ep 63 cute sheep (19 Dec 2026)
- User: "make the sheeps look good, cute and beautiful." A metaball union alone gives a smooth blob and a normal map alone reads as moon craters: build fluffy wool as ~340 curly tufts + Voronoi displacement along the vertex normals + a cavity-shading pass on vertex colours + a low-strength normal map (0.3). Cute face: head ~40% larger, fluffy forehead fringe, big dark iris and pupil with a large glint and a small second sparkle, lids only slightly open (a wide lid angle reads grumpy), rosy-pink round nose and inner ears, drooping rounded ears, thick short legs, pom-pom tail. Black sheep = warm charcoal-brown wool with silver-lavender tips, soft brown face (a near-black sheep reads as a blob). Wider skin-weight blend for sheep (4 bones, exponent 3) reduces shoulder wool tear. ~70k triangles per GLB: watch the 8-sheep scenes.
- Ep 63 v4 sheep: Voronoi clump displacement gives real curly wool depth; tight skin-weight falloff (~0.05) avoids shoulder smear; eyelid shells scaled on a bone work as blinks when there is no morph target; compress the trunk and keep the head big for cute sheep proportions; the nose is a small pink dot, never a pig disc.
- Ep 63 v5 bunny (Sheep63Bunny.js, chars/build_bunny63_j.py): a sitting rest pose gives a cute stable idle with no IK; do not rear a sitting rig back by rotating the hips (feet fan out); sink eyes ~0.75 of eye radius into the head or they look bug-eyed.

## Ep 66 (19 Dec 2026): merged small meshes swallow named chain parts
The builder merges small meshes that share a material; the sash tails were swallowed and lost their SashTail bones. Give every chain part (sash tail, veil, ear) its own material and check the chain bones in the exported GLB.

## Ep 65 v1 feedback, 20 Dec 2026

The user asked for new father, mother and baby for the cave scenes (seen many times, so they must hold close-ups); the rest of the cast is good. The baby must be very expressive (waves, blinks) and cute, and lie in a place that looks made for a baby. A character who is on screen often and close needs a higher bar than the walking cast.

## Ep 66 v3: a recast shows new seated faults (20 Dec 2026)

The new mother's gown hangs on hem bones that nothing drove: seated knees and shin covers showed through. Swing the front and side hem bones with the thigh pitch and hide the shin covers while seated. Check every new garment seated, not only standing.

## Ep 70 sample feedback (user, 22 Dec 2026)
Tags: assets, build.
- A pet whose legs are pale, thin fur strands reads as "no legs, puppy or mouse?" once grass covers the feet (ep 62 Biscuit, 0.22 m legs). Any pet that stands in grass needs its legs drawn (check for NaN bones, see movement.md "Ep 70: legless animal"), short grass (under 6 cm) where it stands and a smooth coat. Do NOT enlarge the legs to make them visible: +28% length and +30% thickness was rejected at once ("the pet leg is very big. That's very awkward"). A puppy keeps short, slim legs and small paws. Look at a front, side and back still before the first sample, also for reused pets.
- Red tartan on an adult reads as Christmas; keep it out of films set in spring. A shawl over a cardigan looks like a badly fitting sweater: one well fitted outer garment is better.

## Ep 70: moustache on a smiling mouth (22 Dec 2026)
- A cocoa or milk moustache drawn as an arc over the upper lip hides the smile and reads as a sad mouth, on four faces. Use two small dabs beside the mouth corners, or leave it out; always look at one close still first.
