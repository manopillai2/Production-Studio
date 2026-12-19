# LOG-b-pets: ep 61 draft-11, stream PETS-HOLD (17 Dec 2026)

User (draft-10): "the kids are holding the pets ... they are not even touching the pet, it's like flying".

## Inventory of every hand-on-animal / pet moment (draft-11 timeline, V2B_OUT = true)
| id | when | who | what | state |
|---|---|---|---|---|
| P1 | 0:12.6-0:14.6 | Teo | picks up the toy lamb from the well step (two hands) | fixed (grip) |
| P2 | 0:14.6-0:32.8 | Teo | carries the toy in two hands | fixed |
| P3 | 0:32.8-0:33.9 | Teo | hands the toy to his left hand (to point at the star) | fixed |
| P4 | 0:33.9-0:37.6 | Teo | carries it in his LEFT hand, side grip | fixed (gap), clipping risk, see N2 |
| P5 | 0:37.6-0:38.7 | Teo | right hand comes back to it | the incoming hand reaching (not a float) |
| P6 | 0:38.7-3:16.6 | Teo | carries it in two hands | fixed |
| P7 | 3:16.6-3:19.3 | Teo | puts it on the west shelf, lets go | fixed (shelf height), let-go reach still flagged |
| P8 | 3:36.2-3:39.6 | Teo | strokes the lying lamb's crown (left hand) | fixed (surface snap) |
| P9 | 4:12.1-4:13.9 | Ama | strokes the cow's nose | OFF this draft: v2b-direction sends Ama to the yard (V2B_OUT); the snap applies if it is restored |
| - | - | anyone | holds / carries the kitten or the dog | none in the film (checked TOUCH, STORY, OUTING, gift tracks); no carried pose needed |

## Changes (all flagged, backups *.bak-2026-12-17-v2b-pets)
| id | file | change | flag (false = draft-10) |
|---|---|---|---|
| C1 | Manger61Props.js gripOf + toy | palm anchor placed `palmAbs` = 1.0 cm off the toy's wool (was 0.4 cm + handR x 0.8, or x 1.4 in one hand = 3.7-6.6 cm); fingers tipped 0.3 round its flank (`fingersIn`), so the wrist is cocked back off it | `PETS_FLAGS.toyGrip` |
| C2 | Manger61Hands.js | `surfaceSnap(root, p, up)`: a ray onto the posed animal's own meshes (skinned meshes posed, the cached bounds cleared); `strokeTarget(..., { snap })` puts every stroke point on the hit surface and blends the palm normal 60 % to the surface normal | - |
| C3 | Manger61.js petTarget, PET (v2b-pets) | the strokes use the snap; gap 1.0 cm; cow return-stroke lift 0.8 cm (was 3) | `PET_SNAP` |
| C4 | Manger61.js SHELF.toy (v2b-pets) | the toy rests at y 0.502 (was 0.53) | - |

Attachment points are defined by ray onto whatever mesh the beast group holds, so they survive the ANIMALS-MODEL mesh swap (the stroke paths still start from B.headPoint / B.nosePoint, which the new beasts must keep providing).
Animal reactions under the hand were already keyed by v2-story / v2-animals (lamb looks at Teo 212.8-219.7, ear flicks 216.7 / 218.5, breath; cow flick 252.8): unchanged.

## Measurements: before (draft-10 code, same tree, flag off) / after
Probe: projects/ep61-away-in-a-manger-v2/v2/measure/pets-probe.mjs (node, the validator's adapter; 12 fps). Palm gap = palm anchor to the nearest posed vertex of the object minus the validator's palm half thickness (0.012 x h / 1.6); negative = in.
| window | before max / median | after max / median | frames within +-1 cm after |
|---|---|---|---|
| P2 toy two hands 14.6-32.8 | 3.75 / 3.75 cm | 0.71 / 0.44 cm | 100 % |
| P4 toy one hand 33.9-37.6 | 7.14 / 6.65 cm | 1.45 / 1.45 cm (min -0.24) | 24 % (rest 1.0-1.45) |
| P6 toy two hands 38.7-196.5 | 3.81 / 3.75 cm | 1.00 / 0.44 cm | 100 % |
| P7 toy place 196.5-199.5 | 7.14 / 5.71 cm | 1.45 / 0.57 cm | 75 % |
| P8 lamb crown 216.65-219.6 | 5.24 / 3.04 cm (min 1.94) | 1.68 / 0.73 cm (min 0.31) | 71 % |
| P9 cow nose (target only, touch off) | 3.14-7.72 cm palm (draft-10) | target anchor 1.0-2.1 cm from the nearest sampled fur vertex (predicted) | - |

Validator (tools/checks/v1-validation.mjs 61 --only attachment,contact, partial ranges 12-40/50 and 190-222):
- toy grip-gap: before critical 7.1 cm (33.8-37.6) + high 4.0 / 3.9 / 4.1 cm; after worst 1.2 cm (34.29), no grip-gap finding.
- toy slip in the one-hand hold: 8.1 -> 2.8 cm; lag: 0 frames everywhere, lagCorr 0.86 -> 0.94 (one hand), 0.96 -> 0.97, 0.99 (two hands): the toy follows the hands with no lag or float.
- toy floating-object after the place (3 cm above the shelf, 3:18-4:48): gone.
- contact-hover 0:13.2-0:14.1 (16.2 cm) -> 0:13.2-0:13.7 (15.4 cm): the hand still REACHING to the toy before the pick (the declared window starts 0.7 s before it); 0:32.8 (6.5 cm) and 0:37.6 (5.1 cm) findings gone. 3:18.5-3:19.3: 3.8 -> 4.2 cm, the hand LEAVING after the set-down.
- The validator does not declare 'pet' touches (adapters/manger61.mjs declaredTouchKinds has no pet), so P8/P9 are measured only by the probe.

## New issues / risks (not fixed)
| id | when | what | note |
|---|---|---|---|
| N1 | whole carry | with the palms on the wool, Teo's hand / finger skin is ~1.0-1.6 cm inside the toy's main wool ellipsoid in most frames (before 0-1.4) and 2.2-3.1 cm in short blips: 32.4-32.8 (swap), 36.0-36.2 (one hand), 102.0-103.4, 190.0, 196.8 | probe skin-depth (ellipsoid, ignores the wool tufts). The clipping gate (check-clipping, lead only) must re-measure; if it flags these, lower `fingersIn` to 0 or raise `palmAbs` to 0.012 (swept: little change 0.008-0.012 / 0-0.6) |
| N2 | 0:33.9-0:37.6 | one hand on the flank of a 12 cm toy is not a real supporting grip (it would fall); the real one is palm under its belly, held against the tummy | not done (time); a candidate for the next round |
| N3 | 3:10-3:42 | the LOAF rests 4.2 cm above its shelf (attachment floating-object) | not a pet; SHELF.loaf y, lead to assign |
| N4 | 0:12-0:29 | Mary: nearest forearm/palm 12.4 cm from the baby's head while carried | BABY stream |

## Genuine intended contacts for the lead (clipping-contacts.json NOT edited)
- teo Left+Right palm / fingers on manger61_toy wool: 13.9-196.6 (and 196.6-198.0 the left palm while setting it down): soft wool pressed up to ~1.5 cm.
- teo Left palm on the lamb's crown (Manger58Beast lamb): 216.2-219.6.
- ama Right palm on the cow's nose bridge: 252.1-253.9, only if V2B_OUT is turned off.

## Files
client/src/engine/Manger61Props.js, Manger61Hands.js, Manger61.js (v2b-pets marks); Manger61Pets.js not changed (no carried animal exists). Backups: client/src/engine/*.bak-2026-12-17-v2b-pets, docs/learnings/movement.md.bak-2026-12-17-v2b-pets. Probe: v2/measure/pets-probe.mjs (`PETS_OFF=1` = before; `TOY_P=palmAbs,fingersIn` sweep).
What to watch in the strips: Teo's hands on the toy 0:15-0:40 and 3:10-3:20 (palms on the wool, no gap, fingers not sunk); his left hand on the lamb's crown 3:36-3:40 (the palm stays on the fur through each stroke).
