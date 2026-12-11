# DIRECTION-PLAN: Christmas banner + profile picture, v1 (Opus creative director, 10 Dec 2026)
Directed by: Opus creative director (claude-opus-5-5 per ledger). Status: PLAN ONLY; nothing built, no renders, 0 Meshy credits, no Hunyuan3D.
Preview first; full-size (2560x1440 banner, 800x800 profile) only after the user approves. Not uploaded.

## Concept: "Pip's Song Decorates the Meadow"
Meadow under snow. Pip peeks over a snowy hump (approved brand pose) and sings; his two signature notes become **note ornaments** drifting low over the snow to a small round **Song Tree** where a friend hangs them. Brand flowers wear snow caps, gold centres glow softly. One lit 3D scene; only the lettering is laid on top.
- Left wing: Bo (toddler) pulls a sledge of 3 presents, kitten Pumpkin riding. Centre (safe area): Pip + "Merry Christmas" + wordmark + start of the note trail. Right wing: Nia (girl ~4) hangs the last note on the Song Tree, puppy Biscuit watches. TV-only bottom: boot prints and sledge tracks.
- Chosen over: A snow-flower Pip alone, B letter garden, C burrow cutaway, D snow-Pip (optional TV-only extra).

## Characters (all built in OUR Blender builder: own geometry, publishable)
- Pip: three.js brand geometry exported to GLB; red knitted bobble hat WITH ear holes (gold ear untouched), cream band, gold pompom; one gold note ornament hung from the gold ear curl. Tuft hidden under hat.
- Bo (toddler ~2): jumper #F2B33D, trousers #3E93C4, hat #3E93C4, scarf/mittens #D8344A. Nia (~4): coat #2FA38C, tights #F59BB0, white earmuffs, bun. Pumpkin (ginger kitten, red collar + gold bell tag). Biscuit (cream puppy, blue collar). Specs: builder `projects/ep45-up-on-the-housetop/v5/chars/build_cartoon.py` (+ hat/earmuff/mittens blocks from ep44 `build_jingle.py`), copied into `projects/brand-christmas-banner/v1/chars/`.
- Calm face base: smile .6-.7, cheekSquint .22, eyeSquint .08, eyeWide 0, browInnerUp .03, browOuterUp .12. Only Pip has an open singing mouth.

## Banner layout (2560x1440; safe area x507-2053, y508-931)
- Pip head centre (770,740), ~270 px wide, ear tips y>=530. Wordmark (approved glyphs, never retyped/effected) x1040-2010, y660-830. "Merry Christmas" x1180-1890, y545-650, Fredoka Bold (OFL), gap >=24 px to wordmark.
- Bo feet y905, face ~(270,690); sledge x20-200; Song Tree centre x2250, y555-905; Nia x2370-2500 face ~(2440,650); Biscuit x2330-2420 face ~(2380,815).
- Note trail: (560,700) (950,690) (1060,885) (1350,900) (1650,885) (1950,870) (2130,800) -> Nia's hand. Wing faces fully outside phone/tablet crops: left x120-340, right x2230-2520. Calm zone behind the title (sky + low hills only).
- Text fill: Signature Gold #FFC53D (recommended; brand) OR seasonal red #E0384E (not brand): show both in preview. Candy outline recipe as the logo; "i" dot = snowflake; snow caps <=18% cap height.

## Camera, light, render
- Level camera 0.62 m, vFOV 22 deg, ~12.3 m; Pip's hump 1.5 m nearer. DoF only on 3-4 foreground flakes.
- Cycles/OptiX on the GPU, 256 samples + OIDN, Khronos PBR Neutral, transparent film over brand sky gradient. White light: world #EAF3FF 0.9; key #FFFAF5 ~3 from upper left; rim #EAF0FF 1.2; fill #F0F4FF. Warmth only on small objects (flower centres, topper, gold ornaments). Gate: red/blue 0.85-1.3 (frame and bright surfaces); snow highlights <=245.

## Profile picture (800x800 circle)
Pip's head as the approved profile, ear-hole bobble hat, gold ornament on the gold ear (~620,200), snowy ridge + 2 glowing flowers, 5-6 flakes, brand sky, no text. Must read at 98 px and 36 px.

## Build order (each a gate)
1 Fredoka TTF + glyphs, copy brand stage (never edit brand-logo/v1), check Blender glTF import of Pip. 2 Export Pip + LOOK-MATCH gate (dE2000 <=4 vs profile-circle-3d-800.png; fallback: render in three.js stage). 3 Hat + ear ornament. 4 Four characters + lineup next to Pip. 5 Props + grey blockout with crop overlays. 6 Poses/faces. 7 Materials, light, measurements. 8 PREVIEW PACK (banner 1280x720, desktop/tablet/phone/TV mockups, profile 400/98/36 px). 9 STOP for user approval; full size only after.
Props: snowy hills/hump, ~20 snow-capped flowers, Song Tree (4 drooping uneven tiers, gold flower-star topper), 14 note ornaments, sledge + rope, 3 presents, 30 flakes, footprints/runner grooves.

## Checks
Safe-area/crop audit; logo clear space; legibility at 360 px wide; red/blue; snow clipping; face close crops; hand/foot contact crops; no flake over faces; profile at 98/36 px; Pip dE; file <6 MB (JPG q92 fallback); no Hunyuan3D / BRIA anywhere.

## Open decisions for the user
1. "Merry Christmas" fill: brand gold (recommended) or seasonal red. 2. Include the optional snow-Pip (TV-only)? 3. New characters are banner-only, not added to My World unless approved.
## Risks
Pip off-model in Cycles (gate + three.js fallback); style clash Pip vs builder cast (lineup gate); crowding; faces cut by device crops; orange cast from glowing flowers. Unverified: Blender import of Pip's glTF; pixel positions are targets, not measurements.
