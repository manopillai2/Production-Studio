# Ep 64 v4 WORLD builder log (18 Dec 2026)

User feedback owned: trees, houses, shot-10 grass (marble-tile look) and all flowers looked artificial. Reference: episode 63 draft 3 (Sheep63Flora.js builders, read-only imports).

## Files
- NEW client/src/engine/Twinkle64V2Nature.js: night-lift wrapper (liftMat), mottled grass ground texture, clay-tile roof texture, world-axis textured house material (triMat), own copy of the ep 63 near-tree builder (ridged bark, forked limbs, alpha-cut leaf clumps, wind by song time).
- EDITED client/src/engine/Twinkle64V2Town.js (backup Twinkle64V2Town.js.bak-2026-12-18-world). No other file touched.

## What changed
1. Trees: pastel sphere blossom trees (CB1, LB1) and the 70 pastel hill trees replaced by ep 63 trees. Near: CB1 apple blossom, LB1 pale lilac blossom (same trunk obstacles tree1/tree2), plus LM2, BI3, AP2, WL2 on the slope/garden. Far: ep 63 buildFarTrees (lime, birch, apple, rowan, willow, ~400 instanced, incl. a tree line behind the lane houses and low trees on the slope).
2. Ground: lawn planes (park, garden, south ground) use a mottled grass texture; ep 63 buildGrass blades (4 instanced meshes: park, garden, wall verge, slope) with wind; slope vertex colours recoloured natural green (teal and pink patches removed); ep 63 hawthorn hedge replaces the pastel sphere hedge. Lane cobbles untouched (walkable paths).
3. Houses (hero, hill, H1 tower, AMA, PIP, GC): positions, footprints, OBSTACLES, windows and light timelines unchanged. Walls are plaster-textured, plinth and chimneys coursed stone/brick with pots, clay-tile roofs, quoins, eave gutters, door panels with hood, shutters, wooden window boxes. Wall/roof colours pulled 30%/22% toward cream/slate (still pastel). Lane wall is now stone-textured with wooden troughs. Hill houses: textured instanced walls/roofs plus chimney, door, four-sided window frames (3 extra draw calls).
4. Flowers: ep 63 createFlora (daisy, buttercup, clover, cornflower, lilac, a few poppies) scattered in the park (off the walk gap, pond, bridge, cot), garden edges and slope; window boxes and wall troughs hold real flora plus foliage; pond got a stone rim and lily pads; arch roses are small lumpy blooms among leaves; moonflower cups are now white/cream/blush tulip-shaped blooms with stem leaves (closing timeline 88.5-92.4 s unchanged, formula untouched).
Random-number discipline: the v2 R sequence is preserved (new randomness uses its own stream Rn), so hill windows, valley lamps and window-off timelines are unchanged.

## Build and stills
- Build: cd client && npx vite build --outDir dist-twinkle64-world (logs/ep64-twinkle-twinkle/vite-build-world*.log). Private server :5201 (stopped afterwards). dist-twinkle64 not touched.
- Stills: logs/ep64-twinkle-twinkle/stills-world-1 (shots 1, 4, 6, 9, 10, 12, 17, 19, 23, 28, 34, 47 at their mid times, sheet0.jpg / sheet1.jpg), stills-world-3 (shot 17 after the moonflower fix). Viewed once; one fix round (moonflower size/colour/material).

## Remaining weaknesses (honest)
- Lane cobbles are still strongly blue-violet and tile-patterned (kept as the walkable path); the south ground behind the houses is a textured flat green without blades.
- Moonflower cups at close range (shot 17) still read slightly bucket-like; flowers are small heads (ep 63 sizes), so they read as scatter at distance.
- Shot 6 (26.4 s) frame is filled by the kid's blue clothing (camera/cast issue, not world).
- Blossom trees are dense pink-white masses; the lilac tint of LB1 is faint.
- Not measured: draw calls and frame time (added about 4 grass + 14 far-tree + ~12 flower/house meshes + 3 hill-house meshes); clipping gate and night luma gate not rerun (new flowers/grass keep off the cast corridors only approximately); instanced grass blades can pierce feet in the park/garden (visual only).
- Does not run in node (needs document); textures fall back to flat colours without it and trees are skipped.
