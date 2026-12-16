# Ep 58 creatures: baby, lamb, cow

Files: `client/src/engine/Manger58Baby.js`, `client/src/engine/Manger58Beast.js` (imports `Kings2Beast.js` for the field/skin/eye/leg-IK code; Kings files untouched). Everything is code-built, no assets, no `rig` rows needed.

## Manger58Baby
`new Manger58Baby()`; add `.group` (origin = centre of the swaddle underside; x along the body, head at -x, feet +x; y up; face looks up, rolled about 57 deg toward +z).
- Size 0.52 m crown to feet (bbox x -0.35..0.19 with hair and ears), swaddle 0.38 m x 0.176 m, head radius 0.066 m, laid at y 0.
- `set({ eyes 0..1 open, smile 0..1, yawn 0..1, handOut 0..1, grip 0..1, headTurn -1..1, breathe t(s) })` (any subset; pure in the numbers). Breathing 0.3 Hz, scale 1.000-1.012.
- Objects (world position by `getWorldPosition`): `gripBack` (under shoulders, local -0.105,0,0), `gripBottom` (under bottom, +0.115,0,0), `fingerPoint` (palm of the tiny hand, finger enters from above), `headTop` (crown, halo anchor), `headCenter`. Hand: handOut 0 = inside the linen (hidden), 1 = resting about 1 cm above the linen on the +z side, fingers toward the head; grip curls four fingers and the thumb.
- Look: cream linen (canvas weave texture), diagonal folded edge with hem line, neck collar; drawn face as CAST-08 (smooth skin, round cheeks, big-iris round eyes with two catchlights, closed sleeping arcs, tiny smile arc, round yawn mouth with tongue, button nose, soft dark-brown hair cap and a curl). Needs `document` (canvas) at construction.
- Manger placement: head centre world (-0.30,0.74,-6.3) -> origin at x -0.045 (head centre is local x -0.255), y 0.70 hay top, z -6.3.

## Manger58Beast (lamb and cow)
`const a = await Manger58Beast.create('lamb' | 'cow')`; add `a.group` (leave at the origin; position comes from state). `a.beast` is the Kings-style Beast (legs, lids, ears). First build of each kind about 2.5 s (lamb) / 0.8 s (cow) of surface-net meshing, then cached.
- `setState({ x, z, y | ground(x,z), heading (rad, 0 = +z, pi/2 = +x), speed (m/s), walk (m walked; give it when scrubbing, else integrated from speed), look (Vector3) + lookWeight, headYaw/headDip (override), lift 0..1, low 0..1, chew 0..1, eyes 0..1 (1 open), flickAt (s), rest 0..1 })`, then `pose(t)`. Helpers `low(k)`, `look(target, w)`.
- Outputs after `pose`: `headPoint`, `nosePoint` (world Vector3), `bounds` `{radius, halfLength, halfWidth}` from the group origin (lamb 0.40/0.26/0.14, cow 1.30/1.15/0.40).
- Gait: 4-beat lateral walk (BL, FL, BR, FR), hooves planted to walked distance; lamb stride 0.20 m (0.39 m/s), cow stride 0.72 m (0.22 m/s). Measured over a straight walk: max hoof slip 1 mm per frame, lowest sole y 0.000, leg over-reach 2 mm (lamb) / 8 mm (cow).
- Lamb: 0.48 m at the shoulder, ivory fleece curls, cream-pink face and rounded leaf ears, dark cloven hooves, toon round eyes. `rest` 1 lowers the body 7.5 cm with the legs folded (reads as lying/crouching; judge it from the shot camera, otherwise stand with `headDip` 0.5).
- Cow: about 1.15 m at the withers, trunk 1.4 m, nose to rump about 2.1 m (contract 1.85 m is the body without the head). Polled, brown hide with cream blaze face, belly, socks, patches and tail tip; pink muzzle; soft ears; toon eyes. `lift` raises the head (0.3 rad), `low` opens the jaw (0.17 rad, about 4 cm), extends the neck 7 cm, lifts the head 0.18 rad and shows three white breath puffs from the nose; `chew` 1.3 s cycle; `eyes` 0 shows the closed arc; tail swish every 6.5 s automatically.

## Checked (rendered with a scratch headless-Chrome page, images read)
Baby: asleep, eyes open + smile, yawn, half-open, hand in / out / gripping, head turned, from top, south and close; face reads sweet, five digits on the hand, no hand-into-linen sink (about 1 cm gap). Lamb: front, 3/4, walk phases, rest, asleep, look up, head low. Cow: front, 3/4, side, walk phases, rest, low, chew, eyes closed, look.
Fixes made on the way: lid rim read sad -> upper lid opened wider; cow snout too long -> shorter muzzle; ear hollows speckled -> solid ears; wool grey patches -> less tint and shade; cow over-reach -> stride 0.72.

## Uncertain
- Not run inside the studio or lit by ep 58's set lights; stills used a near-white hemisphere + sun. Lamb chest shows a soft grey cast shadow from its own head in strong side light.
- The lamb `rest` fold is acceptable at 3/4 but unmeasured against the real straw nest (LB, rim 0.12 m); the stage should keep the lamb's body clear of the rim.
- Cow trunk (1.4 m) plus head gives about 2.1 m, longer than the 1.85 m in the plan; stall C1/C2 clearance should use `bounds`.
- Baby head hair cap sits slightly forward of the poll in a close top view; not checked against Mary's hands (grip points only).
