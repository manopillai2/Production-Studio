# Ep 52 set notes: client/src/engine/Nick6Set.js

`import { buildNick6, TOP, dawn, skyState, clockTime, cuckooAt, DAWN } from './Nick6Set.js'`. Copied from Toy5Set.js (untouched). Axes x east, y up, z south. Syntax checked with esbuild; smoke-tested in node with a stub canvas (buildNick6 runs, update at t = 0..170 fine). Not rendered with GL (no headless GL here): please look at one frame.

## Return value
Superset of buildToy5(): `group, update, sleigh, sleighLantern, lantern, lines, sack, presents, gifts, toyDeer, carrot, bell, armful, lights` (same meaning, same `update(t, st)` fields: aurora, snow, eye, puffs, tracks, bulbs, door, yard) plus:

| key | what |
|---|---|
| `room` | the room group (world origin, no transform) |
| `dawn(t)`, `skyState(t)`, `clockTime(t)`, `cuckooAt(t)` | pure functions, also exported by name. `DAWN = [151.5, 152.2]` |
| `sky, sun, moon, stars, shafts` | sky shader mesh, white sun, moon, star Points material, light-shaft meshes |
| `armchair` | group, origin (0.75,0,-1.95), rotation.y = 20 deg (east of south). Local +z = front. `userData` seatTop .44, backTop 1.30, armTop .71. World bbox x .12..1.39, z -2.60..-1.34 |
| `stool` | group, origin (1.40,0,-1.50), top .22 (`userData.top`), bbox 0.36 x 0.28 |
| `clock` | group, origin (0.15,1.62,-2.99), faces +z, bbox y 1.34..1.92. Methods below |
| `stockings[4]` | order posy, susy, nelly, johnny. Group origin = hook (x 1.70/2.10/2.50/2.90, y 1.62, z -2.34); `rotation.z` swings the whole stocking from the hook. Hangs down len .18/.30/.38/.46 (Johnny bottom y 1.16); toe points east (+x). `userData`: len, width, name |
| `stockingToe(i, out?)` | world position of the toe tip (calls updateWorldMatrix itself). Posy (1.85,1.47,-2.34) ... Johnny (3.15,1.21,-2.34) |
| `pawStocking` | tiny paw stocking on the tree at (3.0,0.8,-1.02), len .14 (cut first: set `.visible=false`) |
| `nest` | group at (1.70,0,-0.25). Cushion top y .14 (2.4 x 0.8, rounded, quilted), striped bolster on the south edge z +0.24 local (world z -0.01), top .42. `userData` seatTop, bolsterTop |
| `basket` | pet basket group at (-0.30,0,-2.50), r .32, wall .20 high, red cushion top y .11 |
| `bootprints[40]` | hidden groups of flat sooty boot soles (toe toward local +z) |
| `placePrint(i, x, z, heading, y = 0.012)` | shows print i at that spot; `heading` = walking direction as rotation.y (atan2(dx, dz)). Use y .13 on the hearthstone (top .12). Returns the group |
| `hidePrints()` | hides all |
| `bedroomLight` | PointLight (also `lights.bedroom`), '#f4f6ff' 0.7, at (-3.4,1.5,-1.2) |

### clock
- `clock.set(t, cuckoo?)`: one call per frame. Hands from `clockTime(t)`, pendulum from t, bird from `cuckooAt(t)` unless `cuckoo` is a number (bird k) or `{k, bow}`.
- `clock.setTime(h, m)` (fractions ok, clockwise seen from the south), `clock.pendulum(t)` (period 1.2 s, +-0.3 rad), `clock.bird(k, bow = 0)`: k 0..1 slides the bird out on its rail (doors open at k > 0, bird hidden at k <= .02), bow 0..1 nods it forward.
- `clockTime`: 11:55 until 33 s, creeping to 12:00 at 101.1 s, 12:00-12:01.5 after, 7:10 from 151.85. `cuckooAt`: bird out 100.85-101.15, nods at 101.5 / 101.9 / 102.3, in by 102.75 (matches shot 36).

### sky and light (applied in update(t, st))
- `skyState(t)` returns `{night, dusk, morning}`, always summing to 1. Dusk lavender #b8a8d9 / #7d92d4 / #33458f at 0 s, night #3d5596 / #2b3d7c / #1e2c5e (full by 6 s), morning #d6e6f8 / #9dc0ef / #6fa4e8 (from 152.2 s; dissolve 151.5-152.2). `dawn(t)` = 0 -> 1 over `DAWN`.
- update drives: sky uniforms (new `uNight`, `uMorning`, palette colours), star opacity (off in morning), moon and halo (night only), white sun and halo (morning only, SE-ish, direction (-0.42,.4,.8)), water colour, ridge brightness, snow emissive, snowfall count (x0.3 in morning). `st.aurora` only shows at night.
- Light shafts through both front windows: additive, opacity .16 night / .2 morning; scale with `st.shafts` (default 1, 0 = off). Pointing the same way for moon and sun. Lights themselves (hemi/key) stay with the stage.
- update() runs once inside buildNick6 with neutral values so the sky has valid colours before the first frame.

## Repainted
Walls (limewash, also inner walls/hearth top) powder blue #dde9f4; panelling (both walls) mint #9fd6c4; floor pale ash #cdbfae; ceiling `pale` #d6cbbb (slightly warm, also shelf and cupboard top). Snow/slate/roof unchanged.

## Removed
Dining table with cloth, wreath, plate and cookies, bowl, painted chairs; rocking chair (and its blanket); old basket; the five old stockings; round rug. Nothing else in the room stands above 0.5 m except the new pieces, cupboard (x -2.15, z 1.3), rocking horse (-1.85,-2.45), tree (3.55,-1.15) and its presents (x 3.1-4.1; nothing on the hearthstone places x1.70/2.10/2.50 z -2.2).

## Changed in place
- Hearth garland moved onto the mantel top (y 1.7, z -2.56) and the mantel candles forward (z -2.44) so the four stockings hang clear in front of the mantel. Brass hook pins at each hook.
- Bedroom: framed open doorway at (-2.45,-1.6) (clear width .85, lintel underside 1.83), ceiling over the bedroom, blue-white check quilt on the bed, bedside table with an emissive lamp, mint rug, picture, bedroom point light. Bed is at x -3.9 so the walkway x -3.5..-2.45 is free.
- Kept as in Toy5: shell, roof and chimney with step blocks, hearth and mantel, tree with presents, windows and sills (.56 / .72), swags, bulbs, frieze, cupboard, rocking horse, sleigh with steps and lantern, door animation (`st.door`), hamlet, yard.

## Not done / cautions
- No quilt lap blanket (the props helper owns it) and no gifts, skates, dolls, teddy, sack placement.
- No GL render was possible here; proportions were checked by bounding boxes only. Armchair front-right corner is about 0.3 m from the stool (stool z -1.64..-1.36, chair corner (1.37,-1.69)): Posy climbs from the stool side, fine, but keep Santa's boot (1.05,-1.30) clear of the stool.
- Snow window glow on the front windows was not added (only the shafts).
- Texture of the stocking patterns is mapped in metres (tile = 0.8 x width), bevel side walls take a stretched version; check on a close-up.
