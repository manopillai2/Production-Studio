# Ep 52 v5: fireplace redesign and prop reduction (living room, extension, village)

Files: `client/src/engine/Nick10Set.js` (hearth, chimney, living room, kitchen, yard, lane), `client/src/engine/Nick10House.js` (`buildHouseExt` and `EXT_OBSTACLES` only; the bedroom wing is not touched). All exports, return keys and `marks` are unchanged.

## 1. The new fireplace (all in `buildNick10`, block "v5 HEARTH", built after `rbox` exists)

Style: soft painted plaster, rounded, glossy tiles, one chunky wooden shelf; no cobble, no brick, no stone texture anywhere.

| Part | v4 | v5 |
|---|---|---|
| Breast | grey cobble posts + lintel, limewash block above | cream plaster (`plasterM` #f6ecda), rounded boxes (`rbox`), upper breast 1.48 x 0.92 x 0.66 (deeper than v4's 0.50 so Santa waiting inside it does not show through) |
| Firebox | orange brick plane, 3 logs | soot-brown lining (back plane at local z 0.05, two side planes ON the cavity faces, flue ceiling with a dark round flue mouth), arched look from a soft white rounded trim ring (extruded shape with a hole, top corners r 0.2) |
| Tiles | none | 10 glazed jamb tiles + 5 lintel tiles (red/yellow/green/blue, clearcoat), merged to 4 meshes |
| Mantel | pale box + 5 candles + 35-ball garland + 13 tiny bulbs | chunky rounded wooden shelf (`woodM`), 2 candles only (red and cream, small flame glow), no garland, no bulbs |
| Hearth slab | grey stone box | rounded sandstone slab, SAME size 1.75 x 0.12 x 0.92, top 0.12 |
| Fire | none | 3 teardrop flames on 3 logs at the WEST side of the cavity (x 1.84..1.94, Santa's flue slot is x 2.3) + additive glow sprite (no new light); flicker 6 % at ~1 Hz, fades to 15 % at dawn (`fireTick` called from `update`) |
| Chimney on the roof | rough brick, 4 walls + step block | same boxes in plaster, a white cap slab, two clay pots (red, blue); snow caps kept |

KEPT EXACTLY: cavity x 1.7..2.9, y 0..1.15, z -3.0..-2.45 (liners are zero-thickness planes; the front trim only rounds the top corners from the front plane z -2.45..-2.41 and is outside the cavity); slab top 0.12; the `hearth.post.west/east`, `hearth.lintel`, `hearth.mantel` OBSTACLES (unchanged, no edits); stocking hooks (brass hooks y 1.628/1.64 at z -2.365/-2.34, `stockings`, `stockingToe`, `pawStocking`); skates still hang at the stocking hook position (the gift code is untouched). The 4 stockings keep names/positions (posy/susy/nelly/johnny at x 1.7/2.1/2.5/2.9).

Removed from the hearth: 7+7+6 border bulbs, 5 candles (-> 2), the 35-ball garland, the brick/stone textures.

## 2. Prop reduction

Method: measured on the same stage at t = 0.8 s (`tools`-style scene traverse, visible meshes). Meshes whose bounding-box centre lies inside the house volume (x -4.8..8.6, z -3.5..3.7, y < 2.6) are "indoor"; skinned (character) meshes are excluded from "props" because the characters move.

| | before (v5 start) | after | change |
|---|---|---|---|
| Whole scene, visible meshes | 7101 | see report | |
| Indoor NON-character meshes ("props", incl. walls and furniture) | 1786 | 927 | -48 % |

(Lead's v4 figures 5365 meshes / 923k tris were counted differently; the same traverse run on the start-of-v5 build gives 7101 meshes / 1.88 M triangles including 4142 instances.)

### Kept indoors
Christmas tree (decorated, one star; tinsel beads and straws removed), 5 presents under it (was 9), armchair, cuckoo clock, stool, cushion on the armchair, nest, pet basket, log basket, ringed rug, hall bench + 2 coats + boot tray with boots, cupboard (kids route data uses it), kitchen (stove, table, chairs, dresser, cookie jar, crate, curtains), Susy's bed + bedside, window curtains, sage panelling and rails, ONE bulb string (north wall, 31 bulbs), 2 wreaths (north wall by the entry door, east pier), 2 pictures (east pier + east wall of the extension), extension: sofa group (sofa, coffee table with the cookie plate and 2 mugs, small mustard armchair), big diamond rug, ONE bookcase, curtains, windows.

### Removed indoors (count)
- Main room: beam garland swags (2 rows x 53 balls) and 3 bulb strings (replaced by 1), west-partition bulb string, hearth garland, hearth border bulbs (20), 5 -> 2 mantel candles, frieze of hearts (4 strips here + 2 in the extension), 6 paper snowflakes, 2 red paper star lanterns, pendant lamp, shelf with plates (4 plates), wall shelf with 6 books and a ball, window wreath, scarf and hat on the pegs, slippers (2), window-sill candles (4), the main-room bookcase (4.17, 2.35: it stood in the east opening; OBSTACLE `bookcase` removed), 4 of 9 presents (OBSTACLES `present.5..8` removed), tree tinsel beads (~165) and tinsel straws (~36), a third of the tree lights.
- Kitchen: calendar (`kitchenApi.calendar` still exists, detached from the scene), shelf with 4 jars + 4 mugs + rail, garland, wreath, red bow, plant on the sill.
- Susy's room: toy shelf with blocks/ball/train/bear, 6-star mobile, 3 picture frames.
- Extension (`V5_CUT` in Nick10House.js; OBSTACLES filtered with the same set): pouf, floor lamp, second tree + presents, beanbag + hanging star, toy corner (rocking horse, toy box, blocks, train, teddy, ball, play rug), piano + stool, red stove + mantel, village table with the little village, lantern shelf, 4 pictures (1 kept), 2 wreaths, wall clock 2 (not added to the scene), beam garland swags (3 x 35), 3 bulb strings, 2 garden lamps, 2 potted shrubs.

### Outdoors (about 25 % of the decoration meshes)
Removed: our yard snowman (OBSTACLE `snowman.ours`; Tom's snowman and its OBSTACLE stay), 2 of 3 pumpkins (OBSTACLES `pumpkin.2/.3`), 2 of 3 candy canes (`candyCane.1/.2`), 4 of 8 path light stakes (`stake.*5.6 / 9.6`), 5 lamp-post wreaths with bulbs, 3 lamp festoons, the Holly Lane name sign, 2 gate wreaths, well wreath, Rose Cottage window wreath, shop door wreath, the roof bulb string, the gable bulb strings, the store's eave string. Kept: Holly Lane shops, cars, people routes, fence and gates, lamp posts, village tree, Tom's snowman, the three door wreaths (Rose, Tom, bakery), the porch (posts, lantern, bucket).

## 3. Kids / Santa / folk dependencies (read only, nothing changed there)
`Nick10Kids.js` OBSTACLES/WALLS/CONTACTS name: armchair, stool, nest, tree, hearth block, hearthstone, kitchen table, kitchen chairs, cupboard, basket, hall bench, bed, stove, dresser. All still exist, same place. `Nick10.js` marks (`sack`, `rug`, `hBench`, `door`, `porchJohnny`, `pepperBasket`, ...) unchanged. No `OBSTACLES` entry that is a wall, door or furniture used by a route was deleted.
