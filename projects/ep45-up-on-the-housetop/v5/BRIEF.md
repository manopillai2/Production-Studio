# Up on the Housetop version 5: CORRECTIONS to version 4 (user feedback, 8 Dec 2026). Opus already directed this production.
Base = version 4 (`../v4/PLAN*.md`, `../v4/direction.mjs`, `client/src/engine/Toy4*.js`, `setting.toy4`). v1-v4 stay untouched. New copies `Toy5*.js`, `setting.toy5`. Meshy 0, no downloads.

## The user's words
`USER-FEEDBACK.txt`. In short:
1. The landing and chimney entry look like Santa landed on the GROUND with a chimney standing on it, not on top of a house. Correct it.
2. Santa's head is cut in some shots: zoom out / better angles everywhere that happens.
3. Several consecutive shots use the same camera angle: vary (not necessarily all).
4. Characters should be visible in most frames; some angles hide the children's faces.
5. Rework the faces, especially Santa's.
6. The reindeer pulling the sleigh: walk naturally, "pen them" (our reading: paint them better), decorate them.
7. The indoor Christmas tree has issues: fix it.
8. Fill Santa's bag with gift boxes, and have shots where, before he leaves, he shares a gift with every one of them.

## Build lead's measurements on version 4 (`../checks/frame5.js`)
Head cut (share of the shot): santa shot 3, 10, 11, 12, 16, 17, 18, 22, 23, 25, 26, 28, 31; children/Mormor shots 14, 15, 23, 28, 39, 40.
Faces hidden or turned away: shots 8, 14, 15, 18, 19, 20, 21, 27, 31, 37, 38, 39.
Roof: flat white snow at y 3.55 that runs straight into the hill terrace behind (z < -3.4) with the same material, so it reads as ground. The family later stands on that terrace behind a fence (z -3.45) to feed the reindeer, and the sleigh/team stand on the roof area (z -2.1). Roof spans x -4.75..4.75, z -3.35..0.4 flat, then slopes down to the front eave z 3.5, y 2.8.
Tree: two open-ended cone stacks with see-through gaps; baubles, tinsel dots and canes float off the needles.
Santa face: same round face and big brown eyes as the children, beard of white lumps, flat brows.
Reindeer (`Toy45Deer.js`): stand; legs only brace/paw/fly. They never walk.
Songs: 170 s, only Santa sings 8.18-62.46 s; instrumental after. Indoor acts 25.4-27.46, 40.6-70, 152-165. Outdoors fence/reindeer 78-121; sleigh leaves 121.9.

## What the build can do
Blender cartoon builder (`chars/build_cartoon.py`, our own, extendable); procedural three.js sets; continuous stage, pose = function of song time; two-bone IK; footfall climbing; quad pets. One continuous build session: prefer a few strong, reliable changes. Near-white light; toddler audience; nobody appears from nowhere, glides or passes through.
