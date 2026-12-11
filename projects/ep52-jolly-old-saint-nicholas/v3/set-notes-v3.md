# Ep 52 v3 set notes: client/src/engine/Nick8Set.js + Nick8House.js (the house extension)

`import { buildNick8, OBSTACLES, TOP, ... } from './Nick8Set.js'` (all v1/v2 exports and return keys unchanged, see v2/set-notes-v2.md) and `import { LAY, EXT_OBSTACLES, EXT, XE } from './Nick8House.js'` (pure data, no scene needed). Axes: x east, y up, z south; room/house/ext groups have NO transform, every number is a world coordinate. Nothing the kids/Santa code references was moved: marks, hearth, tree (3.55,-0.30), nest (1.0,0.7), kitchen, bedroom, hall, porch, door, Rose Cottage, the lane, the armchair (0.75,-1.95) yaw -20 deg.

## What changed
- The living room grew **4.1 m to the east**. Room is now x -2.4..8.40 (10.8 m), z -3.0..3.07. Inner east wall x 8.40 (was 4.30), outer wall x 8.60, east gable/round window at x 8.7, roof, ridge, snow, bargeboards, eave strings and icicles continue to x 8.98. Chimney unchanged.
- **The old east wall is gone except a pier** (x 4.30..4.62, z -3.0..-1.2, 2.4 m high, dressed on both faces; the old picture and wreath moved onto its west face). Opening z -1.2..3.07 (4.27 m) with a header beam (underside y 2.23). The tree (3.55,-0.30) now stands in the opening. The old divider bookcase (4.17,2.35) is kept as a low (1.05 m) room divider.
- OBSTACLES: `wall.east` removed, replaced by `wall.east.pier` and the new `wall.east.ext`, `wall.north.ext`, `wall.south.ext`, `header.east` (2.23..2.43) and 31 furniture/outdoor entries (36 new entries, 147 in all; v2 had 112). `use: 'sit'` only on sofa, armchair.small, pouf, pianoStool, beanbag; `'climb'` on the new rocking horse.
- Moved for the footprint: woodshed (6.2,1.5) -> (12.0,3.4); big spruce (7.4,-1.6) -> (11.4,-2.2); hill pine (10.2,-4.8) -> (11.0,-4.8); the hill mound (11.5,-3.5) -> (13.6,-3.5), narrowed (it poked into the new room). Snowmen (4.4,6.4) and (-4.6,7.6), our snowman (6.7,4.9), pumpkins and the apple tree are untouched and clear of the new wall (z 3.29).
- New windows (all with trim, snow sill, shutters, inner sill board and tie-back curtains): east wall z -1.4..-0.6 and -0.1..0.7 (sill 0.95, top 1.90); south wall x 4.55..5.45 and 6.20..7.10 (sill 0.72, top 1.77). Night view outside the east windows: two lit garden lamps (9.4,-1.2) (9.4,1.3) and two potted shrubs with lights (9.2,-2.3) (9.2,2.4).
- Extra light: `lights.east` (PointLight near-white #fff4e8, 0.9, distance 6.5 at (6.9,1.95,0.4), dims in the morning). Real lights now 13. `indoors()` (snow hiding) covers x to 8.9.
- Wall clock between the east windows: `set.ext.clock.userData.setTime(h,m)`; `update` already feeds it `clockTime(t)` (same time as the cuckoo clock).

## Return value, new keys
`ext` (`group, light, clock, measured, marks, triangles, update`), `layout3` (= `ext.marks` + `measured` + `eastWallX 8.4, roomX [-2.4,8.4], roomZ [-3.0,3.07]`). Static props are merged by material (ext: 89 meshes, 64 k triangles incl. shell).

### layout3 marks (Vector3, world)
| mark | value | meaning |
|---|---|---|
| `sofaSeats` | (7.85,0.44,-0.75), (7.85,0.44,0.05) | the two seat cushions; `sofaSeatCentre` (7.85,0.44,-0.35); `sofaFacing` -PI/2 (faces WEST, back on the east wall) |
| `sofaApproach` | (7.1,0,-1.2) | free floor beside the sofa end, gap between pouf and table |
| `armchairSeat` | (6.7,0.43,1.15), facing PI (north) | small mustard armchair |
| `poufSeat` | (7.25,0.38,-1.75) | |
| `beanbagSeat` | (6.65,0.4,2.58) | reading nook, back to the south wall |
| `pianoSeat` | (7.4,0.47,2.3), facing PI/2 (east, toward the piano) | stool |
| `coffeeTableTop` | (6.6,0.40,-0.35) | cookie plate at (6.62,0.40,-0.17) |
| `toyCorner`, `toyRug` | (5.2,0,1.75) rug r 0.8, top 0.016 | |
| `horseSeat` | (5.0,0.52,1.75), faces east | rocking horse |
| `toyBox` | (5.8,0,2.55) | stand here to open it (lid ajar) |
| `villageTable` | (5.16,0.72,-2.78) | Christmas village on top |
| `stove` | (6.51,0,-2.4) | stand in front of the little red stove |
| `bookcaseFront` | (7.93,0,-2.5) | |
| `smallTree` | (8.0,0,-2.15) | second tree 1.62 m with presents at (7.45,0,-2.33) |
| `floorLamp` | (8.1,0,1.1) | |
| `openingCentre` (4.4,0,0.9), `eastDoorway` (4.4,0,1.9) | where the two rooms join |

## Furniture (measured from the built meshes; world x, y, z extents)
| prop | footprint (centre, size) | height | notes |
|---|---|---|---|
| sofa (red, cream piping, 4 pillows, knitted blanket) | (7.95,-0.35), 0.90 x 2.00 (blanket hangs to z 0.69) | seat top 0.44, arm rolls 0.66, back 0.92, back cushions 0.80 | seat width 1.58 (two cushions), arms 0.20 wide, seat depth about 0.52 from back cushion to front edge, front edge x 7.50, 4 legs 0.09 |
| coffee table | (6.60,-0.35), 0.55 x 1.00 | top 0.40, lower shelf 0.14 | plate with 6 cookies, 2 mugs, candle, sprig (to 0.51) |
| small armchair (mustard) | (6.70,1.15), 0.78 x 0.74, faces N | seat 0.43, arms 0.57, back 0.90 | |
| pouf | (7.25,-1.75) r 0.26 | 0.38 | |
| rug (flat) | (6.95,-0.35) 2.8 x 2.4, top 0.011 | | not an obstacle |
| bookcase.tall | (7.93,-2.91), 0.90 x 0.30 | 1.8 (nutcracker to 2.15) | 4 filled shelves, globe, boat, plant, bell |
| red stove + pipe | (6.51,-2.78), 0.60 x 0.55 | 0.78, pipe to 1.30 then into the wall | |
| mantel shelf | (6.51,-2.93), 1.5 x 0.26 | board at 1.40, mirror to 2.25 | obstacle y 1.28..1.85 (head height risk) |
| village side table | (5.16,-2.78), 1.0 x 0.5 | top 0.72, village to 1.04 | 5 houses, church, trees, pond |
| lantern shelf | (5.16,-2.95), 1.0 x 0.18 | 1.40..1.85 | 3 lanterns |
| upright piano (blue) | (8.12,2.30), 0.60 x 1.46, faces W | 1.20 (stand/lid 1.4) | keys at 0.74 |
| piano stool | (7.40,2.30) r 0.21 | 0.46 | |
| beanbag + book + pillow | (6.65,2.58) r 0.40 | 0.52 (pillow 0.70) | paper star lantern hangs at (6.65,1.95,2.48) |
| toy box (lid ajar) | (5.80,2.85), 0.70 x 0.40 | 0.34 (lid to 0.59) | |
| rocking horse (dapple grey) | (5.03,1.75), 0.30 x 1.0, faces E | 0.96 | on two rockers |
| toy blocks / train / teddy / ball | (5.6,1.08) / (5.3,2.35) / (4.67,2.32) / (6.0,2.05) | 0.26 / 0.20 / 0.34 / 0.15 | on or beside the play rug (round, r 0.8) |
| floor lamp | (8.1,1.1) r 0.2 | 1.57 | |
| small tree | (8.0,-2.15) r 0.34 | 1.62 | baubles, lights, star |
| small presents | (7.45,-2.33) 0.36 x 0.38 | 0.28 | |
Wall dressing (not obstacles, under 0.12 m deep): pictures (pier east face z -2.5 / -1.7; east wall z 2.0 / 2.6 above the piano; south wall x 7.75), wreaths (east wall (8.37,1.55,-2.1), south wall (5.83,1.55,3.04), plus the old ones), curtains (rods at y 2.0, panels to 1.0 on the east wall and to 0.62 on the south wall, they hang 0.04-0.16 m off the wall), frieze, garland swags on three beams, bulb strings.

## Free walk area (0.25 m cells, x 2.0..8.6 columns, z -3.0..3.0 rows; # solid, s seat, + within 0.2 m of a solid, . free)
```
x:     2   3   4   5   6   7   8
-3.00 #####+++.+#################
-2.75 #####+##++#####++###++++++#
-2.50 #####+#+.+#+++++.+++++#+++#
-2.25 ++++++...+#+.........+#####
-2.00 .........+#+........+s+####
-1.75 .........+#+........sss+++#
-1.50 .........+#+........+s++++#
-1.25 .....+++.+#+..........ssss#
-1.00 ....+###+++......++++.ssss#
-0.75 ...+#####+.......+##+.ssss#
-0.50 ...+######+......+##+.ssss#
-0.25 ...+######+......+##+.ssss#
 0.00 ...+######+......+##+.ssss#
 0.25 +..+#####+.......++++.ssss#
 0.50 +...++#+++............ssss#
```
(first 15 rows only, the south half is toy corner / armchair / piano / nook and is crowded on purpose). Main walk corridors in the extension: (a) west-east at z -2.25..-1.0 from the tree area (x 4.5) to the pouf (x 7.0), (b) z 0.5..0.8 between the coffee table/sofa group and the armchair, (c) x 4.4..6.2 north-south from the opening to the toy corner (rug is walkable), (d) x 5.8..6.2 between the horse and the armchair to the nook. Gaps between big pieces: sofa front to coffee table 0.60, table to armchair 0.63, table to pouf 0.50, armchair to piano stool 0.58, stove front to pouf 0.55. Stove front to table/sofa group: use corridor (a).

## The old armchair (0.75,-1.95), yaw -20 deg, for the Santa helper (unchanged by me)
Local +z = front. Footprint 0.98 x 0.92 (z -0.46..+0.46, front scroll to 0.447). Seat cushion top **0.44** (cushion 0.60 wide x 0.72 deep, centre z +0.07, so z -0.29..+0.43). Base box 0.98 x 0.22 high (y 0.10..0.32, legs 0.10) is SOLID: no leg room under it. Arms: box 0.18 wide x 0.82 deep, top **0.60**, with a roll (r 0.105) on top, so roll top **0.705**, centred x +-0.40, so the free seat width between the rolls is 0.59 (x +-0.295). Back: slab 0.98 x 1.0 x 0.18 at z -0.37 tilted -0.08 rad, front face about z -0.28, slab top 1.30, back roll top 1.34; wings to 1.27 at x +-0.435, z -0.2. Usable seat depth from back face to the front edge is 0.71. World direction of local +z = (-0.342, 0.940). Seated body rules: hips at y 0.44+0.05, local z about 0.0..0.1; knees over the front edge z 0.43; shins vertical at local z >= 0.55 (the base front is at 0.46, so a foot placed at z 0.60 is clear): feet floor y 0 at about world (0.545,0,-1.386) for a centred sitter; forearms rest on the arm rolls at y 0.71 + hand thickness (a hand at 0.76 is on the roll, 0.62 is inside it); keep elbows outside x +-0.20 or they enter the wings.

## Honest flaws
- Draw calls: the ext adds only 89 meshes, but the scene is 7473 meshes (v2 7172) because the roof/eave extensions and the string-light balls were added in the old unmerged style. Triangles 0.79 M (v2 0.70 M, v1 0.78 M).
- The kids' nav walls (Nick8Kids.js `[4.3,-3.0,4.3,3.02]`) and the stage's `inRoom` test (Nick8.js: `cam.x < 4.3`, drives the fill light) still describe the OLD room: update them to the new room (x to 8.40, wall only at z -3.0..-1.2).
- Brass/iron metals read dark without an environment map (I used metalness 0.45 for the new brass; the old M.brass/M.iron are metalness 1).
- Curtains are thin double-sided sheets with sine pleats (0.04..0.16 m off the wall), not solids.
- Piano lid and mirror stick 2 cm into the wall plane (invisible). Bookcase shelf contents are boxes, no texture.
- The east windows show the yard (snow, spruce); there is no distant scenery behind the hill, fine at night.
- Gaps below 0.35 m remain between small decor (presents, tree, pouf, floor lamp, toys); none overlap.
- Not done: measuring the stage's real light colours on these props, the clearance gate on real characters, and any choreography into the new room.
