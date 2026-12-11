# Set notes v6: Christmas tree surroundings, tree star, Rose window (helper v6d)

Files: client/src/engine/Nick11Set.js (room tree block, Rose cottage window/lights, star halo near village tree), Nick11Village.js (Rose face-camera key), Nick11Bedrooms.js (Susy west window `open` option).

## Tree
- Root cause of the missing star: v5 star centre y 2.25, radius 0.19, flat ShapeGeometry rotated -0.9 rad: top 2.44 m is through the 2.40 m ceiling and 19 cm above the beam underside (2.255 m, beam z -0.28..-0.12 passes over the tree at z -0.30); the flat star was also edge-on from some cameras.
- Tree group scale 0.88; star centre 2.22 tree units, radius 0.14, top 2.09 m world: 16.5 cm below the beam, 31 cm below the ceiling. Star = two chunky bevelled 5-point stars crossed at 90 degrees (one merged mesh), gold, emissive 0.4, plus one small additive halo sprite (opacity 0.22). Seen intact from front, side, below (stills t_star, t_below, t_side, s55).
- Ornaments floated: v5 placed them on a straight cone while the tiers curve (H*(1-r)^1.3). onTier now uses the exact tierParts surface formula.
- Fairy lights now warm near-white (dark emissive colours x2.0: no flare); the per-frame `bulbMats` update is unchanged.
- Trunk in a small red lathe bucket with a white band; red-and-white knitted skirt (lathe, rolled lip, 18-scallop rim, knit texture, underside 14 mm above floor, no flat plate, no torus); 5 presents (3 boxes, 1 tall box, 1 round hat-box) with ribbons and bows lying on the skirt (base y 0.05), radially aligned, ring r 0.58-0.86, south arc (angles 0.3-2.85 rad) facing the room.
- Obstacle: keep C('tree',3.55,-0.30,0.80). Skirt r 0.90, presents reach r 0.86, tier rim r 0.65. No change needed for the kids helper.

## Rose window (shot 14)
- The white cross bars were SUSY's west window (Nick11Bedrooms win('W',0.0,...)): a vertical bar at z 0 and a horizontal bar at y 1.4, exactly on the camera axis. Now `open:true` = single clear pane.
- Rose Cottage not moved. Rose curtains opened to z +-0.64; picture moved aside (z -0.78); gold star garland (9 stars, one merged mesh) across the west wall; L.rose moved from behind Rose (-7.25,1.8,0) to (-6.72,1.72,0.10) so faces are lit from the camera side (intensity unchanged 0.9, near-white).
- Nick11Village.js: `fc = pulse(t,30.9,33.6,0.5)`: Rose looks up at (-4.9,1.3,0) (not down at the baby) and smiles more during shot 14.
- BEST CAMERA for 31.3-33.3 s (tested, stills r14C): from [-4.8,1.25,0.05], look [-6.9,1.12,0.1], fov 30 (use it as final values; back() leaves it alone since x < -2.2). r14B [-4.9,1.2,0.15]->[-6.9,1.1,0.12] fov 26 is tighter. The old camera now also works.
- Flaw: the baby lies on its side in the cradle hold, so its face is seen sideways (kids/cuteness helper).
