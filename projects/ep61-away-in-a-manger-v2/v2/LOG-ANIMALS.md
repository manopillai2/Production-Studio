# Ep 61 v2 stream ANIMALS: log (17 Dec 2026)

User item 6 (animals) and the animal parts of item 3 (paws/hooves in the ground, animal-set contact, floating). Files changed:
`client/src/engine/Manger61Pets.js` (posePet, PetPath rewritten; new breathCycles, breathWave, sched, petLook, poseBeast, cudChew,
nestFloor; doves unchanged), `client/src/engine/Manger61.js` (marked `v2-animals`: import line, the ANIMAL / KITTEN / LAMB_SINK tables
after COW_LOW, the lamb's path hook + `s.lambFloor` + `s.animalFloor` in create(), the bodies of poseLamb / poseCow / poseDog /
poseKitten + new animalLook). Backups: `*.bak-2026-12-17-v2-animals` next to both files; `docs/learnings/movement.md.bak-2026-12-17-v2-animals`.
Measurement: `v2/animals/animals-check.mjs` (whole film, 24 fps, real stage, set-mesh height field for basket / nest / stall).
`before.json` = v1 code, `after.json` = this pass; `gate-before.txt` / `gate-after.txt` = check.mjs --gate replica on the four animals.
Lead's tool: `node tools/checks/v1-validation.mjs 61 --only animals` (numbers in the last table). Nothing is rendered: every visual
claim below is PREDICTED from geometry until the lead's 12 fps strips are watched.

| id | time (m:ss) | animal | what was wrong (v1) | cause | fix | before | after | unresolved |
|---|---|---|---|---|---|---|---|---|
| AN-01 | 0:00-0:13, 0:16-0:57, 1:20-2:30 | Biscuit | paws hover while sitting | fold angles, no foot contact | IK plant of every weight-bearing paw on the support, paw level; sit pitches about the shoulders (chest over the front paws, rump down) | sole up to +3.5 cm, 11.6 % of supported frames within 1 cm | max +2.4 cm (one 0.3 s walk start, 0:58), 99.9 % within 1 cm | rump contact while sitting not measured separately |
| AN-02 | 2:30-3:54, 3:59-4:49 | Biscuit | folded legs 7-9 cm in the ground lying | root lowered 9 cm with v1 fold angles | sphinx lie: forepaws ahead, hind paws beside the hips, by IK on the ground | closest part -8.6 cm (paws), -5.1 cm in my metric | -1.0 to +2.0 cm (median -1.0) | |
| AN-03 | 0:57-1:20 | Biscuit | paws slide on turns / posture changes, heading snaps at walk starts and corners | paws planted in the body frame; heading = segment direction | world-anchored stance paws (gait = metres + 0.12 m/rad turned), rate-limited heading (1.6 rad/s, tau 0.22 s), walk fades in by diagonal pairs with a settling step | slides up to 16 cm (planted runs), heading jump 30-60 deg in 1 frame | 3 of 130 stances > 1 cm, max 2.7 cm (walk start) | |
| AN-04 | 0:57-1:20 | Biscuit | walk paws hover up to 3.7 cm | straight rest legs could not reach +-6.7 cm fore / aft | 2 cm walking dip | 83 % within 1 cm | 99.9 % | |
| AN-05 | 0:56.6 | Biscuit | jumps from sitting to standing in one frame | `t < 56.6 ? sit : 0` | sit eased out 55.8-56.9 | head 620 deg/s | < 215 deg/s | |
| AN-06 | 2:30.4, 0:13.6 | Biscuit | head snaps | look switched off by booleans (`!sniff`, `hd < 0.5`) | continuous look weight; sniff and get-up eased 0.75-1.6 s | 963 deg/s | max 213-228 deg/s (validation 228; dog limit 250) | |
| AN-07 | 0:13.6, 4:04 | Biscuit | tail flutters 30-50 Hz for a moment | `sin(t * (2 + wag*8))` chirp | relaxed 1.15 Hz / happy 2.6 Hz oscillators cross-faded | chirp | none (by construction) | |
| AN-08 | whole film | all four | breathing invisible or wrong rate | dog/kitten: chest pitch 0.012 rad; beasts: Kings1 whole-body bob 5 mm at fixed rates | rate keys integrated (no phase jumps), ribcage widening (Chest / body lateral scale, children counter-scaled), small rise; beast bob removed with hips kept | dog flank 0 mm, back 0.5 mm, 23.9/min; kitten 0 / 0.5 mm, 19.6/min; lamb flank 0, body bob 10.4 mm, 28.7/min; cow flank 0, bob 10.8 mm, 16.2/min | dog 2.3 mm, 22/min (16 asleep); kitten 2.4 mm, 21.7/min; lamb 5.8 mm, 28.2/min; cow 10.8 mm (0.68 m body), 28.9/min | p2p measured at the flank band; visibility at 640x360 small (predicted 1-2 px in close shots) |
| AN-09 | 0:00-3:07 | lamb | hooves 5.2 cm and belly 4.6 cm inside the nest's straw pad | stage passed ground() (0.014) not the pad (0.06) | nestFloor() (pad top 0.06 m, r 0.40) as the lamb's floor | hooves -5.2 cm, 35 % within 1 cm | 0 cm, 100 % within 1 cm (max 0.8) | the manifest's blanket "lamb vs set 4 cm" contact may no longer be needed: lead to decide |
| AN-10 | 3:06-3:10 | lamb | body pivots ~59 deg in one frame at the walk start; hooves slide | PetPath heading snap; Kings1 plants in the body frame | rate-limited heading + Kings1's own path(d) option given on this instance (Manger58Beast untouched) | slide 16 cm | max 0.2 cm, 0 stances > 1 cm | |
| AN-11 | 0:00-3:05, 3:30-4:49 | lamb | resting "crouch" leaves the belly above the straw | Kings1 crouch only 7.5 cm | body's own floor point 3 cm lower while resting (legs fold more, hooves on the real floor) | belly band +1.8 cm (on the floor at LT) | median +0.8 cm, max +1.8 (LT) | |
| AN-12 | 3:13.6 | lamb | head 409 deg/s as the sniff dip hands back to the look | headDip switched from a number to null | dip blended into Manger58Beast's own look dip; look directions from the body | 409-685 deg/s | 111 deg/s (validation; sheep limit 180) | |
| AN-13 | 0:00-4:49 | Pepper | floats 3 cm over the hay / 4.4 cm in it; forepaws 3.5 cm in the wicker wall | root height tuned by eye; curled kitten 45 cm wide in a 39.8 cm basket | root 0.16 m above the floor (measured), forepaw tuck +0.6 rad, lying reach 5 cm | gap -10.9 / lowest belly +3.3 cm; wall +3.7 cm | gap -0.9 cm asleep; wall -1.1 cm (clear); awake it rises 3.5 cm onto its folded legs: paws -1.8 cm, gate replica 1.7 cm (rear pads in the hay, 1:53.4 and 1:57.0, 0.1-0.2 s) | soft hay, under the 2 cm gate |
| AN-14 | 0:00-4:49 | Pepper | head turned 137 deg from its body (validation) | curl turned spine + neck + head 1.6 rad | curl yaw split 0.5 / 0.38 / 0.3 / 0.25 rad | 137 deg | no head-rotation finding (cat limit 100) | |
| AN-15 | 1:53-1:56 | Pepper | waking head turn 165 deg/s | 0.7 s wake ease | 1.3 s wake, slow blink, kneading 1:55-1:56 | 165 deg/s | 64 deg/s | |
| AN-16 | whole film | lamb, cow | ears flick every 4.05 s, cow tail every 6.5 s, lamb tail every 7.9 s exactly | Kings1 / Manger58 clockwork | Kings1 term removed, seeded irregular flicks per ear, irregular swish / wiggle | periodic | irregular (gaps 3-14 s) | |
| AN-17 | whole film | cow | cud chew 46/min up-down; head yaw only -20..+7 deg; no reaction to people | | grind mostly sideways at 60/min, 4-6 s pauses each 42-62 s; lifts head and looks at Joseph 1:12.9 / 1:32.6, Ama 1:37.4 / 2:41.3, Pip 2:33.0 | yaw -20..7, speed max 51 | yaw -29..+23, max 63 deg/s; she turns her head aside as Ama passes (2:47.4-2:51.6) | |
| AN-18 | 0:29.7-0:34 | all | no reaction when Mary lays the baby | | lamb and cow look at the baby, dog turns toward the stable, ear flicks (dog, kitten, lamb, cow) | none | keys in ANIMAL tables | |
| AN-19 | whole film | dog, kitten, lamb | static stretches | | idle glances (seeded 7-20 s), lying dog's head lifts (16-34 s), kitten's sleep re-tuck, tail-tip flicks, lamb nibbling (0:40, 1:10, 2:08, 2:45; nose reaches the straw, min 0 cm) and dozing 2:20-2:31 | | reactions/min (validation): dog 10.1, kitten 37, lamb 13.9, cow 10.2 | |
| AN-20 | whole film | sync | idles in step | | | head-yaw-speed correlations all \|r\| <= 0.05 | all \|r\| <= 0.05 | |

## Validation tool (`node tools/checks/v1-validation.mjs 61 --only animals`), before (lead's run) and after
| | before (lead's message / first run) | after |
|---|---|---|
| status | FAIL: 1 high, 9 medium, 7 low | FAIL: 1 high, 3 medium, 3 low (1 medium is the baby's doll-still row, not mine) |
| lamb paw-floating 0:00-3:06 (high) | 5-8 cm | 8 cm: **floor-model mismatch, not a defect** (see below) |
| kitten head vs body | 137 deg | no finding |
| Pepper rear feet in the set (-2.4, 0.1, -4.6) | 4.1 cm | 0 (belowFloorCm all 0) |
| Biscuit head speed | 426 / 347 / 267 deg/s (3 medium) | max 227 deg/s, no finding |
| head speed max (validation) | | dog 227, kitten 122, cow 63, lamb 111 deg/s |
| Biscuit paw-floating 1:10-1:12 | 3-3.4 cm (2 medium) | no finding |
| cow breath rate | 23-25.7 /min (2 low) | 27-30 /min, no finding |
| lamb breath rate 34.3 / 15.5 | 2 low | 1 low-irregular remains (sampler reads body y, which carries the lying-down drop) |
| Pepper breath 7.3 /min 3:00-3:20 | medium | gone (21.8-22.2 /min) |

The remaining lamb rows (paw-floating 0:00-3:06 high, walk-support 3:06-3:07 medium) come from the sampler measuring the lamb's hooves
against `ground()` (0.014 m) while the lamb stands on the nest's straw pad (0.06 m): measured directly, the hooves are at 0.060 on the pad
(probe, 0:42 / 0:50: contact 0.060, hoof mesh min 0.060, pad 0.060). The stage now exposes `S.animalFloor.lamb` (and `.kitten`) for the
sampler: the VALIDATION stream should use it (not edited by me). The 3:08.9-3:09.9 FL 2.8 cm row is a stepping swing during the lamb's
in-place turn to face Teo (legit, the hoof is in the air), long because the turn is slow.

## New issues found (not named by the user)
AN-03 heading snaps; AN-05 one-frame sit-to-stand; AN-06 / AN-12 head snaps from boolean switches; AN-07 tail chirp; AN-10 lamb pivot;
AN-13 kitten does not fit its basket (paws in the wicker); AN-16 clockwork ears / tails; front elbows bent the wrong way in v1's walk IK.

## Still unresolved / not verified
- Nothing is watched: strips at 0:13-0:17 (dog sniff, stands, sits), 0:56-1:22 (dog gets up, walks, turns, sits at the gate), 2:29-2:32
  (dog lies down), 3:53-3:59 (dog sits up for the star and lies back), 1:52-1:57 (kitten wakes, yawns, kneads, slow blink),
  3:05-3:14 (lamb gets up, walks, turns, sniffs the toy), 0:40 / 1:10 (lamb nibbles), the cow at 1:12-1:16 and 2:41.
- Leg folding of the lying dog and the sitting dog's rump contact are IK-driven and only measured as closest approach, not looked at.
- Gate replica (`v2/animals/gate-after.txt`, 4 fps whole film, then 24 fps windows after the last fixes): Ama head / cow 2:49.25 (1.6-2.3 cm)
  now 0 (cow turns aside); Pepper vs basket 3.4 cm -> 1.7 cm (rear pads in the hay, 0.1-0.2 s). The real gate's hidden Pepper torso / m_bib
  2.1 cm at 1:56.7 is a Pepper vs Mary-cloth row the replica does not see: needs the lead's real gate run.
- Breath-irregular (low) rows for Pepper 1:40-2:00 and the lamb 3:00-3:29: the windows contain waking / getting up / walking; the
  sampler reads breathing from body height, which those moves dominate. Steady breathing measured at the flank (21.7 and 28.2/min).
- No dog "shake" and no kitten grooming (would need new paw-to-mouth IK; not added).
- I briefly broke Manger61.js (a missing line break, `sitGarden is not defined`) for about 10 minutes around my round-3 edit; fixed and
  verified (stage loads and poses). Any other stream's run in that window failed for that reason, not for theirs.
