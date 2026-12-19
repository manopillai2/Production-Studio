# LOG-d-crib (17 Dec 2026, deadline cut to 7 min)
- Edit (marked v2d-crib) in client/src/engine/Manger61Set.js, hayManger prop: by default the 650 spiky straw strands are replaced by two soft rounded hay layers (lump meshes) and 110 short flat-laid straws (none standing up). Old hay: M61_CRIB_OLD=1 (env) or globalThis.M61_CRIB_OLD.
- Backup: client/src/engine/Manger61Set.js.bak-2026-12-17-v2d-crib. node --check passes.
- Unchanged: manger box (planks, legs, rim), linen blanket over south rim, prop names, obBox 'manger', shelves, MANGER_BABY, nestHay (still carves lumps + the strand mesh: 110 x 36 verts > 1800 so it stays in the strand branch).
- NOT done: new wooden box, stage load test in node (load61), hay-in-baby measure, stills. All predicted only.
