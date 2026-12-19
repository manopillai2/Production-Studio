# Ep 63 cast (Baa Baa Black Sheep, "Six Little Hats")

All GLBs in `storage/media/episode-63-cast/` (served at `/media/episode-63-cast/<id>.glb`; `.blend` and `.info.json` beside the people). Sources are never overwritten (ep 57/60/61/62 casts untouched). 0 Meshy credits, own geometry, no third-party assets.
Code in `projects/ep63-baa-baa-black-sheep/chars/`: `make63.py` (specs, from the ep 60 specs; face and body numbers unchanged), `run.sh` (people), `build_cartoon.py` + `cloth57.py` + `v2lib.py` + ... (copies of the ep 62 builder), `outfit63.py` (the ep 60 outfits copied, then `gen63.py` generated `outfit_teo63 / outfit_ama63 / outfit_nico63 / outfit_granny63` from them; ep 57 `hat57` for the hats), `beasts63.py` (ep 62 `beasts62.py` metaball technique: sheep, bunny, teddy), `props63.py` (hats, rail, blanket), `measure63.py`, `rigcheck63.py`, `lineup63.py`, `stills60.py` (stills). One Blender at a time (the whole cast builds in about 3 minutes).
Rebuild: `python make63.py; bash run.sh; blender -b --python beasts63.py -- <cast dir> berry flock bunny teddy; blender -b --python props63.py -- <cast dir>`.

## Files
| id | file | what | source |
|---|---|---|---|
| Teo (bare curls) | teo63.glb | oatmeal knit jumper (rib cuffs, darker rib neck), teal cord dungaree shorts with knee patches, bib pocket with a small black-sheep motif, white canvas shoes with teal rim and laces | ep 60 Teo face/body, outfit rebuilt |
| Teo (red hat on) | teo63_hat.glb | same, plus the red bobble hat built in (node `m_hat`, `m_hatbrim`, `m_pompom`, rigid to `Head`); curls above the hat line removed, fringe stays under the brim | same spec + `hat: red` |
| Granny | granny63.glb | lavender cable cardigan (approved ep 57/60), sage linen skirt, cream blouse, cream apron with cross-stitched black sheep, lavender glasses, lavender felt slippers, silver bun with pins. **Skirt and apron are weighted fully to the thighs** (she is seated the whole film): a 84-degree sit still shows no knee through the cloth | ep 60 Granny, restyled |
| Ama | ama63.glb | coral-pink pinafore dress, white puff-sleeve tee yoke and sleeves, mint knee socks, white sandals, mint hair bows on the braids | ep 60 Ama face/body, restyled |
| Ama (blue hat on) | ama63_hat.glb | same, blue bobble hat built in, braids hang out | spec + `hat: blue` |
| Nico | nico63.glb | lilac tee (rib crew neck), navy shorts, white sneakers, round blue glasses, freckles | ep 60 Nico, restyled |
| Nico (blue hat on) | nico63_hat.glb | same, blue hat built in (glasses stay clear: hat line above the brows) | spec + `hat: blue` |
| Berry (black sheep) | sheep63.glb | young ewe, charcoal wool about #26272D with cool silver tips, short-fleeced charcoal face, big round eyes with catchlights, sideways ears, no horns, `Jaw` bone | `beasts63.py berry` (ep 61/62 lamb-ewe technique, 300 wool tufts) |
| White flock | sheep63_white.glb | same geometry family, white wool, smaller (x0.93), for the far hill (cut-first item) | `beasts63.py flock` |
| Clover (bunny) | bunny63.glb | grey-brown agouti fur, cream belly and muzzle, white cotton tail, pink-lined long ears, `Jaw`, `EarL/EarL2`, `EarR/EarR2` | `beasts63.py bunny` (new) |
| Teddy | teddy63.glb | oatmeal-caramel plush, cream muzzle, button eyes with glint, dark nose, cornflower patch on the left foot pad, head/arm/leg bones | `beasts63.py teddy` (new) |
| Hats | hat63_red.glb, hat63_blue.glb, hat63_yellow.glb | child fit: knitted ribbed crown, rolled brim, bumpy pom-pom. Brim diameter 0.46 m. blue x2 and yellow x3 = instances | `props63.py` |
| Hat variants | hat63_yellow_teddy.glb (0.18 m), hat63_yellow_sheep.glb (0.21 m, **two ear holes** at the sides), hat63_yellow_bunny.glb (0.16 m, loose, with a hang loop at the back rim) | | `props63.py` |
| Hat rail | hatrail63.glb | white wood, two posts 0.60 high, top bar y 0.55, five pegs on the north face (empties `peg_B1 .. peg_Y3`) | `props63.py` |
| Blanket | blanket63.glb | 1.2 x 1.0 m, thickness 2 cm, charcoal knit with cornflower band and buttercup thread, 3-bone hinged flap (`Root, Fold1, Fold2, Fold3`) | `props63.py` |

## Measured (rest pose, metres, y up, feet on y 0; `measured.json`, `measure63.py`, from the GLBs)
People (crown of the head = height; arm = shoulder to wrist; eye = centre of the eye-white mesh; shoulder = `LeftArm` joint):

| id | height | head ratio | head h | arm | shoulder y | shoulder span | eye y | hips y | knee y | ankle y | wrist y (arms down) | with hat |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| teo63 / teo63_hat | 0.90 | 0.40 | 0.360 | 0.244 | 0.495 | 0.189 | 0.698 | 0.212 | 0.114 | 0.041 | 0.302 | 1.010 (pom top) |
| ama63 / ama63_hat | 1.15 | 0.35 | 0.402 | 0.362 | 0.690 | 0.181 | 0.927 | 0.270 | 0.146 | 0.052 | 0.405 | 1.260 |
| nico63 / nico63_hat | 1.08 | 0.36 | 0.389 | 0.331 | 0.637 | 0.191 | 0.868 | 0.254 | 0.137 | 0.049 | 0.377 | 1.195 |
| granny63 | 1.45 | 0.27 | 0.391 | 0.463 | 0.986 | 0.293 | 1.234 | 0.449 | 0.243 | 0.065 | 0.621 | (bun pins about 1.56) |

Hats worn (bounding boxes): Teo 0.45 wide, brim 0.731, crown 0.928, pom top 1.010; Ama 0.40 wide, brim 0.923 to 1.187 (crown), pom 1.260; Nico 0.47 wide, brim 0.878, crown 1.115, pom 1.195. Triangles per person 52-65 k (Granny 80.7 k).
Engine loading specs: `['teo63', 0.90, 0.40, 1.14]`, `['teo63_hat', 0.90, 0.40, 1.14]`, `['ama63', 1.15, 0.35, 0.90]`, `['nico63', 1.08, 0.36, 0.96]`, `['granny63', 1.45, 0.27, 1.10]` (`a.k = 1; a.headHalf = h * hr * 0.53; a.belly = 0.1 * h * build * 0.82`, metalness 0, `measureBody(a)`). Face layers `receiveShadow = false` (FACE-03).
People bones (26, rig of ep 60, **no Jaw bone: speech = `jawOpen` and viseme morphs**): `Hips, LeftUpLeg, LeftLeg, LeftFoot, LeftToeBase, RightUpLeg.., Spine, Spine1, Spine2, LeftShoulder, LeftArm, LeftForeArm, LeftHand, LeftHandIndex1, LeftHandThumb1, Neck, Head, RightShoulder..`. 40 face shape keys (ARKit and visemes; `jawOpen`, `eyeBlinkLeft/Right`, `mouthSmile*`, `mouthLaugh`, `viseme_*`). Berry's "baa" jaw is her `Jaw` bone; nobody else mouths.

Animals (height = max y of the mesh incl. ears; `back_top` = top of the wool/back at the chest; joints `*_y` rest pose):

| id | height | length (nose to tail tip) | width | eye y | head top | back top at chest | head joint | hips | chest | shoulder joint | tris | jaw |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| sheep63 (Berry) | 0.617 | 0.787 (-0.445..0.342) | 0.212 | 0.540 | 0.589 | 0.577 | 0.507 | 0.389 | 0.401 | 0.330 | 38.8 k | `Jaw` |
| sheep63_white | 0.580 | 0.727 | 0.194 | 0.503 | 0.543 | 0.533 | 0.473 | 0.363 | 0.374 | 0.308 | 38.3 k | `Jaw` |
| bunny63 (Clover) | 0.233 (ear tips) | 0.404 (-0.185..0.219) | 0.072 | 0.132 | 0.151 | 0.150 | 0.120 | 0.090 | 0.079 | 0.075 | 20.9 k | `Jaw` |
| teddy63 | 0.319 (ear tops; head top 0.300) | 0.275 (seated, legs out) | 0.134 | button eyes y 0.246 | 0.300 | - | 0.216 | 0.055 | - | - | 28.8 k | none (plush) |

Plan check: Berry 0.58 at the back / 0.62 with head (plan 0.56 at the shoulder, 0.85 long: ok, 0.79 nose to tail), Clover 0.23 (plan 0.25 sitting, 0.40 long: ok), Teddy 0.32 (plan 0.32: ok).
Quadruped bones (same names and parents as cow61/lamb61/ewe62): `Root, Hips, Spine, Chest, Neck, Head, Jaw, EarL, EarR, Tail1, Tail2`, legs `FrontUp/FrontLo/FrontCan/FrontHoof` + `L|R` and `RearThigh/RearShin/RearCan/RearHoof` + `L|R`. Bunny: one `Tail1`, ears `EarL/EarL2` and `EarR/EarR2` (tip bones for the flop), hind feet long (the rear `RearHoof` bone is the flat hind foot). Shape keys on the animals: `blinkL`, `blinkR`, `breathe` (teddy: `breathe`). Eyes are drawn (white, iris, pupil, glint, lid cap) inside the body mesh. Teddy bones: `Root, Hips, Spine, Neck, Head, EarL, EarR, ArmUpL, ArmLoL, ArmUpR, ArmLoR, LegUpL, LegLoL, LegUpR, LegLoR, Tail1`.
Feet exactly on y 0 at rest (Teddy sits: seat and foot pads on y 0).

Props: hat63_red/blue/yellow brim diameter 0.464 (outer radius 0.232), height with pom 0.301, origin = centre of the brim opening, up = +y, crown height 0.21. hat63_yellow_teddy brim 0.18, height 0.109. hat63_yellow_sheep brim 0.21, height 0.147, ear holes at +-x. hat63_yellow_bunny brim 0.16, height 0.109, loop at the back (+z in glTF... the loop is at local +y of the prop-space back rim, i.e. the side away from the face). hatrail63: 1.56 m between the post outsides, 0.60 high, 0.34 deep (feet), top bar y 0.52..0.58, pegs 0.12 long, tips at y 0.52 and 0.135 in front of the rail centre line, x offsets from the rail centre -0.60, -0.32, +0.08, +0.36, +0.64 (= world -2.0, -1.72, -1.32, -1.04, -0.76 with the rail centred on x -1.4). blanket63: 1.2 x 1.0 x 0.02, Root at the near edge, 3 hinge bones about x.

## Fit and grip numbers for PERFORMANCE (guesses from stills; untested in the Lab)
- **Teddy grips** (prop space, glTF y up, +z the front): chest hug (0, 0.15, 0.07); armpit carry L/R (+-0.07, 0.16, 0.0); paw ends `ArmLoL/R` tails (+-0.101, 0.097, 0.069). Hat seat: brim centre (0, 0.245, 0.0), no tilt.
- **Berry hat** (`hat63_yellow_sheep`): brim centre (0, 0.55, +0.21) in Berry's space, pitched back 8 degrees (front up), ears through the holes; stills `gate_hats_fit.png`. **Clover hat** (`hat63_yellow_bunny`): brim centre (0, 0.155, +0.12), pitch back 12 degrees; the hat is bigger than her head (loose), she drags it by the loop or the brim (mouth `Jaw` + `Head` bone).
- **Granny** has the full sit still (`granny63-sit.png`); the engine places the chair seat; her hands hold the needles (no needle prop is built here: Props/PERFORMANCE).
- Blanket states are produced by bending `Fold1..3` (lap fold, spread, laid over Teo): nothing is posed in the GLB.

## Close-up quality gate (CAST-05), stills in `chars/stills/`
- People (standing reference pictures for the user, CAST-03): `gate_people_front.png` (Teo, Teo hat, Ama, Ama hat, Nico, Nico hat, Granny beside Bea of ep 60, the best existing adult), `gate_granny_vs_bea_close.png`, `gate_kids_close.png` (hat-on), `gate_kids_bare_close.png`, and per person `<id>-{face,body,side,back}.png`, `-hand`, `-crouch` (Teo, Ama, Nico), `granny63-sit.png`.
- Animals: `gate_sheep_close.png` (lamb61, ewe62, Berry, white flock), `gate_sheep_teo.png`, `gate_small_animals.png` (Teo, Berry, Clover, Teddy, lamb61 true scale), `gate_bunny_teddy_close.png`, `<id>_{34,side,face}.png` for sheep63, bunny63, teddy63; `gate_hats_fit.png` (hats on Teddy, Berry, Clover), `gate_props.png` (hats, blanket, rail, Teo for scale), `gate_hat_on_teo.png`.
- Verdict (my judgment, the user reviews the pictures): people pass: same drawn face and soft hands as the ep 60 cast, one continuous garment each, hats sit on the hair with the fringe under the brim. Berry reads as a black sheep against grass, the same quality as ewe62 (which the ep 62 note called weaker than cow61 in a tight close-up: the head is blunt and the eyelids look sleepy). Clover and Teddy read well at medium range; Clover's lids make her look sleepy-stern in the tightest face still. If the close-up fails the user's eye, the fallback is more code work on the heads, **not Meshy** (none was called).
- Rig sanity (`rigcheck.json`): every rigged GLB 0 unweighted vertices; rotating each bone 30 degrees moves vertices for every bone (no dead bone, `Jaw` and ear tips included); shape keys as listed.

## Rig rows (CAST-05)
`rig-rows.json` has one row per rigged GLB (12: teo63, teo63_hat, ama63, ama63_hat, nico63, nico63_hat, granny63, sheep63, sheep63_white, bunny63, teddy63, blanket63) with path, bones, jaw, shape keys, height. Like ep 57-62 the engine loads these by path; if it loads by asset id the lead adds the `assets` rows (category rig / clip) from that file before the first draft (`registry/` is not mine, I did not touch it or the server). Static props (hats, hat rail) need no rig.

## What the engine must do
- Load by path with `Actor.load`-style loaders; people as the specs above; animals: one skinned mesh each, PERFORMANCE adds paw IK on the shared ground function, breathing via `breathe`, blinks via `blinkL/R`, ears and tail on irregular schedules.
- Hats: the three children's hats are built in (swap the whole GLB only between shots, never inside a shot; SCENE-01). Loose hats (`hat63_*`) are for the hat on Granny's basket (red), the rail (blue x2, yellow x3), carried hats, Teddy, Berry, Clover.
- Face layers `receiveShadow = false` (FACE-03). Granny's `Jaw` is a morph (`jawOpen`); she is silent anyway.

## Open items and risks (say so, do not hide)
1. **Hat size on the rail**: the plan writes "hats dia 0.16" and a 1.5 m rail with pegs 0.28 m apart, but a hat that fits Teo is 0.46 m wide (his head is 0.36 m high and wide, cartoon proportion). Five 0.46 m hats do not hang 0.28 m apart. Options for the lead/SET: (a) hang the rail hats at scale 0.55 (0.25 m) and scale them up to 1.0 only while Teo carries them to the children (a visible pop, hide behind his chest), (b) widen the rail to 2.6 m with pegs 0.5 apart, or (c) hang the rail hats at 0.25 m and let the children's worn hats be the built-in ones (an object swap at the "put on" moment, 91.5-94 s, behind the hands). I built the fit-size hat as the single truth; no rail-size copy exists yet.
2. Teo's black-sheep motif is on the bib pocket, not on the jumper chest (the dungaree bib covers the chest); at 0.9 m it reads as a small dark sheep shape.
3. The red hat has no separate ear flaps (the brim rolls down the sides); "pat the ear flaps" is a pat on the hat sides.
4. Hands are the soft cartoon hands (the `hand` stills look closed, as in ep 61/62); no new finger chains.
5. Nobody has a jaw bone except animals; the Granny silent rule means no speech issue.
6. Every new movement is **untested in the Lab; v1 is its first review**.
