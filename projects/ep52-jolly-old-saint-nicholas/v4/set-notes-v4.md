# Ep 52 v4 set notes: the bedroom wing (client/src/engine/Nick9House.js `buildBedrooms`, hooked into Nick9Set.js)

Axes: x east, y up, z south; the wing group and all numbers are world coordinates (no transform). Marks for the kids' choreographer: `v4/beds.json` (kept in step with `BEDS` in Nick9House.js).

## What and where
Every child now has an own bedroom with a real bed. Susy's room is unchanged (x -4.5..-2.45, z -3.0..0.6). Three NEW bedrooms sit in a wing NORTH of the house (x -4.6..3.08, z -7.35..-3.28), reached by ONE entry door and an east-west corridor.

| thing | coordinates | notes |
|---|---|---|
| ENTRY door | living-room north wall, x -2.36..-1.50 (0.86 wide, centre -1.93), z -3.0..-3.33, height 1.95 | frames on both faces, red runner rug, lintel to the ceiling. Wall pieces, limewash skin and sage panelling of the living-room north wall were cut in Nick9Set.js (exact-string edits). |
| corridor | x -4.48..2.96, z -3.33..-4.43 (1.10 wide, centre line z -3.88), ceiling 2.45 | cream walls with sage panelling, runner rug, family photo wall (moved from the living room, x -2.0..-1.3), 3 wall lamps, coat hooks, garlands over the doors |
| Johnny (west) | room x -4.48..-2.08, z -4.55..-6.95 (2.40 x 2.40), door x -3.2..-2.3 (centre -2.75, 0.9 wide) | sky-blue + blue panelling + red stripe. Racing-car bed, wardrobe, toy chest (moved from the living room), toy cars, race-track rug, poster, pennants, skates on a hook board, football, trophy shelf, west window (z -6.4..-5.6) |
| Nelly (middle) | x -1.96..0.44, same z, door x -0.7..0.2 (centre -0.25) | lavender + patchwork quilt bed with headboard, bedside table with green reading lamp, tall bookshelf (east wall), wicker basket with Snowdrop the cat, flower rug, star map, north window (x -1.2..-0.4) |
| Posy (east) | x 0.56..2.96, same z, door x 0.85..1.75 (centre 1.3) | butter-yellow, low white cot-bed with a rail on the head half of the west side, star mobile, night light, toy shelf, soft toys, blocks, rocking horse (moved from the living room), star rug, north window (x 1.1..1.9), east window (z -6.3..-5.5) |
| roof | lean-to, top surface y 3.05 at z -3.4 falling to 2.75 at z -7.35, snow, fascia, icicles; end walls filled to the roof | tucked under the main back eave (3.1) |
| lights | 4 PointLights, warm near-white #fff4e8: corridor 0.55, rooms 0.8 each, dim to 20 % in the morning (`bedrooms.update(ss)` is called from the Set update) | real lights in the scene now 17 |
| numbers | 85 meshes, about 33 k triangles | static props merged by material; textured rugs/posters/quilts and window glass are separate planes |

## Beds (also in beds.json; `BEDS` export of Nick9House.js and `set.layout4.beds`)
`bedYaw` = rotation.y of a group whose local -z points at the pillow end (headDir = [-sin yaw, -cos yaw]).
| child | mattress top | bed centre | pillow | head dir | climb in from (sideMark) | open side floor |
|---|---|---|---|---|---|---|
| Posy | 0.36 (cot 0.8 x 1.55, frame to 0.22, rail 0.65, head 0.85) | (2.45,-5.85) | (2.45,0.40,-6.40) | north (0,-1) | (1.6,-5.45): the rail leaves a gap z -5.9..-5.07 | west, 0.75 m free |
| Nelly | 0.50 (0.8 x 1.9, frame to 0.34, headboard 1.0) | (-1.53,-5.93) | (-1.53,0.55,-6.55) | north | (-0.7,-5.7) | east, 1.25 m |
| Johnny | 0.50 (car bed 0.9 x 1.9, sides to 0.55, hood to 0.58 at the foot, spoiler 1.0) | (-3.98,-5.90) | (-3.98,0.55,-6.55) | north | (-3.08,-5.7) | east, 0.90 m |
| Susy | 0.61 (unchanged: bed (-3.9,-1.4) 0.8 x 1.9, head south) | (-3.9,-1.4) | (-3.9,0.62,-0.68) | south (0,+1) | (-3.05,-1.4) | east, 1.95 m |
Beds are `use: 'lie'` thin slabs ('bed.<name>.mattress') on a solid frame ('bed.<name>.frame'); the body must be on the slab, the climb is over the open side edge.

## Routes (beds.json `route`, from the free floor at (0.9,-0.8))
(0.9,-0.8) -> (-0.9,-1.3) -> (-1.93,-2.3) -> (-1.93,-3.1) -> corridor (-1.93,-3.88) -> along z -3.88 to the door x -> door mark z -4.49 -> insideMark z -4.95 -> sideMark. Measured against OBSTACLES (0.05 m steps): minimum clearance 0.43 m for the three new routes (the entry door, 0.86 wide) and 0.42 m for Susy; door marks 0.45; sideMarks 0.50..0.58 from the nearest other solid. The old armchair (0.75,-1.95) and the basket (-0.3,-2.5) block the middle of the north wall, which is why the entry is at x -1.93.

## API (new keys)
`set.bedrooms` = `{ group, lights, marks, beds, rooms, triangles, update(ss) }`; `set.layout4` = `{ entry (= bedrooms.marks: entryDoor (-1.93,0,-3.0), entryLiving, corridorEntry, johnnyDoor, nellyDoor, posyDoor), beds, rooms, wing }`. Exports of Nick9House.js: `BEDS, BED_ROOMS, BED_OBSTACLES, BW, buildBedrooms`. All v3 exports and keys are unchanged.

## OBSTACLES (v3 147 -> 176 now, other helpers also changed yard entries)
Mine: +37 entries (`BED_OBSTACLES`: 3 north-wall/entry, 5 shell walls, 4 corridor-wall pieces, 3 headers, furniture) and `wall.north` (9 m) is replaced by `wall.north.w` (x -4.5..-2.36) + `wall.north.e` (x -1.5..4.5) + `header.north.entry` (y 1.95..2.6). Names/shape follow v3 (box or cyl, y0, y1, yaw, use). Walls are 2.6 high, door gaps are real gaps.

## Things that moved (not marks)
- Rocking horse (-1.85,-2.45) -> Posy's room (1.45,-6.6); toy chest (-1.05,-2.83) -> Johnny's room (-3.0,-6.75); family photo wall (north wall x -2.2..-1.48) -> the corridor; the pale shelf with plates on the north wall and its plates moved 0.14 m east (x -0.76) to clear the entry door. All obstacle entries moved with them.
- Yard: blossom tree 3 (-0.6,-7.0) -> (-0.6,-8.4) (obstacle, mesh and its fallen leaves); the dark spruce treeline behind the house (x -6.5..4.6) moved 2.4 m north (crowns were growing through the new walls); `indoors()` snow hiding now also covers the wing.
- NOT moved: every mark, hearth, tree, armchair, basket, kitchen, hall, porch, front door, extension, lane. `woods.north` (z -7.5..-10.1) is now conservative (the centre trunks are at -10..-12.3).

## Honest flaws
- The corridor is 1.10 wide: a child plus Santa cannot pass; keep Santa out or let him wait at the entry.
- The wing roof is a gentle lean-to under snow; from the north it reads as a flat white slab (fine at night, no pitch).
- Window views are mostly spruce crowns and the blossom tree (close behind the wall), no distant scenery.
- Posy's rail is a simple bar rail, the cot bed has no drop-side mechanism; the quilts are flat textured planes (no folds).
- No door leaves (open doorways); the entry has no leaf either.
- Only 4 new real lights, shadows on the point lights are off.
