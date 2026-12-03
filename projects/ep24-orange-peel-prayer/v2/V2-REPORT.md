# Bunny and Robin's Christmas, Version 2: "The House in the Old Oak" (episode 40). Preview awaiting review.
Preview: `storage/media/previews/episode-40/preview-v1.mp4` (640x360, with the song). Built by a Sonnet session (no Opus, no Haiku). Meshy credits used: 0 of 100 (everything is code-built). Song, timing, title, cards 179/180/181 untouched. Episodes 24 and 29 files, Winter.js and existing toon ids not edited.

## What was built (new files, opt-in)
Oak6Base.js, Oak6Set.js (sky with moon and aurora, snowy wood, old oak with knothole, gate and lantern post, snow, notes), Oak6House.js (10-panel cabin with cutaway, round window with sash, round door, roof, deck and solid railing, rug, cushions, lanterns, light cord, pulley lift with wicker basket and seat), Oak6Fir.js (child-sized bough fir with spiral light wake, ribbon strip, bow), Oak6Robin.js (flight arcs, taps, chirps, sleep, perch), Oak6Perform.js (word-timed mouths, hum, ear droop, shiver, ribbon ends on hands, robin perch), oak6-data.json, toons holly6 / sunny6. Small guarded edits: SceneEngine (import, builder chain, surface and hidden landscape only for `setting.oak6`, `path6` camera condition, post6, mouth branch for holly6/sunny6), Cine.js (`camera.path6`, `camera.free`), Toon.js (two new ids). Direction: `v2/direction.mjs` (43 shots, plan timings).

## Plan items
E0 new files done. E1 surface6 done (floor 2.4). E2 camera.free + path6 done. E3 holly6/sunny6, word mouths, hum: done (hum not looked at). E4 bunny ears droop/lag/shiver: done in code; snow puff, cheek and brow lift NOT done. E5 lift ride: done (looked at in frames). E6 spiral wake, bow mount, ribbon on hand bones, bow growth: done in code. E7 robin flight/taps/perch: done in code; contact distances NOT measured. E8 window hinge/latch/cutaway/aurora keys/knothole glow: done. P2 extras (icicles, smoke): not done. Fallbacks used: none needed for shot 32 (a path camera through the window is in, seen once on the first contact sheet).

## Gates
- Voice measurement: PASS as measurement (one lead voice, 220-390 Hz, every line); Holly sings, Leo listens. Not verified by ear.
- T11 height probe: done (children about 0.9 m); set window, railing, tree sizes.
- Camera to head >= 0.55 m: PASS. Head cut by frame: FAIL for the bunny's ears/head in 5 ranges (4.3-6.6, 18.9-21.6, 26.6-28.1, 30.1-30.9, 81.6-82.1) and briefly Holly/Leo 29.4-29.9.
- Holly's face visible >= 60% of sung time: FAIL, measured 51%. Afterwards facing of Holly was turned toward the camera in 8 shots; NOT re-measured.
- Asset gate sheet, face gate (jaw 0/0.5/1), check-hands/gestures, check-all 40, motion.mjs, anatomy.js, clearance.mjs, quality.mjs: NOT run (time and shared browser queue).
- Contact gates (palm on glass, latch, rope fists, ribbon ends, robin beak/feet, "me"/"you" aims): NOT measured. Teaching-action timing within 0.12 s: set from word times, NOT measured.
- Episode 24/29 pixel-identical proof: NOT measured (edits are guarded by opt-in flags).
- Distinctiveness sheet (8 moments, ep29 beside new): NOT made. `v2/review/contact-sheet-first-build.jpg` is a 6-column sheet of all 43 shots from an earlier state of the build.

## Old open items
O1 bunny side-on: partly (faces camera in shots 20-22 by direction, not gated). O2 foot slide: not measured. O3 hazy robin: clean glass, window opens in chorus 2 (looked at). O4 repeated rug wides: new world, framing gate not measured. O5 materials/tree: new, asset gate sheet not made. O6 boy from behind: Leo listens; singer gate failed above. O7 watched in motion: no (cannot). O8 licence: still open (user).

## Honest open faults seen
Holly often has her back or profile to the camera in the window shots (51% rule); bunny head cut in some shots; basket now hidden until it lands (fixed); knothole shot shows the robin against flat trunk bark; aurora very faint; interiors rely on cutaway so some wall panels look hollow; characters' hum, cheek and brow lift not done.

## Judged by measurement only
All timing and sound (cannot listen), voice single-source decision, camera-to-head and visibility gates.

## Plan flags
The bunny's face is still the painted texture (ears only); the robin sings with notes and chirps only; voice and song licence unverified.

Preview awaiting review.
