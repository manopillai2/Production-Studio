# LOG-b-flora: ep 61 draft-11, trees and bushes (17 Dec 2026, 18:07-18:20)

Brief (user): "the trees and the bushes that you are showing in the entire video should be detailed and should be corrected. Maybe you can have a different set of trees."
Nothing here was rendered or watched. Everything is measured in node (geometry) or PREDICTED (look). The lead must watch the strips.

## Issues

| id | time / shots | what was wrong | cause | fix | before | after (node) | still open |
|---|---|---|---|---|---|---|---|
| FL-1 | whole film; yard 56, 64-65; olive grove; cypresses | trees = smooth blobby green balls on stick trunks | draft-10 crowns were 4-12 displaced icosahedra on one tube per tree | new species skeletons: tapering bark tubes trunk -> limbs -> branches -> twigs (3-4 levels), root flares into the ground, crowns of alpha-cut leaf-clump cards (8 tris each, one InstancedMesh per species), canvas-drawn leaves per species, per-clump value/hue variation (lighter top, darker underside) | 33,476 tris, 2 meshes, 0 instanced | 96,346 tris, 10 meshes; clumps: olive 2520, pomegranate 1188, cypress 936, fig 528, almond 396, lemon 396; fruit/flowers 196 instanced; NaN 0 | look PREDICTED only |
| FL-2 | olives O1-O4 | crown blobs | as FL-1 | kept the gnarled multi-stem trunks (now bark-mapped, more fluting), added limbs/branches/twigs and narrow silver-green lanceolate leaf cards (5 greens, silver undersides) | blobs | 2520 clumps | |
| FL-3 | fig FG (yard east) | blob crown | | short grey trunk, 4 spreading limbs, big 3/5-lobed leaves with veins, 30 green-purple figs | | 528 clumps | lowest leaf 1.31 m (was 1.72), >0.6 m from the trunk, outside the yard fence (x>5.5): watch 56, 64-65 |
| FL-4 | pomegranate PG (inside the yard at 3.9, 1.2) | blob crown, red balls | | 3-stem shrubby tree, small glossy leaves, 26 red fruit + 30 scarlet flowers | lowest crown 1.35 m | 1.20 m | watch walkers near PG in the yard shots |
| FL-5 | almond AL (west of stable) | pink balls | | open vase branching, cards with five-petal white-pink blossoms (deep-pink eyes) and a few young leaves | | 396 clumps, lowest 1.86 m | |
| FL-6 | lemon LM | blob crown | | dense dark glossy oval leaves, 22 lemons | top 3.16 | top 2.76 (smaller) | |
| FL-7 | cypresses CY1-3 | stacked smooth lumps | | short bark trunk + roots, darker flame-shaped core (no sky through) wrapped in 936 scale-spray cards, tapering to the tip | | top within +0.07 m | |
| FL-8 | palms PL1-3 | plain vertex-colour trunk | | same fronds and dates (dates now instanced), trunk gets the bark map | | unchanged silhouette (reach/top identical) | |
| FL-9 | east hills | far almonds were 2 pink lumps | | forked trunk + 16 blossom cards per tree, 2 instanced draw calls | 1 mesh | 2 meshes, same 18 spots | |
| FL-10 | tree feet | no shrubs at all in the set (no bush table existed; bougainvillea on the stable kept untouched) | | lavender (139) and rosemary (80) upright-card mounds 0.28-0.44 m high round the 11 broad-leaf/olive/cypress feet; filtered by free(), laneDist >= 1.3, pathDist >= 1.1; own random stream (rnd 6161) so grass/flowers/reeds keep their draft-10 places; not obstacles (low) | 0 | 219 instances, 2 draw calls | grass tufts at the base come from the existing buildGrass (unchanged) |
| FL-11 | all | no wind | | leaf flutter in the vertex shader (+-2-5 cm per clump, phase from instance position) on SONG time: S.trees.update(t) from S.update(t) | static | update() runs (S.update(12.5) ok) | amplitude PREDICTED subtle; watch at 12 fps |

## Kept identical (measured)
- Obstacle table (names, x, z, r, h) of all 14 trees: byte-identical draft-10 vs draft-11 (`obstacles identical: true`).
- Crown fitted to the draft-10 silhouette per tree (FIT table in buildTrees): reach / top m, draft-10 -> draft-11:
  O1 3.31/4.94 -> 3.32/4.82; O2 2.67/3.79 -> 2.70/3.75; O3 4.46/5.17 -> 4.43/5.14; O4 3.66/3.45 -> 3.58/3.61; AL 2.61/3.90 -> 2.43/3.70; PG 2.42/3.38 -> 2.48/3.39;
  LM 1.60/3.16 -> 1.47/2.76; FG 3.29/3.60 -> 3.66/3.64; CY1 8.96 -> 8.96; CY2 7.10 -> 7.13; CY3 5.00 -> 5.07; palms identical.
  First unfitted build was up to +1.6 m taller (O4 5.02, FG 5.33): fitted before shipping so the doves' roof (37) and the Star sky (71) keep their draft-10 gaps (PREDICTED: not rendered).
- Trunk-side clearance 0.3-1.6 m above ground (nearest non-trunk geometry outside the obstacle radius): unchanged within 0.01 m except LM 0.55 -> 0.27 (its trunk flare/lower limb), FG 0.32 -> 0.33.
- Lowest canopy point (non-trunk, above 0.3 m): olives 1.69/1.41/1.62/0.63 -> 1.51/1.16/1.40/0.66 (lower by 0.2 m: drooping olive twigs); PG 1.35 -> 1.20; FG 1.72 -> 1.31; LM 1.49 -> 1.36; AL 1.59 -> 1.86.
- Full set build in node: 540,235 triangles, 114 meshes, NaN 0, ~0.8 s; S.update(t) runs. Added triangles vs draft-10: trees +62.9k, shrubs +1.3k, hill almonds +~0.5k = ~+65k (budget 600k).
- White light (SCENE-02): no light added; colour comes from the leaf/bark textures and instance tints (greens, silver, blossom white-pink, fruit red/yellow/purple). No orange surfaces added (dates keep their draft-10 brown).

## Draw calls (per frame, before shadow passes)
Trees: bark (cast/non-cast bins) + cypress cores (VCM) + palm fronds (VCM2) + 6 leaf species + 1 fruit = 10 (was 2). Shrubs 2. Hill almonds 2 (was 1). Leaves cast alpha-tested shadows (three 0.169 copies map+alphaTest into the depth material).

## Files
- client/src/engine/Manger61Flora.js: new buildTrees (FLORA_V2B = true; false restores draft-10 via buildTreesV1, kept and exported for the measurement), buildShrubs, buildHillAlmonds v2b branch. Backup Manger61Flora.js.bak-2026-12-17-v2b-flora.
- client/src/engine/Manger61Tex.js: appended leafCardTex(kind), barkTex() (v2b-flora). Backup .bak-2026-12-17-v2b-flora.
- client/src/engine/Manger61Set.js (shared, 3 one-line edits marked v2b-flora): import buildShrubs; `S.shrubs = buildShrubs(G, ctx)` after the grass; `S.trees.update?.(t)` in S.update. Backup .bak-2026-12-17-v2b-flora.
- projects/ep61-away-in-a-manger-v2/v2/flora-measure.mjs (+ flora-measure.out.txt): the before/after measurement.
- docs/learnings/scenes.md: "## Ep 61 draft-11 (17 Dec 2026)" flora entries (backup .bak-2026-12-17-v2b-flora).

## For the lead to watch (render only)
1. Shots 56, 64-65 (yard): fig and pomegranate read as trees with leaves/fruit; nobody's head in the PG crown (lowest 1.20 m) or the FG limbs.
2. Shots 37 (doves' roof) and 71 (Star): no new branch/leaf in the sky gap (crowns fitted to draft-10, predicted clear).
3. Alpha cards: no white/black fringes on leaf edges at 640x360 (alphaTest 0.42); cards not visibly flat from any camera; no dark back-face cards.
4. Wind: subtle, not a jitter, at 12 fps strips.
5. Clipping: run the real gate; tree obstacles unchanged, but new low olive twigs (1.16-1.5 m) and shrubs (not obstacles) could add contacts if any walker passes within 1.3 m of a tree foot.
6. Cost: ~+65k tris and +11 draw calls (+ leaf shadow passes); render time per frame PREDICTED slightly higher.
